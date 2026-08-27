import React, { useState, useEffect } from 'react';
import { storage } from '../../services/storage';
import { askInstitutionalMemory } from '../../services/aiService';
import { Decision, AiAskResponse } from '../../types';
import { DecisionStatusBadge } from '../common/Badge';
import {
  BrainCircuit,
  Search,
  Sparkles,
  ShieldCheck,
  FileCheck2,
  HelpCircle,
  ExternalLink,
  ArrowRight,
  ShieldAlert,
  Clock,
  Building
} from 'lucide-react';

interface MemorySearchViewProps {
  onSelectDecision: (id: string) => void;
}

export function MemorySearchView({ onSelectDecision }: MemorySearchViewProps) {
  const [question, setQuestion] = useState('');
  const [loading, setLoading] = useState(false);
  const [response, setResponse] = useState<AiAskResponse | null>(null);
  const [decisions, setDecisions] = useState<Decision[]>([]);
  const org = storage.getCurrentOrganisation();

  useEffect(() => {
    const update = () => {
      setDecisions(storage.getDecisions());
    };
    update();
    return storage.subscribe(update);
  }, []);

  const sampleQuestions = [
    'Why was the cloud data storage & student encryption policy decided?',
    'What is the threshold for departmental procurement without tender?',
    'Who authorised the mobile phone ban in classrooms and when was it reviewed?',
    'What decision replaced the previous 2023 procurement thresholds?',
    'Why was the hybrid working and remote teaching framework adopted?'
  ];

  const handleAsk = async (queryText?: string) => {
    const q = (queryText || question).trim();
    if (!q) return;
    setQuestion(q);
    setLoading(true);
    setResponse(null);

    try {
      const res = await askInstitutionalMemory(q, decisions, org.name);
      setResponse(res);
    } catch (err) {
      setResponse({
        answer: 'No verified information was found in ONCEWISE.',
        foundVerifiedInfo: false,
        evidenceUsed: []
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6" id="memory-search-view">
      {/* Header Banner */}
      <div className="bg-[#111726] rounded-xl p-5 sm:p-6 border border-slate-800 shadow-xs">
        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold uppercase tracking-wider text-indigo-400 bg-indigo-950/70 border border-indigo-800/50 px-2.5 py-0.5 rounded-md flex items-center gap-1">
            <BrainCircuit className="w-3.5 h-3.5" /> Grounded Institutional Memory AI
          </span>
          <span className="text-xs text-slate-400">• Strict Anti-Hallucination Invariant</span>
        </div>
        <h1 className="text-xl sm:text-2xl font-bold text-slate-100 mt-2 tracking-tight">
          Ask: "Why Was This Decided?"
        </h1>
        <p className="text-xs sm:text-sm text-slate-400 mt-1 max-w-3xl leading-relaxed">
          Instantly query your organisation's authoritative decision register. Answers are strictly synthesized from authorized tenant records with explicit citations. If an answer does not exist in verified memory, ONCEWISE will never guess or invent policies.
        </p>

        {/* Query Input Box */}
        <div className="mt-5 space-y-3">
          <div className="relative">
            <input
              id="memory-ai-query-input"
              type="text"
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleAsk();
              }}
              placeholder="e.g. Why did we introduce mandatory two-factor authentication on cloud storage?"
              className="w-full pl-4 pr-28 py-3 text-xs sm:text-sm bg-slate-900 border-2 border-slate-700 text-slate-100 placeholder-slate-500 rounded-xl focus:outline-none focus:border-indigo-500 shadow-xs"
            />
            <button
              id="memory-ai-submit-btn"
              onClick={() => handleAsk()}
              disabled={loading || !question.trim()}
              className="absolute right-2 top-1/2 -translate-y-1/2 px-4 py-1.5 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white rounded-lg text-xs font-semibold shadow-xs transition-colors flex items-center gap-1.5"
            >
              {loading ? (
                <span>Retrieving...</span>
              ) : (
                <>
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Ask Memory</span>
                </>
              )}
            </button>
          </div>

          {/* Sample Prompts */}
          <div className="flex flex-wrap items-center gap-1.5 pt-1">
            <span className="text-[11px] font-semibold text-slate-400">Explore questions:</span>
            {sampleQuestions.map((sq, idx) => (
              <button
                key={idx}
                onClick={() => handleAsk(sq)}
                className="text-[11px] bg-slate-800 hover:bg-indigo-950/70 hover:text-indigo-300 hover:border-indigo-700 text-slate-300 border border-slate-700 px-2.5 py-1 rounded-md transition-colors text-left"
              >
                "{sq}"
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Answer Output Section */}
      {loading && (
        <div className="bg-[#111726] rounded-xl border border-indigo-900/60 p-8 text-center shadow-xs animate-pulse">
          <BrainCircuit className="w-8 h-8 text-indigo-400 mx-auto mb-2 animate-bounce" />
          <h4 className="text-sm font-semibold text-slate-100">Querying Verified Institutional Records...</h4>
          <p className="text-xs text-slate-400 mt-1">Cross-referencing authorized decisions, approving authorities, and documented rationales.</p>
        </div>
      )}

      {response && !loading && (
        <div className="space-y-6 animate-in fade-in duration-200" id="ai-memory-answer-card">
          {/* Main Answer Box */}
          <div
            className={`rounded-xl border p-6 shadow-xs ${
              response.foundVerifiedInfo
                ? 'bg-[#111726] border-indigo-800/80 ring-1 ring-indigo-950'
                : 'bg-amber-950/30 border-amber-800/60'
            }`}
          >
            <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-4">
              <div className="flex items-center gap-2">
                {response.foundVerifiedInfo ? (
                  <ShieldCheck className="w-5 h-5 text-emerald-400" />
                ) : (
                  <ShieldAlert className="w-5 h-5 text-amber-400" />
                )}
                <h3 className="text-sm font-bold text-slate-100">
                  {response.foundVerifiedInfo ? 'Authorised Institutional Answer' : 'Institutional Memory Check'}
                </h3>
              </div>
              <span className="text-[11px] font-mono text-slate-400">
                Grounding: {response.foundVerifiedInfo ? 'Verified Records' : 'Refusal Invariant Applied'}
              </span>
            </div>

            {/* Answer text */}
            <div className="text-sm sm:text-base text-slate-200 leading-relaxed font-sans font-medium whitespace-pre-line">
              {response.answer}
            </div>

            {/* Citation Note */}
            {response.foundVerifiedInfo && (
              <div className="mt-4 pt-3 border-t border-slate-800 flex items-center justify-between text-xs text-slate-400">
                <span>Directly sourced from {response.evidenceUsed?.length || 0} authoritative record(s).</span>
                <span className="text-emerald-400 font-medium text-[11px]">✓ Verified Institutional Grounding</span>
              </div>
            )}
          </div>

          {/* Citations & Evidence Records */}
          {response.evidenceUsed && response.evidenceUsed.length > 0 && (
            <div className="bg-[#111726] rounded-xl border border-slate-800 shadow-xs p-5 sm:p-6 space-y-4">
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                <FileCheck2 className="w-3.5 h-3.5 text-indigo-400" />
                <span>Cited Authoritative Records</span>
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {response.evidenceUsed.map((cit, idx) => (
                  <div
                    key={idx}
                    onClick={() => onSelectDecision(cit.decisionId)}
                    className="p-4 rounded-xl border border-slate-800 hover:border-indigo-500 bg-slate-900/60 hover:bg-slate-900 transition-all cursor-pointer group shadow-2xs"
                  >
                    <div className="flex items-center justify-between gap-1 mb-1">
                      <span className="text-[10px] font-mono font-bold text-indigo-300 bg-indigo-950 border border-indigo-800/50 px-2 py-0.5 rounded">
                        {cit.decisionId}
                      </span>
                      <span className="text-[10px] text-slate-400">{cit.department}</span>
                    </div>

                    <h4 className="text-xs font-bold text-slate-100 group-hover:text-indigo-400 transition-colors line-clamp-1 mt-1">
                      {cit.title}
                    </h4>

                    <p className="text-[11px] text-slate-400 line-clamp-2 mt-1 leading-relaxed">
                      {cit.reasonForDecision}
                    </p>

                    <div className="mt-3 pt-2 border-t border-slate-800 flex items-center justify-between text-[10px] text-slate-400">
                      <span>Auth: <strong className="text-slate-200">{cit.approvingAuthority}</strong></span>
                      <span className="text-indigo-400 font-semibold flex items-center gap-0.5 group-hover:translate-x-0.5 transition-transform">
                        Inspect Record →
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Institutional Memory Principles Card */}
      <div className="bg-[#111726] rounded-xl border border-slate-800 p-5 text-xs text-slate-400 space-y-2">
        <h4 className="font-bold text-slate-200 uppercase tracking-wider text-[11px]">
          ONCEWISE Institutional Memory Principles
        </h4>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-1">
          <div className="p-3 bg-slate-900 rounded-lg border border-slate-800">
            <span className="font-bold text-slate-200 block text-xs">1. Verifiable Context</span>
            <p className="text-[11px] text-slate-400 mt-1">Every decision stores not just the mandate, but the explicit rationale and debate background.</p>
          </div>
          <div className="p-3 bg-slate-900 rounded-lg border border-slate-800">
            <span className="font-bold text-slate-200 block text-xs">2. Role-Scoped Privacy</span>
            <p className="text-[11px] text-slate-400 mt-1">Confidential and restricted decisions are automatically filtered according to your active persona clearance.</p>
          </div>
          <div className="p-3 bg-slate-900 rounded-lg border border-slate-800">
            <span className="font-bold text-slate-200 block text-xs">3. Anti-Hallucination</span>
            <p className="text-[11px] text-slate-400 mt-1">If a policy was never formally decided, the system will explicitly state that no record exists.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
