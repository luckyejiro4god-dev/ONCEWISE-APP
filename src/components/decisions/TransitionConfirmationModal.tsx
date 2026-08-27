import { useState, FormEvent } from 'react';
import { Decision, DecisionStatus, UserRole } from '../../types';
import { TransitionDefinition } from '../../services/decisionLifecycle';
import { storage } from '../../services/storage';
import {
  AlertTriangle,
  CheckCircle2,
  Shield,
  Calendar,
  Link2,
  X,
  FileText,
  Clock,
  ArrowRight
} from 'lucide-react';

interface TransitionConfirmationModalProps {
  decision: Decision;
  transition: TransitionDefinition;
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (payload: {
    reason: string;
    newReviewDate?: string;
    supersededById?: string;
  }) => void;
}

export function TransitionConfirmationModal({
  decision,
  transition,
  isOpen,
  onClose,
  onConfirm
}: TransitionConfirmationModalProps) {
  const [reason, setReason] = useState('');
  const [newReviewDate, setNewReviewDate] = useState(
    new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
  );
  const [supersededById, setSupersededById] = useState('');
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const currentMember = storage.getCurrentMembership();
  const allDecisions = storage.getDecisions().filter((d) => d.id !== decision.id);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (transition.requiresReason && !reason.trim()) {
      setError('Please provide a mandatory justification / reason for this governance transition.');
      return;
    }
    if (transition.requiresSupersedingDecision && !supersededById) {
      setError('Please select the successor decision that supersedes this record.');
      return;
    }

    onConfirm({
      reason: reason.trim(),
      newReviewDate: transition.requiresReviewDate ? newReviewDate : undefined,
      supersededById: transition.requiresSupersedingDecision ? supersededById : undefined
    });
  };

  const getVariantStyles = () => {
    switch (transition.buttonVariant) {
      case 'success':
        return {
          icon: <CheckCircle2 className="w-5 h-5 text-emerald-400" />,
          badge: 'bg-emerald-950/80 border-emerald-800/60 text-emerald-300',
          btn: 'bg-emerald-600 hover:bg-emerald-500 text-white'
        };
      case 'danger':
        return {
          icon: <AlertTriangle className="w-5 h-5 text-rose-400" />,
          badge: 'bg-rose-950/80 border-rose-800/60 text-rose-300',
          btn: 'bg-rose-600 hover:bg-rose-500 text-white'
        };
      case 'warning':
        return {
          icon: <AlertTriangle className="w-5 h-5 text-amber-400" />,
          badge: 'bg-amber-950/80 border-amber-800/60 text-amber-300',
          btn: 'bg-amber-600 hover:bg-amber-500 text-white'
        };
      case 'purple':
        return {
          icon: <Shield className="w-5 h-5 text-indigo-400" />,
          badge: 'bg-indigo-950/80 border-indigo-800/60 text-indigo-300',
          btn: 'bg-indigo-600 hover:bg-indigo-500 text-white'
        };
      default:
        return {
          icon: <CheckCircle2 className="w-5 h-5 text-sky-400" />,
          badge: 'bg-sky-950/80 border-sky-800/60 text-sky-300',
          btn: 'bg-sky-600 hover:bg-sky-500 text-white'
        };
    }
  };

  const variantStyles = getVariantStyles();

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-xs" id="transition-confirmation-modal">
      <div className="bg-[#111726] border border-slate-800 rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-150">
        {/* Header */}
        <div className="p-5 border-b border-slate-800 flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-slate-900 border border-slate-800">
              {variantStyles.icon}
            </div>
            <div>
              <span className={`inline-block text-[10px] font-bold px-2 py-0.5 rounded-md border uppercase tracking-wider mb-1 ${variantStyles.badge}`}>
                Governance Transition
              </span>
              <h3 className="text-base font-semibold text-slate-100">{transition.confirmationTitle}</h3>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-slate-200 hover:bg-slate-800/60 transition-colors"
            aria-label="Close dialog"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          {/* Target Summary */}
          <div className="bg-slate-900/80 p-3.5 rounded-xl border border-slate-800/80 space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-400 font-medium">Target Decision:</span>
              <span className="font-semibold text-slate-200 truncate max-w-[240px]">{decision.title}</span>
            </div>
            <div className="flex items-center gap-2 text-xs pt-1 border-t border-slate-800/60">
              <span className="px-2 py-0.5 rounded-md bg-slate-800 text-slate-300 font-mono text-[11px]">
                {decision.status}
              </span>
              <ArrowRight className="w-3.5 h-3.5 text-slate-500" />
              <span className={`px-2 py-0.5 rounded-md font-mono text-[11px] font-bold ${variantStyles.badge}`}>
                {transition.targetStatus}
              </span>
            </div>
          </div>

          <p className="text-xs text-slate-300 leading-relaxed">{transition.confirmationMessage}</p>

          {/* Error Message */}
          {error && (
            <div className="p-3 bg-rose-950/50 border border-rose-800/80 rounded-xl text-rose-300 text-xs flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Reason / Justification Input */}
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-slate-200">
              Justification & Governance Notes {transition.requiresReason && <span className="text-rose-400">*</span>}
            </label>
            <textarea
              value={reason}
              onChange={(e) => {
                setReason(e.target.value);
                if (error) setError('');
              }}
              rows={3}
              placeholder="e.g. Approved during quarterly Board meeting under Minute Ref #2026-44..."
              className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3.5 py-2.5 text-xs text-slate-100 placeholder-slate-500 focus:outline-hidden focus:ring-2 focus:ring-indigo-500 resize-none"
            />
            <p className="text-[11px] text-slate-500">
              This reason will be immutably recorded in the institutional audit log and lifecycle transition ledger.
            </p>
          </div>

          {/* Date Picker if review date is required */}
          {transition.requiresReviewDate && (
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-200 flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-indigo-400" />
                <span>Next Scheduled Review Date</span>
              </label>
              <input
                type="date"
                value={newReviewDate}
                onChange={(e) => setNewReviewDate(e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3.5 py-2 text-xs text-slate-100 focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          )}

          {/* Superseding Decision Picker */}
          {transition.requiresSupersedingDecision && (
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-200 flex items-center gap-1.5">
                <Link2 className="w-3.5 h-3.5 text-rose-400" />
                <span>Successor Decision Record *</span>
              </label>
              <select
                value={supersededById}
                onChange={(e) => {
                  setSupersededById(e.target.value);
                  if (error) setError('');
                }}
                className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3.5 py-2 text-xs text-slate-100 focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
              >
                <option value="">-- Select Successor Decision --</option>
                {allDecisions.map((d) => (
                  <option key={d.id} value={d.id}>
                    [{d.id}] {d.title} ({d.status})
                  </option>
                ))}
              </select>
              <p className="text-[11px] text-slate-500">
                The selected decision will be bidirectionally linked in institutional memory forever.
              </p>
            </div>
          )}

          {/* Acting User Clearance Stamp */}
          <div className="pt-2 border-t border-slate-800 flex items-center justify-between text-[11px] text-slate-400">
            <span className="flex items-center gap-1.5">
              <Shield className="w-3.5 h-3.5 text-indigo-400" />
              <span>Acting Authority:</span>
            </span>
            <span className="font-semibold text-slate-200">
              {currentMember.userName} ({currentMember.role})
            </span>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-xs font-semibold transition-colors border border-slate-700"
            >
              Cancel
            </button>
            <button
              type="submit"
              id="confirm-transition-submit-btn"
              className={`px-4 py-2 rounded-xl text-xs font-semibold shadow-md transition-colors ${variantStyles.btn}`}
            >
              {transition.label}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
