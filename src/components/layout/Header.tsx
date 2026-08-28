import { useState, useEffect } from 'react';
import { storage } from '../../services/storage';
import { RoleSwitcher } from './RoleSwitcher';
import {
  Bell,
  Search,
  Menu,
  Building2,
  Shield,
  Home,
  Sparkles,
  ChevronDown,
  Lock,
  Plus
} from 'lucide-react';
import { NotificationsDrawer } from '../notifications/NotificationsDrawer';
import { Organisation } from '../../types';

interface HeaderProps {
  onToggleSidebar: () => void;
  activeTab: string;
  onNavigate: (tab: string, targetId?: string) => void;
  onExitToLanding?: () => void;
  onOpenOnboarding?: () => void;
}

export function Header({
  onToggleSidebar,
  activeTab,
  onNavigate,
  onExitToLanding,
  onOpenOnboarding
}: HeaderProps) {
  const [isNotifOpen, setIsNotifOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const [org, setOrg] = useState(storage.getCurrentOrganisation());
  const [allOrgs, setAllOrgs] = useState<Organisation[]>(storage.getOrganisations());
  const [isOrgDropdownOpen, setIsOrgDropdownOpen] = useState(false);

  useEffect(() => {
    const update = () => {
      const notifs = storage.getNotifications();
      setUnreadCount(notifs.filter((n) => !n.read).length);
      setOrg(storage.getCurrentOrganisation());
      setAllOrgs(storage.getOrganisations());
    };
    update();
    return storage.subscribe(update);
  }, []);

  const handleSwitchOrg = (targetOrgId: string) => {
    storage.setCurrentOrganisationId(targetOrgId);
    setIsOrgDropdownOpen(false);
  };

  return (
    <header className="h-16 bg-[#0E1424] border-b border-slate-800/80 px-4 sm:px-6 flex items-center justify-between sticky top-0 z-30 shadow-xs">
      {/* Left side */}
      <div className="flex items-center gap-2 sm:gap-4 min-w-0">
        <button
          id="mobile-menu-toggle-btn"
          onClick={onToggleSidebar}
          className="lg:hidden p-2 text-slate-400 hover:text-slate-100 hover:bg-slate-800 rounded-lg transition-colors"
        >
          <Menu className="w-5 h-5" />
        </button>

        {/* Tenant Selector Dropdown */}
        <div className="relative">
          <button
            id="tenant-switcher-btn"
            onClick={() => setIsOrgDropdownOpen(!isOrgDropdownOpen)}
            className="flex items-center gap-2 px-3 py-1.5 bg-[#131B2E] hover:bg-slate-800 rounded-lg border border-slate-800 transition-colors text-left"
          >
            <Building2 className="w-4 h-4 text-indigo-400 shrink-0" />
            <div className="min-w-0">
              <span className="text-xs font-semibold text-slate-200 block truncate max-w-[140px] sm:max-w-[200px]">
                {org.name}
              </span>
              <span className="text-[10px] text-slate-400 flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 inline-block" />
                Tenant: {org.id.replace('org-', '')}
              </span>
            </div>
            <ChevronDown className="w-3.5 h-3.5 text-slate-400 shrink-0 ml-1" />
          </button>

          {isOrgDropdownOpen && (
            <div className="absolute left-0 mt-2 w-72 bg-[#111726] border border-slate-700 rounded-xl shadow-2xl z-50 overflow-hidden py-1.5">
              <div className="px-3.5 py-2 text-[10px] uppercase font-bold text-slate-400 tracking-wider border-b border-slate-800">
                Switch Active Organisation Tenant
              </div>
              <div className="max-h-56 overflow-y-auto py-1">
                {allOrgs.map((o) => (
                  <button
                    key={o.id}
                    onClick={() => handleSwitchOrg(o.id)}
                    className={`w-full text-left px-3.5 py-2 text-xs flex items-center justify-between hover:bg-slate-800/80 transition-colors ${
                      o.id === org.id ? 'bg-indigo-950/70 text-indigo-300 font-semibold' : 'text-slate-300'
                    }`}
                  >
                    <div className="min-w-0 pr-2">
                      <div className="truncate">{o.name}</div>
                      <div className="text-[10px] text-slate-500 font-mono">{o.type || 'Standard'}</div>
                    </div>
                    {o.id === org.id && (
                      <span className="text-[10px] text-emerald-400 font-bold uppercase">Active</span>
                    )}
                  </button>
                ))}
              </div>

              {onOpenOnboarding && (
                <div className="p-2 border-t border-slate-800 bg-slate-900/60">
                  <button
                    onClick={() => {
                      setIsOrgDropdownOpen(false);
                      onOpenOnboarding();
                    }}
                    className="w-full py-1.5 px-3 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Onboard New Organisation</span>
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Right side controls */}
      <div className="flex items-center gap-2 sm:gap-3">
        {/* Exit to Public Landing Page */}
        {onExitToLanding && (
          <button
            id="header-landing-link-btn"
            onClick={onExitToLanding}
            className="hidden sm:flex items-center gap-1.5 px-2.5 py-1.5 text-xs text-slate-400 hover:text-slate-200 hover:bg-slate-800 rounded-lg transition-colors border border-slate-800"
            title="View Public Landing Page"
          >
            <Home className="w-3.5 h-3.5 text-indigo-400" />
            <span>Public Site</span>
          </button>
        )}

        {/* Quick memory query button */}
        <button
          id="quick-search-trigger-btn"
          onClick={() => onNavigate('memory')}
          className={`hidden md:flex items-center gap-2 px-3 py-1.5 rounded-lg border text-xs font-medium transition-colors ${
            activeTab === 'memory'
              ? 'bg-indigo-950/80 border-indigo-700/80 text-indigo-300'
              : 'bg-[#131B2E] border-slate-800 text-slate-300 hover:bg-slate-800 hover:text-white'
          }`}
        >
          <Search className="w-3.5 h-3.5 text-indigo-400" />
          <span>Ask "Why was this decided?"</span>
          <kbd className="px-1.5 py-0.5 text-[10px] bg-slate-900 border border-slate-700 rounded text-slate-400">AI</kbd>
        </button>

        {/* Notification Bell */}
        <button
          id="header-notifications-btn"
          onClick={() => setIsNotifOpen(true)}
          className="relative p-2 text-slate-400 hover:text-slate-100 hover:bg-slate-800 rounded-lg transition-colors"
          title="Notifications"
        >
          <Bell className="w-4 h-4" />
          {unreadCount > 0 && (
            <span className="absolute top-1.5 right-1.5 w-4 h-4 rounded-full bg-rose-600 text-white text-[10px] font-bold flex items-center justify-center animate-pulse">
              {unreadCount}
            </span>
          )}
        </button>

        {/* Active Persona / Role Switcher */}
        <RoleSwitcher />
      </div>

      <NotificationsDrawer
        isOpen={isNotifOpen}
        onClose={() => setIsNotifOpen(false)}
        onNavigate={onNavigate}
      />
    </header>
  );
}
