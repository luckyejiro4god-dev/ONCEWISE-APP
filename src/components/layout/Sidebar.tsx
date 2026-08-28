import React, { useEffect, useState } from 'react';
import { storage } from '../../services/storage';
import { useAuth } from '../../context/AuthContext';
import {
  LayoutDashboard,
  FileCheck2,
  CalendarClock,
  ListTodo,
  BrainCircuit,
  AlertOctagon,
  Bell,
  Building2,
  FileSpreadsheet,
  Settings,
  ShieldCheck,
  Shield,
  Home,
  Sparkles,
  X
} from 'lucide-react';

interface SidebarProps {
  activeTab: string;
  onNavigate: (tab: string) => void;
  isOpen: boolean;
  onClose: () => void;
  onExitToLanding?: () => void;
  onOpenSetupWizard?: () => void;
}

export function Sidebar({
  activeTab,
  onNavigate,
  isOpen,
  onClose,
  onExitToLanding,
  onOpenSetupWizard
}: SidebarProps) {
  const { currentMember, currentOrg } = useAuth();
  const [counts, setCounts] = useState({
    activeDecisions: 0,
    reviewsDue: 0,
    pendingImplementation: 0,
    conflicts: 0,
    unreadNotifs: 0
  });

  const isOwnerOrAdmin =
    currentMember.role === 'Platform Owner' ||
    currentMember.role === 'Organisation Owner' ||
    currentMember.role === 'Organisation Administrator';

  useEffect(() => {
    const update = () => {
      const decisions = storage.getDecisions(currentOrg.id);
      const implementations = storage.getImplementationItems(currentOrg.id);
      const conflicts = storage.getConflicts(currentOrg.id).filter((c) => c.status === 'Active');
      const notifs = storage.getNotifications().filter((n) => !n.read);

      const activeDecisions = decisions.filter((d) => d.status === 'Active').length;
      const reviewsDue = decisions.filter(
        (d) => d.status === 'Under Review' || Boolean(d.reviewDate && new Date(d.reviewDate) <= new Date())
      ).length;
      const pendingImplementation = implementations.filter(
        (i) => i.status === 'Reported Complete' || i.status === 'In Progress' || i.status === 'Pending'
      ).length;

      setCounts({
        activeDecisions,
        reviewsDue,
        pendingImplementation,
        conflicts: conflicts.length,
        unreadNotifs: notifs.length
      });
    };

    update();
    return storage.subscribe(update);
  }, [currentOrg.id]);

  const navItems = [
    {
      id: 'dashboard',
      label: 'Dashboard',
      icon: LayoutDashboard,
      badge: null
    },
    {
      id: 'decisions',
      label: 'Decisions',
      icon: FileCheck2,
      badge: counts.activeDecisions ? `${counts.activeDecisions}` : null,
      badgeColor: 'bg-emerald-950/70 text-emerald-300 border border-emerald-800/50'
    },
    {
      id: 'reviews',
      label: 'Reviews',
      icon: CalendarClock,
      badge: counts.reviewsDue > 0 ? `${counts.reviewsDue}` : null,
      badgeColor: 'bg-amber-950/70 text-amber-300 border border-amber-800/50'
    },
    {
      id: 'implementation',
      label: 'Implementation',
      icon: ListTodo,
      badge: counts.pendingImplementation > 0 ? `${counts.pendingImplementation}` : null,
      badgeColor: 'bg-sky-950/70 text-sky-300 border border-sky-800/50'
    },
    {
      id: 'memory',
      label: 'Memory & AI',
      icon: BrainCircuit,
      badge: 'Grounded',
      badgeColor: 'bg-indigo-950/70 text-indigo-300 border border-indigo-800/50'
    },
    {
      id: 'conflicts',
      label: 'Conflicts',
      icon: AlertOctagon,
      badge: counts.conflicts > 0 ? `${counts.conflicts} Possible` : null,
      badgeColor: 'bg-rose-950/70 text-rose-300 border border-rose-800/50'
    },
    {
      id: 'notifications',
      label: 'Notifications',
      icon: Bell,
      badge: counts.unreadNotifs > 0 ? `${counts.unreadNotifs}` : null,
      badgeColor: 'bg-rose-950/70 text-rose-300 border border-rose-800/50'
    },
    {
      id: 'organisation',
      label: isOwnerOrAdmin ? 'Administration' : 'Organisation Directory',
      icon: Building2,
      badge: isOwnerOrAdmin ? 'Admin' : null,
      badgeColor: 'bg-indigo-950/70 text-indigo-300 border border-indigo-800/50'
    },
    {
      id: 'security',
      label: 'Security Center',
      icon: Shield,
      badge: '100%',
      badgeColor: 'bg-emerald-950/70 text-emerald-300 border border-emerald-800/50'
    },
    {
      id: 'audit',
      label: 'Audit Log',
      icon: FileSpreadsheet,
      badge: null
    },
    {
      id: 'settings',
      label: 'Platform Engine',
      icon: Settings,
      badge: null
    }
  ];

  const handleSelect = (tabId: string) => {
    onNavigate(tabId);
    onClose();
  };

  return (
    <>
      {/* Mobile backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/70 backdrop-blur-xs lg:hidden"
          onClick={onClose}
        />
      )}

      <aside
        id="app-sidebar"
        className={`fixed top-0 bottom-0 left-0 z-50 w-64 bg-[#0E1424] border-r border-slate-800/90 text-slate-200 flex flex-col transition-transform duration-200 ease-in-out lg:translate-x-0 lg:static lg:z-auto ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Brand Header */}
        <div className="h-16 flex items-center justify-between px-6 border-b border-slate-800/80 bg-[#090D18]">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-linear-to-br from-indigo-500 to-violet-600 flex items-center justify-center text-white font-black text-sm tracking-wider shadow-md shadow-indigo-950/60">
              OW
            </div>
            <div>
              <span className="font-bold text-white tracking-wide text-base block leading-tight">ONCEWISE</span>
              <span className="text-[10px] text-slate-400 block tracking-tight">Institutional Memory</span>
            </div>
          </div>
          <button
            onClick={onClose}
            className="lg:hidden p-1.5 text-slate-400 hover:text-white rounded-lg"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tagline */}
        <div className="px-5 py-2.5 bg-[#090D18]/70 border-b border-slate-800/80 text-[11px] text-slate-400 italic">
          "Remember what your organisation decided."
        </div>

        {/* Setup Wizard Banner if not complete */}
        {currentOrg.isSetupComplete === false && onOpenSetupWizard && (
          <div className="p-3 m-3 bg-indigo-950/70 border border-indigo-700/80 rounded-xl space-y-1.5">
            <div className="flex items-center gap-1.5 text-xs font-bold text-indigo-300">
              <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
              <span>Setup Incomplete ({currentOrg.setupStep || 1}/7)</span>
            </div>
            <button
              onClick={onOpenSetupWizard}
              className="w-full py-1 px-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded text-[11px] font-semibold transition-colors"
            >
              Resume Setup Wizard
            </button>
          </div>
        )}

        {/* Navigation list */}
        <nav className="flex-1 overflow-y-auto px-3 py-3 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                id={`nav-item-${item.id}`}
                onClick={() => handleSelect(item.id)}
                className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-xs font-medium transition-all ${
                  isActive
                    ? 'bg-indigo-600 text-white shadow-md shadow-indigo-950/50 font-semibold'
                    : 'text-slate-300 hover:bg-slate-800/70 hover:text-white'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-white' : 'text-slate-400'}`} />
                  <span className="tracking-wide truncate">{item.label}</span>
                </div>
                {item.badge && (
                  <span
                    className={`px-1.5 py-0.5 rounded text-[10px] font-semibold whitespace-nowrap ml-1 ${
                      isActive ? 'bg-indigo-800 text-white' : item.badgeColor || 'bg-slate-800 text-slate-300'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Footer info & Public Site Link */}
        <div className="p-3 border-t border-slate-800/80 bg-[#090D18] text-xs space-y-2">
          {onExitToLanding && (
            <button
              onClick={onExitToLanding}
              className="w-full py-1.5 px-3 bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 rounded-lg text-xs font-medium flex items-center justify-center gap-2 transition-colors"
            >
              <Home className="w-3.5 h-3.5 text-indigo-400" />
              <span>Public Landing Page</span>
            </button>
          )}

          <div className="flex items-center gap-2 text-slate-400 text-[11px]">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
            <span className="truncate">Zero-Trust Isolation • {currentOrg.id}</span>
          </div>
        </div>
      </aside>
    </>
  );
}
