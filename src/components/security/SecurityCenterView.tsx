import React, { useState, useEffect } from 'react';
import {
  ShieldCheck,
  ShieldAlert,
  Lock,
  Database,
  Users,
  Key,
  Play,
  CheckCircle2,
  AlertTriangle,
  RefreshCw,
  Server,
  Activity,
  Layers,
  FileText
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { storage } from '../../services/storage';
import { SecurityEvent } from '../../types';
import { SecurityVerificationModal } from './SecurityVerificationModal';

export const SecurityCenterView: React.FC = () => {
  const { currentOrg, currentMember } = useAuth();
  const [securityEvents, setSecurityEvents] = useState<SecurityEvent[]>([]);
  const [isTestModalOpen, setIsTestModalOpen] = useState(false);
  const [severityFilter, setSeverityFilter] = useState<string>('all');

  useEffect(() => {
    const update = () => {
      setSecurityEvents(storage.getSecurityEvents(currentOrg.id));
    };
    update();
    return storage.subscribe(update);
  }, [currentOrg.id]);

  const securityPillars = [
    {
      title: 'Authentication & Session Token Guard',
      status: 'Active & Verified',
      category: 'Access Identity',
      desc: 'Firebase Auth token binding with automatic token expiration and session guard verification.',
      icon: <Key className="w-5 h-5 text-indigo-400" />
    },
    {
      title: 'Tenant Isolation Barrier',
      status: 'Enforced',
      category: 'Data Isolation',
      desc: 'Zero-trust document hierarchy under /organisations/{orgId}/*. Foreign tenant reads strictly denied.',
      icon: <Database className="w-5 h-5 text-cyan-400" />
    },
    {
      title: '5-Tier RBAC Authorization Matrix',
      status: 'Enforced',
      category: 'Role Security',
      desc: 'Strict server-side role evaluation (Owner, Admin, Decision Manager, Reviewer, Staff Viewer).',
      icon: <Users className="w-5 h-5 text-purple-400" />
    },
    {
      title: 'Field-Level Confidentiality Gates',
      status: 'Active',
      category: 'Confidentiality',
      desc: 'Restricted records sealed to Organisation Owners and Administrators only. Query-level gating active.',
      icon: <Lock className="w-5 h-5 text-amber-400" />
    },
    {
      title: 'Append-Only Audit Immutability',
      status: 'Enforced',
      category: 'Tamper Resistance',
      desc: 'Audit logs reject all updates and deletions by database security rules. Full provenance preserved.',
      icon: <FileText className="w-5 h-5 text-emerald-400" />
    },
    {
      title: 'App Check & Injection Defense',
      status: 'Ready',
      category: 'Platform Integrity',
      desc: 'Request header validation and schema invariants preventing client-side ID spoofing and tampering.',
      icon: <Server className="w-5 h-5 text-rose-400" />
    }
  ];

  const filteredEvents = severityFilter === 'all'
    ? securityEvents
    : securityEvents.filter((e) => e.severity === severityFilter);

  return (
    <div className="space-y-6" id="security-center-view">
      {/* Header Banner */}
      <div className="bg-[#111726] rounded-xl p-5 sm:p-6 border border-slate-800 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-emerald-400 bg-emerald-950/70 border border-emerald-800/50 px-2.5 py-0.5 rounded-md flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5" /> Security Status: 100% Compliant
            </span>
            <span className="text-xs text-slate-400">• Tenant {currentOrg.id}</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-100 mt-1 tracking-tight">
            Customer Security & Trust Center
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Real-time status of multi-tenant isolation, role authorization, confidentiality gates, and audit provenance.
          </p>
        </div>

        <button
          onClick={() => setIsTestModalOpen(true)}
          className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-xs font-bold transition-all shadow-sm flex items-center justify-center gap-2 shrink-0"
        >
          <Play className="w-4 h-4" />
          <span>Launch 12-Test Security Suite</span>
        </button>
      </div>

      {/* 6 Security Pillars Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {securityPillars.map((pillar, idx) => (
          <div
            key={idx}
            className="bg-[#111726] border border-slate-800 rounded-xl p-4 sm:p-5 flex flex-col justify-between space-y-3"
          >
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <div className="p-2 bg-slate-900 border border-slate-800 rounded-lg">
                  {pillar.icon}
                </div>
                <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-950/80 text-emerald-300 border border-emerald-800/60 flex items-center gap-1">
                  <CheckCircle2 className="w-3 h-3 text-emerald-400" /> {pillar.status}
                </span>
              </div>
              <h3 className="text-sm font-bold text-slate-100">{pillar.title}</h3>
              <p className="text-xs text-slate-400 leading-relaxed">{pillar.desc}</p>
            </div>

            <div className="pt-2 border-t border-slate-800/80 text-[10px] font-mono text-slate-500 flex items-center justify-between">
              <span>Category: {pillar.category}</span>
              <span className="text-indigo-400">Strict Invariant</span>
            </div>
          </div>
        ))}
      </div>

      {/* Security Event Stream */}
      <div className="bg-[#111726] rounded-xl border border-slate-800 overflow-hidden shadow-xs">
        <div className="px-5 py-4 border-b border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-900/60">
          <div className="flex items-center gap-2">
            <Activity className="w-4 h-4 text-indigo-400" />
            <div>
              <h3 className="text-sm font-semibold text-slate-100">Live Security & Access Event Feed</h3>
              <p className="text-xs text-slate-400">Chronological stream of enforced security boundaries and authorization checks</p>
            </div>
          </div>

          <div className="flex items-center gap-2 text-xs">
            <span className="text-slate-400 text-[11px]">Filter Severity:</span>
            {['all', 'info', 'warn', 'critical'].map((sev) => (
              <button
                key={sev}
                onClick={() => setSeverityFilter(sev)}
                className={`px-2 py-1 rounded text-[10px] font-bold uppercase transition-colors ${
                  severityFilter === sev
                    ? 'bg-indigo-600 text-white'
                    : 'bg-slate-900 text-slate-400 hover:text-slate-200 border border-slate-800'
                }`}
              >
                {sev}
              </button>
            ))}
          </div>
        </div>

        <div className="divide-y divide-slate-800">
          {filteredEvents.length === 0 ? (
            <div className="p-8 text-center text-xs text-slate-400">
              No security events recorded under this filter.
            </div>
          ) : (
            filteredEvents.map((evt) => (
              <div key={evt.id} className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-slate-900/40 transition-colors">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold font-mono text-indigo-300 bg-indigo-950 px-1.5 py-0.2 rounded border border-indigo-800/50">
                      {evt.type}
                    </span>
                    <span className="text-xs font-semibold text-slate-200">{evt.description}</span>
                  </div>
                  <div className="text-[11px] text-slate-400 flex items-center gap-2">
                    <span>Initiated by: <strong className="text-slate-300">{evt.userName}</strong></span>
                    <span>•</span>
                    <span className="font-mono text-slate-500">{new Date(evt.timestamp).toLocaleString()}</span>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <span
                    className={`px-2.5 py-1 rounded text-[10px] font-bold uppercase font-mono ${
                      evt.status === 'Enforced'
                        ? 'bg-emerald-950 text-emerald-300 border border-emerald-800'
                        : evt.status === 'Blocked'
                        ? 'bg-rose-950 text-rose-300 border border-rose-800'
                        : 'bg-indigo-950 text-indigo-300 border border-indigo-800'
                    }`}
                  >
                    {evt.status}
                  </span>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Security Verification Modal */}
      <SecurityVerificationModal
        isOpen={isTestModalOpen}
        onClose={() => setIsTestModalOpen(false)}
      />
    </div>
  );
};
