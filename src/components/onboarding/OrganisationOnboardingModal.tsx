import React, { useState } from 'react';
import {
  X,
  Building2,
  Mail,
  User,
  Globe,
  Users,
  ShieldCheck,
  CheckCircle2,
  ArrowRight,
  Sparkles,
  Layers,
  AlertCircle
} from 'lucide-react';
import { storage } from '../../services/storage';
import { Organisation } from '../../types';

interface OrganisationOnboardingModalProps {
  isOpen: boolean;
  onClose: () => void;
  onOrganisationCreated: (org: Organisation) => void;
}

export const OrganisationOnboardingModal: React.FC<OrganisationOnboardingModalProps> = ({
  isOpen,
  onClose,
  onOrganisationCreated
}) => {
  const [name, setName] = useState('');
  const [type, setType] = useState('School / Secondary Academy');
  const [country, setCountry] = useState('United Kingdom');
  const [email, setEmail] = useState('');
  const [ownerName, setOwnerName] = useState('');
  const [ownerEmail, setOwnerEmail] = useState('');
  const [capacity, setCapacity] = useState('50 - 250 Users');
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      if (!name.trim() || !ownerName.trim() || !ownerEmail.trim() || !email.trim()) {
        throw new Error('Please complete all mandatory organization and owner details.');
      }

      // Automatically map sector to category
      let category: 'School' | 'SMB' | 'NGO' | 'Professional Association' | 'Other' = 'Other';
      if (type.includes('School') || type.includes('Education')) category = 'School';
      else if (type.includes('NGO') || type.includes('Non-Profit')) category = 'NGO';
      else if (type.includes('Professional')) category = 'Professional Association';
      else if (type.includes('Enterprise') || type.includes('Corporate') || type.includes('SMB')) category = 'SMB';

      const result = storage.createOrganisation({
        name,
        type,
        category,
        country,
        email,
        ownerName,
        ownerEmail,
        capacity,
        description,
        departments: [
          'Administration',
          'Governance & Compliance',
          'Operations',
          'Finance',
          'Human Resources'
        ]
      });

      setLoading(false);
      onOrganisationCreated(result.organisation);
      onClose();
    } catch (err: any) {
      setError(err?.message || 'Failed to create new organisation.');
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
      <div className="bg-[#111726] border border-slate-800 rounded-2xl w-full max-w-2xl shadow-2xl overflow-hidden text-slate-100 flex flex-col max-h-[92vh]">
        {/* Modal Header */}
        <div className="p-5 sm:p-6 border-b border-slate-800 flex items-center justify-between bg-slate-900/70">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-600/20 border border-indigo-500/30 flex items-center justify-center text-indigo-400 shadow-xs">
              <Building2 className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-mono uppercase tracking-wider text-indigo-300 bg-indigo-950 px-2 py-0.5 rounded border border-indigo-800/60 font-bold">
                  SaaS Customer Onboarding
                </span>
                <span className="text-[11px] text-slate-400">• New Purchasing Tenant</span>
              </div>
              <h2 className="text-lg sm:text-xl font-bold text-slate-100 mt-0.5 tracking-tight">
                Establish New Organisation Workspace
              </h2>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-200 hover:bg-slate-800 rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Form */}
        <form onSubmit={handleSubmit} className="p-5 sm:p-6 overflow-y-auto space-y-5">
          {error && (
            <div className="p-3 bg-rose-950/70 border border-rose-800/70 text-rose-300 rounded-lg text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Section 1: Organisation Information */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5 border-b border-slate-800 pb-1.5">
              <Building2 className="w-3.5 h-3.5 text-indigo-400" />
              <span>1. Organisation Identity & Scope</span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">
                  Organisation / Legal Entity Name <span className="text-rose-400">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. St. Jude Multi-Academy Trust"
                  className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">
                  Organisation Sector / Type <span className="text-rose-400">*</span>
                </label>
                <select
                  value={type}
                  onChange={(e) => setType(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-xs text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                >
                  <option value="School / Secondary Academy">School / Secondary Academy</option>
                  <option value="Higher Education / University">Higher Education / University</option>
                  <option value="Healthcare / NHS Trust">Healthcare / NHS Trust</option>
                  <option value="Enterprise / Corporate">Enterprise / Corporate</option>
                  <option value="Non-Profit / NGO">Non-Profit / NGO</option>
                  <option value="Professional Association">Professional Association</option>
                  <option value="Financial Services">Financial Services</option>
                  <option value="Government / Local Authority">Government / Local Authority</option>
                  <option value="Other">Other</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">
                  Country / Jurisdiction <span className="text-rose-400">*</span>
                </label>
                <select
                  value={country}
                  onChange={(e) => setCountry(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-xs text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                >
                  <option value="United Kingdom">United Kingdom (UK)</option>
                  <option value="United States">United States (US)</option>
                  <option value="Canada">Canada</option>
                  <option value="Australia">Australia</option>
                  <option value="Germany">Germany (EU)</option>
                  <option value="Singapore">Singapore</option>
                  <option value="International">International</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">
                  Central Org Email <span className="text-rose-400">*</span>
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="governance@stjude.org"
                  className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">
                  Expected User Capacity
                </label>
                <select
                  value={capacity}
                  onChange={(e) => setCapacity(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-xs text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                >
                  <option value="10 - 50 Users">10 - 50 Users</option>
                  <option value="50 - 250 Users">50 - 250 Users</option>
                  <option value="250 - 1000 Users">250 - 1000 Users</option>
                  <option value="1000+ Enterprise">1000+ Enterprise</option>
                </select>
              </div>
            </div>
          </div>

          {/* Section 2: Organisation Owner Account */}
          <div className="space-y-3 pt-2">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5 border-b border-slate-800 pb-1.5">
              <User className="w-3.5 h-3.5 text-indigo-400" />
              <span>2. Designated Organisation Owner (Executive Authority)</span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">
                  Owner Full Name <span className="text-rose-400">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={ownerName}
                  onChange={(e) => setOwnerName(e.target.value)}
                  placeholder="e.g. Dr. Arthur Vance"
                  className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">
                  Owner Work Email Address <span className="text-rose-400">*</span>
                </label>
                <input
                  type="email"
                  required
                  value={ownerEmail}
                  onChange={(e) => setOwnerEmail(e.target.value)}
                  placeholder="a.vance@stjude.org"
                  className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">
                Institutional Mission / Description (Optional)
              </label>
              <textarea
                rows={2}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Brief summary of institutional governance responsibilities..."
                className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
              />
            </div>
          </div>

          {/* Isolation Notice */}
          <div className="p-3.5 bg-indigo-950/40 border border-indigo-800/60 rounded-xl text-xs flex items-start gap-2.5 text-slate-300">
            <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
            <div>
              <span className="font-semibold text-slate-100">Zero-Trust Multi-Tenancy:</span>
              <p className="text-[11px] text-slate-400 mt-0.5 leading-relaxed">
                A cryptographically isolated tenant ID (e.g. <code>org-st-jude-multi-academy</code>) will be generated. The designated owner will receive full administrative authority to configure departments, invite colleagues, and trigger policy workflows.
              </p>
            </div>
          </div>

          {/* Submit Action */}
          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 px-4 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs sm:text-sm font-bold transition-all flex items-center justify-center gap-2 shadow-lg shadow-indigo-950/50 disabled:opacity-50"
          >
            {loading ? (
              <span>Provisioning Tenant Workspace...</span>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                <span>Create Organisation & Launch 7-Step Setup Wizard</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
};
