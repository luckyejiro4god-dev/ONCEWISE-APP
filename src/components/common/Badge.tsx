import React from 'react';
import { DecisionStatus, ImplementationStatus, ConfidentialityLevel, UserRole } from '../../types';

interface BadgeProps {
  children?: React.ReactNode;
  variant?: 'default' | 'success' | 'warning' | 'danger' | 'info' | 'neutral' | 'purple';
  size?: 'sm' | 'md' | 'lg';
  className?: string;
  id?: string;
}

export function Badge({ children, variant = 'neutral', size = 'md', className = '', id }: BadgeProps) {
  const sizeClasses = {
    sm: 'px-2 py-0.5 text-xs',
    md: 'px-2.5 py-1 text-xs font-medium',
    lg: 'px-3 py-1.5 text-sm font-medium'
  }[size];

  const variantClasses = {
    default: 'bg-slate-800/80 text-slate-200 border border-slate-700',
    neutral: 'bg-slate-800/60 text-slate-300 border border-slate-700/80',
    success: 'bg-emerald-950/60 text-emerald-300 border border-emerald-800/60',
    warning: 'bg-amber-950/60 text-amber-300 border border-amber-800/60',
    danger: 'bg-rose-950/60 text-rose-300 border border-rose-800/60',
    info: 'bg-sky-950/60 text-sky-300 border border-sky-800/60',
    purple: 'bg-indigo-950/60 text-indigo-300 border border-indigo-800/60'
  }[variant];

  return (
    <span
      id={id}
      className={`inline-flex items-center whitespace-nowrap rounded-md font-sans transition-colors ${sizeClasses} ${variantClasses} ${className}`}
    >
      {children}
    </span>
  );
}

export function DecisionStatusBadge({ status, id }: { status: DecisionStatus; id?: string }) {
  switch (status) {
    case 'Active':
      return <Badge id={id} variant="success">Active</Badge>;
    case 'Implementation':
      return <Badge id={id} variant="warning">Implementation</Badge>;
    case 'Verification':
      return <Badge id={id} variant="info">Verification</Badge>;
    case 'Approved':
      return <Badge id={id} variant="info">Approved</Badge>;
    case 'Renewed':
      return <Badge id={id} variant="success">Renewed</Badge>;
    case 'Under Review':
      return <Badge id={id} variant="warning">Under Review</Badge>;
    case 'Submitted for Review':
      return <Badge id={id} variant="purple">Submitted for Review</Badge>;
    case 'Draft':
      return <Badge id={id} variant="neutral">Draft</Badge>;
    case 'Modified':
      return <Badge id={id} variant="info">Modified</Badge>;
    case 'Superseded':
      return <Badge id={id} variant="danger">Superseded</Badge>;
    case 'Expired':
      return <Badge id={id} variant="danger">Expired</Badge>;
    case 'Archived':
      return <Badge id={id} variant="neutral">Archived</Badge>;
    default:
      return <Badge id={id} variant="neutral">{status}</Badge>;
  }
}

export function ImplementationStatusBadge({ status, id }: { status: ImplementationStatus; id?: string }) {
  switch (status) {
    case 'Verified':
      return <Badge id={id} variant="success">✓ Verified</Badge>;
    case 'Reported Complete':
      return <Badge id={id} variant="warning">● Reported Complete (Unverified)</Badge>;
    case 'In Progress':
      return <Badge id={id} variant="info">In Progress</Badge>;
    case 'Pending':
      return <Badge id={id} variant="neutral">Pending</Badge>;
    case 'Rejected':
      return <Badge id={id} variant="danger">Rejected</Badge>;
    case 'Not Applicable':
      return <Badge id={id} variant="neutral">N/A</Badge>;
    default:
      return <Badge id={id} variant="neutral">{status}</Badge>;
  }
}

export function ConfidentialityBadge({ level, id }: { level: ConfidentialityLevel; id?: string }) {
  switch (level) {
    case 'Restricted':
      return <Badge id={id} variant="danger">🔒 Restricted</Badge>;
    case 'Internal':
      return <Badge id={id} variant="warning">🛡️ Internal</Badge>;
    case 'Normal':
      return <Badge id={id} variant="neutral">🌐 Normal</Badge>;
    default:
      return <Badge id={id} variant="neutral">{level}</Badge>;
  }
}

export function RoleBadge({ role, size = 'md', id }: { role: UserRole; size?: 'sm' | 'md' | 'lg'; id?: string }) {
  switch (role) {
    case 'Platform Owner':
      return <Badge id={id} size={size} variant="purple">Platform Owner</Badge>;
    case 'Organisation Owner':
      return <Badge id={id} size={size} variant="purple">Organisation Owner</Badge>;
    case 'Organisation Administrator':
      return <Badge id={id} size={size} variant="info">Admin</Badge>;
    case 'Decision Manager':
      return <Badge id={id} size={size} variant="success">Decision Manager</Badge>;
    case 'Reviewer':
      return <Badge id={id} size={size} variant="warning">Reviewer</Badge>;
    case 'Staff Viewer':
      return <Badge id={id} size={size} variant="neutral">Staff Viewer</Badge>;
    default:
      return <Badge id={id} size={size} variant="neutral">{role}</Badge>;
  }
}
