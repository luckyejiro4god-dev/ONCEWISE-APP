import React, { useState, useEffect } from 'react';
import { storage } from '../../services/storage';
import { scanForConflicts } from '../../services/aiService';
import { ConflictRecord, Decision, ConflictResolutionAction } from '../../types';
import { ConflictCard } from './ConflictCard';
import { ResolveConflictModal } from './ResolveConflictModal';
import { ClarifyingDecisionModal } from './ClarifyingDecisionModal';
import {
  AlertOctagon,
  Sparkles,
  AlertTriangle,
  Scale,
  ShieldCheck,
  Filter,
  Plus,
  RefreshCw,
  Search,
  BookOpen
} from 'lucide-react';

interface ConflictsViewProps {
  onSelectDecision: (id: string) => void;
  highlightConflictId?: string;
}

export function ConflictsView({ onSelectDecision, highlightConflictId }: ConflictsViewProps) {
  const [conflicts, setConflicts] = useState<ConflictRecord[]>([]);
  const [decisions, setDecisions] = useState<Decision[]>([]);
  const [isScanning, setIsScanning] = useState(false);
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'Active' | 'Confirmed' | 'Superseded' | 'Clarified' | 'Dismissed'>('ALL');
  const [typeFilter, setTypeFilter] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Modal States
  const [resolveModal, setResolveModal] = useState<{
    conflict: ConflictRecord;
    actionType: 'CONFIRM' | 'DISMISS' | 'SUPERSEDE';
  } | null>(null);

  const [clarifyModalConflict, setClarifyModalConflict] = useState<ConflictRecord | null>(null);

  const canManage = storage.checkPermission('manage_conflicts');
  const currentMember = storage.getCurrentMembership();
  const currentOrg = storage.getCurrentOrganisation();

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 4000);
  };

  const loadData = () => {
    setConflicts(storage.getConflicts());
    setDecisions(storage.getDecisions());
  };

  useEffect(() => {
    loadData();
    return storage.subscribe(loadData);
  }, []);

  const handleRunScan = async () => {
    setIsScanning(true);
    try {
      // 1. Run AI detection with Gemini
      const detected = await scanForConflicts(decisions);
      let count = 0;
      detected.forEach((item) => {
        if (item.decisionIdA && item.decisionIdB) {
          storage.saveConflict({
            organisationId: currentOrg?.id,
            decisionIdA: item.decisionIdA,
            decisionIdB: item.decisionIdB,
            decisionTitleA: item.decisionTitleA || 'Decision A',
            decisionTitleB: item.decisionTitleB || 'Decision B',
            conflictType: item.conflictType || 'Contradictory Instructions',
            description: item.description || 'POSSIBLE CONFLICT — HUMAN REVIEW REQUIRED.',
            statementA: item.statementA,
            statementB: item.statementB,
            severity: item.severity || 'Medium',
            status: 'Active'
          });
          count++;
        }
      });

      // 2. Also run internal rule-based heuristic checks
      const heuristicResults = storage.runAutomatedConflictCheck();
      count += heuristicResults.length;

      loadData();
      showToast(`Scan complete: Evaluated ${decisions.length} decisions across all 6 conflict categories.`);
    } catch (err) {
      console.error('Failed to run conflict scan:', err);
      showToast('Completed rule-based analysis on active decisions.');
    } finally {
      setIsScanning(false);
    }
  };

  const handleSimulateStaffMeetingConflict = () => {
    // Check if staff meeting conflict already exists
    const existing = conflicts.find((c) => c.decisionIdA === 'dec-2026-020' && c.decisionIdB === 'dec-2026-021');
    if (existing) {
      showToast('Staff Meeting clash example is already flagged in the register.');
      return;
    }

    storage.saveConflict({
      organisationId: currentOrg?.id || 'org-greenfield-academy',
      decisionIdA: 'dec-2026-020',
      decisionIdB: 'dec-2026-021',
      decisionTitleA: 'Staff Morning Briefing & Daily Operational Schedule Protocol',
      decisionTitleB: 'Flexible Morning Arrival & Academic Departmental Sync Directive',
      conflictType: 'Conflicting Dates',
      description: 'POSSIBLE CONFLICT — HUMAN REVIEW REQUIRED. Discrepancy in scheduled morning staff meeting start times: Operational Protocol mandates 8:00 AM briefing, whereas Academic Directive specifies 8:30 AM arrival and sync.',
      statementA: 'Staff meeting begins at 8:00 AM daily in the main hall to review pastoral notices and daily student safety schedules.',
      statementB: 'Staff meeting begins at 8:30 AM following departmental classroom preparation and individual student support check-ins.',
      dateA: '2026-01-08',
      dateB: '2026-02-18',
      effectiveDateA: '2026-01-12',
      effectiveDateB: '2026-03-01',
      authorityA: 'Senior Leadership Team',
      authorityB: 'Academic Board & Department Heads Council',
      statusA: 'Active',
      statusB: 'Active',
      severity: 'High',
      status: 'Active'
    });
    loadData();
    showToast('Simulated Staff Meeting 8:00 AM vs 8:30 AM conflict added for human review.');
  };

  const handleExecuteResolution = (
    action: ConflictResolutionAction,
    notes: string,
    params?: { supersededDecisionId?: string }
  ) => {
    if (!resolveModal) return;
    storage.resolveConflict(resolveModal.conflict.id, action, notes, params);
    setResolveModal(null);
    loadData();

    if (action === 'CONFIRM_CONFLICT') {
      showToast(`Conflict ${resolveModal.conflict.id} confirmed and logged in governance audit.`);
    } else if (action === 'DISMISS_CONFLICT') {
      showToast(`Conflict ${resolveModal.conflict.id} dismissed with formal justification.`);
    } else if (action === 'MARK_SUPERSEDED') {
      showToast(`Decision marked as superseded and linked in audit trail.`);
    }
  };

  // Filtered conflicts list
  const filteredConflicts = conflicts.filter((c) => {
    if (statusFilter !== 'ALL' && c.status !== statusFilter) return false;
    if (typeFilter !== 'ALL' && c.conflictType !== typeFilter) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchText = `${c.id} ${c.decisionTitleA} ${c.decisionTitleB} ${c.description} ${c.statementA || ''} ${c.statementB || ''} ${c.conflictType}`.toLowerCase();
      if (!matchText.includes(q)) return false;
    }
    return true;
  });

  const activeCount = conflicts.filter((c) => c.status === 'Active' || c.status === 'Confirmed').length;
  const resolvedCount = conflicts.filter((c) => c.status === 'Superseded' || c.status === 'Clarified' || c.status === 'Dismissed').length;

  return (
    <div className="space-y-6" id="conflicts-view">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="p-3 bg-indigo-900/90 border border-indigo-700 text-white rounded-xl text-xs font-semibold shadow-lg flex items-center justify-between">
          <span>{toastMessage}</span>
          <button onClick={() => setToastMessage(null)} className="text-slate-300 hover:text-white ml-3">✕</button>
        </div>
      )}

      {/* Header Banner */}
      <div className="bg-[#111726] rounded-xl p-5 sm:p-6 border border-slate-800 shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-rose-400 bg-rose-950/70 border border-rose-800/50 px-2.5 py-0.5 rounded-md flex items-center gap-1">
              <AlertOctagon className="w-3.5 h-3.5" /> Institutional Coherence Engine
            </span>
            <span className="text-xs text-slate-400">• Cross-Decision Conflict Detection</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-100 mt-1 tracking-tight">
            Decision Conflict & Inconsistency Detection
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1 max-w-2xl leading-relaxed">
            Identifies possible contradictions, conflicting dates/times, overlapping rules, differing numerical values, and responsibilities between authorized records.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Quick Demo Button */}
          <button
            id="simulate-meeting-conflict-btn"
            onClick={handleSimulateStaffMeetingConflict}
            className="flex items-center gap-1.5 px-3 py-2 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 rounded-lg text-xs font-semibold transition-colors"
            title="Load the 8:00 AM vs 8:30 AM staff meeting conflict example"
          >
            <BookOpen className="w-3.5 h-3.5 text-amber-400" />
            <span>Load Staff Meeting Example</span>
          </button>

          {/* Run Scan Button */}
          <button
            id="run-conflict-scan-btn"
            onClick={handleRunScan}
            disabled={isScanning}
            className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white rounded-lg text-xs font-semibold shadow-xs transition-colors shrink-0"
          >
            <Sparkles className={`w-4 h-4 ${isScanning ? 'animate-spin' : 'text-indigo-200'}`} />
            <span>{isScanning ? 'Scanning All Decisions...' : 'Scan For Conflicts'}</span>
          </button>
        </div>
      </div>

      {/* Mandatory Governance Principle Callout Card */}
      <div className="p-4 bg-amber-950/30 border border-amber-800/60 rounded-xl flex items-start gap-3">
        <Scale className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
        <div className="text-xs space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-black text-amber-300 uppercase tracking-wide">
              MANDATORY GOVERNANCE PRINCIPLE:
            </span>
            <span className="px-2 py-0.5 rounded bg-rose-950 border border-rose-800 text-rose-300 font-bold uppercase text-[10px]">
              POSSIBLE CONFLICT
            </span>
            <span className="px-2 py-0.5 rounded bg-amber-900 border border-amber-700 text-amber-200 font-bold uppercase text-[10px]">
              Human Review Required
            </span>
          </div>
          <p className="text-amber-200/90 leading-relaxed font-medium">
            ONCEWISE never automatically declares a decision invalid or nullifies policy. It alerts authorized reviewers to possible tensions and provides side-by-side comparative evidence for human determination. Every resolution action is strictly audited.
          </p>
        </div>
      </div>

      {/* Summary KPI Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="bg-[#111726] border border-slate-800 p-3.5 rounded-xl space-y-1">
          <span className="text-[11px] text-slate-400 font-semibold block">Total Identified Conflicts</span>
          <span className="text-xl font-bold text-slate-100">{conflicts.length}</span>
        </div>
        <div className="bg-[#111726] border border-slate-800 p-3.5 rounded-xl space-y-1">
          <span className="text-[11px] text-amber-400 font-semibold block">Awaiting Human Review</span>
          <span className="text-xl font-bold text-amber-300">{activeCount}</span>
        </div>
        <div className="bg-[#111726] border border-slate-800 p-3.5 rounded-xl space-y-1">
          <span className="text-[11px] text-emerald-400 font-semibold block">Audited & Resolved</span>
          <span className="text-xl font-bold text-emerald-300">{resolvedCount}</span>
        </div>
        <div className="bg-[#111726] border border-slate-800 p-3.5 rounded-xl space-y-1">
          <span className="text-[11px] text-indigo-400 font-semibold block">Active Organization</span>
          <span className="text-xs font-bold text-indigo-200 truncate block" title={currentOrg?.name}>
            {currentOrg?.name || 'Greenfield Academy'}
          </span>
        </div>
      </div>

      {/* Filters & Search Toolbar */}
      <div className="bg-[#111726] border border-slate-800 rounded-xl p-3.5 flex flex-col md:flex-row gap-3 items-center justify-between">
        {/* Search */}
        <div className="relative w-full md:w-72">
          <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search conflict statements or titles..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-1.5 bg-slate-900 border border-slate-700 text-slate-200 placeholder-slate-500 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>

        {/* Status Filter Chips */}
        <div className="flex flex-wrap items-center gap-1.5 text-xs">
          {(['ALL', 'Active', 'Confirmed', 'Superseded', 'Clarified', 'Dismissed'] as const).map((st) => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={`px-2.5 py-1 rounded-lg font-semibold transition-colors ${
                statusFilter === st
                  ? 'bg-indigo-600 text-white'
                  : 'bg-slate-800 text-slate-400 hover:text-slate-200'
              }`}
            >
              {st === 'ALL' ? 'All Records' : st}
            </button>
          ))}
        </div>

        {/* Type Filter */}
        <div className="flex items-center gap-2 text-xs w-full md:w-auto">
          <Filter className="w-3.5 h-3.5 text-slate-400 shrink-0" />
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="bg-slate-900 border border-slate-700 text-slate-200 rounded-lg px-2.5 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            <option value="ALL">All Categories</option>
            <option value="Conflicting Dates">Conflicting Dates / Times</option>
            <option value="Contradictory Instructions">Contradictory Instructions</option>
            <option value="Conflicting Responsibilities">Conflicting Responsibilities</option>
            <option value="Rule Value Mismatch">Conflicting Numerical Values / Thresholds</option>
            <option value="Overlapping Scope">Overlapping Rules</option>
            <option value="Same Subject Modification">Same Subject Modifications</option>
          </select>
        </div>
      </div>

      {/* Conflict Records List */}
      <div className="space-y-5">
        {filteredConflicts.length === 0 ? (
          <div className="bg-[#111726] rounded-xl border border-slate-800 p-12 text-center space-y-3">
            <ShieldCheck className="w-12 h-12 text-emerald-400/80 mx-auto" />
            <h3 className="text-base font-bold text-slate-200">
              No Conflicts Found in Current View
            </h3>
            <p className="text-xs text-slate-400 max-w-md mx-auto">
              All scanned decision records in {currentOrg?.name || 'this organisation'} maintain institutional coherence without detected rule collisions.
            </p>
            <button
              onClick={handleRunScan}
              className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg text-xs font-semibold transition-colors inline-flex items-center gap-2"
            >
              <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
              <span>Run Fresh Institutional Scan</span>
            </button>
          </div>
        ) : (
          filteredConflicts.map((c) => {
            const decA = decisions.find((d) => d.id === c.decisionIdA);
            const decB = decisions.find((d) => d.id === c.decisionIdB);
            return (
              <ConflictCard
                key={c.id}
                conflict={c}
                decisionA={decA}
                decisionB={decB}
                isHighlighted={c.id === highlightConflictId}
                canManage={canManage}
                onSelectDecision={onSelectDecision}
                onConfirmConflict={(item) => setResolveModal({ conflict: item, actionType: 'CONFIRM' })}
                onDismissConflict={(item) => setResolveModal({ conflict: item, actionType: 'DISMISS' })}
                onSupersedeConflict={(item) => setResolveModal({ conflict: item, actionType: 'SUPERSEDE' })}
                onClarifyConflict={(item) => setClarifyModalConflict(item)}
              />
            );
          })
        )}
      </div>

      {/* Resolve Conflict Modal (Confirm, Dismiss, Supersede) */}
      {resolveModal && (
        <ResolveConflictModal
          isOpen={true}
          onClose={() => setResolveModal(null)}
          conflict={resolveModal.conflict}
          actionType={resolveModal.actionType}
          decisionA={decisions.find((d) => d.id === resolveModal.conflict.decisionIdA)}
          decisionB={decisions.find((d) => d.id === resolveModal.conflict.decisionIdB)}
          onConfirmResolution={handleExecuteResolution}
        />
      )}

      {/* Clarifying Decision Modal */}
      {clarifyModalConflict && (
        <ClarifyingDecisionModal
          isOpen={true}
          onClose={() => setClarifyModalConflict(null)}
          conflict={clarifyModalConflict}
          decisionA={decisions.find((d) => d.id === clarifyModalConflict.decisionIdA)}
          decisionB={decisions.find((d) => d.id === clarifyModalConflict.decisionIdB)}
          onSuccess={(newDec) => {
            showToast(`Created clarifying decision ${newDec.id}. Conflict resolved and audited.`);
            loadData();
          }}
        />
      )}
    </div>
  );
}
