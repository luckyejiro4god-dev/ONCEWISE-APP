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
  category?: 'School' | 'SMB' | 'NGO' | 'Professional Association' | 'Other' | string;
  type?: string;
  country?: string;
  email?: string;
  ownerName?: string;
  ownerEmail?: string;
  capacity?: string;
  description?: string;
  departments: string[];
  userCount?: number;
  setupStep?: number;
  isSetupComplete?: boolean;
  timezone?: string;
  currency?: string;
  defaultReviewPeriodDays?: number;
  retentionPeriodYears?: number;
  legalEntityName?: string;
  legalName?: string;
  governanceModel?: string;
  brandingLogoUrl?: string;
  createdAt: string;
  updatedAt: string;
}

export type OrganisationMembership = Membership;

export interface UserInvitation {
  id: string;
  organisationId: string;
  email: string;
  name: string;
  role: UserRole;
  department: string;
  status: 'Pending' | 'Accepted' | 'Revoked';
  token: string;
  invitedBy: string;
  invitedAt: string;
  expiresAt: string;
}

export interface SecurityEvent {
  id: string;
  organisationId: string;
  type: string;
  description: string;
  severity: 'info' | 'warn' | 'critical';
  userId: string;
  userName: string;
  ipAddress?: string;
  timestamp: string;
  status: 'Allowed' | 'Blocked' | 'Enforced';
}

export interface DataDeletionRequest {
  id: string;
  organisationId: string;
  requestedBy: string;
  requestedAt: string;
  reason: string;
  status: 'Pending Approval' | 'In Grace Period' | 'Completed' | 'Cancelled';
  gracePeriodDays: number;
  targetExecutionDate: string;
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
  reviewDate?: string; // Optional: May have review date, or no review date
  expiryDate?: string; // Optional: May have expiry date, or no expiry date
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

export type NotificationType =
  | 'review_due'
  | 'review_30d'
  | 'review_7d'
  | 'review_1d'
  | 'review_overdue'
  | 'expiry_approaching'
  | 'expiry_30d'
  | 'expiry_7d'
  | 'expiry_1d'
  | 'expiry_expired'
  | 'implementation_pending'
  | 'conflict_flagged'
  | 'decision_approved';

export interface NotificationItem {
  id: string;
  organisationId: string;
  userId?: string;
  title: string;
  message: string;
  type: NotificationType;
  linkId?: string;
  linkType?: 'decision' | 'implementation' | 'conflict';
  createdAt: string;
  read: boolean;
  stage?: '30d' | '7d' | '1d' | 'overdue' | 'expired';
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
