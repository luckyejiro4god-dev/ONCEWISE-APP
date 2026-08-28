import { useState, useEffect } from 'react';
import { storage } from '../../services/storage';
import { DecisionLifecycleEngine, TransitionDefinition } from '../../services/decisionLifecycle';
import { Decision, ImplementationItem, DecisionStatus, AuditLogEntry } from '../../types';
import { DecisionStatusBadge, ImplementationStatusBadge, ConfidentialityBadge } from '../common/Badge';
import { DecisionLifecycleTimeline } from './DecisionLifecycleTimeline';
import { TransitionConfirmationModal } from './TransitionConfirmationModal';
import { VersionHistoryModal } from './VersionHistoryModal';
import { LifecycleTestSuiteModal } from './LifecycleTestSuiteModal';
import {
  ArrowLeft,
  Shield,
  Users,
  Layers,
  FileText,
  Clock,
  History,
  CheckCircle2,
  AlertTriangle,
  RotateCcw,
  Edit3,
  GitBranch,
  HelpCircle,
  ExternalLink,
  ShieldCheck,
  Eye
} from 'lucide-react';

interface DecisionDetailViewProps {
  decisionId: string;
  onBack: () => void;
  onEdit: (decision: Decision) => void;
  onNavigateToDecision: (id: string) => void;
  onNavigateToImplementation: (itemId?: string) => void;
  onNavigateToConflicts?: (conflictId?: string) => void;
}

