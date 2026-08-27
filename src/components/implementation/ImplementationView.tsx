import React, { useState, useEffect } from 'react';
import { storage } from '../../services/storage';
import { ImplementationItem, ImplementationStatus, Decision } from '../../types';
import { ImplementationStatusBadge } from '../common/Badge';
import { EvidenceVerificationModal } from './EvidenceVerificationModal';
import { Modal } from '../common/Modal';
import {
  ListTodo,
  CheckCircle2,
  Clock,
  AlertCircle,
  PlusCircle,
  FileCheck,
  Search,
  ExternalLink,
  ShieldCheck,
  Building,
  UploadCloud,
  Send
} from 'lucide-react';

interface ImplementationViewProps {
  onSelectDecision: (id: string) => void;
  highlightItemId?: string;
}

export function ImplementationView({ onSelectDecision, highlightItemId }: ImplementationViewProps) {
  const [items, setItems] = useState<ImplementationItem[]>([]);
  const [decisions, setDecisions] = useState<Decision[]>([]);
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [departmentFilter, setDepartmentFilter] = useState('ALL');

  // Modals state
  const [verifyModalItem, setVerifyModalItem] = useState<ImplementationItem | null>(null);
  const [reportModalItem, setReportModalItem] = useState<ImplementationItem | null>(null);
  const [createModalOpen, setCreateModalOpen] = useState(false);

  // Report evidence form state
  const [reportEvidenceNotes, setReportEvidenceNotes] = useState('');
  const [reportEvidenceUrl, setReportEvidenceUrl] = useState('');

  // Create new item form state
  const [newDecisionId, setNewDecisionId] = useState('');
  const [newDescription, setNewDescription] = useState('');
  const [newDept, setNewDept] = useState('');
  const [newRole, setNewRole] = useState('');
  const [newDueDate, setNewDueDate] = useState(
    new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
  );
  const [newEvidenceType, setNewEvidenceType] = useState('Documentary Sign-off');

  const currentMember = storage.getCurrentMembership();
  const canVerify = storage.checkPermission('verify_implementation');
  const org = storage.getCurrentOrganisation();

  useEffect(() => {
    const update = () => {
      const currentOrg = storage.getCurrentOrganisation();
      setItems(storage.getImplementationItems());
      const decs = storage.getDecisions();
      setDecisions(decs);
      if (decs.length > 0 && !newDecisionId) {
        setNewDecisionId(decs[0].id);
        setNewDept(currentOrg.departments[0] || 'Administration');
      }
    };
    update();
    return storage.subscribe(update);
  }, [newDecisionId]);

  const handleReportSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reportModalItem) return;
    storage.reportImplementationComplete(
      reportModalItem.id,
      reportEvidenceNotes.trim(),
      reportEvidenceUrl.trim() || undefined
    );
    setReportModalItem(null);
    setReportEvidenceNotes('');
    setReportEvidenceUrl('');
  };

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parentDec = decisions.find((d) => d.id === newDecisionId);
    storage.saveImplementationItem({
      decisionId: newDecisionId,
      decisionTitle: parentDec ? parentDec.title : 'Action Item',
      description: newDescription.trim(),
      responsibleDepartment: newDept,
      responsibleRole: newRole.trim() || 'Department Lead',
      dueDate: newDueDate,
      evidenceType: newEvidenceType,
      status: 'Pending'
    });
    setCreateModalOpen(false);
    setNewDescription('');
    setNewRole('');
  };

  const filteredItems = items.filter((i) => {
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      const match =
        i.description.toLowerCase().includes(q) ||
        i.decisionTitle.toLowerCase().includes(q) ||
        i.responsibleRole.toLowerCase().includes(q) ||
        i.responsibleDepartment.toLowerCase().includes(q) ||
        i.id.toLowerCase().includes(q);
      if (!match) return false;
    }
    if (statusFilter !== 'ALL' && i.status !== statusFilter) return false;
    if (departmentFilter !== 'ALL' && i.responsibleDepartment !== departmentFilter) return false;
    return true;
  });

  const reportedAwaitingVerification = items.filter((i) => i.status === 'Reported Complete');

  return (
    <div className="space-y-6" id="implementation-view">
      {/* Header */}
      <div className="bg-[#111726] rounded-xl p-5 sm:p-6 border border-slate-800 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-sky-400 bg-sky-950/70 border border-sky-800/50 px-2.5 py-0.5 rounded-md">
              Execution & Accountability
            </span>
            <span className="text-xs text-slate-400">• Evidence-Based Verification</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-100 mt-1 tracking-tight">
            Decision Implementation Tracker
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1 max-w-2xl">
            Track whether authorised decisions actually happened. In ONCEWISE, reported completion is never automatically verified without independent human evidence check.
          </p>
        </div>

        <button
          id="add-implementation-btn"
          onClick={() => setCreateModalOpen(true)}
          className="flex items-center gap-1.5 px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-xs font-semibold shadow-xs transition-colors shrink-0"
        >
          <PlusCircle className="w-4 h-4" />
          <span>Add Implementation Requirement</span>
        </button>
      </div>

      {/* Verification Attention Callout if any are pending */}
      {reportedAwaitingVerification.length > 0 && (
        <div className="p-4 bg-amber-950/40 border border-amber-800/60 rounded-xl flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <AlertCircle className="w-5 h-5 text-amber-400 shrink-0" />
            <div>
              <h4 className="text-xs font-bold text-amber-200">
                {reportedAwaitingVerification.length} Action Items Reported Complete (Awaiting Independent Verification)
              </h4>
              <p className="text-[11px] text-amber-300/80 mt-0.5">
                Staff have submitted completion evidence that requires review before formal verification sign-off.
              </p>
            </div>
          </div>
          <button
            onClick={() => setStatusFilter('Reported Complete')}
            className="px-3 py-1.5 bg-amber-900/60 hover:bg-amber-800/80 border border-amber-700/60 text-amber-200 rounded-lg text-xs font-semibold transition-colors shrink-0"
          >
            Filter Awaiting Verification
          </button>
        </div>
      )}

      {/* Filter and Search Bar */}
      <div className="bg-[#111726] rounded-xl p-4 border border-slate-800 shadow-xs flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search action items by description, responsible role, decision, or ID..."
            className="w-full pl-9 pr-4 py-2 text-xs bg-slate-900 border border-slate-700 text-slate-200 placeholder-slate-500 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 text-xs border border-slate-700 bg-slate-900 text-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 font-medium"
          >
            <option value="ALL">All Statuses ({items.length})</option>
            <option value="Reported Complete">Reported Complete ({reportedAwaitingVerification.length})</option>
            <option value="Pending">Pending</option>
            <option value="In Progress">In Progress</option>
            <option value="Verified">Verified</option>
            <option value="Rejected">Rejected</option>
          </select>

          <select
            value={departmentFilter}
            onChange={(e) => setDepartmentFilter(e.target.value)}
            className="px-3 py-2 text-xs border border-slate-700 bg-slate-900 text-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            <option value="ALL">All Departments</option>
            {org.departments.map((d) => (
              <option key={d} value={d}>{d}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Implementation Items List */}
      <div className="space-y-3">
        {filteredItems.length === 0 ? (
          <div className="bg-[#111726] rounded-xl border border-slate-800 p-12 text-center shadow-xs">
            <ListTodo className="w-8 h-8 text-slate-600 mx-auto mb-2" />
            <h4 className="text-sm font-semibold text-slate-200">No implementation items match criteria</h4>
            <p className="text-xs text-slate-400 mt-1">Try relaxing filters or search terms.</p>
          </div>
        ) : (
          filteredItems.map((item) => {
            const isHighlighted = item.id === highlightItemId;
            return (
              <div
                key={item.id}
                id={`imp-item-${item.id}`}
                className={`bg-[#111726] rounded-xl border p-5 shadow-xs transition-all ${
                  isHighlighted
                    ? 'border-indigo-500 ring-2 ring-indigo-900/50 bg-indigo-950/20'
                    : 'border-slate-800 hover:border-slate-700'
                }`}
              >
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div className="space-y-1.5 flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <ImplementationStatusBadge status={item.status} />
                      <span className="text-[11px] font-mono text-slate-400 bg-slate-800 border border-slate-700 px-2 py-0.5 rounded font-bold">
                        {item.id}
                      </span>
                      <span className="text-[11px] font-medium text-slate-300 bg-slate-800 border border-slate-700 px-2 py-0.5 rounded">
                        {item.responsibleDepartment}
                      </span>
                    </div>

                    <h3 className="text-sm font-bold text-slate-100 leading-snug">
                      {item.description}
                    </h3>

                    {/* Linked Decision */}
                    <div className="text-xs text-slate-400 flex items-center gap-1.5 pt-0.5">
                      <span className="text-slate-500">Parent Decision:</span>
                      <button
                        onClick={() => onSelectDecision(item.decisionId)}
                        className="font-semibold text-indigo-400 hover:text-indigo-300 hover:underline flex items-center gap-1 truncate"
                      >
                        <span>{item.decisionTitle} ({item.decisionId})</span>
                        <ExternalLink className="w-3 h-3 shrink-0" />
                      </button>
                    </div>

                    {/* Reported & Verified evidence blocks */}
                    {item.evidenceNotes && (
                      <div className="mt-2.5 p-3 rounded-lg bg-amber-950/30 border border-amber-800/50 text-xs">
                        <div className="flex items-center justify-between text-[11px] text-amber-300 font-bold mb-1">
                          <span>Reported Evidence ({item.reportedBy} on {item.reportedDate})</span>
                        </div>
                        <p className="text-slate-300 font-serif italic">"{item.evidenceNotes}"</p>
                      </div>
                    )}

                    {item.verificationNotes && (
                      <div className="mt-2.5 p-3 rounded-lg bg-emerald-950/30 border border-emerald-800/50 text-xs">
                        <div className="flex items-center justify-between text-[11px] text-emerald-300 font-bold mb-1">
                          <span>Verified Audit Sign-Off ({item.verifiedBy} on {item.verifiedDate})</span>
                        </div>
                        <p className="text-slate-300">{item.verificationNotes}</p>
                      </div>
                    )}
                  </div>

                  {/* Right metadata & Action buttons */}
                  <div className="sm:text-right shrink-0 flex sm:flex-col justify-between items-end gap-2 pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-800">
                    <div>
                      <span className="text-slate-400 block text-[10px]">Due Target</span>
                      <span className="font-semibold text-slate-200 text-xs">{item.dueDate}</span>
                    </div>

                    <div className="flex items-center gap-2 pt-2">
                      {/* Report completion button (if not already verified or reported) */}
                      {item.status !== 'Verified' && (
                        <button
                          id={`report-complete-btn-${item.id}`}
                          onClick={() => {
                            setReportModalItem(item);
                            setReportEvidenceNotes(item.evidenceNotes || '');
                          }}
                          className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 rounded-lg text-xs font-semibold transition-colors flex items-center gap-1"
                        >
                          <UploadCloud className="w-3.5 h-3.5 text-slate-400" />
                          <span>{item.status === 'Reported Complete' ? 'Update Evidence' : 'Report Complete'}</span>
                        </button>
                      )}

                      {/* Verify button for Reviewer/Admin */}
                      {canVerify && item.status !== 'Verified' && (
                        <button
                          id={`verify-btn-${item.id}`}
                          onClick={() => setVerifyModalItem(item)}
                          className="px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-xs font-semibold shadow-xs transition-colors flex items-center gap-1"
                        >
                          <ShieldCheck className="w-3.5 h-3.5" />
                          <span>Verify Evidence</span>
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Verification Modal */}
      <EvidenceVerificationModal
        item={verifyModalItem}
        isOpen={Boolean(verifyModalItem)}
        onClose={() => setVerifyModalItem(null)}
        onVerified={() => setVerifyModalItem(null)}
      />

      {/* Report Completion Modal */}
      {reportModalItem && (
        <Modal
          isOpen={Boolean(reportModalItem)}
          onClose={() => setReportModalItem(null)}
          title={`Report Implementation Completion: ${reportModalItem.id}`}
          subtitle="Submit completion notes and evidence artifacts for human verification."
          maxWidth="lg"
          id="report-completion-modal"
        >
          <form onSubmit={handleReportSubmit} className="space-y-4">
            <div className="p-3 bg-slate-900 rounded-lg border border-slate-800 text-xs">
              <span className="text-slate-400 font-bold block text-[10px] uppercase">Action Item</span>
              <span className="font-semibold text-slate-200 mt-0.5 block">{reportModalItem.description}</span>
              <span className="text-slate-400 text-[11px] mt-1 block">
                Required Evidence: <strong className="text-slate-200">{reportModalItem.evidenceType}</strong>
              </span>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-200 mb-1">
                Completion Evidence & Verification Details <span className="text-rose-400">*</span>
              </label>
              <textarea
                required
                rows={4}
                value={reportEvidenceNotes}
                onChange={(e) => setReportEvidenceNotes(e.target.value)}
                placeholder="Describe specific evidence of implementation (e.g., Signed DPA filed in archive, staff training session delivered on 12 Feb with 94% attendance roster)."
                className="w-full px-3 py-2 text-xs bg-slate-900 border border-slate-700 text-slate-200 placeholder-slate-500 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-200 mb-1">
                Evidence Artifact URL or Storage Ref (Optional)
              </label>
              <input
                type="text"
                value={reportEvidenceUrl}
                onChange={(e) => setReportEvidenceUrl(e.target.value)}
                placeholder="e.g., https://sharepoint.internal/docs/dpa-signed-2026.pdf"
                className="w-full px-3 py-2 text-xs bg-slate-900 border border-slate-700 text-slate-200 placeholder-slate-500 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div className="p-3 bg-amber-950/40 rounded-lg text-[11px] text-amber-300 border border-amber-800/50">
              Note: Submitting this form marks the item as <strong>Reported Complete</strong>. An authorised reviewer or administrator must verify your evidence before it becomes <strong>Verified</strong>.
            </div>

            <div className="pt-3 border-t border-slate-800 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setReportModalItem(null)}
                className="px-3 py-1.5 text-xs text-slate-400 hover:text-slate-200 hover:bg-slate-800 rounded-lg"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold rounded-lg shadow-xs flex items-center gap-1.5"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Submit for Verification</span>
              </button>
            </div>
          </form>
        </Modal>
      )}

      {/* Create Implementation Requirement Modal */}
      {createModalOpen && (
        <Modal
          isOpen={createModalOpen}
          onClose={() => setCreateModalOpen(false)}
          title="Add Implementation Requirement"
          subtitle="Define a verifiable post-decision accountability action item."
          maxWidth="lg"
          id="create-implementation-modal"
        >
          <form onSubmit={handleCreateSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-200 mb-1">
                Linked Decision <span className="text-rose-400">*</span>
              </label>
              <select
                value={newDecisionId}
                onChange={(e) => setNewDecisionId(e.target.value)}
                className="w-full px-3 py-2 text-xs bg-slate-900 border border-slate-700 text-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 font-medium"
              >
                {decisions.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.id} - {d.title}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-200 mb-1">
                Implementation Requirement Description <span className="text-rose-400">*</span>
              </label>
              <textarea
                required
                rows={3}
                value={newDescription}
                onChange={(e) => setNewDescription(e.target.value)}
                placeholder="e.g., Audit all shared departmental cloud folders and apply GDPR-compliant retention policies."
                className="w-full px-3 py-2 text-xs bg-slate-900 border border-slate-700 text-slate-200 placeholder-slate-500 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-200 mb-1">
                  Responsible Department
                </label>
                <select
                  value={newDept}
                  onChange={(e) => setNewDept(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-slate-900 border border-slate-700 text-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                >
                  {org.departments.map((d) => (
                    <option key={d} value={d}>{d}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-200 mb-1">
                  Responsible Role / Title
                </label>
                <input
                  type="text"
                  required
                  value={newRole}
                  onChange={(e) => setNewRole(e.target.value)}
                  placeholder="e.g., IT Security Officer, Finance Director"
                  className="w-full px-3 py-2 text-xs bg-slate-900 border border-slate-700 text-slate-200 placeholder-slate-500 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-200 mb-1">
                  Due Date
                </label>
                <input
                  type="date"
                  required
                  value={newDueDate}
                  onChange={(e) => setNewDueDate(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-slate-900 border border-slate-700 text-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-200 mb-1">
                  Required Evidence Type
                </label>
                <input
                  type="text"
                  required
                  value={newEvidenceType}
                  onChange={(e) => setNewEvidenceType(e.target.value)}
                  placeholder="e.g., Signed DPA, Audit Log Report"
                  className="w-full px-3 py-2 text-xs bg-slate-900 border border-slate-700 text-slate-200 placeholder-slate-500 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
            </div>

            <div className="pt-3 border-t border-slate-800 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setCreateModalOpen(false)}
                className="px-3 py-1.5 text-xs text-slate-400 hover:text-slate-200 hover:bg-slate-800 rounded-lg"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold rounded-lg shadow-xs"
              >
                Save Requirement
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
