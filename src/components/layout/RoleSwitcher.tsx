import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { storage } from '../../services/storage';
import { Membership } from '../../types';
import { RoleBadge } from '../common/Badge';
import {
  UserCheck,
  ChevronDown,
  Lock,
  ShieldAlert,
  LogOut,
  Sparkles,
  AlertTriangle
} from 'lucide-react';
import { AuthModal } from '../auth/AuthModal';
import { SecurityVerificationModal } from '../security/SecurityVerificationModal';

export function RoleSwitcher() {
  const {
    user,
    currentMember,
    currentOrg,
    loginWithPersona,
    logout,
    isSuspended
  } = useAuth();

  const [memberships, setMemberships] = useState<Membership[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [isSecurityModalOpen, setIsSecurityModalOpen] = useState(false);

  useEffect(() => {
    const update = () => {
      setMemberships(storage.getMemberships());
    };
    update();
    return storage.subscribe(update);
  }, []);

  const handleSelectUser = async (userId: string) => {
    await loginWithPersona(userId);
    setIsOpen(false);
  };

  return (
    <>
      <div className="relative flex items-center gap-1.5" id="role-switcher-dropdown">
        {/* Run Security Tests Fast Action */}
        <button
          id="quick-security-verify-btn"
          onClick={() => setIsSecurityModalOpen(true)}
          className="hidden xl:flex items-center gap-1.5 px-2.5 py-1.5 bg-indigo-950/70 hover:bg-indigo-900 border border-indigo-700/60 rounded-lg text-xs font-semibold text-indigo-300 transition-colors shadow-xs"
          title="Run Multi-Tenant Security Tests"
        >
          <ShieldAlert className="w-3.5 h-3.5 text-indigo-400" />
          <span>Security Suite (8 Tests)</span>
        </button>

        {/* Persona & Auth Selector Toggle */}
        <button
          id="role-switcher-toggle-btn"
          onClick={() => setIsOpen(!isOpen)}
          className={`flex items-center gap-2.5 px-3 py-1.5 bg-[#131B2E] border rounded-lg text-left hover:border-slate-700 hover:bg-slate-800/80 shadow-xs transition-all text-xs ${
            isSuspended ? 'border-rose-700/80 bg-rose-950/20' : 'border-slate-800'
          }`}
        >
          <div className={`w-6 h-6 rounded-full flex items-center justify-center font-bold text-xs shrink-0 ${
            isSuspended
              ? 'bg-rose-950 text-rose-300 border border-rose-800/50'
              : 'bg-indigo-950 text-indigo-300 border border-indigo-800/50'
          }`}>
            {currentMember.userName.charAt(0)}
          </div>
          <div className="hidden sm:block min-w-0">
            <div className="font-semibold text-slate-200 truncate max-w-[130px] leading-tight flex items-center gap-1">
              <span>{currentMember.userName}</span>
              {isSuspended && (
                <span className="text-[9px] px-1 bg-rose-950 text-rose-300 border border-rose-800 rounded font-mono">
                  SUSPENDED
                </span>
              )}
            </div>
            <div className="text-[11px] text-slate-400 truncate max-w-[130px]">
              {currentMember.role}
            </div>
          </div>
          <ChevronDown className="w-3.5 h-3.5 text-slate-400 shrink-0 ml-0.5" />
        </button>

        {isOpen && (
          <>
            <div className="fixed inset-0 z-40" onClick={() => setIsOpen(false)} />
            <div className="absolute right-0 mt-1.5 top-full w-80 bg-[#111726] rounded-xl shadow-2xl border border-slate-800 py-2 z-50 animate-in fade-in zoom-in-95 duration-100 text-slate-100">
              {/* Account Status / Auth Hub */}
              <div className="px-3.5 py-2.5 border-b border-slate-800 bg-slate-900/80 flex items-center justify-between">
                <div>
                  <div className="text-xs font-bold text-slate-200">{currentMember.userName}</div>
                  <div className="text-[10px] font-mono text-slate-400">{currentMember.userEmail}</div>
                </div>
                <button
                  onClick={() => {
                    setIsOpen(false);
                    setIsAuthModalOpen(true);
                  }}
                  className="px-2 py-1 text-[11px] font-semibold bg-indigo-600 hover:bg-indigo-500 text-white rounded-md transition-colors flex items-center gap-1"
                >
                  <Lock className="w-3 h-3" /> {user ? 'Account' : 'Sign In'}
                </button>
              </div>

              {isSuspended && (
                <div className="m-2 p-2.5 bg-rose-950/60 border border-rose-800/80 rounded-lg text-xs text-rose-300 flex items-start gap-2">
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold block">Account Suspended</span>
                    <span className="text-[11px] text-rose-400">Database security rules restrict write and sensitive queries.</span>
                  </div>
                </div>
              )}

              {/* Fast Persona Switcher */}
              <div className="px-3.5 py-1.5 text-slate-400 text-[10px] font-semibold uppercase tracking-wider flex items-center justify-between">
                <span>Switch Role Persona (1-Click Test)</span>
                <UserCheck className="w-3.5 h-3.5 text-slate-400" />
              </div>

              <div className="max-h-60 overflow-y-auto py-1">
                {memberships.map((m) => {
                  const isSelected = m.userId === currentMember.userId;
                  return (
                    <button
                      key={m.id}
                      id={`select-role-${m.userId}`}
                      onClick={() => handleSelectUser(m.userId)}
                      className={`w-full text-left px-3.5 py-2 hover:bg-slate-800/60 flex items-start gap-2.5 transition-colors ${
                        isSelected ? 'bg-indigo-950/50 border-l-2 border-indigo-500' : ''
                      }`}
                    >
                      <div className="w-7 h-7 rounded-full bg-slate-800 border border-slate-700 text-slate-300 flex items-center justify-center font-bold text-xs mt-0.5 shrink-0">
                        {m.userName.charAt(0)}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-1">
                          <span className="font-medium text-slate-200 text-xs truncate">{m.userName}</span>
                          <span className={`text-[9px] px-1 rounded font-mono ${
                            m.status === 'Suspended' ? 'bg-rose-950 text-rose-300 border border-rose-800' : 'text-emerald-400'
                          }`}>
                            {m.status}
                          </span>
                        </div>
                        <div className="text-[11px] text-slate-400 truncate">{m.title}</div>
                        <div className="mt-1">
                          <RoleBadge role={m.role} size="sm" />
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Bottom Actions */}
              <div className="px-3 py-2 bg-[#0D121E] border-t border-slate-800/80 space-y-1.5">
                <button
                  onClick={() => {
                    setIsOpen(false);
                    setIsSecurityModalOpen(true);
                  }}
                  className="w-full py-1.5 px-2.5 bg-indigo-950/80 hover:bg-indigo-900 border border-indigo-800/60 rounded-lg text-xs font-semibold text-indigo-300 transition-colors flex items-center justify-center gap-1.5"
                >
                  <ShieldAlert className="w-3.5 h-3.5" /> Run Security Verification Suite
                </button>
              </div>
            </div>
          </>
        )}
      </div>

      <AuthModal isOpen={isAuthModalOpen} onClose={() => setIsAuthModalOpen(false)} />
      <SecurityVerificationModal isOpen={isSecurityModalOpen} onClose={() => setIsSecurityModalOpen(false)} />
    </>
  );
}
