import React, { useState, useEffect } from 'react';
import {
  Database,
  Download,
  Trash2,
  Clock,
  ShieldAlert,
  CheckCircle2,
  AlertTriangle,
  FileSpreadsheet,
  FileCode,
  Lock,
  Layers,
  Users
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { storage } from '../../services/storage';
import { DataDeletionRequest } from '../../types';

export const DataControlCenter: React.FC = () => {
  const { currentOrg, currentMember } = useAuth();
  const [retentionYears, setRetentionYears] = useState(currentOrg.retentionPeriodYears || 7);
  const [deletionRequests, setDeletionRequests] = useState<DataDeletionRequest[]>([]);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleteReason, setDeleteReason] = useState('');
  const [confirmName, setConfirmName] = useState('');
  const [exportFeedback, setExportFeedback] = useState<string | null>(null);

  useEffect(() => {
    const update = () => {
      setDeletionRequests(storage.getDataDeletionRequests(currentOrg.id));
    };
    update();
    return storage.subscribe(update);
  }, [currentOrg.id]);

  const isOwner = currentMember.role === 'Organisation Owner' || currentMember.role === 'Platform Owner';
  const isAdmin = isOwner || currentMember.role === 'Organisation Administrator';

  const decisions = storage.getDecisions(currentOrg.id);
  const implementations = storage.getImplementationItems(currentOrg.id);
  const conflicts = storage.getConflicts(currentOrg.id);
  const auditLogs = storage.getAuditLogs(currentOrg.id);
  const memberships = storage.getMemberships(currentOrg.id);

  const handleExport = (format: 'json' | 'csv') => {
    try {
      const dataStr = storage.exportOrganisationData(currentOrg.id, format);
      const blob = new Blob([dataStr], { type: format === 'json' ? 'application/json' : 'text/csv' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `${currentOrg.slug || 'oncewise'}_backup_${new Date().toISOString().split('T')[0]}.${format}`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);

      setExportFeedback(`Successfully generated ${format.toUpperCase()} export package.`);
      setTimeout(() => setExportFeedback(null), 4000);
    } catch (e: any) {
      setExportFeedback(e?.message || 'Export failed.');
    }
  };

  const handleSaveRetention = () => {
    try {
      storage.updateOrganisation(currentOrg.id, {
        retentionPeriodYears: retentionYears
      });
      setExportFeedback(`Updated data retention policy to ${retentionYears} years.`);
      setTimeout(() => setExportFeedback(null), 4000);
    } catch (e: any) {
      setExportFeedback(e?.message || 'Failed to update retention policy.');
    }
  };

  const handleRequestDeletion = (e: React.FormEvent) => {
    e.preventDefault();
    if (confirmName.trim() !== currentOrg.name.trim()) {
      alert('Organisation name confirmation does not match.');
      return;
    }

    try {
      storage.createDataDeletionRequest(deleteReason);
      setShowDeleteModal(false);
      setDeleteReason('');
      setConfirmName('');
      setExportFeedback('Deletion request registered with 30-day statutory grace period lock.');
      setTimeout(() => setExportFeedback(null), 5000);
    } catch (e: any) {
      alert(e?.message || 'Failed to initiate deletion request.');
    }
  };

  const handleCancelDeletion = (reqId: string) => {
    storage.cancelDataDeletionRequest(reqId);
    setExportFeedback('Data deletion request cancelled.');
    setTimeout(() => setExportFeedback(null), 4000);
  };

  return (
    <div className="space-y-6" id="data-control-center">
      {/* Feedback Toast */}
      {exportFeedback && (
        <div className="p-3.5 bg-emerald-950/70 border border-emerald-800 text-emerald-300 rounded-xl text-xs flex items-center gap-2 shadow-md">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{exportFeedback}</span>
        </div>
      )}

      {/* Overview Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        <div className="bg-[#111726] border border-slate-800 rounded-xl p-4 space-y-1">
          <span className="text-[11px] text-slate-400">Decisions</span>
          <div className="text-xl font-bold text-slate-100">{decisions.length}</div>
        </div>
        <div className="bg-[#111726] border border-slate-800 rounded-xl p-4 space-y-1">
          <span className="text-[11px] text-slate-400">Implementation Items</span>
          <div className="text-xl font-bold text-slate-100">{implementations.length}</div>
        </div>
        <div className="bg-[#111726] border border-slate-800 rounded-xl p-4 space-y-1">
          <span className="text-[11px] text-slate-400">Conflict Checks</span>
          <div className="text-xl font-bold text-slate-100">{conflicts.length}</div>
        </div>
        <div className="bg-[#111726] border border-slate-800 rounded-xl p-4 space-y-1">
          <span className="text-[11px] text-slate-400">Audit Records</span>
          <div className="text-xl font-bold text-slate-100">{auditLogs.length}</div>
        </div>
        <div className="bg-[#111726] border border-slate-800 rounded-xl p-4 space-y-1 col-span-2 sm:col-span-1">
          <span className="text-[11px] text-slate-400">Enrolled Users</span>
          <div className="text-xl font-bold text-slate-100">{memberships.length}</div>
        </div>
      </div>

      {/* Export Controls & Retention */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Export Card */}
        <div className="bg-[#111726] rounded-xl border border-slate-800 p-5 space-y-4 flex flex-col justify-between">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <Download className="w-5 h-5 text-indigo-400" />
              <h3 className="text-sm font-bold text-slate-100">Full Institutional Data Export</h3>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              Generate a portable backup containing all decision records, version trees, audit provenance logs, and membership directories.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
            <button
              onClick={() => handleExport('json')}
              className="px-4 py-2.5 bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 rounded-lg text-xs font-semibold flex items-center justify-center gap-2 transition-colors"
            >
              <FileCode className="w-4 h-4 text-indigo-400" />
              <span>Export Complete JSON</span>
            </button>

            <button
              onClick={() => handleExport('csv')}
              className="px-4 py-2.5 bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 rounded-lg text-xs font-semibold flex items-center justify-center gap-2 transition-colors"
            >
              <FileSpreadsheet className="w-4 h-4 text-emerald-400" />
              <span>Export Decisions CSV</span>
            </button>
          </div>
        </div>

        {/* Retention Policy Card */}
        <div className="bg-[#111726] rounded-xl border border-slate-800 p-5 space-y-4 flex flex-col justify-between">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <Clock className="w-5 h-5 text-indigo-400" />
              <h3 className="text-sm font-bold text-slate-100">Statutory Data Retention Lifecycle</h3>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              Configure automated statutory retention windows. Expired policies will be flagged for review or archival in accordance with compliance schedules.
            </p>
          </div>

          <div className="flex items-center gap-3 pt-2">
            <select
              value={retentionYears}
              onChange={(e) => setRetentionYears(Number(e.target.value))}
              disabled={!isAdmin}
              className="flex-1 px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-xs text-slate-100 focus:ring-2 focus:ring-indigo-500 disabled:opacity-50"
            >
              <option value={1}>1 Year (Short Cycle)</option>
              <option value={3}>3 Years</option>
              <option value={5}>5 Years (Standard SMB)</option>
              <option value={7}>7 Years (Statutory / Financial Standard)</option>
              <option value={10}>10 Years (Statutory Maximum)</option>
              <option value={99}>Indefinite / Permanent Retention</option>
            </select>

            <button
              onClick={handleSaveRetention}
              disabled={!isAdmin}
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-xs font-semibold transition-colors disabled:opacity-50"
            >
              Apply Policy
            </button>
          </div>
        </div>
      </div>

      {/* Deletion & Erasure Requests */}
      <div className="bg-[#111726] rounded-xl border border-rose-950/60 p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-4">
          <div>
            <div className="flex items-center gap-2">
              <ShieldAlert className="w-5 h-5 text-rose-400" />
              <h3 className="text-sm font-bold text-slate-100">Statutory Data Erasure & Tenant Deletion</h3>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              Permanently delete all organisational decisions, audit logs, and memberships under GDPR / Right-to-be-Forgotten protocols.
            </p>
          </div>

          {isOwner && (
            <button
              onClick={() => setShowDeleteModal(true)}
              className="px-3.5 py-2 bg-rose-950/60 hover:bg-rose-900 border border-rose-800/80 text-rose-300 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors shrink-0"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Request Organisation Deletion</span>
            </button>
          )}
        </div>

        {deletionRequests.length === 0 ? (
          <div className="text-xs text-slate-500 py-2">
            No active data deletion requests for this organisation.
          </div>
        ) : (
          <div className="space-y-2">
            {deletionRequests.map((req) => (
              <div
                key={req.id}
                className="p-4 bg-slate-900/90 rounded-xl border border-rose-900/40 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-rose-300">{req.status}</span>
                    <span className="text-slate-400">• Requested by {req.requestedBy}</span>
                  </div>
                  <p className="text-slate-300 mt-1">Reason: "{req.reason}"</p>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    Target Execution: {new Date(req.targetExecutionDate).toLocaleDateString()} (30-day grace period)
                  </p>
                </div>

                {req.status === 'In Grace Period' && (
                  <button
                    onClick={() => handleCancelDeletion(req.id)}
                    className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg text-xs font-semibold transition-colors"
                  >
                    Cancel Deletion Request
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Delete Confirmation Modal */}
      {showDeleteModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="bg-[#111726] border border-rose-900/80 rounded-2xl w-full max-w-lg shadow-2xl p-6 text-slate-100 space-y-4">
            <div className="flex items-center gap-3">
              <div className="p-2.5 bg-rose-950/80 border border-rose-800 text-rose-400 rounded-xl">
                <AlertTriangle className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-100">Confirm Organisation Data Deletion</h3>
                <p className="text-xs text-rose-300">Irreversible Action with 30-Day Grace Period</p>
              </div>
            </div>

            <p className="text-xs text-slate-300 leading-relaxed">
              Initiating this request will queue all institutional decisions, audit records, and user memberships for permanent deletion. You will have 30 days to cancel before final erasure.
            </p>

            <form onSubmit={handleRequestDeletion} className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">
                  Reason for Deletion <span className="text-rose-400">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={deleteReason}
                  onChange={(e) => setDeleteReason(e.target.value)}
                  placeholder="e.g. Institution closure, platform migration..."
                  className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-xs text-slate-100"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">
                  Type <strong>{currentOrg.name}</strong> to confirm <span className="text-rose-400">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={confirmName}
                  onChange={(e) => setConfirmName(e.target.value)}
                  placeholder={currentOrg.name}
                  className="w-full px-3 py-2 bg-slate-900 border border-rose-800/80 rounded-lg text-xs text-slate-100"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowDeleteModal(false)}
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg text-xs font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={confirmName.trim() !== currentOrg.name.trim() || !deleteReason.trim()}
                  className="px-4 py-2 bg-rose-600 hover:bg-rose-500 disabled:opacity-50 text-white rounded-lg text-xs font-bold"
                >
                  Confirm 30-Day Deletion Queue
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
