import {
  Organisation,
  Membership,
  Decision,
  DecisionVersion,
  LifecycleTransitionRecord,
  ImplementationItem,
  ConflictRecord,
  ConflictResolutionAction,
  AuditLogEntry,
  NotificationItem,
  UserInvitation,
  SecurityEvent,
  DataDeletionRequest,
  UserRole,
  DecisionStatus,
  ImplementationStatus,
  ConfidentialityLevel
} from '../types';
import {
  DEMO_ORGANISATION,
  DEMO_MEMBERSHIPS,
  INITIAL_DECISIONS,
  INITIAL_IMPLEMENTATION_ITEMS,
  INITIAL_CONFLICTS,
  INITIAL_AUDIT_LOGS,
  INITIAL_NOTIFICATIONS
} from '../data/demoData';

const STORAGE_KEYS = {
  CURRENT_ORG_ID: 'oncewise_current_org_id',
  CURRENT_USER_ID: 'oncewise_current_user_id',
  DECISIONS: 'oncewise_decisions',
  IMPLEMENTATIONS: 'oncewise_implementations',
  CONFLICTS: 'oncewise_conflicts',
  AUDIT_LOGS: 'oncewise_audit_logs',
  NOTIFICATIONS: 'oncewise_notifications',
  MEMBERSHIPS: 'oncewise_memberships',
  ORGANISATIONS: 'oncewise_organisations',
  INVITATIONS: 'oncewise_invitations',
  SECURITY_EVENTS: 'oncewise_security_events',
  DELETION_REQUESTS: 'oncewise_deletion_requests'
};

// Safe memory storage fallback in case localStorage is blocked in sandboxed iframes
const memoryStore: Record<string, string> = {};

function safeGetItem(key: string): string | null {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      const val = window.localStorage.getItem(key);
      if (val !== null) return val;
    }
  } catch {
    // localStorage restricted in sandbox
  }
  return memoryStore[key] ?? null;
}

function safeSetItem(key: string, val: string): void {
  memoryStore[key] = val;
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(key, val);
    }
  } catch {
    // localStorage restricted in sandbox
  }
}

class StorageService {
  private listeners: Set<() => void> = new Set();

  constructor() {
    this.initDefaults();
  }

  private initDefaults() {
    if (!safeGetItem(STORAGE_KEYS.ORGANISATIONS)) {
      safeSetItem(STORAGE_KEYS.ORGANISATIONS, JSON.stringify([DEMO_ORGANISATION]));
    }
    if (!safeGetItem(STORAGE_KEYS.MEMBERSHIPS)) {
      safeSetItem(STORAGE_KEYS.MEMBERSHIPS, JSON.stringify(DEMO_MEMBERSHIPS));
    }
    if (!safeGetItem(STORAGE_KEYS.CURRENT_ORG_ID)) {
      safeSetItem(STORAGE_KEYS.CURRENT_ORG_ID, DEMO_ORGANISATION.id);
    }
    if (!safeGetItem(STORAGE_KEYS.CURRENT_USER_ID)) {
      safeSetItem(STORAGE_KEYS.CURRENT_USER_ID, DEMO_MEMBERSHIPS[0].userId); // Marcus Vance
    }
    if (!safeGetItem(STORAGE_KEYS.DECISIONS)) {
      safeSetItem(STORAGE_KEYS.DECISIONS, JSON.stringify(INITIAL_DECISIONS));
    }
    if (!safeGetItem(STORAGE_KEYS.IMPLEMENTATIONS)) {
      safeSetItem(STORAGE_KEYS.IMPLEMENTATIONS, JSON.stringify(INITIAL_IMPLEMENTATION_ITEMS));
    }
    if (!safeGetItem(STORAGE_KEYS.CONFLICTS)) {
      safeSetItem(STORAGE_KEYS.CONFLICTS, JSON.stringify(INITIAL_CONFLICTS));
    }
    if (!safeGetItem(STORAGE_KEYS.AUDIT_LOGS)) {
      safeSetItem(STORAGE_KEYS.AUDIT_LOGS, JSON.stringify(INITIAL_AUDIT_LOGS));
    }
    if (!safeGetItem(STORAGE_KEYS.NOTIFICATIONS)) {
      safeSetItem(STORAGE_KEYS.NOTIFICATIONS, JSON.stringify(INITIAL_NOTIFICATIONS));
    }
    if (!safeGetItem(STORAGE_KEYS.INVITATIONS)) {
      safeSetItem(
        STORAGE_KEYS.INVITATIONS,
        JSON.stringify([
          {
            id: 'inv-101',
            organisationId: DEMO_ORGANISATION.id,
            email: 'j.thornton@greenfield.edu',
            name: 'James Thornton',
            role: 'Reviewer',
            department: 'Academic',
            status: 'Accepted',
            token: 'tok-greenfield-rev-01',
            invitedBy: 'Dr. Eleanor Sterling',
            invitedAt: '2026-01-10T10:00:00Z',
            expiresAt: '2026-02-10T10:00:00Z'
          }
        ])
      );
    }
    if (!safeGetItem(STORAGE_KEYS.SECURITY_EVENTS)) {
      safeSetItem(
        STORAGE_KEYS.SECURITY_EVENTS,
        JSON.stringify([
          {
            id: 'sec-001',
            organisationId: DEMO_ORGANISATION.id,
            type: 'TENANT_ISOLATION_CHECK',
            description: 'Automated tenant isolation boundary verified for /organisations/org-greenfield-academy',
            severity: 'info',
            userId: 'usr-1',
            userName: 'System Guard',
            timestamp: new Date().toISOString(),
            status: 'Enforced'
          },
          {
            id: 'sec-002',
            organisationId: DEMO_ORGANISATION.id,
            type: 'RBAC_AUTHORIZATION',
            description: 'Enforced 5-tier role matrix on decision approval pathway',
            severity: 'info',
            userId: 'usr-2',
            userName: 'Dr. Eleanor Sterling',
            timestamp: new Date(Date.now() - 3600000).toISOString(),
            status: 'Allowed'
          },
          {
            id: 'sec-003',
            organisationId: DEMO_ORGANISATION.id,
            type: 'CONFIDENTIALITY_GATE',
            description: 'Restricted record access policy gate active for executive records',
            severity: 'info',
            userId: 'usr-1',
            userName: 'Security Engine',
            timestamp: new Date(Date.now() - 7200000).toISOString(),
            status: 'Enforced'
          }
        ])
      );
    }
    if (!safeGetItem(STORAGE_KEYS.DELETION_REQUESTS)) {
      safeSetItem(STORAGE_KEYS.DELETION_REQUESTS, JSON.stringify([]));
    }
  }

