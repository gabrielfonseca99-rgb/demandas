import React, { useState, useRef, useEffect } from 'react';
import { 
  AlignLeft, Calendar as CalendarIcon, Flag, Tag, GitMerge, User, Folder
} from 'lucide-react';
import { DemandCard, Brand, ProjectItem } from '../types';
import { useApp } from '../contexts/AppContext';

interface TaskComponentProps {
  card: DemandCard;
  brands: Brand[];
  projects?: ProjectItem[];
  isSubtask?: boolean;
  onEdit: (card: DemandCard) => void;
  onDelete?: (cardId: string) => void;
  onAddSubtask?: (parentId: string, subtaskTitle: string) => void;
  onEditParent?: (parentId: string) => void;
}

export const TaskComponent: React.FC<TaskComponentProps> = ({
  card,
  brands,
  projects = [],
  isSubtask = false,
  onEdit,
  onDelete,
  onAddSubtask,
  onEditParent
}) => {
  const { allUsers, setCards, kanbanColumns, isDarkMode, cards, handleSaveDemand } = useApp();
  
  const [showAssigneeDropdown, setShowAssigneeDropdown] = useState(false);
  const [showPriorityDropdown, setShowPriorityDropdown] = useState(false);
  const [showTagDropdown, setShowTagDropdown] = useState(false);
  const [showSubtasks, setShowSubtasks] = useState(false);
  
  const dateInputRef = useRef<HTMLInputElement>(null);

  const matchedUser = allUsers.find(u => card.assignedTo && card.assignedTo.includes(u.name));
  
  const handleDragStart = (e: React.DragEvent) => {
    e.dataTransfer.setData('text/plain', card.id);
  };

  const updateCard = (updates: Partial<DemandCard>) => {
    handleSaveDemand({ id: card.id, ...updates });
  };

  return (
    <div
      id={`card-widget-${card.id}`}
      draggable={!isSubtask}
      onDragStart={handleDragStart}
      onClick={(e) => {
        // Only open edit if we are not clicking a dropdown
        const target = e.target as HTMLElement;
        if (!target.closest('.card-action-btn')) {
          onEdit(card);
        }
      }}
      className={`bg-white rounded-xl shadow-sm border p-4 flex flex-col gap-3 cursor-pointer hover:shadow-md transition-shadow relative ${isDarkMode ? 'bg-[#151926] border-zinc-800' : 'border-slate-200'}`}
    >
      {card.parentTaskId && (
        <div 
          onClick={(e) => { e.stopPropagation(); if (onEditParent) onEditParent(card.parentTaskId!); }}
          className={`text-[10px] uppercase font-bold tracking-widest flex items-center gap-1 w-fit mb-1 cursor-pointer hover:underline card-action-btn ${isDarkMode ? 'text-indigo-400' : 'text-indigo-600'}`}
        >
          <Folder className="w-3 h-3" />
          {cards.find(c => c.id === card.parentTaskId)?.title || 'Tarefa Principal'}
        </div>
      )}
      <h4 className={`text-sm font-semibold ${isDarkMode ? 'text-zinc-100' : 'text-slate-800'}`}>
        {card.title}
      </h4>
      
      {(card.description || card.copyText) && (
        <AlignLeft className={`w-4 h-4 ${isDarkMode ? 'text-zinc-500' : 'text-slate-400'}`} />
      )}
      
      <div className="flex gap-2 items-center flex-wrap">
        
        {/* ASSIGNEE */}
        <div className="relative card-action-btn">
          <button 
            onClick={(e) => { e.stopPropagation(); setShowAssigneeDropdown(!showAssigneeDropdown); setShowPriorityDropdown(false); setShowTagDropdown(false); }}
            className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold text-white shadow-sm border border-black/10 ${matchedUser ? matchedUser.avatarColor : 'bg-slate-300'}`}
            title={matchedUser ? matchedUser.name : 'Atribuir responsável'}
          >
            {matchedUser ? matchedUser.name.substring(0,2).toUpperCase() : <User className="w-3 h-3" />}
          </button>
          
          {showAssigneeDropdown && (
            <div className={`absolute top-full mt-1 left-0 z-50 w-40 rounded-lg shadow-lg border p-1 ${isDarkMode ? 'bg-zinc-800 border-zinc-700' : 'bg-white border-slate-200'}`}>
              <div 
                className={`px-2 py-1.5 text-xs rounded hover:bg-slate-100 dark:hover:bg-zinc-700 cursor-pointer ${isDarkMode ? 'text-zinc-200' : 'text-slate-700'}`}
                onClick={(e) => { e.stopPropagation(); updateCard({ assignedTo: [] }); setShowAssigneeDropdown(false); }}
              >
                Sem responsável
              </div>
              {allUsers.map(u => (
                <div 
                  key={u.id}
                  className={`px-2 py-1.5 text-xs rounded hover:bg-slate-100 dark:hover:bg-zinc-700 cursor-pointer ${isDarkMode ? 'text-zinc-200' : 'text-slate-700'}`}
                  onClick={(e) => { e.stopPropagation(); updateCard({ assignedTo: [u.name] }); setShowAssigneeDropdown(false); }}
                >
                  {u.name}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* DATE */}
        <div className="relative card-action-btn">
          <button 
            type="button"
            className={`h-6 ${card.dueDate ? 'px-2' : 'w-6'} rounded border flex items-center justify-center gap-1 hover:bg-slate-50 transition-colors ${isDarkMode ? 'bg-zinc-900 border-zinc-700 hover:bg-zinc-800' : 'bg-white border-slate-200'}`}
            title="Data de entrega"
          >
            <CalendarIcon className={`w-3.5 h-3.5 ${isDarkMode ? 'text-zinc-400' : 'text-slate-500'}`} />
            {card.dueDate && (
              <span className={`text-[10px] font-medium ${isDarkMode ? 'text-zinc-300' : 'text-slate-600'}`}>
                {new Date(card.dueDate + 'T12:00:00').toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' }).replace(' de ', '/')}
              </span>
            )}
          </button>
          <input 
            type="date"
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer [&::-webkit-calendar-picker-indicator]:absolute [&::-webkit-calendar-picker-indicator]:w-full [&::-webkit-calendar-picker-indicator]:h-full [&::-webkit-calendar-picker-indicator]:opacity-0 [&::-webkit-calendar-picker-indicator]:cursor-pointer"
            value={card.dueDate || ''}
            onChange={(e) => {
              updateCard({ dueDate: e.target.value });
            }}
            onClick={e => e.stopPropagation()}
          />
        </div>

        {/* PRIORITY */}
        <div className="relative card-action-btn">
          <button 
            onClick={(e) => { e.stopPropagation(); setShowPriorityDropdown(!showPriorityDropdown); setShowAssigneeDropdown(false); setShowTagDropdown(false); }}
            className={`px-2 h-6 rounded border flex items-center justify-center gap-1.5 hover:bg-slate-50 transition-colors ${isDarkMode ? 'bg-zinc-900 border-zinc-700 hover:bg-zinc-800' : 'bg-white border-slate-200'}`}
            title={card.priorityName || 'Prioridade'}
          >
            <Flag className="w-3.5 h-3.5" style={{ color: card.priorityColor || (isDarkMode ? '#a1a1aa' : '#64748b'), fill: card.priorityColor ? `${card.priorityColor}40` : 'transparent' }} />
            {card.priorityName && (
              <span className="text-[10px] font-bold" style={{ color: card.priorityColor }}>{card.priorityName}</span>
            )}
          </button>
          
          {showPriorityDropdown && (
            <div className={`absolute top-full mt-1 left-0 z-50 w-32 rounded-lg shadow-lg border p-1 ${isDarkMode ? 'bg-zinc-800 border-zinc-700' : 'bg-white border-slate-200'}`}>
              {[
                { name: 'Baixa', color: '#10b981' },
                { name: 'Média', color: '#3b82f6' },
                { name: 'Alta', color: '#f97316' },
                { name: 'Urgente', color: '#ef4444' }
              ].map(p => (
                <div 
                  key={p.name}
                  className={`px-2 py-1.5 text-xs rounded hover:bg-slate-100 dark:hover:bg-zinc-700 cursor-pointer flex items-center gap-2 ${isDarkMode ? 'text-zinc-200' : 'text-slate-700'}`}
                  onClick={(e) => { e.stopPropagation(); updateCard({ priorityName: p.name as any, priorityColor: p.color }); setShowPriorityDropdown(false); }}
                >
                  <div className="w-2 h-2 rounded-full" style={{ backgroundColor: p.color }} />
                  {p.name}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
      
      {/* Subtasks count & list */}
      {(() => {
        const subtasks = [...(card.subtasks || []), ...cards.filter(c => c.parentTaskId === card.id)];
        if (isSubtask || subtasks.length === 0) return null;
        return (
          <div className="flex flex-col gap-2 mt-1">
            <button 
              onClick={(e) => { e.stopPropagation(); setShowSubtasks(!showSubtasks); }}
              className={`flex items-center gap-1.5 text-xs w-fit hover:underline card-action-btn ${isDarkMode ? 'text-zinc-400 hover:text-zinc-300' : 'text-slate-500 hover:text-slate-700'}`}
            >
              <GitMerge className="w-3.5 h-3.5" /> 
              {subtasks.length} {subtasks.length === 1 ? 'subtarefa' : 'subtarefas'}
            </button>
            
            {showSubtasks && (
              <div className="flex flex-col gap-2 pl-2 border-l-2 border-slate-100 dark:border-zinc-800 ml-1 mt-1">
                {subtasks.map(subtask => (
                  <TaskComponent 
                    key={subtask.id} 
                    card={subtask} 
                    brands={brands} 
                    projects={projects}
                    isSubtask={true}
                    onEdit={onEdit} 
                    onDelete={onDelete} 
                  />
                ))}
              </div>
            )}
          </div>
        );
      })()}

    </div>
  );
};
