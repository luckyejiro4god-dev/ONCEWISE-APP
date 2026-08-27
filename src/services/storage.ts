import {
  Organisation,
  Membership,
  Decision,
  ImplementationItem,
  ConflictRecord,
  ConflictResolutionAction,
  AuditLogEntry,
  NotificationItem,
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
  ORGANISATIONS: 'oncewise_organisations'
};

class StorageService {
  private listeners: Set<() => void> = new Set();

  constructor() {
    this.initDefaults();
  }

  private initDefaults() {
    if (!localStorage.getItem(STORAGE_KEYS.ORGANISATIONS)) {
      localStorage.setItem(STORAGE_KEYS.ORGANISATIONS, JSON.stringify([DEMO_ORGANISATION]));
    }
    if (!localStorage.getItem(STORAGE_KEYS.MEMBERSHIPS)) {
      localStorage.setItem(STORAGE_KEYS.MEMBERSHIPS, JSON.stringify(DEMO_MEMBERSHIPS));
    }
    if (!localStorage.getItem(STORAGE_KEYS.CURRENT_ORG_ID)) {
      localStorage.setItem(STORAGE_KEYS.CURRENT_ORG_ID, DEMO_ORGANISATION.id);
    }
    if (!localStorage.getItem(STORAGE_KEYS.CURRENT_USER_ID)) {
      localStorage.setItem(STORAGE_KEYS.CURRENT_USER_ID, DEMO_MEMBERSHIPS[0].userId); // Marcus Vance
    }
    if (!localStorage.getItem(STORAGE_KEYS.DECISIONS)) {
      localStorage.setItem(STORAGE_KEYS.DECISIONS, JSON.stringify(INITIAL_DECISIONS));
    }
    if (!localStorage.getItem(STORAGE_KEYS.IMPLEMENTATIONS)) {
      localStorage.setItem(STORAGE_KEYS.IMPLEMENTATIONS, JSON.stringify(INITIAL_IMPLEMENTATION_ITEMS));
    }
    if (!localStorage.getItem(STORAGE_KEYS.CONFLICTS)) {
      localStorage.setItem(STORAGE_KEYS.CONFLICTS, JSON.stringify(INITIAL_CONFLICTS));
    }
    if (!localStorage.getItem(STORAGE_KEYS.AUDIT_LOGS)) {
      localStorage.setItem(STORAGE_KEYS.AUDIT_LOGS, JSON.stringify(INITIAL_AUDIT_LOGS));
    }
    if (!localStorage.getItem(STORAGE_KEYS.NOTIFICATIONS)) {
      localStorage.setItem(STORAGE_KEYS.NOTIFICATIONS, JSON.stringify(INITIAL_NOTIFICATIONS));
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
    return localStorage.getItem(STORAGE_KEYS.CURRENT_ORG_ID) || DEMO_ORGANISATION.id;
  }

  public setCurrentOrgId(orgId: string) {
    localStorage.setItem(STORAGE_KEYS.CURRENT_ORG_ID, orgId);
    this.notify();
  }

  public getCurrentUserId(): string {
    return localStorage.getItem(STORAGE_KEYS.CURRENT_USER_ID) || 'usr-1';
  }

  public setCurrentUserId(userId: string) {
    localStorage.setItem(STORAGE_KEYS.CURRENT_USER_ID, userId);
    this.notify();
  }

  public getOrganisations(): Organisation[] {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.ORGANISATIONS);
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
      const data = localStorage.getItem(STORAGE_KEYS.MEMBERSHIPS);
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
      const data = localStorage.getItem(STORAGE_KEYS.DECISIONS);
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
    const allData = localStorage.getItem(STORAGE_KEYS.DECISIONS);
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

    localStorage.setItem(STORAGE_KEYS.DECISIONS, JSON.stringify(allDecisions));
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
    const allData = localStorage.getItem(STORAGE_KEYS.DECISIONS);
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
    localStorage.setItem(STORAGE_KEYS.DECISIONS, JSON.stringify(allDecisions));
    this.notify();
    return existing;
  }

  public deleteDecision(id: string): boolean {
    try {
      const allData = localStorage.getItem(STORAGE_KEYS.DECISIONS);
      const allDecisions: Decision[] = allData ? JSON.parse(allData) : INITIAL_DECISIONS;
      const filtered = allDecisions.filter((d) => d.id !== id);
      if (filtered.length !== allDecisions.length) {
        localStorage.setItem(STORAGE_KEYS.DECISIONS, JSON.stringify(filtered));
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
      const data = localStorage.getItem(STORAGE_KEYS.IMPLEMENTATIONS);
      const all: ImplementationItem[] = data ? JSON.parse(data) : INITIAL_IMPLEMENTATION_ITEMS;
      return all.filter((i) => i.organisationId === targetOrg);
    } catch {
      return INITIAL_IMPLEMENTATION_ITEMS;
    }
  }

  public saveImplementationItem(item: Partial<ImplementationItem>): ImplementationItem {
    const orgId = this.getCurrentOrgId();
    const allData = localStorage.getItem(STORAGE_KEYS.IMPLEMENTATIONS);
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

    localStorage.setItem(STORAGE_KEYS.IMPLEMENTATIONS, JSON.stringify(allItems));
    this.notify();
    return savedItem;
  }

  public reportImplementationComplete(
    itemId: string,
    evidenceNotes: string,
    evidenceUrl?: string
  ): ImplementationItem | null {
    const allData = localStorage.getItem(STORAGE_KEYS.IMPLEMENTATIONS);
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
    localStorage.setItem(STORAGE_KEYS.IMPLEMENTATIONS, JSON.stringify(allItems));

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
    const allData = localStorage.getItem(STORAGE_KEYS.IMPLEMENTATIONS);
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
    localStorage.setItem(STORAGE_KEYS.IMPLEMENTATIONS, JSON.stringify(allItems));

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
      const data = localStorage.getItem(STORAGE_KEYS.CONFLICTS);
      const all: ConflictRecord[] = data ? JSON.parse(data) : INITIAL_CONFLICTS;
      // Strict multi-tenant isolation: only return conflicts matching the target organization
      return all.filter((c) => c.organisationId === targetOrg);
    } catch {
      return INITIAL_CONFLICTS.filter((c) => c.organisationId === targetOrg);
    }
  }

