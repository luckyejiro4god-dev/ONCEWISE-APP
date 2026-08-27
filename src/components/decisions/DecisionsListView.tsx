import React, { useState, useEffect } from 'react';
import { storage } from '../../services/storage';
import { Decision, DecisionStatus, ConfidentialityLevel } from '../../types';
import { DecisionStatusBadge, ConfidentialityBadge } from '../common/Badge';
import { LifecycleTestSuiteModal } from './LifecycleTestSuiteModal';
import {
  Search,
  Filter,
  PlusCircle,
  FileCheck2,
  Calendar,
  Layers,
  Shield,
  Download,
  Building,
  User,
  ExternalLink,
  SlidersHorizontal,
  X,
  ShieldCheck
} from 'lucide-react';

interface DecisionsListViewProps {
  onSelectDecision: (id: string) => void;
  onOpenCreateModal: () => void;
}

export function DecisionsListView({
  onSelectDecision,
  onOpenCreateModal
}: DecisionsListViewProps) {
  const [decisions, setDecisions] = useState<Decision[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [departmentFilter, setDepartmentFilter] = useState('ALL');
  const [categoryFilter, setCategoryFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [confidentialityFilter, setConfidentialityFilter] = useState<string>('ALL');
  const [dateFilter, setDateFilter] = useState<string>('ALL');
  const [testSuiteOpen, setTestSuiteOpen] = useState(false);

  const [org, setOrg] = useState(storage.getCurrentOrganisation());
  const canCreate = storage.checkPermission('create_decision');

  useEffect(() => {
    const update = () => {
      setDecisions(storage.getDecisions());
      setOrg(storage.getCurrentOrganisation());
    };
    update();
    return storage.subscribe(update);
  }, []);

  const categories = Array.from(new Set(decisions.map((d) => d.category)));

  const filteredDecisions = decisions.filter((d) => {
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      const match =
        d.title.toLowerCase().includes(q) ||
        d.summary.toLowerCase().includes(q) ||
        d.reasonForDecision.toLowerCase().includes(q) ||
        d.id.toLowerCase().includes(q) ||
        d.decisionOwner.toLowerCase().includes(q) ||
        d.approvingAuthority.toLowerCase().includes(q);
      if (!match) return false;
    }

    if (departmentFilter !== 'ALL' && d.department !== departmentFilter) return false;
    if (categoryFilter !== 'ALL' && d.category !== categoryFilter) return false;
    if (statusFilter !== 'ALL' && d.status !== statusFilter) return false;
    if (confidentialityFilter !== 'ALL' && d.confidentialityLevel !== confidentialityFilter) return false;

    if (dateFilter !== 'ALL') {
      if (!d.effectiveDate.startsWith(dateFilter)) return false;
    }

    return true;
  });

  const exportDecisionsJson = () => {
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(filteredDecisions, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', `oncewise_decisions_${org.id}_${Date.now()}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  const hasActiveFilters =
    searchQuery ||
    departmentFilter !== 'ALL' ||
    categoryFilter !== 'ALL' ||
    statusFilter !== 'ALL' ||
    confidentialityFilter !== 'ALL' ||
    dateFilter !== 'ALL';

  const clearFilters = () => {
    setSearchQuery('');
    setDepartmentFilter('ALL');
    setCategoryFilter('ALL');
    setStatusFilter('ALL');
    setConfidentialityFilter('ALL');
    setDateFilter('ALL');
  };

  return (
    <div className="space-y-6" id="decisions-list-view">
      {/* Header & Controls */}
      <div className="bg-[#111726] rounded-2xl p-5 sm:p-6 border border-slate-800 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Institutional Memory Register
            </span>
            <span className="text-xs text-slate-500">• {decisions.length} Total Records</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-100 mt-1 tracking-tight">
            Organisational Decisions
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Search and manage authoritative decisions with immutable audit trails and lifecycle state control.
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0 flex-wrap">
          <button
            id="open-lifecycle-verifier-btn"
            onClick={() => setTestSuiteOpen(true)}
            className="flex items-center gap-1.5 px-3 py-2 bg-indigo-950/80 hover:bg-indigo-900/90 text-indigo-300 border border-indigo-800/80 rounded-xl text-xs font-semibold shadow-xs transition-colors"
          >
            <ShieldCheck className="w-4 h-4" />
            <span>Verify Lifecycle</span>
          </button>

          <button
            id="export-decisions-btn"
            onClick={exportDecisionsJson}
            className="flex items-center gap-1.5 px-3 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 rounded-xl text-xs font-semibold transition-colors"
            title="Export Records"
          >
            <Download className="w-4 h-4" />
            <span className="hidden sm:inline">Export JSON</span>
          </button>

          {canCreate && (
            <button
              id="create-decision-btn"
              onClick={onOpenCreateModal}
              className="flex items-center gap-1.5 px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-semibold shadow-xs transition-colors"
            >
              <PlusCircle className="w-4 h-4" />
              <span>Capture Decision</span>
            </button>
          )}
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="bg-[#111726] rounded-2xl p-4 border border-slate-800 shadow-xs space-y-3">
        <div className="flex flex-col md:flex-row items-stretch md:items-center gap-3">
          {/* Search Input */}
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              id="search-decisions-input"
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by title, reason ('Why'), approving authority, owner, or ID..."
              className="w-full pl-9 pr-4 py-2 text-xs bg-slate-900/90 border border-slate-700 rounded-xl text-slate-100 placeholder-slate-500 focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Quick Selects */}
          <div className="flex flex-wrap items-center gap-2">
            {/* Department */}
            <select
              id="filter-department"
              value={departmentFilter}
              onChange={(e) => setDepartmentFilter(e.target.value)}
              className="px-2.5 py-2 text-xs bg-slate-900 border border-slate-700 rounded-xl text-slate-200 focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
            >
              <option value="ALL">All Departments</option>
              {org.departments.map((d) => (
                <option key={d} value={d}>{d}</option>
              ))}
            </select>

            {/* Category */}
            <select
              id="filter-category"
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="px-2.5 py-2 text-xs bg-slate-900 border border-slate-700 rounded-xl text-slate-200 focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
            >
              <option value="ALL">All Categories</option>
              {categories.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>

            {/* Status */}
            <select
              id="filter-status"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-2.5 py-2 text-xs bg-slate-900 border border-slate-700 rounded-xl text-slate-200 focus:outline-hidden focus:ring-2 focus:ring-indigo-500 font-medium"
            >
              <option value="ALL">All Statuses</option>
              <option value="Draft">Draft</option>
              <option value="Submitted for Review">Submitted for Review</option>
              <option value="Approved">Approved</option>
              <option value="Implementation">Implementation</option>
              <option value="Verification">Verification</option>
              <option value="Active">Active</option>
              <option value="Under Review">Under Review</option>
              <option value="Renewed">Renewed</option>
              <option value="Modified">Modified</option>
              <option value="Superseded">Superseded</option>
              <option value="Expired">Expired</option>
              <option value="Archived">Archived</option>
            </select>

            {/* Confidentiality */}
            <select
              id="filter-confidentiality"
              value={confidentialityFilter}
              onChange={(e) => setConfidentialityFilter(e.target.value)}
              className="px-2.5 py-2 text-xs bg-slate-900 border border-slate-700 rounded-xl text-slate-200 focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
            >
              <option value="ALL">All Confidentiality</option>
              <option value="Normal">Normal</option>
              <option value="Internal">Internal</option>
              <option value="Restricted">Restricted</option>
            </select>

            {hasActiveFilters && (
              <button
                id="clear-filters-btn"
                onClick={clearFilters}
                className="px-2.5 py-2 text-xs text-rose-400 hover:bg-rose-950/50 border border-rose-800/60 rounded-xl font-medium transition-colors"
              >
                Clear
              </button>
            )}
          </div>
        </div>

        {/* Results summary line */}
        <div className="flex items-center justify-between text-[11px] text-slate-400 pt-1">
          <span>Showing {filteredDecisions.length} of {decisions.length} decisions</span>
          {hasActiveFilters && <span className="text-indigo-400 font-medium">Filtered query</span>}
        </div>
      </div>

      {/* Decisions List */}
      <div className="space-y-3">
        {filteredDecisions.length === 0 ? (
          <div className="bg-[#111726] rounded-2xl border border-slate-800 p-12 text-center shadow-xs">
            <FileCheck2 className="w-8 h-8 text-slate-600 mx-auto mb-2" />
            <h4 className="text-sm font-semibold text-slate-300">No decisions match the criteria</h4>
            <p className="text-xs text-slate-500 mt-1">Try relaxing filters or search terms.</p>
            {hasActiveFilters && (
              <button
                onClick={clearFilters}
                className="mt-3 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-xs font-semibold rounded-xl text-slate-200 border border-slate-700"
              >
                Clear Filters
              </button>
            )}
          </div>
        ) : (
          filteredDecisions.map((decision) => (
            <div
              key={decision.id}
              id={`decision-card-${decision.id}`}
              onClick={() => onSelectDecision(decision.id)}
              className="bg-[#111726] rounded-2xl border border-slate-800 hover:border-indigo-500/70 p-5 shadow-xs hover:shadow-md transition-all cursor-pointer group space-y-3"
            >
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                <div className="space-y-1.5 flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <DecisionStatusBadge status={decision.status} />
                    <span className="text-[11px] font-mono font-bold text-slate-400 bg-slate-900 px-2 py-0.5 rounded border border-slate-800">
                      {decision.id}
                    </span>
                    <span className="text-[11px] font-mono font-semibold text-slate-300 bg-slate-900 px-2 py-0.5 rounded border border-slate-800">
                      v{decision.version || 1}.0
                    </span>
                    <span className="text-[11px] font-medium text-slate-300 bg-slate-800 px-2 py-0.5 rounded border border-slate-700">
                      {decision.department}
                    </span>
                    <span className="text-[11px] font-medium text-indigo-300 bg-indigo-950/80 px-2 py-0.5 rounded border border-indigo-800/50">
                      {decision.category}
                    </span>
                    <ConfidentialityBadge level={decision.confidentialityLevel} />
                  </div>

                  <h3 className="text-sm sm:text-base font-bold text-slate-100 group-hover:text-indigo-400 transition-colors">
                    {decision.title}
                  </h3>

                  <p className="text-xs text-slate-300 line-clamp-2 leading-relaxed">
                    {decision.summary}
                  </p>

                  {/* Why snippet */}
                  <div className="text-[11px] text-amber-300 bg-amber-950/30 px-3 py-1.5 rounded-xl border border-amber-800/40 flex items-start gap-1.5">
                    <span className="font-bold shrink-0">Why:</span>
                    <span className="line-clamp-1 italic font-serif">"{decision.reasonForDecision}"</span>
                  </div>
                </div>

                <div className="sm:text-right shrink-0 flex sm:flex-col justify-between items-end gap-1 text-[11px] text-slate-400 pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-800">
                  <div>
                    <span className="text-slate-500 block text-[10px]">Effective Date</span>
                    <span className="font-semibold text-slate-200 font-mono">{decision.effectiveDate}</span>
                  </div>
                  <div>
                    <span className="text-slate-500 block text-[10px]">Review Target</span>
                    <span className="font-semibold text-slate-200 font-mono">{decision.reviewDate}</span>
                  </div>
                </div>
              </div>

              {/* Bottom footer strip */}
              <div className="pt-3 border-t border-slate-800/80 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-400">
                <div className="flex items-center gap-2">
                  <span>Authorised: <strong className="text-slate-200">{decision.approvingAuthority}</strong></span>
                  <span>•</span>
                  <span>Owner: <strong className="text-slate-200">{decision.decisionOwner}</strong></span>
                </div>
                <div className="text-indigo-400 font-semibold group-hover:translate-x-0.5 transition-transform flex items-center gap-1">
                  <span>Inspect Decision Memory & Lifecycle →</span>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Lifecycle Test Suite Modal */}
      <LifecycleTestSuiteModal
        isOpen={testSuiteOpen}
        onClose={() => setTestSuiteOpen(false)}
      />
    </div>
  );
}
