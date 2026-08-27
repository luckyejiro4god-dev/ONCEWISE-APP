export type UserRole =
  | 'Platform Owner'
  | 'Organisation Owner'
  | 'Organisation Administrator'
  | 'Decision Manager'
  | 'Reviewer'
  | 'Staff Viewer';

export type DecisionStatus =
  | 'Draft'
  | 'Submitted for Review'
  | 'Approved'
  | 'Active'
  | 'Implementation'
  | 'Verification'
  | 'Under Review'
  | 'Renewed'
  | 'Modified'
  | 'Superseded'
  | 'Expired'
  | 'Archived';

export type ConfidentialityLevel = 'Normal' | 'Internal' | 'Restricted';

export type ImplementationStatus =
  | 'Pending'
  | 'In Progress'
  | 'Reported Complete'
  | 'Verified'
  | 'Rejected'
  | 'Not Applicable';

export type ConflictStatus = 'Active' | 'Confirmed' | 'Reviewed' | 'Dismissed' | 'Superseded' | 'Clarified';

export type ConflictResolutionAction =
  | 'CONFIRM_CONFLICT'
  | 'DISMISS_CONFLICT'
  | 'MARK_SUPERSEDED'
  | 'CREATE_CLARIFYING_DECISION';

export interface User {
  id: string;
  name: string;
  email: string;
  avatarUrl?: string;
}

export interface Organisation {
  id: string;
  name: string;
  slug: string;
  category: 'School' | 'SMB' | 'NGO' | 'Professional Association' | 'Other';
  description?: string;
  departments: string[];
  createdAt: string;
  updatedAt: string;
}

export interface Membership {
  id: string;
  userId: string;
  userName: string;
  userEmail: string;
  organisationId: string;
  role: UserRole;
  department: string;
  title: string;
  status: 'Active' | 'Suspended' | 'Invited';
}

export interface RelatedDocument {
  id: string;
  title: string;
  url?: string;
  referenceNumber?: string;
  type: string;
}

export interface LifecycleTransitionRecord {
  id: string;
  timestamp: string;
  userId: string;
  userName: string;
  userRole: UserRole;
  previousStatus: DecisionStatus;
  newStatus: DecisionStatus;
  reason: string;
  metadata?: {
    supersededById?: string;
    supersedesId?: string;
    newReviewDate?: string;
    versionCreated?: number;
  };
}

export interface Decision {
  id: string;
  organisationId: string;
  title: string;
  summary: string;
  detailedContext: string;
  reasonForDecision: string;
  category: string;
  department: string;
  decisionOwner: string;
  approvingAuthority: string;
  decisionDate: string;
  effectiveDate: string;
  reviewDate: string;
  expiryDate?: string;
  affectedDepartments: string[];
  affectedRoles: string[];
  affectedGroups: string[];
  relatedDocuments?: RelatedDocument[];
  confidentialityLevel: ConfidentialityLevel;
  status: DecisionStatus;
  version: number;
  supersededBy?: string; // ID of new decision
  supersedes?: string; // ID of old decision
  createdAt: string;
  updatedAt: string;
  createdBy: string;
  versionHistory?: DecisionVersion[];
  lifecycleTransitions?: LifecycleTransitionRecord[];
}

export interface DecisionVersion {
  version: number;
  modifiedAt: string;
  modifiedBy: string;
  changeSummary: string;
  snapshot: Partial<Decision>;
}

export interface ImplementationItem {
  id: string;
  decisionId: string;
  decisionTitle?: string;
  organisationId: string;
  description: string;
  responsibleDepartment: string;
  responsibleRole: string;
  dueDate: string;
  evidenceType: string;
  status: ImplementationStatus;
  reportedBy?: string;
  reportedDate?: string;
  verifiedBy?: string;
  verifiedDate?: string;
  evidenceNotes?: string;
  evidenceUrl?: string;
  verificationNotes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ConflictRecord {
  id: string;
  organisationId: string;
  decisionIdA: string;
  decisionIdB: string;
  decisionTitleA: string;
  decisionTitleB: string;
  conflictType:
    | 'Contradictory Instructions'
    | 'Conflicting Dates'
    | 'Conflicting Responsibilities'
    | 'Rule Value Mismatch'
    | 'Overlapping Scope'
    | 'Same Subject Modification'
    | 'Numerical Discrepancy';
  description: string;
  statementA?: string;
  statementB?: string;
  dateA?: string;
  dateB?: string;
  effectiveDateA?: string;
  effectiveDateB?: string;
  authorityA?: string;
  authorityB?: string;
  statusA?: DecisionStatus;
  statusB?: DecisionStatus;
  severity: 'High' | 'Medium' | 'Low';
  status: ConflictStatus;
  detectedAt: string;
  reviewedBy?: string;
  reviewedByRole?: string;
  resolutionNotes?: string;
  resolutionAction?: ConflictResolutionAction;
  supersededDecisionId?: string;
  clarifyingDecisionId?: string;
  resolvedAt?: string;
}

export interface AuditLogEntry {
  id: string;
  organisationId: string;
  userId: string;
  userName: string;
  userRole: string;
  action:
    | 'LOGIN'
    | 'DECISION_CREATE'
    | 'DECISION_EDIT'
    | 'DECISION_SUBMIT'
    | 'DECISION_APPROVE'
    | 'DECISION_REJECT'
    | 'DECISION_ACTIVATE'
    | 'DECISION_IMPLEMENT'
    | 'DECISION_VERIFY'
    | 'DECISION_REVIEW'
    | 'DECISION_RENEW'
    | 'DECISION_MODIFY'
    | 'DECISION_SUPERSEDE'
    | 'DECISION_EXPIRE'
    | 'DECISION_ARCHIVE'
    | 'IMPLEMENTATION_CREATE'
    | 'IMPLEMENTATION_REPORT'
    | 'IMPLEMENTATION_VERIFY'
    | 'CONFLICT_DETECTED'
    | 'CONFLICT_CONFIRMED'
    | 'CONFLICT_DISMISSED'
    | 'CONFLICT_SUPERSEDED'
    | 'CONFLICT_CLARIFIED'
    | 'USER_CREATE'
    | 'USER_ROLE_CHANGE'
    | 'PERMISSION_CHANGE'
    | 'CONFIDENTIALITY_ACCESS';
  targetType: 'Decision' | 'ImplementationItem' | 'User' | 'Membership' | 'Conflict' | 'Organisation';
  targetId?: string;
  targetTitle?: string;
  details: string;
  timestamp: string;
}

export interface NotificationItem {
  id: string;
  organisationId: string;
  userId?: string;
  title: string;
  message: string;
  type: 'review_due' | 'implementation_pending' | 'conflict_flagged' | 'decision_approved' | 'expiry_approaching';
  linkId?: string;
  linkType?: 'decision' | 'implementation' | 'conflict';
  createdAt: string;
  read: boolean;
}

export interface GroundedEvidenceCitation {
  decisionId: string;
  title: string;
  category: string;
  department: string;
  approvingAuthority: string;
  decisionDate: string;
  effectiveDate: string;
  reasonForDecision: string;
  excerpt: string;
}

export interface AiAskResponse {
  answer: string;
  foundVerifiedInfo: boolean;
  evidenceUsed: GroundedEvidenceCitation[];
}
