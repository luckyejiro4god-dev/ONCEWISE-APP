import React, { useState, useEffect } from 'react';
import { storage } from '../../services/storage';
import { suggestAffectedGroups } from '../../services/aiService';
import { Decision, DecisionStatus, ConfidentialityLevel } from '../../types';
import { Modal } from '../common/Modal';
import { Sparkles, Plus, Trash2, ShieldAlert, FileText, Info } from 'lucide-react';

interface DecisionFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialDecision?: Partial<Decision>;
  onSaved: (decision: Decision) => void;
}

export function DecisionFormModal({
  isOpen,
  onClose,
  initialDecision,
  onSaved
}: DecisionFormModalProps) {
  const currentMember = storage.getCurrentMembership();
  const org = storage.getCurrentOrganisation();

  const [title, setTitle] = useState('');
  const [summary, setSummary] = useState('');
  const [detailedContext, setDetailedContext] = useState('');
  const [reasonForDecision, setReasonForDecision] = useState('');
  const [category, setCategory] = useState('General Governance');
  const [department, setDepartment] = useState('Administration');
  const [decisionOwner, setDecisionOwner] = useState(currentMember.userName);
  const [approvingAuthority, setApprovingAuthority] = useState('');
  const [decisionDate, setDecisionDate] = useState(new Date().toISOString().split('T')[0]);
  const [effectiveDate, setEffectiveDate] = useState(new Date().toISOString().split('T')[0]);
  const [reviewDate, setReviewDate] = useState(
    new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
  );
  const [expiryDate, setExpiryDate] = useState('');
  const [confidentialityLevel, setConfidentialityLevel] = useState<ConfidentialityLevel>('Normal');
  const [status, setStatus] = useState<DecisionStatus>('Draft');

  const [affectedDepts, setAffectedDepts] = useState<string[]>([]);
  const [affectedRoles, setAffectedRoles] = useState<string[]>([]);
  const [affectedGroups, setAffectedGroups] = useState<string[]>([]);

  const [newDeptInput, setNewDeptInput] = useState('');
  const [newRoleInput, setNewRoleInput] = useState('');
  const [newGroupInput, setNewGroupInput] = useState('');

  const [isSuggesting, setIsSuggesting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (initialDecision) {
      setTitle(initialDecision.title || '');
      setSummary(initialDecision.summary || '');
      setDetailedContext(initialDecision.detailedContext || '');
      setReasonForDecision(initialDecision.reasonForDecision || '');
      setCategory(initialDecision.category || 'General Governance');
      setDepartment(initialDecision.department || org.departments[0] || 'Administration');
      setDecisionOwner(initialDecision.decisionOwner || currentMember.userName);
      setApprovingAuthority(initialDecision.approvingAuthority || '');
      setDecisionDate(initialDecision.decisionDate || new Date().toISOString().split('T')[0]);
      setEffectiveDate(initialDecision.effectiveDate || new Date().toISOString().split('T')[0]);
      setReviewDate(initialDecision.reviewDate || new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]);
      setExpiryDate(initialDecision.expiryDate || '');
      setConfidentialityLevel(initialDecision.confidentialityLevel || 'Normal');
      setStatus(initialDecision.status || 'Draft');
      setAffectedDepts(initialDecision.affectedDepartments || [org.departments[0] || 'Administration']);
      setAffectedRoles(initialDecision.affectedRoles || []);
      setAffectedGroups(initialDecision.affectedGroups || []);
    } else {
      // Defaults
      setTitle('');
      setSummary('');
      setDetailedContext('');
      setReasonForDecision('');
      setCategory('General Governance');
      setDepartment(org.departments[0] || 'Administration');
      setDecisionOwner(currentMember.userName);
      setApprovingAuthority('Board of Governors');
      setDecisionDate(new Date().toISOString().split('T')[0]);
      setEffectiveDate(new Date().toISOString().split('T')[0]);
      setReviewDate(new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]);
      setExpiryDate('');
      setConfidentialityLevel('Normal');
      setStatus('Draft');
      setAffectedDepts([org.departments[0] || 'Administration']);
      setAffectedRoles(['All Department Staff']);
      setAffectedGroups(['General Faculty']);
    }
  }, [initialDecision?.id, isOpen]);

  const handleAiSuggestGroups = async () => {
    if (!title && !summary) {
      setErrorMsg('Please enter a Title or Summary first before requesting AI suggestions.');
      return;
    }
    setErrorMsg('');
    setIsSuggesting(true);
    try {
      const res = await suggestAffectedGroups(title, summary, detailedContext, org.departments);
      if (res.affectedDepartments && res.affectedDepartments.length > 0) {
        setAffectedDepts(Array.from(new Set([...affectedDepts, ...res.affectedDepartments])));
      }
      if (res.affectedRoles && res.affectedRoles.length > 0) {
        setAffectedRoles(Array.from(new Set([...affectedRoles, ...res.affectedRoles])));
      }
      if (res.affectedGroups && res.affectedGroups.length > 0) {
        setAffectedGroups(Array.from(new Set([...affectedGroups, ...res.affectedGroups])));
      }
    } catch {
      setErrorMsg('AI suggestion service currently unavailable.');
    } finally {
      setIsSuggesting(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setErrorMsg('Decision Title is required.');
      return;
    }
    if (!summary.trim()) {
      setErrorMsg('Decision Summary is required.');
      return;
    }
    if (!reasonForDecision.trim()) {
      setErrorMsg('Reason for Decision (Why was this decided?) is strictly required for institutional memory.');
      return;
    }

    const payload: Partial<Decision> = {
      ...(initialDecision?.id ? { id: initialDecision.id } : {}),
      title: title.trim(),
      summary: summary.trim(),
      detailedContext: detailedContext.trim(),
      reasonForDecision: reasonForDecision.trim(),
      category,
      department,
      decisionOwner,
      approvingAuthority: approvingAuthority.trim() || 'Authorised Body',
      decisionDate,
      effectiveDate,
      reviewDate: reviewDate || undefined,
      expiryDate: expiryDate || undefined,
      confidentialityLevel,
      status,
      affectedDepartments: affectedDepts.length > 0 ? affectedDepts : [department],
      affectedRoles: affectedRoles.length > 0 ? affectedRoles : ['All Staff'],
      affectedGroups: affectedGroups.length > 0 ? affectedGroups : ['General Organisation']
    };

    const saved = storage.saveDecision(payload);
    onSaved(saved);
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={initialDecision?.id ? `Edit Decision (${initialDecision.id})` : 'Capture Institutional Decision'}
      subtitle="Preserve what was decided, why, who approved it, and who is affected."
      maxWidth="3xl"
      id="decision-form-modal"
    >
      <form onSubmit={handleSubmit} className="space-y-6">
        {errorMsg && (
          <div className="p-3 bg-rose-950/40 border border-rose-800/60 rounded-lg text-xs text-rose-300 flex items-center gap-2">
            <ShieldAlert className="w-4 h-4 shrink-0 text-rose-400" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Section 1: Core Identification */}
        <div className="space-y-4">
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 border-b border-slate-800 pb-1.5">
            1. What Was Decided?
          </h4>

          <div>
            <label className="block text-xs font-semibold text-slate-200 mb-1">
              Decision Title <span className="text-rose-400">*</span>
            </label>
            <input
              id="input-decision-title"
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Cloud Data Storage & Student PII Encryption Mandate"
              className="w-full px-3 py-2 text-xs bg-slate-900 border border-slate-700 text-slate-200 placeholder-slate-500 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-200 mb-1">
              Executive Summary <span className="text-rose-400">*</span>
            </label>
            <textarea
              id="input-decision-summary"
              required
              rows={2}
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              placeholder="Concise 1-2 sentence statement of what was formally decided."
              className="w-full px-3 py-2 text-xs bg-slate-900 border border-slate-700 text-slate-200 placeholder-slate-500 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-200 mb-1">
              Reason for Decision (Why Was This Decided?) <span className="text-rose-400">*</span>
            </label>
            <textarea
              id="input-decision-reason"
              required
              rows={3}
              value={reasonForDecision}
              onChange={(e) => setReasonForDecision(e.target.value)}
              placeholder="Explicit rationale, background justification, problem solved, or statutory mandate."
              className="w-full px-3 py-2 text-xs bg-slate-900 border border-amber-900/60 text-slate-200 placeholder-slate-500 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-200 mb-1">
              Detailed Context & Deliberations
            </label>
            <textarea
              id="input-decision-context"
              rows={3}
              value={detailedContext}
              onChange={(e) => setDetailedContext(e.target.value)}
              placeholder="Full background, committee debates, external audits, or risk assessments leading to the decision."
              className="w-full px-3 py-2 text-xs bg-slate-900 border border-slate-700 text-slate-200 placeholder-slate-500 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>
        </div>

        {/* Section 2: Authority, Ownership & Category */}
        <div className="space-y-4">
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 border-b border-slate-800 pb-1.5">
            2. Authority, Ownership & Governance
          </h4>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-200 mb-1">
                Department
              </label>
              <select
                id="select-decision-department"
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                className="w-full px-3 py-2 text-xs bg-slate-900 border border-slate-700 text-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                {org.departments.map((d) => (
                  <option key={d} value={d}>{d}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-200 mb-1">
                Category
              </label>
              <input
                id="input-decision-category"
                type="text"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                placeholder="e.g., Information Security, Finance, Safeguarding"
                className="w-full px-3 py-2 text-xs bg-slate-900 border border-slate-700 text-slate-200 placeholder-slate-500 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-200 mb-1">
                Approving Authority <span className="text-rose-400">*</span>
              </label>
              <input
                id="input-decision-approving-authority"
                type="text"
                required
                value={approvingAuthority}
                onChange={(e) => setApprovingAuthority(e.target.value)}
                placeholder="e.g., Board of Governors, Academic Board, Principal"
                className="w-full px-3 py-2 text-xs bg-slate-900 border border-slate-700 text-slate-200 placeholder-slate-500 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-200 mb-1">
                Decision Owner / Custodian
              </label>
              <input
                id="input-decision-owner"
                type="text"
                value={decisionOwner}
                onChange={(e) => setDecisionOwner(e.target.value)}
                placeholder="Responsible department head or administrator"
                className="w-full px-3 py-2 text-xs bg-slate-900 border border-slate-700 text-slate-200 placeholder-slate-500 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>
        </div>

        {/* Section 3: Timeline & Dates */}
        <div className="space-y-4">
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 border-b border-slate-800 pb-1.5">
            3. Lifecycle Dates
          </h4>

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-200 mb-1">
                Decision Date
              </label>
              <input
                id="input-decision-date"
                type="date"
                value={decisionDate}
                onChange={(e) => setDecisionDate(e.target.value)}
                className="w-full px-2.5 py-1.5 text-xs bg-slate-900 border border-slate-700 text-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-200 mb-1">
                Effective Date
              </label>
              <input
                id="input-decision-effective-date"
                type="date"
                value={effectiveDate}
                onChange={(e) => setEffectiveDate(e.target.value)}
                className="w-full px-2.5 py-1.5 text-xs bg-slate-900 border border-slate-700 text-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="block text-xs font-semibold text-slate-200">
                  Review Date (Optional)
                </label>
                {reviewDate && (
                  <button
                    type="button"
                    onClick={() => setReviewDate('')}
                    className="text-[10px] text-slate-400 hover:text-rose-300"
                  >
                    Clear
                  </button>
                )}
              </div>
              <input
                id="input-decision-review-date"
                type="date"
                value={reviewDate}
                onChange={(e) => setReviewDate(e.target.value)}
                placeholder="No Review Date"
                className="w-full px-2.5 py-1.5 text-xs bg-slate-900 border border-slate-700 text-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
              <span className="text-[10px] text-slate-500 block mt-0.5">
                {reviewDate ? 'Alerts at 30d, 7d, 1d & overdue' : 'Perpetual charter (no review)'}
              </span>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="block text-xs font-semibold text-slate-200">
                  Expiry Date (Optional)
                </label>
                {expiryDate && (
                  <button
                    type="button"
                    onClick={() => setExpiryDate('')}
                    className="text-[10px] text-slate-400 hover:text-rose-300"
                  >
                    Clear
                  </button>
                )}
              </div>
              <input
                id="input-decision-expiry-date"
                type="date"
                value={expiryDate}
                onChange={(e) => setExpiryDate(e.target.value)}
                placeholder="No Sunset Expiry"
                className="w-full px-2.5 py-1.5 text-xs bg-slate-900 border border-slate-700 text-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
              <span className="text-[10px] text-slate-500 block mt-0.5">
                {expiryDate ? 'Alerts at 30d, 7d, 1d & sunset' : 'Permanent institutional record'}
              </span>
            </div>
          </div>
        </div>

        {/* Section 4: Affected Group Map (With AI Suggestion Assistance) */}
        <div className="space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-1.5">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
              4. Affected Groups & Roles Map
            </h4>
            <button
              type="button"
              id="ai-suggest-groups-btn"
              onClick={handleAiSuggestGroups}
              disabled={isSuggesting}
              className="flex items-center gap-1.5 text-xs font-medium text-indigo-300 bg-indigo-950/80 hover:bg-indigo-900/80 border border-indigo-800/60 px-2.5 py-1 rounded-md transition-colors disabled:opacity-50"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>{isSuggesting ? 'Analyzing...' : 'AI Suggest Affected Groups'}</span>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {/* Affected Departments */}
            <div className="space-y-2">
              <label className="block text-xs font-semibold text-slate-200">
                Affected Departments
              </label>
              <div className="flex gap-1.5">
                <input
                  type="text"
                  value={newDeptInput}
                  onChange={(e) => setNewDeptInput(e.target.value)}
                  placeholder="e.g., Academic"
                  className="flex-1 px-2 py-1 text-xs bg-slate-900 border border-slate-700 text-slate-200 placeholder-slate-500 rounded focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      if (newDeptInput.trim()) {
                        setAffectedDepts([...affectedDepts, newDeptInput.trim()]);
                        setNewDeptInput('');
                      }
                    }
                  }}
                />
                <button
                  type="button"
                  onClick={() => {
                    if (newDeptInput.trim()) {
                      setAffectedDepts([...affectedDepts, newDeptInput.trim()]);
                      setNewDeptInput('');
                    }
                  }}
                  className="px-2 py-1 bg-slate-800 text-slate-300 border border-slate-700 text-xs rounded hover:bg-slate-700"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>
              <div className="flex flex-wrap gap-1 max-h-24 overflow-y-auto">
                {affectedDepts.map((d, i) => (
                  <span key={i} className="inline-flex items-center gap-1 text-[11px] bg-slate-800 border border-slate-700 px-2 py-0.5 rounded text-slate-300">
                    {d}
                    <button
                      type="button"
                      onClick={() => setAffectedDepts(affectedDepts.filter((_, idx) => idx !== i))}
                      className="text-slate-400 hover:text-rose-400"
                    >
                      <Trash2 className="w-2.5 h-2.5" />
                    </button>
                  </span>
                ))}
              </div>
            </div>

            {/* Affected Roles */}
            <div className="space-y-2">
              <label className="block text-xs font-semibold text-slate-200">
                Affected Roles
              </label>
              <div className="flex gap-1.5">
                <input
                  type="text"
                  value={newRoleInput}
                  onChange={(e) => setNewRoleInput(e.target.value)}
                  placeholder="e.g., Heads of Dept"
                  className="flex-1 px-2 py-1 text-xs bg-slate-900 border border-slate-700 text-slate-200 placeholder-slate-500 rounded focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      if (newRoleInput.trim()) {
                        setAffectedRoles([...affectedRoles, newRoleInput.trim()]);
                        setNewRoleInput('');
                      }
                    }
                  }}
                />
                <button
                  type="button"
                  onClick={() => {
                    if (newRoleInput.trim()) {
                      setAffectedRoles([...affectedRoles, newRoleInput.trim()]);
                      setNewRoleInput('');
                    }
                  }}
                  className="px-2 py-1 bg-slate-800 text-slate-300 border border-slate-700 text-xs rounded hover:bg-slate-700"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>
              <div className="flex flex-wrap gap-1 max-h-24 overflow-y-auto">
                {affectedRoles.map((r, i) => (
                  <span key={i} className="inline-flex items-center gap-1 text-[11px] bg-indigo-950/80 border border-indigo-800/50 px-2 py-0.5 rounded text-indigo-300">
                    {r}
                    <button
                      type="button"
                      onClick={() => setAffectedRoles(affectedRoles.filter((_, idx) => idx !== i))}
                      className="text-indigo-400 hover:text-rose-400"
                    >
                      <Trash2 className="w-2.5 h-2.5" />
                    </button>
                  </span>
                ))}
              </div>
            </div>

            {/* Affected Groups */}
            <div className="space-y-2">
              <label className="block text-xs font-semibold text-slate-200">
                Affected Groups
              </label>
              <div className="flex gap-1.5">
                <input
                  type="text"
                  value={newGroupInput}
                  onChange={(e) => setNewGroupInput(e.target.value)}
                  placeholder="e.g., Teaching Faculty"
                  className="flex-1 px-2 py-1 text-xs bg-slate-900 border border-slate-700 text-slate-200 placeholder-slate-500 rounded focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      if (newGroupInput.trim()) {
                        setAffectedGroups([...affectedGroups, newGroupInput.trim()]);
                        setNewGroupInput('');
                      }
                    }
                  }}
                />
                <button
                  type="button"
                  onClick={() => {
                    if (newGroupInput.trim()) {
                      setAffectedGroups([...affectedGroups, newGroupInput.trim()]);
                      setNewGroupInput('');
                    }
                  }}
                  className="px-2 py-1 bg-slate-800 text-slate-300 border border-slate-700 text-xs rounded hover:bg-slate-700"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>
              <div className="flex flex-wrap gap-1 max-h-24 overflow-y-auto">
                {affectedGroups.map((g, i) => (
                  <span key={i} className="inline-flex items-center gap-1 text-[11px] bg-sky-950/80 border border-sky-800/50 px-2 py-0.5 rounded text-sky-300">
                    {g}
                    <button
                      type="button"
                      onClick={() => setAffectedGroups(affectedGroups.filter((_, idx) => idx !== i))}
                      className="text-sky-400 hover:text-rose-400"
                    >
                      <Trash2 className="w-2.5 h-2.5" />
                    </button>
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Section 5: Status & Confidentiality */}
        <div className="space-y-4">
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 border-b border-slate-800 pb-1.5">
            5. Status & Confidentiality
          </h4>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-200 mb-1">
                Decision Lifecycle Status
              </label>
              <select
                id="select-decision-status"
                value={status}
                onChange={(e) => setStatus(e.target.value as DecisionStatus)}
                className="w-full px-3 py-2 text-xs bg-slate-900 border border-slate-700 text-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 font-medium"
              >
                <option value="Draft">Draft</option>
                <option value="Submitted for Review">Submitted for Review</option>
                <option value="Approved">Approved</option>
                <option value="Active">Active</option>
                <option value="Under Review">Under Review</option>
                <option value="Renewed">Renewed</option>
                <option value="Modified">Modified</option>
                <option value="Superseded">Superseded</option>
                <option value="Expired">Expired</option>
                <option value="Archived">Archived</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-200 mb-1">
                Confidentiality Level
              </label>
              <select
                id="select-decision-confidentiality"
                value={confidentialityLevel}
                onChange={(e) => setConfidentialityLevel(e.target.value as ConfidentialityLevel)}
                className="w-full px-3 py-2 text-xs bg-slate-900 border border-slate-700 text-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 font-medium"
              >
                <option value="Normal">Normal (Visible to all active organisation members)</option>
                <option value="Internal">Internal (Visible to Management & Reviewers)</option>
                <option value="Restricted">Restricted (Restricted to Executive Administrators)</option>
              </select>
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-800">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 border border-slate-700 rounded-lg text-xs font-semibold text-slate-300 hover:bg-slate-800 transition-colors"
          >
            Cancel
          </button>
          <button
            type="submit"
            id="submit-decision-form-btn"
            className="px-5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-xs font-semibold shadow-xs transition-colors"
          >
            {initialDecision?.id ? 'Save Decision Revisions' : 'Formalise & Record Decision'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
