import React, { useState } from 'react';
import {
  Building2,
  Layers,
  UserPlus,
  Shield,
  FileCheck2,
  Lock,
  CheckCircle2,
  ChevronRight,
  ChevronLeft,
  Plus,
  Trash2,
  Sparkles,
  AlertTriangle,
  Send,
  HelpCircle
} from 'lucide-react';
import { Organisation, UserRole, ConfidentialityLevel } from '../../types';
import { storage } from '../../services/storage';

interface SetupWizardProps {
  organisation: Organisation;
  onComplete: () => void;
  onDismiss: () => void;
}

export const SetupWizard: React.FC<SetupWizardProps> = ({
  organisation,
  onComplete,
  onDismiss
}) => {
  const [currentStep, setCurrentStep] = useState<number>(organisation.setupStep || 1);

  // Step 1: Profile
  const [orgName, setOrgName] = useState(organisation.name);
  const [country, setCountry] = useState(organisation.country || 'United Kingdom');
  const [sector, setSector] = useState(organisation.type || 'Enterprise');
  const [timezone, setTimezone] = useState(organisation.timezone || 'Europe/London (UTC+0)');
  const [currency, setCurrency] = useState(organisation.currency || 'GBP (£)');

  // Step 2: Departments
  const [departments, setDepartments] = useState<string[]>(
    organisation.departments.length > 0
      ? organisation.departments
      : ['Administration', 'Governance & Compliance', 'Operations', 'Finance', 'Academic']
  );
  const [newDept, setNewDept] = useState('');

  // Step 3 & 4: Users & Roles
  const [invitedUsers, setInvitedUsers] = useState<
    { name: string; email: string; department: string; role: UserRole }[]
  >([
    {
      name: 'Operations Lead',
      email: `ops@${organisation.slug || 'company'}.org`,
      department: departments[0] || 'Administration',
      role: 'Organisation Administrator'
    },
    {
      name: 'Policy Coordinator',
      email: `policy@${organisation.slug || 'company'}.org`,
      department: departments[1] || 'Operations',
      role: 'Decision Manager'
    }
  ]);
  const [newUserName, setNewUserName] = useState('');
  const [newUserEmail, setNewUserEmail] = useState('');
  const [newUserDept, setNewUserDept] = useState(departments[0] || 'Administration');
  const [newUserRole, setNewUserRole] = useState<UserRole>('Decision Manager');

  // Step 5: Confidentiality
  const [defaultConfidentiality, setDefaultConfidentiality] = useState<ConfidentialityLevel>('Normal');
  const [restrictedGateEnabled, setRestrictedGateEnabled] = useState(true);

  // Step 6: Inaugural Decision
  const [decisionTitle, setDecisionTitle] = useState('Foundational Institutional Governance Framework');
  const [decisionSummary, setDecisionSummary] = useState(
    'Establish formal decision recording standards, cross-departmental implementation tracking, and periodic policy renewal protocols.'
  );
  const [decisionCategory, setDecisionCategory] = useState('Governance & Compliance');
  const [decisionDepartment, setDecisionDepartment] = useState(departments[0] || 'Administration');

  // Step 7: Security Settings
  const [retentionYears, setRetentionYears] = useState(organisation.retentionPeriodYears || 7);
  const [sessionTimeoutMins, setSessionTimeoutMins] = useState(60);
  const [strictDenyActive, setStrictDenyActive] = useState(true);

  const totalSteps = 7;

  const handleAddDept = () => {
    if (newDept.trim() && !departments.includes(newDept.trim())) {
      setDepartments([...departments, newDept.trim()]);
      setNewDept('');
    }
  };

  const handleRemoveDept = (deptToRemove: string) => {
    if (departments.length <= 1) return;
    setDepartments(departments.filter((d) => d !== deptToRemove));
  };

  const handleAddUser = () => {
    if (newUserName.trim() && newUserEmail.trim()) {
      setInvitedUsers([
        ...invitedUsers,
        {
          name: newUserName.trim(),
          email: newUserEmail.trim(),
          department: newUserDept,
          role: newUserRole
        }
      ]);
      setNewUserName('');
      setNewUserEmail('');
    }
  };

  const handleRemoveUser = (index: number) => {
    setInvitedUsers(invitedUsers.filter((_, idx) => idx !== index));
  };

  const handleSaveStep = (stepNumber: number) => {
    // Persist changes at each step
    storage.updateOrganisation(organisation.id, {
      name: orgName,
      country,
      type: sector,
      timezone,
      currency,
      departments,
      retentionPeriodYears: retentionYears,
      setupStep: stepNumber
    });
  };

  const handleNext = () => {
    handleSaveStep(currentStep + 1);
    if (currentStep < totalSteps) {
      setCurrentStep(currentStep + 1);
    } else {
      handleFinalize();
    }
  };

  const handlePrev = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleFinalize = () => {
    // 1. Issue invitations
    invitedUsers.forEach((u) => {
      try {
        storage.createInvitation({
          name: u.name,
          email: u.email,
          department: u.department,
          role: u.role,
          organisationId: organisation.id
        });
      } catch (e) {
        console.error('Failed to create invite in wizard:', e);
      }
    });

    // 2. Create inaugural decision if title is provided
    if (decisionTitle.trim()) {
      try {
        storage.createDecision({
          title: decisionTitle.trim(),
          summary: decisionSummary.trim(),
          detailedContext:
            'Inaugural governance policy drafted during organization onboarding to formalize decision lifecycle operations.',
          reasonForDecision:
            'To maintain transparent institutional memory and ensure statutory compliance across all departments.',
          category: decisionCategory,
          department: decisionDepartment,
          decisionOwner: organisation.ownerName || 'Organisation Owner',
          approvingAuthority: 'Executive Board',
          decisionDate: new Date().toISOString().split('T')[0],
          effectiveDate: new Date().toISOString().split('T')[0],
          reviewDate: new Date(Date.now() + 365 * 86400000).toISOString().split('T')[0],
          affectedDepartments: departments,
          affectedRoles: ['All Leadership', 'Department Heads'],
          affectedGroups: ['Staff'],
          confidentialityLevel: defaultConfidentiality,
          status: 'Active',
          organisationId: organisation.id
        });
      } catch (e) {
        console.error('Failed to create inaugural decision in wizard:', e);
      }
    }

    // 3. Mark setup complete
    storage.updateSetupProgress(organisation.id, 7, true);
    onComplete();
  };

  const progressPercent = Math.round((currentStep / totalSteps) * 100);

  const stepTitles = [
    'Organisation Profile',
    'Department Structure',
    'User Directory',
    'Role Assignments',
    'Confidentiality Gates',
    'Inaugural Decision',
    'Security Guardrails'
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
      <div className="bg-[#111726] border border-slate-800 rounded-2xl w-full max-w-3xl shadow-2xl overflow-hidden text-slate-100 flex flex-col max-h-[92vh]">
        {/* Wizard Header with Progress */}
        <div className="p-5 sm:p-6 border-b border-slate-800 bg-slate-900/80">
          <div className="flex items-center justify-between gap-4 mb-4">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-mono uppercase tracking-wider text-indigo-400 bg-indigo-950 px-2 py-0.5 rounded border border-indigo-800/60 font-bold">
                  Step {currentStep} of {totalSteps}
                </span>
                <span className="text-xs text-slate-400 font-semibold">• {stepTitles[currentStep - 1]}</span>
              </div>
              <h2 className="text-lg sm:text-xl font-bold text-slate-100 mt-1 tracking-tight">
                Setup Wizard: {organisation.name}
              </h2>
            </div>

            <button
              onClick={onDismiss}
              className="text-xs text-slate-400 hover:text-slate-200 px-3 py-1.5 rounded-lg border border-slate-800 hover:bg-slate-800 transition-colors"
            >
              Save & Exit to Dashboard
            </button>
          </div>

          {/* Progress Bar */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-[11px] text-slate-400">
              <span>Onboarding Progress</span>
              <span className="font-mono text-indigo-300 font-bold">{progressPercent}%</span>
            </div>
            <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
              <div
                className="bg-gradient-to-r from-indigo-500 to-emerald-500 h-full transition-all duration-300 rounded-full"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>
        </div>

        {/* Wizard Step Body */}
        <div className="p-5 sm:p-6 overflow-y-auto flex-1 space-y-5">
          {/* STEP 1: Profile */}
          {currentStep === 1 && (
            <div className="space-y-4">
              <div className="p-4 bg-slate-900/90 rounded-xl border border-slate-800 flex items-start gap-3">
                <Building2 className="w-5 h-5 text-indigo-400 shrink-0 mt-0.5" />
                <div className="text-xs text-slate-300">
                  <span className="font-semibold text-slate-100">Step 1: Confirm Institutional Identity</span>
                  <p className="text-slate-400 mt-0.5">
                    Define baseline metadata for <strong>{organisation.name}</strong>, including jurisdictional country, sector, and default operational timezone.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">Organisation Name</label>
                  <input
                    type="text"
                    value={orgName}
                    onChange={(e) => setOrgName(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-xs text-slate-100 focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">Sector / Type</label>
                  <input
                    type="text"
                    value={sector}
                    onChange={(e) => setSector(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-xs text-slate-100 focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">Jurisdiction / Country</label>
                  <input
                    type="text"
                    value={country}
                    onChange={(e) => setCountry(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-xs text-slate-100 focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">Operational Timezone</label>
                  <select
                    value={timezone}
                    onChange={(e) => setTimezone(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-xs text-slate-100 focus:ring-2 focus:ring-indigo-500"
                  >
                    <option value="Europe/London (UTC+0)">Europe/London (UTC+0)</option>
                    <option value="America/New_York (UTC-5)">America/New_York (UTC-5)</option>
                    <option value="America/Los_Angeles (UTC-8)">America/Los_Angeles (UTC-8)</option>
                    <option value="Europe/Paris (UTC+1)">Europe/Paris (UTC+1)</option>
                    <option value="Asia/Singapore (UTC+8)">Asia/Singapore (UTC+8)</option>
                    <option value="Australia/Sydney (UTC+10)">Australia/Sydney (UTC+10)</option>
                  </select>
                </div>
              </div>
            </div>
          )}

          {/* STEP 2: Departments */}
          {currentStep === 2 && (
            <div className="space-y-4">
              <div className="p-4 bg-slate-900/90 rounded-xl border border-slate-800 flex items-start gap-3">
                <Layers className="w-5 h-5 text-indigo-400 shrink-0 mt-0.5" />
                <div className="text-xs text-slate-300">
                  <span className="font-semibold text-slate-100">Step 2: Departmental & Operational Units</span>
                  <p className="text-slate-400 mt-0.5">
                    Decisions and implementation deliverables will be tagged and filtered across these departments.
                  </p>
                </div>
              </div>

              <div className="flex gap-2">
                <input
                  type="text"
                  value={newDept}
                  onChange={(e) => setNewDept(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddDept())}
                  placeholder="e.g. Clinical Governance, Procurement, ICT..."
                  className="flex-1 px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-xs text-slate-100 placeholder-slate-500 focus:ring-2 focus:ring-indigo-500"
                />
                <button
                  type="button"
                  onClick={handleAddDept}
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-xs font-semibold flex items-center gap-1"
                >
                  <Plus className="w-4 h-4" /> Add Unit
                </button>
              </div>

              <div className="space-y-2">
                <label className="block text-xs font-medium text-slate-400">
                  Registered Departments ({departments.length})
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {departments.map((dept, idx) => (
                    <div
                      key={idx}
                      className="p-2.5 bg-slate-900 border border-slate-800 rounded-lg flex items-center justify-between text-xs text-slate-200"
                    >
                      <span className="font-medium">{dept}</span>
                      {departments.length > 1 && (
                        <button
                          type="button"
                          onClick={() => handleRemoveDept(dept)}
                          className="text-slate-500 hover:text-rose-400 p-1"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* STEP 3 & 4: Invite Users & Role Assignments */}
          {(currentStep === 3 || currentStep === 4) && (
            <div className="space-y-4">
              <div className="p-4 bg-slate-900/90 rounded-xl border border-slate-800 flex items-start gap-3">
                <UserPlus className="w-5 h-5 text-indigo-400 shrink-0 mt-0.5" />
                <div className="text-xs text-slate-300">
                  <span className="font-semibold text-slate-100">
                    {currentStep === 3 ? 'Step 3: User Directory & Invitations' : 'Step 4: Role-Based Access Control (RBAC)'}
                  </span>
                  <p className="text-slate-400 mt-0.5">
                    {currentStep === 3
                      ? 'Add key team members who will participate in governance decisions.'
                      : 'Map each user to their appropriate role in the 5-tier governance hierarchy.'}
                  </p>
                </div>
              </div>

              <div className="p-4 bg-slate-900/60 rounded-xl border border-slate-800 space-y-3">
                <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider">
                  Add Team Member to Invitation List
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] text-slate-400 mb-1">Full Name</label>
                    <input
                      type="text"
                      value={newUserName}
                      onChange={(e) => setNewUserName(e.target.value)}
                      placeholder="e.g. Arthur Pendelton"
                      className="w-full px-3 py-1.5 bg-slate-900 border border-slate-700 rounded-lg text-xs text-slate-100"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-slate-400 mb-1">Work Email</label>
                    <input
                      type="email"
                      value={newUserEmail}
                      onChange={(e) => setNewUserEmail(e.target.value)}
                      placeholder="e.g. a.pendelton@org.edu"
                      className="w-full px-3 py-1.5 bg-slate-900 border border-slate-700 rounded-lg text-xs text-slate-100"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-slate-400 mb-1">Department</label>
                    <select
                      value={newUserDept}
                      onChange={(e) => setNewUserDept(e.target.value)}
                      className="w-full px-3 py-1.5 bg-slate-900 border border-slate-700 rounded-lg text-xs text-slate-100"
                    >
                      {departments.map((d) => (
                        <option key={d} value={d}>
                          {d}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] text-slate-400 mb-1">Assigned Role</label>
                    <select
                      value={newUserRole}
                      onChange={(e) => setNewUserRole(e.target.value as UserRole)}
                      className="w-full px-3 py-1.5 bg-slate-900 border border-slate-700 rounded-lg text-xs text-slate-100"
                    >
                      <option value="Organisation Administrator">Organisation Administrator</option>
                      <option value="Decision Manager">Decision Manager</option>
                      <option value="Reviewer">Reviewer</option>
                      <option value="Staff Viewer">Staff Viewer</option>
                    </select>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleAddUser}
                  className="px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-xs font-semibold flex items-center gap-1.5"
                >
                  <Plus className="w-3.5 h-3.5" /> Add to Queue
                </button>
              </div>

              {/* Invited Users List */}
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs text-slate-400">
                  <span>Queued Invitations ({invitedUsers.length})</span>
                </div>
                <div className="space-y-1.5">
                  {invitedUsers.map((u, idx) => (
                    <div
                      key={idx}
                      className="p-3 bg-slate-900 border border-slate-800 rounded-lg flex items-center justify-between text-xs"
                    >
                      <div>
                        <div className="font-semibold text-slate-200">{u.name}</div>
                        <div className="text-[11px] text-slate-400">
                          {u.email} • {u.department}
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="px-2 py-0.5 rounded bg-indigo-950 text-indigo-300 border border-indigo-800 text-[10px] font-semibold">
                          {u.role}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleRemoveUser(idx)}
                          className="text-slate-500 hover:text-rose-400 p-1"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* STEP 5: Confidentiality Gates */}
          {currentStep === 5 && (
            <div className="space-y-4">
              <div className="p-4 bg-slate-900/90 rounded-xl border border-slate-800 flex items-start gap-3">
                <Lock className="w-5 h-5 text-indigo-400 shrink-0 mt-0.5" />
                <div className="text-xs text-slate-300">
                  <span className="font-semibold text-slate-100">Step 5: Record Confidentiality & Access Levels</span>
                  <p className="text-slate-400 mt-0.5">
                    Define default sensitivity for captured policies and enforce executive-only access on restricted records.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div
                  onClick={() => setDefaultConfidentiality('Normal')}
                  className={`p-4 rounded-xl border cursor-pointer transition-all ${
                    defaultConfidentiality === 'Normal'
                      ? 'bg-indigo-950/60 border-indigo-500 text-white'
                      : 'bg-slate-900 border-slate-800 text-slate-300 hover:border-slate-700'
                  }`}
                >
                  <div className="font-bold text-xs">Normal (Transparent)</div>
                  <p className="text-[11px] text-slate-400 mt-1">
                    Visible across the entire organisation, including all enrolled Staff Viewers.
                  </p>
                </div>

                <div
                  onClick={() => setDefaultConfidentiality('Internal')}
                  className={`p-4 rounded-xl border cursor-pointer transition-all ${
                    defaultConfidentiality === 'Internal'
                      ? 'bg-indigo-950/60 border-indigo-500 text-white'
                      : 'bg-slate-900 border-slate-800 text-slate-300 hover:border-slate-700'
                  }`}
                >
                  <div className="font-bold text-xs">Internal (Leadership)</div>
                  <p className="text-[11px] text-slate-400 mt-1">
                    Accessible to Decision Managers, Reviewers, and Administrators.
                  </p>
                </div>

                <div
                  onClick={() => setDefaultConfidentiality('Restricted')}
                  className={`p-4 rounded-xl border cursor-pointer transition-all ${
                    defaultConfidentiality === 'Restricted'
                      ? 'bg-indigo-950/60 border-indigo-500 text-white'
                      : 'bg-slate-900 border-slate-800 text-slate-300 hover:border-slate-700'
                  }`}
                >
                  <div className="font-bold text-xs">Restricted (Executive)</div>
                  <p className="text-[11px] text-slate-400 mt-1">
                    Strictly sealed to Organisation Owners and Administrators only.
                  </p>
                </div>
              </div>

              <div className="p-3.5 bg-slate-900 rounded-xl border border-slate-800 flex items-center justify-between text-xs">
                <div>
                  <div className="font-semibold text-slate-200">Enforce Field-Level Restricted Record Gate</div>
                  <div className="text-[11px] text-slate-400">
                    Reject Firestore queries for Restricted items if user role is below Administrator
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={restrictedGateEnabled}
                  onChange={(e) => setRestrictedGateEnabled(e.target.checked)}
                  className="w-4 h-4 rounded text-indigo-600 bg-slate-800 border-slate-700"
                />
              </div>
            </div>
          )}

          {/* STEP 6: Inaugural Decision */}
          {currentStep === 6 && (
            <div className="space-y-4">
              <div className="p-4 bg-slate-900/90 rounded-xl border border-slate-800 flex items-start gap-3">
                <FileCheck2 className="w-5 h-5 text-indigo-400 shrink-0 mt-0.5" />
                <div className="text-xs text-slate-300">
                  <span className="font-semibold text-slate-100">Step 6: Capture Inaugural Governance Decision</span>
                  <p className="text-slate-400 mt-0.5">
                    Start your institutional memory trail with an initial foundational policy.
                  </p>
                </div>
              </div>

              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">Decision Title</label>
                  <input
                    type="text"
                    value={decisionTitle}
                    onChange={(e) => setDecisionTitle(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-xs text-slate-100"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">Summary & Rationale</label>
                  <textarea
                    rows={2}
                    value={decisionSummary}
                    onChange={(e) => setDecisionSummary(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-xs text-slate-100 resize-none"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1">Category</label>
                    <input
                      type="text"
                      value={decisionCategory}
                      onChange={(e) => setDecisionCategory(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-xs text-slate-100"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1">Lead Department</label>
                    <select
                      value={decisionDepartment}
                      onChange={(e) => setDecisionDepartment(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-xs text-slate-100"
                    >
                      {departments.map((d) => (
                        <option key={d} value={d}>
                          {d}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* STEP 7: Security Guardrails */}
          {currentStep === 7 && (
            <div className="space-y-4">
              <div className="p-4 bg-slate-900/90 rounded-xl border border-slate-800 flex items-start gap-3">
                <Shield className="w-5 h-5 text-indigo-400 shrink-0 mt-0.5" />
                <div className="text-xs text-slate-300">
                  <span className="font-semibold text-slate-100">Step 7: Security Guardrails & Retention Policy</span>
                  <p className="text-slate-400 mt-0.5">
                    Configure statutory compliance retention limits and finalize tenant initialization.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">
                    Statutory Data Retention Period (Years)
                  </label>
                  <select
                    value={retentionYears}
                    onChange={(e) => setRetentionYears(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-xs text-slate-100"
                  >
                    <option value={1}>1 Year</option>
                    <option value={3}>3 Years</option>
                    <option value={5}>5 Years</option>
                    <option value={7}>7 Years (Statutory Standard)</option>
                    <option value={10}>10 Years (Statutory Maximum)</option>
                    <option value={99}>Indefinite / Permanent Retention</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">
                    Inactivity Session Guard (Minutes)
                  </label>
                  <select
                    value={sessionTimeoutMins}
                    onChange={(e) => setSessionTimeoutMins(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-xs text-slate-100"
                  >
                    <option value={15}>15 Minutes</option>
                    <option value={30}>30 Minutes</option>
                    <option value={60}>60 Minutes</option>
                    <option value={120}>120 Minutes</option>
                  </select>
                </div>
              </div>

              <div className="p-4 bg-emerald-950/40 border border-emerald-800/60 rounded-xl space-y-2 text-xs">
                <div className="flex items-center gap-2 text-emerald-400 font-bold">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Zero-Trust Tenancy Ready</span>
                </div>
                <p className="text-slate-300 leading-relaxed">
                  Your tenant partition <code>{organisation.id}</code> is protected with multi-tenant Firestore security rules, append-only audit logging, and role-based access control.
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Wizard Footer Controls */}
        <div className="p-4 sm:p-5 bg-slate-900/90 border-t border-slate-800 flex items-center justify-between">
          <button
            type="button"
            onClick={handlePrev}
            disabled={currentStep === 1}
            className="px-4 py-2 text-xs font-semibold text-slate-300 hover:text-white disabled:opacity-30 flex items-center gap-1"
          >
            <ChevronLeft className="w-4 h-4" /> Back
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleNext}
              className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 shadow-sm"
            >
              {currentStep === totalSteps ? (
                <>
                  <Sparkles className="w-4 h-4" />
                  <span>Complete Setup & Enter Workspace</span>
                </>
              ) : (
                <>
                  <span>Continue</span>
                  <ChevronRight className="w-4 h-4" />
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
