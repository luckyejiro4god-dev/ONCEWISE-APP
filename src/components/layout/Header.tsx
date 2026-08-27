import { useState, useEffect } from 'react';
import { storage } from '../../services/storage';
import { RoleSwitcher } from './RoleSwitcher';
import { Bell, Search, Menu, Building2, Shield } from 'lucide-react';
import { NotificationsDrawer } from '../notifications/NotificationsDrawer';

interface HeaderProps {
  onToggleSidebar: () => void;
  activeTab: string;
  onNavigate: (tab: string, targetId?: string) => void;
}

export function Header({ onToggleSidebar, activeTab, onNavigate }: HeaderProps) {
  const [isNotifOpen, setIsNotifOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const [org, setOrg] = useState(storage.getCurrentOrganisation());

  useEffect(() => {
    const update = () => {
      const notifs = storage.getNotifications();
      setUnreadCount(notifs.filter((n) => !n.read).length);
      setOrg(storage.getCurrentOrganisation());
    };
    update();
    return storage.subscribe(update);
  }, []);

  return (
    <header className="h-16 bg-[#0E1424] border-b border-slate-800/80 px-4 sm:px-6 flex items-center justify-between sticky top-0 z-30 shadow-xs">
      {/* Left side */}
      <div className="flex items-center gap-3 sm:gap-4 min-w-0">
        <button
          id="mobile-menu-toggle-btn"
          onClick={onToggleSidebar}
          className="lg:hidden p-2 text-slate-400 hover:text-slate-100 hover:bg-slate-800 rounded-lg transition-colors"
        >
          <Menu className="w-5 h-5" />
        </button>

        {/* Tenant Badge */}
        <div className="flex items-center gap-2.5 px-3 py-1.5 bg-[#131B2E] rounded-lg border border-slate-800">
          <Building2 className="w-4 h-4 text-indigo-400 shrink-0" />
          <div className="min-w-0">
            <span className="text-xs font-semibold text-slate-200 block truncate">{org.name}</span>
            <span className="text-[10px] text-slate-400 flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 inline-block" />
              Tenant ID: {org.id.replace('org-', '')}
            </span>
          </div>
        </div>
      </div>

      {/* Right side controls */}
      <div className="flex items-center gap-2 sm:gap-3">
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
