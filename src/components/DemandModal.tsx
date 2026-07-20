import React, { useState, useEffect, useRef } from "react";
import {
  X,
  PlusSquare,
  FileText,
  Sparkles,
  Loader2,
  Calendar,
  Target,
  User,
  Flag,
  Tag, Timer,
  ChevronRight,
  Lock,
  Trash2,
  Send,
  MessageSquare,
  ExternalLink,
  Image as ImageIcon,
  Play,
  Pause,
  Clock,
  History,
  Eye,
  ChevronDown,
  Folder,
} from "lucide-react";
import {
  DemandCard,
  Brand,
  UserProfile,
  KanbanColumn,
  ProjectItem,
} from "../types";
import {
  isFigmaConnected,
  parseFigmaUrl,
  getNodeThumbnail,
  getFileInfo,
  FigmaFile,
} from "../services/figmaApi";

import { RichTextEditor } from "./RichTextEditor";
import { ImageReviewer } from "./tabs/ImageReviewer";

interface DemandModalProps {
  isOpen: boolean;
  onClose: () => void;
  brands: Brand[];
  kanbanColumns: KanbanColumn[];
  editingCard: DemandCard | null;
  onSaveDemand: (cardData: Partial<DemandCard>) => void;
  currentUser: UserProfile;
  comments: {
    id: string;
    cardId: string;
    author: string;
    text: string;
    timestamp: string;
  }[];
  onAddComment: (cardId: string, text: string) => void;
  projects?: ProjectItem[];
  isDarkMode?: boolean;
  onAddSubtask?: (parentId: string, title: string) => any;
  cards?: DemandCard[];
  onOpenSubtask?: (card: DemandCard) => void;
}

const PRIORITIES = [
  { name: "Baixa", color: "#10b981" },
  { name: "Média", color: "#3b82f6" },
  { name: "Alta", color: "#f97316" },
  { name: "Urgente", color: "#ef4444" },
];

import { useApp } from "../contexts/AppContext";