  public saveConflict(conflict: Partial<ConflictRecord>): ConflictRecord {
    const orgId = conflict.organisationId || this.getCurrentOrgId();
    const allData = localStorage.getItem(STORAGE_KEYS.CONFLICTS);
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

    localStorage.setItem(STORAGE_KEYS.CONFLICTS, JSON.stringify(allConflicts));
    this.notify();
    return saved;
  }

  public deleteConflict(conflictId: string): boolean {
    try {
      const allData = localStorage.getItem(STORAGE_KEYS.CONFLICTS);
      const allConflicts: ConflictRecord[] = allData ? JSON.parse(allData) : INITIAL_CONFLICTS;
      const filtered = allConflicts.filter((c) => c.id !== conflictId);
      if (filtered.length !== allConflicts.length) {
        localStorage.setItem(STORAGE_KEYS.CONFLICTS, JSON.stringify(filtered));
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
    const allData = localStorage.getItem(STORAGE_KEYS.CONFLICTS);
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
    localStorage.setItem(STORAGE_KEYS.CONFLICTS, JSON.stringify(allConflicts));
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
      const data = localStorage.getItem(STORAGE_KEYS.AUDIT_LOGS);
      const all: AuditLogEntry[] = data ? JSON.parse(data) : INITIAL_AUDIT_LOGS;
      return all.filter((l) => l.organisationId === targetOrg);
    } catch {
      return INITIAL_AUDIT_LOGS;
    }
  }

  public addAuditLog(entry: Omit<AuditLogEntry, 'id' | 'organisationId' | 'userId' | 'userName' | 'userRole' | 'timestamp'> & { timestamp?: string }) {
    const orgId = this.getCurrentOrgId();
    const currentMember = this.getCurrentMembership();
    const allData = localStorage.getItem(STORAGE_KEYS.AUDIT_LOGS);
    const allLogs: AuditLogEntry[] = allData ? JSON.parse(allData) : INITIAL_AUDIT_LOGS;

    const logEntry: AuditLogEntry = {
      id: `aud-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      organisationId: orgId,
      userId: currentMember.userId,
      userName: currentMember.userName,
      userRole: currentMember.role,
      action: entry.action,
      targetType: entry.targetType,
      targetId: entry.targetId,
      targetTitle: entry.targetTitle,
      details: entry.details,
      timestamp: entry.timestamp || new Date().toISOString()
    };

    allLogs.unshift(logEntry);
    localStorage.setItem(STORAGE_KEYS.AUDIT_LOGS, JSON.stringify(allLogs));
    this.notify();
    return logEntry;
  }

  // --- Notifications ---

  public getNotifications(orgId?: string): NotificationItem[] {
    const targetOrg = orgId || this.getCurrentOrgId();
    try {
      const data = localStorage.getItem(STORAGE_KEYS.NOTIFICATIONS);
      const all: NotificationItem[] = data ? JSON.parse(data) : INITIAL_NOTIFICATIONS;
      return all.filter((n) => n.organisationId === targetOrg);
    } catch {
      return INITIAL_NOTIFICATIONS;
    }
  }

  public markNotificationAsRead(id: string) {
    const allData = localStorage.getItem(STORAGE_KEYS.NOTIFICATIONS);
    const allNotifs: NotificationItem[] = allData ? JSON.parse(allData) : INITIAL_NOTIFICATIONS;
    const item = allNotifs.find((n) => n.id === id);
    if (item) {
      item.read = true;
      localStorage.setItem(STORAGE_KEYS.NOTIFICATIONS, JSON.stringify(allNotifs));
      this.notify();
    }
  }

  // Reset to default demo data
  public resetToDemoData() {
    localStorage.setItem(STORAGE_KEYS.ORGANISATIONS, JSON.stringify([DEMO_ORGANISATION]));
    localStorage.setItem(STORAGE_KEYS.MEMBERSHIPS, JSON.stringify(DEMO_MEMBERSHIPS));
    localStorage.setItem(STORAGE_KEYS.CURRENT_ORG_ID, DEMO_ORGANISATION.id);
    localStorage.setItem(STORAGE_KEYS.CURRENT_USER_ID, DEMO_MEMBERSHIPS[0].userId);
    localStorage.setItem(STORAGE_KEYS.DECISIONS, JSON.stringify(INITIAL_DECISIONS));
    localStorage.setItem(STORAGE_KEYS.IMPLEMENTATIONS, JSON.stringify(INITIAL_IMPLEMENTATION_ITEMS));
    localStorage.setItem(STORAGE_KEYS.CONFLICTS, JSON.stringify(INITIAL_CONFLICTS));
    localStorage.setItem(STORAGE_KEYS.AUDIT_LOGS, JSON.stringify(INITIAL_AUDIT_LOGS));
    localStorage.setItem(STORAGE_KEYS.NOTIFICATIONS, JSON.stringify(INITIAL_NOTIFICATIONS));
    this.notify();
  }
}

export const storage = new StorageService();
