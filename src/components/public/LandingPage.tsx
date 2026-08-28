import React, { useState } from 'react';
import {
  Shield,
  Layers,
  History,
  CheckCircle2,
  AlertTriangle,
  FileCheck2,
  Sparkles,
  ArrowRight,
  Lock,
  Building2,
  Users,
  Search,
  BookOpen,
  ChevronRight,
  ShieldCheck,
  Server
} from 'lucide-react';
import { DemoRequestModal } from './DemoRequestModal';

interface LandingPageProps {
  onOpenLogin: () => void;
  onOpenOnboarding: () => void;
  onLaunchDemo: () => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({
  onOpenLogin,
  onOpenOnboarding,
  onLaunchDemo
}) => {
  const [isDemoModalOpen, setIsDemoModalOpen] = useState(false);

  const benefits = [
    {
      icon: <History className="w-5 h-5 text-indigo-400" />,
      title: 'Institutional Memory',
      desc: 'Never lose the rationale behind critical governance choices when leadership or personnel change.'
    },
    {
      icon: <AlertTriangle className="w-5 h-5 text-amber-400" />,
      title: 'Active Conflict Prevention',
      desc: 'Automated cross-department conflict detection flags contradictory rules and date clashes before policy drift occurs.'
    },
    {
      icon: <FileCheck2 className="w-5 h-5 text-emerald-400" />,
      title: 'Verified Implementation',
      desc: 'Connect abstract board decisions to actionable tasks with documented evidence verification and audit proof.'
    },
    {
      icon: <Lock className="w-5 h-5 text-cyan-400" />,
      title: 'Multi-Tenant Isolation',
      desc: 'Strict zero-trust database security boundaries. Every organisation operates in a dedicated, isolated partition.'
    },
    {
      icon: <Users className="w-5 h-5 text-purple-400" />,
      title: '5-Tier RBAC Governance',
      desc: 'Granular permissions from Organisation Owners and Administrators to Decision Managers, Reviewers, and Staff Viewers.'
    },
    {
      icon: <ShieldCheck className="w-5 h-5 text-rose-400" />,
      title: 'Tamper-Resistant Audit Ledger',
      desc: 'Append-only chronological audit logging recording every policy transition, review cycle, and permission change.'
    }
  ];

  const lifecycleSteps = [
    {
      step: '01',
      title: 'Capture Context & Scope',
      desc: 'Record the summary, underlying reasoning, affected departments, roles, and statutory references.'
    },
    {
      step: '02',
      title: 'Multi-Party Review & Approval',
      desc: 'Route policies through designated approving authorities with formal verification checkpoints.'
    },
    {
      step: '03',
      title: 'Evidence-Backed Implementation',
      desc: 'Assign operational deliverables to departmental teams and verify required evidence upon completion.'
    },
    {
      step: '04',
      title: 'Proactive Review & Renewal',
      desc: 'Automated 30-day, 7-day, and 1-day alerts ensure statutory policies are never unintentionally forgotten or expired.'
    }
  ];

  return (
    <div className="min-h-screen bg-[#0b0f19] text-slate-100 selection:bg-indigo-600 selection:text-white flex flex-col justify-between">
      {/* Top Public Navigation Bar */}
      <header className="sticky top-0 z-40 bg-[#0b0f19]/90 backdrop-blur-md border-b border-slate-800/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 sm:h-20 flex items-center justify-between">
          {/* Logo & Tagline */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-600 to-indigo-800 border border-indigo-400/30 flex items-center justify-center text-white shadow-md">
              <Shield className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-lg sm:text-xl font-black tracking-tight text-slate-100">
                  ONCEWISE
                </span>
                <span className="text-[10px] font-mono uppercase bg-indigo-950/80 text-indigo-300 border border-indigo-800/60 px-2 py-0.5 rounded font-bold">
                  SaaS Edition
                </span>
              </div>
              <p className="text-[11px] text-slate-400 hidden sm:block">
                Institutional Memory & Decision Governance
              </p>
            </div>
          </div>

          {/* Action CTAs */}
          <div className="flex items-center gap-2 sm:gap-3">
            <button
              id="landing-request-demo-header-btn"
              onClick={() => setIsDemoModalOpen(true)}
              className="px-3.5 py-2 text-xs font-semibold text-slate-300 hover:text-white hover:bg-slate-800/70 rounded-lg transition-colors border border-slate-700/60 hidden sm:flex items-center gap-1.5"
            >
              <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
              <span>Request a Demo</span>
            </button>

            <button
              id="landing-org-login-btn"
              onClick={onOpenLogin}
              className="px-4 py-2 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-500 rounded-lg transition-all shadow-sm flex items-center gap-1.5"
            >
              <Lock className="w-3.5 h-3.5" />
              <span>Organisation Login</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Public Content */}
      <main className="flex-1">
        {/* Hero Section */}
        <section className="relative overflow-hidden pt-12 sm:pt-20 pb-16 sm:pb-24 border-b border-slate-800/60">
          {/* Subtle Ambient Background Gradient */}
          <div className="absolute inset-0 -z-10 flex items-center justify-center">
            <div className="w-[600px] h-[300px] bg-indigo-950/20 blur-[120px] rounded-full" />
          </div>

          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-900/90 border border-slate-700/70 text-xs text-slate-300 shadow-xs">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span className="font-semibold text-slate-200">Customer-Ready Multi-Tenant Architecture</span>
              <span className="text-slate-500">•</span>
              <span className="text-slate-400">Zero-Trust Isolation</span>
            </div>

            <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black text-slate-100 tracking-tight leading-[1.15]">
              Remember what your <br className="hidden sm:block" />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 via-indigo-200 to-white">
                organisation decided.
              </span>
            </h1>

            <p className="max-w-2xl mx-auto text-sm sm:text-base text-slate-300 leading-relaxed">
              ONCEWISE is the dedicated institutional memory platform that captures governance decisions, traces executive rationale, coordinates cross-department implementations, and eliminates contradictory policies.
            </p>

            {/* Primary Action Buttons */}
            <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4 max-w-lg mx-auto">
              <button
                id="landing-hero-onboard-btn"
                onClick={onOpenOnboarding}
                className="w-full sm:w-auto px-6 py-3 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs sm:text-sm font-bold transition-all shadow-lg shadow-indigo-950/50 flex items-center justify-center gap-2"
              >
                <Building2 className="w-4 h-4" />
                <span>Onboard New Organisation</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                id="landing-hero-demo-btn"
                onClick={onLaunchDemo}
                className="w-full sm:w-auto px-5 py-3 bg-slate-900 hover:bg-slate-800 text-slate-200 border border-slate-700/80 rounded-xl text-xs sm:text-sm font-semibold transition-all flex items-center justify-center gap-2"
              >
                <Sparkles className="w-4 h-4 text-indigo-400" />
                <span>Explore Greenfield Demo</span>
              </button>
            </div>

            {/* Trust Badges */}
            <div className="pt-8 flex flex-wrap items-center justify-center gap-4 sm:gap-8 text-xs text-slate-400">
              <div className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                <span>Role-Based Access Control</span>
              </div>
              <div className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                <span>Multi-Tenant Database Isolation</span>
              </div>
              <div className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                <span>Append-Only Audit Ledger</span>
              </div>
              <div className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                <span>No Public Data Exposure</span>
              </div>
            </div>
          </div>
        </section>

        {/* Benefits Grid */}
        <section className="py-16 sm:py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="text-center space-y-2 max-w-2xl mx-auto">
            <span className="text-xs font-bold uppercase tracking-wider text-indigo-400 bg-indigo-950/70 border border-indigo-800/50 px-2.5 py-1 rounded-md">
              Core Capabilities
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-100 tracking-tight">
              Built specifically for institutions that cannot afford memory loss
            </h2>
            <p className="text-xs sm:text-sm text-slate-400">
              Schools, healthcare trusts, universities, and enterprise bodies rely on ONCEWISE for institutional continuity.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {benefits.map((b, idx) => (
              <div
                key={idx}
                className="bg-[#111726] border border-slate-800 rounded-xl p-5 sm:p-6 hover:border-slate-700 transition-all space-y-3"
              >
                <div className="w-10 h-10 rounded-lg bg-slate-900 border border-slate-800 flex items-center justify-center shadow-xs">
                  {b.icon}
                </div>
                <h3 className="text-base font-bold text-slate-100">{b.title}</h3>
                <p className="text-xs text-slate-400 leading-relaxed">{b.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Decision Lifecycle Overview */}
        <section className="py-16 bg-[#0e1320] border-y border-slate-800/80">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
            <div className="text-center space-y-2 max-w-2xl mx-auto">
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-400 bg-emerald-950/70 border border-emerald-800/50 px-2.5 py-1 rounded-md">
                Governance Workflow
              </span>
              <h2 className="text-2xl sm:text-3xl font-bold text-slate-100 tracking-tight">
                The 4-Stage Decision Lifecycle
              </h2>
              <p className="text-xs sm:text-sm text-slate-400">
                From inaugural board proposal to operational evidence verification and automated review cycles.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {lifecycleSteps.map((step, idx) => (
                <div
                  key={idx}
                  className="bg-[#111726] border border-slate-800 rounded-xl p-5 space-y-2 relative"
                >
                  <div className="text-2xl font-black text-indigo-500/40 font-mono">
                    {step.step}
                  </div>
                  <h4 className="text-sm font-bold text-slate-200">{step.title}</h4>
                  <p className="text-xs text-slate-400 leading-relaxed">{step.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* CTA Sandbox / Purchasing Banner */}
        <section className="py-16 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="bg-gradient-to-b from-[#151c30] to-[#101524] border border-indigo-900/50 rounded-2xl p-8 sm:p-12 space-y-6 shadow-xl relative overflow-hidden">
            <div className="w-12 h-12 rounded-xl bg-indigo-600/20 border border-indigo-500/30 flex items-center justify-center text-indigo-400 mx-auto">
              <Server className="w-6 h-6" />
            </div>

            <div className="space-y-2 max-w-xl mx-auto">
              <h2 className="text-2xl sm:text-3xl font-bold text-slate-100">
                Ready to establish institutional memory for your organization?
              </h2>
              <p className="text-xs sm:text-sm text-slate-300">
                Onboard your organization in minutes, configure departments and user roles, or test drive with our preloaded Greenfield Academy scenario.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
              <button
                onClick={onOpenOnboarding}
                className="w-full sm:w-auto px-6 py-3 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs sm:text-sm font-bold transition-all flex items-center justify-center gap-2"
              >
                <span>Start New Organisation Setup</span>
                <ChevronRight className="w-4 h-4" />
              </button>

              <button
                onClick={() => setIsDemoModalOpen(true)}
                className="w-full sm:w-auto px-5 py-3 bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-700 rounded-xl text-xs sm:text-sm font-semibold transition-all flex items-center justify-center gap-2"
              >
                <span>Request Guided Demo</span>
              </button>
            </div>
          </div>
        </section>
      </main>

      {/* Public Footer */}
      <footer className="border-t border-slate-800 bg-[#0b0f19] py-8 text-xs text-slate-500">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Shield className="w-4 h-4 text-indigo-400" />
            <span className="font-semibold text-slate-300">ONCEWISE Systems</span>
            <span>•</span>
            <span>Customer-Ready SaaS Edition</span>
          </div>

          <div className="flex items-center gap-4 text-slate-400">
            <span>Isolated Cloud Firestore</span>
            <span>•</span>
            <span>Zero-Trust RBAC</span>
            <span>•</span>
            <span>Statutory Compliance Ready</span>
          </div>

          <div>
            © {new Date().getFullYear()} ONCEWISE. All rights reserved.
          </div>
        </div>
      </footer>

      {/* Demo Request Modal */}
      <DemoRequestModal
        isOpen={isDemoModalOpen}
        onClose={() => setIsDemoModalOpen(false)}
      />
    </div>
  );
};
