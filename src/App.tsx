import { useState } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { Decision } from './types';
import { Header } from './components/layout/Header';
import { Sidebar } from './components/layout/Sidebar';
import { DashboardView } from './components/dashboard/DashboardView';
import { DecisionsListView } from './components/decisions/DecisionsListView';
import { DecisionDetailView } from './components/decisions/DecisionDetailView';
import { DecisionFormModal } from './components/decisions/DecisionFormModal';
import { ReviewsView } from './components/reviews/ReviewsView';
import { ImplementationView } from './components/implementation/ImplementationView';
import { MemorySearchView } from './components/memory/MemorySearchView';
import { ConflictsView } from './components/conflicts/ConflictsView';
import { OrganisationView } from './components/organisation/OrganisationView';
import { AuditLogView } from './components/audit/AuditLogView';
import { SettingsView } from './components/settings/SettingsView';
import { AlertOctagon, ShieldAlert, Lock } from 'lucide-react';

function AppContent() {
  const { currentMember, isSuspended } = useAuth();
  const [activeTab, setActiveTab] = useState<string>('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [selectedDecisionId, setSelectedDecisionId] = useState<string | null>(null);
  const [editingDecision, setEditingDecision] = useState<Decision | undefined>(undefined);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [highlightItemId, setHighlightItemId] = useState<string | undefined>(undefined);
  const [highlightConflictId, setHighlightConflictId] = useState<string | undefined>(undefined);

  // Navigation handler
  const handleNavigate = (tab: string, targetId?: string) => {
    setActiveTab(tab);
    if (tab === 'decisions') {
      if (targetId) {
        setSelectedDecisionId(targetId);
      } else {
        setSelectedDecisionId(null);
      }
    } else if (tab === 'implementation') {
      setHighlightItemId(targetId);
    } else if (tab === 'conflicts') {
      setHighlightConflictId(targetId);
    } else if (tab === 'reviews' && targetId) {
      setSelectedDecisionId(targetId);
      setActiveTab('decisions');
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenEditDecision = (decision: Decision) => {
    setEditingDecision(decision);
    setIsCreateModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsCreateModalOpen(false);
    setEditingDecision(undefined);
  };

  return (
    <div className="min-h-screen bg-[#0B0F17] flex flex-col font-sans antialiased text-slate-100" id="oncewise-app-root">
      {/* Account Deactivation / Suspension Barrier Banner */}
      {isSuspended && (
        <div className="bg-rose-950 border-b border-rose-800 text-rose-200 px-4 py-2.5 text-xs flex items-center justify-between shadow-md">
          <div className="flex items-center gap-2 max-w-4xl">
            <ShieldAlert className="w-4 h-4 text-rose-400 shrink-0" />
            <span>
              <strong>ACCOUNT SUSPENDED:</strong> Your active membership for <strong>{currentMember.userName}</strong> ({currentMember.role}) has been deactivated. Database security rules restrict write operations and sensitive queries.
            </span>
          </div>
          <span className="text-[10px] font-mono px-2 py-0.5 bg-rose-900 border border-rose-700 rounded text-rose-300">
            ENFORCED
          </span>
        </div>
      )}

      <div className="flex-1 flex min-h-screen">
        {/* Sidebar */}
        <Sidebar
          activeTab={activeTab}
          onNavigate={(tab) => handleNavigate(tab)}
          isOpen={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
        />

        {/* Main Content Area */}
        <div className="flex-1 flex flex-col min-w-0 bg-[#0B0F17]">
          {/* Header */}
          <Header
            onToggleSidebar={() => setSidebarOpen(!sidebarOpen)}
            activeTab={activeTab}
            onNavigate={handleNavigate}
          />

          {/* Main Viewport */}
          <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
            {activeTab === 'dashboard' && (
              <DashboardView
                onNavigate={handleNavigate}
                onOpenCreateDecision={() => {
                  setEditingDecision(undefined);
                  setIsCreateModalOpen(true);
                }}
              />
            )}

            {activeTab === 'decisions' && (
              selectedDecisionId ? (
                <DecisionDetailView
                  decisionId={selectedDecisionId}
                  onBack={() => setSelectedDecisionId(null)}
                  onEdit={handleOpenEditDecision}
                  onNavigateToDecision={(id) => setSelectedDecisionId(id)}
                  onNavigateToImplementation={(itemId) => {
                    handleNavigate('implementation', itemId);
                  }}
                  onNavigateToConflicts={(conflictId) => {
                    handleNavigate('conflicts', conflictId);
                  }}
                />
              ) : (
                <DecisionsListView
                  onSelectDecision={(id) => setSelectedDecisionId(id)}
                  onOpenCreateModal={() => {
                    setEditingDecision(undefined);
                    setIsCreateModalOpen(true);
                  }}
                />
              )
            )}

            {activeTab === 'reviews' && (
              <ReviewsView
                onSelectDecision={(id) => {
                  setSelectedDecisionId(id);
                  setActiveTab('decisions');
                }}
              />
            )}

            {activeTab === 'implementation' && (
              <ImplementationView
                onSelectDecision={(id) => {
                  setSelectedDecisionId(id);
                  setActiveTab('decisions');
                }}
                highlightItemId={highlightItemId}
              />
            )}

            {activeTab === 'memory' && (
              <MemorySearchView
                onSelectDecision={(id) => {
                  setSelectedDecisionId(id);
                  setActiveTab('decisions');
                }}
              />
            )}

            {activeTab === 'conflicts' && (
              <ConflictsView
                onSelectDecision={(id) => {
                  setSelectedDecisionId(id);
                  setActiveTab('decisions');
                }}
                highlightConflictId={highlightConflictId}
              />
            )}

            {activeTab === 'organisation' && <OrganisationView />}

            {activeTab === 'audit' && <AuditLogView />}

            {activeTab === 'settings' && <SettingsView />}
          </main>
        </div>
      </div>

      {/* Decision Capture/Edit Modal */}
      <DecisionFormModal
        isOpen={isCreateModalOpen}
        onClose={handleCloseModal}
        initialDecision={editingDecision}
        onSaved={(saved) => {
          setSelectedDecisionId(saved.id);
          setActiveTab('decisions');
        }}
      />
    </div>
  );
}

export function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

export default App;