export function DecisionDetailView({
  decisionId,
  onBack,
  onEdit,
  onNavigateToDecision,
  onNavigateToImplementation,
  onNavigateToConflicts
}: DecisionDetailViewProps) {
  const [decision, setDecision] = useState<Decision | undefined>(storage.getDecisionById(decisionId));
  const [implementations, setImplementations] = useState<ImplementationItem[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>([]);
  const [allDecisions, setAllDecisions] = useState<Decision[]>([]);
  const [activeConflicts, setActiveConflicts] = useState<any[]>([]);

  // Modals state
  const [activeTransition, setActiveTransition] = useState<TransitionDefinition | null>(null);
  const [versionHistoryOpen, setVersionHistoryOpen] = useState(false);
  const [testSuiteOpen, setTestSuiteOpen] = useState(false);

  const currentMember = storage.getCurrentMembership();
  const canEdit = storage.checkPermission('edit_decision');
  const canApprove = storage.checkPermission('approve_decision');

  useEffect(() => {
    const update = () => {
      const d = storage.getDecisionById(decisionId);
      setDecision(d);
      const imps = storage.getImplementationItems().filter((i) => i.decisionId === decisionId);
      setImplementations(imps);
      const logs = storage.getAuditLogs().filter((l) => l.targetId === decisionId);
      setAuditLogs(logs);
      setAllDecisions(storage.getDecisions());
      const confs = storage.getConflicts().filter(
        (c) => (c.decisionIdA === decisionId || c.decisionIdB === decisionId) && c.status !== 'Dismissed'
      );
      setActiveConflicts(confs);
    };
    update();
    return storage.subscribe(update);
  }, [decisionId]);

  if (!decision) {
    return (
      <div className="bg-[#111726] p-12 text-center rounded-2xl border border-slate-800" id="decision-not-found">
        <AlertTriangle className="w-8 h-8 text-amber-500 mx-auto mb-3" />
        <h3 className="text-base font-semibold text-slate-200">Decision Record Not Found</h3>
        <p className="text-xs text-slate-400 mt-1">The requested decision may have been moved or you lack clearance.</p>
        <button
          onClick={onBack}
          className="mt-4 px-4 py-2 bg-slate-800 hover:bg-slate-700 text-xs font-semibold rounded-xl text-slate-200 border border-slate-700"
        >
          Return to Decisions List
        </button>
      </div>
    );
  }

  const handleExecuteTransitionConfirm = (payload: {
    reason: string;
    newReviewDate?: string;
    supersededById?: string;
  }) => {
    if (!activeTransition) return;

    const res = DecisionLifecycleEngine.executeTransition(
      decision.id,
      activeTransition.targetStatus,
      payload.reason,
      {
        newReviewDate: payload.newReviewDate,
        supersededById: payload.supersededById
      }
    );

    if (res.success && res.decision) {
      setDecision(res.decision);
    }
    setActiveTransition(null);
  };

  const supersededByDecision = decision.supersededBy ? storage.getDecisionById(decision.supersededBy) : null;
  const supersedesDecision = decision.supersedes ? storage.getDecisionById(decision.supersedes) : null;

  return (
    <div className="space-y-6" id="decision-detail-view">
      {/* Top Breadcrumb & Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 bg-[#111726] p-4 rounded-2xl border border-slate-800 shadow-xs">
        <button
          id="back-to-decisions-btn"
          onClick={onBack}
          className="flex items-center gap-1.5 text-xs font-semibold text-slate-300 hover:text-indigo-400 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Decisions</span>
        </button>

        {/* Global Controls & Test Suite Launcher */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Test Suite Sandbox Launcher */}
          <button
            id="open-lifecycle-sandbox-btn"
            onClick={() => setTestSuiteOpen(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-indigo-950/80 hover:bg-indigo-900/90 text-indigo-300 border border-indigo-800/80 rounded-xl text-xs font-semibold shadow-xs transition-colors"
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Verify Transitions Suite</span>
          </button>

          {/* Version History Inspector */}
          <button
            id="view-version-archive-btn"
            onClick={() => setVersionHistoryOpen(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 rounded-xl text-xs font-semibold transition-colors"
          >
            <History className="w-3.5 h-3.5 text-slate-400" />
            <span>Version History (v{decision.version || 1}.0)</span>
          </button>

          {/* Edit Record */}
          {canEdit && (
            <button
              id="edit-decision-btn"
              onClick={() => onEdit(decision)}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 rounded-xl text-xs font-semibold transition-colors"
            >
              <Edit3 className="w-3.5 h-3.5" />
              <span>Edit Record</span>
            </button>
          )}
        </div>
      </div>

      {/* Superseded Warning Banner */}
      {decision.status === 'Superseded' && (
        <div className="p-4 bg-rose-950/40 border border-rose-800/70 rounded-2xl flex items-start gap-3.5 text-rose-300" id="superseded-banner">
          <AlertTriangle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
          <div className="text-xs space-y-1">
            <h4 className="font-bold text-rose-100 uppercase tracking-wider">
              THIS DECISION HAS BEEN SUPERSEDED (HISTORICAL ARCHIVE)
            </h4>
            <p className="text-rose-200/90 leading-relaxed">
              This decision is no longer active institutional policy. It was formally superseded and replaced in the governance ledger by successor record:{' '}
              {supersededByDecision ? (
                <button
                  onClick={() => onNavigateToDecision(supersededByDecision.id)}
                  className="font-bold text-white underline hover:text-rose-200 inline-flex items-center gap-1 ml-1"
                >
                  <span>[{supersededByDecision.id}] {supersededByDecision.title}</span>
                  <ExternalLink className="w-3 h-3" />
                </button>
              ) : (
                <strong className="text-white">[{decision.supersededBy || 'Successor Policy'}]</strong>
              )}
            </p>
            <p className="text-[11px] text-rose-400 font-mono">
              Complete historical deliberations, original text, and audit records remain preserved in ONCEWISE.
            </p>
          </div>
        </div>
      )}

      {/* Expired / Sunset Banner */}
      {decision.status === 'Expired' && (
        <div className="p-4 bg-amber-950/40 border border-amber-800/70 rounded-2xl flex items-start gap-3.5 text-amber-300" id="expired-banner">
          <Clock className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
          <div className="text-xs space-y-1">
            <h4 className="font-bold text-amber-100 uppercase tracking-wider">
              POLICY EXPIRED / SUNSET
            </h4>
            <p className="text-amber-200/90 leading-relaxed">
              This decision reached its formal expiry date ({decision.expiryDate || 'N/A'}) and is sunsetted. Historical records and implementation proof documents remain permanently queryable.
            </p>
          </div>
        </div>
      )}

      {/* Under Review Banner */}
      {decision.status === 'Under Review' && (
        <div className="p-4 bg-amber-950/30 border border-amber-800/60 rounded-2xl flex items-start gap-3.5 text-amber-300" id="under-review-banner">
          <RotateCcw className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
          <div className="text-xs space-y-1">
            <h4 className="font-bold text-amber-100 uppercase tracking-wider">
              DECISION CURRENTLY UNDER GOVERNANCE REVIEW
            </h4>
            <p className="text-amber-200/90 leading-relaxed">
              This policy is undergoing formal scheduled or ad-hoc committee re-evaluation. Authorized Reviewers can renew the review schedule, release an amended version, or supersede the directive.
            </p>
          </div>
        </div>
      )}

      {/* Active Conflict Detection Banner */}
      {activeConflicts.length > 0 && (
        <div className="p-4 bg-rose-950/40 border border-rose-800/80 rounded-2xl space-y-2 text-rose-200" id="decision-active-conflicts-banner">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 rounded text-[10px] font-black uppercase tracking-wider bg-rose-600 text-white">
                POSSIBLE CONFLICT
              </span>
              <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-amber-500 text-slate-950">
                Human Review Required
              </span>
              <span className="text-xs font-bold text-rose-300">
                {activeConflicts.length} Potential Policy Tension{activeConflicts.length > 1 ? 's' : ''} Flagged
              </span>
            </div>
            {onNavigateToConflicts && (
              <button
                onClick={() => onNavigateToConflicts(activeConflicts[0].id)}
                className="text-xs font-semibold text-rose-300 hover:text-white underline inline-flex items-center gap-1"
              >
                <span>Resolve in Institutional Coherence Engine →</span>
              </button>
            )}
          </div>
          <div className="space-y-1.5 pt-1">
            {activeConflicts.map((c) => {
              const otherId = c.decisionIdA === decisionId ? c.decisionIdB : c.decisionIdA;
              const otherTitle = c.decisionIdA === decisionId ? c.decisionTitleB : c.decisionTitleA;
              return (
                <div key={c.id} className="text-xs bg-slate-900/60 p-2.5 rounded-xl border border-rose-900/50 flex items-start justify-between gap-2">
                  <div>
                    <span className="font-bold text-rose-300 font-mono text-[11px] block">
                      [{c.conflictType}] vs {otherId}: {otherTitle}
                    </span>
                    <p className="text-[11px] text-rose-200/90 mt-0.5">{c.description}</p>
                  </div>
                  <button
                    onClick={() => onNavigateToDecision(otherId)}
                    className="text-[11px] text-indigo-400 hover:text-indigo-300 shrink-0 font-semibold flex items-center gap-1 mt-0.5"
                  >
                    <span>View Conflicting Policy</span>
                    <ExternalLink className="w-3 h-3" />
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Decision Header Overview Card */}
      <div className="bg-[#111726] rounded-2xl border border-slate-800 shadow-xs p-6 space-y-4">
        <div className="flex flex-wrap items-center gap-2.5">
          <DecisionStatusBadge status={decision.status} />
          <ConfidentialityBadge level={decision.confidentialityLevel} />
          <span className="text-xs font-mono font-bold text-slate-400 bg-slate-900 px-2.5 py-1 rounded-lg border border-slate-800">
            {decision.id}
          </span>
          <span className="text-xs font-mono font-semibold text-slate-300 bg-slate-900 px-2.5 py-1 rounded-lg border border-slate-800">
            v{decision.version || 1}.0
          </span>
          <span className="text-xs font-medium text-indigo-300 bg-indigo-950/80 px-2.5 py-1 rounded-lg border border-indigo-800/50">
            {decision.category}
          </span>
          <span className="text-xs font-medium text-slate-300 bg-slate-800 px-2.5 py-1 rounded-lg border border-slate-700">
            {decision.department}
          </span>
        </div>

        <h1 className="text-xl sm:text-2xl font-bold text-slate-100 tracking-tight leading-snug">
          {decision.title}
        </h1>

        {/* Metadata Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-4 bg-slate-900/70 rounded-xl border border-slate-800 text-xs">
          <div>
            <span className="text-slate-400 block text-[11px] font-medium">Authorising Authority</span>
            <span className="font-semibold text-slate-200 mt-0.5 block truncate">
              {decision.approvingAuthority}
            </span>
          </div>
          <div>
            <span className="text-slate-400 block text-[11px] font-medium">Decision Custodian</span>
            <span className="font-semibold text-slate-200 mt-0.5 block truncate">
              {decision.decisionOwner}
            </span>
          </div>
          <div>
            <span className="text-slate-400 block text-[11px] font-medium">Scheduled Review Date</span>
            <span className="font-semibold text-slate-200 mt-0.5 block font-mono">
              {decision.reviewDate || (
                <span className="text-slate-500 font-sans italic font-normal">None Scheduled</span>
              )}
            </span>
          </div>
          <div>
            <span className="text-slate-400 block text-[11px] font-medium">Sunset Expiry Date</span>
            <span className="font-semibold text-purple-300 mt-0.5 block font-mono">
              {decision.expiryDate || (
                <span className="text-slate-500 font-sans italic font-normal">Perpetual (No Expiry)</span>
              )}
            </span>
          </div>
        </div>
      </div>

      {/* Decision Lifecycle Engine Timeline & Progression Stepper */}
      <DecisionLifecycleTimeline
        decision={decision}
        onInitiateTransition={(t) => setActiveTransition(t)}
        onViewHistoricalVersion={() => setVersionHistoryOpen(true)}
        onNavigateToDecision={onNavigateToDecision}
      />

      {/* Core Decision Substance */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Columns: Summary, Rationale, Deliberations, Implementation */}
        <div className="lg:col-span-2 space-y-6">
          {/* Executive Summary (What Was Decided) */}
          <div className="bg-[#111726] rounded-2xl border border-slate-800 shadow-xs p-5 sm:p-6 space-y-2">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
              <FileText className="w-3.5 h-3.5 text-indigo-400" />
              <span>What Was Decided (Executive Summary)</span>
            </h3>
            <p className="text-sm text-slate-200 leading-relaxed font-medium">
              {decision.summary}
            </p>
          </div>

          {/* Reason for Decision (Why Was This Decided) */}
          <div className="bg-amber-950/20 rounded-2xl border border-amber-900/50 shadow-xs p-5 sm:p-6 space-y-2.5">
            <h3 className="text-xs font-bold text-amber-400 uppercase tracking-wider flex items-center gap-1.5">
              <HelpCircle className="w-3.5 h-3.5 text-amber-400" />
              <span>Reason for Decision (Why Was This Decided?)</span>
            </h3>
            <div className="text-sm text-slate-200 leading-relaxed bg-[#111726]/80 p-4 rounded-xl border border-amber-800/40 font-serif">
              "{decision.reasonForDecision}"
            </div>
            <p className="text-[11px] text-amber-400 font-medium">
              This rationale constitutes immutable institutional memory preserved in ONCEWISE.
            </p>
          </div>

          {/* Detailed Context & Deliberations */}
          {decision.detailedContext && (
            <div className="bg-[#111726] rounded-2xl border border-slate-800 shadow-xs p-5 sm:p-6 space-y-2">
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5 text-slate-400" />
                <span>Detailed Context & Deliberations</span>
              </h3>
              <div className="text-xs sm:text-sm text-slate-300 leading-relaxed whitespace-pre-line">
                {decision.detailedContext}
              </div>
            </div>
          )}

          {/* Linked Implementation Requirements */}
          <div className="bg-[#111726] rounded-2xl border border-slate-800 shadow-xs p-5 sm:p-6 space-y-3">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div>
                <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Linked Implementation Deliverables ({implementations.length})</span>
                </h3>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  Post-decision accountability tracking with evidence verification.
                </p>
              </div>
              <button
                onClick={() => onNavigateToImplementation()}
                className="text-xs font-medium text-indigo-400 hover:text-indigo-300"
              >
                Manage All Items →
              </button>
            </div>

            {implementations.length === 0 ? (
              <div className="text-center py-6 text-slate-500 text-xs bg-slate-900/50 rounded-xl border border-slate-800">
                No operational implementation items linked to this decision.
              </div>
            ) : (
              <div className="space-y-3">
                {implementations.map((item) => (
                  <div
                    key={item.id}
                    onClick={() => onNavigateToImplementation(item.id)}
                    className="p-3.5 rounded-xl border border-slate-800 hover:border-indigo-500/60 bg-slate-900/60 transition-colors cursor-pointer space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <ImplementationStatusBadge status={item.status} />
                      <span className="text-[10px] text-slate-500 font-mono">Due: {item.dueDate}</span>
                    </div>
                    <h5 className="text-xs font-semibold text-slate-200">{item.description}</h5>
                    <div className="flex flex-wrap items-center justify-between text-[11px] text-slate-400 gap-1 pt-1 border-t border-slate-800/60">
                      <span>Responsible: <strong className="text-slate-200">{item.responsibleRole} ({item.responsibleDepartment})</strong></span>
                      <span>Evidence: <strong className="text-slate-200">{item.evidenceType}</strong></span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Related Documents & Policy Lineage */}
          <div className="bg-[#111726] rounded-2xl border border-slate-800 shadow-xs p-5 sm:p-6 space-y-3">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
              <GitBranch className="w-3.5 h-3.5 text-indigo-400" />
              <span>Policy Lineage & References</span>
            </h3>

            <div className="space-y-3 text-xs">
              {supersedesDecision && (
                <div className="p-3.5 bg-slate-900/80 rounded-xl border border-slate-800 flex items-center justify-between">
                  <div>
                    <span className="text-[10px] font-bold text-indigo-400 uppercase">REPLACES / SUPERSEDES PREVIOUS POLICY:</span>
                    <h5 className="font-semibold text-slate-200 mt-0.5">{supersedesDecision.title}</h5>
                    <span className="text-[11px] text-slate-400 font-mono">Ref: {supersedesDecision.id}</span>
                  </div>
                  <button
                    onClick={() => onNavigateToDecision(supersedesDecision.id)}
                    className="px-3 py-1.5 bg-slate-800 border border-slate-700 rounded-lg text-indigo-400 hover:bg-slate-700 font-semibold"
                  >
                    View Predecessor
                  </button>
                </div>
              )}

              {decision.relatedDocuments && decision.relatedDocuments.length > 0 && (
                <div>
                  <span className="text-slate-400 font-semibold block mb-2">Related Standards & Attachments:</span>
                  <div className="flex flex-wrap gap-2">
                    {decision.relatedDocuments.map((doc, idx) => (
                      <span
                        key={idx}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-slate-900 border border-slate-800 text-slate-300 rounded-lg font-mono text-[11px]"
                      >
                        <FileText className="w-3.5 h-3.5 text-slate-400" />
                        {typeof doc === 'string' ? doc : `${doc.title} (${doc.referenceNumber || 'Ref'})`}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right Column: Affected Map, Version Archive & Audit Trail */}
        <div className="space-y-6">
          {/* Who Is Affected Card */}
          <div className="bg-[#111726] rounded-2xl border border-slate-800 shadow-xs p-5 sm:p-6 space-y-4">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
              <Users className="w-3.5 h-3.5 text-indigo-400" />
              <span>Who Is Affected?</span>
            </h3>

            {/* Affected Departments */}
            <div className="space-y-1.5">
              <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block">
                Departments
              </span>
              <div className="flex flex-wrap gap-1.5">
                {(decision.affectedDepartments || [decision.department]).map((d, i) => (
                  <span key={i} className="px-2.5 py-1 bg-slate-900 border border-slate-800 text-slate-200 rounded-lg text-xs font-medium">
                    {d}
                  </span>
                ))}
              </div>
            </div>

            {/* Affected Roles */}
            <div className="space-y-1.5">
              <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block">
                Roles & Titles
              </span>
              <div className="flex flex-wrap gap-1.5">
                {(decision.affectedRoles || ['All Staff']).map((r, i) => (
                  <span key={i} className="px-2.5 py-1 bg-indigo-950/80 border border-indigo-800/50 text-indigo-300 rounded-lg text-xs font-medium">
                    {r}
                  </span>
                ))}
              </div>
            </div>

            {/* Affected Groups */}
            <div className="space-y-1.5">
              <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block">
                Organisational Groups
              </span>
              <div className="flex flex-wrap gap-1.5">
                {(decision.affectedGroups || ['General Faculty']).map((g, i) => (
                  <span key={i} className="px-2.5 py-1 bg-sky-950/80 border border-sky-800/50 text-sky-300 rounded-lg text-xs font-medium">
                    {g}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Historical Version Snapshots */}
          <div className="bg-[#111726] rounded-2xl border border-slate-800 shadow-xs p-5 sm:p-6 space-y-3">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2">
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                <History className="w-3.5 h-3.5 text-slate-400" />
                <span>Version Snapshots</span>
              </h3>
              <button
                onClick={() => setVersionHistoryOpen(true)}
                className="text-xs font-medium text-indigo-400 hover:text-indigo-300 flex items-center gap-1"
              >
                <Eye className="w-3 h-3" />
                <span>Inspect All</span>
              </button>
            </div>

            <div className="space-y-2.5">
              {(decision.versionHistory || [
                {
                  version: 1,
                  modifiedAt: decision.createdAt,
                  modifiedBy: decision.createdBy,
                  changeSummary: 'Initial decision formalisation'
                }
              ]).map((v, idx) => (
                <div key={idx} className="p-2.5 rounded-xl bg-slate-900/80 border border-slate-800 text-xs space-y-1">
                  <div className="flex items-center justify-between font-bold text-slate-200">
                    <span className="font-mono">v{v.version}.0</span>
                    <span className="text-[10px] text-slate-500 font-mono">
                      {new Date(v.modifiedAt).toLocaleDateString()}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-400 leading-snug">
                    {v.changeSummary}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Decision Audit Trail */}
          <div className="bg-[#111726] rounded-2xl border border-slate-800 shadow-xs p-5 sm:p-6 space-y-3">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
              <Shield className="w-3.5 h-3.5 text-slate-400" />
              <span>Immutable Audit Trail ({auditLogs.length})</span>
            </h3>

            <div className="space-y-2 max-h-60 overflow-y-auto">
              {auditLogs.length === 0 ? (
                <p className="text-xs text-slate-500 italic">No specific audit entries found.</p>
              ) : (
                auditLogs.map((log) => (
                  <div key={log.id} className="text-[11px] p-2.5 bg-slate-900/80 rounded-xl border border-slate-800 space-y-1">
                    <div className="flex items-center justify-between text-slate-400 font-mono">
                      <span className="font-semibold text-slate-200">{log.userName}</span>
                      <span>{new Date(log.timestamp).toLocaleDateString()}</span>
                    </div>
                    <p className="text-slate-300 text-[11px] leading-snug">{log.details}</p>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Confirmation Modal for Consequential Transitions */}
      {activeTransition && (
        <TransitionConfirmationModal
          decision={decision}
          transition={activeTransition}
          isOpen={!!activeTransition}
          onClose={() => setActiveTransition(null)}
          onConfirm={handleExecuteTransitionConfirm}
        />
      )}

      {/* Version History Archive Inspector Modal */}
      <VersionHistoryModal
        decision={decision}
        isOpen={versionHistoryOpen}
        onClose={() => setVersionHistoryOpen(false)}
      />

      {/* Lifecycle Test Suite Modal */}
      <LifecycleTestSuiteModal
        isOpen={testSuiteOpen}
        onClose={() => setTestSuiteOpen(false)}
      />
    </div>
  );
}
