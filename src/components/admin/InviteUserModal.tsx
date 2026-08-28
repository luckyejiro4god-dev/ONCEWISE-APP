import React, { useState } from 'react';
import {
  X,
  UserPlus,
  Mail,
  User,
  Shield,
  Layers,
  CheckCircle2,
  AlertTriangle,
  Copy,
  Check
} from 'lucide-react';
import { UserRole } from '../../types';
import { storage } from '../../services/storage';

interface InviteUserModalProps {
  isOpen: boolean;
  onClose: () => void;
  onUserInvited?: () => void;
}

export const InviteUserModal: React.FC<InviteUserModalProps> = ({
  isOpen,
  onClose,
  onUserInvited
}) => {
  const org = storage.getCurrentOrganisation();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<UserRole>('Decision Manager');
  const [department, setDepartment] = useState(org.departments[0] || 'Administration');
  const [loading, setLoading] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{ type: 'success' | 'error'; text: string; token?: string } | null>(null);
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setStatusMessage(null);

    try {
      if (!name.trim() || !email.trim()) {
        throw new Error('Name and email are required.');
      }

      const invite = storage.createInvitation({
        name: name.trim(),
        email: email.trim(),
        role,
        department,
        organisationId: org.id
      });

      setStatusMessage({
        type: 'success',
        text: `Invitation created for ${name} (${email}) with role ${role}.`,
        token: invite.token
      });

      setName('');
      setEmail('');
      if (onUserInvited) onUserInvited();
    } catch (err: any) {
      setStatusMessage({
        type: 'error',
        text: err?.message || 'Failed to issue invitation.'
      });
    } finally {
      setLoading(false);
    }
  };

  const handleCopyLink = (token: string) => {
    const inviteLink = `${window.location.origin}/#invite=${token}`;
    navigator.clipboard.writeText(inviteLink);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const roleDescriptions: Record<UserRole, string> = {
    'Platform Owner': 'Global SaaS infrastructure root authority.',
    'Organisation Owner': 'Executive Head with full governance and deletion authority.',
    'Organisation Administrator': 'Operations and compliance leaders managing people and departments.',
    'Decision Manager': 'Departmental leads capturing decisions and managing deliverables.',
    'Reviewer': 'Auditors and committee members formally verifying and approving policies.',
    'Staff Viewer': 'General staff with transparent read-only access to published decisions.'
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
      <div className="bg-[#111726] border border-slate-800 rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden text-slate-100 flex flex-col max-h-[90vh]">
        {/* Modal Header */}
        <div className="p-5 sm:p-6 border-b border-slate-800 flex items-center justify-between bg-slate-900/60">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-lg bg-indigo-600/20 border border-indigo-500/30 flex items-center justify-center text-indigo-400">
              <UserPlus className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-bold text-slate-100 tracking-tight">
                Invite Colleague to Organisation
              </h2>
              <p className="text-xs text-slate-400">
                Grant access to {org.name} with designated role permissions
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
        <div className="p-5 sm:p-6 overflow-y-auto space-y-4">
          {statusMessage && (
            <div
              className={`p-3 rounded-lg text-xs space-y-2 ${
                statusMessage.type === 'success'
                  ? 'bg-emerald-950/60 border border-emerald-800/70 text-emerald-300'
                  : 'bg-rose-950/60 border border-rose-800/70 text-rose-300'
              }`}
            >
              <div className="flex items-center gap-2">
                {statusMessage.type === 'success' ? (
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                ) : (
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                )}
                <span>{statusMessage.text}</span>
              </div>

              {statusMessage.token && (
                <div className="pt-1 flex items-center justify-between bg-slate-950/80 p-2 rounded border border-slate-800 text-[11px] font-mono text-slate-300">
                  <span className="truncate mr-2">Token: {statusMessage.token}</span>
                  <button
                    type="button"
                    onClick={() => handleCopyLink(statusMessage.token!)}
                    className="px-2 py-0.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded text-[10px] flex items-center gap-1 shrink-0"
                  >
                    {copied ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                    <span>{copied ? 'Copied' : 'Copy Link'}</span>
                  </button>
                </div>
              )}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Full Name</label>
              <div className="relative">
                <User className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Dr. Eleanor Davies"
                  className="w-full pl-9 pr-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Work Email Address</label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="e.davies@greenfield.edu"
                  className="w-full pl-9 pr-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Assigned Role</label>
                <select
                  value={role}
                  onChange={(e) => setRole(e.target.value as UserRole)}
                  className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-xs text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                >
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
                  {org.departments.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="p-3 bg-slate-900/60 border border-slate-800 rounded-lg text-[11px] text-slate-400 space-y-1">
              <span className="font-semibold text-slate-300">Role Permissions:</span>
              <p>{roleDescriptions[role]}</p>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 px-4 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-xs font-semibold transition-colors flex items-center justify-center gap-2 shadow-sm disabled:opacity-50"
            >
              <UserPlus className="w-4 h-4" />
              <span>{loading ? 'Issuing Invitation...' : 'Send Organisation Invitation'}</span>
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
