import { useState } from 'react';
import { Decision, DecisionVersion } from '../../types';
import {
  History,
  X,
  Clock,
  User,
  GitBranch,
  Calendar,
  Layers,
  FileText,
  CheckCircle2,
  ArrowRight,
  ShieldAlert
} from 'lucide-react';
import { DecisionStatusBadge } from '../common/Badge';

interface VersionHistoryModalProps {
  decision: Decision;
  isOpen: boolean;
  onClose: () => void;
}

export function VersionHistoryModal({ decision, isOpen, onClose }: VersionHistoryModalProps) {
  const versions = decision.versionHistory || [];
  const [selectedVersionNum, setSelectedVersionNum] = useState<number>(
    versions.length > 0 ? versions[versions.length - 1].version : (decision.version || 1)
  );

  if (!isOpen) return null;

  const selectedVersionObj = versions.find((v) => v.version === selectedVersionNum);
  const snapshot = selectedVersionObj?.snapshot || {};

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-xs" id="version-history-modal">
      <div className="bg-[#111726] border border-slate-800 rounded-2xl w-full max-w-4xl max-h-[90vh] shadow-2xl flex flex-col overflow-hidden animate-in fade-in zoom-in duration-150">
        {/* Modal Header */}
        <div className="p-5 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-indigo-950/80 border border-indigo-800/60 text-indigo-400">
              <History className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-semibold text-slate-100">Decision Version Archive & Audit</h3>
                <span className="px-2 py-0.5 rounded-md bg-indigo-950 border border-indigo-800/60 text-indigo-300 text-xs font-mono font-bold">
                  Current: v{decision.version || 1}.0
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                Every modification to an approved decision is preserved with an immutable point-in-time snapshot.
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

        {/* Modal Content - Left Sidebar Version List + Right Detail */}
        <div className="flex-1 flex flex-col md:flex-row overflow-hidden">
          {/* Left Version Selector */}
          <div className="w-full md:w-64 border-b md:border-b-0 md:border-r border-slate-800 p-4 space-y-2 bg-slate-900/60 overflow-y-auto max-h-48 md:max-h-none">
            <h4 className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2">
              Available Versions ({versions.length + 1})
            </h4>

            {/* Current Active Version Button */}
            <button
              onClick={() => setSelectedVersionNum(decision.version || 1)}
              className={`w-full text-left p-3 rounded-xl border transition-all text-xs space-y-1 ${
                selectedVersionNum === (decision.version || 1)
                  ? 'bg-indigo-950/80 border-indigo-600 text-slate-100 shadow-xs'
                  : 'bg-slate-900 border-slate-800 hover:border-slate-700 text-slate-300'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="font-bold font-mono">v{decision.version || 1}.0 (Current)</span>
                <span className="text-[10px] px-1.5 py-0.5 rounded bg-emerald-950 border border-emerald-800 text-emerald-300 font-semibold">
                  Active
                </span>
              </div>
              <p className="text-[11px] text-slate-400 truncate">
                Updated {new Date(decision.updatedAt).toLocaleDateString()}
              </p>
            </button>

            {/* Historical Version Snapshots */}
            {versions
              .slice()
              .reverse()
              .map((v) => (
                <button
                  key={v.version}
                  onClick={() => setSelectedVersionNum(v.version)}
                  className={`w-full text-left p-3 rounded-xl border transition-all text-xs space-y-1 ${
                    selectedVersionNum === v.version
                      ? 'bg-indigo-950/80 border-indigo-600 text-slate-100 shadow-xs'
                      : 'bg-slate-900 border-slate-800 hover:border-slate-700 text-slate-300'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold font-mono">v{v.version}.0 (Historical)</span>
                    <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-800 text-slate-400">
                      Archived
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-400 line-clamp-1">{v.changeSummary}</p>
                  <p className="text-[10px] text-slate-500 font-mono">
                    {new Date(v.modifiedAt).toLocaleDateString()} by {v.modifiedBy}
                  </p>
                </button>
              ))}
          </div>

          {/* Right Snapshot Viewer */}
          <div className="flex-1 p-5 overflow-y-auto space-y-5 bg-[#111726]">
            {selectedVersionNum === (decision.version || 1) ? (
              // Current Active State
              <div className="space-y-4">
                <div className="p-3.5 bg-emerald-950/40 border border-emerald-800/60 rounded-xl flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2 text-emerald-300 font-semibold">
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Viewing Current Active Version (v{decision.version || 1}.0)</span>
                  </div>
                  <span className="font-mono text-slate-400">
                    Last Modified: {new Date(decision.updatedAt).toLocaleString()}
                  </span>
                </div>

                <div className="space-y-3 bg-slate-900/60 p-4 rounded-xl border border-slate-800">
                  <div>
                    <span className="text-[11px] text-slate-400 font-medium uppercase">Decision Title</span>
                    <h4 className="text-sm font-semibold text-slate-100 mt-0.5">{decision.title}</h4>
                  </div>
                  <div>
                    <span className="text-[11px] text-slate-400 font-medium uppercase">Summary Directive</span>
                    <p className="text-xs text-slate-300 mt-0.5 leading-relaxed">{decision.summary}</p>
                  </div>
                  <div>
                    <span className="text-[11px] text-slate-400 font-medium uppercase">Context & Rationale</span>
                    <p className="text-xs text-slate-300 mt-0.5 leading-relaxed">{decision.detailedContext}</p>
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div className="p-3 bg-slate-900/60 rounded-xl border border-slate-800">
                    <span className="text-[10px] text-slate-400 uppercase">Category</span>
                    <p className="text-xs font-semibold text-slate-200 mt-0.5">{decision.category}</p>
                  </div>
                  <div className="p-3 bg-slate-900/60 rounded-xl border border-slate-800">
                    <span className="text-[10px] text-slate-400 uppercase">Department</span>
                    <p className="text-xs font-semibold text-slate-200 mt-0.5">{decision.department}</p>
                  </div>
                  <div className="p-3 bg-slate-900/60 rounded-xl border border-slate-800">
                    <span className="text-[10px] text-slate-400 uppercase">Authority</span>
                    <p className="text-xs font-semibold text-slate-200 mt-0.5">{decision.approvingAuthority}</p>
                  </div>
                  <div className="p-3 bg-slate-900/60 rounded-xl border border-slate-800">
                    <span className="text-[10px] text-slate-400 uppercase">Review Date</span>
                    <p className="text-xs font-semibold text-slate-200 mt-0.5">{decision.reviewDate}</p>
                  </div>
                </div>
              </div>
            ) : (
              // Historical Snapshot State
              <div className="space-y-4">
                <div className="p-3.5 bg-indigo-950/40 border border-indigo-800/60 rounded-xl space-y-1 text-xs">
                  <div className="flex items-center justify-between text-indigo-300 font-semibold">
                    <span className="flex items-center gap-2">
                      <History className="w-4 h-4" />
                      Viewing Historical Version Snapshot (v{selectedVersionNum}.0)
                    </span>
                    <span className="text-slate-400 font-mono">
                      Snapshot Taken: {selectedVersionObj ? new Date(selectedVersionObj.modifiedAt).toLocaleString() : 'N/A'}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-300 pt-1">
                    <strong className="text-indigo-300">Modification Summary: </strong>
                    {selectedVersionObj?.changeSummary || 'No summary recorded'}
                  </p>
                </div>

                <div className="space-y-3 bg-slate-900/60 p-4 rounded-xl border border-slate-800">
                  <div>
                    <span className="text-[11px] text-slate-400 font-medium uppercase">Historical Title</span>
                    <h4 className="text-sm font-semibold text-slate-100 mt-0.5">
                      {snapshot.title || decision.title}
                    </h4>
                  </div>
                  <div>
                    <span className="text-[11px] text-slate-400 font-medium uppercase">Historical Summary</span>
                    <p className="text-xs text-slate-300 mt-0.5 leading-relaxed">
                      {snapshot.summary || decision.summary}
                    </p>
                  </div>
                  <div>
                    <span className="text-[11px] text-slate-400 font-medium uppercase">Historical Context</span>
                    <p className="text-xs text-slate-300 mt-0.5 leading-relaxed">
                      {snapshot.detailedContext || decision.detailedContext}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div className="p-3 bg-slate-900/60 rounded-xl border border-slate-800">
                    <span className="text-[10px] text-slate-400 uppercase">Category</span>
                    <p className="text-xs font-semibold text-slate-200 mt-0.5">
                      {snapshot.category || decision.category}
                    </p>
                  </div>
                  <div className="p-3 bg-slate-900/60 rounded-xl border border-slate-800">
                    <span className="text-[10px] text-slate-400 uppercase">Department</span>
                    <p className="text-xs font-semibold text-slate-200 mt-0.5">
                      {snapshot.department || decision.department}
                    </p>
                  </div>
                  <div className="p-3 bg-slate-900/60 rounded-xl border border-slate-800">
                    <span className="text-[10px] text-slate-400 uppercase">Status At Snapshot</span>
                    <p className="text-xs font-semibold text-slate-200 mt-0.5">
                      {snapshot.status || 'Active'}
                    </p>
                  </div>
                  <div className="p-3 bg-slate-900/60 rounded-xl border border-slate-800">
                    <span className="text-[10px] text-slate-400 uppercase">Review Date</span>
                    <p className="text-xs font-semibold text-slate-200 mt-0.5">
                      {snapshot.reviewDate || decision.reviewDate}
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Modal Footer */}
        <div className="p-4 border-t border-slate-800 bg-slate-900/60 flex items-center justify-between text-xs">
          <span className="text-slate-400">
            Immutable institutional audit trail • ONCEWISE Version Control Engine
          </span>
          <button
            onClick={onClose}
            className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl font-semibold border border-slate-700 transition-colors"
          >
            Close Inspector
          </button>
        </div>
      </div>
    </div>
  );
}
