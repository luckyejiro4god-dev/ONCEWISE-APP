import React from 'react';
import { ConflictRecord, Decision } from '../../types';
import { Badge } from '../common/Badge';
import {
  AlertOctagon,
  AlertTriangle,
  ExternalLink,
  ShieldAlert,
  CheckCircle2,
  XCircle,
  FileCheck2,
  Scale,
  ArrowRightLeft,
  Calendar,
  UserCheck,
  Building2,
  FileText
} from 'lucide-react';

interface ConflictCardProps {
  conflict: ConflictRecord;
  decisionA?: Decision;
  decisionB?: Decision;
  isHighlighted?: boolean;
  canManage: boolean;
  onSelectDecision: (id: string) => void;
  onConfirmConflict: (conflict: ConflictRecord) => void;
  onDismissConflict: (conflict: ConflictRecord) => void;
  onSupersedeConflict: (conflict: ConflictRecord) => void;
  onClarifyConflict: (conflict: ConflictRecord) => void;
}

export const ConflictCard: React.FC<ConflictCardProps> = ({
  conflict,
  decisionA,
  decisionB,
  isHighlighted,
  canManage,
  onSelectDecision,
  onConfirmConflict,
  onDismissConflict,
  onSupersedeConflict,
  onClarifyConflict
}) => {
  const getSeverityBadge = (severity: ConflictRecord['severity']) => {
    switch (severity) {
      case 'High':
        return <Badge variant="danger">High Severity</Badge>;
      case 'Medium':
        return <Badge variant="warning">Medium Severity</Badge>;
      case 'Low':
        return <Badge variant="info">Low Severity</Badge>;
      default:
        return <Badge variant="neutral">{severity}</Badge>;
    }
  };

  const getStatusBadge = (status: ConflictRecord['status']) => {
    switch (status) {
      case 'Active':
        return (
          <span className="bg-amber-950/80 border border-amber-700/60 text-amber-300 px-2.5 py-0.5 rounded text-[11px] font-bold flex items-center gap-1">
            <AlertTriangle className="w-3 h-3 text-amber-400" />
            Active Flag
          </span>
        );
      case 'Confirmed':
        return (
          <span className="bg-rose-950/80 border border-rose-700/60 text-rose-300 px-2.5 py-0.5 rounded text-[11px] font-bold flex items-center gap-1">
            <AlertOctagon className="w-3 h-3 text-rose-400" />
            Confirmed Conflict
          </span>
        );
      case 'Reviewed':
        return (
          <span className="bg-blue-950/80 border border-blue-700/60 text-blue-300 px-2.5 py-0.5 rounded text-[11px] font-bold flex items-center gap-1">
            <CheckCircle2 className="w-3 h-3 text-blue-400" />
            Reviewed
          </span>
        );
      case 'Superseded':
        return (
          <span className="bg-purple-950/80 border border-purple-700/60 text-purple-300 px-2.5 py-0.5 rounded text-[11px] font-bold flex items-center gap-1">
            <ArrowRightLeft className="w-3 h-3 text-purple-400" />
            Superseded & Resolved
          </span>
        );
      case 'Clarified':
        return (
          <span className="bg-emerald-950/80 border border-emerald-700/60 text-emerald-300 px-2.5 py-0.5 rounded text-[11px] font-bold flex items-center gap-1">
            <CheckCircle2 className="w-3 h-3 text-emerald-400" />
            Clarified by Reconciling Decision
          </span>
        );
      case 'Dismissed':
        return (
          <span className="bg-slate-800 border border-slate-700 text-slate-400 px-2.5 py-0.5 rounded text-[11px] font-semibold flex items-center gap-1">
            <XCircle className="w-3 h-3 text-slate-400" />
            Dismissed (Non-Conflict)
          </span>
        );
      default:
        return <Badge variant="neutral">{status}</Badge>;
    }
  };

  const getDecisionStatusBadge = (status?: string) => {
    switch (status) {
      case 'Active':
        return <span className="px-2 py-0.5 bg-emerald-950 text-emerald-300 border border-emerald-700 rounded text-[10px] font-bold">Active</span>;
      case 'Under Review':
        return <span className="px-2 py-0.5 bg-amber-950 text-amber-300 border border-amber-700 rounded text-[10px] font-bold">Under Review</span>;
      case 'Superseded':
        return <span className="px-2 py-0.5 bg-purple-950 text-purple-300 border border-purple-700 rounded text-[10px] font-bold">Superseded</span>;
      case 'Approved':
        return <span className="px-2 py-0.5 bg-blue-950 text-blue-300 border border-blue-700 rounded text-[10px] font-bold">Approved</span>;
      case 'Implementation':
        return <span className="px-2 py-0.5 bg-cyan-950 text-cyan-300 border border-cyan-700 rounded text-[10px] font-bold">Implementation</span>;
      case 'Verification':
        return <span className="px-2 py-0.5 bg-indigo-950 text-indigo-300 border border-indigo-700 rounded text-[10px] font-bold">Verification</span>;
      default:
        return <span className="px-2 py-0.5 bg-slate-800 text-slate-300 border border-slate-700 rounded text-[10px] font-medium">{status || 'Authorized'}</span>;
    }
  };

  const isResolved = conflict.status === 'Dismissed' || conflict.status === 'Superseded' || conflict.status === 'Clarified';

  return (
    <div
      id={`conflict-card-${conflict.id}`}
      className={`bg-[#111726] rounded-xl border p-5 sm:p-6 shadow-xs space-y-5 transition-all ${
        isHighlighted
          ? 'border-rose-500 ring-2 ring-rose-900/60 bg-rose-950/10'
          : isResolved
          ? 'border-slate-800/80 opacity-90'
          : 'border-slate-800 hover:border-slate-700'
      }`}
    >
      {/* Top Banner: Mandatory POSSIBLE CONFLICT & Human Review Required */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-4">
        <div className="flex flex-wrap items-center gap-2">
          {/* Mandatory Display Requirements */}
          <span className="px-2.5 py-1 rounded-md text-xs font-black tracking-wide uppercase bg-rose-600 text-white shadow-xs flex items-center gap-1.5">
            <ShieldAlert className="w-3.5 h-3.5" />
            POSSIBLE CONFLICT
          </span>
          <span className="px-2.5 py-1 rounded-md text-xs font-bold tracking-wide uppercase bg-amber-500 text-slate-950 shadow-xs flex items-center gap-1.5">
            <AlertTriangle className="w-3.5 h-3.5" />
            Human Review Required
          </span>

          <span className="text-xs font-bold text-indigo-300 bg-indigo-950/70 border border-indigo-800/50 px-2.5 py-1 rounded-md">
            {conflict.conflictType}
          </span>
          {getSeverityBadge(conflict.severity)}
          {getStatusBadge(conflict.status)}
        </div>

        <div className="flex items-center gap-3 text-xs text-slate-400">
          <span className="font-mono font-bold text-slate-300">{conflict.id}</span>
          <span>•</span>
          <span>Detected: {new Date(conflict.detectedAt).toLocaleDateString()}</span>
        </div>
      </div>

      {/* Rationale / Context Statement */}
      <div className="bg-rose-950/20 border border-rose-900/40 p-4 rounded-lg text-xs sm:text-sm text-rose-200 leading-relaxed font-medium">
        {conflict.description}
      </div>

      {/* Side-by-Side Comparison Grid: Decision A vs Decision B */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Panel A */}
        <div className="p-4 rounded-xl bg-slate-900/90 border border-slate-800 space-y-3 flex flex-col justify-between">
          <div className="space-y-3">
            {/* Header info */}
            <div className="flex items-center justify-between border-b border-slate-800 pb-2">
              <span className="text-[11px] font-black uppercase tracking-wider text-indigo-400">
                DECISION A
              </span>
              <div className="flex items-center gap-2">
                <span className="font-mono text-xs font-bold text-slate-300">{conflict.decisionIdA}</span>
                {getDecisionStatusBadge(conflict.statusA || decisionA?.status)}
              </div>
            </div>

            {/* Title */}
            <div>
              <h4 className="text-sm font-bold text-slate-100 leading-snug">
                {conflict.decisionTitleA || decisionA?.title}
              </h4>
              <div className="flex flex-wrap items-center gap-2 mt-1 text-[11px] text-slate-400">
                <span className="flex items-center gap-1">
                  <Building2 className="w-3 h-3 text-slate-500" />
                  {decisionA?.department || 'Administration'}
                </span>
                <span>•</span>
                <span>{decisionA?.category || 'Governance Policy'}</span>
              </div>
            </div>

            {/* Dates & Authorities */}
            <div className="grid grid-cols-2 gap-2 bg-slate-950/60 p-2.5 rounded-lg border border-slate-800/80 text-[11px]">
              <div>
                <span className="text-slate-400 block text-[10px] uppercase font-bold flex items-center gap-1">
                  <Calendar className="w-2.5 h-2.5 text-slate-500" /> Effective Date
                </span>
                <span className="text-slate-200 font-semibold">
                  {conflict.effectiveDateA || decisionA?.effectiveDate || 'Formal Adoption'}
                </span>
              </div>
              <div>
                <span className="text-slate-400 block text-[10px] uppercase font-bold flex items-center gap-1">
                  <UserCheck className="w-2.5 h-2.5 text-slate-500" /> Authority
                </span>
                <span className="text-slate-200 font-semibold truncate block" title={conflict.authorityA || decisionA?.approvingAuthority}>
                  {conflict.authorityA || decisionA?.approvingAuthority || 'Governing Body'}
                </span>
              </div>
            </div>

            {/* Conflicting Statement Highlight */}
            <div className="bg-amber-950/30 border border-amber-800/50 p-3 rounded-lg space-y-1">
              <span className="text-[10px] font-bold uppercase tracking-wider text-amber-400 block">
                CONFLICTING STATEMENT / RULE STIPULATION
              </span>
              <p className="text-xs font-semibold text-amber-200 italic">
                "{conflict.statementA || decisionA?.summary || 'No excerpt recorded.'}"
              </p>
            </div>

            {/* Summary Excerpt */}
            {decisionA && (
              <p className="text-xs text-slate-400 leading-relaxed line-clamp-2">
                <strong className="text-slate-300">Policy Summary:</strong> {decisionA.summary}
              </p>
            )}
          </div>

          {/* Action button */}
          <div className="pt-2 border-t border-slate-800/80">
            <button
              onClick={() => onSelectDecision(conflict.decisionIdA)}
              className="text-xs text-indigo-400 hover:text-indigo-300 font-semibold flex items-center gap-1 transition-colors"
            >
              <span>Inspect Full Decision Record A</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Panel B */}
        <div className="p-4 rounded-xl bg-slate-900/90 border border-slate-800 space-y-3 flex flex-col justify-between">
          <div className="space-y-3">
            {/* Header info */}
            <div className="flex items-center justify-between border-b border-slate-800 pb-2">
              <span className="text-[11px] font-black uppercase tracking-wider text-indigo-400">
                DECISION B
              </span>
              <div className="flex items-center gap-2">
                <span className="font-mono text-xs font-bold text-slate-300">{conflict.decisionIdB}</span>
                {getDecisionStatusBadge(conflict.statusB || decisionB?.status)}
              </div>
            </div>

            {/* Title */}
            <div>
              <h4 className="text-sm font-bold text-slate-100 leading-snug">
                {conflict.decisionTitleB || decisionB?.title}
              </h4>
              <div className="flex flex-wrap items-center gap-2 mt-1 text-[11px] text-slate-400">
                <span className="flex items-center gap-1">
                  <Building2 className="w-3 h-3 text-slate-500" />
                  {decisionB?.department || 'Academic'}
                </span>
                <span>•</span>
                <span>{decisionB?.category || 'Governance Policy'}</span>
              </div>
            </div>

            {/* Dates & Authorities */}
            <div className="grid grid-cols-2 gap-2 bg-slate-950/60 p-2.5 rounded-lg border border-slate-800/80 text-[11px]">
              <div>
                <span className="text-slate-400 block text-[10px] uppercase font-bold flex items-center gap-1">
                  <Calendar className="w-2.5 h-2.5 text-slate-500" /> Effective Date
                </span>
                <span className="text-slate-200 font-semibold">
                  {conflict.effectiveDateB || decisionB?.effectiveDate || 'Formal Adoption'}
                </span>
              </div>
              <div>
                <span className="text-slate-400 block text-[10px] uppercase font-bold flex items-center gap-1">
                  <UserCheck className="w-2.5 h-2.5 text-slate-500" /> Authority
                </span>
                <span className="text-slate-200 font-semibold truncate block" title={conflict.authorityB || decisionB?.approvingAuthority}>
                  {conflict.authorityB || decisionB?.approvingAuthority || 'Governing Body'}
                </span>
              </div>
            </div>

            {/* Conflicting Statement Highlight */}
            <div className="bg-amber-950/30 border border-amber-800/50 p-3 rounded-lg space-y-1">
              <span className="text-[10px] font-bold uppercase tracking-wider text-amber-400 block">
                CONFLICTING STATEMENT / RULE STIPULATION
              </span>
              <p className="text-xs font-semibold text-amber-200 italic">
                "{conflict.statementB || decisionB?.summary || 'No excerpt recorded.'}"
              </p>
            </div>

            {/* Summary Excerpt */}
            {decisionB && (
              <p className="text-xs text-slate-400 leading-relaxed line-clamp-2">
                <strong className="text-slate-300">Policy Summary:</strong> {decisionB.summary}
              </p>
            )}
          </div>

          {/* Action button */}
          <div className="pt-2 border-t border-slate-800/80">
            <button
              onClick={() => onSelectDecision(conflict.decisionIdB)}
              className="text-xs text-indigo-400 hover:text-indigo-300 font-semibold flex items-center gap-1 transition-colors"
            >
              <span>Inspect Full Decision Record B</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Resolution Audit Trail Banner (if reviewed/resolved) */}
      {conflict.resolutionNotes && (
        <div className="p-3.5 bg-slate-900 border border-slate-700/80 rounded-xl space-y-1 text-xs">
          <div className="flex items-center justify-between text-slate-400 text-[11px]">
            <span className="font-bold text-slate-200 flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
              Governance Resolution Audit Trail
            </span>
            <span>
              Reviewed by <strong>{conflict.reviewedBy}</strong> ({conflict.reviewedByRole || 'Authorized Reviewer'})
              {conflict.resolvedAt && ` on ${new Date(conflict.resolvedAt).toLocaleDateString()}`}
            </span>
          </div>
          <p className="text-slate-300 pl-5 leading-relaxed font-medium">
            {conflict.resolutionNotes}
          </p>
          {conflict.supersededDecisionId && (
            <div className="pl-5 pt-1 text-[11px] text-purple-300">
              • Marked <strong>{conflict.supersededDecisionId}</strong> as Superseded in the institutional register.
            </div>
          )}
          {conflict.clarifyingDecisionId && (
            <div className="pl-5 pt-1 text-[11px] text-emerald-300">
              • Clarified via reconciling decision <strong>{conflict.clarifyingDecisionId}</strong>.
            </div>
          )}
        </div>
      )}

      {/* Reviewer Action Bar */}
      {canManage ? (
        <div className="pt-3 border-t border-slate-800 flex flex-wrap items-center justify-between gap-2">
          <span className="text-[11px] text-slate-400">
            Authorized Governance Reviewer Actions:
          </span>

          <div className="flex flex-wrap items-center gap-2">
            {/* Dismiss Button */}
            <button
              id={`dismiss-conflict-${conflict.id}`}
              onClick={() => onDismissConflict(conflict)}
              className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white border border-slate-700 rounded-lg text-xs font-semibold transition-colors flex items-center gap-1.5"
            >
              <XCircle className="w-3.5 h-3.5 text-slate-400" />
              <span>Dismiss Conflict</span>
            </button>

            {/* Confirm Conflict Button */}
            <button
              id={`confirm-conflict-${conflict.id}`}
              onClick={() => onConfirmConflict(conflict)}
              className="px-3 py-1.5 bg-rose-950/80 hover:bg-rose-900 border border-rose-800 text-rose-200 rounded-lg text-xs font-semibold transition-colors flex items-center gap-1.5"
            >
              <AlertOctagon className="w-3.5 h-3.5 text-rose-400" />
              <span>Confirm Conflict</span>
            </button>

            {/* Mark one decision as Superseded */}
            <button
              id={`supersede-conflict-${conflict.id}`}
              onClick={() => onSupersedeConflict(conflict)}
              className="px-3 py-1.5 bg-purple-950/80 hover:bg-purple-900 border border-purple-800 text-purple-200 rounded-lg text-xs font-semibold transition-colors flex items-center gap-1.5"
            >
              <ArrowRightLeft className="w-3.5 h-3.5 text-purple-400" />
              <span>Mark One as Superseded</span>
            </button>

            {/* Create Clarifying Decision */}
            <button
              id={`clarify-conflict-${conflict.id}`}
              onClick={() => onClarifyConflict(conflict)}
              className="px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-xs font-semibold shadow-xs transition-colors flex items-center gap-1.5"
            >
              <FileCheck2 className="w-3.5 h-3.5" />
              <span>Create Clarifying Decision</span>
            </button>
          </div>
        </div>
      ) : (
        <div className="pt-2 text-[11px] text-slate-400 flex items-center gap-1.5 italic">
          <Scale className="w-3.5 h-3.5 text-slate-400" />
          <span>Staff Viewer mode: Authorized reviewers (Reviewers, Decision Managers, Administrators) can execute formal conflict determinations.</span>
        </div>
      )}
    </div>
  );
}
