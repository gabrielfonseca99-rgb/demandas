import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import {
  NotificationItem, Brand, UserProfile, DemandCard, ProjectItem,
  KanbanColumn, ChangeLog, DemandComment, SavedTemplate, AutomationRule
} from '../types';
import {
  INITIAL_BRANDS, USERS, INITIAL_PROJECTS, INITIAL_CARDS,
  INITIAL_LOGS, INITIAL_NOTIFICATIONS, INITIAL_COMMENTS,
  INITIAL_COLUMNS, INITIAL_STATUSES, INITIAL_PRIORITIES,
  INITIAL_TEMPLATES, INITIAL_AUTOMATIONS
} from '../data/seedData';

import { api } from "../api";
import { loadFromStorage, saveToStorage, generateId, formatTimestamp, formatCommentDate } from '../utils/helpers';
import { isAutoUploadEnabled, simulateUploadToDrive } from '../services/driveService';
import { createDriveFolder } from '../services/googleDriveService';

// ==========================================
// CONTEXT TYPES
// ==========================================

export type TabId = 'home' | 'painel' | 'brands' | 'generator' | 'templates' | 'integrations' | 'logs' | 'analytics' | 'calendar' | 'automations' | 'image_reviewer' | 'library' | 'users';
export type ViewMode = 'kanban' | 'list' | 'calendar';

export interface ImageAsset {
  id: string;
  url: string;
  name: string;
  createdAt: string;
}

interface AppContextType {
  // Navigation
  activeTab: TabId;
  setActiveTab: (tab: TabId) => void;
  isMobileMenuOpen: boolean;
  setIsMobileMenuOpen: (v: boolean) => void;

  // Theme
  isDarkMode: boolean;
  setIsDarkMode: (v: boolean) => void;

  // Image Library
  globalImages: ImageAsset[];
  setGlobalImages: React.Dispatch<React.SetStateAction<ImageAsset[]>>;

  // User
  currentUser: UserProfile;
  setCurrentUser: (u: UserProfile) => void;
  allUsers: UserProfile[];
  setAllUsers: React.Dispatch<React.SetStateAction<UserProfile[]>>;

  // Brands
  brands: Brand[];
  setBrands: React.Dispatch<React.SetStateAction<Brand[]>>;
  handleSaveBrandGuideline: (brandId: string, updatedFields: Partial<Brand>) => void;

  // Cards / Demands
  cards: DemandCard[];
  setCards: React.Dispatch<React.SetStateAction<DemandCard[]>>;
  handleSaveDemand: (cardData: Partial<DemandCard>) => void;
  handleMoveStage: (cardId: string, targetStage: string) => void;
  handleApprovalAction: (cardId: string, action: 'approve' | 'audit_rejection', rejectionComment?: string) => void;
  handleAddSubtask: (parentId: string, subtaskTitle: string) => void;

  // Kanban
  kanbanColumns: KanbanColumn[];
  setKanbanColumns: React.Dispatch<React.SetStateAction<KanbanColumn[]>>;
  moveColumnLeft: (idx: number) => void;
  moveColumnRight: (idx: number) => void;
  deleteColumn: (colId: string) => void;
  viewMode: ViewMode;
  setViewMode: (v: ViewMode) => void;
  isKanbanEditMode: boolean;
  setIsKanbanEditMode: (v: boolean) => void;

  // Projects
  projects: ProjectItem[];
  setProjects: React.Dispatch<React.SetStateAction<ProjectItem[]>>;
  activeProjectId: string;
  setActiveProjectId: (id: string) => void;

  // Logs
  logs: ChangeLog[];
  registerLog: (cardId: string, action: string) => void;
  deleteLog: (logId: string) => void;
  deleteComment: (commentId: string) => void;

  // Notifications
  notifications: NotificationItem[];
  setNotifications: React.Dispatch<React.SetStateAction<NotificationItem[]>>;

  // Comments
  comments: DemandComment[];
  handleAddComment: (cardId: string, text: string) => void;

