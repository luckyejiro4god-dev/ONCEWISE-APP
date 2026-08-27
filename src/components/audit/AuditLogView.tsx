import { useState, useEffect } from 'react';
import { storage } from '../../services/storage';
import { AuditLogEntry } from '../../types';
import { RoleBadge } from '../common/Badge';
import {
  FileSpreadsheet,
  Search,
  Filter,
  Shield,
  Lock,
  Download,
  Calendar,
  UserCheck
} from 'lucide-react';

export function AuditLogView() {
  const [logs, setLogs] = useState<AuditLogEntry[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [actionFilter, setActionFilter] = useState('ALL');
  const org = storage.getCurrentOrganisation();

  useEffect(() => {
    const update = () => {
      setLogs(storage.getAuditLogs());
    };
    update();
    return storage.subscribe(update);
  }, []);

  const actionTypes = Array.from(new Set(logs.map((l) => l.action)));

  const filteredLogs = logs.filter((l) => {
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      const match =
        l.userName.toLowerCase().includes(q) ||
        l.targetTitle.toLowerCase().includes(q) ||
        l.details.toLowerCase().includes(q) ||
        l.targetId.toLowerCase().includes(q) ||
        l.action.toLowerCase().includes(q);
      if (!match) return false;
    }
    if (actionFilter !== 'ALL' && l.action !== actionFilter) return false;
    return true;
  });

  const exportAuditCsv = () => {
    const headers = ['ID', 'Timestamp', 'User', 'Role', 'Action', 'Target Type', 'Target ID', 'Target Title', 'Details'];
    const rows = filteredLogs.map((l) => [
      l.id,
      l.timestamp,
      `"${l.userName}"`,
      `"${l.userRole}"`,
      l.action,
      l.targetType,
      l.targetId,
      `"${l.targetTitle.replace(/"/g, '""')}"`,
      `"${l.details.replace(/"/g, '""')}"`
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `oncewise_audit_${org.id}_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    link.remove();
  };

  const getActionBadgeColor = (action: string) => {
    if (action.includes('APPROVE') || action.includes('VERIFY')) {
      return 'bg-emerald-950/70 text-emerald-300 border-emerald-800/60';
    }
    if (action.includes('SUPERSEDE') || action.includes('REJECT')) {
      return 'bg-rose-950/70 text-rose-300 border-rose-800/60';
    }
    if (action.includes('REPORT') || action.includes('REVIEW')) {
      return 'bg-amber-950/70 text-amber-300 border-amber-800/60';
    }
    return 'bg-slate-800 text-slate-300 border-slate-700';
  };

  return (
    <div className="space-y-6" id="audit-log-view">
      {/* Header */}
      <div className="bg-[#111726] rounded-xl p-5 sm:p-6 border border-slate-800 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-300 bg-slate-800 border border-slate-700 px-2.5 py-0.5 rounded-md flex items-center gap-1">
              <Lock className="w-3.5 h-3.5 text-slate-400" /> Immutable Audit Trail
            </span>
            <span className="text-xs text-slate-400">• Cryptographic Ledger Security</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-100 mt-1 tracking-tight">
            Institutional Audit Log
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1 max-w-2xl">
            Every creation, status modification, verification sign-off, and supersession is permanently logged with complete user attribution and timestamp.
          </p>
        </div>

        <button
          id="export-audit-btn"
          onClick={exportAuditCsv}
          className="flex items-center gap-1.5 px-3.5 py-2 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 rounded-lg text-xs font-semibold transition-colors shrink-0"
        >
          <Download className="w-4 h-4" />
          <span>Export Audit CSV</span>
        </button>
      </div>

      {/* Filter Bar */}
      <div className="bg-[#111726] rounded-xl p-4 border border-slate-800 shadow-xs flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search audit trail by user, action details, target title, or ID..."
            className="w-full pl-9 pr-4 py-2 text-xs bg-slate-900 border border-slate-700 text-slate-200 placeholder-slate-500 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>

        <select
          value={actionFilter}
          onChange={(e) => setActionFilter(e.target.value)}
          className="px-3 py-2 text-xs bg-slate-900 border border-slate-700 text-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 font-medium"
        >
          <option value="ALL">All Actions ({logs.length})</option>
          {actionTypes.map((a) => (
            <option key={a} value={a}>{a}</option>
          ))}
        </select>
      </div>

      {/* Audit Log Table */}
      <div className="bg-[#111726] rounded-xl border border-slate-800 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-900 border-b border-slate-800 text-slate-400 font-bold uppercase tracking-wider text-[10px]">
              <tr>
                <th className="py-3 px-4">Timestamp</th>
                <th className="py-3 px-4">User & Role</th>
                <th className="py-3 px-4">Action</th>
                <th className="py-3 px-4">Target Entity</th>
                <th className="py-3 px-4">Audit Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800 font-sans">
              {filteredLogs.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-12 text-center text-slate-500 text-xs">
                    No audit records matching search parameters.
                  </td>
                </tr>
              ) : (
                filteredLogs.map((log) => (
                  <tr key={log.id} className="hover:bg-slate-900/60 transition-colors">
                    <td className="py-3.5 px-4 whitespace-nowrap text-slate-400 font-mono text-[11px]">
                      {new Date(log.timestamp).toLocaleString()}
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <div className="font-semibold text-slate-200">{log.userName}</div>
                      <div className="mt-0.5">
                        <RoleBadge role={log.userRole} size="sm" />
                      </div>
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <span className={`px-2 py-1 rounded text-[10px] font-bold border font-mono ${getActionBadgeColor(log.action)}`}>
                        {log.action}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 min-w-[180px]">
                      <span className="text-[10px] font-mono text-slate-400 block">{log.targetType} • {log.targetId}</span>
                      <span className="font-medium text-slate-200 block truncate max-w-xs">{log.targetTitle}</span>
                    </td>
                    <td className="py-3.5 px-4 text-slate-300 leading-relaxed max-w-md">
                      {log.details}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
