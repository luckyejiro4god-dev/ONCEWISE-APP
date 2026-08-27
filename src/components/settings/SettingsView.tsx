import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { storage } from '../../services/storage';
import {
  Settings,
  RotateCcw,
  Shield,
  ShieldAlert,
  ShieldCheck,
  Database,
  Lock,
  BrainCircuit,
  FileCode,
  CheckCircle2,
  AlertTriangle,
  Users,
  Play,
  Key
} from 'lucide-react';
import { SecurityVerificationModal } from '../security/SecurityVerificationModal';
import { AuthModal } from '../auth/AuthModal';

export function SettingsView() {
  const { currentOrg, currentMember, isSuspended, toggleUserSuspension } = useAuth();
  const [resetSuccess, setResetSuccess] = useState(false);
  const [isSecurityModalOpen, setIsSecurityModalOpen] = useState(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [memberships, setMemberships] = useState(storage.getMemberships());

  useEffect(() => {
    const update = () => {
      setMemberships(storage.getMemberships());
    };
    update();
    return storage.subscribe(update);
  }, []);

  const handleResetData = () => {
    if (window.confirm('Reset all decisions, implementation items, conflicts, and logs to Greenfield Academy default state?')) {
      storage.resetToDemoData();
      setResetSuccess(true);
      setTimeout(() => setResetSuccess(false), 3000);
    }
  };

  return (
    <div className="space-y-6" id="settings-view">
      {/* Header */}
      <div className="bg-[#111726] rounded-xl p-5 sm:p-6 border border-slate-800 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Platform & Security Engine
            </span>
            <span className="text-xs text-indigo-400">• Multi-Tenant Firestore & RBAC</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-100 mt-1 tracking-tight">
            ONCEWISE Security & Platform Configuration
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Enforced backend security rules, tenant isolation barriers, and automated verification suites.
          </p>
        </div>

        <button
          onClick={() => setIsSecurityModalOpen(true)}
          className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-xs font-semibold flex items-center justify-center gap-2 transition-colors shrink-0 shadow-sm"
        >
          <ShieldAlert className="w-4 h-4" />
          <span>Launch 8-Point Security Test Suite</span>
        </button>
      </div>

      {resetSuccess && (
        <div className="p-4 bg-emerald-950/40 border border-emerald-800/60 rounded-xl text-xs text-emerald-300 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>Demo dataset successfully refreshed to initial verified baseline.</span>
        </div>
      )}

      {/* Security Engine Banner */}
      <div className="bg-gradient-to-r from-indigo-950/70 to-slate-900 border border-indigo-800/50 rounded-xl p-5 sm:p-6 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-950 text-emerald-300 border border-emerald-800 flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5" /> Deny-by-Default Enforced
            </span>
            <span className="text-xs text-slate-400 font-mono">rules_version = '2'</span>
          </div>
          <h3 className="text-base font-bold text-slate-100">
            Database Security Rules & Isolation Guardrails
          </h3>
          <p className="text-xs text-slate-300 max-w-2xl leading-relaxed">
            Every organisation document is isolated in <code className="text-indigo-300 bg-slate-950 px-1 py-0.5 rounded font-mono">/organisations/{'{orgId}'}</code>.
            Client-supplied organisation IDs are rejected unless verified against active membership records.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={() => setIsSecurityModalOpen(true)}
            className="px-3.5 py-2 bg-indigo-950/90 hover:bg-indigo-900 border border-indigo-700/80 text-indigo-200 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors"
          >
            <Play className="w-3.5 h-3.5" />
            <span>Run Security Tests</span>
          </button>
          <button
            onClick={() => setIsAuthModalOpen(true)}
            className="px-3.5 py-2 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors"
          >
            <Lock className="w-3.5 h-3.5" />
            <span>Auth Dialog</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Role Security & RBAC Specifications */}
        <div className="bg-[#111726] rounded-xl border border-slate-800 p-5 sm:p-6 shadow-xs space-y-4">
          <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
            <Users className="w-4 h-4 text-indigo-400" />
            <span>Role-Based Access Control (RBAC) Hierarchy</span>
          </h3>

          <div className="space-y-2 text-xs">
            <div className="p-3 bg-slate-900 rounded-lg border border-slate-800">
              <div className="flex justify-between items-center mb-1">
                <span className="font-bold text-slate-200">Platform Owner / Organisation Owner</span>
                <span className="text-[10px] text-emerald-400 font-mono">Full Administration</span>
              </div>
              <p className="text-slate-400 text-[11px] leading-relaxed">
                Full authority across decisions, memberships, restricted confidentiality records, conflict resolutions, and immutable audit logs.
              </p>
            </div>

            <div className="p-3 bg-slate-900 rounded-lg border border-slate-800">
              <div className="flex justify-between items-center mb-1">
                <span className="font-bold text-slate-200">Organisation Administrator</span>
                <span className="text-[10px] text-indigo-400 font-mono">Org & User Admin</span>
              </div>
              <p className="text-slate-400 text-[11px] leading-relaxed">
                Can configure department parameters, manage membership status/roles, access restricted items, and inspect complete audit trail.
              </p>
            </div>

            <div className="p-3 bg-slate-900 rounded-lg border border-slate-800">
              <div className="flex justify-between items-center mb-1">
                <span className="font-bold text-slate-200">Decision Manager</span>
                <span className="text-[10px] text-sky-400 font-mono">Authoring & Implementation</span>
              </div>
              <p className="text-slate-400 text-[11px] leading-relaxed">
                Can draft, edit, and modify decisions; create implementation requirements. Cannot formally approve decisions unless Reviewer.
              </p>
            </div>

            <div className="p-3 bg-slate-900 rounded-lg border border-slate-800">
              <div className="flex justify-between items-center mb-1">
                <span className="font-bold text-slate-200">Reviewer</span>
                <span className="text-[10px] text-amber-400 font-mono">Governance Sign-Off</span>
              </div>
              <p className="text-slate-400 text-[11px] leading-relaxed">
                Authorized to approve decisions, renew or supersede policies, verify reported evidence, and manage conflict records.
              </p>
            </div>

            <div className="p-3 bg-slate-900 rounded-lg border border-slate-800">
              <div className="flex justify-between items-center mb-1">
                <span className="font-bold text-slate-200">Staff Viewer</span>
                <span className="text-[10px] text-slate-400 font-mono">Read-Only Institutional Access</span>
              </div>
              <p className="text-slate-400 text-[11px] leading-relaxed">
                Read access to normal/internal verified records and AI memory search. Can report completion notes on assigned implementation tasks.
              </p>
            </div>
          </div>
        </div>

        {/* Multi-Tenant Database & Account Suspension Sandbox */}
        <div className="bg-[#111726] rounded-xl border border-slate-800 p-5 sm:p-6 shadow-xs space-y-4">
          <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
            <Database className="w-4 h-4 text-indigo-400" />
            <span>Tenant Isolation & Account Lifecycle Sandbox</span>
          </h3>

          <div className="space-y-3 text-xs">
            <div className="p-3 bg-slate-900 rounded-lg border border-slate-800">
              <div className="flex justify-between items-center mb-1">
                <span className="font-bold text-slate-200">Active Tenant</span>
                <span className="font-mono text-[11px] text-indigo-400">{currentOrg.id}</span>
              </div>
              <p className="text-slate-400 text-[11px]">
                Isolated within Firestore collection <code className="text-indigo-300 bg-indigo-950/70 border border-indigo-800/50 px-1 rounded font-mono">/organisations/{currentOrg.id}</code>.
              </p>
            </div>

            {/* Account Suspension Test Toggle */}
            <div className="p-3 bg-slate-900 rounded-lg border border-slate-800 space-y-2">
              <span className="font-bold text-slate-200 block">Account Deactivation / Suspension Testing</span>
              <p className="text-slate-400 text-[11px]">
                Toggle account status to test instantaneous lockout by Firestore security rule <code className="font-mono text-indigo-300">isOrgMember(orgId)</code>.
              </p>

              <div className="space-y-1.5 pt-1">
                {memberships.map((m) => (
                  <div key={m.userId} className="flex items-center justify-between py-1.5 px-2 bg-slate-950 rounded border border-slate-800 text-[11px]">
                    <div>
                      <span className="font-semibold text-slate-200">{m.userName}</span>
                      <span className="text-slate-500 ml-1.5">({m.role})</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className={`px-1.5 py-0.2 rounded font-mono ${
                        m.status === 'Suspended' ? 'bg-rose-950 text-rose-300' : 'bg-emerald-950 text-emerald-300'
                      }`}>
                        {m.status}
                      </span>
                      <button
                        onClick={() => toggleUserSuspension(m.userId, m.status === 'Active')}
                        className="px-2 py-0.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded text-[10px] transition-colors"
                      >
                        {m.status === 'Active' ? 'Suspend' : 'Activate'}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Reset Data Button */}
            <div className="pt-1">
              <button
                id="reset-demo-data-btn"
                onClick={handleResetData}
                className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-rose-950/40 hover:bg-rose-900/60 text-rose-300 border border-rose-800/60 rounded-lg text-xs font-semibold transition-colors"
              >
                <RotateCcw className="w-4 h-4 text-rose-400" />
                <span>Reset All Data to Greenfield Academy Initial Baseline</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      <SecurityVerificationModal isOpen={isSecurityModalOpen} onClose={() => setIsSecurityModalOpen(false)} />
      <AuthModal isOpen={isAuthModalOpen} onClose={() => setIsAuthModalOpen(false)} />
    </div>
  );
}