  // Custom statuses/priorities
  customStatuses: { name: string; color: string }[];
  setCustomStatuses: React.Dispatch<React.SetStateAction<{ name: string; color: string }[]>>;
  customPriorities: { name: string; color: string }[];
  setCustomPriorities: React.Dispatch<React.SetStateAction<{ name: string; color: string }[]>>;

  // Modal state
  isDemandModalOpen: boolean;
  setIsDemandModalOpen: (v: boolean) => void;
  editingCard: DemandCard | null;
  setEditingCard: (c: DemandCard | null) => void;
  selectedClientBrandId: string | null;
  setSelectedClientBrandId: (id: string | null) => void;

  // Layout
  isMainMenuCollapsed: boolean;
  setIsMainMenuCollapsed: (v: boolean) => void;
  isSidebarLocked: boolean;
  setIsSidebarLocked: (v: boolean) => void;

  // Helpers
  canAccessBrand: (brandId: string) => boolean;

  // User filter
  selectedFilterUser: UserProfile | null;
  setSelectedFilterUser: (u: UserProfile | null) => void;

  // Cross-tab brand selectors
  storyBrandId: string;
  setStoryBrandId: (id: string) => void;
  generatorBrandId: string;
  setGeneratorBrandId: (id: string) => void;

  // Templates
  savedTemplates: SavedTemplate[];
  setSavedTemplates: React.Dispatch<React.SetStateAction<SavedTemplate[]>>;

  // Automations
  automations: AutomationRule[];
  setAutomations: React.Dispatch<React.SetStateAction<AutomationRule[]>>;
}

const AppContext = createContext<AppContextType | null>(null);

export function useApp(): AppContextType {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}

// ==========================================
// PROVIDER
// ==========================================

