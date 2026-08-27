import React, { useState } from 'react';
import { ConflictRecord, Decision } from '../../types';
import { Modal } from '../common/Modal';
import { storage } from '../../services/storage';
import { FileCheck2, Scale, Building2, UserCheck, Calendar, ShieldCheck } from 'lucide-react';

interface ClarifyingDecisionModalProps {
  isOpen: boolean;
  onClose: () => void;
  conflict: ConflictRecord;
  decisionA?: Decision;
  decisionB?: Decision;
  onSuccess: (newDecision: Decision) => void;
}

export function ClarifyingDecisionModal({
  isOpen,
  onClose,
  conflict,
  decisionA,
  decisionB,
  onSuccess
}: ClarifyingDecisionModalProps) {
  const currentMember = storage.getCurrentMembership();
  const today = new Date().toISOString().split('T')[0];

  const [title, setTitle] = useState(
    `Clarifying Directive: Reconciling ${conflict.decisionTitleA} and ${conflict.decisionTitleB}`
  );
  const [summary, setSummary] = useState(
    `Harmonizes policy provisions between ${conflict.decisionIdA} and ${conflict.decisionIdB} regarding ${conflict.conflictType.toLowerCase()}.`
  );
  const [detailedContext, setDetailedContext] = useState(
    `Adopted to resolve governance tension between Decision ${conflict.decisionIdA} ("${conflict.decisionTitleA}") and Decision ${conflict.decisionIdB} ("${conflict.decisionTitleB}").\n\nStipulation A: "${conflict.statementA || decisionA?.summary || ''}"\nStipulation B: "${conflict.statementB || decisionB?.summary || ''}"\n\nThis clarifying decision establishes unified operational protocol across affected departments.`
  );
  const [reasonForDecision, setReasonForDecision] = useState(
    `To eliminate operational ambiguity and ensure institutional coherence between ${decisionA?.department || 'Administration'} and ${decisionB?.department || 'Academic'} departments.`
  );
  const [department, setDepartment] = useState(decisionA?.department || 'Administration');
  const [category, setCategory] = useState(decisionA?.category || 'Governance & Policy');
  const [approvingAuthority, setApprovingAuthority] = useState('Joint Executive Governance Council');
  const [decisionOwner, setDecisionOwner] = useState(currentMember.userName);
  const [effectiveDate, setEffectiveDate] = useState(today);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    // 1. Create the new clarifying decision record
    const newDecision = storage.saveDecision({
      title: title.trim(),
      summary: summary.trim(),
      detailedContext: detailedContext.trim(),
      reasonForDecision: reasonForDecision.trim(),
      category: category.trim(),
      department: department.trim(),
      decisionOwner: decisionOwner.trim(),
      approvingAuthority: approvingAuthority.trim(),
      decisionDate: today,
      effectiveDate: effectiveDate,
      reviewDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      affectedDepartments: [decisionA?.department || 'Academic', decisionB?.department || 'Administration'],
      affectedRoles: ['All Academic Staff', 'Administrative Officers', 'Department Heads'],
      affectedGroups: ['Teaching Faculty', 'Administration Team'],
      confidentialityLevel: 'Normal',
      status: 'Active',
      supersedes: `${conflict.decisionIdA}, ${conflict.decisionIdB}`
    });

    // 2. Resolve the conflict record
    storage.resolveConflict(
      conflict.id,
      'CREATE_CLARIFYING_DECISION',
      `Adopted reconciling decision ${newDecision.id} ("${newDecision.title}").`,
      {
        clarifyingDecisionId: newDecision.id
      }
    );

    onSuccess(newDecision);
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Create Clarifying Decision"
      subtitle={`Draft and register an authoritative decision to reconcile conflict ${conflict.id}`}
      maxWidth="xl"
      id="clarifying-decision-modal"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Context badge */}
        <div className="p-3 bg-indigo-950/40 border border-indigo-800/50 rounded-xl flex items-start gap-2.5 text-xs text-indigo-200">
          <Scale className="w-4 h-4 text-indigo-400 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <span className="font-bold text-indigo-300">
              Reconciling Tension: {conflict.conflictType}
            </span>
            <p className="text-indigo-200/80 leading-relaxed">
              This newly created decision will be registered as an active authoritative policy, and linked directly to Conflict <strong className="text-white">{conflict.id}</strong> in the institutional audit ledger.
            </p>
          </div>
        </div>

        {/* Title */}
        <div>
          <label className="block text-xs font-semibold text-slate-200 mb-1">
            Clarifying Decision Title <span className="text-rose-400">*</span>
          </label>
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full px-3 py-2 text-xs bg-slate-900 border border-slate-700 text-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>

        {/* Summary */}
        <div>
          <label className="block text-xs font-semibold text-slate-200 mb-1">
            Reconciling Statement / Summary <span className="text-rose-400">*</span>
          </label>
          <textarea
            required
            rows={2}
            value={summary}
            onChange={(e) => setSummary(e.target.value)}
            className="w-full px-3 py-2 text-xs bg-slate-900 border border-slate-700 text-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>

        {/* Detailed Context */}
        <div>
          <label className="block text-xs font-semibold text-slate-200 mb-1">
            Harmonization Context & Precedent Cross-References <span className="text-rose-400">*</span>
          </label>
          <textarea
            required
            rows={4}
            value={detailedContext}
            onChange={(e) => setDetailedContext(e.target.value)}
            className="w-full px-3 py-2 text-xs bg-slate-900 border border-slate-700 text-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>

        {/* Reason for Decision */}
        <div>
          <label className="block text-xs font-semibold text-slate-200 mb-1">
            Reason for Clarifying Decision <span className="text-rose-400">*</span>
          </label>
          <input
            type="text"
            required
            value={reasonForDecision}
            onChange={(e) => setReasonForDecision(e.target.value)}
            className="w-full px-3 py-2 text-xs bg-slate-900 border border-slate-700 text-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>

        {/* Grid attributes */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          <div>
            <label className="block font-semibold text-slate-200 mb-1">
              Approving Authority <span className="text-rose-400">*</span>
            </label>
            <input
              type="text"
              required
              value={approvingAuthority}
              onChange={(e) => setApprovingAuthority(e.target.value)}
              className="w-full px-3 py-2 bg-slate-900 border border-slate-700 text-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div>
            <label className="block font-semibold text-slate-200 mb-1">
              Effective Date <span className="text-rose-400">*</span>
            </label>
            <input
              type="date"
              required
              value={effectiveDate}
              onChange={(e) => setEffectiveDate(e.target.value)}
              className="w-full px-3 py-2 bg-slate-900 border border-slate-700 text-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div>
            <label className="block font-semibold text-slate-200 mb-1">
              Department <span className="text-rose-400">*</span>
            </label>
            <input
              type="text"
              required
              value={department}
              onChange={(e) => setDepartment(e.target.value)}
              className="w-full px-3 py-2 bg-slate-900 border border-slate-700 text-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div>
            <label className="block font-semibold text-slate-200 mb-1">
              Decision Owner <span className="text-rose-400">*</span>
            </label>
            <input
              type="text"
              required
              value={decisionOwner}
              onChange={(e) => setDecisionOwner(e.target.value)}
              className="w-full px-3 py-2 bg-slate-900 border border-slate-700 text-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>
        </div>

        {/* Audit footer note */}
        <div className="p-3 bg-slate-900/60 border border-slate-800 rounded-lg text-[11px] text-slate-400 flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>
            Publishing this decision creates a permanent audit record and marks Conflict {conflict.id} as Clarified.
          </span>
        </div>

        {/* Actions */}
        <div className="pt-3 border-t border-slate-800 flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="px-3.5 py-1.5 text-xs text-slate-400 hover:text-slate-200 hover:bg-slate-800 rounded-lg transition-colors"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="px-4 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold rounded-lg shadow-xs transition-colors flex items-center gap-1.5"
          >
            <FileCheck2 className="w-3.5 h-3.5" />
            <span>Publish Clarifying Decision</span>
          </button>
        </div>
      </form>
    </Modal>
  );
}
