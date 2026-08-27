import React, { useState } from 'react';
import { ConflictRecord, Decision, ConflictResolutionAction } from '../../types';
import { Modal } from '../common/Modal';
import {
  AlertOctagon,
  XCircle,
  ArrowRightLeft,
  ShieldCheck,
  AlertTriangle,
  FileCheck2,
  HelpCircle
} from 'lucide-react';

interface ResolveConflictModalProps {
  isOpen: boolean;
  onClose: () => void;
  conflict: ConflictRecord;
  actionType: 'CONFIRM' | 'DISMISS' | 'SUPERSEDE';
  decisionA?: Decision;
  decisionB?: Decision;
  onConfirmResolution: (
    action: ConflictResolutionAction,
    notes: string,
    params?: { supersededDecisionId?: string }
  ) => void;
}

export function ResolveConflictModal({
  isOpen,
  onClose,
  conflict,
  actionType,
  decisionA,
  decisionB,
  onConfirmResolution
}: ResolveConflictModalProps) {
  const [notes, setNotes] = useState('');
  const [selectedSupersededId, setSelectedSupersededId] = useState<string>(conflict.decisionIdA);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!notes.trim()) return;

    if (actionType === 'CONFIRM') {
      onConfirmResolution('CONFIRM_CONFLICT', notes.trim());
    } else if (actionType === 'DISMISS') {
      onConfirmResolution('DISMISS_CONFLICT', notes.trim());
    } else if (actionType === 'SUPERSEDE') {
      onConfirmResolution('MARK_SUPERSEDED', notes.trim(), {
        supersededDecisionId: selectedSupersededId
      });
    }
  };

  const getTitle = () => {
    switch (actionType) {
      case 'CONFIRM':
        return `Confirm Policy Conflict (${conflict.id})`;
      case 'DISMISS':
        return `Dismiss Conflict Flag (${conflict.id})`;
      case 'SUPERSEDE':
        return `Mark Policy Decision as Superseded (${conflict.id})`;
    }
  };

  const getSubtitle = () => {
    switch (actionType) {
      case 'CONFIRM':
        return 'Formally acknowledge the policy tension and document required governance remediation.';
      case 'DISMISS':
        return 'Document why these decision records do not contradict each other in operational practice.';
      case 'SUPERSEDE':
        return 'Retire the outdated decision and establish the successor policy as authoritative.';
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={getTitle()}
      subtitle={getSubtitle()}
      maxWidth="lg"
      id="resolve-conflict-modal"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Context card */}
        <div className="p-3.5 bg-slate-900 rounded-xl border border-slate-800 space-y-2 text-xs">
          <div className="flex items-center justify-between text-slate-400">
            <span className="font-bold text-slate-300 uppercase tracking-wider text-[10px]">
              {conflict.conflictType}
            </span>
            <span className="font-mono text-slate-400 font-semibold">{conflict.id}</span>
          </div>
          <p className="text-slate-200 font-medium leading-relaxed">
            {conflict.description}
          </p>
        </div>

        {/* Supersede Selection Radio if SUPERSEDE action */}
        {actionType === 'SUPERSEDE' && (
          <div className="space-y-2 pt-1">
            <label className="block text-xs font-bold text-slate-200">
              Select Decision to Mark as Superseded: <span className="text-rose-400">*</span>
            </label>
            <div className="grid grid-cols-1 gap-2.5">
              {/* Option A */}
              <label
                className={`p-3 rounded-lg border flex items-start gap-3 cursor-pointer transition-all ${
                  selectedSupersededId === conflict.decisionIdA
                    ? 'border-purple-500 bg-purple-950/20 text-purple-200'
                    : 'border-slate-800 bg-slate-900/60 text-slate-300 hover:border-slate-700'
                }`}
              >
                <input
                  type="radio"
                  name="supersedeOption"
                  value={conflict.decisionIdA}
                  checked={selectedSupersededId === conflict.decisionIdA}
                  onChange={() => setSelectedSupersededId(conflict.decisionIdA)}
                  className="mt-0.5 text-purple-600 focus:ring-purple-500"
                />
                <div className="text-xs space-y-0.5">
                  <div className="font-bold text-slate-100 flex items-center gap-2">
                    <span>Mark Decision A as Superseded</span>
                    <span className="font-mono text-[10px] text-purple-400">({conflict.decisionIdA})</span>
                  </div>
                  <p className="text-[11px] text-slate-400">{conflict.decisionTitleA}</p>
                  <p className="text-[10px] text-purple-300 pt-0.5">
                    → Will be replaced by active Decision B ({conflict.decisionIdB})
                  </p>
                </div>
              </label>

              {/* Option B */}
              <label
                className={`p-3 rounded-lg border flex items-start gap-3 cursor-pointer transition-all ${
                  selectedSupersededId === conflict.decisionIdB
                    ? 'border-purple-500 bg-purple-950/20 text-purple-200'
                    : 'border-slate-800 bg-slate-900/60 text-slate-300 hover:border-slate-700'
                }`}
              >
                <input
                  type="radio"
                  name="supersedeOption"
                  value={conflict.decisionIdB}
                  checked={selectedSupersededId === conflict.decisionIdB}
                  onChange={() => setSelectedSupersededId(conflict.decisionIdB)}
                  className="mt-0.5 text-purple-600 focus:ring-purple-500"
                />
                <div className="text-xs space-y-0.5">
                  <div className="font-bold text-slate-100 flex items-center gap-2">
                    <span>Mark Decision B as Superseded</span>
                    <span className="font-mono text-[10px] text-purple-400">({conflict.decisionIdB})</span>
                  </div>
                  <p className="text-[11px] text-slate-400">{conflict.decisionTitleB}</p>
                  <p className="text-[10px] text-purple-300 pt-0.5">
                    → Will be replaced by active Decision A ({conflict.decisionIdA})
                  </p>
                </div>
              </label>
            </div>
            <p className="text-[11px] text-amber-300/90 italic pt-1">
              Note: The superseded policy will have its status updated to "Superseded", with version transition records saved and cross-references linked.
            </p>
          </div>
        )}

        {/* Governance Notes Field */}
        <div>
          <label className="block text-xs font-semibold text-slate-200 mb-1">
            {actionType === 'CONFIRM' && 'Governance Confirmation & Action Notes'}
            {actionType === 'DISMISS' && 'Dismissal Rationale & Non-Conflict Explanation'}
            {actionType === 'SUPERSEDE' && 'Supersession Governance Rationale & Authority Note'}
            <span className="text-rose-400 ml-0.5">*</span>
          </label>
          <textarea
            required
            rows={4}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder={
              actionType === 'CONFIRM'
                ? 'e.g., Confirmed with Senior Leadership: Staff meeting timings clash between 8:00 AM protocol and 8:30 AM directive. Convening leadership review.'
                : actionType === 'DISMISS'
                ? 'e.g., Both decisions apply to distinct departments without operational overlap. Clause 4.2 of the Staff Code allows departmental discretion.'
                : 'e.g., Confirmed that the 2026 Procurement Policy formally supersedes all ad-hoc discretionary spending directives. Archived previous policy.'
            }
            className="w-full px-3 py-2 text-xs bg-slate-900 border border-slate-700 text-slate-200 placeholder-slate-500 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>

        {/* Audit Notice */}
        <div className="p-3 bg-slate-900/70 border border-slate-800 rounded-lg text-[11px] text-slate-400 flex items-start gap-2">
          <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
          <span>
            Every resolution is permanently recorded in the institutional audit log with your user identity, timestamp, and rationale.
          </span>
        </div>

        {/* Modal Actions */}
        <div className="pt-3 border-t border-slate-800 flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="px-3.5 py-1.5 text-xs text-slate-400 hover:text-slate-200 hover:bg-slate-800 rounded-lg transition-colors"
          >
            Cancel
          </button>

          {actionType === 'CONFIRM' && (
            <button
              type="submit"
              disabled={!notes.trim()}
              className="px-4 py-1.5 bg-rose-600 hover:bg-rose-500 disabled:opacity-50 text-white text-xs font-semibold rounded-lg shadow-xs transition-colors flex items-center gap-1.5"
            >
              <AlertOctagon className="w-3.5 h-3.5" />
              <span>Confirm Conflict</span>
            </button>
          )}

          {actionType === 'DISMISS' && (
            <button
              type="submit"
              disabled={!notes.trim()}
              className="px-4 py-1.5 bg-slate-700 hover:bg-slate-600 disabled:opacity-50 text-white text-xs font-semibold rounded-lg shadow-xs transition-colors flex items-center gap-1.5"
            >
              <XCircle className="w-3.5 h-3.5" />
              <span>Dismiss Flag</span>
            </button>
          )}

          {actionType === 'SUPERSEDE' && (
            <button
              type="submit"
              disabled={!notes.trim()}
              className="px-4 py-1.5 bg-purple-600 hover:bg-purple-500 disabled:opacity-50 text-white text-xs font-semibold rounded-lg shadow-xs transition-colors flex items-center gap-1.5"
            >
              <ArrowRightLeft className="w-3.5 h-3.5" />
              <span>Execute Supersession</span>
            </button>
          )}
        </div>
      </form>
    </Modal>
  );
}