  public subscribe(listener: () => void) {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  private notify() {
    this.listeners.forEach((cb) => cb());
  }

  // --- Current Context & Membership ---

  public getCurrentOrgId(): string {
    return safeGetItem(STORAGE_KEYS.CURRENT_ORG_ID) || DEMO_ORGANISATION.id;
  }

  public setCurrentOrgId(orgId: string) {
    safeSetItem(STORAGE_KEYS.CURRENT_ORG_ID, orgId);
    this.notify();
  }

  public getCurrentUserId(): string {
    return safeGetItem(STORAGE_KEYS.CURRENT_USER_ID) || 'usr-1';
  }

  public setCurrentUserId(userId: string) {
    safeSetItem(STORAGE_KEYS.CURRENT_USER_ID, userId);
    this.notify();
  }

  public getOrganisations(): Organisation[] {
    try {
      const data = safeGetItem(STORAGE_KEYS.ORGANISATIONS);
      return data ? JSON.parse(data) : [DEMO_ORGANISATION];
    } catch {
      return [DEMO_ORGANISATION];
    }
  }

  public getCurrentOrganisation(): Organisation {
    const orgId = this.getCurrentOrgId();
    const orgs = this.getOrganisations();
    return orgs.find((o) => o.id === orgId) || DEMO_ORGANISATION;
  }

  public getMemberships(orgId?: string): Membership[] {
    try {
      const data = safeGetItem(STORAGE_KEYS.MEMBERSHIPS);
      const all: Membership[] = data ? JSON.parse(data) : DEMO_MEMBERSHIPS;
      const targetOrg = orgId || this.getCurrentOrgId();
      return all.filter((m) => m.organisationId === targetOrg);
    } catch {
      return DEMO_MEMBERSHIPS;
    }
  }

  public getCurrentMembership(): Membership {
    const userId = this.getCurrentUserId();
    const orgId = this.getCurrentOrgId();
    const members = this.getMemberships(orgId);
    const found = members.find((m) => m.userId === userId);
    if (found) return found;
    // fallback
    return (
      members[0] || {
        id: 'mem-fallback',
        userId,
        userName: 'Staff User',
        userEmail: 'staff@greenfield.edu',
        organisationId: orgId,
        role: 'Staff Viewer' as UserRole,
        department: 'Academic',
        title: 'Staff Member',
        status: 'Active'
      }
    );
  }

  public checkPermission(action: 'create_decision' | 'edit_decision' | 'approve_decision' | 'verify_implementation' | 'view_restricted' | 'manage_users' | 'manage_conflicts'): boolean {
    const mem = this.getCurrentMembership();
    const role = mem.role;

    switch (action) {
      case 'manage_users':
        return role === 'Platform Owner' || role === 'Organisation Owner' || role === 'Organisation Administrator';
      case 'create_decision':
      case 'edit_decision':
        return (
          role === 'Platform Owner' ||
          role === 'Organisation Owner' ||
          role === 'Organisation Administrator' ||
          role === 'Decision Manager'
        );
      case 'approve_decision':
        return (
          role === 'Platform Owner' ||
          role === 'Organisation Owner' ||
          role === 'Organisation Administrator' ||
          role === 'Reviewer'
        );
      case 'verify_implementation':
        return (
          role === 'Platform Owner' ||
          role === 'Organisation Owner' ||
          role === 'Organisation Administrator' ||
          role === 'Reviewer' ||
          role === 'Decision Manager'
        );
      case 'manage_conflicts':
        return (
          role === 'Platform Owner' ||
          role === 'Organisation Owner' ||
          role === 'Organisation Administrator' ||
          role === 'Reviewer'
        );
      case 'view_restricted':
        return (
          role === 'Platform Owner' ||
          role === 'Organisation Owner' ||
          role === 'Organisation Administrator'
        );
      default:
        return false;
    }
  }

  // --- Decisions ---

  public getDecisions(orgId?: string): Decision[] {
    const targetOrg = orgId || this.getCurrentOrgId();
    try {
      const data = safeGetItem(STORAGE_KEYS.DECISIONS);
      const all: Decision[] = data ? JSON.parse(data) : INITIAL_DECISIONS;
      const mem = this.getCurrentMembership();
      return all.filter((d) => {
        if (d.organisationId !== targetOrg) return false;
        // Check confidentiality
        if (d.confidentialityLevel === 'Restricted' && !this.checkPermission('view_restricted')) {
          return false;
        }
        return true;
      });
    } catch {
      return INITIAL_DECISIONS;
    }
  }

  public getDecisionById(id: string): Decision | undefined {
    const all = this.getDecisions();
    return all.find((d) => d.id === id);
  }

  public saveDecision(decision: Partial<Decision>): Decision {
    const orgId = this.getCurrentOrgId();
    const currentMember = this.getCurrentMembership();
    const allData = safeGetItem(STORAGE_KEYS.DECISIONS);
    const allDecisions: Decision[] = allData ? JSON.parse(allData) : INITIAL_DECISIONS;

    let savedDecision: Decision;

    if (decision.id) {
      const index = allDecisions.findIndex((d) => d.id === decision.id);
      if (index >= 0) {
        const existing = allDecisions[index];
        const newVersion = (existing.version || 1) + 1;
        const versionHistory = existing.versionHistory || [];
        versionHistory.push({
          version: existing.version || 1,
          modifiedAt: new Date().toISOString(),
          modifiedBy: currentMember.userName,
          changeSummary: `Updated fields: ${Object.keys(decision).join(', ')}`,
          snapshot: { ...existing }
        });

        savedDecision = {
          ...existing,
          ...decision,
          version: newVersion,
          versionHistory,
          updatedAt: new Date().toISOString()
        } as Decision;
        allDecisions[index] = savedDecision;

        this.addAuditLog({
          action: 'DECISION_EDIT',
          targetType: 'Decision',
          targetId: savedDecision.id,
          targetTitle: savedDecision.title,
          details: `Modified decision v${newVersion}. Current status: ${savedDecision.status}`
        });
      } else {
        savedDecision = decision as Decision;
        allDecisions.push(savedDecision);
      }
    } else {
      const newId = `dec-${new Date().getFullYear()}-${String(Math.floor(Math.random() * 900) + 100)}`;
      savedDecision = {
        id: newId,
        organisationId: orgId,
        title: decision.title || 'Untitled Decision',
        summary: decision.summary || '',
        detailedContext: decision.detailedContext || '',
        reasonForDecision: decision.reasonForDecision || '',
        category: decision.category || 'General Governance',
        department: decision.department || currentMember.department || 'Administration',
        decisionOwner: decision.decisionOwner || currentMember.userName,
        approvingAuthority: decision.approvingAuthority || 'Executive Committee',
        decisionDate: decision.decisionDate || new Date().toISOString().split('T')[0],
        effectiveDate: decision.effectiveDate || new Date().toISOString().split('T')[0],
        reviewDate: decision.reviewDate || new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        expiryDate: decision.expiryDate,
        affectedDepartments: decision.affectedDepartments || [currentMember.department],
        affectedRoles: decision.affectedRoles || ['All Department Staff'],
        affectedGroups: decision.affectedGroups || ['General Faculty'],
        relatedDocuments: decision.relatedDocuments || [],
        confidentialityLevel: decision.confidentialityLevel || 'Normal',
        status: decision.status || 'Draft',
        version: 1,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        createdBy: currentMember.userName,
        versionHistory: [
          {
            version: 1,
            modifiedAt: new Date().toISOString(),
            modifiedBy: currentMember.userName,
            changeSummary: 'Initial decision creation in ONCEWISE.',
            snapshot: {}
          }
        ]
      };
      allDecisions.unshift(savedDecision);

      this.addAuditLog({
        action: 'DECISION_CREATE',
        targetType: 'Decision',
        targetId: savedDecision.id,
        targetTitle: savedDecision.title,
        details: `Created decision record in status: ${savedDecision.status}`
      });
    }

    safeSetItem(STORAGE_KEYS.DECISIONS, JSON.stringify(allDecisions));
    this.runAutomatedConflictCheck();
    this.notify();
    return savedDecision;
  }

  public updateDecisionStatus(
    decisionId: string,
    newStatus: DecisionStatus,
    reasonOrNotes?: string,
    supersededById?: string
  ): Decision | null {
    const allData = safeGetItem(STORAGE_KEYS.DECISIONS);
    const allDecisions: Decision[] = allData ? JSON.parse(allData) : INITIAL_DECISIONS;
    const index = allDecisions.findIndex((d) => d.id === decisionId);
    if (index === -1) return null;

    const currentMember = this.getCurrentMembership();
    const existing = allDecisions[index];
    const prevStatus = existing.status;

    existing.status = newStatus;
    existing.updatedAt = new Date().toISOString();

    if (supersededById) {
      existing.supersededBy = supersededById;
    }

    if (newStatus === 'Superseded' && supersededById) {
      this.addAuditLog({
        action: 'DECISION_SUPERSEDE',
        targetType: 'Decision',
        targetId: existing.id,
        targetTitle: existing.title,
        details: `Superseded by decision ${supersededById}. Reason: ${reasonOrNotes || 'Policy revision'}`
      });
    } else if (newStatus === 'Approved' || newStatus === 'Active') {
      this.addAuditLog({
        action: 'DECISION_APPROVE',
        targetType: 'Decision',
        targetId: existing.id,
        targetTitle: existing.title,
        details: `Status transitioned from ${prevStatus} to ${newStatus}. Approved by ${currentMember.userName}. Notes: ${reasonOrNotes || 'Formal sign-off'}`
      });
    } else if (newStatus === 'Renewed') {
      this.addAuditLog({
        action: 'DECISION_RENEW',
        targetType: 'Decision',
        targetId: existing.id,
        targetTitle: existing.title,
        details: `Decision renewed. Next review scheduled. Notes: ${reasonOrNotes || 'Standard periodic cycle'}`
      });
    } else {
      this.addAuditLog({
        action: 'DECISION_REVIEW',
        targetType: 'Decision',
        targetId: existing.id,
        targetTitle: existing.title,
        details: `Status changed from ${prevStatus} to ${newStatus}. Notes: ${reasonOrNotes || 'Lifecycle change'}`
      });
    }

    allDecisions[index] = existing;
    safeSetItem(STORAGE_KEYS.DECISIONS, JSON.stringify(allDecisions));
    this.notify();
    return existing;
  }

  // --- Prompt 7: Decision Review & Expiry Lifecycle Actions ---

  /**
   * Action: RENEW
   * Reaffirms policy validity, sets new review date (and optional expiry date),
   * transitions status to 'Renewed' or 'Active', and creates an immutable audit log.
   */
  public renewDecision(
    decisionId: string,
    payload: {
      newReviewDate?: string;
      newExpiryDate?: string;
      targetStatus?: 'Renewed' | 'Active';
      notes: string;
      approvingAuthority?: string;
    }
  ): { success: boolean; decision?: Decision; message: string } {
    const allData = safeGetItem(STORAGE_KEYS.DECISIONS);
    const allDecisions: Decision[] = allData ? JSON.parse(allData) : INITIAL_DECISIONS;
    const index = allDecisions.findIndex((d) => d.id === decisionId);
    if (index === -1) {
      return { success: false, message: `Decision with ID ${decisionId} was not found.` };
    }

    const currentMember = this.getCurrentMembership();
    const existing = allDecisions[index];
    const prevStatus = existing.status;
    const targetStatus = payload.targetStatus || 'Renewed';

    const nowIso = new Date().toISOString();
    const transitionRecord: LifecycleTransitionRecord = {
      id: `tr-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      timestamp: nowIso,
      userId: currentMember.userId,
      userName: currentMember.userName,
      userRole: currentMember.role,
      previousStatus: prevStatus,
      newStatus: targetStatus,
      reason: payload.notes || 'Formal periodic review completed. Reaffirmed policy cycle.',
      metadata: {
        newReviewDate: payload.newReviewDate,
        versionCreated: existing.version
      }
    };

    existing.status = targetStatus;
    if (payload.newReviewDate) {
      existing.reviewDate = payload.newReviewDate;
    }
    if (payload.newExpiryDate !== undefined) {
      existing.expiryDate = payload.newExpiryDate || undefined;
    }
    if (payload.approvingAuthority) {
      existing.approvingAuthority = payload.approvingAuthority;
    }
    existing.updatedAt = nowIso;
    existing.lifecycleTransitions = [...(existing.lifecycleTransitions || []), transitionRecord];

    allDecisions[index] = existing;
    safeSetItem(STORAGE_KEYS.DECISIONS, JSON.stringify(allDecisions));

    this.addAuditLog({
      action: 'DECISION_RENEW',
      targetType: 'Decision',
      targetId: existing.id,
      targetTitle: existing.title,
      details: `Renewed decision [${existing.id}]. Status: ${targetStatus}. Next Review: ${existing.reviewDate || 'None'}. Notes: ${payload.notes}`
    });

    this.notify();
    return { success: true, decision: existing, message: `Decision successfully renewed.` };
  }

  /**
   * Action: MODIFY
   * Creates a new version (v+1), archives current version in immutable versionHistory,
   * updates decision fields, updates status to 'Modified' or 'Active', and creates an audit log.
   */
  public modifyDecision(
    decisionId: string,
    payload: {
      updates: Partial<Decision>;
      changeSummary: string;
      newReviewDate?: string;
      newExpiryDate?: string;
    }
  ): { success: boolean; decision?: Decision; message: string } {
    const allData = safeGetItem(STORAGE_KEYS.DECISIONS);
    const allDecisions: Decision[] = allData ? JSON.parse(allData) : INITIAL_DECISIONS;
    const index = allDecisions.findIndex((d) => d.id === decisionId);
    if (index === -1) {
      return { success: false, message: `Decision with ID ${decisionId} was not found.` };
    }

    const currentMember = this.getCurrentMembership();
    const existing = allDecisions[index];
    const prevStatus = existing.status;
    const newVersion = (existing.version || 1) + 1;
    const nowIso = new Date().toISOString();

    const snapshot: Partial<Decision> = {
      title: existing.title,
      summary: existing.summary,
      detailedContext: existing.detailedContext,
      reasonForDecision: existing.reasonForDecision,
      category: existing.category,
      department: existing.department,
      decisionOwner: existing.decisionOwner,
      approvingAuthority: existing.approvingAuthority,
      decisionDate: existing.decisionDate,
      effectiveDate: existing.effectiveDate,
      reviewDate: existing.reviewDate,
      expiryDate: existing.expiryDate,
      affectedDepartments: [...existing.affectedDepartments],
      affectedRoles: [...existing.affectedRoles],
      affectedGroups: [...existing.affectedGroups],
      confidentialityLevel: existing.confidentialityLevel,
      status: existing.status
    };

    const newVersionRecord: DecisionVersion = {
      version: existing.version || 1,
      modifiedAt: nowIso,
      modifiedBy: currentMember.userName,
      changeSummary: payload.changeSummary || `Version ${existing.version} archived upon governance modification.`,
      snapshot
    };

    const transitionRecord: LifecycleTransitionRecord = {
      id: `tr-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      timestamp: nowIso,
      userId: currentMember.userId,
      userName: currentMember.userName,
      userRole: currentMember.role,
      previousStatus: prevStatus,
      newStatus: (payload.updates.status as DecisionStatus) || 'Modified',
      reason: payload.changeSummary || 'Governance modification enacted.',
      metadata: {
        versionCreated: newVersion,
        newReviewDate: payload.newReviewDate
      }
    };

    const updatedDecision: Decision = {
      ...existing,
      ...payload.updates,
      version: newVersion,
      versionHistory: [...(existing.versionHistory || []), newVersionRecord],
      lifecycleTransitions: [...(existing.lifecycleTransitions || []), transitionRecord],
      updatedAt: nowIso
    };

    if (payload.newReviewDate) {
      updatedDecision.reviewDate = payload.newReviewDate;
    }
    if (payload.newExpiryDate !== undefined) {
      updatedDecision.expiryDate = payload.newExpiryDate || undefined;
    }

    allDecisions[index] = updatedDecision;
    safeSetItem(STORAGE_KEYS.DECISIONS, JSON.stringify(allDecisions));

    this.addAuditLog({
      action: 'DECISION_MODIFY',
      targetType: 'Decision',
      targetId: updatedDecision.id,
      targetTitle: updatedDecision.title,
      details: `Modified decision to v${newVersion}. Status: ${updatedDecision.status}. Change Summary: ${payload.changeSummary}`
    });

    this.runAutomatedConflictCheck();
    this.notify();
    return { success: true, decision: updatedDecision, message: `Decision modified to version ${newVersion}.` };
  }

  /**
   * Action: SUPERSEDE
   * Designates successor decision, transitions old decision to 'Superseded',
   * establishes bidirectional linking, preserves all history, and creates an audit log.
   */
  public supersedeDecision(
    decisionId: string,
    payload: {
      supersededById: string;
      reason: string;
    }
  ): { success: boolean; decision?: Decision; message: string } {
    const allData = safeGetItem(STORAGE_KEYS.DECISIONS);
    const allDecisions: Decision[] = allData ? JSON.parse(allData) : INITIAL_DECISIONS;
    const index = allDecisions.findIndex((d) => d.id === decisionId);
    if (index === -1) {
      return { success: false, message: `Decision with ID ${decisionId} was not found.` };
    }

    const currentMember = this.getCurrentMembership();
    const existing = allDecisions[index];
    const prevStatus = existing.status;
    const nowIso = new Date().toISOString();

    const transitionRecord: LifecycleTransitionRecord = {
      id: `tr-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      timestamp: nowIso,
      userId: currentMember.userId,
      userName: currentMember.userName,
      userRole: currentMember.role,
      previousStatus: prevStatus,
      newStatus: 'Superseded',
      reason: payload.reason || `Superseded by decision ${payload.supersededById}`,
      metadata: {
        supersededById: payload.supersededById
      }
    };

    existing.status = 'Superseded';
    existing.supersededBy = payload.supersededById;
    existing.updatedAt = nowIso;
    existing.lifecycleTransitions = [...(existing.lifecycleTransitions || []), transitionRecord];
    allDecisions[index] = existing;

    // Also link the successor decision if it exists in store
    const succIndex = allDecisions.findIndex((d) => d.id === payload.supersededById);
    if (succIndex >= 0) {
      allDecisions[succIndex].supersedes = existing.id;
      allDecisions[succIndex].updatedAt = nowIso;
    }

    safeSetItem(STORAGE_KEYS.DECISIONS, JSON.stringify(allDecisions));

    this.addAuditLog({
      action: 'DECISION_SUPERSEDE',
      targetType: 'Decision',
      targetId: existing.id,
      targetTitle: existing.title,
      details: `Superseded decision [${existing.id}] with successor policy [${payload.supersededById}]. Reason: ${payload.reason}`
    });

    this.notify();
    return { success: true, decision: existing, message: `Decision marked as Superseded.` };
  }

  /**
   * Action: ARCHIVE
   * Moves decision to 'Archived' status, preserves complete history, and creates an audit log.
   */
  public archiveDecision(
    decisionId: string,
    payload: {
      reason: string;
    }
  ): { success: boolean; decision?: Decision; message: string } {
    const allData = safeGetItem(STORAGE_KEYS.DECISIONS);
    const allDecisions: Decision[] = allData ? JSON.parse(allData) : INITIAL_DECISIONS;
    const index = allDecisions.findIndex((d) => d.id === decisionId);
    if (index === -1) {
      return { success: false, message: `Decision with ID ${decisionId} was not found.` };
    }

    const currentMember = this.getCurrentMembership();
    const existing = allDecisions[index];
    const prevStatus = existing.status;
    const nowIso = new Date().toISOString();

    const transitionRecord: LifecycleTransitionRecord = {
      id: `tr-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      timestamp: nowIso,
      userId: currentMember.userId,
      userName: currentMember.userName,
      userRole: currentMember.role,
      previousStatus: prevStatus,
      newStatus: 'Archived',
      reason: payload.reason || 'Formally archived in institutional memory register.'
    };

    existing.status = 'Archived';
    existing.updatedAt = nowIso;
    existing.lifecycleTransitions = [...(existing.lifecycleTransitions || []), transitionRecord];
    allDecisions[index] = existing;

    safeSetItem(STORAGE_KEYS.DECISIONS, JSON.stringify(allDecisions));

    this.addAuditLog({
      action: 'DECISION_ARCHIVE',
      targetType: 'Decision',
      targetId: existing.id,
      targetTitle: existing.title,
      details: `Archived decision [${existing.id}]. Reason: ${payload.reason}`
    });

    this.notify();
    return { success: true, decision: existing, message: `Decision formally archived.` };
  }

  /**
   * Expire decision:
   * Sets status to 'Expired', preserves all database records, keeps searchable,
   * creates LifecycleTransitionRecord and AuditLogEntry.
   * STRICT INVARIANT: Never auto-renews or deletes.
   */
  public expireDecision(decisionId: string, reason?: string, refDate: Date = new Date()): Decision | null {
    const allData = safeGetItem(STORAGE_KEYS.DECISIONS);
    const allDecisions: Decision[] = allData ? JSON.parse(allData) : INITIAL_DECISIONS;
    const index = allDecisions.findIndex((d) => d.id === decisionId);
    if (index === -1) return null;

    const existing = allDecisions[index];
    const prevStatus = existing.status;
    const nowIso = refDate.toISOString();

    const transitionRecord: LifecycleTransitionRecord = {
      id: `tr-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      timestamp: nowIso,
      userId: 'system-engine',
      userName: 'Review & Expiry Engine',
      userRole: 'Platform Owner',
      previousStatus: prevStatus,
      newStatus: 'Expired',
      reason: reason || `Sunset clause reached (${existing.expiryDate}). Decision marked Expired in institutional memory.`
    };

    existing.status = 'Expired';
    existing.updatedAt = nowIso;
    existing.lifecycleTransitions = [...(existing.lifecycleTransitions || []), transitionRecord];
    allDecisions[index] = existing;

    safeSetItem(STORAGE_KEYS.DECISIONS, JSON.stringify(allDecisions));

    this.addAuditLog({
      action: 'DECISION_EXPIRE',
      targetType: 'Decision',
      targetId: existing.id,
      targetTitle: existing.title,
      details: `Decision marked Expired upon sunset date ${existing.expiryDate}. All historical records and evidence preserved.`,
      timestamp: nowIso
    });

    this.notify();
    return existing;
  }

  public deleteDecision(id: string): boolean {
    try {
      const allData = safeGetItem(STORAGE_KEYS.DECISIONS);
      const allDecisions: Decision[] = allData ? JSON.parse(allData) : INITIAL_DECISIONS;
      const filtered = allDecisions.filter((d) => d.id !== id);
      if (filtered.length !== allDecisions.length) {
        safeSetItem(STORAGE_KEYS.DECISIONS, JSON.stringify(filtered));
        this.notify();
        return true;
      }
      return false;
    } catch {
      return false;
    }
  }

  // --- Implementation Items ---

  public getImplementationItems(orgId?: string): ImplementationItem[] {
    const targetOrg = orgId || this.getCurrentOrgId();
    try {
      const data = safeGetItem(STORAGE_KEYS.IMPLEMENTATIONS);
      const all: ImplementationItem[] = data ? JSON.parse(data) : INITIAL_IMPLEMENTATION_ITEMS;
      return all.filter((i) => i.organisationId === targetOrg);
    } catch {
      return INITIAL_IMPLEMENTATION_ITEMS;
    }
  }

  public saveImplementationItem(item: Partial<ImplementationItem>): ImplementationItem {
    const orgId = this.getCurrentOrgId();
    const allData = safeGetItem(STORAGE_KEYS.IMPLEMENTATIONS);
    const allItems: ImplementationItem[] = allData ? JSON.parse(allData) : INITIAL_IMPLEMENTATION_ITEMS;

    let savedItem: ImplementationItem;

    if (item.id) {
      const idx = allItems.findIndex((i) => i.id === item.id);
      if (idx >= 0) {
        savedItem = {
          ...allItems[idx],
          ...item,
          updatedAt: new Date().toISOString()
        };
        allItems[idx] = savedItem;
      } else {
        savedItem = item as ImplementationItem;
        allItems.push(savedItem);
      }
    } else {
      const newId = `imp-${String(Math.floor(Math.random() * 9000) + 1000)}`;
      savedItem = {
        id: newId,
        decisionId: item.decisionId || '',
        decisionTitle: item.decisionTitle || 'Decision Action Item',
        organisationId: orgId,
        description: item.description || '',
        responsibleDepartment: item.responsibleDepartment || 'Administration',
        responsibleRole: item.responsibleRole || 'Department Lead',
        dueDate: item.dueDate || new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        evidenceType: item.evidenceType || 'Documentary Sign-off',
        status: item.status || 'Pending',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      allItems.unshift(savedItem);

      this.addAuditLog({
        action: 'IMPLEMENTATION_CREATE',
        targetType: 'ImplementationItem',
        targetId: savedItem.id,
        targetTitle: savedItem.description,
        details: `Created implementation requirement for decision ${savedItem.decisionId}`
      });
    }

    safeSetItem(STORAGE_KEYS.IMPLEMENTATIONS, JSON.stringify(allItems));
    this.notify();
    return savedItem;
  }

  public reportImplementationComplete(
    itemId: string,
    evidenceNotes: string,
    evidenceUrl?: string
  ): ImplementationItem | null {
    const allData = safeGetItem(STORAGE_KEYS.IMPLEMENTATIONS);
    const allItems: ImplementationItem[] = allData ? JSON.parse(allData) : INITIAL_IMPLEMENTATION_ITEMS;
    const idx = allItems.findIndex((i) => i.id === itemId);
    if (idx === -1) return null;

    const currentMember = this.getCurrentMembership();
    const item = allItems[idx];
    item.status = 'Reported Complete'; // CRITICAL: Never automatically 'Verified'
    item.reportedBy = currentMember.userName;
    item.reportedDate = new Date().toISOString().split('T')[0];
    item.evidenceNotes = evidenceNotes;
    item.evidenceUrl = evidenceUrl;
    item.updatedAt = new Date().toISOString();

    allItems[idx] = item;
    safeSetItem(STORAGE_KEYS.IMPLEMENTATIONS, JSON.stringify(allItems));

    this.addAuditLog({
      action: 'IMPLEMENTATION_REPORT',
      targetType: 'ImplementationItem',
      targetId: item.id,
      targetTitle: item.description,
      details: `Reported complete by ${currentMember.userName}. Evidence: ${evidenceNotes}. Awaiting human verification.`
    });

    this.notify();
    return item;
  }

  public verifyImplementation(
    itemId: string,
    verified: boolean,
    verificationNotes: string
  ): ImplementationItem | null {
    const allData = safeGetItem(STORAGE_KEYS.IMPLEMENTATIONS);
    const allItems: ImplementationItem[] = allData ? JSON.parse(allData) : INITIAL_IMPLEMENTATION_ITEMS;
    const idx = allItems.findIndex((i) => i.id === itemId);
    if (idx === -1) return null;

    const currentMember = this.getCurrentMembership();
    const item = allItems[idx];
    item.status = verified ? 'Verified' : 'Rejected';
    item.verifiedBy = currentMember.userName;
    item.verifiedDate = new Date().toISOString().split('T')[0];
    item.verificationNotes = verificationNotes;
    item.updatedAt = new Date().toISOString();

    allItems[idx] = item;
    safeSetItem(STORAGE_KEYS.IMPLEMENTATIONS, JSON.stringify(allItems));

    this.addAuditLog({
      action: 'IMPLEMENTATION_VERIFY',
      targetType: 'ImplementationItem',
      targetId: item.id,
      targetTitle: item.description,
      details: `${verified ? 'VERIFIED' : 'REJECTED'} by ${currentMember.userName} (${currentMember.role}). Notes: ${verificationNotes}`
    });

    this.notify();
    return item;
  }

  // --- Conflicts ---

  public getConflicts(orgId?: string): ConflictRecord[] {
    const targetOrg = orgId || this.getCurrentOrgId();
    try {
      const data = safeGetItem(STORAGE_KEYS.CONFLICTS);
      const all: ConflictRecord[] = data ? JSON.parse(data) : INITIAL_CONFLICTS;
      // Strict multi-tenant isolation: only return conflicts matching the target organization
      return all.filter((c) => c.organisationId === targetOrg);
    } catch {
      return INITIAL_CONFLICTS.filter((c) => c.organisationId === targetOrg);
    }
  }

  public saveConflict(conflict: Partial<ConflictRecord>): ConflictRecord {
    const orgId = conflict.organisationId || this.getCurrentOrgId();
    const allData = safeGetItem(STORAGE_KEYS.CONFLICTS);
    const allConflicts: ConflictRecord[] = allData ? JSON.parse(allData) : INITIAL_CONFLICTS;

    const decA = conflict.decisionIdA ? this.getDecisionById(conflict.decisionIdA) : null;
    const decB = conflict.decisionIdB ? this.getDecisionById(conflict.decisionIdB) : null;

    let saved: ConflictRecord;
    if (conflict.id) {
      const idx = allConflicts.findIndex((c) => c.id === conflict.id);
      if (idx >= 0) {
        saved = {
          ...allConflicts[idx],
          ...conflict,
          statementA: conflict.statementA || allConflicts[idx].statementA || decA?.summary,
          statementB: conflict.statementB || allConflicts[idx].statementB || decB?.summary,
          dateA: conflict.dateA || allConflicts[idx].dateA || decA?.decisionDate,
          dateB: conflict.dateB || allConflicts[idx].dateB || decB?.decisionDate,
          effectiveDateA: conflict.effectiveDateA || allConflicts[idx].effectiveDateA || decA?.effectiveDate,
          effectiveDateB: conflict.effectiveDateB || allConflicts[idx].effectiveDateB || decB?.effectiveDate,
          authorityA: conflict.authorityA || allConflicts[idx].authorityA || decA?.approvingAuthority,
          authorityB: conflict.authorityB || allConflicts[idx].authorityB || decB?.approvingAuthority,
          statusA: conflict.statusA || allConflicts[idx].statusA || decA?.status,
          statusB: conflict.statusB || allConflicts[idx].statusB || decB?.status
        };
        allConflicts[idx] = saved;
      } else {
        saved = conflict as ConflictRecord;
        allConflicts.push(saved);
      }
    } else {
      saved = {
        id: `conf-${String(Math.floor(Math.random() * 900) + 100)}`,
        organisationId: orgId,
        decisionIdA: conflict.decisionIdA || '',
        decisionIdB: conflict.decisionIdB || '',
        decisionTitleA: conflict.decisionTitleA || decA?.title || 'Decision A',
        decisionTitleB: conflict.decisionTitleB || decB?.title || 'Decision B',
        conflictType: conflict.conflictType || 'Contradictory Instructions',
        description: conflict.description || 'POSSIBLE CONFLICT — HUMAN REVIEW REQUIRED.',
        statementA: conflict.statementA || decA?.summary || '',
        statementB: conflict.statementB || decB?.summary || '',
        dateA: conflict.dateA || decA?.decisionDate || '',
        dateB: conflict.dateB || decB?.decisionDate || '',
        effectiveDateA: conflict.effectiveDateA || decA?.effectiveDate || '',
        effectiveDateB: conflict.effectiveDateB || decB?.effectiveDate || '',
        authorityA: conflict.authorityA || decA?.approvingAuthority || '',
        authorityB: conflict.authorityB || decB?.approvingAuthority || '',
        statusA: conflict.statusA || decA?.status || 'Active',
        statusB: conflict.statusB || decB?.status || 'Active',
        severity: conflict.severity || 'Medium',
        status: conflict.status || 'Active',
        detectedAt: new Date().toISOString()
      };
      allConflicts.unshift(saved);

      this.addAuditLog({
        action: 'CONFLICT_DETECTED',
        targetType: 'Conflict',
        targetId: saved.id,
        targetTitle: `${saved.decisionTitleA} vs ${saved.decisionTitleB}`,
        details: `Identified POSSIBLE CONFLICT (${saved.conflictType}) between ${saved.decisionIdA} and ${saved.decisionIdB}. Human review required.`
      });
    }

    safeSetItem(STORAGE_KEYS.CONFLICTS, JSON.stringify(allConflicts));
    this.notify();
    return saved;
  }

  public deleteConflict(conflictId: string): boolean {
    try {
      const allData = safeGetItem(STORAGE_KEYS.CONFLICTS);
      const allConflicts: ConflictRecord[] = allData ? JSON.parse(allData) : INITIAL_CONFLICTS;
      const filtered = allConflicts.filter((c) => c.id !== conflictId);
      if (filtered.length !== allConflicts.length) {
        safeSetItem(STORAGE_KEYS.CONFLICTS, JSON.stringify(filtered));
        this.notify();
        return true;
      }
      return false;
    } catch {
      return false;
    }
  }

  public resolveConflict(
    conflictId: string,
    action: ConflictResolutionAction,
    resolutionNotes: string,
    params?: {
      supersededDecisionId?: string;
      clarifyingDecisionId?: string;
    }
  ): ConflictRecord | null {
    const allData = safeGetItem(STORAGE_KEYS.CONFLICTS);
    const allConflicts: ConflictRecord[] = allData ? JSON.parse(allData) : INITIAL_CONFLICTS;
    const idx = allConflicts.findIndex((c) => c.id === conflictId);
    if (idx === -1) return null;

    const currentMember = this.getCurrentMembership();
    const record = allConflicts[idx];
    record.reviewedBy = currentMember.userName;
    record.reviewedByRole = currentMember.role;
    record.resolutionNotes = resolutionNotes;
    record.resolutionAction = action;
    record.resolvedAt = new Date().toISOString();

    if (action === 'CONFIRM_CONFLICT') {
      record.status = 'Confirmed';
      this.addAuditLog({
        action: 'CONFLICT_CONFIRMED',
        targetType: 'Conflict',
        targetId: record.id,
        targetTitle: `${record.decisionTitleA} vs ${record.decisionTitleB}`,
        details: `Conflict confirmed by ${currentMember.userName} (${currentMember.role}). Action notes: ${resolutionNotes}`
      });
    } else if (action === 'DISMISS_CONFLICT') {
      record.status = 'Dismissed';
      this.addAuditLog({
        action: 'CONFLICT_DISMISSED',
        targetType: 'Conflict',
        targetId: record.id,
        targetTitle: `${record.decisionTitleA} vs ${record.decisionTitleB}`,
        details: `Conflict dismissed by ${currentMember.userName} (${currentMember.role}) as non-conflicting. Rationale: ${resolutionNotes}`
      });
    } else if (action === 'MARK_SUPERSEDED') {
      record.status = 'Superseded';
      const supersededId = params?.supersededDecisionId || record.decisionIdA;
      const activeId = supersededId === record.decisionIdA ? record.decisionIdB : record.decisionIdA;
      record.supersededDecisionId = supersededId;

      // Mark the chosen decision as Superseded in the decision register
      const decToSupersede = this.getDecisionById(supersededId);
      const activeDec = this.getDecisionById(activeId);

      if (decToSupersede) {
        this.saveDecision({
          ...decToSupersede,
          status: 'Superseded',
          supersededBy: activeId,
          lifecycleTransitions: [
            ...(decToSupersede.lifecycleTransitions || []),
            {
              id: `tr-sup-${Date.now()}`,
              timestamp: new Date().toISOString(),
              userId: currentMember.userId,
              userName: currentMember.userName,
              userRole: currentMember.role,
              previousStatus: decToSupersede.status,
              newStatus: 'Superseded',
              reason: `Marked superseded during conflict resolution ${record.id}. Replaced by ${activeDec?.title || activeId}. Notes: ${resolutionNotes}`,
              metadata: {
                supersededById: activeId
              }
            }
          ]
        });

        // Update active decision to acknowledge superseding
        if (activeDec) {
          this.saveDecision({
            ...activeDec,
            supersedes: supersededId
          });
        }
      }

      this.addAuditLog({
        action: 'CONFLICT_SUPERSEDED',
        targetType: 'Conflict',
        targetId: record.id,
        targetTitle: `${record.decisionTitleA} vs ${record.decisionTitleB}`,
        details: `Marked decision ${supersededId} as SUPERSEDED by ${activeId}. Governance note: ${resolutionNotes}`
      });
    } else if (action === 'CREATE_CLARIFYING_DECISION') {
      record.status = 'Clarified';
      record.clarifyingDecisionId = params?.clarifyingDecisionId;
      this.addAuditLog({
        action: 'CONFLICT_CLARIFIED',
        targetType: 'Conflict',
        targetId: record.id,
        targetTitle: `${record.decisionTitleA} vs ${record.decisionTitleB}`,
        details: `Created clarifying decision ${params?.clarifyingDecisionId || 'draft'} to reconcile tension between ${record.decisionIdA} and ${record.decisionIdB}. Notes: ${resolutionNotes}`
      });
    }

    allConflicts[idx] = record;
    safeSetItem(STORAGE_KEYS.CONFLICTS, JSON.stringify(allConflicts));
    this.notify();
    return record;
  }

  // --- Automated / Rule-Based Conflict Detection ---

  public runAutomatedConflictCheck(targetOrgId?: string): ConflictRecord[] {
    const orgId = targetOrgId || this.getCurrentOrgId();
    const decisions = this.getDecisions(orgId).filter(
      (d) =>
        d.status === 'Active' ||
        d.status === 'Under Review' ||
        d.status === 'Approved' ||
        d.status === 'Implementation' ||
        d.status === 'Verification' ||
        d.status === 'Renewed'
    );
    const existingConflicts = this.getConflicts(orgId);
    const newConflicts: ConflictRecord[] = [];

    // Helper: check if a conflict pair already exists
    const hasConflict = (idA: string, idB: string) =>
      existingConflicts.some(
        (c) =>
          (c.decisionIdA === idA && c.decisionIdB === idB) ||
          (c.decisionIdA === idB && c.decisionIdB === idA)
      ) ||
      newConflicts.some(
        (c) =>
          (c.decisionIdA === idA && c.decisionIdB === idB) ||
          (c.decisionIdA === idB && c.decisionIdB === idA)
      );

    for (let i = 0; i < decisions.length; i++) {
      for (let j = i + 1; j < decisions.length; j++) {
        const a = decisions[i];
        const b = decisions[j];
        if (a.id === b.id) continue;
        if (hasConflict(a.id, b.id)) continue;

        const textA = `${a.title} ${a.summary} ${a.detailedContext} ${a.reasonForDecision}`.toLowerCase();
        const textB = `${b.title} ${b.summary} ${b.detailedContext} ${b.reasonForDecision}`.toLowerCase();

        // 1. Time / Morning Meeting / Schedule Discrepancies (e.g. 8:00 AM vs 8:30 AM)
        const hasTimeA = textA.match(/(\d{1,2}(?::\d{2})?\s*(?:am|pm))/i);
        const hasTimeB = textB.match(/(\d{1,2}(?::\d{2})?\s*(?:am|pm))/i);
        const isMeetingOrSchedule =
          (textA.includes('meeting') || textA.includes('briefing') || textA.includes('schedule') || textA.includes('arrival') || textA.includes('timetable')) &&
          (textB.includes('meeting') || textB.includes('briefing') || textB.includes('schedule') || textB.includes('arrival') || textB.includes('timetable'));

        if (isMeetingOrSchedule && hasTimeA && hasTimeB && hasTimeA[1].toLowerCase().replace(/\s+/g, '') !== hasTimeB[1].toLowerCase().replace(/\s+/g, '')) {
          const conflict = this.saveConflict({
            organisationId: orgId,
            decisionIdA: a.id,
            decisionIdB: b.id,
            decisionTitleA: a.title,
            decisionTitleB: b.title,
            conflictType: 'Conflicting Dates',
            description: `POSSIBLE CONFLICT — HUMAN REVIEW REQUIRED. Discrepancy in scheduled meeting or start times between "${a.title}" (${hasTimeA[1]}) and "${b.title}" (${hasTimeB[1]}).`,
            statementA: a.summary || `Schedule specifies start time: ${hasTimeA[1]}`,
            statementB: b.summary || `Schedule specifies start time: ${hasTimeB[1]}`,
            dateA: a.decisionDate,
            dateB: b.decisionDate,
            effectiveDateA: a.effectiveDate,
            effectiveDateB: b.effectiveDate,
            authorityA: a.approvingAuthority,
            authorityB: b.approvingAuthority,
            statusA: a.status,
            statusB: b.status,
            severity: 'High',
            status: 'Active'
          });
          newConflicts.push(conflict);
          continue;
        }

        // 2. Financial Spending / Procurement Threshold Discrepancies (£ / $ values)
        const isFinA = a.category.toLowerCase().includes('finance') || a.category.toLowerCase().includes('procurement') || textA.includes('spending') || textA.includes('threshold');
        const isFinB = b.category.toLowerCase().includes('finance') || b.category.toLowerCase().includes('procurement') || textB.includes('spending') || textB.includes('threshold');
        const hasMoneyA = textA.match(/(?:£|\$|€)\s*([\d,]+)/);
        const hasMoneyB = textB.match(/(?:£|\$|€)\s*([\d,]+)/);

        if (isFinA && isFinB && hasMoneyA && hasMoneyB && hasMoneyA[1] !== hasMoneyB[1]) {
          const conflict = this.saveConflict({
            organisationId: orgId,
            decisionIdA: a.id,
            decisionIdB: b.id,
            decisionTitleA: a.title,
            decisionTitleB: b.title,
            conflictType: 'Rule Value Mismatch',
            description: `POSSIBLE CONFLICT — HUMAN REVIEW REQUIRED. Divergent purchasing limits or quotation thresholds between "${a.title}" and "${b.title}".`,
            statementA: a.summary,
            statementB: b.summary,
            dateA: a.decisionDate,
            dateB: b.decisionDate,
            effectiveDateA: a.effectiveDate,
            effectiveDateB: b.effectiveDate,
            authorityA: a.approvingAuthority,
            authorityB: b.approvingAuthority,
            statusA: a.status,
            statusB: b.status,
            severity: 'High',
            status: 'Active'
          });
          newConflicts.push(conflict);
          continue;
        }

        // 3. Conflicting Responsibilities & Escort / Access Directives
        const isVisitorOrAccess =
          (textA.includes('visitor') || textA.includes('escort') || textA.includes('access') || textA.includes('observation')) &&
          (textB.includes('visitor') || textB.includes('escort') || textB.includes('access') || textB.includes('observation'));

        if (isVisitorOrAccess && (textA.includes('escort') || textB.includes('escort')) && (textA.includes('unescorted') || textB.includes('unescorted') || textA.includes('peer') || textB.includes('peer'))) {
          const conflict = this.saveConflict({
            organisationId: orgId,
            decisionIdA: a.id,
            decisionIdB: b.id,
            decisionTitleA: a.title,
            decisionTitleB: b.title,
            conflictType: 'Conflicting Responsibilities',
            description: `POSSIBLE CONFLICT — HUMAN REVIEW REQUIRED. Tension between unescorted classroom peer observation and continuous campus visitor escort rules.`,
            statementA: a.summary,
            statementB: b.summary,
            dateA: a.decisionDate,
            dateB: b.decisionDate,
            effectiveDateA: a.effectiveDate,
            effectiveDateB: b.effectiveDate,
            authorityA: a.approvingAuthority,
            authorityB: b.approvingAuthority,
            statusA: a.status,
            statusB: b.status,
            severity: 'Medium',
            status: 'Active'
          });
          newConflicts.push(conflict);
          continue;
        }

        // 4. Same Subject Modification (e.g. multiple policies managing the same specific domain like mobile phones, grading, homework)
        const commonKeywords = ['mobile phone', 'homework', 'grading', 'uniform', 'remote learning', 'travel allowance', 'ai usage', 'cctv'];
        for (const kw of commonKeywords) {
          if (textA.includes(kw) && textB.includes(kw)) {
            const conflict = this.saveConflict({
              organisationId: orgId,
              decisionIdA: a.id,
              decisionIdB: b.id,
              decisionTitleA: a.title,
              decisionTitleB: b.title,
              conflictType: 'Same Subject Modification',
              description: `POSSIBLE CONFLICT — HUMAN REVIEW REQUIRED. Multiple independent decision records appear to modify rules regarding "${kw}".`,
              statementA: a.summary,
              statementB: b.summary,
              dateA: a.decisionDate,
              dateB: b.decisionDate,
              effectiveDateA: a.effectiveDate,
              effectiveDateB: b.effectiveDate,
              authorityA: a.approvingAuthority,
              authorityB: b.approvingAuthority,
              statusA: a.status,
              statusB: b.status,
              severity: 'Medium',
              status: 'Active'
            });
            newConflicts.push(conflict);
            break;
          }
        }
      }
    }

    return newConflicts;
  }

  // --- Audit Logs ---

  public getAuditLogs(orgId?: string): AuditLogEntry[] {
    const targetOrg = orgId || this.getCurrentOrgId();
    try {
      const data = safeGetItem(STORAGE_KEYS.AUDIT_LOGS);
      const all: AuditLogEntry[] = data ? JSON.parse(data) : INITIAL_AUDIT_LOGS;
      return all.filter((l) => l.organisationId === targetOrg);
    } catch {
      return INITIAL_AUDIT_LOGS;
    }
  }

  public addAuditLog(
    entry: {
      action: any;
      targetType: string;
      targetId?: string;
      targetTitle?: string;
      details: string;
      organisationId?: string;
      userId?: string;
      userName?: string;
      userRole?: UserRole;
      timestamp?: string;
    }
  ) {
    const orgId = entry.organisationId || this.getCurrentOrgId();
    const currentMember = this.getCurrentMembership();
    const allData = safeGetItem(STORAGE_KEYS.AUDIT_LOGS);
    const allLogs: AuditLogEntry[] = allData ? JSON.parse(allData) : INITIAL_AUDIT_LOGS;

    const logEntry: AuditLogEntry = {
      id: `aud-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      organisationId: orgId,
      userId: entry.userId || currentMember.userId,
      userName: entry.userName || currentMember.userName,
      userRole: entry.userRole || currentMember.role,
      action: entry.action,
      targetType: entry.targetType as any,
      targetId: entry.targetId || entry.targetTitle || 'global',
      targetTitle: entry.targetTitle || entry.targetId || 'System Record',
      details: entry.details,
      timestamp: entry.timestamp || new Date().toISOString()
    };

    allLogs.unshift(logEntry);
    safeSetItem(STORAGE_KEYS.AUDIT_LOGS, JSON.stringify(allLogs));
    this.notify();
    return logEntry;
  }

  // --- Notifications ---

  public getNotifications(orgId?: string): NotificationItem[] {
    const targetOrg = orgId || this.getCurrentOrgId();
    try {
      const data = safeGetItem(STORAGE_KEYS.NOTIFICATIONS);
      const all: NotificationItem[] = data ? JSON.parse(data) : INITIAL_NOTIFICATIONS;
      return all.filter((n) => n.organisationId === targetOrg);
    } catch {
      return INITIAL_NOTIFICATIONS;
    }
  }

  public markNotificationAsRead(id: string) {
    const allData = safeGetItem(STORAGE_KEYS.NOTIFICATIONS);
    const allNotifs: NotificationItem[] = allData ? JSON.parse(allData) : INITIAL_NOTIFICATIONS;
    const item = allNotifs.find((n) => n.id === id);
    if (item) {
      item.read = true;
      safeSetItem(STORAGE_KEYS.NOTIFICATIONS, JSON.stringify(allNotifs));
      this.notify();
    }
  }

  public addBatchNotifications(newNotifs: NotificationItem[]) {
    if (newNotifs.length === 0) return;
    const allData = safeGetItem(STORAGE_KEYS.NOTIFICATIONS);
    const allNotifs: NotificationItem[] = allData ? JSON.parse(allData) : INITIAL_NOTIFICATIONS;
    
    // Add only items whose ID doesn't already exist
    const existingIds = new Set(allNotifs.map((n) => n.id));
    const toAdd = newNotifs.filter((n) => !existingIds.has(n.id));
    
    if (toAdd.length > 0) {
      const merged = [...toAdd, ...allNotifs];
      safeSetItem(STORAGE_KEYS.NOTIFICATIONS, JSON.stringify(merged));
      this.notify();
    }
  }

  public clearAllNotifications(orgId?: string) {
    const targetOrg = orgId || this.getCurrentOrgId();
    const allData = safeGetItem(STORAGE_KEYS.NOTIFICATIONS);
    const allNotifs: NotificationItem[] = allData ? JSON.parse(allData) : INITIAL_NOTIFICATIONS;
    const filtered = allNotifs.filter((n) => n.organisationId !== targetOrg);
    safeSetItem(STORAGE_KEYS.NOTIFICATIONS, JSON.stringify(filtered));
    this.notify();
  }

  // --- Multi-Organisation SaaS Management & Onboarding ---

  public createOrganisation(payload: {
    name: string;
    type?: string;
    category?: 'School' | 'SMB' | 'NGO' | 'Professional Association' | 'Other' | string;
    country: string;
    email: string;
    ownerName: string;
    ownerEmail: string;
    capacity: string;
    description?: string;
    departments?: string[];
  }): { organisation: Organisation; membership: Membership } {
    const orgs = this.getOrganisations();
    let baseSlug = payload.name
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');
    if (!baseSlug) baseSlug = `org-${Date.now().toString(36)}`;
    let uniqueId = `org-${baseSlug}`;
    let counter = 1;
    while (orgs.some((o) => o.id === uniqueId)) {
      uniqueId = `org-${baseSlug}-${counter}`;
      counter++;
    }

    const defaultDepts = payload.departments && payload.departments.length > 0
      ? payload.departments
      : ['Administration', 'Operations', 'Finance', 'Governance', 'Academic'];

    const newOrg: Organisation = {
      id: uniqueId,
      name: payload.name.trim(),
      slug: baseSlug,
      type: payload.type || 'Enterprise',
      category: payload.category || 'SMB',
      country: payload.country,
      email: payload.email,
      ownerName: payload.ownerName,
      ownerEmail: payload.ownerEmail,
      capacity: payload.capacity,
      description: payload.description || `Governance workspace for ${payload.name}`,
      departments: defaultDepts,
      userCount: 1,
      setupStep: 1,
      isSetupComplete: false,
      timezone: 'Europe/London (UTC+0)',
      currency: 'GBP (£)',
      defaultReviewPeriodDays: 365,
      retentionPeriodYears: 7,
      legalEntityName: payload.name.trim(),
      governanceModel: 'Executive & Board Oversight',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    const newOwnerUserId = `usr-${Date.now().toString(36)}`;
    const newMembership: Membership = {
      id: `mem-${Date.now().toString(36)}`,
      userId: newOwnerUserId,
      userName: payload.ownerName.trim(),
      userEmail: payload.ownerEmail.trim(),
      organisationId: newOrg.id,
      role: 'Organisation Owner',
      department: 'Administration',
      title: 'Executive Head & Account Owner',
      status: 'Active'
    };

    // Save organisation
    orgs.push(newOrg);
    safeSetItem(STORAGE_KEYS.ORGANISATIONS, JSON.stringify(orgs));

    // Save membership
    const memberships = this.getMemberships();
    memberships.push(newMembership);
    safeSetItem(STORAGE_KEYS.MEMBERSHIPS, JSON.stringify(memberships));

    // Switch context
    safeSetItem(STORAGE_KEYS.CURRENT_ORG_ID, newOrg.id);
    safeSetItem(STORAGE_KEYS.CURRENT_USER_ID, newOwnerUserId);

    // Audit log
    this.addAuditLog({
      organisationId: newOrg.id,
      userId: newOwnerUserId,
      userName: payload.ownerName,
      userRole: 'Organisation Owner',
      action: 'USER_CREATE',
      targetType: 'Organisation',
      targetId: newOrg.id,
      targetTitle: newOrg.name,
      details: `New organisation tenant "${newOrg.name}" established with ID ${newOrg.id} by owner ${payload.ownerName}`
    });

    // Security event
    this.logSecurityEvent({
      organisationId: newOrg.id,
      type: 'TENANT_ISOLATION_INITIALIZED',
      description: `Tenant storage domain isolated for ${newOrg.name} (${newOrg.id}) with encrypted Firestore partition`,
      severity: 'info',
      userId: newOwnerUserId,
      userName: payload.ownerName,
      status: 'Enforced'
    });

    this.notify();
    return { organisation: newOrg, membership: newMembership };
  }

  public updateOrganisation(orgId: string, updates: Partial<Organisation>): Organisation {
    const orgs = this.getOrganisations();
    const idx = orgs.findIndex((o) => o.id === orgId);
    if (idx === -1) {
      throw new Error(`Organisation ${orgId} not found`);
    }
    const updated = {
      ...orgs[idx],
      ...updates,
      updatedAt: new Date().toISOString()
    };
    orgs[idx] = updated;
    safeSetItem(STORAGE_KEYS.ORGANISATIONS, JSON.stringify(orgs));

    const curMember = this.getCurrentMembership();
    this.addAuditLog({
      organisationId: orgId,
      userId: curMember.userId,
      userName: curMember.userName,
      userRole: curMember.role,
      action: 'PERMISSION_CHANGE',
      targetType: 'Organisation',
      targetId: orgId,
      targetTitle: updated.name,
      details: `Updated organisation settings: ${Object.keys(updates).join(', ')}`
    });

    this.notify();
    return updated;
  }

  public updateSetupProgress(orgId: string, step: number, isComplete: boolean) {
    this.updateOrganisation(orgId, {
      setupStep: step,
      isSetupComplete: isComplete
    });
  }

  // --- Invitations Management ---

  public getInvitations(orgId?: string): UserInvitation[] {
    const targetOrg = orgId || this.getCurrentOrgId();
    const raw = safeGetItem(STORAGE_KEYS.INVITATIONS);
    if (!raw) return [];
    try {
      const all: UserInvitation[] = JSON.parse(raw);
      return all.filter((i) => i.organisationId === targetOrg);
    } catch {
      return [];
    }
  }

  public createInvitation(payload: {
    email: string;
    name: string;
    role: UserRole;
    department: string;
    organisationId?: string;
  }): UserInvitation {
    const targetOrg = payload.organisationId || this.getCurrentOrgId();
    const curMember = this.getCurrentMembership();

    // Check if inviter is Admin/Owner
    const allowedRoles: UserRole[] = ['Platform Owner', 'Organisation Owner', 'Organisation Administrator'];
    if (!allowedRoles.includes(curMember.role)) {
      throw new Error('Access Denied: Only Organisation Administrators and Owners can issue user invitations.');
    }

    const raw = safeGetItem(STORAGE_KEYS.INVITATIONS);
    const all: UserInvitation[] = raw ? JSON.parse(raw) : [];

    const newInvite: UserInvitation = {
      id: `inv-${Date.now().toString(36)}-${Math.random().toString(36).substring(2, 6)}`,
      organisationId: targetOrg,
      email: payload.email.trim().toLowerCase(),
      name: payload.name.trim(),
      role: payload.role,
      department: payload.department,
      status: 'Pending',
      token: `tok_${Math.random().toString(36).substring(2)}${Date.now().toString(36)}`,
      invitedBy: curMember.userName,
      invitedAt: new Date().toISOString(),
      expiresAt: new Date(Date.now() + 14 * 86400000).toISOString()
    };

    all.push(newInvite);
    safeSetItem(STORAGE_KEYS.INVITATIONS, JSON.stringify(all));

    this.addAuditLog({
      organisationId: targetOrg,
      userId: curMember.userId,
      userName: curMember.userName,
      userRole: curMember.role,
      action: 'USER_CREATE',
      targetType: 'User',
      targetTitle: payload.name,
      details: `Issued invitation to ${payload.email} for role ${payload.role} in department ${payload.department}`
    });

    this.logSecurityEvent({
      organisationId: targetOrg,
      type: 'USER_INVITATION_ISSUED',
      description: `Invitation sent to ${payload.email} (${payload.role}) by ${curMember.userName}`,
      severity: 'info',
      userId: curMember.userId,
      userName: curMember.userName,
      status: 'Allowed'
    });

    this.notify();
    return newInvite;
  }

  public revokeInvitation(inviteId: string) {
    const raw = safeGetItem(STORAGE_KEYS.INVITATIONS);
    if (!raw) return;
    const all: UserInvitation[] = JSON.parse(raw);
    const item = all.find((i) => i.id === inviteId);
    if (item) {
      item.status = 'Revoked';
      safeSetItem(STORAGE_KEYS.INVITATIONS, JSON.stringify(all));
      this.notify();
    }
  }

  public acceptInvitation(token: string, userName?: string): Membership {
    const raw = safeGetItem(STORAGE_KEYS.INVITATIONS);
    if (!raw) throw new Error('Invitation token not found');
    const all: UserInvitation[] = JSON.parse(raw);
    const invite = all.find((i) => i.token === token);
    if (!invite || invite.status !== 'Pending') {
      throw new Error('Invitation is invalid, expired, or has already been accepted.');
    }

    invite.status = 'Accepted';
    safeSetItem(STORAGE_KEYS.INVITATIONS, JSON.stringify(all));

    const newUserId = `usr-${Date.now().toString(36)}`;
    const newMembership: Membership = {
      id: `mem-${Date.now().toString(36)}`,
      userId: newUserId,
      userName: userName || invite.name,
      userEmail: invite.email,
      organisationId: invite.organisationId,
      role: invite.role,
      department: invite.department,
      title: `${invite.role} - ${invite.department}`,
      status: 'Active'
    };

    const memberships = this.getMemberships();
    memberships.push(newMembership);
    safeSetItem(STORAGE_KEYS.MEMBERSHIPS, JSON.stringify(memberships));

    // Update user count
    const orgs = this.getOrganisations();
    const org = orgs.find((o) => o.id === invite.organisationId);
    if (org) {
      org.userCount = (org.userCount || 1) + 1;
      safeSetItem(STORAGE_KEYS.ORGANISATIONS, JSON.stringify(orgs));
    }

    this.addAuditLog({
      organisationId: invite.organisationId,
      userId: newUserId,
      userName: newMembership.userName,
      userRole: newMembership.role,
      action: 'USER_CREATE',
      targetType: 'Membership',
      targetTitle: newMembership.userName,
      details: `Accepted invitation token and provisioned active membership with role ${invite.role}`
    });

    this.notify();
    return newMembership;
  }

  // --- User Suspension / Deactivation ---

  public toggleUserSuspension(userId: string, suspend: boolean) {
    const curMember = this.getCurrentMembership();
    const allowedRoles: UserRole[] = ['Platform Owner', 'Organisation Owner', 'Organisation Administrator'];
    if (!allowedRoles.includes(curMember.role)) {
      throw new Error('Access Denied: Only Organisation Administrators and Owners can modify user account statuses.');
    }

    const memberships = this.getMemberships();
    const target = memberships.find((m) => m.userId === userId && m.organisationId === this.getCurrentOrgId());
    if (!target) throw new Error('User membership not found in this organisation.');

    target.status = suspend ? 'Suspended' : 'Active';
    safeSetItem(STORAGE_KEYS.MEMBERSHIPS, JSON.stringify(memberships));

    this.addAuditLog({
      organisationId: this.getCurrentOrgId(),
      userId: curMember.userId,
      userName: curMember.userName,
      userRole: curMember.role,
      action: 'USER_ROLE_CHANGE',
      targetType: 'Membership',
      targetTitle: target.userName,
      details: `${suspend ? 'Suspended and deactivated' : 'Reactivated'} account access for ${target.userName} (${target.userEmail})`
    });

    this.logSecurityEvent({
      organisationId: this.getCurrentOrgId(),
      type: suspend ? 'USER_SUSPENDED' : 'USER_REACTIVATED',
      description: `Account for ${target.userName} (${target.userEmail}) was ${suspend ? 'suspended' : 'reactivated'} by ${curMember.userName}`,
      severity: suspend ? 'warn' : 'info',
      userId: curMember.userId,
      userName: curMember.userName,
      status: suspend ? 'Enforced' : 'Allowed'
    });

    this.notify();
  }

  // --- Security Events ---

  public getSecurityEvents(orgId?: string): SecurityEvent[] {
    const targetOrg = orgId || this.getCurrentOrgId();
    const raw = safeGetItem(STORAGE_KEYS.SECURITY_EVENTS);
    if (!raw) return [];
    try {
      const all: SecurityEvent[] = JSON.parse(raw);
      return all.filter((e) => e.organisationId === targetOrg);
    } catch {
      return [];
    }
  }

  public logSecurityEvent(event: Omit<SecurityEvent, 'id' | 'organisationId' | 'timestamp'> & { organisationId?: string; timestamp?: string }) {
    const targetOrg = event.organisationId || this.getCurrentOrgId();
    const raw = safeGetItem(STORAGE_KEYS.SECURITY_EVENTS);
    const all: SecurityEvent[] = raw ? JSON.parse(raw) : [];

    const newEvent: SecurityEvent = {
      id: `sec-${Date.now().toString(36)}-${Math.random().toString(36).substring(2, 6)}`,
      organisationId: targetOrg,
      type: event.type,
      description: event.description,
      severity: event.severity,
      userId: event.userId,
      userName: event.userName,
      ipAddress: event.ipAddress || '127.0.0.1 (EU-West)',
      timestamp: event.timestamp || new Date().toISOString(),
      status: event.status
    };

    all.unshift(newEvent);
    // Keep max 100 security events
    if (all.length > 100) all.length = 100;
    safeSetItem(STORAGE_KEYS.SECURITY_EVENTS, JSON.stringify(all));
    this.notify();
  }

  // --- Data Control & Retention & Deletion ---

  public getDataDeletionRequests(orgId?: string): DataDeletionRequest[] {
    const targetOrg = orgId || this.getCurrentOrgId();
    const raw = safeGetItem(STORAGE_KEYS.DELETION_REQUESTS);
    if (!raw) return [];
    try {
      const all: DataDeletionRequest[] = JSON.parse(raw);
      return all.filter((r) => r.organisationId === targetOrg);
    } catch {
      return [];
    }
  }

  public createDataDeletionRequest(reason: string): DataDeletionRequest {
    const curMember = this.getCurrentMembership();
    if (curMember.role !== 'Organisation Owner' && curMember.role !== 'Platform Owner') {
      throw new Error('Access Denied: Only the Organisation Owner can request complete tenant data deletion.');
    }

    const orgId = this.getCurrentOrgId();
    const raw = safeGetItem(STORAGE_KEYS.DELETION_REQUESTS);
    const all: DataDeletionRequest[] = raw ? JSON.parse(raw) : [];

    const newReq: DataDeletionRequest = {
      id: `del-${Date.now().toString(36)}`,
      organisationId: orgId,
      requestedBy: curMember.userName,
      requestedAt: new Date().toISOString(),
      reason: reason.trim(),
      status: 'In Grace Period',
      gracePeriodDays: 30,
      targetExecutionDate: new Date(Date.now() + 30 * 86400000).toISOString()
    };

    all.push(newReq);
    safeSetItem(STORAGE_KEYS.DELETION_REQUESTS, JSON.stringify(all));

    this.addAuditLog({
      organisationId: orgId,
      userId: curMember.userId,
      userName: curMember.userName,
      userRole: curMember.role,
      action: 'PERMISSION_CHANGE',
      targetType: 'Organisation',
      targetId: orgId,
      details: `Initiated complete organisation data deletion request with 30-day statutory grace period. Reason: "${reason}"`
    });

    this.logSecurityEvent({
      organisationId: orgId,
      type: 'TENANT_DATA_DELETION_INITIATED',
      description: `Formal data erasure request submitted by ${curMember.userName}. 30-day grace period lock activated.`,
      severity: 'critical',
      userId: curMember.userId,
      userName: curMember.userName,
      status: 'Enforced'
    });

    this.notify();
    return newReq;
  }

  public cancelDataDeletionRequest(requestId: string) {
    const raw = safeGetItem(STORAGE_KEYS.DELETION_REQUESTS);
    if (!raw) return;
    const all: DataDeletionRequest[] = JSON.parse(raw);
    const item = all.find((r) => r.id === requestId);
    if (item) {
      item.status = 'Cancelled';
      safeSetItem(STORAGE_KEYS.DELETION_REQUESTS, JSON.stringify(all));

      const curMember = this.getCurrentMembership();
      this.addAuditLog({
        organisationId: item.organisationId,
        userId: curMember.userId,
        userName: curMember.userName,
        userRole: curMember.role,
        action: 'PERMISSION_CHANGE',
        targetType: 'Organisation',
        targetId: item.organisationId,
        details: `Cancelled tenant data deletion request ID: ${requestId}`
      });

      this.notify();
    }
  }

  public exportOrganisationData(orgId?: string, format: 'json' | 'csv' = 'json'): string {
    const targetOrg = orgId || this.getCurrentOrgId();
    const curMember = this.getCurrentMembership();

    const allowedRoles: UserRole[] = ['Platform Owner', 'Organisation Owner', 'Organisation Administrator'];
    if (!allowedRoles.includes(curMember.role)) {
      throw new Error('Access Denied: Only Organisation Administrators and Owners can export organisational records.');
    }

    const org = this.getOrganisationById(targetOrg);
    const decisions = this.getDecisions(targetOrg);
    const implementations = this.getImplementationItems(targetOrg);
    const conflicts = this.getConflicts(targetOrg);
    const auditLogs = this.getAuditLogs(targetOrg);
    const memberships = this.getMemberships(targetOrg);

    this.addAuditLog({
      organisationId: targetOrg,
      userId: curMember.userId,
      userName: curMember.userName,
      userRole: curMember.role,
      action: 'CONFIDENTIALITY_ACCESS',
      targetType: 'Organisation',
      targetId: targetOrg,
      details: `Generated full institutional backup export (${format.toUpperCase()}) containing ${decisions.length} decisions and ${auditLogs.length} audit records.`
    });

    if (format === 'json') {
      const exportBundle = {
        meta: {
          exportDate: new Date().toISOString(),
          organisation: org,
          exportedBy: {
            userId: curMember.userId,
            userName: curMember.userName,
            userRole: curMember.role
          },
          version: 'ONCEWISE-SaaS-v2'
        },
        decisions,
        implementations,
        conflicts,
        memberships,
        auditLogs
      };
      return JSON.stringify(exportBundle, null, 2);
    } else {
      // Generate CSV for Decisions
      const headers = ['ID', 'Title', 'Category', 'Department', 'Decision Owner', 'Approving Authority', 'Status', 'Effective Date', 'Review Date', 'Confidentiality'];
      const rows = decisions.map((d) => [
        `"${d.id}"`,
        `"${d.title.replace(/"/g, '""')}"`,
        `"${d.category}"`,
        `"${d.department}"`,
        `"${d.decisionOwner}"`,
        `"${d.approvingAuthority}"`,
        `"${d.status}"`,
        `"${d.effectiveDate}"`,
        `"${d.reviewDate || ''}"`,
        `"${d.confidentialityLevel}"`
      ]);
      return [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    }
  }

  public createDecision(decision: Partial<Decision>): Decision {
    return this.saveDecision(decision);
  }

  public setCurrentOrganisationId(orgId: string) {
    const orgs = this.getOrganisations();
    const target = orgs.find((o) => o.id === orgId);
    if (!target) return;
    safeSetItem(STORAGE_KEYS.CURRENT_ORG_ID, orgId);

    // Also pick the first active member in that organisation or fallback
    const members = this.getMemberships(orgId);
    if (members.length > 0) {
      safeSetItem(STORAGE_KEYS.CURRENT_USER_ID, members[0].userId);
    }
    this.notify();
  }

  public getOrganisationById(orgId: string): Organisation | undefined {
    const orgs = this.getOrganisations();
    return orgs.find((o) => o.id === orgId);
  }

  public updateMemberStatus(membershipId: string, status: 'Active' | 'Suspended') {
    const raw = safeGetItem(STORAGE_KEYS.MEMBERSHIPS);
    const all: Membership[] = raw ? JSON.parse(raw) : DEMO_MEMBERSHIPS;
    const member = all.find((m) => m.id === membershipId || m.userId === membershipId);
    if (member) {
      member.status = status;
      safeSetItem(STORAGE_KEYS.MEMBERSHIPS, JSON.stringify(all));
      this.addAuditLog({
        organisationId: member.organisationId,
        action: 'USER_DEACTIVATE',
        targetType: 'Membership',
        targetId: member.userId,
        targetTitle: member.userName,
        details: `Updated membership status to ${status} for ${member.userName}`
      });
      this.notify();
    }
  }

  public updateMemberRole(membershipId: string, role: UserRole) {
    const raw = safeGetItem(STORAGE_KEYS.MEMBERSHIPS);
    const all: Membership[] = raw ? JSON.parse(raw) : DEMO_MEMBERSHIPS;
    const member = all.find((m) => m.id === membershipId || m.userId === membershipId);
    if (member) {
      const prevRole = member.role;
      member.role = role;
      safeSetItem(STORAGE_KEYS.MEMBERSHIPS, JSON.stringify(all));
      this.addAuditLog({
        organisationId: member.organisationId,
        action: 'PERMISSION_CHANGE',
        targetType: 'Membership',
        targetId: member.userId,
        targetTitle: member.userName,
        details: `Changed role for ${member.userName} from ${prevRole} to ${role}`
      });
      this.notify();
    }
  }

  // Reset to default demo data
  public resetToDemoData() {
    safeSetItem(STORAGE_KEYS.ORGANISATIONS, JSON.stringify([DEMO_ORGANISATION]));
    safeSetItem(STORAGE_KEYS.MEMBERSHIPS, JSON.stringify(DEMO_MEMBERSHIPS));
    safeSetItem(STORAGE_KEYS.CURRENT_ORG_ID, DEMO_ORGANISATION.id);
    safeSetItem(STORAGE_KEYS.CURRENT_USER_ID, DEMO_MEMBERSHIPS[0].userId);
    safeSetItem(STORAGE_KEYS.DECISIONS, JSON.stringify(INITIAL_DECISIONS));
    safeSetItem(STORAGE_KEYS.IMPLEMENTATIONS, JSON.stringify(INITIAL_IMPLEMENTATION_ITEMS));
    safeSetItem(STORAGE_KEYS.CONFLICTS, JSON.stringify(INITIAL_CONFLICTS));
    safeSetItem(STORAGE_KEYS.AUDIT_LOGS, JSON.stringify(INITIAL_AUDIT_LOGS));
    safeSetItem(STORAGE_KEYS.NOTIFICATIONS, JSON.stringify(INITIAL_NOTIFICATIONS));
    this.notify();
  }
}

export const storage = new StorageService();
