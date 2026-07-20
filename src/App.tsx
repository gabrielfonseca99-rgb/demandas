import React, { Component, ErrorInfo, ReactNode } from 'react';
import { AppProvider, useApp } from './contexts/AppContext';
import { Sidebar } from './components/Sidebar';
import { TopBar } from './components/TopBar';
import { ProjectsSidebar } from './components/ProjectsSidebar';
import { DemandModal } from './components/DemandModal';
import { UsersManager } from './components/UsersManager';

// Tab pages
import { KanbanBoard } from './components/tabs/KanbanBoard';
import { StoriesGenerator } from './components/tabs/StoriesGenerator';
import { BrandManager } from './components/tabs/BrandManager';
import { ReelsGenerator } from './components/tabs/ReelsGenerator';
import { IntegrationsPanel } from './components/tabs/IntegrationsPanel';
import { LogsPanel } from './components/tabs/LogsPanel';
import { AnalyticsDashboard } from './components/tabs/AnalyticsDashboard';
import { Edit2, Search } from 'lucide-react'; // Maybe needed? Wait, I will just add the import at line 18
import { EditorialCalendar } from './components/tabs/EditorialCalendar';
import { AutomationsPanel } from './components/tabs/AutomationsPanel';
import { ImageReviewer } from './components/tabs/ImageReviewer';
import { ImageLibrary } from './components/tabs/ImageLibrary';

// ==========================================
// TAB CONTENT ROUTER
// ==========================================
const TabContent: React.FC = () => {
  const { activeTab } = useApp();

  return (
    <>
      {activeTab === 'home' && <AnalyticsDashboard />}
      {activeTab === 'painel' && <KanbanBoard />}
      
      <div style={{ display: activeTab === 'templates' ? 'block' : 'none', height: '100%' }}>
        <StoriesGenerator />
      </div>

      {activeTab === 'brands' && <BrandManager />}
      {activeTab === 'generator' && <ReelsGenerator />}
      {activeTab === 'integrations' && <IntegrationsPanel />}
      {activeTab === 'logs' && <LogsPanel />}
      {activeTab === 'automations' && <AutomationsPanel />}
      {activeTab === 'library' && <ImageLibrary />}
      {activeTab === 'users' && <UsersManager />}
    </>
  );
};

// ==========================================
// ERROR BOUNDARY
// ==========================================
class ErrorBoundary extends React.Component<{ children: ReactNode; fallback?: ReactNode }, { hasError: boolean }> {
  constructor(props: { children: ReactNode; fallback?: ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() { return { hasError: true }; }
  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('CreaFlow Error:', error, info);
  }
  render() {
    if (this.state.hasError) {
      return (this.props.fallback || (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80">
          <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-6 text-center max-w-sm">
            <p className="text-sm text-red-400 font-bold mb-2">Erro ao renderizar</p>
            <p className="text-xs text-zinc-400 mb-4">Algo deu errado ao abrir este painel.</p>
            <button onClick={() => this.setState({ hasError: false })} className="px-4 py-2 bg-indigo-600 text-white text-xs font-bold rounded-lg">
              Tentar novamente
            </button>
          </div>
        </div>
      ));
    }
    return this.props.children;
  }
}

// ==========================================
// DEMAND MODAL BRIDGE (adapts context → props)
// ==========================================
const DemandModalBridge: React.FC = () => {
  const {
    isDemandModalOpen, setIsDemandModalOpen,
    editingCard: _editingCard, setEditingCard,
    brands, kanbanColumns, currentUser, comments, cards,
    handleSaveDemand, handleAddComment, handleAddSubtask, projects, isDarkMode,
  } = useApp();
  const findCardRecursive = (list: any[], id: string): any | undefined => {
    for (const c of list) {
      if (c.id === id) return c;
      if (c.subtasks && c.subtasks.length > 0) {
        const found = findCardRecursive(c.subtasks, id);
        if (found) return found;
      }
    }
    return undefined;
  };
  const editingCard = _editingCard ? (findCardRecursive(cards, _editingCard.id) || _editingCard) : null;

  const handleSaveAndClose = (cardData: Partial<import('./types').DemandCard>) => {
    handleSaveDemand(cardData);
    setIsDemandModalOpen(false);
    setEditingCard(null);
  };

  return (
    <ErrorBoundary>
      <DemandModal
        isOpen={isDemandModalOpen}
        onClose={() => { setIsDemandModalOpen(false); setEditingCard(null); }}
        brands={brands}
        kanbanColumns={kanbanColumns}
        editingCard={editingCard}
        onSaveDemand={handleSaveAndClose}
        currentUser={currentUser}
        comments={comments}
        onAddComment={handleAddComment}
        projects={projects}
        isDarkMode={isDarkMode}
        onAddSubtask={handleAddSubtask}
        cards={cards}
        onOpenSubtask={(sub) => {
           // We might want to close current modal, or just switch it instantly
           setEditingCard(sub);
        }}
      />
    </ErrorBoundary>
  );
};

// ==========================================
// MAIN LAYOUT
// ==========================================
const AppLayout: React.FC = () => {
  const { isDarkMode, activeTab } = useApp();

  return (
    <>
    <div className={`flex h-screen overflow-hidden ${isDarkMode ? 'bg-[#0c0e14] text-zinc-100' : 'bg-slate-50 text-slate-800'}`}>
      {/* Left Navigation */}
      <Sidebar />

      {/* Projects Sidebar (only on painel tab) */}
      <ProjectsSidebar />

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0" id="main-content-flow">
        <TopBar />

        {/* Workspace Container */}
        <div
          className={`flex-1 p-4 md:p-8 grid grid-cols-1 gap-8 ${
            (activeTab === 'painel' || activeTab === 'home') ? 'xl:grid-cols-12 max-w-none' : 'xl:grid-cols-12 max-w-7xl'
          } w-full mx-auto overflow-y-auto`}
          id="workspace-container"
        >
          <div className="space-y-8 flex flex-col min-w-0 xl:col-span-12" id="main-content-stream">
            {/* Tab Content */}
            <div
              className={`${
                (activeTab === 'painel' || activeTab === 'home')
                  ? 'bg-transparent border-none p-0 shadow-none'
                  : isDarkMode
                    ? 'bg-zinc-900 rounded-3xl p-6 border border-zinc-800 shadow-sm'
                    : 'bg-white rounded-3xl p-6 border border-slate-200/50 shadow-sm'
              } flex-1 flex flex-col min-h-[500px]`}
              id="tab-window-content"
            >
              <TabContent />
            </div>
          </div>
        </div>
      </div>

    </div>
    {/* Demand Modal — rendered OUTSIDE the overflow-hidden flex container */}
    <DemandModalBridge />
    </>
  );
};

// ==========================================
// APP ROOT
// ==========================================
function App() {
  return (
    <AppProvider>
      <AppLayout />
    </AppProvider>
  );
}

export default App;
