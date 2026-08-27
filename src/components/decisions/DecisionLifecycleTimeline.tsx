import { useState } from 'react';
import { Decision, DecisionStatus, UserRole, LifecycleTransitionRecord } from '../../types';
import { DecisionLifecycleEngine, TransitionDefinition } from '../../services/decisionLifecycle';
import { storage } from '../../services/storage';
import {
  CheckCircle2,
  Clock,
  AlertCircle,
  RefreshCw,
  Archive,
  ArrowRight,
  Shield,
  History,
  FileCheck,
  ChevronDown,
  ChevronUp,
  Lock,
  Calendar,
  Layers,
  Sparkles,
  Link2
} from 'lucide-react';

interface DecisionLifecycleTimelineProps {
  decision: Decision;
  onInitiateTransition: (transition: TransitionDefinition) => void;
  onViewHistoricalVersion?: (version: number) => void;
  onNavigateToDecision?: (id: string) => void;
}

export function DecisionLifecycleTimeline({
  decision,
  onInitiateTransition,
  onViewHistoricalVersion,
  onNavigateToDecision
}: DecisionLifecycleTimelineProps) {
  const [showHistory, setShowHistory] = useState(true);
  const currentMember = storage.getCurrentMembership();
  const possibleTransitions = DecisionLifecycleEngine.getPossibleTransitions(decision.status);

  const stages = [
    { id: 'DRAFT', label: '1. Draft', desc: 'Authoring & Context', statusMatch: ['Draft'] },
    { id: 'REVIEW', label: '2. Review', desc: 'Governance Triage', statusMatch: ['Submitted for Review'] },
    { id: 'APPROVED', label: '3. Approved', desc: 'Formal Sign-off', statusMatch: ['Approved'] },
    { id: 'IMPLEMENTATION', label: '4. Implementation', desc: 'Department Rollout', statusMatch: ['Implementation'] },
    { id: 'VERIFICATION', label: '5. Verification', desc: 'Evidence Audit', statusMatch: ['Verification'] },
    { id: 'ACTIVE', label: '6. Active', desc: 'Institutional Force', statusMatch: ['Active'] },
    { id: 'UNDER_REVIEW', label: '7. Under Review', desc: 'Scheduled Check', statusMatch: ['Under Review'] },
    {
      id: 'DISPOSITION',
      label: '8. Disposition',
      desc: 'Renewed / Modified / Superseded / Expired',
      statusMatch: ['Renewed', 'Modified', 'Superseded', 'Expired', 'Archived']
    }
  ];

  const getStageIndex = (s: DecisionStatus) => {
    switch (s) {
      case 'Draft':
        return 0;
      case 'Submitted for Review':
        return 1;
      case 'Approved':
        return 2;
      case 'Implementation':
        return 3;
      case 'Verification':
        return 4;
      case 'Active':
        return 5;
      case 'Under Review':
        return 6;
      case 'Renewed':
      case 'Modified':
      case 'Superseded':
      case 'Expired':
      case 'Archived':
        return 7;
      default:
        return 0;
    }
  };

  const currentStageIndex = getStageIndex(decision.status);

  const getStatusBadgeColor = (s: DecisionStatus) => {
    switch (s) {
      case 'Active':
      case 'Renewed':
        return 'bg-emerald-950/80 border-emerald-800/60 text-emerald-300';
      case 'Approved':
      case 'Verification':
      case 'Modified':
        return 'bg-sky-950/80 border-sky-800/60 text-sky-300';
      case 'Submitted for Review':
        return 'bg-indigo-950/80 border-indigo-800/60 text-indigo-300';
      case 'Implementation':
      case 'Under Review':
        return 'bg-amber-950/80 border-amber-800/60 text-amber-300';
      case 'Superseded':
      case 'Expired':
        return 'bg-rose-950/80 border-rose-800/60 text-rose-300';
      case 'Draft':
      default:
        return 'bg-slate-800 border-slate-700 text-slate-300';
    }
  };

  const transitions = decision.lifecycleTransitions || [];

  return (
    <div className="bg-[#111726] border border-slate-800 rounded-2xl p-5 space-y-6 shadow-xs" id="decision-lifecycle-timeline">
      {/* Header & Stage Badge */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <Layers className="w-4 h-4 text-indigo-400" />
            <h4 className="text-xs font-bold text-slate-200 uppercase tracking-wider">
              Governance Lifecycle Progression
            </h4>
          </div>
          <p className="text-[11px] text-slate-400 mt-1">
            Enforces strict role permissions, audit trails, and version immutability across institutional state transitions.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-[11px] text-slate-400 font-medium">Current State:</span>
          <span className={`text-xs font-bold px-3 py-1 rounded-lg border font-mono ${getStatusBadgeColor(decision.status)}`}>
            {decision.status}
          </span>
          <span className="text-xs font-mono font-semibold px-2 py-1 rounded-md bg-slate-800 text-slate-300 border border-slate-700">
            v{decision.version || 1}.0
          </span>
        </div>
      </div>

      {/* Visual Stepper Bar */}
      <div className="overflow-x-auto pb-2">
        <div className="flex items-center min-w-[760px] px-2">
          {stages.map((stage, idx) => {
            const isCompleted = idx < currentStageIndex;
            const isCurrent = idx === currentStageIndex;

            return (
              <div key={stage.id} className="flex-1 flex items-center">
                <div className="relative flex flex-col items-center text-center flex-1">
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all ${
                      isCurrent
                        ? 'bg-indigo-600 text-white ring-4 ring-indigo-950 border border-indigo-400 shadow-md scale-110'
                        : isCompleted
                        ? 'bg-emerald-600 text-white shadow-xs'
                        : 'bg-slate-900 border border-slate-700 text-slate-500'
                    }`}
                  >
                    {isCompleted ? <CheckCircle2 className="w-4 h-4" /> : idx + 1}
                  </div>
                  <span
                    className={`text-[11px] font-semibold mt-2.5 whitespace-nowrap ${
                      isCurrent
                        ? 'text-indigo-400 font-bold'
                        : isCompleted
                        ? 'text-slate-200'
                        : 'text-slate-500'
                    }`}
                  >
                    {stage.label}
                  </span>
                  <span className="text-[9px] text-slate-500 mt-0.5 whitespace-nowrap max-w-[100px] truncate">
                    {stage.desc}
                  </span>
                </div>
                {idx < stages.length - 1 && (
                  <div
                    className={`h-0.5 flex-1 mx-1 transition-colors ${
                      idx < currentStageIndex ? 'bg-emerald-500/80' : 'bg-slate-800'
                    }`}
                  />
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Available Permitted Actions Bar */}
      <div className="bg-slate-900/90 rounded-xl p-4 border border-slate-800 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-200">
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            <span>Permitted Next Lifecycle Actions</span>
            <span className="text-[11px] text-slate-400 font-normal">
              (Acting as: <strong className="text-slate-200">{currentMember.userName}</strong> • {currentMember.role})
            </span>
          </div>
          {currentMember.role === 'Staff Viewer' && (
            <span className="flex items-center gap-1 text-[11px] text-amber-400 font-medium bg-amber-950/50 px-2 py-0.5 rounded-md border border-amber-800/60">
              <Lock className="w-3 h-3" />
              Staff Viewer: Read-only access
            </span>
          )}
        </div>

        {possibleTransitions.length === 0 ? (
          <p className="text-xs text-slate-400 italic">
            This decision is currently in a terminal or immutable historical state ({decision.status}). No forward transitions available.
          </p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 pt-1">
            {possibleTransitions.map((t) => {
              const check = DecisionLifecycleEngine.canExecuteTransition(
                decision.status,
                t.targetStatus,
                currentMember.role,
                currentMember.status === 'Suspended'
              );

              const isAllowed = check.allowed;

              const getBtnColor = () => {
                if (!isAllowed) return 'bg-slate-800/60 border-slate-700/60 text-slate-500 cursor-not-allowed';
                switch (t.buttonVariant) {
                  case 'success':
                    return 'bg-emerald-600 hover:bg-emerald-500 text-white border-emerald-500 shadow-xs';
                  case 'danger':
                    return 'bg-rose-600 hover:bg-rose-500 text-white border-rose-500 shadow-xs';
                  case 'warning':
                    return 'bg-amber-600 hover:bg-amber-500 text-white border-amber-500 shadow-xs';
                  case 'purple':
                    return 'bg-indigo-600 hover:bg-indigo-500 text-white border-indigo-500 shadow-xs';
                  default:
                    return 'bg-sky-600 hover:bg-sky-500 text-white border-sky-500 shadow-xs';
                }
              };

              return (
                <div
                  key={t.targetStatus}
                  className={`p-3 rounded-xl border transition-all flex flex-col justify-between ${
                    isAllowed ? 'bg-slate-950/60 border-slate-800 hover:border-slate-700' : 'bg-slate-950/30 border-slate-900 opacity-60'
                  }`}
                >
                  <div className="space-y-1 mb-2.5">
                    <div className="flex items-center justify-between gap-1.5">
                      <span className="text-xs font-bold text-slate-200">{t.label}</span>
                      {!isAllowed && (
                        <span className="text-[10px] text-amber-400 flex items-center gap-1 font-mono">
                          <Lock className="w-2.5 h-2.5" /> Locked
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-slate-400 leading-snug">{t.description}</p>
                    {!isAllowed && (
                      <p className="text-[10px] text-rose-400 mt-1 font-medium">
                        Requires: {t.allowedRoles.join(', ')}
                      </p>
                    )}
                  </div>

                  <button
                    disabled={!isAllowed}
                    onClick={() => onInitiateTransition(t)}
                    id={`transition-btn-${t.targetStatus.toLowerCase().replace(/\s+/g, '-')}`}
                    className={`w-full py-1.5 px-3 rounded-lg text-xs font-semibold border transition-all flex items-center justify-center gap-1.5 ${getBtnColor()}`}
                  >
                    <span>{isAllowed ? `Execute: ${t.label}` : 'Insufficient Permissions'}</span>
                    {isAllowed && <ArrowRight className="w-3.5 h-3.5" />}
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Collapsible Transition History Audit Log */}
      <div className="border border-slate-800 rounded-xl overflow-hidden bg-slate-900/50">
        <button
          onClick={() => setShowHistory(!showHistory)}
          className="w-full p-3.5 bg-slate-900/80 hover:bg-slate-900 flex items-center justify-between text-xs font-semibold text-slate-200 transition-colors"
        >
          <div className="flex items-center gap-2">
            <History className="w-4 h-4 text-indigo-400" />
            <span>State Transition History & Audit Log ({transitions.length} recorded)</span>
          </div>
          <div className="flex items-center gap-2 text-slate-400 text-[11px]">
            <span>{showHistory ? 'Collapse' : 'Expand'}</span>
            {showHistory ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </div>
        </button>

        {showHistory && (
          <div className="p-4 space-y-3 divide-y divide-slate-800/80">
            {transitions.length === 0 ? (
              <p className="text-xs text-slate-400 italic py-2">
                No formal transition log recorded yet. Initial status: {decision.status}.
              </p>
            ) : (
              transitions.map((item, idx) => (
                <div key={item.id || idx} className={`pt-3 first:pt-0 space-y-1.5 text-xs`}>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-[10px] text-slate-400 bg-slate-800 px-1.5 py-0.5 rounded">
                        #{idx + 1}
                      </span>
                      <span className="px-2 py-0.5 rounded-md bg-slate-800 text-slate-300 font-mono text-[11px]">
                        {item.previousStatus}
                      </span>
                      <ArrowRight className="w-3 h-3 text-slate-500" />
                      <span className={`px-2 py-0.5 rounded-md font-mono text-[11px] font-bold ${getStatusBadgeColor(item.newStatus)}`}>
                        {item.newStatus}
                      </span>
                    </div>
                    <div className="flex items-center gap-3 text-[11px] text-slate-400">
                      <span className="flex items-center gap-1">
                        <Shield className="w-3 h-3 text-indigo-400" />
                        <strong className="text-slate-200">{item.userName}</strong> ({item.userRole})
                      </span>
                      <span className="flex items-center gap-1 font-mono">
                        <Clock className="w-3 h-3 text-slate-500" />
                        {new Date(item.timestamp).toLocaleString()}
                      </span>
                    </div>
                  </div>

                  <p className="text-xs text-slate-300 bg-slate-950/60 p-2.5 rounded-lg border border-slate-800/80">
                    <strong className="text-slate-400 font-medium">Justification: </strong>
                    {item.reason || 'Standard workflow transition'}
                  </p>

                  {item.metadata?.supersededById && (
                    <div className="text-[11px] text-rose-300 bg-rose-950/40 p-2 rounded-lg border border-rose-800/50 flex items-center gap-1.5">
                      <Link2 className="w-3.5 h-3.5 shrink-0" />
                      <span>Superseded by successor record: </span>
                      <button
                        onClick={() => onNavigateToDecision?.(item.metadata?.supersededById || '')}
                        className="font-bold underline hover:text-white"
                      >
                        [{item.metadata.supersededById}]
                      </button>
                    </div>
                  )}

                  {item.metadata?.newReviewDate && (
                    <div className="text-[11px] text-emerald-300 bg-emerald-950/40 p-2 rounded-lg border border-emerald-800/50 flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 shrink-0" />
                      <span>Next forward review date established: <strong>{item.metadata.newReviewDate}</strong></span>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
}