export function AppProvider({ children }: { children: React.ReactNode }) {
  // Navigation
  const [activeTab, setActiveTab] = useState<TabId>('home');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // Theme
  const [isDarkMode, setIsDarkMode] = useState<boolean>(() =>
    localStorage.getItem('creaflow_dark_mode') === 'true'
  );

  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    localStorage.setItem('creaflow_dark_mode', String(isDarkMode));
  }, [isDarkMode]);

  // User
  const [currentUser, setCurrentUser] = useState<UserProfile>(USERS[0]);
  const [allUsers, setAllUsers] = useState<UserProfile[]>(USERS);

  // Image Library
  const [globalImages, setGlobalImages] = useState<ImageAsset[]>([]);

  useEffect(() => {
    saveToStorage('creaflow_images', globalImages);
  }, [globalImages]);

  // Brands — apply name overrides on load
  const [brands, setBrands] = useState<Brand[]>(() => {
    const loaded: Brand[] = loadFromStorage('creaflow_brands', INITIAL_BRANDS);
    const nameMap: Record<string, string> = {
      gcr: 'Grupo Gcr', copicont: 'Gioppo&Conti',
      tavares: 'Tavares&Schalch', lcr: 'LCR Direito aéreo', lopes: 'Lopes Mundi'
    };
    return loaded.map(b => nameMap[b.id] ? { ...b, name: nameMap[b.id] } : b);
  });

  // Cards
  const [cards, setCards] = useState<DemandCard[]>(() => {
    const rawCards: DemandCard[] = loadFromStorage('creaflow_cards', INITIAL_CARDS);
    const flattened: DemandCard[] = [];
    rawCards.forEach(c => {
      flattened.push({ ...c, subtasks: [] });
      if (c.subtasks && c.subtasks.length > 0) {
        c.subtasks.forEach(sub => {
          flattened.push({ ...sub, parentTaskId: c.id, subtasks: [] });
        });
      }
    });
    return flattened;
  });

  // Kanban
  const [kanbanColumns, setKanbanColumns] = useState<KanbanColumn[]>(INITIAL_COLUMNS);
  const [viewMode, setViewMode] = useState<ViewMode>('kanban');
  const [isKanbanEditMode, setIsKanbanEditMode] = useState(false);

  // Projects
  const [projects, setProjects] = useState<ProjectItem[]>(INITIAL_PROJECTS);
  const [activeProjectId, setActiveProjectId] = useState('p-course');

  // Logs
  const [logs, setLogs] = useState<ChangeLog[]>(INITIAL_LOGS);

  // Notifications
  const [notifications, setNotifications] = useState<NotificationItem[]>(INITIAL_NOTIFICATIONS);

  // Comments
  const [comments, setComments] = useState<any[]>(INITIAL_COMMENTS as any);

  // Custom statuses/priorities
  const [customStatuses, setCustomStatuses] = useState<any[]>(INITIAL_STATUSES as any);
  const [customPriorities, setCustomPriorities] = useState<any[]>(INITIAL_PRIORITIES as any);

  // Modal
  const [isDemandModalOpen, setIsDemandModalOpen] = useState(false);
  const [editingCard, setEditingCard] = useState<DemandCard | null>(null);
  const [selectedClientBrandId, setSelectedClientBrandId] = useState<string | null>(null);

  // Layout
  const [isMainMenuCollapsed, setIsMainMenuCollapsed] = useState(true);
  const [isSidebarLocked, setIsSidebarLocked] = useState(false);

  // Filters
  const [selectedFilterUser, setSelectedFilterUser] = useState<UserProfile | null>(null);

  // Cross-tab brand selectors
  const [storyBrandId, setStoryBrandId] = useState('gcr');
  const [generatorBrandId, setGeneratorBrandId] = useState('gcr');

  // Templates & Automations
  const [savedTemplates, setSavedTemplates] = useState<SavedTemplate[]>(INITIAL_TEMPLATES);
  const [automations, setAutomations] = useState<AutomationRule[]>(INITIAL_AUTOMATIONS);

  useEffect(() => {
    const loadData = async () => {
      try {
        const [
          imagesData, brandsData, cardsData, projectsData, logsData,
          notificationsData, commentsData, columnsData, statusesData,
          prioritiesData, templatesData, automationsData
        ] = await Promise.all([
          api.get('images'), api.get('brands'), api.get('cards'), api.get('projects'), api.get('logs'),
          api.get('notifications'), api.get('comments'), api.get('kanban_columns'), api.get('custom_statuses'),
          api.get('custom_priorities'), api.get('templates'), api.get('automations')
        ]);
        if (imagesData && Array.isArray(imagesData)) setGlobalImages(imagesData);
        if (brandsData && Array.isArray(brandsData) && brandsData.length > 0) setBrands(brandsData);
        if (cardsData && Array.isArray(cardsData)) setCards(cardsData);
        if (projectsData && Array.isArray(projectsData)) setProjects(projectsData);
        if (logsData && Array.isArray(logsData)) setLogs(logsData);
        if (notificationsData && Array.isArray(notificationsData)) setNotifications(notificationsData);
        if (commentsData && Array.isArray(commentsData)) setComments(commentsData);
        if (columnsData && Array.isArray(columnsData)) setKanbanColumns(columnsData);
        if (statusesData && Array.isArray(statusesData)) setCustomStatuses(statusesData);
        if (prioritiesData && Array.isArray(prioritiesData)) setCustomPriorities(prioritiesData);
        if (templatesData && Array.isArray(templatesData)) setSavedTemplates(templatesData);
        if (automationsData && Array.isArray(automationsData)) setAutomations(automationsData);
      } catch (error) {
        console.error("Failed to load data from API:", error);
      }
    };
    loadData();
  }, []);


  // Sync state to backend API whenever it changes
  useEffect(() => { if (globalImages.length > 0) api.post('images', globalImages).catch(console.error); }, [globalImages]);
  useEffect(() => { if (brands !== INITIAL_BRANDS) api.post('brands', brands).catch(console.error); }, [brands]);
  useEffect(() => { if (cards !== INITIAL_CARDS) api.post('cards', cards).catch(console.error); }, [cards]);
  useEffect(() => { if (projects !== INITIAL_PROJECTS) api.post('projects', projects).catch(console.error); }, [projects]);
  useEffect(() => { if (logs !== INITIAL_LOGS) api.post('logs', logs).catch(console.error); }, [logs]);
  useEffect(() => { if (notifications !== INITIAL_NOTIFICATIONS) api.post('notifications', notifications).catch(console.error); }, [notifications]);
  useEffect(() => { if ((comments as any) !== INITIAL_COMMENTS) api.post('comments', comments).catch(console.error); }, [comments]);
  useEffect(() => { if ((customStatuses as any) !== INITIAL_STATUSES) api.post('custom_statuses', customStatuses).catch(console.error); }, [customStatuses]);
  useEffect(() => { if ((customPriorities as any) !== INITIAL_PRIORITIES) api.post('custom_priorities', customPriorities).catch(console.error); }, [customPriorities]);
  useEffect(() => { if (kanbanColumns !== INITIAL_COLUMNS) api.post('kanban_columns', kanbanColumns).catch(console.error); }, [kanbanColumns]);
  useEffect(() => { if (savedTemplates !== INITIAL_TEMPLATES) api.post('templates', savedTemplates).catch(console.error); }, [savedTemplates]);
  useEffect(() => { if (automations !== INITIAL_AUTOMATIONS) api.post('automations', automations).catch(console.error); }, [automations]);


  // ==========================================
  // PERSISTENCE EFFECTS
  // ==========================================
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const projectId = params.get('project');
    if (projectId) {
      setActiveProjectId(projectId);
      
      // Expand parents if necessary
      setProjects(prev => {
        let changed = false;
        const newProj = [...prev];
        
        const expandParents = (id: string) => {
          const item = newProj.find(p => p.id === id);
          if (item && item.parentId) {
            const parent = newProj.find(p => p.id === item.parentId);
            if (parent && !parent.isExpanded) {
              parent.isExpanded = true;
              changed = true;
            }
            expandParents(item.parentId);
          }
        };
        
        expandParents(projectId);
        return changed ? newProj : prev;
      });
      // Optionally clean up URL
      window.history.replaceState({}, document.title, window.location.pathname);
    }
  }, []);

  useEffect(() => {
    if (kanbanColumns.length > 0) saveToStorage('creaflow_kanban_columns', kanbanColumns);
  }, [kanbanColumns]);

  // ==========================================
  // ACTIONS
  // ==========================================

  const deleteLog = useCallback((logId: string) => {
    setLogs(prev => prev.filter(l => l.id !== logId));
  }, []);

  const deleteComment = useCallback((commentId: string) => {
    setComments(prev => prev.filter(c => c.id !== commentId));
  }, []);

  const registerLog = useCallback((cardId: string, action: string) => {
    const newLog: ChangeLog = {
      id: generateId('log'),
      cardId,
      userName: currentUser.name,
      action,
      timestamp: formatTimestamp()
    };
    setLogs(prev => [newLog, ...prev]);
  }, [currentUser.name]);

  const canAccessBrand = useCallback((brandId: string) => {
    if (currentUser.role.toLowerCase() === 'admin' || currentUser.role.toLowerCase() === 'criativo') return true;
    return currentUser.brandScope === brandId;
  }, [currentUser]);

  const handleMoveStage = useCallback((cardId: string, targetStage: string) => {
    const matchedCol = kanbanColumns.find(col => col.id === targetStage);
    const colTitle = matchedCol ? matchedCol.title : targetStage;
    const colColor = targetStage === 'a_fazer' ? '#6b7280'
      : targetStage === 'em_aprovacao' ? '#eab308'
      : targetStage === 'alteracoes' ? '#f43f5e'
      : '#10b981';

    setCards(prev => prev.map(c => {
      if (c.id === cardId) {
        if (!canAccessBrand(c.brandId)) return c;
        registerLog(cardId, `Alterou o estágio de "${c.stage}" para "${targetStage}".`);
        
        let newVersions = c.versions || [];
        if (c.stage === 'em_aprovacao' && targetStage === 'a_fazer') {
          newVersions = [
            ...newVersions,
            {
              id: `v_${Date.now()}`,
              artUrl: c.artUrl || '',
              note: `Retornou para ajustes (De Em Aprovação para A Fazer)`,
              createdBy: currentUser.name,
              createdAt: new Date().toISOString()
            }
          ];
        }

        return {
          ...c,
          stage: targetStage,
          customStatusName: colTitle,
          customStatusColor: colColor,
          versions: newVersions,
          updatedAt: new Date().toISOString()
        };
      }
      return c;
    }));
  }, [kanbanColumns, canAccessBrand, registerLog]);

  const handleApprovalAction = useCallback((cardId: string, action: 'approve' | 'audit_rejection', rejectionComment?: string) => {
    setCards(prev => {
      const updated = prev.map(c => {
        if (c.id === cardId) {
          if (action === 'approve') {
            registerLog(cardId, 'Aprovou formalmente e finalizou o card de demanda.');

            // Auto-upload to Google Drive if configured
            if (isAutoUploadEnabled(c.brandId) && c.artUrl) {
              simulateUploadToDrive(cardId, c.title, c.brandId, c.artUrl)
                .then(() => registerLog(cardId, 'Asset enviado automaticamente ao Google Drive.'))
                .catch(() => registerLog(cardId, 'Falha ao enviar asset ao Google Drive.'));
            }

            return { ...c, stage: 'finalizado', approvalStatus: 'aprovado' as const, rejectionReason: undefined, updatedAt: new Date().toISOString() };
          } else {
            registerLog(cardId, `Rejeitou a arte/copy com o pedido: "${rejectionComment || ''}"`);
            return { ...c, stage: 'redacao', approvalStatus: 'revisar' as const, rejectionReason: rejectionComment, updatedAt: new Date().toISOString() };
          }
        }
        return c;
      });
      return updated;
    });
  }, [registerLog]);

  const handleSaveDemand = useCallback(async (cardData: Partial<DemandCard>) => {
    if (cardData.id) {
      // EDIT
      
      let oldCard: DemandCard | undefined;
      const findCard = (list: DemandCard[]): DemandCard | undefined => {
        for (const c of list) {
          if (c.id === cardData.id) return c;
          if (c.subtasks) {
            const found = findCard(c.subtasks);
            if (found) return found;
          }
        }
        return undefined;
      };
      
      oldCard = findCard(cards);
      
      const updateCardRecursive = (cardsList: DemandCard[]): DemandCard[] => {
        return cardsList.map(c => {
          if (c.id === cardData.id) {
            return { ...c, ...cardData, updatedAt: new Date().toISOString() };
          }
          if (c.subtasks && c.subtasks.length > 0) {
            return { ...c, subtasks: updateCardRecursive(c.subtasks) };
          }
          return c;
        });
      };

      setCards(prev => updateCardRecursive(prev));

      // Check if new assignees were added
      if (cardData.assignedTo && oldCard) {
        const newAssignees = cardData.assignedTo.filter(a => !oldCard?.assignedTo?.includes(a));
        newAssignees.forEach(assigneeName => {
          const user = allUsers.find(u => u.name === assigneeName);
          if (user) {
            setNotifications(prev => [{
              id: generateId('notif'),
              userId: user.id,
              senderName: currentUser.name,
              avatarText: currentUser.name.substring(0,2).toUpperCase(),
              message: `Atribuiu você à tarefa`,
              targetCardTitle: cardData.title || oldCard?.title || 'Tarefa',
              timeAgo: 'Agora',
              type: 'mention',
              read: false
            }, ...prev]);
          }
        });
      }
    } else {
      // CREATE
      const cardId = generateId('card');
      const pId = activeProjectId !== 'all' ? activeProjectId : undefined;
      const project = pId ? projects.find(p => p.id === pId) : undefined;
      const isRedeSocial = project && project.name.toLowerCase().includes('rede social');

      const newCard: DemandCard = {
        id: cardId,
        brandId: cardData.brandId || 'gcr',
        title: cardData.title || 'Nova Demanda',
        theme: cardData.theme || '',
        copyText: 'Rascunho de copy em processamento. Escreva aqui as hashtags e legendas estruturadas.',
        artUrl: '',
        stage: cardData.stage || kanbanColumns[0]?.id || 'a_fazer',
        approvalStatus: 'pendente',
        createdBy: currentUser.name,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        projectId: pId,
        dueDate: cardData.dueDate,
        assignedTo: cardData.assignedTo,
        priorityName: cardData.priorityName || 'Média',
        priorityColor: cardData.priorityColor || '#3b82f6',
        description: cardData.description,
        figmaUrl: cardData.figmaUrl,
        subtasks: []
      };
      setCards(prev => [newCard, ...prev]);
      registerLog(cardId, `Criou o card de demanda: "${newCard.title}" para a empresa ${newCard.brandId.toUpperCase()}.`);

      if (isRedeSocial) {
        try {
          const folder = await createDriveFolder(newCard.title);
          if (folder && folder.id) {
            setCards(prev => prev.map(c => 
              c.id === cardId ? { ...c, driveFolderId: folder.id, driveFolderUrl: folder.webViewLink } : c
            ));
            registerLog(cardId, `Pasta criada no Google Drive: ${newCard.title}`);
          }
        } catch (err) {
          console.error("Erro ao criar pasta no drive para demanda:", err);
        }
      }

      // Notify assigned user
      if (newCard.assignedTo) {
        newCard.assignedTo.forEach(assigneeName => {
          const user = allUsers.find(u => u.name === assigneeName);
          if (user && user.id !== currentUser.id) {
            setNotifications(prev => [{
              id: generateId('notif'),
              userId: user.id,
              senderName: currentUser.name,
              avatarText: currentUser.name.substring(0, 2).toUpperCase(),
              message: `atribuiu a você a demanda: "${newCard.title}"`,
              targetCardTitle: newCard.title,
              timeAgo: 'Agora mesmo',
              type: 'demand',
              read: false
            }, ...prev]);
          }
        });
      }
    }
    setIsDemandModalOpen(false);
    setEditingCard(null);
  }, [currentUser, kanbanColumns, activeProjectId, registerLog, projects]);

  const handleAddSubtask = useCallback(async (parentId: string, subtaskTitle: string) => {
    const subtaskId = generateId('subtask');
    let parentCard: DemandCard | undefined;
    let isRedeSocial = false;
    let createdSubtask: DemandCard | null = null;

    setCards(prev => {
      const parent = prev.find(c => c.id === parentId);
      if (!parent) return prev;
      parentCard = parent;

      const project = parent.projectId ? projects.find(p => p.id === parent.projectId) : undefined;
      if (project && project.name.toLowerCase().includes('rede social')) {
        isRedeSocial = true;
      }
      
      const newSubtask: DemandCard = {
        id: subtaskId,
        brandId: parent.brandId,
        title: subtaskTitle,
        theme: '',
        copyText: 'Rascunho de copy em processamento...',
        artUrl: '',
        stage: parent.stage,
        approvalStatus: 'pendente',
        createdBy: currentUser.name,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        assignedTo: parent.assignedTo,
        priorityName: 'Média',
        priorityColor: '#3b82f6',
        projectId: parent.projectId,
        parentTaskId: parentId,
        subtasks: []
      };
      
      createdSubtask = newSubtask;
      registerLog(parent.id, `Criou a subtarefa: "${subtaskTitle}"`);
      return [newSubtask, ...prev];
    });

    if (createdSubtask) {
      const subtask = createdSubtask as DemandCard;
      if (subtask.assignedTo) {
        subtask.assignedTo.forEach(assigneeName => {
          const user = allUsers.find(u => u.name === assigneeName);
          if (user && user.id !== currentUser.id) {
            setNotifications(prev => [{
              id: generateId('notif'),
              userId: user.id,
              senderName: currentUser.name,
              avatarText: currentUser.name.substring(0, 2).toUpperCase(),
              message: `atribuiu a você a subtarefa: "${subtask.title}"`,
              targetCardTitle: subtask.title,
              timeAgo: 'Agora',
              type: 'demand',
              read: false
            }, ...prev]);
          }
        });
      }
    }

    if (isRedeSocial && parentCard) {
      try {
        // Try creating the folder inside the parent's drive folder if it exists,
        // otherwise in the root TARGET_FOLDER_ID
        const parentFolderId = parentCard.driveFolderId;
        const folder = await createDriveFolder(subtaskTitle, parentFolderId);
        if (folder && folder.id) {
          setCards(prev => prev.map(c => 
            c.id === subtaskId ? { ...c, driveFolderId: folder.id, driveFolderUrl: folder.webViewLink } : c
          ));
          registerLog(subtaskId, `Pasta criada no Google Drive: ${subtaskTitle}`);
        }
      } catch (err) {
        console.error("Erro ao criar pasta no drive para subtarefa:", err);
      }
    }
  }, [currentUser.name, projects, registerLog]);

  const handleAddComment = useCallback((cardId: string, text: string) => {
    setComments(prev => [...prev, {
      id: generateId('comment'),
      cardId,
      author: currentUser.name,
      text,
      timestamp: formatCommentDate()
    }]);
  }, [currentUser.name]);

  const handleSaveBrandGuideline = useCallback((brandId: string, updatedFields: Partial<Brand>) => {
    setBrands(prev => prev.map(b => b.id === brandId ? { ...b, ...updatedFields } : b));
  }, []);

  const moveColumnLeft = useCallback((idx: number) => {
    if (idx === 0) return;
    setKanbanColumns(prev => {
      const next = [...prev];
      [next[idx - 1], next[idx]] = [next[idx], next[idx - 1]];
      return next;
    });
  }, []);

  const moveColumnRight = useCallback((idx: number) => {
    setKanbanColumns(prev => {
      if (idx >= prev.length - 1) return prev;
      const next = [...prev];
      [next[idx], next[idx + 1]] = [next[idx + 1], next[idx]];
      return next;
    });
  }, []);

  const deleteColumn = useCallback((colId: string) => {
    const hasCards = cards.some(c => c.stage === colId);
    if (hasCards) {
      alert('Não é possível excluir uma coluna que contém demandas ativas.');
      return;
    }
    setKanbanColumns(prev => prev.filter(col => col.id !== colId));
  }, [cards]);

  // ==========================================
  // CONTEXT VALUE
  // ==========================================

  const value: AppContextType = {
    activeTab, setActiveTab,
    isMobileMenuOpen, setIsMobileMenuOpen,
    isDarkMode, setIsDarkMode,
    globalImages, setGlobalImages,
    currentUser, setCurrentUser, allUsers, setAllUsers,
    brands, setBrands, handleSaveBrandGuideline,
    cards, setCards, handleSaveDemand, handleMoveStage, handleApprovalAction, handleAddSubtask,
    kanbanColumns, setKanbanColumns, moveColumnLeft, moveColumnRight, deleteColumn,
    viewMode, setViewMode, isKanbanEditMode, setIsKanbanEditMode,
    projects, setProjects, activeProjectId, setActiveProjectId,
    logs, registerLog, deleteLog, deleteComment,
    notifications, setNotifications,
    comments, handleAddComment,
    customStatuses, setCustomStatuses, customPriorities, setCustomPriorities,
    isDemandModalOpen, setIsDemandModalOpen, editingCard, setEditingCard,
    selectedClientBrandId, setSelectedClientBrandId,
    isMainMenuCollapsed, setIsMainMenuCollapsed,
    isSidebarLocked, setIsSidebarLocked,
    canAccessBrand,
    selectedFilterUser, setSelectedFilterUser,
    storyBrandId, setStoryBrandId,
    generatorBrandId, setGeneratorBrandId,
    savedTemplates, setSavedTemplates,
    automations, setAutomations
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}
