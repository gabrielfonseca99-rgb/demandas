import React from 'react';
import {
  Layers, CheckSquare, Palette, Image as ImageIcon, FileText,
  History, Home, Sparkles, Menu, X, BarChart3, Calendar, Zap
, Users, LogOut, Headphones, Settings, UserPlus} from 'lucide-react';
import { useApp, TabId } from '../contexts/AppContext';

export const Sidebar: React.FC = () => {
  const {
    activeTab, setActiveTab,
    isDarkMode,
    isMobileMenuOpen, setIsMobileMenuOpen,
    setSelectedClientBrandId,
    isMainMenuCollapsed, setIsMainMenuCollapsed
  } = useApp();

  const navItems: { id: TabId; label: string; icon: React.ReactNode; badge?: string }[] = [
    { id: 'painel', label: 'Painel', icon: <CheckSquare className="w-5 h-5 shrink-0" /> },
    { id: 'templates', label: 'Template Creative', icon: <Sparkles className="w-5 h-5 shrink-0" />, badge: 'Stories' },
    { id: 'brands', label: 'Diretrizes de Marca', icon: <Palette className="w-5 h-5 shrink-0" /> },
    { id: 'generator', label: 'Gerador de Capas', icon: <ImageIcon className="w-5 h-5 shrink-0" />, badge: 'Reels' },
    { id: 'library', label: 'Biblioteca de Imagens', icon: <ImageIcon className="w-5 h-5 shrink-0" /> },
  ];

  const handleTabClick = (id: TabId) => {
    setActiveTab(id);
    if (id === 'home') setSelectedClientBrandId(null);
    setIsMobileMenuOpen(false);
  };

  return (
    <>
      {/* MOBILE HEADER */}
      <header className={`md:hidden flex items-center justify-between border-b px-5 py-3.5 sticky top-0 z-40 backdrop-blur-md ${isDarkMode ? 'bg-[#0c0e14]/90 border-zinc-800 text-zinc-100' : 'bg-white/90 border-slate-200/80 text-slate-800'}`}>
        <button onClick={() => handleTabClick('home')} className="flex items-center gap-2.5 text-left">
          <div className="h-8 w-8 rounded-lg bg-blue-600 flex items-center justify-center shadow-md">
            <Home className="h-4 w-4 text-white" />
          </div>
          <div>
            <h1 className={`text-base font-bold tracking-tight font-mono ${isDarkMode ? 'text-zinc-100' : 'text-slate-800'}`}>Início</h1>
          </div>
        </button>
        <button onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)} className="text-slate-600 hover:text-slate-900 p-1 rounded-lg" aria-label="Toggle Menu">
          {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </header>

      {/* SIDEBAR */}
      <aside className={`
        fixed inset-y-0 left-0 z-40 transform ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full'}
        md:relative md:translate-x-0 transition-all duration-300 ease-in-out
        w-64 ${isMainMenuCollapsed ? 'md:w-20 md:min-w-[80px]' : 'md:w-64 md:min-w-[256px]'}
        shrink-0 border-r md:h-screen md:sticky md:top-0
        flex flex-col justify-between overflow-x-hidden overflow-y-auto shadow-sm md:shadow-none
        ${isDarkMode ? 'border-zinc-800 bg-[#0c0e14] text-zinc-200' : 'border-[#e2e8f0]/60 bg-white text-slate-800'}
      `}>
                        <div>
          {/* Logo */}
          <div className={`p-4 border-b hidden md:flex items-center relative ${isMainMenuCollapsed ? 'justify-center' : 'justify-between px-6'} ${isDarkMode ? 'border-zinc-800' : 'border-slate-100'}`}>
            <button onClick={() => handleTabClick('home')} className="flex items-center gap-3 text-left">
              <div className={`h-10 w-10 rounded-2xl flex items-center justify-center shrink-0 transition-all ${activeTab === 'home' ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/20' : (isDarkMode ? 'bg-zinc-800 text-zinc-400' : 'bg-slate-100 text-slate-500 hover:bg-slate-200')}`}>
                <Home className="h-5 w-5" />
              </div>
              {!isMainMenuCollapsed && (
                <div className="flex flex-col">
                  <h1 className={`text-sm font-bold tracking-tight font-mono ${activeTab === 'home' ? (isDarkMode ? 'text-white' : 'text-blue-600') : (isDarkMode ? 'text-zinc-100' : 'text-slate-800')}`}>Início</h1>
                </div>
              )}
            </button>
            {!isMainMenuCollapsed && (
              <button onClick={() => setIsMainMenuCollapsed(true)} className="p-1 hover:bg-black/5 dark:hover:bg-white/5 rounded">
                <Menu className="w-4 h-4 text-slate-500" />
              </button>
            )}
            {isMainMenuCollapsed && (
              <button onClick={() => setIsMainMenuCollapsed(false)} className="absolute -right-3 top-6 bg-white dark:bg-zinc-800 border border-slate-200 dark:border-zinc-700 rounded-full p-1 shadow-sm z-50">
                <Menu className="w-3 h-3 text-slate-500" />
              </button>
            )}
          </div>

          {/* Nav Links */}
          <div className="px-3 py-6 space-y-2">
            {navItems.map(item => (
              <div key={item.id} className="relative group w-full">
                <button
                  onClick={() => handleTabClick(item.id)}
                  className={`w-full h-11 flex items-center ${isMainMenuCollapsed ? 'justify-center rounded-2xl w-11 mx-auto' : 'justify-start px-4 rounded-xl gap-3'} transition-all ${
                    activeTab === item.id
                      ? 'bg-blue-600 text-white shadow-md shadow-blue-600/30'
                      : isDarkMode
                        ? 'text-zinc-400 hover:text-white hover:bg-zinc-800'
                        : 'text-slate-500 hover:text-blue-600 hover:bg-blue-50'
                  }`}
                >
                  {item.icon}
                  {!isMainMenuCollapsed && (
                    <span className="font-semibold text-sm">{item.label}</span>
                  )}
                  {!isMainMenuCollapsed && item.badge && (
                    <span className="ml-auto text-[10px] bg-black/10 dark:bg-white/10 px-1.5 py-0.5 rounded-full">{item.badge}</span>
                  )}
                </button>
                
                {/* Tooltip (only when collapsed) */}
                {isMainMenuCollapsed && (
                  <div className="absolute left-14 top-1/2 -translate-y-1/2 ml-2 px-3 py-2 bg-slate-800 text-white text-xs font-bold rounded-xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all whitespace-nowrap z-50 shadow-lg pointer-events-none">
                    {item.label}
                    {item.badge && <span className="ml-2 text-[10px] bg-white/20 px-1.5 py-0.5 rounded-full">{item.badge}</span>}
                    <div className="absolute top-1/2 -left-1 -translate-y-1/2 border-y-4 border-y-transparent border-r-4 border-r-slate-800"></div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

                {/* Bottom */}
        <div className={`p-4 border-t ${isDarkMode ? 'border-zinc-800 bg-zinc-950/20' : 'border-slate-100 bg-slate-50/50'} space-y-1`}>
          
          {[
            { id: 'users', icon: <UserPlus className="w-5 h-5 shrink-0" />, label: 'Team' },
            { id: 'logout', icon: <LogOut className="w-5 h-5 shrink-0" />, label: 'Log Out' }
          ].map(item => (
            <div key={item.id} className="relative group w-full">
              <button
                onClick={() => {
                  if (item.id === 'logout') {
                    if (window.confirm("Deseja realmente sair?")) console.log("Logged out");
                  } else if (item.id === 'users') {
                    handleTabClick('users');
                  } else {
                    // other actions
                  }
                }}
                className={`w-full h-11 flex items-center ${isMainMenuCollapsed ? 'justify-center rounded-2xl w-11 mx-auto' : 'justify-start px-4 rounded-xl gap-3'} transition-all ${
                  activeTab === item.id
                    ? 'bg-blue-600 text-white shadow-md shadow-blue-600/30'
                    : isDarkMode
                      ? 'text-zinc-400 hover:text-white hover:bg-zinc-800'
                      : 'text-slate-500 hover:text-slate-900 hover:bg-slate-100'
                }`}
              >
                {item.icon}
                {!isMainMenuCollapsed && (
                  <span className="font-medium text-[13px]">{item.label}</span>
                )}
              </button>
              {isMainMenuCollapsed && (
                <div className="absolute left-14 top-1/2 -translate-y-1/2 ml-2 px-3 py-2 bg-slate-800 text-white text-xs font-bold rounded-xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all whitespace-nowrap z-50 shadow-lg pointer-events-none">
                  {item.label}
                  <div className="absolute top-1/2 -left-1 -translate-y-1/2 border-y-4 border-y-transparent border-r-4 border-r-slate-800"></div>
                </div>
              )}
            </div>
          ))}

        </div>
      </aside>

      {/* Mobile Backdrop */}
      {isMobileMenuOpen && (
        <div className="fixed inset-0 bg-black/40 z-30 md:hidden backdrop-blur-xs transition-opacity duration-300" onClick={() => setIsMobileMenuOpen(false)} />
      )}
    </>
  );
};