export const DemandModal: React.FC<DemandModalProps> = ({
  isOpen,
  onClose,
  brands,
  kanbanColumns,
  editingCard,
  onSaveDemand,
  currentUser,
  comments,
  onAddComment,
  projects,
  isDarkMode = true,
  onAddSubtask,
  cards,
  onOpenSubtask,
}) => {
  const { allUsers, logs, setCards, deleteLog, deleteComment, setEditingCard, setIsDemandModalOpen } = useApp();
  // Core demand attributes
  const [activeModalTab, setActiveModalTab] = useState<"details" | "reviewer">(
    "details",
  );
  const [title, setTitle] = useState("");
  const [isEditingTitle, setIsEditingTitle] = useState(false);
  const [theme, setTheme] = useState("");

  const [brandId, setBrandId] = useState("gcr");
  const [stage, setStage] = useState("a_fazer");
  const [assignedTo, setAssignedTo] = useState<string[]>([
    "Thiago Silva (Designer)",
  ]);
  const [priorityName, setPriorityName] = useState("Média");
  const [priorityColor, setPriorityColor] = useState("#3b82f6");
  const [dueDate, setDueDate] = useState("");

  // Single document link or text field (replaces briefing section)
  const [docLinkOrText, setDocLinkOrText] = useState("");
  const [figmaUrl, setFigmaUrl] = useState("");
  const [figmaThumb, setFigmaThumb] = useState<string | null>(null);
  const [figmaFileInfo, setFigmaFileInfo] = useState<FigmaFile | null>(null);
  const [figmaLoading, setFigmaLoading] = useState(false);

  // Dialog status states
  const [activePopover, setActivePopover] = useState<
    "brand" | "assignee" | "status" | "priority" | null
  >(null);

  // Comments input state
  const [newCommentText, setNewCommentText] = useState("");

  // Simulation loading state
  const [isSimulatingDocs, setIsSimulatingDocs] = useState(false);

  const [newSubtaskTitleModal, setNewSubtaskTitleModal] = useState("");
  const [subtaskPopover, setSubtaskPopover] = useState<{ type: 'status' | 'assignee' | 'priority', id: string } | null>(null);
  const [localSubtasks, setLocalSubtasks] = useState<DemandCard[]>([]);
  const activityListRef = useRef<HTMLDivElement>(null);

  // Synchronize state when the editingCard changes or modal is opened
  useEffect(() => {
    if (editingCard) {
      setTitle(editingCard.title || "");
      setTheme(editingCard.theme || "");
      setBrandId(editingCard.brandId || "gcr");
      setStage(editingCard.stage || "a_fazer");
      setAssignedTo(
        Array.isArray(editingCard.assignedTo)
          ? editingCard.assignedTo
          : editingCard.assignedTo
            ? [editingCard.assignedTo]
            : ["Thiago Silva (Designer)"],
      );
      setPriorityName(editingCard.priorityName || "Média");
      setPriorityColor(editingCard.priorityColor || "#3b82f6");
      setDueDate(editingCard.dueDate || "");
      setDocLinkOrText(editingCard.description || editingCard.docsUrl || "");
      setFigmaUrl(editingCard.figmaUrl || "");
      const freshCard = cards?.find((c) => c.id === editingCard.id);
      const nested = freshCard?.subtasks || editingCard.subtasks || [];
      const flat = cards?.filter(c => c.parentTaskId === editingCard.id) || [];
      setLocalSubtasks([...nested, ...flat]);
    } else {
      // Clear fields for CREATE mode
      setTitle("Pauta Sem Título");
      setTheme("");
      setBrandId(brands[0]?.id || "gcr");
      setStage(kanbanColumns[0]?.id || "a_fazer");
      setAssignedTo(["Thiago Silva (Designer)"]);
      setPriorityName("Média");
      setPriorityColor("#3b82f6");
      setDueDate("");
      setDocLinkOrText("");
      setFigmaUrl("");
    }
    setIsEditingTitle(false);
  }, [editingCard?.id, isOpen, cards]);

  // Helpers to parse figma url and extract ID and Node ID
  const getFigmaEmbedUrl = (urlStr: string) => {
    if (!urlStr) return "";

    // Check if it's an iframe tag and extract src
    if (urlStr.trim().startsWith("<iframe")) {
      const srcMatch = urlStr.match(/src="([^"]+)"/);
      return srcMatch ? srcMatch[1] : urlStr;
    }

    if (urlStr.includes("figma.com/embed")) return urlStr;
    
    // Fallback to standard Figma embed structure
    return `https://www.figma.com/embed?embed_host=share&url=${encodeURIComponent(urlStr)}`;
  };

  const figmaEmbedSrc = getFigmaEmbedUrl(figmaUrl);

  // Auto-fetch Figma thumbnail when URL changes and token is available
  useEffect(() => {
    if (!figmaUrl || !isFigmaConnected()) {
      setFigmaThumb(null);
      setFigmaFileInfo(null);
      return;
    }
    const parsed = parseFigmaUrl(figmaUrl);
    if (!parsed) return;

    let cancelled = false;
    setFigmaLoading(true);

    (async () => {
      try {
        const info = await getFileInfo(parsed.fileKey);
        if (cancelled) return;
        setFigmaFileInfo(info);

        if (parsed.nodeId) {
          const thumb = await getNodeThumbnail(figmaUrl);
          if (!cancelled) setFigmaThumb(thumb);
        } else if (info.thumbnailUrl) {
          if (!cancelled) setFigmaThumb(info.thumbnailUrl);
        }
      } catch {
        // Silently fail — embed iframe still works as fallback
      } finally {
        if (!cancelled) setFigmaLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [figmaUrl]);

  const popoverRef = React.useRef<HTMLDivElement>(null);
  React.useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        popoverRef.current &&
        !popoverRef.current.contains(event.target as Node)
      ) {
        setActivePopover(null);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  if (!isOpen) return null;

  const getPathItems = (
    projectId?: string,
    projects: ProjectItem[] = [],
  ): ProjectItem[] => {
    if (!projectId) return [];
    const findItem = (id: string) => projects.find((p) => p.id === id);
    const path: ProjectItem[] = [];
    let currentId: string | undefined = projectId;
    while (currentId) {
      const item = findItem(currentId);
      if (!item) break;
      path.unshift(item);
      currentId = item.parentId;
    }
    return path;
  };

  const getPath = (
    projectId?: string,
    projects: ProjectItem[] = [],
  ): string => {
    if (!projectId) return "Dashboard";

    const findItem = (id: string) => projects.find((p) => p.id === id);

    const path: string[] = [];
    let currentId: string | undefined = projectId;

    while (currentId) {
      const item = findItem(currentId);
      if (!item) break;
      path.unshift(item.name);
      currentId = item.parentId;
    }

    return path.join(" - ");
  };

  const isUrl = (str: string) => {
    return (
      str.startsWith("http://") ||
      str.startsWith("https://") ||
      str.startsWith("www.")
    );
  };

  const handleUpdateSubtask = (subtaskId: string, updates: Partial<DemandCard>) => {
    if (!editingCard) return;
    setCards(prevCards => prevCards.map(c => {
      if (c.id === subtaskId) return { ...c, ...updates };
      if (c.id === editingCard.id) {
        const subtasks = c.subtasks || [];
        return { ...c, subtasks: subtasks.map(s => s.id === subtaskId ? { ...s, ...updates } : s) };
      }
      return c;
    }));
  };
  const handleToggleSubtask = (subtaskId: string) => {
    if (!editingCard) return;
    setCards(prevCards => prevCards.map(c => {
      if (c.id === subtaskId) return { ...c, stage: c.stage === 'done' ? 'todo' : 'done' };
      if (c.id === editingCard.id) {
        const subtasks = c.subtasks || [];
        return { ...c, subtasks: subtasks.map(s => s.id === subtaskId ? { ...s, stage: s.stage === 'done' ? 'todo' : 'done' } : s) };
      }
      return c;
    }));
  };
  const handleDeleteSubtask = (subtaskId: string) => {
    if (!editingCard) return;
    setCards(prevCards => prevCards.map(c => {
      if (c.id === editingCard.id) {
        const subtasks = c.subtasks || [];
        return { ...c, subtasks: subtasks.filter(s => s.id !== subtaskId) };
      }
      return c;
    }).filter(c => c.id !== subtaskId));
  };

  const handleSimulateUrlText = () => {
    if (!docLinkOrText.trim()) return;
    if (isUrl(docLinkOrText)) {
      setIsSimulatingDocs(true);
      setTimeout(() => {
        setIsSimulatingDocs(false);
        setDocLinkOrText(
          (prev) =>
            `${prev}\n\n[Texto automático extraído do Google Docs]: Campanha de posicionamento de governança corporativa, destacando transparência financeira, integridade de compliance e proteção estatutária de acionistas para holding.`,
        );
      }, 1200);
    }
  };

    const handleAutoSaveClose = (e?: React.MouseEvent) => {
    if (e && e.target !== e.currentTarget) return; // Only trigger if clicking exactly the backdrop

    if (!editingCard && (!title.trim() || title === "Pauta Sem Título")) {
      onClose();
      return;
    }
    
    if (title.trim()) {
      handleSave();
    } else {
      onClose();
    }
  };

  const handleSave = () => {
    if (!title.trim()) {
      alert("Por favor, informe um título válido para a demanda.");
      return;
    }

    onSaveDemand({
      id: editingCard?.id,
      title,
      theme,
      brandId,
      stage,
      assignedTo,
      priorityName,
      priorityColor,
      dueDate: dueDate || undefined,
      description: docLinkOrText,
      figmaUrl: figmaUrl || undefined,
    });
  };

  const handleSubmitComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCommentText.trim() || !editingCard) return;
    onAddComment(editingCard.id, newCommentText);
    setNewCommentText("");
  };

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6 md:p-12 animate-in fade-in duration-200 bg-black/60 backdrop-blur-sm"
      onClick={handleAutoSaveClose}
    >
      {/* Container */}
      <div
        className={`w-full max-w-[1400px] h-full max-h-[90vh] flex flex-col flex-1 overflow-hidden relative rounded-xl shadow-2xl animate-in zoom-in-95 duration-200 ${
          isDarkMode
            ? "bg-[#0f111a] border border-zinc-800 text-zinc-100"
            : "bg-white border border-slate-200 text-slate-800"
        }`}
        style={{ borderTop: `6px solid ${priorityColor}` }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header section */}
        <div
          className={`flex flex-col border-b p-5 sticky top-0 z-20 ${isDarkMode ? "border-zinc-800 bg-[#151926]/90" : "border-slate-200 bg-slate-50/90"}`}
        >
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-3 w-full mr-4">
              {/* TÍTULO INTELIGENTE */}
              <div className="flex-1 w-full relative">
                {(editingCard?.projectId || editingCard?.parentTaskId) && (
                  <div 
                    style={{ fontFamily: "Segoe UI, sans-serif" }} className={`flex flex-wrap items-center gap-1.5 text-[11px] font-medium mb-1.5 px-2 py-1 rounded-md transition-colors ${isDarkMode ? "text-zinc-400" : "text-slate-500"}`}
                  >
                    {editingCard?.projectId && getPathItems(editingCard.projectId, projects).length > 0 && (
                      <>
                        <ChevronDown className="w-3.5 h-3.5 opacity-70" />
                        {getPathItems(editingCard.projectId, projects).map((item, index, array) => (
                          <React.Fragment key={item.id}>
                            <div className="flex items-center gap-1.5">
                              {item.type === 'folder' ? (
                                <Folder className="w-3 h-3 text-indigo-400" fill="currentColor" fillOpacity={0.2} />
                              ) : (
                                <div className="w-2 h-2 rounded-full border-[1.5px] border-current opacity-70" style={{ color: item.color || '#6366f1' }} />
                              )}
                              <span>{item.name}</span>
                            </div>
                            {index < array.length - 1 && (
                              <span className="opacity-40 font-light mx-0.5">/</span>
                            )}
                          </React.Fragment>
                        ))}
                      </>
                    )}

                    {editingCard?.parentTaskId && (
                      <>
                        {editingCard?.projectId && getPathItems(editingCard.projectId, projects).length > 0 && (
                          <span className="opacity-40 font-light mx-0.5">/</span>
                        )}
                        <div 
                          className="flex items-center gap-1.5 cursor-pointer hover:underline text-indigo-500"
                          onClick={() => {
                             // Go to parent task
                             const parentTask = cards?.find(c => c.id === editingCard.parentTaskId);
                             if (parentTask) {
                               onSaveDemand({
                                 id: editingCard?.id,
                                 title,
                                 theme,
                                 brandId,
                                 stage,
                                 assignedTo,
                                 priorityName,
                                 priorityColor,
                                 dueDate: dueDate || undefined,
                                 description: docLinkOrText,
                                 figmaUrl: figmaUrl || undefined,
                               });
                               setTimeout(() => {
                                 setEditingCard(parentTask);
                                 setIsDemandModalOpen(true);
                               }, 100);
                             }
                          }}
                        >
                          <FileText className="w-3 h-3 text-indigo-400" fill="currentColor" fillOpacity={0.2} />
                          <span>Subtarefa de: {cards?.find(c => c.id === editingCard.parentTaskId)?.title || 'Tarefa Principal'}</span>
                        </div>
                      </>
                    )}
                  </div>
                )}
                {isEditingTitle ? (
                  <input
                    type="text"
                    autoFocus
                    placeholder="Ex: Pauta de Campanhas GCR"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    onBlur={() => {
                      setIsEditingTitle(false);
                      handleSave();
                    }}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") setIsEditingTitle(false);
                    }}
                    className={`w-full bg-transparent border-b-2 border-indigo-500 text-lg font-bold outline-none px-2 py-1.5 ${isDarkMode ? "text-white" : "text-slate-800"} transition-colors`}
                  />
                ) : (
                  <div
                    onDoubleClick={() => setIsEditingTitle(true)}
                    title="Clique duplo para editar o título"
                    className="group flex items-center justify-between gap-3 px-2 py-1.5 cursor-pointer min-h-[44px] transition duration-150 rounded hover:bg-black/5 dark:hover:bg-white/5"
                  >
                    <span
                      className={`text-lg font-extrabold tracking-tight select-none truncate ${isDarkMode ? "text-white" : "text-slate-800"}`}
                    >
                      {title || "Pauta Sem Título"}
                    </span>
                  </div>
                )}
              </div>
            </div>

            <div className="flex items-center gap-2">
              {editingCard?.driveFolderUrl && (
                <a
                  href={editingCard.driveFolderUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold bg-emerald-500/10 text-emerald-500 hover:bg-emerald-500/20 transition-colors"
                  title="Abrir pasta do Drive"
                >
                  <Folder className="w-3.5 h-3.5" />
                  <span>Drive</span>
                </a>
              )}
              <button
                type="button"
                onClick={() => handleAutoSaveClose()}
                className="p-2 rounded-xl transition text-zinc-400 hover:text-white hover:bg-zinc-800 shrink-0"
                title="Fechar painel"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>

        {/* Modal Scrollable Body */}
        <div className={`flex flex-1 overflow-hidden ${isDarkMode ? "bg-transparent" : "bg-white"}`}>
          {/* Main Left Pane */}
          <div className="flex-1 overflow-y-auto p-6 space-y-8">
            <div
              ref={popoverRef}
              className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-5 relative z-30 px-2"
              style={{ fontFamily: "Segoe UI, sans-serif" }} id="parameters-dashboard-panel"
            >
              {/* 1. Status Fila Kanban */}
              <div className="flex items-center gap-4">
                <div className={`w-32 flex items-center gap-2 ${isDarkMode ? "text-zinc-500" : "text-slate-500"}`}>
                  <Target className="w-4 h-4" />
                  <span className="text-[13px] font-medium">Status</span>
                </div>
                <div className="flex-1 relative">
                  <button
                    type="button"
                    onClick={() =>
                      setActivePopover(activePopover === "status" ? null : "status")
                    }
                    className={`h-[28px] px-2.5 inline-flex items-center gap-2 rounded-lg text-xs font-semibold bg-slate-100 hover:bg-slate-200 dark:bg-zinc-800/60 dark:hover:bg-zinc-700 transition ${isDarkMode ? "text-zinc-200" : "text-slate-800"}`}
                  >
                    <span>
                      {kanbanColumns.find((c) => c.id === stage)?.title || stage}
                    </span>
                    <span className="text-[10px] opacity-60">▶</span>
                  </button>
                  {activePopover === "status" && (
                    <div
                      className={`absolute top-full left-0 mt-1.5 z-40 w-56 border rounded-xl shadow-2xl p-1 ${isDarkMode ? "bg-[#0f111a] border-zinc-800 text-zinc-100" : "bg-white border-slate-200 text-slate-800"}`}
                    >
                      {kanbanColumns.map((col) => (
                        <button
                          type="button"
                          key={col.id}
                          onClick={() => {
                            setStage(col.id);
                            setActivePopover(null);
                          }}
                          className={`w-full text-left px-3 py-2 text-xs rounded-lg transition flex items-center justify-between ${isDarkMode ? "hover:bg-zinc-900 text-zinc-200" : "hover:bg-slate-100 text-slate-800"}`}
                        >
                          <span className="font-semibold">{col.title}</span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* 2. Responsável */}
              <div className="flex items-center gap-4">
                <div className={`w-32 flex items-center gap-2 ${isDarkMode ? "text-zinc-500" : "text-slate-500"}`}>
                  <User className="w-4 h-4" />
                  <span className="text-[13px] font-medium">Responsáveis</span>
                </div>
                <div className="flex-1 relative">
                  <button
                    type="button"
                    onClick={() =>
                      setActivePopover(activePopover === "assignee" ? null : "assignee")
                    }
                    className={`flex items-center gap-2 text-xs transition ${isDarkMode ? "text-zinc-200 hover:text-white" : "text-slate-800 hover:text-black"}`}
                  >
                    {assignedTo.length > 0 ? (
                      <div className="flex items-center gap-2">
                        <div className="flex -space-x-1.5">
                          {assignedTo.map((name) => {
                            const user = allUsers.find((u) => u.name === name);
                            if (!user) return null;
                            return (
                              <div
                                key={user.id}
                                className={`w-6 h-6 rounded-full flex items-center justify-center text-[9px] font-bold text-white shadow-sm border border-black/10 shrink-0 ${user.avatarColor}`}
                              >
                                {user.name.substring(0,2).toUpperCase()}
                              </div>
                            );
                          })}
                        </div>
                        <span className="font-medium">
                          {assignedTo.join(", ")}
                        </span>
                      </div>
                    ) : (
                      <span className="text-zinc-500 italic">Vazio</span>
                    )}
                  </button>
                  {activePopover === "assignee" && (
                    <div
                      className={`absolute top-full left-0 mt-1.5 z-40 w-64 border rounded-xl shadow-2xl p-1 ${isDarkMode ? "bg-[#0f111a] border-zinc-800 text-zinc-100" : "bg-white border-slate-200 text-slate-800"}`}
                    >
                      <div
                        className={`px-2.5 py-1 text-[9px] uppercase font-semibold tracking-wider text-zinc-500 border-b ${isDarkMode ? "border-zinc-850" : "border-slate-200"}`}
                      >
                        Integrantes
                      </div>
                      {allUsers.map((usr) => (
                        <button
                          type="button"
                          key={usr.id}
                          onClick={() => {
                            setAssignedTo((prev) =>
                              prev.includes(usr.name)
                                ? prev.filter((n) => n !== usr.name)
                                : [...prev, usr.name],
                            );
                          }}
                          className={`w-full text-left px-2 py-1.5 rounded-lg transition flex items-center gap-2 text-xs mt-0.5 ${assignedTo.includes(usr.name) ? (isDarkMode ? "bg-indigo-900/50 text-indigo-200" : "bg-indigo-100 text-indigo-700") : isDarkMode ? "hover:bg-zinc-900 text-zinc-200" : "hover:bg-slate-100 text-slate-800"}`}
                        >
                          <div className={`w-5.5 h-5.5 rounded-full flex items-center justify-center text-[8px] font-bold text-white shrink-0 ${usr.avatarColor}`}>
                            {usr.name.substring(0,2).toUpperCase()}
                          </div>
                          <div className="truncate">
                            <p className="font-semibold leading-tight">
                              {usr.name.split(" (")[0]}
                            </p>
                            <p className="text-[9px] text-zinc-500 leading-none mt-0.5 capitalize">
                              {usr.role}
                            </p>
                          </div>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* 3. Prazo Entrega */}
              <div className="flex items-center gap-4">
                <div className={`w-32 flex items-center gap-2 ${isDarkMode ? "text-zinc-500" : "text-slate-500"}`}>
                  <Calendar className="w-4 h-4" />
                  <span className="text-[13px] font-medium">Datas</span>
                </div>
                <div className="flex-1 flex items-center gap-2">
                  <span className={`text-xs ${isDarkMode ? 'text-zinc-400' : 'text-slate-500'}`}>Início <span className="opacity-60">→</span></span>
                  <div className="relative flex items-center">
                    <div
                      className={`flex items-center gap-1 text-xs font-semibold transition hover:opacity-80 ${dueDate ? 'text-red-500' : (isDarkMode ? 'text-zinc-400' : 'text-slate-500')}`}
                    >
                      <Calendar className="w-3.5 h-3.5" />
                      {dueDate ? new Date(dueDate + 'T12:00:00').toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: '2-digit' }) : 'Vazio'}
                    </div>
                    <input
                      type="date"
                      value={dueDate || ""}
                      onChange={(e) => setDueDate(e.target.value)}
                      className="absolute inset-0 w-full h-full opacity-0 cursor-pointer [&::-webkit-calendar-picker-indicator]:absolute [&::-webkit-calendar-picker-indicator]:w-full [&::-webkit-calendar-picker-indicator]:h-full [&::-webkit-calendar-picker-indicator]:opacity-0 [&::-webkit-calendar-picker-indicator]:cursor-pointer"
                    />
                  </div>
                </div>
              </div>

              {/* 4. Prioridade */}
              <div className="flex items-center gap-4">
                <div className={`w-32 flex items-center gap-2 ${isDarkMode ? "text-zinc-500" : "text-slate-500"}`}>
                  <Flag className="w-4 h-4" />
                  <span className="text-[13px] font-medium">Prioridade</span>
                </div>
                <div className="flex-1 relative">
                  <button
                    type="button"
                    onClick={() =>
                      setActivePopover(activePopover === "priority" ? null : "priority")
                    }
                    className={`flex items-center gap-1.5 text-xs font-medium transition hover:opacity-80 ${isDarkMode ? 'text-zinc-200' : 'text-slate-800'}`}
                  >
                    {priorityName ? (
                      <>
                        <Flag className="w-3.5 h-3.5" style={{ color: priorityColor, fill: priorityColor }} />
                        <span>{priorityName}</span>
                      </>
                    ) : (
                      <span className="text-zinc-500 italic">Vazio</span>
                    )}
                  </button>
                  {activePopover === "priority" && (
                    <div
                      className={`absolute top-full left-0 mt-1.5 z-40 w-48 border rounded-xl shadow-2xl p-1 ${isDarkMode ? "bg-[#0f111a] border-zinc-800 text-zinc-100" : "bg-white border-slate-200 text-slate-800"}`}
                    >
                      {PRIORITIES.map((p) => (
                        <button
                          type="button"
                          key={p.name}
                          onClick={() => {
                            setPriorityName(p.name);
                            setPriorityColor(p.color);
                            setActivePopover(null);
                          }}
                          className={`w-full text-left px-3 py-2 text-xs rounded-lg transition flex items-center gap-2 ${isDarkMode ? "hover:bg-zinc-900 text-zinc-200" : "hover:bg-slate-100 text-slate-800"}`}
                        >
                          <Flag className="w-3.5 h-3.5" style={{ color: p.color, fill: p.color }} />
                          <span className="font-semibold">{p.name}</span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          {/* TABS */}
          <div className={`flex border-b mb-6 ${isDarkMode ? "border-zinc-800" : "border-slate-200"}`}>
            <button onClick={() => setActiveModalTab("details")} className={`px-6 py-3 text-xs font-bold uppercase tracking-wider transition-colors border-b-2 ${activeModalTab === "details" ? "border-indigo-500 text-indigo-500" : "border-transparent text-slate-500 hover:text-slate-800 dark:text-zinc-500 dark:hover:text-zinc-300"}`}>Detalhes da Tarefa</button>
            <button onClick={() => setActiveModalTab("reviewer")} className={`px-6 py-3 text-xs font-bold uppercase tracking-wider transition-colors border-b-2 flex items-center gap-2 ${activeModalTab === "reviewer" ? "border-indigo-500 text-indigo-500" : "border-transparent text-slate-500 hover:text-slate-800 dark:text-zinc-500 dark:hover:text-zinc-300"}`}><Sparkles className="w-3 h-3" /> Revisor de Imagem</button>
          </div>
          {/* TAB CONTENT */}
          {activeModalTab === "details" && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 relative z-10">
              {/* LEFT COLUMN: DESCRIPTION */}
              <div className="lg:col-span-12 space-y-6">
                <div className={`p-5 rounded-xl space-y-4 ${isDarkMode ? "bg-transparent border-zinc-800" : "bg-transparent border-slate-200"} border`}>
                  <div className={`flex items-center justify-between border-b pb-2.5 ${isDarkMode ? "border-zinc-800" : "border-slate-100"}`}>
                    <h4 className={`text-[10.5px] font-bold font-['Archivo'] uppercase tracking-widest flex items-center gap-1.5 ${isDarkMode ? "text-zinc-400" : "text-slate-500"}`}>Descrição da Demanda</h4>
                  </div>
                  <div className="space-y-3">
                    <div className="flex gap-2">
                      <div className="flex-1 w-full">
                        <RichTextEditor content={docLinkOrText} onChange={(html) => setDocLinkOrText(html)} isDarkMode={isDarkMode} />
                      </div>
                      {isUrl(docLinkOrText) && (
                        <button type="button" onClick={handleSimulateUrlText} disabled={isSimulatingDocs} className="bg-indigo-600 hover:bg-indigo-500 text-white font-bold px-3.5 rounded-xl text-xs flex flex-col items-center justify-center gap-1 transition whitespace-nowrap shrink-0 max-h-[46px]" title="Simular Extração do Google Docs">
                          {isSimulatingDocs ? <Loader2 className="w-4 h-4 animate-spin" /> : <><Sparkles className="w-4 h-4" /><span className="text-[9px]">Extrair</span></>}
                        </button>
                      )}
                    </div>
                    {isUrl(docLinkOrText) && (
                      <div className="flex items-center gap-1.5 p-2 rounded-lg bg-zinc-900 border border-zinc-800">
                        <ExternalLink className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
                        <span className="text-[10px] text-zinc-400">Link de Apoio detectado:</span>
                        <a href={docLinkOrText} target="_blank" rel="noopener noreferrer" className="text-[10px] font-semibold text-indigo-400 hover:underline truncate">{docLinkOrText}</a>
                      </div>
                    )}
                  </div>
                </div>
              </div>
              {/* SECOND: FIGMA CANVAS EMBED INTEGRATION */}
              <div className="lg:col-span-12 space-y-6">
                <div className={`p-5 rounded-xl space-y-4 border ${isDarkMode ? "bg-transparent border-zinc-800" : "bg-transparent border-slate-200"}`}>
                  <div className={`flex items-center justify-between border-b pb-2.5 ${isDarkMode ? "border-zinc-800" : "border-slate-100"}`}>
                    <h4 className={`text-[10.5px] font-bold font-['Archivo'] uppercase tracking-widest flex items-center gap-1.5 ${isDarkMode ? "text-zinc-400" : "text-slate-500"}`}>Design</h4>
                  </div>
                  <input type="text" placeholder="<iframe src=..." value={figmaUrl} onChange={(e) => setFigmaUrl(e.target.value)} className="w-full text-xs font-mono px-3.5 py-2 rounded-xl border border-zinc-800 bg-zinc-950 text-zinc-200 outline-none focus:border-cyan-400 transition" />
                  {figmaFileInfo && isFigmaConnected() && (
                    <div className="flex items-center gap-2 p-2.5 bg-purple-600/10 border border-purple-500/20 rounded-lg">
                      {figmaLoading && <Loader2 className="w-3 h-3 animate-spin text-purple-400" />}
                      <span className="text-[10px] font-bold text-purple-300 truncate">{figmaFileInfo.name}</span>
                      <span className="text-[9px] text-purple-400/60 font-mono ml-auto shrink-0">{new Date(figmaFileInfo.lastModified).toLocaleDateString("pt-BR")}</span>
                    </div>
                  )}
                  <div className="border border-zinc-800 rounded-xl overflow-hidden bg-slate-950 h-[400px] flex items-center justify-center relative shadow-inner">
                    {figmaEmbedSrc ? (
                      <iframe
                        src={figmaEmbedSrc}
                        className="w-full h-full border-0"
                        allowFullScreen
                        allow="clipboard-write; popups"
                      />
                    ) : (
                      <div className="text-zinc-600 flex flex-col items-center gap-2"><ImageIcon className="w-8 h-8 opacity-20" /><span className="text-[10px] font-mono tracking-wider uppercase opacity-50">Nenhum embed vinculado</span></div>
                    )}
                  </div>
                </div>
              </div>
              {/* SUBTASKS MANAGER */}
              <div className="lg:col-span-12 space-y-6">
                <div className={`p-5 rounded-xl space-y-4 border ${isDarkMode ? "bg-transparent border-zinc-800" : "bg-transparent border-slate-200"}`}>
                  <div className={`flex items-center justify-between border-b pb-2.5 ${isDarkMode ? "border-zinc-800" : "border-slate-100"}`}>
                    <h4 className={`text-[10.5px] font-bold font-['Archivo'] uppercase tracking-widest flex items-center gap-1.5 ${isDarkMode ? "text-zinc-400" : "text-slate-500"}`}>Subtarefas ({localSubtasks.length || 0})</h4>
                  </div>
                  <div className="space-y-2">
                    {localSubtasks.map((subtask, index) => (
                      <div key={subtask.id} className={`flex items-center gap-3 py-2 px-1 border-b ${isDarkMode ? 'border-zinc-800' : 'border-slate-100'}`}>
                        
                        {/* STATUS ICON */}
                        <div className="relative">
                          <button onClick={() => setSubtaskPopover(subtaskPopover?.id === subtask.id && subtaskPopover?.type === 'status' ? null : { type: 'status', id: subtask.id })} className="w-5 h-5 flex items-center justify-center relative cursor-pointer group shrink-0">
                            {subtask.stage === 'done' ? (
                              <div className="w-5 h-5 rounded-full bg-emerald-500 flex items-center justify-center shadow-sm">
                                <span className="text-[10px] text-white font-bold">✓</span>
                              </div>
                            ) : subtask.stage === 'alteracao' ? (
                              <div className="w-5 h-5 rounded-full border-2 border-red-500 bg-white overflow-hidden relative shadow-sm">
                                <div className="absolute bottom-0 left-0 w-full h-[75%] bg-red-500" />
                              </div>
                            ) : subtask.stage === 'em_aprovacao' ? (
                              <div className="w-5 h-5 rounded-full border-2 border-amber-400 bg-white overflow-hidden relative shadow-sm">
                                <div className="absolute bottom-0 left-0 w-full h-1/2 bg-amber-400" />
                              </div>
                            ) : (
                              <div className={`w-5 h-5 rounded-full border-2 ${isDarkMode ? 'border-zinc-600 bg-transparent' : 'border-slate-300 bg-white'} shadow-sm group-hover:border-indigo-400`} />
                            )}
                          </button>
                          
                          {/* STATUS POPOVER */}
                          {subtaskPopover?.id === subtask.id && subtaskPopover?.type === 'status' && (
                            <div className={`absolute top-6 left-0 w-40 z-50 rounded-lg shadow-xl border ${isDarkMode ? 'bg-zinc-900 border-zinc-700' : 'bg-white border-slate-200'} py-1 flex flex-col`}>
                              <button onClick={() => { handleUpdateSubtask(subtask.id, { stage: 'a_fazer' }); setSubtaskPopover(null); }} className={`text-left px-3 py-1.5 text-xs hover:bg-indigo-50 hover:text-indigo-600 ${isDarkMode ? 'hover:bg-zinc-800' : ''}`}>A Fazer</button>
                              <button onClick={() => { handleUpdateSubtask(subtask.id, { stage: 'em_aprovacao' }); setSubtaskPopover(null); }} className={`text-left px-3 py-1.5 text-xs hover:bg-indigo-50 hover:text-indigo-600 ${isDarkMode ? 'hover:bg-zinc-800' : ''}`}>Em Aprovação</button>
                              <button onClick={() => { handleUpdateSubtask(subtask.id, { stage: 'alteracao' }); setSubtaskPopover(null); }} className={`text-left px-3 py-1.5 text-xs hover:bg-indigo-50 hover:text-indigo-600 ${isDarkMode ? 'hover:bg-zinc-800' : ''}`}>Alteração</button>
                              <button onClick={() => { handleUpdateSubtask(subtask.id, { stage: 'done' }); setSubtaskPopover(null); }} className={`text-left px-3 py-1.5 text-xs hover:bg-indigo-50 hover:text-indigo-600 ${isDarkMode ? 'hover:bg-zinc-800' : ''}`}>Concluída</button>
                            </div>
                          )}
                        </div>

                        {/* SUBTASK TITLE */}
                        <span 
                          onClick={() => {
                            if (editingCard) {
                              handleSave();
                              setTimeout(() => {
                                setEditingCard(subtask);
                                setIsDemandModalOpen(true);
                              }, 100);
                            }
                          }}
                          className={`flex-1 text-[13px] font-medium cursor-pointer hover:underline ${subtask.stage === "done" ? "line-through opacity-50" : ""} ${isDarkMode ? "text-zinc-200 hover:text-indigo-400" : "text-slate-800 hover:text-indigo-600"}`}
                        >
                          {index + 1}. {subtask.title}
                        </span>
                        
                        {/* DUE DATE */}
                        <div className="relative shrink-0 flex items-center justify-center">
                          <button className={`flex items-center gap-1 text-[10px] font-semibold transition hover:opacity-80 px-2 py-1 rounded ${subtask.dueDate ? 'text-red-500' : (isDarkMode ? 'text-zinc-500 hover:bg-zinc-800' : 'text-slate-400 hover:bg-slate-100')}`}>
                            <Calendar className="w-3.5 h-3.5" />
                            {subtask.dueDate ? new Date(subtask.dueDate + 'T12:00:00').toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' }) : ''}
                          </button>
                          <input
                            type="date"
                            value={subtask.dueDate || ""}
                            onChange={(e) => handleUpdateSubtask(subtask.id, { dueDate: e.target.value })}
                            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer [&::-webkit-calendar-picker-indicator]:absolute [&::-webkit-calendar-picker-indicator]:w-full [&::-webkit-calendar-picker-indicator]:h-full [&::-webkit-calendar-picker-indicator]:opacity-0 [&::-webkit-calendar-picker-indicator]:cursor-pointer"
                          />
                        </div>

                        {/* ASSIGNEE */}
                        <div className="relative shrink-0 flex items-center justify-center">
                          <button onClick={() => setSubtaskPopover(subtaskPopover?.id === subtask.id && subtaskPopover?.type === 'assignee' ? null : { type: 'assignee', id: subtask.id })} className="w-6 h-6 rounded-full overflow-hidden shrink-0 border border-slate-200 hover:ring-2 ring-indigo-400 cursor-pointer flex items-center justify-center text-[10px] font-bold text-white bg-indigo-500">
                            {(() => {
                              const assigned = subtask.assignedTo?.[0];
                              if (assigned) {
                                const user = allUsers.find(u => u.name === assigned);
                                if (user?.avatarUrl) return <img src={user.avatarUrl} alt={user.name} className="w-full h-full object-cover" />;
                                return assigned.substring(0,2).toUpperCase();
                              }
                              return <span className="text-[10px]"><User className="w-3 h-3 text-white"/></span>;
                            })()}
                          </button>
                          
                          {/* ASSIGNEE POPOVER */}
                          {subtaskPopover?.id === subtask.id && subtaskPopover?.type === 'assignee' && (
                            <div className={`absolute top-8 right-0 w-48 z-50 rounded-lg shadow-xl border ${isDarkMode ? 'bg-zinc-900 border-zinc-700' : 'bg-white border-slate-200'} py-1 max-h-48 overflow-y-auto`}>
                              {allUsers.map(user => (
                                <button key={user.id} onClick={() => { handleUpdateSubtask(subtask.id, { assignedTo: [user.name] }); setSubtaskPopover(null); }} className={`w-full flex items-center gap-2 px-3 py-1.5 text-xs hover:bg-indigo-50 hover:text-indigo-600 ${isDarkMode ? 'hover:bg-zinc-800 text-zinc-300 hover:text-white' : 'text-slate-700'}`}>
                                  <div className="w-5 h-5 rounded-full overflow-hidden shrink-0 bg-indigo-500 text-white flex items-center justify-center font-bold text-[8px]">
                                    {user.avatarUrl ? <img src={user.avatarUrl} className="w-full h-full object-cover"/> : user.name.substring(0,2).toUpperCase()}
                                  </div>
                                  <span className="truncate">{user.name}</span>
                                </button>
                              ))}
                              <button onClick={() => { handleUpdateSubtask(subtask.id, { assignedTo: [] }); setSubtaskPopover(null); }} className="w-full text-left px-3 py-1.5 text-xs text-red-500 hover:bg-red-50 mt-1">
                                Remover responsável
                              </button>
                            </div>
                          )}
                        </div>

                        {/* PRIORITY */}
                        <div className="relative shrink-0 flex items-center justify-center">
                          <button onClick={() => setSubtaskPopover(subtaskPopover?.id === subtask.id && subtaskPopover?.type === 'priority' ? null : { type: 'priority', id: subtask.id })} className="p-1.5 rounded hover:bg-slate-100 dark:hover:bg-zinc-800 cursor-pointer">
                            {(() => {
                               const prioColor = PRIORITIES.find(p => p.name === subtask.priorityName)?.color || '#94a3b8';
                               return <Flag className="w-4 h-4" style={{ color: prioColor, fill: subtask.priorityName && subtask.priorityName !== 'Baixa' ? prioColor : 'none', opacity: subtask.priorityName ? 1 : 0.5 }} />;
                            })()}
                          </button>
                          
                          {/* PRIORITY POPOVER */}
                          {subtaskPopover?.id === subtask.id && subtaskPopover?.type === 'priority' && (
                            <div className={`absolute top-8 right-0 w-32 z-50 rounded-lg shadow-xl border ${isDarkMode ? 'bg-zinc-900 border-zinc-700' : 'bg-white border-slate-200'} py-1 flex flex-col`}>
                              {PRIORITIES.map(p => (
                                <button key={p.name} onClick={() => { handleUpdateSubtask(subtask.id, { priorityName: p.name, priorityColor: p.color }); setSubtaskPopover(null); }} className={`flex items-center gap-2 px-3 py-1.5 text-xs hover:bg-indigo-50 ${isDarkMode ? 'hover:bg-zinc-800' : ''}`}>
                                  <Flag className="w-3 h-3" style={{ color: p.color, fill: p.color }} />
                                  <span>{p.name}</span>
                                </button>
                              ))}
                            </div>
                          )}
                        </div>

                        <button onClick={() => { if (handleDeleteSubtask) handleDeleteSubtask(subtask.id); }} className="p-1.5 text-zinc-400 hover:text-red-500 transition opacity-0 group-hover:opacity-100 shrink-0"><Trash2 className="w-3.5 h-3.5" /></button>
                      </div>
                    ))}
                  </div>
                  <div className="mt-2 flex">
                    <input type="text" value={newSubtaskTitleModal} onChange={(e) => setNewSubtaskTitleModal(e.target.value)} onKeyDown={async (e) => { 
                      if (e.key === "Enter") { 
                        e.preventDefault(); 
                        if (newSubtaskTitleModal && editingCard && onAddSubtask) { 
                          handleSave();
                          const newTitle = newSubtaskTitleModal;
                          setNewSubtaskTitleModal(""); 
                          const newSubtask = await onAddSubtask(editingCard.id, newTitle); 
                          if (newSubtask) {
                            setTimeout(() => {
                              setEditingCard(newSubtask);
                              setIsDemandModalOpen(true);
                            }, 50);
                          }
                        } 
                      } 
                    }} placeholder="+ Add Tarefa" className={`flex-1 px-1 py-1 text-xs bg-transparent outline-none transition ${isDarkMode ? "text-zinc-400 focus:text-zinc-100" : "text-slate-500 focus:text-slate-800"}`} />
                  </div>
                </div>
              </div>
            </div>
          )}
          {activeModalTab === "reviewer" && (
            <div className="flex-1 overflow-y-auto">
              <ImageReviewer />
            </div>
          )}
        
          </div>
          {/* Right Pane (Activity/Comments) */}
          <div className={`w-80 lg:w-[380px] shrink-0 border-l flex flex-col ${isDarkMode ? "border-zinc-800 bg-zinc-950/30" : "border-slate-200 bg-slate-50/50"}`}>
            <div className="flex-1 overflow-y-auto p-5 space-y-6 flex flex-col">
              <div className={`flex items-center justify-between border-b pb-2.5 ${isDarkMode ? "border-zinc-800" : "border-slate-100"}`}>
                <h4 className={`text-[10.5px] font-bold font-['Archivo'] uppercase tracking-widest flex items-center gap-1.5 ${isDarkMode ? "text-zinc-400" : "text-slate-500"}`}>
                  Activity
                </h4>
              </div>

              {/* Activity List */}
              <div ref={activityListRef} className="flex-1 overflow-y-auto space-y-4 pr-1">
                {(() => {
                  if (!editingCard) return null;
                  const cardLogs = (logs || []).filter(l => l.cardId === editingCard.id).map(l => ({ type: 'log', id: l.id, author: l.userName, text: l.action, timestamp: l.timestamp }));
                  const cardComments = (comments || []).filter(c => c.cardId === editingCard.id).map(c => ({ type: 'comment', id: c.id, author: c.author, text: c.text, timestamp: c.timestamp }));
                  
                  // Sort activities newest first
                  const activities = [...cardLogs, ...cardComments].sort((a, b) => {
                    const parseDate = (ts: string) => {
                      if (!ts) return 0;
                      try {
                        const parts = ts.split(' ');
                        if (parts.length !== 2) return 0;
                        const dateParts = parts[0].split('/');
                        const timeParts = parts[1].split(':');
                        if (dateParts.length === 3 && timeParts.length >= 2) {
                          const y = parseInt(dateParts[2].length === 2 ? '20'+dateParts[2] : dateParts[2]);
                          return new Date(y, parseInt(dateParts[1])-1, parseInt(dateParts[0]), parseInt(timeParts[0]), parseInt(timeParts[1])).getTime();
                        }
                        if (dateParts.length === 2) {
                          return new Date(new Date().getFullYear(), parseInt(dateParts[1])-1, parseInt(dateParts[0]), parseInt(timeParts[0]), parseInt(timeParts[1])).getTime();
                        }
                        return 0;
                      } catch { return 0; }
                    };
                    return parseDate(b.timestamp) - parseDate(a.timestamp);
                  });
                  
                  if (activities.length === 0) {
                    return <p className="text-xs text-zinc-500 text-center py-4 italic">Nenhuma atividade registrada.</p>;
                  }

                  return activities.map(act => (
                    <div key={act.id} className="flex gap-3 text-xs text-left group">
                      <div className="mt-1 flex-shrink-0">
                        {act.type === 'log' ? (
                          <div className={`w-1.5 h-1.5 rounded-full mt-1.5 ${isDarkMode ? 'bg-zinc-600' : 'bg-slate-400'}`} />
                        ) : (
                          <div className="w-5 h-5 rounded-full bg-indigo-600/30 text-indigo-300 font-bold flex items-center justify-center text-[9px] font-mono shadow border border-indigo-500/15">
                            {act.author.substring(0, 2).toUpperCase()}
                          </div>
                        )}
                      </div>
                      <div className="flex-1">
                        <div className="flex justify-between items-start gap-2">
                          <span className={`${isDarkMode ? 'text-zinc-300' : 'text-slate-600'}`}>
                            {act.type === 'log' ? (
                              <>
                                <span className="font-semibold mr-1">{act.author}</span>
                                <span className={isDarkMode ? 'text-zinc-400' : 'text-slate-500'}>{act.text}</span>
                              </>
                            ) : (
                              <>
                                <span className="font-semibold block mb-0.5">{act.author}</span>
                                <span className={isDarkMode ? 'text-zinc-300' : 'text-slate-700'} dangerouslySetInnerHTML={{ __html: act.text }} />
                              </>
                            )}
                          </span>
                          <span className={`text-[10px] whitespace-nowrap shrink-0 ${isDarkMode ? 'text-zinc-500' : 'text-slate-400'}`}>
                            {act.timestamp}
                          </span>
                          <button onClick={() => act.type === 'log' ? deleteLog(act.id) : deleteComment(act.id)} className="p-1 opacity-0 group-hover:opacity-100 hover:text-red-500 transition text-zinc-400" title="Excluir">
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ));
                })()}
              </div>

              {/* Comment Insertion form */}
              <div className="mt-4 pt-4 border-t border-slate-200 dark:border-zinc-800 shrink-0">
                <form onSubmit={handleSubmitComment} className="flex flex-col gap-2 relative">
                  <div className="relative w-full">
                    <RichTextEditor 
                      content={newCommentText} 
                      onChange={(html) => setNewCommentText(html)} 
                      isDarkMode={isDarkMode} 
                    />
                    <div className="flex justify-end mt-2">
                      <button type="submit" className="bg-indigo-600 hover:bg-indigo-500 text-white font-bold px-4 py-1.5 rounded-lg text-xs transition">
                        Enviar
                      </button>
                    </div>
                  </div>
                </form>
              </div>

            </div>
          </div>
        </div>

        {/* Modal Footer Controls */}
        <div
          className={`p-5 border-t flex items-center justify-end gap-3 sticky bottom-0 z-20 ${isDarkMode ? "border-zinc-800 bg-[#151926]/90" : "border-slate-200 bg-slate-50/90"}`}
        >
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-extrabold rounded-xl border border-zinc-800 hover:bg-zinc-900 text-zinc-400 hover:text-white transition cursor-pointer"
          >
            Cancelar
          </button>

          <button
            type="button"
            onClick={handleSave}
            className="px-6 py-2.5 text-xs font-extrabold rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg shadow-indigo-600/15 hover:shadow-indigo-500/25 transition flex items-center gap-1.5 cursor-pointer"
          >
            <span>
              {editingCard
                ? "Salvar Alterações \u2713"
                : "Criar Demanda \u271a"}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
};