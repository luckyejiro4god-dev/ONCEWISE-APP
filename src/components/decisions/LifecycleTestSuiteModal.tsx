import { useState, useEffect } from 'react';
import { LifecycleTestSuite, LifecycleTestReport } from '../../services/lifecycleTestSuite';
import { storage } from '../../services/storage';
import {
  ShieldCheck,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Play,
  RotateCcw,
  X,
  Clock,
  Layers,
  ChevronDown,
  ChevronUp,
  Sparkles,
  Lock,
  GitBranch,
  History
} from 'lucide-react';

interface LifecycleTestSuiteModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function LifecycleTestSuiteModal({ isOpen, onClose }: LifecycleTestSuiteModalProps) {
  const [reports, setReports] = useState<LifecycleTestReport[]>([]);
  const [isRunning, setIsRunning] = useState(false);
  const [expandedTestId, setExpandedTestId] = useState<number | null>(null);
  const [filterCategory, setFilterCategory] = useState<string>('ALL');

  const currentOrg = storage.getCurrentOrganisation();

  const handleRunTests = async () => {
    setIsRunning(true);
    try {
      const results = await LifecycleTestSuite.runAllTests(currentOrg.id);
      setReports(results);
    } catch (err) {
      console.error('Lifecycle test execution error:', err);
    } finally {
      setIsRunning(false);
    }
  };

