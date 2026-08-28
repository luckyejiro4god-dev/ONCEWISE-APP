import { useEffect, useState } from 'react';
import { storage } from '../../services/storage';
import { NotificationItem } from '../../types';
import { X, Bell, AlertTriangle, Clock, CheckCircle, Info } from 'lucide-react';

interface NotificationsDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  onNavigate: (tab: string, targetId?: string) => void;
}

export function NotificationsDrawer({ isOpen, onClose, onNavigate }: NotificationsDrawerProps) {
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);

  useEffect(() => {
    const update = () => {
      setNotifications(storage.getNotifications());
    };
    update();
    return storage.subscribe(update);
  }, []);

  if (!isOpen) return null;

  const handleNotificationClick = (item: NotificationItem) => {
    storage.markNotificationAsRead(item.id);
    if (item.linkType === 'decision') {
      onNavigate('decisions', item.linkId);
    } else if (item.linkType === 'implementation') {
      onNavigate('implementation', item.linkId);
    } else if (item.linkType === 'conflict') {
      onNavigate('conflicts', item.linkId);
    }
    onClose();
  };

  const getIcon = (type: NotificationItem['type']) => {
    switch (type) {
      case 'review_overdue':
        return <AlertTriangle className="w-4 h-4 text-rose-400" />;
      case 'review_1d':
      case 'review_7d':
      case 'review_30d':
      case 'review_due':
        return <Clock className="w-4 h-4 text-amber-400" />;
      case 'expiry_expired':
        return <AlertTriangle className="w-4 h-4 text-slate-400" />;
      case 'expiry_1d':
      case 'expiry_7d':
      case 'expiry_30d':
      case 'expiry_approaching':
        return <Clock className="w-4 h-4 text-purple-400" />;
      case 'conflict_flagged':
        return <AlertTriangle className="w-4 h-4 text-rose-500" />;
      case 'implementation_pending':
        return <CheckCircle className="w-4 h-4 text-sky-400" />;
      default:
        return <Info className="w-4 h-4 text-indigo-400" />;
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden" id="notifications-drawer-backdrop">
      <div className="absolute inset-0 bg-black/70 backdrop-blur-xs" onClick={onClose} />
      <div className="absolute inset-y-0 right-0 max-w-full flex pl-10">
        <div className="w-screen max-w-md bg-[#111726] shadow-2xl border-l border-slate-800 flex flex-col animate-in slide-in-from-right duration-200">
          {/* Header */}
          <div className="px-5 py-4 border-b border-slate-800/80 flex items-center justify-between bg-[#151D30]">
            <div className="flex items-center gap-2">
              <Bell className="w-5 h-5 text-indigo-400" />
              <h2 className="font-semibold text-slate-100 text-base">Organisational Action Notices</h2>
            </div>
            <button
              onClick={onClose}
              id="close-notifications-btn"
              className="p-1 text-slate-400 hover:text-slate-200 hover:bg-slate-800 rounded-lg transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* List */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3">
            {notifications.length === 0 ? (
              <div className="text-center py-12 text-slate-500 text-sm">
                No active notifications for this organisation.
              </div>
            ) : (
              notifications.map((item) => (
                <div
                  key={item.id}
                  onClick={() => handleNotificationClick(item)}
                  className={`p-3.5 rounded-xl border transition-all cursor-pointer ${
                    item.read
                      ? 'bg-[#131A2B]/60 border-slate-800 text-slate-400 opacity-75'
                      : 'bg-[#151E32] border-indigo-900/60 shadow-xs hover:border-indigo-600/70 text-slate-100'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <div className="p-2 rounded-lg bg-slate-800 border border-slate-700/60 shrink-0 mt-0.5">{getIcon(item.type)}</div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-1">
                        <h4 className="text-xs font-semibold text-slate-100">{item.title}</h4>
                        {!item.read && (
                          <span className="w-2 h-2 rounded-full bg-indigo-500 shrink-0" />
                        )}
                      </div>
                      <p className="text-xs text-slate-300 mt-1 leading-relaxed">{item.message}</p>
                      <div className="mt-2 flex items-center justify-between text-[10px] text-slate-400">
                        <span>{new Date(item.createdAt).toLocaleDateString()}</span>
                        <span className="font-medium text-indigo-400 hover:underline">View details →</span>
                      </div>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
