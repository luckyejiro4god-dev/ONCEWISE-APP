import { useState, useEffect } from 'react';
import { storage } from '../../services/storage';
import { Organisation, Membership, UserRole } from '../../types';
import { RoleBadge } from '../common/Badge';
import {
  Building2,
  Users,
  Shield,
  Layers,
  UserCheck,
  CheckCircle2,
  Lock,
  Mail,
  MapPin,
  Calendar
} from 'lucide-react';

export function OrganisationView() {
  const [org, setOrg] = useState<Organisation>(storage.getCurrentOrganisation());
  const [members, setMembers] = useState<Membership[]>(storage.getMemberships());
  const currentMember = storage.getCurrentMembership();
  const canManageUsers = storage.checkPermission('manage_users');

  useEffect(() => {
    const update = () => {
      setOrg(storage.getCurrentOrganisation());
      setMembers(storage.getMemberships());
    };
    update();
    return storage.subscribe(update);
  }, []);

  const roleHierarchy: { role: UserRole; desc: string; perms: string[] }[] = [
    {
      role: 'Platform Owner',
      desc: 'Global SaaS tenant oversight and security root.',
      perms: ['All system actions', 'Cross-tenant diagnostics', 'Billing']
    },
    {
      role: 'Organisation Owner',
      desc: 'Head of Institution (Principal, CEO) with full governance authority.',
      perms: ['Full tenant authority', 'Authorize restricted decisions', 'Manage admins']
    },
    {
      role: 'Organisation Administrator',
      desc: 'Governance Operations & Compliance Leaders.',
      perms: ['Manage users & roles', 'Configure departments', 'Trigger reviews']
    },
    {
      role: 'Decision Manager',
      desc: 'Department heads capturing and managing policy lifecycles.',
      perms: ['Capture decisions', 'Submit for review', 'Report implementation']
    },
    {
      role: 'Reviewer',
      desc: 'Board committee members and compliance auditors.',
      perms: ['Formally approve decisions', 'Verify implementation evidence', 'Clarify conflicts']
    },
    {
      role: 'Staff Viewer',
      desc: 'General faculty and employees with transparency access.',
      perms: ['Search institutional memory', 'Read active non-restricted policies']
    }
  ];

  return (
    <div className="space-y-6" id="organisation-view">
      {/* Header Banner */}
      <div className="bg-[#111726] rounded-xl p-5 sm:p-6 border border-slate-800 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-indigo-400 bg-indigo-950/70 border border-indigo-800/50 px-2.5 py-0.5 rounded-md">
              Tenant Administration
            </span>
            <span className="text-xs text-slate-400">• Multi-Tenant Isolation</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-100 mt-1 tracking-tight">
            {org.name}
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            {org.type} • {org.userCount} Members Enrolled • Established {new Date(org.createdAt).getFullYear()}
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs text-slate-300 bg-slate-900 border border-slate-800 px-3 py-2 rounded-lg">
          <Shield className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>Tenant Key: <strong className="font-mono text-indigo-300">{org.id}</strong></span>
        </div>
      </div>

      {/* Organisation Details & Departments */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Profile & Departments */}
        <div className="space-y-6">
          <div className="bg-[#111726] rounded-xl border border-slate-800 p-5 shadow-xs space-y-4">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
              <Building2 className="w-3.5 h-3.5 text-indigo-400" />
              <span>Organisation Profile</span>
            </h3>

            <div className="space-y-2.5 text-xs">
              <div className="flex justify-between py-1 border-b border-slate-800">
                <span className="text-slate-400">Legal Name</span>
                <span className="font-semibold text-slate-200">{org.name}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-800">
                <span className="text-slate-400">Sector / Type</span>
                <span className="font-semibold text-slate-200">{org.type}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-800">
                <span className="text-slate-400">Active Staff</span>
                <span className="font-semibold text-slate-200">{org.userCount} active users</span>
              </div>
              <div className="flex justify-between py-1">
                <span className="text-slate-400">Data Residency</span>
                <span className="font-semibold text-slate-200">EU-West (Isolated Firestore)</span>
              </div>
            </div>
          </div>

          {/* Departments */}
          <div className="bg-[#111726] rounded-xl border border-slate-800 p-5 shadow-xs space-y-3">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
              <Layers className="w-3.5 h-3.5 text-indigo-400" />
              <span>Registered Departments ({org.departments.length})</span>
            </h3>

            <div className="flex flex-wrap gap-1.5">
              {org.departments.map((dept, idx) => (
                <span
                  key={idx}
                  className="px-3 py-1.5 bg-slate-900 border border-slate-800 text-slate-300 rounded-lg text-xs font-medium"
                >
                  {dept}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Right 2 Columns: User Memberships & Role Matrix */}
        <div className="lg:col-span-2 space-y-6">
          {/* Members List */}
          <div className="bg-[#111726] rounded-xl border border-slate-800 shadow-xs overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-800 flex items-center justify-between">
              <div>
                <h3 className="text-sm font-semibold text-slate-100">Governance Directory & Memberships</h3>
                <p className="text-xs text-slate-400">Role-Based Access Control (RBAC) enforced per user</p>
              </div>
              <span className="text-xs text-indigo-300 font-semibold bg-indigo-950/70 border border-indigo-800/50 px-2.5 py-1 rounded-md">
                {members.length} Assigned Roles
              </span>
            </div>

            <div className="divide-y divide-slate-800">
              {members.map((member) => (
                <div key={member.id} className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-slate-900/50 transition-colors">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-full bg-slate-800 text-slate-200 border border-slate-700 flex items-center justify-center font-bold text-xs shrink-0">
                      {member.userName.charAt(0)}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h4 className="text-xs font-bold text-slate-100">{member.userName}</h4>
                        {member.userId === currentMember.userId && (
                          <span className="text-[10px] bg-indigo-950 border border-indigo-800/60 text-indigo-300 px-1.5 py-0.2 rounded font-bold">
                            Current Session
                          </span>
                        )}
                      </div>
                      <div className="text-[11px] text-slate-400 flex items-center gap-2 mt-0.5">
                        <span>{member.title}</span>
                        <span>•</span>
                        <span>{member.department}</span>
                        <span>•</span>
                        <span className="text-slate-500">{member.userEmail}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <RoleBadge role={member.role} />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Role Hierarchy Reference */}
          <div className="bg-[#111726] rounded-xl border border-slate-800 p-5 shadow-xs space-y-4">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
              <Shield className="w-3.5 h-3.5 text-indigo-400" />
              <span>Role Permissions Matrix</span>
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {roleHierarchy.map((r, idx) => (
                <div key={idx} className="p-3 bg-slate-900 rounded-lg border border-slate-800 text-xs space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-200">{r.role}</span>
                  </div>
                  <p className="text-[11px] text-slate-400">{r.desc}</p>
                  <div className="flex flex-wrap gap-1 pt-1">
                    {r.perms.map((p, pIdx) => (
                      <span key={pIdx} className="text-[10px] bg-slate-800 border border-slate-700 px-1.5 py-0.5 rounded text-slate-300">
                        {p}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
