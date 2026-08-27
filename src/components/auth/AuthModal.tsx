import React, { useState } from 'react';
import {
  X,
  Lock,
  Mail,
  KeyRound,
  User,
  Building2,
  ShieldCheck,
  AlertTriangle,
  CheckCircle2,
  Users,
  Sparkles,
  LogOut
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { UserRole } from '../../types';
import { DEMO_MEMBERSHIPS } from '../../data/demoData';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({ isOpen, onClose }) => {
  const {
    user,
    currentMember,
    currentOrg,
    login,
    register,
    loginWithPersona,
    logout,
    sendPasswordReset
  } = useAuth();

  const [mode, setMode] = useState<'login' | 'register' | 'forgot'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [role, setRole] = useState<UserRole>('Decision Manager');
  const [department, setDepartment] = useState('Academic');
  const [loading, setLoading] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setStatusMessage(null);

    try {
      if (mode === 'login') {
        await login(email, password);
        setStatusMessage({ type: 'success', text: `Welcome back, ${email}!` });
        setTimeout(() => onClose(), 800);
      } else if (mode === 'register') {
        await register(name, email, password, role, department);
        setStatusMessage({ type: 'success', text: 'Account registered and organization membership provisioned!' });
        setTimeout(() => onClose(), 800);
      } else if (mode === 'forgot') {
        await sendPasswordReset(email);
        setStatusMessage({ type: 'success', text: `Password recovery email dispatched to ${email}.` });
      }
    } catch (err: any) {
      setStatusMessage({ type: 'error', text: err?.message || 'Authentication operation failed.' });
    } finally {
      setLoading(false);
    }
  };

  const handlePersonaSelect = async (personaId: string) => {
    setLoading(true);
    try {
      await loginWithPersona(personaId);
      setStatusMessage({ type: 'success', text: 'Persona session activated.' });
      setTimeout(() => onClose(), 600);
    } catch (err: any) {
      setStatusMessage({ type: 'error', text: err?.message || 'Failed to switch persona.' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
      <div className="bg-[#111726] border border-slate-800 rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden text-slate-100 flex flex-col max-h-[90vh]">
        {/* Modal Header */}
        <div className="p-5 sm:p-6 border-b border-slate-800 flex items-center justify-between bg-slate-900/60">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-lg bg-indigo-600/20 border border-indigo-500/30 flex items-center justify-center text-indigo-400">
              <Lock className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-bold text-slate-100 tracking-tight">
                {mode === 'login' && 'Sign in to ONCEWISE'}
                {mode === 'register' && 'Register New Tenant Account'}
                {mode === 'forgot' && 'Reset Password'}
              </h2>
              <p className="text-xs text-slate-400">
                Multi-Tenant Authentication & Role Verification
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-200 hover:bg-slate-800 rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-5 sm:p-6 overflow-y-auto space-y-5">
          {/* Current Session Banner */}
          <div className="p-3.5 bg-slate-900/90 rounded-xl border border-slate-800 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-indigo-950 border border-indigo-700/60 flex items-center justify-center text-indigo-300 font-bold text-xs">
                {currentMember.userName.charAt(0)}
              </div>
              <div>
                <div className="text-xs font-semibold text-slate-200 flex items-center gap-1.5">
                  <span>{currentMember.userName}</span>
                  <span className="text-[10px] px-1.5 py-0.2 rounded bg-indigo-950 text-indigo-300 border border-indigo-800/50">
                    {currentMember.role}
                  </span>
                </div>
                <div className="text-[11px] text-slate-400 font-mono">
                  {currentMember.userEmail} • {currentOrg.name}
                </div>
              </div>
            </div>

            {user && (
              <button
                onClick={() => {
                  logout();
                  setStatusMessage({ type: 'success', text: 'Signed out successfully.' });
                }}
                className="text-xs text-rose-400 hover:text-rose-300 px-2.5 py-1 bg-rose-950/40 border border-rose-800/50 rounded-md flex items-center gap-1"
              >
                <LogOut className="w-3.5 h-3.5" /> Sign Out
              </button>
            )}
          </div>

          {/* Quick Persona Demo Switcher */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span className="font-semibold uppercase tracking-wider text-[11px] flex items-center gap-1 text-slate-300">
                <Users className="w-3.5 h-3.5 text-indigo-400" /> Fast Role Verification (1-Click Switch)
              </span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {DEMO_MEMBERSHIPS.map((mem) => {
                const isCurrent = currentMember.userId === mem.userId;
                return (
                  <button
                    key={mem.userId}
                    type="button"
                    onClick={() => handlePersonaSelect(mem.userId)}
                    className={`p-2.5 text-left rounded-lg border transition-all text-xs flex flex-col justify-between ${
                      isCurrent
                        ? 'bg-indigo-950/60 border-indigo-500/80 text-white'
                        : 'bg-slate-900 hover:bg-slate-800/80 border-slate-800 text-slate-300'
                    }`}
                  >
                    <span className="font-semibold truncate">{mem.userName}</span>
                    <span className="text-[10px] text-indigo-400 truncate mt-0.5">{mem.role}</span>
                    <span className={`text-[9px] mt-1 uppercase font-mono px-1 rounded inline-block w-max ${
                      mem.status === 'Suspended' ? 'bg-rose-950 text-rose-300 border border-rose-800' : 'text-slate-500'
                    }`}>
                      {mem.status}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Status Message */}
          {statusMessage && (
            <div
              className={`p-3 rounded-lg text-xs flex items-center gap-2 ${
                statusMessage.type === 'success'
                  ? 'bg-emerald-950/60 border border-emerald-800/70 text-emerald-300'
                  : 'bg-rose-950/60 border border-rose-800/70 text-rose-300'
              }`}
            >
              {statusMessage.type === 'success' ? (
                <CheckCircle2 className="w-4 h-4 shrink-0" />
              ) : (
                <AlertTriangle className="w-4 h-4 shrink-0" />
              )}
              <span>{statusMessage.text}</span>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4 pt-2">
            <div className="flex border-b border-slate-800">
              <button
                type="button"
                onClick={() => setMode('login')}
                className={`flex-1 py-2 text-xs font-semibold text-center border-b-2 transition-colors ${
                  mode === 'login'
                    ? 'border-indigo-500 text-indigo-400'
                    : 'border-transparent text-slate-400 hover:text-slate-200'
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => setMode('register')}
                className={`flex-1 py-2 text-xs font-semibold text-center border-b-2 transition-colors ${
                  mode === 'register'
                    ? 'border-indigo-500 text-indigo-400'
                    : 'border-transparent text-slate-400 hover:text-slate-200'
                }`}
              >
                Register
              </button>
              <button
                type="button"
                onClick={() => setMode('forgot')}
                className={`flex-1 py-2 text-xs font-semibold text-center border-b-2 transition-colors ${
                  mode === 'forgot'
                    ? 'border-indigo-500 text-indigo-400'
                    : 'border-transparent text-slate-400 hover:text-slate-200'
                }`}
              >
                Forgot Password
              </button>
            </div>

            {mode === 'register' && (
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Full Name</label>
                <div className="relative">
                  <User className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Dr. Jane Doe"
                    className="w-full pl-9 pr-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Email Address</label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@organisation.edu"
                  className="w-full pl-9 pr-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
            </div>

            {mode !== 'forgot' && (
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Password</label>
                <div className="relative">
                  <KeyRound className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••••••"
                    className="w-full pl-9 pr-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              </div>
            )}

            {mode === 'register' && (
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">System Role</label>
                  <select
                    value={role}
                    onChange={(e) => setRole(e.target.value as UserRole)}
                    className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-xs text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  >
                    <option value="Platform Owner">Platform Owner</option>
                    <option value="Organisation Owner">Organisation Owner</option>
                    <option value="Organisation Administrator">Organisation Administrator</option>
                    <option value="Decision Manager">Decision Manager</option>
                    <option value="Reviewer">Reviewer</option>
                    <option value="Staff Viewer">Staff Viewer</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">Department</label>
                  <select
                    value={department}
                    onChange={(e) => setDepartment(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-xs text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  >
                    {currentOrg.departments.map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 px-4 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-xs font-semibold transition-colors flex items-center justify-center gap-2 shadow-sm disabled:opacity-50"
            >
              {loading ? (
                <span>Processing authentication...</span>
              ) : (
                <>
                  <ShieldCheck className="w-4 h-4" />
                  <span>
                    {mode === 'login' && 'Sign In'}
                    {mode === 'register' && 'Create Account & Membership'}
                    {mode === 'forgot' && 'Send Password Reset Link'}
                  </span>
                </>
              )}
            </button>
          </form>
        </div>

        {/* Modal Footer */}
        <div className="p-4 bg-slate-900/90 border-t border-slate-800 text-[11px] text-slate-400 flex items-center justify-between">
          <span>Tenant ID: <code className="font-mono text-indigo-300">{currentOrg.id}</code></span>
          <span className="flex items-center gap-1 text-emerald-400">
            <ShieldCheck className="w-3.5 h-3.5" /> Multi-Tenant RBAC Active
          </span>
        </div>
      </div>
    </div>
  );
};