  useEffect(() => {
    if (isOpen && reports.length === 0) {
      handleRunTests();
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const passedCount = reports.filter((r) => r.status === 'Passed').length;
  const failedCount = reports.filter((r) => r.status === 'Failed').length;
  const totalCount = reports.length;

  const categories = ['ALL', 'Workflow Progression', 'RBAC Enforcement', 'Audit & Immutability', 'Version Control', 'Historical Preservation'];

  const filteredReports = filterCategory === 'ALL'
    ? reports
    : reports.filter((r) => r.category === filterCategory);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-xs" id="lifecycle-test-suite-modal">
      <div className="bg-[#111726] border border-slate-800 rounded-2xl w-full max-w-4xl max-h-[90vh] shadow-2xl flex flex-col overflow-hidden animate-in fade-in zoom-in duration-150">
        {/* Header */}
        <div className="p-5 border-b border-slate-800 flex items-center justify-between bg-slate-900/60">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-indigo-950/90 border border-indigo-800/80 text-indigo-400">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-bold text-slate-100">
                  Decision Lifecycle & State Transition Test Engine
                </h3>
                <span className="px-2 py-0.5 rounded-md bg-indigo-950 text-indigo-300 border border-indigo-800/60 text-xs font-mono font-bold">
                  Automated Verification
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                Executes end-to-end verification of all 12 lifecycle state transitions, RBAC approval blocks, audit generation, and version archiving.
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-slate-200 hover:bg-slate-800/60 transition-colors"
            aria-label="Close modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Stats & Actions Bar */}
        <div className="p-4 border-b border-slate-800 bg-[#111726] flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3 text-xs">
            <span className="px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-800 text-slate-300 font-semibold flex items-center gap-1.5">
              <Layers className="w-3.5 h-3.5 text-indigo-400" />
              Total Tests: <strong>{totalCount}</strong>
            </span>
            <span className="px-3 py-1.5 rounded-xl bg-emerald-950/60 border border-emerald-800/60 text-emerald-300 font-semibold flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
              Passed: <strong>{passedCount}</strong>
            </span>
            {failedCount > 0 && (
              <span className="px-3 py-1.5 rounded-xl bg-rose-950/60 border border-rose-800/60 text-rose-300 font-semibold flex items-center gap-1.5">
                <XCircle className="w-3.5 h-3.5 text-rose-400" />
                Failed: <strong>{failedCount}</strong>
              </span>
            )}
          </div>

          <button
            disabled={isRunning}
            onClick={handleRunTests}
            id="rerun-lifecycle-tests-btn"
            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-800 text-white rounded-xl text-xs font-semibold flex items-center gap-2 shadow-xs transition-colors"
          >
            {isRunning ? (
              <>
                <RotateCcw className="w-3.5 h-3.5 animate-spin" />
                <span>Executing Lifecycle Assertions...</span>
              </>
            ) : (
              <>
                <Play className="w-3.5 h-3.5" />
                <span>Run Complete Lifecycle Test Matrix</span>
              </>
            )}
          </button>
        </div>

        {/* Category Tabs */}
        <div className="px-5 py-2.5 bg-slate-900/40 border-b border-slate-800 flex items-center gap-1.5 overflow-x-auto">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setFilterCategory(cat)}
              className={`px-3 py-1 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ${
                filterCategory === cat
                  ? 'bg-indigo-950 border border-indigo-700/80 text-indigo-200'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
              }`}
            >
              {cat === 'ALL' ? 'All Lifecycle Categories' : cat}
            </button>
          ))}
        </div>

        {/* Test List */}
        <div className="flex-1 p-5 overflow-y-auto space-y-3 bg-[#111726]">
          {filteredReports.map((report) => {
            const isExpanded = expandedTestId === report.id;

            return (
              <div
                key={report.id}
                className="bg-slate-900/70 border border-slate-800 rounded-xl overflow-hidden transition-all hover:border-slate-700"
              >
                <div
                  onClick={() => setExpandedTestId(isExpanded ? null : report.id)}
                  className="p-3.5 flex items-center justify-between gap-3 cursor-pointer select-none"
                >
                  <div className="flex items-center gap-3">
                    <div className="shrink-0">
                      {report.status === 'Passed' ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                      ) : report.status === 'Failed' ? (
                        <XCircle className="w-4 h-4 text-rose-400" />
                      ) : (
                        <RotateCcw className="w-4 h-4 text-amber-400 animate-spin" />
                      )}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs text-slate-500">#{report.id}</span>
                        <h4 className="text-xs font-bold text-slate-200">{report.name}</h4>
                        <span className="text-[10px] px-2 py-0.5 rounded-md bg-slate-800 text-slate-400 border border-slate-700 font-mono">
                          {report.category}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-400 mt-0.5">{report.description}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <span className="text-[10px] text-slate-500 font-mono flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {report.executionTimeMs}ms
                    </span>
                    <span
                      className={`text-xs font-bold px-2.5 py-0.5 rounded-md border font-mono ${
                        report.status === 'Passed'
                          ? 'bg-emerald-950/80 border-emerald-800/60 text-emerald-300'
                          : 'bg-rose-950/80 border-rose-800/60 text-rose-300'
                      }`}
                    >
                      {report.status}
                    </span>
                    {isExpanded ? (
                      <ChevronUp className="w-4 h-4 text-slate-400" />
                    ) : (
                      <ChevronDown className="w-4 h-4 text-slate-400" />
                    )}
                  </div>
                </div>

                {isExpanded && (
                  <div className="px-4 pb-4 pt-1 border-t border-slate-800/80 space-y-2.5 bg-slate-950/50 text-xs">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2">
                      <div className="p-3 bg-slate-900/80 rounded-lg border border-slate-800">
                        <span className="text-[10px] uppercase font-bold text-slate-400">Expected Outcome</span>
                        <p className="text-xs text-slate-300 mt-1">{report.expectedOutcome}</p>
                      </div>
                      <div className="p-3 bg-slate-900/80 rounded-lg border border-slate-800">
                        <span className="text-[10px] uppercase font-bold text-slate-400">Actual Outcome</span>
                        <p className="text-xs text-emerald-300 mt-1 font-mono">{report.actualOutcome}</p>
                      </div>
                    </div>

                    <div className="p-2.5 bg-indigo-950/30 border border-indigo-800/40 rounded-lg text-slate-300 flex items-center justify-between">
                      <span>{report.details}</span>
                      {report.auditActionVerified && (
                        <span className="px-2 py-0.5 rounded bg-indigo-950 border border-indigo-800 text-indigo-300 font-mono text-[10px] font-bold">
                          Audit: {report.auditActionVerified}
                        </span>
                      )}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-slate-800 bg-slate-900/60 flex items-center justify-between text-xs">
          <span className="text-slate-400">
            Validated against ONCEWISE Decision Lifecycle Engine v3.0
          </span>
          <button
            onClick={onClose}
            className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl font-semibold border border-slate-700 transition-colors"
          >
            Close Sandbox
          </button>
        </div>
      </div>
    </div>
  );
}
