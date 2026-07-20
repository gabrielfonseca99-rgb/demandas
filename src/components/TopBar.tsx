import React, { useState, useRef, useEffect } from 'react';
import { Search, Mail, Bell, Sun, Moon, AlertCircle, Check, X, Users } from 'lucide-react';
import { useApp } from '../contexts/AppContext';
import { UserManagementModal } from './UserManagementModal';

export const TopBar: React.FC = () => {
  const { isDarkMode, setIsDarkMode, currentUser, notifications, setNotifications, registerLog, setActiveTab } = useApp();
  const [showNotifications, setShowNotifications] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [showEditProfile, setShowEditProfile] = useState(false);
  const [showUserManagement, setShowUserManagement] = useState(false);
  const [editProfileData, setEditProfileData] = useState({ name: currentUser.name, email: currentUser.email, photo: currentUser.avatarUrl || '' });
  const dropdownRef = useRef<HTMLDivElement>(null);
  const settingsRef = useRef<HTMLDivElement>(null);

  const userNotifications = notifications.filter(n => n.userId === currentUser.id);
  const unreadCount = userNotifications.filter(n => !n.read).length;

  // Close dropdowns when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setShowNotifications(false);
      }
      if (settingsRef.current && !settingsRef.current.contains(event.target as Node)) {
        setShowSettings(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [dropdownRef, settingsRef]);

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    // Save profile logic here (just local state for now until we have context updater)
    registerLog('system', 'Perfil atualizado com sucesso.');
    setShowEditProfile(false);
  };

  return (
    <>
      <header className={`hidden md:flex items-center justify-between px-8 py-4 border-b static md:sticky md:top-0 z-20 ${isDarkMode ? 'bg-[#0c0e14] border-zinc-800 text-zinc-100' : 'bg-white border-b border-slate-200/50 text-slate-850'}`} id="primary-header">
        <div className="w-96 relative">
          <div className="absolute inset-y-0 left-3 flex items-center pointer-events-none text-slate-400">
            <Search className="w-4 h-4" />
          </div>
          <input
            type="text"
            placeholder="Buscar demandas, diretrizes ou logs de auditoria..."
            className={`w-full pl-10 pr-4 py-2 rounded-full text-xs transition ${isDarkMode ? 'bg-zinc-900 border border-zinc-800 text-zinc-100 placeholder-zinc-500 focus:ring-1 focus:ring-indigo-500' : 'bg-slate-50 border border-slate-100 text-slate-700 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:bg-white'}`}
          />
        </div>

        <div className="flex items-center gap-4">
          <button
            onClick={() => setIsDarkMode(!isDarkMode)}
            className={`p-2 rounded-full transition-colors ${isDarkMode ? 'text-yellow-400 hover:text-yellow-300 hover:bg-zinc-900' : 'text-slate-450 hover:text-indigo-600 hover:bg-slate-100'}`}
            title={isDarkMode ? "Mudar para Modo Claro" : "Mudar para Modo Escuro"}
          >
            {isDarkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>

          <div className="relative" ref={dropdownRef}>
            <button
              onClick={() => setShowNotifications(!showNotifications)}
              className={`p-2 rounded-full relative ${isDarkMode ? 'text-zinc-400 hover:text-white hover:bg-zinc-900' : 'text-slate-400 hover:text-slate-600 hover:bg-slate-50'}`}
              title="Notificações"
            >
              <Bell className="w-4 h-4" />
              {unreadCount > 0 && (
                <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-red-500 ring-2 ring-white dark:ring-zinc-900"></span>
              )}
            </button>
            
            {showNotifications && (
              <div className={`absolute right-0 mt-2 w-80 rounded-2xl border shadow-xl z-50 overflow-hidden ${isDarkMode ? 'bg-zinc-900 border-zinc-700' : 'bg-white border-slate-200'}`}>
                <div className={`p-3 border-b flex items-center justify-between ${isDarkMode ? 'border-zinc-800' : 'border-slate-100'}`}>
                  <h3 className="font-bold text-xs">Notificações</h3>
                  <button
                    onClick={() => {
                      setNotifications(prev => prev.map(n => n.userId === currentUser.id ? { ...n, read: true } : n));
                      registerLog('system', 'Marcou todas as notificações de usuário como lidas.');
                    }}
                    className={`text-[10px] hover:underline ${isDarkMode ? 'text-indigo-400' : 'text-indigo-600'}`}
                  >
                    Marcar lidas
                  </button>
                </div>
                <div className="max-h-96 overflow-y-auto">
                  {userNotifications.length === 0 ? (
                    <div className="p-4 text-center text-xs text-slate-400">
                      Nenhuma notificação nova.
                    </div>
                  ) : (
                    <div className="divide-y divide-slate-100 dark:divide-zinc-800/60">
                      {userNotifications.map(notif => (
                        <div key={notif.id} className={`p-3 flex items-start gap-3 transition-colors ${notif.read ? 'opacity-70' : isDarkMode ? 'bg-indigo-950/20' : 'bg-indigo-50/50'}`}>
                          <div className="w-8 h-8 rounded-full bg-slate-100 dark:bg-zinc-800 flex items-center justify-center text-sm shrink-0">
                            {notif.avatarText}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-xs leading-tight">
                              <strong className="font-bold">{notif.senderName}</strong> {notif.message}
                            </p>
                            {notif.targetCardTitle && (
                              <p className={`text-[9px] font-bold mt-1 uppercase font-mono truncate ${isDarkMode ? 'text-indigo-400' : 'text-indigo-700'}`}>
                                ↳ Demanda: {notif.targetCardTitle}
                              </p>
                            )}
                            <span className="text-[9px] text-slate-400 font-mono mt-1 block">{notif.timeAgo}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          <div className="h-6 w-px bg-slate-200 dark:bg-zinc-800"></div>

          <div className="flex items-center gap-3 rounded-full pl-3 pr-4 py-1.5 transition-colors">
            <span className={`w-8 h-8 rounded-full flex items-center justify-center text-[11px] font-bold text-white shadow-sm ${currentUser.avatarColor}`}>
              {currentUser.name.substring(0, 2).toUpperCase()}
            </span>
            <span className={`font-bold text-sm ${isDarkMode ? 'text-zinc-100' : 'text-slate-800'}`}>
              {currentUser.name}
            </span>
          </div>
        </div>
      </header>

      {/* Edit Profile Modal */}
      {showEditProfile && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className={`w-full max-w-sm rounded-2xl shadow-xl overflow-hidden ${isDarkMode ? 'bg-zinc-950 border border-zinc-800' : 'bg-white border border-slate-200'}`}>
            <div className={`p-4 border-b flex items-center justify-between ${isDarkMode ? 'border-zinc-800' : 'border-slate-100'}`}>
              <h3 className={`font-bold text-sm ${isDarkMode ? 'text-white' : 'text-slate-800'}`}>Editar Perfil</h3>
              <button onClick={() => setShowEditProfile(false)} className={`p-1.5 rounded-xl transition ${isDarkMode ? 'hover:bg-zinc-800 text-zinc-400' : 'hover:bg-slate-100 text-slate-500'}`}>
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleSaveProfile} className="p-5 space-y-4">
              <div>
                <label className={`block text-xs font-bold mb-1.5 ${isDarkMode ? 'text-zinc-400' : 'text-slate-500'}`}>Nome</label>
                <input 
                  type="text" 
                  value={editProfileData.name}
                  onChange={(e) => setEditProfileData({...editProfileData, name: e.target.value})}
                  className={`w-full px-3 py-2 rounded-xl text-sm border font-medium outline-none transition-colors ${isDarkMode ? 'bg-zinc-900 border-zinc-800 text-white focus:border-indigo-500' : 'bg-slate-50 border-slate-200 text-slate-800 focus:border-indigo-500'}`}
                />
              </div>
              <div>
                <label className={`block text-xs font-bold mb-1.5 ${isDarkMode ? 'text-zinc-400' : 'text-slate-500'}`}>E-mail</label>
                <input 
                  type="email" 
                  value={editProfileData.email}
                  onChange={(e) => setEditProfileData({...editProfileData, email: e.target.value})}
                  className={`w-full px-3 py-2 rounded-xl text-sm border font-medium outline-none transition-colors ${isDarkMode ? 'bg-zinc-900 border-zinc-800 text-white focus:border-indigo-500' : 'bg-slate-50 border-slate-200 text-slate-800 focus:border-indigo-500'}`}
                />
              </div>
              <div>
                <label className={`block text-xs font-bold mb-1.5 ${isDarkMode ? 'text-zinc-400' : 'text-slate-500'}`}>URL da Foto (opcional)</label>
                <input 
                  type="url" 
                  value={editProfileData.photo}
                  onChange={(e) => setEditProfileData({...editProfileData, photo: e.target.value})}
                  className={`w-full px-3 py-2 rounded-xl text-sm border font-medium outline-none transition-colors ${isDarkMode ? 'bg-zinc-900 border-zinc-800 text-white focus:border-indigo-500' : 'bg-slate-50 border-slate-200 text-slate-800 focus:border-indigo-500'}`}
                  placeholder="https://..."
                />
              </div>
              <div className="pt-4 flex items-center justify-end gap-3">
                <button type="button" onClick={() => setShowEditProfile(false)} className={`px-4 py-2 text-xs font-bold rounded-xl transition ${isDarkMode ? 'hover:bg-zinc-800 text-zinc-300' : 'hover:bg-slate-100 text-slate-600'}`}>Cancelar</button>
                <button type="submit" className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold rounded-xl transition">Salvar Alterações</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showUserManagement && <UserManagementModal onClose={() => setShowUserManagement(false)} />}

      {currentUser.role === 'cliente' && (
        <div className="bg-amber-50 border-b border-amber-100 text-amber-800 text-xs py-2.5 px-8 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0 text-amber-500" />
          <span className="font-medium text-[11.5px] text-left">Filtro de Multi-tenancy Ativo: Como <strong className="font-bold">{currentUser.name}</strong>, você vê exclusivamente a marca <strong className="uppercase font-mono bg-amber-100 text-amber-900 border border-amber-200/60 px-1.5 py-0.5 rounded">{currentUser.brandScope} (Tavares e Schalch)</strong>.</span>
        </div>
      )}
    </>
  );
};
