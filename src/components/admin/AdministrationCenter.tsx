import React, { useState, useEffect } from 'react';
import {
  Building2,
  Users,
  Shield,
  Database,
  Link,
  Plus,
  Trash2,
  Mail,
  UserCheck,
  UserX,
  RefreshCw,
  CheckCircle2,
  AlertTriangle,
  Clock,
  Globe,
  Settings,
  Sparkles,
  Layers,
  Lock,
  Share2
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { storage } from '../../services/storage';
import { Organisation, UserRole, UserInvitation, OrganisationMembership } from '../../types';
import { InviteUserModal } from './InviteUserModal';
import { SecurityCenterView } from '../security/SecurityCenterView';
import { DataControlCenter } from './DataControlCenter';

export const AdministrationCenter: React.FC = () => {
  const { currentOrg, currentMember } = useAuth();
  const [activeTab, setActiveTab] = useState<'organisation' | 'people' | 'security' | 'data' | 'integrations'>('organisation');

  // Org Settings State
  const [orgName, setOrgName] = useState(currentOrg.name);
  const [legalName, setLegalName] = useState(currentOrg.legalName || currentOrg.name);
  const [sector, setSector] = useState(currentOrg.type || 'Enterprise');
  const [country, setCountry] = useState(currentOrg.country || 'United Kingdom');
  const [timezone, setTimezone] = useState(currentOrg.timezone || 'Europe/London (UTC+0)');
  const [currency, setCurrency] = useState(currentOrg.currency || 'GBP (£)');
  const [departments, setDepartments] = useState<string[]>(currentOrg.departments || []);
  const [newDept, setNewDept] = useState('');
  const [defaultReviewPeriodDays, setDefaultReviewPeriodDays] = useState(currentOrg.defaultReviewPeriodDays || 365);
  const [orgSavedFeedback, setOrgSavedFeedback] = useState<string | null>(null);

  // People & Directory State
  const [memberships, setMemberships] = useState<OrganisationMembership[]>([]);
  const [invitations, setInvitations] = useState<UserInvitation[]>([]);
  const [isInviteModalOpen, setIsInviteModalOpen] = useState(false);

  // Integrations State
  const [googleWorkspaceConnected, setGoogleWorkspaceConnected] = useState(false);
  const [webhookUrl, setWebhookUrl] = useState('');
  const [webhookSaved, setWebhookSaved] = useState(false);

  const isOwner = currentMember.role === 'Organisation Owner' || currentMember.role === 'Platform Owner';
  const isAdmin = isOwner || currentMember.role === 'Organisation Administrator';

  const loadData = () => {
    setMemberships(storage.getMemberships(currentOrg.id));
    setInvitations(storage.getInvitations(currentOrg.id));
  };

  useEffect(() => {
    loadData();
    return storage.subscribe(loadData);
  }, [currentOrg.id]);

  const handleSaveOrgSettings = (e: React.FormEvent) => {
    e.preventDefault();
    try {
      storage.updateOrganisation(currentOrg.id, {
        name: orgName,
        legalName,
        type: sector,
        country,
        timezone,
        currency,
        departments,
        defaultReviewPeriodDays
      });
      setOrgSavedFeedback('Organisation settings updated successfully.');
      setTimeout(() => setOrgSavedFeedback(null), 4000);
    } catch (err: any) {
      alert(err?.message || 'Failed to update settings.');
    }
  };

  const handleAddDept = () => {
    if (newDept.trim() && !departments.includes(newDept.trim())) {
      setDepartments([...departments, newDept.trim()]);
      setNewDept('');
    }
  };

  const handleRemoveDept = (dept: string) => {
    if (departments.length <= 1) return;
    setDepartments(departments.filter((d) => d !== dept));
  };

  const handleToggleMemberStatus = (mem: OrganisationMembership) => {
    const newStatus = mem.status === 'Active' ? 'Suspended' : 'Active';
    storage.updateMemberStatus(mem.id, newStatus);
  };

  const handleRoleChange = (memId: string, role: UserRole) => {
    storage.updateMemberRole(memId, role);
  };

  const handleRevokeInvitation = (invId: string) => {
    storage.revokeInvitation(invId);
  };

  return (
    <div className="space-y-6" id="administration-center">
      {/* Header */}
      <div className="bg-[#111726] rounded-xl p-5 sm:p-6 border border-slate-800 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-indigo-400 bg-indigo-950 px-2.5 py-0.5 rounded border border-indigo-800/60 font-mono">
              Tenant Admin Hub
            </span>
            <span className="text-xs text-slate-400">• {currentOrg.name} ({currentOrg.id})</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-100 mt-1 tracking-tight">
            Institutional Administration & Governance Center
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Manage organizational identity, access controls, directory invitations, security verification, and statutory retention.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {activeTab === 'people' && (
            <button
              onClick={() => setIsInviteModalOpen(true)}
              className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-xs font-bold transition-all shadow-sm flex items-center gap-2"
            >
              <Plus className="w-4 h-4" />
              <span>Invite New User</span>
            </button>
          )}
        </div>
      </div>

      {/* Tabs Navigation */}
      <div className="border-b border-slate-800 flex items-center gap-2 overflow-x-auto text-xs pb-1">
        <button
          onClick={() => setActiveTab('organisation')}
          className={`px-4 py-2.5 font-semibold rounded-lg transition-colors flex items-center gap-2 ${
            activeTab === 'organisation'
              ? 'bg-indigo-600 text-white'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
          }`}
        >
          <Building2 className="w-4 h-4" />
          <span>Organisation Settings</span>
        </button>

        <button
          onClick={() => setActiveTab('people')}
          className={`px-4 py-2.5 font-semibold rounded-lg transition-colors flex items-center gap-2 ${
            activeTab === 'people'
              ? 'bg-indigo-600 text-white'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
          }`}
        >
          <Users className="w-4 h-4" />
          <span>People & Directory ({memberships.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('security')}
          className={`px-4 py-2.5 font-semibold rounded-lg transition-colors flex items-center gap-2 ${
            activeTab === 'security'
              ? 'bg-indigo-600 text-white'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
          }`}
        >
          <Shield className="w-4 h-4" />
          <span>Security Center</span>
        </button>

        <button
          onClick={() => setActiveTab('data')}
          className={`px-4 py-2.5 font-semibold rounded-lg transition-colors flex items-center gap-2 ${
            activeTab === 'data'
              ? 'bg-indigo-600 text-white'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
          }`}
        >
          <Database className="w-4 h-4" />
          <span>Data Control & Retention</span>
        </button>

        <button
          onClick={() => setActiveTab('integrations')}
          className={`px-4 py-2.5 font-semibold rounded-lg transition-colors flex items-center gap-2 ${
            activeTab === 'integrations'
              ? 'bg-indigo-600 text-white'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
          }`}
        >
          <Link className="w-4 h-4" />
          <span>Integrations & API</span>
        </button>
      </div>

      {/* TAB 1: ORGANISATION SETTINGS */}
      {activeTab === 'organisation' && (
        <form onSubmit={handleSaveOrgSettings} className="space-y-6">
          {orgSavedFeedback && (
            <div className="p-3.5 bg-emerald-950/70 border border-emerald-800 text-emerald-300 rounded-xl text-xs flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{orgSavedFeedback}</span>
            </div>
          )}

          <div className="bg-[#111726] border border-slate-800 rounded-xl p-5 sm:p-6 space-y-4">
            <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2 border-b border-slate-800 pb-3">
              <Building2 className="w-4 h-4 text-indigo-400" />
              <span>Institutional Identity & Governance Defaults</span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Display Name</label>
                <input
                  type="text"
                  value={orgName}
                  onChange={(e) => setOrgName(e.target.value)}
                  disabled={!isAdmin}
                  className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-xs text-slate-100 disabled:opacity-50"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Legal Entity / Registered Name</label>
                <input
                  type="text"
                  value={legalName}
                  onChange={(e) => setLegalName(e.target.value)}
                  disabled={!isAdmin}
                  className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-xs text-slate-100 disabled:opacity-50"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Sector / Type</label>
                <input
                  type="text"
                  value={sector}
                  onChange={(e) => setSector(e.target.value)}
                  disabled={!isAdmin}
                  className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-xs text-slate-100 disabled:opacity-50"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Country / Jurisdiction</label>
                <input
                  type="text"
                  value={country}
                  onChange={(e) => setCountry(e.target.value)}
                  disabled={!isAdmin}
                  className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-xs text-slate-100 disabled:opacity-50"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Timezone</label>
                <input
                  type="text"
                  value={timezone}
                  onChange={(e) => setTimezone(e.target.value)}
                  disabled={!isAdmin}
                  className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-xs text-slate-100 disabled:opacity-50"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Default Policy Review Period</label>
                <select
                  value={defaultReviewPeriodDays}
                  onChange={(e) => setDefaultReviewPeriodDays(Number(e.target.value))}
                  disabled={!isAdmin}
                  className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-xs text-slate-100 disabled:opacity-50"
                >
                  <option value={90}>90 Days (Quarterly Review)</option>
                  <option value={180}>180 Days (Semi-Annual Review)</option>
                  <option value={365}>365 Days (Annual Review Standard)</option>
                  <option value={730}>730 Days (2-Year Statutory Cycle)</option>
                </select>
              </div>
            </div>
          </div>

          {/* Department Management */}
          <div className="bg-[#111726] border border-slate-800 rounded-xl p-5 sm:p-6 space-y-4">
            <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2 border-b border-slate-800 pb-3">
              <Layers className="w-4 h-4 text-indigo-400" />
              <span>Operational Departments & Faculty Units</span>
            </h3>

            {isAdmin && (
              <div className="flex gap-2">
                <input
                  type="text"
                  value={newDept}
                  onChange={(e) => setNewDept(e.target.value)}
                  placeholder="New department name..."
                  className="flex-1 px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-xs text-slate-100 placeholder-slate-500"
                />
                <button
                  type="button"
                  onClick={handleAddDept}
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-xs font-semibold flex items-center gap-1"
                >
                  <Plus className="w-4 h-4" /> Add Department
                </button>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2 pt-1">
              {departments.map((dept, idx) => (
                <div
                  key={idx}
                  className="p-3 bg-slate-900 border border-slate-800 rounded-lg flex items-center justify-between text-xs text-slate-200"
                >
                  <span className="font-medium">{dept}</span>
                  {isAdmin && departments.length > 1 && (
                    <button
                      type="button"
                      onClick={() => handleRemoveDept(dept)}
                      className="text-slate-500 hover:text-rose-400 p-1"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          {isAdmin && (
            <div className="flex justify-end">
              <button
                type="submit"
                className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-xs font-bold transition-all shadow-sm"
              >
                Save Organisation Settings
              </button>
            </div>
          )}
        </form>
      )}

      {/* TAB 2: PEOPLE & DIRECTORY */}
      {activeTab === 'people' && (
        <div className="space-y-6">
          {/* Members Table */}
          <div className="bg-[#111726] border border-slate-800 rounded-xl overflow-hidden shadow-xs">
            <div className="p-4 sm:p-5 border-b border-slate-800 flex items-center justify-between bg-slate-900/60">
              <div>
                <h3 className="text-sm font-bold text-slate-100">Enrolled Members ({memberships.length})</h3>
                <p className="text-xs text-slate-400">Manage user roles, department affiliations, and account active states.</p>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-900/90 text-slate-400 border-b border-slate-800 font-semibold">
                  <tr>
                    <th className="p-3.5">User</th>
                    <th className="p-3.5">Department</th>
                    <th className="p-3.5">Governance Role</th>
                    <th className="p-3.5">Status</th>
                    {isAdmin && <th className="p-3.5 text-right">Actions</th>}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800">
                  {memberships.map((mem) => (
                    <tr key={mem.id} className="hover:bg-slate-900/40 transition-colors">
                      <td className="p-3.5">
                        <div className="font-semibold text-slate-200">{mem.userName}</div>
                        <div className="text-[11px] text-slate-400">{mem.userEmail}</div>
                      </td>
                      <td className="p-3.5 text-slate-300">{mem.department}</td>
                      <td className="p-3.5">
                        {isAdmin && mem.role !== 'Platform Owner' ? (
                          <select
                            value={mem.role}
                            onChange={(e) => handleRoleChange(mem.id, e.target.value as UserRole)}
                            className="px-2 py-1 bg-slate-900 border border-slate-700 rounded text-xs text-slate-100 focus:ring-1 focus:ring-indigo-500"
                          >
                            <option value="Organisation Owner">Organisation Owner</option>
                            <option value="Organisation Administrator">Organisation Administrator</option>
                            <option value="Decision Manager">Decision Manager</option>
                            <option value="Reviewer">Reviewer</option>
                            <option value="Staff Viewer">Staff Viewer</option>
                          </select>
                        ) : (
                          <span className="px-2 py-0.5 rounded bg-indigo-950 text-indigo-300 border border-indigo-800 text-[11px] font-semibold">
                            {mem.role}
                          </span>
                        )}
                      </td>
                      <td className="p-3.5">
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                            mem.status === 'Active'
                              ? 'bg-emerald-950 text-emerald-300 border border-emerald-800'
                              : 'bg-rose-950 text-rose-300 border border-rose-800'
                          }`}
                        >
                          {mem.status}
                        </span>
                      </td>
                      {isAdmin && (
                        <td className="p-3.5 text-right">
                          {mem.role !== 'Platform Owner' && (
                            <button
                              onClick={() => handleToggleMemberStatus(mem)}
                              className={`px-2.5 py-1 rounded text-[11px] font-semibold transition-colors ${
                                mem.status === 'Active'
                                  ? 'bg-rose-950/60 hover:bg-rose-900 border border-rose-800 text-rose-300'
                                  : 'bg-emerald-950/60 hover:bg-emerald-900 border border-emerald-800 text-emerald-300'
                              }`}
                            >
                              {mem.status === 'Active' ? 'Suspend Access' : 'Reactivate'}
                            </button>
                          )}
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Pending Invitations Table */}
          <div className="bg-[#111726] border border-slate-800 rounded-xl overflow-hidden shadow-xs">
            <div className="p-4 sm:p-5 border-b border-slate-800 flex items-center justify-between bg-slate-900/60">
              <div>
                <h3 className="text-sm font-bold text-slate-100">Pending User Invitations ({invitations.length})</h3>
                <p className="text-xs text-slate-400">Invited colleagues awaiting account enrollment</p>
              </div>
            </div>

            {invitations.length === 0 ? (
              <div className="p-6 text-center text-xs text-slate-400">
                No pending invitations. Click "Invite New User" above to onboard team members.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-900/90 text-slate-400 border-b border-slate-800 font-semibold">
                    <tr>
                      <th className="p-3.5">Invited User</th>
                      <th className="p-3.5">Role</th>
                      <th className="p-3.5">Department</th>
                      <th className="p-3.5">Invited By</th>
                      <th className="p-3.5">Expires</th>
                      {isAdmin && <th className="p-3.5 text-right">Actions</th>}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800">
                    {invitations.map((inv) => (
                      <tr key={inv.id} className="hover:bg-slate-900/40 transition-colors">
                        <td className="p-3.5">
                          <div className="font-semibold text-slate-200">{inv.name}</div>
                          <div className="text-[11px] text-slate-400">{inv.email}</div>
                        </td>
                        <td className="p-3.5 text-indigo-300 font-medium">{inv.role}</td>
                        <td className="p-3.5 text-slate-300">{inv.department}</td>
                        <td className="p-3.5 text-slate-400">{inv.invitedByName}</td>
                        <td className="p-3.5 text-slate-400 font-mono text-[11px]">
                          {new Date(inv.expiresAt).toLocaleDateString()}
                        </td>
                        {isAdmin && (
                          <td className="p-3.5 text-right">
                            <button
                              onClick={() => handleRevokeInvitation(inv.id)}
                              className="text-rose-400 hover:text-rose-300 font-semibold text-[11px]"
                            >
                              Revoke
                            </button>
                          </td>
                        )}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 3: SECURITY CENTER */}
      {activeTab === 'security' && <SecurityCenterView />}

      {/* TAB 4: DATA CONTROL */}
      {activeTab === 'data' && <DataControlCenter />}

      {/* TAB 5: INTEGRATIONS */}
      {activeTab === 'integrations' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {/* Google Workspace Card */}
            <div className="bg-[#111726] border border-slate-800 rounded-xl p-5 space-y-4 flex flex-col justify-between">
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <Globe className="w-5 h-5 text-indigo-400" />
                  <h3 className="text-sm font-bold text-slate-100">Google Workspace Identity Sync</h3>
                </div>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Automatically sync institutional faculty directories, calendar events for decision reviews, and document links.
                </p>
              </div>

              <div className="pt-2">
                <button
                  onClick={() => setGoogleWorkspaceConnected(!googleWorkspaceConnected)}
                  className={`w-full py-2.5 rounded-lg text-xs font-semibold flex items-center justify-center gap-2 transition-colors ${
                    googleWorkspaceConnected
                      ? 'bg-emerald-950/80 border border-emerald-800 text-emerald-300'
                      : 'bg-indigo-600 hover:bg-indigo-500 text-white'
                  }`}
                >
                  {googleWorkspaceConnected ? (
                    <>
                      <CheckCircle2 className="w-4 h-4" /> Connected to Google Workspace
                    </>
                  ) : (
                    'Connect Google Workspace Directory'
                  )}
                </button>
              </div>
            </div>

            {/* Webhook Stream */}
            <div className="bg-[#111726] border border-slate-800 rounded-xl p-5 space-y-4 flex flex-col justify-between">
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <Share2 className="w-5 h-5 text-indigo-400" />
                  <h3 className="text-sm font-bold text-slate-100">Audit & Governance Webhook Stream</h3>
                </div>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Stream real-time decision approvals, conflict alerts, and audit logs to your enterprise SIEM or Slack/Teams.
                </p>
              </div>

              <div className="space-y-2 pt-2">
                <input
                  type="url"
                  value={webhookUrl}
                  onChange={(e) => setWebhookUrl(e.target.value)}
                  placeholder="https://hooks.slack.com/services/..."
                  className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-xs text-slate-100 placeholder-slate-500"
                />
                <button
                  onClick={() => {
                    setWebhookSaved(true);
                    setTimeout(() => setWebhookSaved(false), 3000);
                  }}
                  className="w-full py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg text-xs font-semibold transition-colors"
                >
                  {webhookSaved ? 'Webhook Saved & Verified' : 'Save Webhook Endpoint'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Invite User Modal */}
      <InviteUserModal
        isOpen={isInviteModalOpen}
        onClose={() => setIsInviteModalOpen(false)}
        onUserInvited={loadData}
      />
    </div>
  );
};
