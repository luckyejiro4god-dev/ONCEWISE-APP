import { useEffect, useState } from 'react';
import { storage } from '../../services/storage';
import { Decision, ImplementationItem, ConflictRecord, AuditLogEntry } from '../../types';
import { DecisionStatusBadge, ImplementationStatusBadge, ConfidentialityBadge } from '../common/Badge';
import {
  FileCheck2,
  CalendarClock,
  ListTodo,
  AlertOctagon,
  BrainCircuit,
  PlusCircle,
  ArrowRight,
  TrendingUp,
  Clock,
  ShieldCheck,
  Building,
  Users
} from 'lucide-react';

interface DashboardViewProps {
  onNavigate: (tab: string, targetId?: string) => void;
  onOpenCreateDecision: () => void;
}

export function DashboardView({ onNavigate, onOpenCreateDecision }: DashboardViewProps) {
  const [decisions, setDecisions] = useState<Decision[]>([]);
  const [implementations, setImplementations] = useState<ImplementationItem[]>([]);
  const [conflicts, setConflicts] = useState<ConflictRecord[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>([]);
  const currentMember = storage.getCurrentMembership();
  const canCreate = storage.checkPermission('create_decision');

  useEffect(() => {
    const update = () => {
      setDecisions(storage.getDecisions());
      setImplementations(storage.getImplementationItems());
      setConflicts(storage.getConflicts());
      setAuditLogs(storage.getAuditLogs());
    };
    update();
    return storage.subscribe(update);
  }, []);

  const activeDecisions = decisions.filter((d) => d.status === 'Active');
  const awaitingReview = decisions.filter(
    (d) => d.status === 'Under Review' || d.status === 'Submitted for Review' || new Date(d.reviewDate) <= new Date()
  );
  const pendingImplementations = implementations.filter(
    (i) => i.status === 'Reported Complete' || i.status === 'In Progress' || i.status === 'Pending'
  );
  const activeConflicts = conflicts.filter((c) => c.status === 'Active');
  const approachingExpiry = decisions.filter((d) => {
    if (!d.expiryDate) return false;
    const diffDays = (new Date(d.expiryDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24);
    return diffDays > 0 && diffDays <= 180;
  });

  const recentDecisions = [...decisions]
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 5);

  const recentAudit = auditLogs.slice(0, 6);

  return (
    <div className="space-y-6" id="dashboard-view-container">
      {/* Top Banner & Quick Actions */}
      <div className="bg-[#111726] rounded-xl p-5 sm:p-6 border border-slate-800 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-indigo-400 bg-indigo-950/80 border border-indigo-800/60 px-2.5 py-0.5 rounded-md">
              Organisational Memory Layer
            </span>
            <span className="text-xs text-slate-500">• Active Multi-Tenant Session</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-100 mt-1.5 tracking-tight">
            Institutional Decision Lifecycle
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1 max-w-2xl leading-relaxed">
            Record what was decided, preserve verifiable context, monitor post-decision implementation, and detect policy conflicts before operational friction occurs.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          {canCreate && (
            <button
              id="dashboard-capture-decision-btn"
              onClick={onOpenCreateDecision}
              className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-xs font-semibold shadow-xs transition-colors"
            >
              <PlusCircle className="w-4 h-4" />
              <span>Record New Decision</span>
            </button>
          )}
          <button
            id="dashboard-ask-ai-btn"
            onClick={() => onNavigate('memory')}
            className="flex items-center gap-2 px-4 py-2 bg-[#172033] hover:bg-[#1D273E] text-slate-100 border border-slate-700 rounded-lg text-xs font-semibold shadow-xs transition-colors"
          >
            <BrainCircuit className="w-4 h-4 text-indigo-400" />
            <span>"Why Was This Decided?"</span>
          </button>
        </div>
      </div>

      {/* 4 Core Summary Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Active Decisions */}
        <div
          id="stat-card-active-decisions"
          onClick={() => onNavigate('decisions')}
          className="bg-[#111726] p-5 rounded-xl border border-slate-800 shadow-xs hover:border-indigo-600/50 hover:bg-[#141C2E] transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Active Decisions</span>
            <div className="p-2 rounded-lg bg-emerald-950/80 text-emerald-400 border border-emerald-800/50 group-hover:bg-emerald-900/80 transition-colors">
              <FileCheck2 className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-slate-100">{activeDecisions.length}</span>
            <span className="text-xs text-slate-400">enacted policies</span>
          </div>
          <div className="mt-2 text-[11px] text-emerald-400 font-medium flex items-center gap-1">
            <span>{decisions.length} total in memory</span>
          </div>
        </div>

        {/* Awaiting Review / Overdue */}
        <div
          id="stat-card-awaiting-review"
          onClick={() => onNavigate('reviews')}
          className="bg-[#111726] p-5 rounded-xl border border-slate-800 shadow-xs hover:border-amber-600/50 hover:bg-[#141C2E] transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Awaiting Review</span>
            <div className="p-2 rounded-lg bg-amber-950/80 text-amber-400 border border-amber-800/50 group-hover:bg-amber-900/80 transition-colors">
              <CalendarClock className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-slate-100">{awaitingReview.length}</span>
            <span className="text-xs text-slate-400">requiring appraisal</span>
          </div>
          <div className="mt-2 text-[11px] text-amber-400 font-medium flex items-center gap-1">
            <Clock className="w-3 h-3" />
            <span>Scheduled review or overdue</span>
          </div>
        </div>

        {/* Implementation Action Items */}
        <div
          id="stat-card-implementation"
          onClick={() => onNavigate('implementation')}
          className="bg-[#111726] p-5 rounded-xl border border-slate-800 shadow-xs hover:border-sky-600/50 hover:bg-[#141C2E] transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Implementation Items</span>
            <div className="p-2 rounded-lg bg-sky-950/80 text-sky-400 border border-sky-800/50 group-hover:bg-sky-900/80 transition-colors">
              <ListTodo className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-slate-100">{pendingImplementations.length}</span>
            <span className="text-xs text-slate-400">active items</span>
          </div>
          <div className="mt-2 text-[11px] text-sky-400 font-medium">
            <span>
              {implementations.filter((i) => i.status === 'Reported Complete').length} reported awaiting verification
            </span>
          </div>
        </div>

        {/* Possible Conflicts */}
        <div
          id="stat-card-conflicts"
          onClick={() => onNavigate('conflicts')}
          className="bg-[#111726] p-5 rounded-xl border border-slate-800 shadow-xs hover:border-rose-600/50 hover:bg-[#141C2E] transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Possible Conflicts</span>
            <div className="p-2 rounded-lg bg-rose-950/80 text-rose-400 border border-rose-800/50 group-hover:bg-rose-900/80 transition-colors">
              <AlertOctagon className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-slate-100">{activeConflicts.length}</span>
            <span className="text-xs text-slate-400">flagged items</span>
          </div>
          <div className="mt-2 text-[11px] text-rose-400 font-medium">
            <span>POSSIBLE CONFLICT — Human Review</span>
          </div>
        </div>
      </div>

      {/* Possible Conflicts Attention Banner */}
      {activeConflicts.length > 0 && (
        <div className="p-4 bg-rose-950/30 border border-rose-800/60 rounded-xl space-y-3" id="dashboard-conflicts-callout">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 rounded text-[10px] font-black uppercase tracking-wider bg-rose-600 text-white">
                POSSIBLE CONFLICT
              </span>
              <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-amber-500 text-slate-950">
                Human Review Required
              </span>
              <span className="text-xs font-bold text-rose-200">
                {activeConflicts.length} Potential Policy Inconsistenc{activeConflicts.length > 1 ? 'ies' : 'y'} Identified
              </span>
            </div>
            <button
              onClick={() => onNavigate('conflicts')}
              className="text-xs font-semibold text-rose-300 hover:text-white underline inline-flex items-center gap-1"
            >
              <span>Review in Institutional Coherence Engine →</span>
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
            {activeConflicts.slice(0, 2).map((c) => (
              <div
                key={c.id}
                onClick={() => onNavigate('conflicts', c.id)}
                className="p-3 bg-[#111726] border border-rose-900/50 hover:border-rose-700/80 rounded-lg cursor-pointer transition-colors space-y-1 text-xs"
              >
                <div className="flex items-center justify-between text-slate-400 text-[11px]">
                  <span className="font-mono text-rose-300 font-bold">{c.id}</span>
                  <span className="text-amber-400 font-medium">{c.conflictType}</span>
                </div>
                <h5 className="font-semibold text-slate-100 line-clamp-1">
                  {c.decisionTitleA} vs {c.decisionTitleB}
                </h5>
                <p className="text-[11px] text-slate-400 line-clamp-2">{c.description}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Main Grid Section: Recent Decisions + Implementation Attention */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Columns: Recent Decisions & Approaching Expiry */}
        <div className="lg:col-span-2 space-y-6">
          {/* Recent Decisions */}
          <div className="bg-[#111726] rounded-xl border border-slate-800 shadow-xs overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-800/80 flex items-center justify-between bg-[#151D30]">
              <div>
                <h3 className="text-sm font-semibold text-slate-100">Recent Institutional Decisions</h3>
                <p className="text-xs text-slate-400">Authorised decisions in chronological sequence</p>
              </div>
              <button
                id="view-all-decisions-btn"
                onClick={() => onNavigate('decisions')}
                className="text-xs font-medium text-indigo-400 hover:text-indigo-300 flex items-center gap-1"
              >
                <span>View all ({decisions.length})</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="divide-y divide-slate-800/60">
              {recentDecisions.map((d) => (
                <div
                  key={d.id}
                  id={`decision-row-${d.id}`}
                  onClick={() => onNavigate('decisions', d.id)}
                  className="p-4 sm:p-5 hover:bg-slate-800/40 transition-colors cursor-pointer"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="space-y-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <DecisionStatusBadge status={d.status} />
                        <span className="text-[11px] font-mono text-slate-400">{d.id}</span>
                        <span className="text-[11px] text-slate-300 font-medium bg-slate-800 px-2 py-0.5 rounded border border-slate-700/60">
                          {d.department}
                        </span>
                        <ConfidentialityBadge level={d.confidentialityLevel} />
                      </div>
                      <h4 className="text-sm font-semibold text-slate-100 hover:text-indigo-400 transition-colors line-clamp-1">
                        {d.title}
                      </h4>
                      <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed">
                        {d.summary}
                      </p>
                    </div>
                  </div>

                  <div className="mt-3 pt-2.5 border-t border-slate-800/60 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-400">
                    <div>
                      <span className="text-slate-500">Approved by:</span>{' '}
                      <span className="font-medium text-slate-300">{d.approvingAuthority}</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <span>Effective: <strong className="text-slate-300">{d.effectiveDate}</strong></span>
                      <span>Review: <strong className="text-slate-300">{d.reviewDate}</strong></span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Decisions Approaching Expiry or Overdue Reviews */}
          <div className="bg-[#111726] rounded-xl border border-slate-800 shadow-xs overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-800/80 flex items-center justify-between bg-[#151D30]">
              <div className="flex items-center gap-2">
                <CalendarClock className="w-4 h-4 text-amber-400" />
                <div>
                  <h3 className="text-sm font-semibold text-slate-100">Decisions Approaching Expiry & Scheduled Reviews</h3>
                  <p className="text-xs text-slate-400">Policies requiring renewal, supersession, or scheduled review</p>
                </div>
              </div>
              <button
                id="view-all-reviews-btn"
                onClick={() => onNavigate('reviews')}
                className="text-xs font-medium text-amber-400 hover:text-amber-300 hover:underline"
              >
                Open Reviews
              </button>
            </div>

            <div className="p-4 sm:p-5">
              {awaitingReview.length === 0 && approachingExpiry.length === 0 ? (
                <div className="text-center py-6 text-slate-500 text-xs">
                  All active decisions are currently within valid review cycles.
                </div>
              ) : (
                <div className="space-y-3">
                  {awaitingReview.slice(0, 3).map((d) => (
                    <div
                      key={d.id}
                      onClick={() => onNavigate('reviews', d.id)}
                      className="p-3.5 rounded-lg border border-amber-900/50 bg-amber-950/20 hover:bg-amber-950/40 transition-colors cursor-pointer flex items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 text-[11px] font-medium text-amber-400">
                          <span className="font-mono">{d.id}</span>
                          <span>•</span>
                          <span>Review Target: {d.reviewDate}</span>
                        </div>
                        <h5 className="text-xs font-semibold text-slate-100 truncate mt-0.5">{d.title}</h5>
                        <p className="text-[11px] text-slate-400 truncate mt-0.5">Owner: {d.decisionOwner} ({d.department})</p>
                      </div>
                      <span className="text-xs font-medium text-amber-300 bg-amber-950/80 border border-amber-800/60 px-2.5 py-1 rounded shrink-0">
                        Review Needed
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right Column: Implementation Attention & Institutional Audit Activity */}
        <div className="space-y-6">
          {/* Implementation Verification Queue */}
          <div className="bg-[#111726] rounded-xl border border-slate-800 shadow-xs overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-800/80 flex items-center justify-between bg-[#151D30]">
              <div>
                <h3 className="text-sm font-semibold text-slate-100">Implementation Verification</h3>
                <p className="text-xs text-slate-400">Distinguishing Reported vs Verified completion</p>
              </div>
              <button
                id="view-implementation-btn"
                onClick={() => onNavigate('implementation')}
                className="text-xs font-medium text-indigo-400 hover:text-indigo-300"
              >
                View ({implementations.length})
              </button>
            </div>

            <div className="p-4 space-y-3">
              {pendingImplementations.slice(0, 4).map((item) => (
                <div
                  key={item.id}
                  onClick={() => onNavigate('implementation', item.id)}
                  className="p-3 rounded-lg border border-slate-800 hover:border-indigo-600/60 transition-colors cursor-pointer bg-[#131A2B]/60"
                >
                  <div className="flex items-center justify-between gap-1 mb-1">
                    <ImplementationStatusBadge status={item.status} />
                    <span className="text-[10px] text-slate-500 font-mono">Due: {item.dueDate}</span>
                  </div>
                  <h5 className="text-xs font-semibold text-slate-200 line-clamp-2">{item.description}</h5>
                  <div className="mt-2 text-[11px] text-slate-400 flex items-center justify-between">
                    <span>Dept: <strong className="text-slate-300">{item.responsibleDepartment}</strong></span>
                    {item.status === 'Reported Complete' && (
                      <span className="text-[10px] font-bold text-amber-300 bg-amber-950/80 border border-amber-800/60 px-1.5 py-0.5 rounded">
                        Verification Required
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Recent Organisational Memory & Audit Trail */}
          <div className="bg-[#111726] rounded-xl border border-slate-800 shadow-xs overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-800/80 flex items-center justify-between bg-[#151D30]">
              <div>
                <h3 className="text-sm font-semibold text-slate-100">Institutional Activity Log</h3>
                <p className="text-xs text-slate-400">Immutable governance trail</p>
              </div>
              <button
                id="view-audit-btn"
                onClick={() => onNavigate('audit')}
                className="text-xs font-medium text-slate-400 hover:text-slate-200"
              >
                Full Audit
              </button>
            </div>

            <div className="divide-y divide-slate-800/60">
              {recentAudit.map((log) => (
                <div key={log.id} className="p-3.5 text-xs">
                  <div className="flex items-center justify-between text-[11px] text-slate-500">
                    <span className="font-semibold text-slate-300">{log.userName}</span>
                    <span>{new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                  </div>
                  <div className="text-slate-200 font-medium mt-0.5">
                    <span className="font-mono text-[10px] bg-slate-800 text-slate-300 border border-slate-700 px-1.5 py-0.5 rounded mr-1.5">
                      {log.action}
                    </span>
                    {log.targetTitle}
                  </div>
                  <p className="text-[11px] text-slate-400 mt-1">{log.details}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
