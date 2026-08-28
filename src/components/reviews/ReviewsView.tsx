import React, { useState, useEffect } from 'react';
import { storage } from '../../services/storage';
import { ReviewExpiryEngine } from '../../services/reviewExpiryEngine';
import { Decision } from '../../types';
import { DecisionStatusBadge, ConfidentialityBadge } from '../common/Badge';
import { ReviewEngineTestModal } from './ReviewEngineTestModal';
import {
  CalendarClock,
  Clock,
  CheckCircle,
  RotateCw,
  Edit2,
  AlertTriangle,
  ArrowRight,
  ShieldCheck,
  Archive,
  Layers,
  RefreshCw,
  Search
} from 'lucide-react';

interface ReviewsViewProps {
  onSelectDecision: (id: string) => void;
}

export function ReviewsView({ onSelectDecision }: ReviewsViewProps) {
  const [decisions, setDecisions] = useState<Decision[]>([]);
  const [activeTab, setActiveTab] = useState<
    'all' | 'overdue' | 'next30' | 'expiring' | 'expired' | 'perpetual'
  >('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [isTestModalOpen, setIsTestModalOpen] = useState(false);
  const [scanStatusMessage, setScanStatusMessage] = useState<string | null>(null);

  // Action Modals State
  const [actionType, setActionType] = useState<'renew' | 'modify' | 'supersede' | 'archive' | null>(null);
  const [selectedDecision, setSelectedDecision] = useState<Decision | null>(null);

  // Form Fields
  const [actionNotes, setActionNotes] = useState('');
  const [newReviewDate, setNewReviewDate] = useState(
    new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
  );
  const [newExpiryDate, setNewExpiryDate] = useState('');
  const [modifySummary, setModifySummary] = useState('');
  const [modifyTitle, setModifyTitle] = useState('');
  const [modifyContext, setModifyContext] = useState('');
  const [supersededById, setSupersededById] = useState('');

  const canApprove = storage.checkPermission('approve_decision');
  const currentMember = storage.getCurrentMembership();

  useEffect(() => {
    const update = () => {
      setDecisions(storage.getDecisions());
    };
    update();
    return storage.subscribe(update);
  }, []);

  const handleRunScan = () => {
    const scanResult = ReviewExpiryEngine.runEngineScan();
    setScanStatusMessage(
      `Scan complete: ${scanResult.decisionsAnalyzed} decisions evaluated. ${scanResult.notificationsCreated} new notifications generated. ${scanResult.decisionsMarkedExpired} expired records preserved.`
    );
    setTimeout(() => setScanStatusMessage(null), 6000);
  };

  const now = new Date();

  // Categorize decisions
  const overdueDecisions = decisions.filter((d) => {
    const analysis = ReviewExpiryEngine.analyzeReviewSchedule(d, now);
    return analysis.stage === 'overdue' && d.status !== 'Expired' && d.status !== 'Superseded' && d.status !== 'Archived';
  });

  const due30Days = decisions.filter((d) => {
    const analysis = ReviewExpiryEngine.analyzeReviewSchedule(d, now);
    return (
      (analysis.stage === '30d' || analysis.stage === '7d' || analysis.stage === '1d') &&
      d.status !== 'Expired' &&
      d.status !== 'Superseded' &&
      d.status !== 'Archived'
    );
  });

  const expiringDecisions = decisions.filter((d) => {
    const analysis = ReviewExpiryEngine.analyzeExpirySchedule(d, now);
    return (
      (analysis.stage === '30d' || analysis.stage === '7d' || analysis.stage === '1d') &&
      d.status !== 'Expired' &&
      d.status !== 'Superseded' &&
      d.status !== 'Archived'
    );
  });

  const expiredDecisions = decisions.filter((d) => {
    const analysis = ReviewExpiryEngine.analyzeExpirySchedule(d, now);
    return d.status === 'Expired' || analysis.stage === 'expired';
  });

  const perpetualDecisions = decisions.filter((d) => {
    return !d.reviewDate && !d.expiryDate;
  });

  const getFilteredList = () => {
    let list: Decision[] = [];
    switch (activeTab) {
      case 'overdue':
        list = overdueDecisions;
        break;
      case 'next30':
        list = due30Days;
        break;
      case 'expiring':
        list = expiringDecisions;
        break;
      case 'expired':
        list = expiredDecisions;
        break;
      case 'perpetual':
        list = perpetualDecisions;
        break;
      default:
        list = decisions;
        break;
    }

    if (!searchQuery) return list;
    const q = searchQuery.toLowerCase();
    return list.filter(
      (d) =>
        d.title.toLowerCase().includes(q) ||
        d.summary.toLowerCase().includes(q) ||
        d.id.toLowerCase().includes(q) ||
        d.department.toLowerCase().includes(q) ||
        d.decisionOwner.toLowerCase().includes(q)
    );
  };

  const openActionModal = (type: 'renew' | 'modify' | 'supersede' | 'archive', decision: Decision) => {
    setSelectedDecision(decision);
    setActionType(type);
    setActionNotes('');
    setNewReviewDate(new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]);
    setNewExpiryDate(decision.expiryDate || '');
    setModifyTitle(decision.title);
    setModifySummary(decision.summary);
    setModifyContext(decision.detailedContext);
    setModifySummary(`Revision of version ${decision.version || 1}`);
    setSupersededById('');
  };

  const closeActionModal = () => {
    setActionType(null);
    setSelectedDecision(null);
  };

  const handleExecuteAction = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedDecision || !actionType) return;

    if (actionType === 'renew') {
      storage.renewDecision(selectedDecision.id, {
        newReviewDate,
        newExpiryDate: newExpiryDate || undefined,
        targetStatus: 'Renewed',
        notes: actionNotes || 'Formal periodic review completed. Reaffirmed policy cycle.'
      });
    } else if (actionType === 'modify') {
      storage.modifyDecision(selectedDecision.id, {
        updates: {
          title: modifyTitle,
          summary: modifySummary,
          detailedContext: modifyContext,
          status: 'Modified'
        },
        changeSummary: actionNotes || modifySummary || 'Policy text and governance updates enacted.',
        newReviewDate: newReviewDate || undefined,
        newExpiryDate: newExpiryDate || undefined
      });
    } else if (actionType === 'supersede') {
      if (!supersededById) {
        alert('Please select or specify the successor decision ID.');
        return;
      }
      storage.supersedeDecision(selectedDecision.id, {
        supersededById,
        reason: actionNotes || `Superseded by successor policy ${supersededById}`
      });
    } else if (actionType === 'archive') {
      storage.archiveDecision(selectedDecision.id, {
        reason: actionNotes || 'Decision formally retired and placed in permanent institutional archive.'
      });
    }

    closeActionModal();
  };

  const displayedList = getFilteredList();

  return (
    <div className="space-y-6" id="reviews-view">
      {/* Header */}
      <div className="bg-[#111726] rounded-2xl p-5 sm:p-6 border border-slate-800 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-amber-400 bg-amber-950/70 border border-amber-800/50 px-2.5 py-0.5 rounded-md">
              Prompt 7 Engine
            </span>
            <span className="text-xs text-slate-400">• Periodic Appraisal & Sunset Lifecycle</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-100 mt-1 tracking-tight">
            Decision Review & Expiry Management
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1 max-w-2xl">
            Automated alerts at 30d, 7d, 1d, overdue, and sunset expiry. Expired decisions remain permanently searchable and historical without destructive auto-mutation.
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0 flex-wrap">
          <button
            id="verify-review-engine-btn"
            onClick={() => setIsTestModalOpen(true)}
            className="flex items-center gap-1.5 px-3 py-2 bg-indigo-950/80 hover:bg-indigo-900/90 text-indigo-300 border border-indigo-800/80 rounded-xl text-xs font-semibold shadow-xs transition-colors"
          >
            <ShieldCheck className="w-4 h-4" />
            <span>Verify Engine Suite</span>
          </button>

          <button
            id="run-review-scan-btn"
            onClick={handleRunScan}
            className="flex items-center gap-1.5 px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 rounded-xl text-xs font-semibold shadow-xs transition-colors"
          >
            <RefreshCw className="w-4 h-4" />
            <span>Run Engine Scan</span>
          </button>
        </div>
      </div>

      {/* Live Scan Notification Feedback */}
      {scanStatusMessage && (
        <div className="p-3.5 bg-indigo-950/70 border border-indigo-800/70 rounded-xl text-xs text-indigo-200 flex items-center justify-between shadow-xs animate-in fade-in">
          <div className="flex items-center gap-2">
            <CheckCircle className="w-4 h-4 text-indigo-400 shrink-0" />
            <span>{scanStatusMessage}</span>
          </div>
          <button
            onClick={() => setScanStatusMessage(null)}
            className="text-indigo-300 hover:text-white font-bold ml-4"
          >
            ✕
          </button>
        </div>
      )}

      {/* Review Metrics KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        <button
          onClick={() => setActiveTab('overdue')}
          className={`p-4 rounded-xl border text-left transition-all ${
            activeTab === 'overdue'
              ? 'bg-rose-950/40 border-rose-600 ring-2 ring-rose-900/50'
              : 'bg-[#111726] border-slate-800 hover:border-slate-700'
          }`}
        >
          <div className="flex items-center justify-between text-rose-400">
            <span className="text-[11px] font-semibold uppercase">Overdue Review</span>
            <AlertTriangle className="w-4 h-4" />
          </div>
          <div className="text-2xl font-bold text-slate-100 mt-2">{overdueDecisions.length}</div>
          <div className="text-[10px] text-slate-400 mt-1">Past target review date</div>
        </button>

        <button
          onClick={() => setActiveTab('next30')}
          className={`p-4 rounded-xl border text-left transition-all ${
            activeTab === 'next30'
              ? 'bg-amber-950/40 border-amber-600 ring-2 ring-amber-900/50'
              : 'bg-[#111726] border-slate-800 hover:border-slate-700'
          }`}
        >
          <div className="flex items-center justify-between text-amber-400">
            <span className="text-[11px] font-semibold uppercase">Review ≤30 Days</span>
            <Clock className="w-4 h-4" />
          </div>
          <div className="text-2xl font-bold text-slate-100 mt-2">{due30Days.length}</div>
          <div className="text-[10px] text-slate-400 mt-1">30d / 7d / 1d warnings</div>
        </button>

        <button
          onClick={() => setActiveTab('expiring')}
          className={`p-4 rounded-xl border text-left transition-all ${
            activeTab === 'expiring'
              ? 'bg-purple-950/40 border-purple-600 ring-2 ring-purple-900/50'
              : 'bg-[#111726] border-slate-800 hover:border-slate-700'
          }`}
        >
          <div className="flex items-center justify-between text-purple-400">
            <span className="text-[11px] font-semibold uppercase">Expiring ≤30d</span>
            <CalendarClock className="w-4 h-4" />
          </div>
          <div className="text-2xl font-bold text-slate-100 mt-2">{expiringDecisions.length}</div>
          <div className="text-[10px] text-slate-400 mt-1">Upcoming sunset clauses</div>
        </button>

        <button
          onClick={() => setActiveTab('expired')}
          className={`p-4 rounded-xl border text-left transition-all ${
            activeTab === 'expired'
              ? 'bg-slate-800 border-slate-500 ring-2 ring-slate-700'
              : 'bg-[#111726] border-slate-800 hover:border-slate-700'
          }`}
        >
          <div className="flex items-center justify-between text-slate-300">
            <span className="text-[11px] font-semibold uppercase">Expired Archive</span>
            <Archive className="w-4 h-4" />
          </div>
          <div className="text-2xl font-bold text-slate-100 mt-2">{expiredDecisions.length}</div>
          <div className="text-[10px] text-slate-400 mt-1">Preserved & searchable</div>
        </button>

        <button
          onClick={() => setActiveTab('perpetual')}
          className={`p-4 rounded-xl border text-left transition-all ${
            activeTab === 'perpetual'
              ? 'bg-emerald-950/40 border-emerald-600 ring-2 ring-emerald-900/50'
              : 'bg-[#111726] border-slate-800 hover:border-slate-700'
          }`}
        >
          <div className="flex items-center justify-between text-emerald-400">
            <span className="text-[11px] font-semibold uppercase">No Date Bound</span>
            <Layers className="w-4 h-4" />
          </div>
          <div className="text-2xl font-bold text-slate-100 mt-2">{perpetualDecisions.length}</div>
          <div className="text-[10px] text-slate-400 mt-1">Charter / Perpetual</div>
        </button>
      </div>

      {/* Filter Tabs & Search */}
      <div className="bg-[#111726] rounded-2xl p-4 border border-slate-800 space-y-3">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex border-b border-slate-800 gap-3 text-xs font-semibold overflow-x-auto w-full sm:w-auto pb-1">
            <button
              onClick={() => setActiveTab('all')}
              className={`pb-2 transition-colors whitespace-nowrap ${
                activeTab === 'all'
                  ? 'border-b-2 border-indigo-500 text-indigo-400 font-bold'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              All Registers ({decisions.length})
            </button>
            <button
              onClick={() => setActiveTab('overdue')}
              className={`pb-2 transition-colors whitespace-nowrap flex items-center gap-1.5 ${
                activeTab === 'overdue'
                  ? 'border-b-2 border-rose-500 text-rose-400 font-bold'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <span>Overdue Review</span>
              <span className="bg-rose-950/80 border border-rose-800/60 text-rose-300 px-1.5 py-0.2 rounded text-[10px]">
                {overdueDecisions.length}
              </span>
            </button>
            <button
              onClick={() => setActiveTab('next30')}
              className={`pb-2 transition-colors whitespace-nowrap ${
                activeTab === 'next30'
                  ? 'border-b-2 border-amber-500 text-amber-400 font-bold'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Review ≤30d ({due30Days.length})
            </button>
            <button
              onClick={() => setActiveTab('expiring')}
              className={`pb-2 transition-colors whitespace-nowrap ${
                activeTab === 'expiring'
                  ? 'border-b-2 border-purple-500 text-purple-400 font-bold'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Sunset Watch ({expiringDecisions.length})
            </button>
            <button
              onClick={() => setActiveTab('expired')}
              className={`pb-2 transition-colors whitespace-nowrap ${
                activeTab === 'expired'
                  ? 'border-b-2 border-slate-400 text-slate-200 font-bold'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Expired ({expiredDecisions.length})
            </button>
            <button
              onClick={() => setActiveTab('perpetual')}
              className={`pb-2 transition-colors whitespace-nowrap ${
                activeTab === 'perpetual'
                  ? 'border-b-2 border-emerald-500 text-emerald-400 font-bold'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Perpetual ({perpetualDecisions.length})
            </button>
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by title, owner, ID..."
              className="w-full pl-8 pr-3 py-1.5 text-xs bg-slate-900 border border-slate-700 rounded-lg text-slate-200 placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
            />
          </div>
        </div>
      </div>

      {/* Decisions Review & Lifecycle Table/List */}
      <div className="space-y-3">
        {displayedList.length === 0 ? (
          <div className="bg-[#111726] rounded-xl border border-slate-800 p-12 text-center shadow-xs">
            <CheckCircle className="w-8 h-8 text-emerald-400 mx-auto mb-2" />
            <h4 className="text-sm font-semibold text-slate-200">No decisions match this filter</h4>
            <p className="text-xs text-slate-400 mt-1">
              All records in this view are up-to-date and compliant with governance schedules.
            </p>
          </div>
        ) : (
          displayedList.map((d) => {
            const revAnalysis = ReviewExpiryEngine.analyzeReviewSchedule(d, now);
            const expAnalysis = ReviewExpiryEngine.analyzeExpirySchedule(d, now);

            return (
              <div
                key={d.id}
                className="bg-[#111726] rounded-xl border border-slate-800 p-5 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4 hover:border-slate-700 transition-colors"
              >
                <div className="space-y-2 flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <DecisionStatusBadge status={d.status} />
                    <span className="text-[11px] font-mono text-slate-400 bg-slate-800 border border-slate-700 px-2 py-0.5 rounded font-bold">
                      {d.id}
                    </span>
                    <span className="text-[11px] text-slate-300 bg-slate-800 border border-slate-700 px-2 py-0.5 rounded">
                      {d.department}
                    </span>
                    <span className="text-[10px] text-slate-400 bg-slate-800/80 px-2 py-0.5 rounded font-mono">
                      v{d.version || 1}
                    </span>
                    <ConfidentialityBadge level={d.confidentialityLevel} />

                    {/* Schedule Badges */}
                    {revAnalysis.hasReviewDate ? (
                      revAnalysis.isOverdue ? (
                        <span className="text-[10px] font-bold text-rose-300 bg-rose-950/80 border border-rose-800/60 px-2 py-0.5 rounded flex items-center gap-1">
                          <AlertTriangle className="w-3 h-3" /> Overdue Review ({revAnalysis.label})
                        </span>
                      ) : revAnalysis.isDueWithin30Days ? (
                        <span className="text-[10px] font-bold text-amber-300 bg-amber-950/80 border border-amber-800/60 px-2 py-0.5 rounded flex items-center gap-1">
                          <Clock className="w-3 h-3" /> Review Notice: {revAnalysis.label}
                        </span>
                      ) : null
                    ) : (
                      <span className="text-[10px] text-slate-400 bg-slate-800 px-2 py-0.5 rounded">
                        No Scheduled Review
                      </span>
                    )}

                    {expAnalysis.hasExpiryDate ? (
                      expAnalysis.isExpired ? (
                        <span className="text-[10px] font-bold text-slate-300 bg-slate-800 border border-slate-600 px-2 py-0.5 rounded flex items-center gap-1">
                          <Archive className="w-3 h-3" /> Sunset Reached ({d.expiryDate})
                        </span>
                      ) : expAnalysis.isExpiringWithin30Days ? (
                        <span className="text-[10px] font-bold text-purple-300 bg-purple-950/80 border border-purple-800/60 px-2 py-0.5 rounded flex items-center gap-1">
                          <CalendarClock className="w-3 h-3" /> Expiry Notice: {expAnalysis.label}
                        </span>
                      ) : null
                    ) : (
                      <span className="text-[10px] text-slate-500 bg-slate-900 border border-slate-800 px-2 py-0.5 rounded">
                        Perpetual (No Expiry)
                      </span>
                    )}
                  </div>

                  <h3
                    onClick={() => onSelectDecision(d.id)}
                    className="text-sm font-bold text-slate-100 hover:text-indigo-400 transition-colors cursor-pointer"
                  >
                    {d.title}
                  </h3>

                  <p className="text-xs text-slate-400 line-clamp-1">{d.summary}</p>

                  <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-400 pt-0.5">
                    <span>
                      Review Target:{' '}
                      <strong className={revAnalysis.isOverdue ? 'text-rose-400 font-bold' : 'text-slate-200'}>
                        {d.reviewDate || 'None'}
                      </strong>
                    </span>
                    <span>•</span>
                    <span>
                      Expiry Date:{' '}
                      <strong className={expAnalysis.isExpired ? 'text-slate-400 font-bold' : 'text-purple-400'}>
                        {d.expiryDate || 'None'}
                      </strong>
                    </span>
                    <span>•</span>
                    <span>
                      Owner: <strong className="text-slate-200">{d.decisionOwner}</strong>
                    </span>
                    <span>•</span>
                    <span>
                      Authority: <strong className="text-slate-200">{d.approvingAuthority}</strong>
                    </span>
                    {d.supersededBy && (
                      <>
                        <span>•</span>
                        <span className="text-rose-400">
                          Superseded by: <strong>{d.supersededBy}</strong>
                        </span>
                      </>
                    )}
                  </div>
                </div>

                {/* Authorized Actions Bar */}
                <div className="flex items-center gap-1.5 shrink-0 flex-wrap">
                  <button
                    onClick={() => onSelectDecision(d.id)}
                    className="px-2.5 py-1.5 text-xs font-semibold text-slate-300 bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-lg transition-colors"
                  >
                    Details
                  </button>

                  {canApprove && (
                    <>
                      {/* 1. Renew */}
                      <button
                        onClick={() => openActionModal('renew', d)}
                        className="px-2.5 py-1.5 text-xs font-semibold text-emerald-200 bg-emerald-950/80 hover:bg-emerald-900 border border-emerald-800/80 rounded-lg transition-colors flex items-center gap-1"
                        title="Renew decision review cycle"
                      >
                        <RotateCw className="w-3 h-3" />
                        <span>Renew</span>
                      </button>

                      {/* 2. Modify */}
                      <button
                        onClick={() => openActionModal('modify', d)}
                        className="px-2.5 py-1.5 text-xs font-semibold text-purple-200 bg-purple-950/80 hover:bg-purple-900 border border-purple-800/80 rounded-lg transition-colors flex items-center gap-1"
                        title="Modify & increment version"
                      >
                        <Edit2 className="w-3 h-3" />
                        <span>Modify</span>
                      </button>

                      {/* 3. Supersede */}
                      <button
                        onClick={() => openActionModal('supersede', d)}
                        className="px-2.5 py-1.5 text-xs font-semibold text-rose-200 bg-rose-950/80 hover:bg-rose-900 border border-rose-800/80 rounded-lg transition-colors flex items-center gap-1"
                        title="Supersede with successor decision"
                      >
                        <ArrowRight className="w-3 h-3" />
                        <span>Supersede</span>
                      </button>

                      {/* 4. Archive */}
                      <button
                        onClick={() => openActionModal('archive', d)}
                        className="px-2.5 py-1.5 text-xs font-semibold text-slate-300 bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-lg transition-colors flex items-center gap-1"
                        title="Move to archive"
                      >
                        <Archive className="w-3 h-3" />
                        <span>Archive</span>
                      </button>
                    </>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Action Execution Modal (Renew, Modify, Supersede, Archive) */}
      {actionType && selectedDecision && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-xs">
          <div className="bg-[#111726] rounded-2xl shadow-2xl max-w-lg w-full p-6 border border-slate-800 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                {actionType === 'renew' && <RotateCw className="w-5 h-5 text-emerald-400" />}
                {actionType === 'modify' && <Edit2 className="w-5 h-5 text-purple-400" />}
                {actionType === 'supersede' && <ArrowRight className="w-5 h-5 text-rose-400" />}
                {actionType === 'archive' && <Archive className="w-5 h-5 text-slate-400" />}
                <h3 className="text-base font-bold text-slate-100 uppercase tracking-tight">
                  {actionType === 'renew' && 'Authorized Action: Renew Decision'}
                  {actionType === 'modify' && 'Authorized Action: Modify & Bump Version (v+1)'}
                  {actionType === 'supersede' && 'Authorized Action: Supersede Decision'}
                  {actionType === 'archive' && 'Authorized Action: Formally Archive'}
                </h3>
              </div>
              <button
                onClick={closeActionModal}
                className="text-slate-400 hover:text-slate-200 text-sm font-bold"
              >
                ✕
              </button>
            </div>

            <div className="bg-slate-900/80 rounded-xl p-3 border border-slate-800 text-xs text-slate-300">
              <span className="font-mono text-indigo-400 font-bold">[{selectedDecision.id}]</span>{' '}
              <span className="font-semibold text-slate-100">{selectedDecision.title}</span>
              <div className="text-[11px] text-slate-400 mt-1">
                Current Status: <strong className="text-slate-200">{selectedDecision.status}</strong> •
                Version: <strong className="text-slate-200">v{selectedDecision.version || 1}</strong>
              </div>
            </div>

            <form onSubmit={handleExecuteAction} className="space-y-4">
              {/* Renew Form */}
              {actionType === 'renew' && (
                <>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-slate-200 mb-1">
                        New Review Date <span className="text-rose-400">*</span>
                      </label>
                      <input
                        type="date"
                        required
                        value={newReviewDate}
                        onChange={(e) => setNewReviewDate(e.target.value)}
                        className="w-full px-3 py-2 text-xs bg-slate-900 border border-slate-700 text-slate-200 rounded-lg focus:ring-2 focus:ring-emerald-500"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-200 mb-1">
                        New Sunset Expiry Date (Optional)
                      </label>
                      <input
                        type="date"
                        value={newExpiryDate}
                        onChange={(e) => setNewExpiryDate(e.target.value)}
                        className="w-full px-3 py-2 text-xs bg-slate-900 border border-slate-700 text-slate-200 rounded-lg focus:ring-2 focus:ring-emerald-500"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-200 mb-1">
                      Renewal Assessment Notes & Governance Minutes <span className="text-rose-400">*</span>
                    </label>
                    <textarea
                      rows={3}
                      required
                      value={actionNotes}
                      onChange={(e) => setActionNotes(e.target.value)}
                      placeholder="e.g., Annual policy review completed. Policy reaffirmed for next calendar cycle without amendments."
                      className="w-full px-3 py-2 text-xs bg-slate-900 border border-slate-700 text-slate-200 placeholder-slate-500 rounded-lg focus:ring-2 focus:ring-emerald-500"
                    />
                  </div>
                </>
              )}

              {/* Modify Form */}
              {actionType === 'modify' && (
                <>
                  <div>
                    <label className="block text-xs font-semibold text-slate-200 mb-1">
                      Amended Title
                    </label>
                    <input
                      type="text"
                      required
                      value={modifyTitle}
                      onChange={(e) => setModifyTitle(e.target.value)}
                      className="w-full px-3 py-2 text-xs bg-slate-900 border border-slate-700 text-slate-200 rounded-lg focus:ring-2 focus:ring-purple-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-200 mb-1">
                      Amended Summary
                    </label>
                    <textarea
                      rows={2}
                      required
                      value={modifySummary}
                      onChange={(e) => setModifySummary(e.target.value)}
                      className="w-full px-3 py-2 text-xs bg-slate-900 border border-slate-700 text-slate-200 rounded-lg focus:ring-2 focus:ring-purple-500"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-slate-200 mb-1">
                        Updated Review Date
                      </label>
                      <input
                        type="date"
                        value={newReviewDate}
                        onChange={(e) => setNewReviewDate(e.target.value)}
                        className="w-full px-3 py-2 text-xs bg-slate-900 border border-slate-700 text-slate-200 rounded-lg"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-200 mb-1">
                        Updated Expiry Date
                      </label>
                      <input
                        type="date"
                        value={newExpiryDate}
                        onChange={(e) => setNewExpiryDate(e.target.value)}
                        className="w-full px-3 py-2 text-xs bg-slate-900 border border-slate-700 text-slate-200 rounded-lg"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-200 mb-1">
                      Revision Log / Change Summary (Audited) <span className="text-rose-400">*</span>
                    </label>
                    <textarea
                      rows={2}
                      required
                      value={actionNotes}
                      onChange={(e) => setActionNotes(e.target.value)}
                      placeholder="e.g., Section 4 clause updated to reflect new allowance guidelines."
                      className="w-full px-3 py-2 text-xs bg-slate-900 border border-slate-700 text-slate-200 placeholder-slate-500 rounded-lg focus:ring-2 focus:ring-purple-500"
                    />
                  </div>
                </>
              )}

              {/* Supersede Form */}
              {actionType === 'supersede' && (
                <>
                  <div>
                    <label className="block text-xs font-semibold text-slate-200 mb-1">
                      Select Successor Decision (Policy that replaces this record) <span className="text-rose-400">*</span>
                    </label>
                    <select
                      required
                      value={supersededById}
                      onChange={(e) => setSupersededById(e.target.value)}
                      className="w-full px-3 py-2 text-xs bg-slate-900 border border-slate-700 text-slate-200 rounded-lg focus:ring-2 focus:ring-rose-500 font-medium"
                    >
                      <option value="">-- Choose Successor Policy --</option>
                      {decisions
                        .filter((d) => d.id !== selectedDecision.id && d.status !== 'Superseded' && d.status !== 'Archived')
                        .map((d) => (
                          <option key={d.id} value={d.id}>
                            [{d.id}] {d.title} ({d.status})
                          </option>
                        ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-200 mb-1">
                      Supersession Rationale (Audited) <span className="text-rose-400">*</span>
                    </label>
                    <textarea
                      rows={3}
                      required
                      value={actionNotes}
                      onChange={(e) => setActionNotes(e.target.value)}
                      placeholder="e.g., Policy replaced by enterprise-wide digital procurement framework."
                      className="w-full px-3 py-2 text-xs bg-slate-900 border border-slate-700 text-slate-200 placeholder-slate-500 rounded-lg focus:ring-2 focus:ring-rose-500"
                    />
                  </div>
                </>
              )}

              {/* Archive Form */}
              {actionType === 'archive' && (
                <div>
                  <label className="block text-xs font-semibold text-slate-200 mb-1">
                    Archiving Rationale (Audited) <span className="text-rose-400">*</span>
                  </label>
                  <textarea
                    rows={3}
                    required
                    value={actionNotes}
                    onChange={(e) => setActionNotes(e.target.value)}
                    placeholder="e.g., Committee dissolved and responsibilities transferred to Board. Policy preserved in permanent institutional memory."
                    className="w-full px-3 py-2 text-xs bg-slate-900 border border-slate-700 text-slate-200 placeholder-slate-500 rounded-lg focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              )}

              <div className="pt-3 border-t border-slate-800 flex items-center justify-between">
                <span className="text-[11px] text-slate-500">
                  Auditor: <strong className="text-slate-400">{currentMember.userName}</strong>
                </span>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={closeActionModal}
                    className="px-3 py-1.5 text-xs text-slate-400 hover:text-slate-200 hover:bg-slate-800 rounded-lg transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className={`px-4 py-1.5 text-white text-xs font-semibold rounded-lg shadow-xs transition-colors ${
                      actionType === 'renew'
                        ? 'bg-emerald-600 hover:bg-emerald-500'
                        : actionType === 'modify'
                        ? 'bg-purple-600 hover:bg-purple-500'
                        : actionType === 'supersede'
                        ? 'bg-rose-600 hover:bg-rose-500'
                        : 'bg-slate-700 hover:bg-slate-600'
                    }`}
                  >
                    Confirm & Record Audit Event
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Engine Compliance Verification Modal */}
      <ReviewEngineTestModal
        isOpen={isTestModalOpen}
        onClose={() => setIsTestModalOpen(false)}
      />
    </div>
  );
}
