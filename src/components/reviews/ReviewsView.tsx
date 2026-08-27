import React, { useState, useEffect } from 'react';
import { storage } from '../../services/storage';
import { Decision, DecisionStatus } from '../../types';
import { DecisionStatusBadge, ConfidentialityBadge } from '../common/Badge';
import {
  CalendarClock,
  Clock,
  AlertCircle,
  CheckCircle,
  RotateCw,
  Edit2,
  FileCheck2,
  Calendar,
  AlertTriangle,
  ArrowRight,
  ShieldCheck
} from 'lucide-react';

interface ReviewsViewProps {
  onSelectDecision: (id: string) => void;
}

export function ReviewsView({ onSelectDecision }: ReviewsViewProps) {
  const [decisions, setDecisions] = useState<Decision[]>([]);
  const [activeTab, setActiveTab] = useState<'all' | 'overdue' | 'next30' | 'next90' | 'expiring'>('all');
  const [reviewActionDecision, setReviewActionDecision] = useState<Decision | null>(null);
  const [reviewDisposition, setReviewDisposition] = useState<'Renewed' | 'Modified' | 'Under Review'>('Renewed');
  const [reviewNotes, setReviewNotes] = useState('');
  const [nextReviewDate, setNextReviewDate] = useState(
    new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
  );

  const canApprove = storage.checkPermission('approve_decision');

  useEffect(() => {
    const update = () => {
      setDecisions(storage.getDecisions());
    };
    update();
    return storage.subscribe(update);
  }, []);

  const now = new Date();
  const in30Days = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
  const in90Days = new Date(now.getTime() + 90 * 24 * 60 * 60 * 1000);

  const overdueDecisions = decisions.filter((d) => {
    if (d.status === 'Superseded' || d.status === 'Expired' || d.status === 'Archived') return false;
    return new Date(d.reviewDate) <= now;
  });

  const due30Days = decisions.filter((d) => {
    if (d.status === 'Superseded' || d.status === 'Expired' || d.status === 'Archived') return false;
    const rDate = new Date(d.reviewDate);
    return rDate > now && rDate <= in30Days;
  });

  const due90Days = decisions.filter((d) => {
    if (d.status === 'Superseded' || d.status === 'Expired' || d.status === 'Archived') return false;
    const rDate = new Date(d.reviewDate);
    return rDate > now && rDate <= in90Days;
  });

  const expiringDecisions = decisions.filter((d) => {
    if (!d.expiryDate || d.status === 'Expired' || d.status === 'Superseded') return false;
    const expDate = new Date(d.expiryDate);
    const diff = (expDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24);
    return diff > 0 && diff <= 180;
  });

  const getFilteredList = () => {
    switch (activeTab) {
      case 'overdue':
        return overdueDecisions;
      case 'next30':
        return due30Days;
      case 'next90':
        return due90Days;
      case 'expiring':
        return expiringDecisions;
      default:
        return decisions.filter(
          (d) => d.status === 'Active' || d.status === 'Under Review' || d.status === 'Submitted for Review'
        );
    }
  };

  const handleExecuteReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewActionDecision) return;

    if (reviewDisposition === 'Renewed') {
      storage.saveDecision({
        id: reviewActionDecision.id,
        status: 'Renewed',
        reviewDate: nextReviewDate
      });
      storage.updateDecisionStatus(
        reviewActionDecision.id,
        'Renewed',
        `Scheduled review completed. Policy reaffirmed for another cycle until ${nextReviewDate}. Notes: ${reviewNotes}`
      );
    } else if (reviewDisposition === 'Under Review') {
      storage.updateDecisionStatus(
        reviewActionDecision.id,
        'Under Review',
        `Formal review initiated. Notes: ${reviewNotes}`
      );
    } else if (reviewDisposition === 'Modified') {
      storage.saveDecision({
        id: reviewActionDecision.id,
        status: 'Modified',
        reviewDate: nextReviewDate
      });
      storage.updateDecisionStatus(
        reviewActionDecision.id,
        'Modified',
        `Policy reviewed and modified. Next review: ${nextReviewDate}. Notes: ${reviewNotes}`
      );
    }

    setReviewActionDecision(null);
    setReviewNotes('');
  };

  const displayedList = getFilteredList();

  return (
    <div className="space-y-6" id="reviews-view">
      {/* Header */}
      <div className="bg-[#111726] rounded-xl p-5 sm:p-6 border border-slate-800 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-amber-400 bg-amber-950/70 border border-amber-800/50 px-2.5 py-0.5 rounded-md">
              Lifecycle Governance
            </span>
            <span className="text-xs text-slate-400">• Periodic Appraisal Engine</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-100 mt-1 tracking-tight">
            Decision Review & Expiry Management
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1 max-w-2xl">
            Keep institutional memory fresh. No decision lives forever without explicit periodic renewal, modification, or supersession.
          </p>
        </div>
      </div>

      {/* Review Metrics */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
        <button
          onClick={() => setActiveTab('overdue')}
          className={`p-4 rounded-xl border text-left transition-all ${
            activeTab === 'overdue'
              ? 'bg-rose-950/40 border-rose-600 ring-2 ring-rose-900/50'
              : 'bg-[#111726] border-slate-800 hover:border-slate-700'
          }`}
        >
          <div className="flex items-center justify-between text-rose-400">
            <span className="text-xs font-semibold uppercase">Overdue Reviews</span>
            <AlertTriangle className="w-4 h-4" />
          </div>
          <div className="text-2xl font-bold text-slate-100 mt-2">{overdueDecisions.length}</div>
          <div className="text-[10px] text-slate-400 mt-1">Past scheduled review date</div>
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
            <span className="text-xs font-semibold uppercase">Next 30 Days</span>
            <Clock className="w-4 h-4" />
          </div>
          <div className="text-2xl font-bold text-slate-100 mt-2">{due30Days.length}</div>
          <div className="text-[10px] text-slate-400 mt-1">Urgent review pipeline</div>
        </button>

        <button
          onClick={() => setActiveTab('next90')}
          className={`p-4 rounded-xl border text-left transition-all ${
            activeTab === 'next90'
              ? 'bg-indigo-950/40 border-indigo-600 ring-2 ring-indigo-900/50'
              : 'bg-[#111726] border-slate-800 hover:border-slate-700'
          }`}
        >
          <div className="flex items-center justify-between text-indigo-400">
            <span className="text-xs font-semibold uppercase">Next 90 Days</span>
            <Calendar className="w-4 h-4" />
          </div>
          <div className="text-2xl font-bold text-slate-100 mt-2">{due90Days.length}</div>
          <div className="text-[10px] text-slate-400 mt-1">Quarterly appraisal cycle</div>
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
            <span className="text-xs font-semibold uppercase">Expiring Watch</span>
            <CalendarClock className="w-4 h-4" />
          </div>
          <div className="text-2xl font-bold text-slate-100 mt-2">{expiringDecisions.length}</div>
          <div className="text-[10px] text-slate-400 mt-1">Fixed sunset clauses</div>
        </button>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-slate-800 gap-4 text-xs font-semibold overflow-x-auto">
        <button
          onClick={() => setActiveTab('all')}
          className={`pb-2.5 transition-colors whitespace-nowrap ${
            activeTab === 'all'
              ? 'border-b-2 border-indigo-500 text-indigo-400'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          All Active & Reviewable Decisions ({decisions.length})
        </button>
        <button
          onClick={() => setActiveTab('overdue')}
          className={`pb-2.5 transition-colors flex items-center gap-1.5 whitespace-nowrap ${
            activeTab === 'overdue'
              ? 'border-b-2 border-rose-500 text-rose-400'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <span>Overdue</span>
          <span className="bg-rose-950/80 border border-rose-800/60 text-rose-300 px-1.5 py-0.5 rounded text-[10px]">{overdueDecisions.length}</span>
        </button>
        <button
          onClick={() => setActiveTab('next30')}
          className={`pb-2.5 transition-colors whitespace-nowrap ${
            activeTab === 'next30'
              ? 'border-b-2 border-amber-500 text-amber-400'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          Due in 30 Days ({due30Days.length})
        </button>
        <button
          onClick={() => setActiveTab('expiring')}
          className={`pb-2.5 transition-colors whitespace-nowrap ${
            activeTab === 'expiring'
              ? 'border-b-2 border-purple-500 text-purple-400'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          Expiry Watch ({expiringDecisions.length})
        </button>
      </div>

      {/* Decisions Review List */}
      <div className="space-y-3">
        {displayedList.length === 0 ? (
          <div className="bg-[#111726] rounded-xl border border-slate-800 p-12 text-center shadow-xs">
            <CheckCircle className="w-8 h-8 text-emerald-400 mx-auto mb-2" />
            <h4 className="text-sm font-semibold text-slate-200">No decisions in this review view</h4>
            <p className="text-xs text-slate-400 mt-1">
              All institutional decisions in this category have up-to-date review schedules.
            </p>
          </div>
        ) : (
          displayedList.map((d) => {
            const isOverdue = new Date(d.reviewDate) <= now;
            return (
              <div
                key={d.id}
                className="bg-[#111726] rounded-xl border border-slate-800 p-5 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="space-y-1.5 flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <DecisionStatusBadge status={d.status} />
                    <span className="text-[11px] font-mono text-slate-400 bg-slate-800 border border-slate-700 px-2 py-0.5 rounded font-bold">
                      {d.id}
                    </span>
                    <span className="text-[11px] text-slate-300 bg-slate-800 border border-slate-700 px-2 py-0.5 rounded">
                      {d.department}
                    </span>
                    <ConfidentialityBadge level={d.confidentialityLevel} />
                    {isOverdue && (
                      <span className="text-[10px] font-bold text-rose-300 bg-rose-950/80 border border-rose-800/60 px-2 py-0.5 rounded flex items-center gap-1">
                        <AlertTriangle className="w-3 h-3" /> Overdue for Review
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

                  <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-400 pt-1">
                    <span>Target Review: <strong className={isOverdue ? 'text-rose-400' : 'text-slate-200'}>{d.reviewDate}</strong></span>
                    <span>•</span>
                    <span>Custodian: <strong className="text-slate-200">{d.decisionOwner}</strong></span>
                    {d.expiryDate && (
                      <>
                        <span>•</span>
                        <span>Sunset Expiry: <strong className="text-purple-400">{d.expiryDate}</strong></span>
                      </>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    onClick={() => onSelectDecision(d.id)}
                    className="px-3 py-1.5 text-xs font-semibold text-slate-300 bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-lg transition-colors"
                  >
                    View Details
                  </button>
                  {canApprove && (
                    <button
                      onClick={() => setReviewActionDecision(d)}
                      className="px-3.5 py-1.5 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-500 rounded-lg shadow-xs transition-colors flex items-center gap-1.5"
                    >
                      <RotateCw className="w-3.5 h-3.5" />
                      <span>Conduct Review</span>
                    </button>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Review Action Modal */}
      {reviewActionDecision && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs">
          <div className="bg-[#111726] rounded-xl shadow-2xl max-w-lg w-full p-6 border border-slate-800">
            <h3 className="text-base font-bold text-slate-100">
              Conduct Periodic Review for {reviewActionDecision.id}
            </h3>
            <p className="text-xs text-slate-400 mt-1 mb-4">
              "{reviewActionDecision.title}"
            </p>

            <form onSubmit={handleExecuteReview} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-200 mb-1">
                  Review Determination / Disposition
                </label>
                <select
                  value={reviewDisposition}
                  onChange={(e) => setReviewDisposition(e.target.value as any)}
                  className="w-full px-3 py-2 text-xs bg-slate-900 border border-slate-700 text-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 font-medium"
                >
                  <option value="Renewed">Renew Decision (Affirm current policy for another cycle)</option>
                  <option value="Under Review">Mark Under Review (Require formal committee appraisal)</option>
                  <option value="Modified">Modified (Record minor adjustments & new review target)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-200 mb-1">
                  Next Scheduled Review Date
                </label>
                <input
                  type="date"
                  required
                  value={nextReviewDate}
                  onChange={(e) => setNextReviewDate(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-slate-900 border border-slate-700 text-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-200 mb-1">
                  Review Assessment Notes & Committee Minutes
                </label>
                <textarea
                  rows={3}
                  required
                  value={reviewNotes}
                  onChange={(e) => setReviewNotes(e.target.value)}
                  placeholder="e.g., Annual policy review completed by Academic Council. Policy remains effective with full department adherence."
                  className="w-full px-3 py-2 text-xs bg-slate-900 border border-slate-700 text-slate-200 placeholder-slate-500 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div className="pt-3 border-t border-slate-800 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setReviewActionDecision(null)}
                  className="px-3 py-1.5 text-xs text-slate-400 hover:text-slate-200 hover:bg-slate-800 rounded-lg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold rounded-lg shadow-xs"
                >
                  Confirm Review Sign-off
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
