import {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  updateDoc,
  query,
  orderBy,
  onSnapshot,
  where,
  Unsubscribe
} from 'firebase/firestore';
import { db } from './firebase';
import {
  Organisation,
  Membership,
  Decision,
  ImplementationItem,
  ConflictRecord,
  AuditLogEntry,
  UserRole,
  DecisionStatus
} from '../types';
import {
  DEMO_ORGANISATION,
  DEMO_MEMBERSHIPS,
  INITIAL_DECISIONS,
  INITIAL_IMPLEMENTATION_ITEMS,
  INITIAL_CONFLICTS,
  INITIAL_AUDIT_LOGS
} from '../data/demoData';

export class FirestoreService {
  // --- Seed Initial Organisation Data ---
  public async seedOrganisationIfEmpty(orgId: string = DEMO_ORGANISATION.id, currentAuthUid?: string) {
    try {
      const orgRef = doc(db, 'organisations', orgId);
      const orgSnap = await getDoc(orgRef);

      if (!orgSnap.exists()) {
        console.log(`Bootstrapping tenant organisation ${orgId} to Cloud Firestore...`);
        // 1. Create Organisation
        await setDoc(orgRef, {
          ...DEMO_ORGANISATION,
          id: orgId,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        });

        // 2. Create Memberships
        for (const member of DEMO_MEMBERSHIPS) {
          const targetUid = member.userId === 'usr-1' && currentAuthUid ? currentAuthUid : member.userId;
          const memberRef = doc(db, 'organisations', orgId, 'memberships', targetUid);
          await setDoc(memberRef, {
            ...member,
            userId: targetUid,
            organisationId: orgId
          });
        }

        // 3. Seed Initial Decisions
        for (const decision of INITIAL_DECISIONS) {
          const decRef = doc(db, 'organisations', orgId, 'decisions', decision.id);
          await setDoc(decRef, {
            ...decision,
            organisationId: orgId
          });
        }

        // 4. Seed Implementation Items
        for (const item of INITIAL_IMPLEMENTATION_ITEMS) {
          const itemRef = doc(db, 'organisations', orgId, 'implementationItems', item.id);
          await setDoc(itemRef, {
            ...item,
            organisationId: orgId
          });
        }

        // 5. Seed Conflicts
        for (const conf of INITIAL_CONFLICTS) {
          const confRef = doc(db, 'organisations', orgId, 'conflicts', conf.id);
          await setDoc(confRef, {
            ...conf,
            organisationId: orgId
          });
        }

        // 6. Seed Initial Audit Logs
        for (const log of INITIAL_AUDIT_LOGS) {
          const logRef = doc(db, 'organisations', orgId, 'auditLogs', log.id);
          await setDoc(logRef, {
            ...log,
            organisationId: orgId
          });
        }
        console.log(`Successfully bootstrapped tenant organisation ${orgId} in Cloud Firestore.`);
      }
    } catch (err: any) {
      console.warn('Seed operation status:', err?.message || err);
    }
  }

  // --- Organisation Tenant ---
  public async getOrganisation(orgId: string): Promise<Organisation | null> {
    try {
      const snap = await getDoc(doc(db, 'organisations', orgId));
      if (snap.exists()) {
        return snap.data() as Organisation;
      }
      return null;
    } catch (error) {
      console.error('getOrganisation error:', error);
      return null;
    }
  }

  public async updateOrganisation(orgId: string, updates: Partial<Organisation>): Promise<void> {
    const orgRef = doc(db, 'organisations', orgId);
    await updateDoc(orgRef, {
      ...updates,
      updatedAt: new Date().toISOString()
    });
  }

  // --- Memberships & RBAC ---
  public async getMemberships(orgId: string): Promise<Membership[]> {
    try {
      const snap = await getDocs(collection(db, 'organisations', orgId, 'memberships'));
      const list: Membership[] = [];
      snap.forEach((d) => list.push(d.data() as Membership));
      return list;
    } catch (error) {
      console.error('getMemberships error:', error);
      return [];
    }
  }

  public async getMembership(orgId: string, userId: string): Promise<Membership | null> {
    try {
      const snap = await getDoc(doc(db, 'organisations', orgId, 'memberships', userId));
      if (snap.exists()) {
        return snap.data() as Membership;
      }
      return null;
    } catch (error) {
      console.error('getMembership error:', error);
      return null;
    }
  }

  public async setMembership(orgId: string, membership: Membership): Promise<void> {
    const memRef = doc(db, 'organisations', orgId, 'memberships', membership.userId);
    await setDoc(memRef, {
      ...membership,
      organisationId: orgId
    }, { merge: true });
  }

  // --- Decisions ---
  public subscribeDecisions(orgId: string, onUpdate: (decisions: Decision[]) => void, onError?: (err: Error) => void): Unsubscribe {
    const q = collection(db, 'organisations', orgId, 'decisions');
    return onSnapshot(
      q,
      (snapshot) => {
        const list: Decision[] = [];
        snapshot.forEach((docSnap) => {
          list.push(docSnap.data() as Decision);
        });
        // Sort newest first
        list.sort((a, b) => new Date(b.createdAt || b.decisionDate).getTime() - new Date(a.createdAt || a.decisionDate).getTime());
        onUpdate(list);
      },
      (error) => {
        console.error('subscribeDecisions error:', error);
        if (onError) onError(error);
      }
    );
  }

  public async getDecisions(orgId: string): Promise<Decision[]> {
    try {
      const snap = await getDocs(collection(db, 'organisations', orgId, 'decisions'));
      const list: Decision[] = [];
      snap.forEach((d) => list.push(d.data() as Decision));
      list.sort((a, b) => new Date(b.createdAt || b.decisionDate).getTime() - new Date(a.createdAt || a.decisionDate).getTime());
      return list;
    } catch (error) {
      console.error('getDecisions error:', error);
      return [];
    }
  }

  public async saveDecision(
    orgId: string,
    decision: Partial<Decision>,
    currentUser: { uid: string; name: string; role: UserRole; department: string }
  ): Promise<Decision> {
    const decId = decision.id || `dec-${new Date().getFullYear()}-${String(Math.floor(Math.random() * 900) + 100)}`;
    const decRef = doc(db, 'organisations', orgId, 'decisions', decId);
    const existingSnap = await getDoc(decRef);

    let savedDecision: Decision;

    if (existingSnap.exists()) {
      const existing = existingSnap.data() as Decision;
      const newVersion = (existing.version || 1) + 1;
      const versionHistory = existing.versionHistory || [];
      versionHistory.push({
        version: existing.version || 1,
        modifiedAt: new Date().toISOString(),
        modifiedBy: currentUser.name,
        changeSummary: `Updated fields: ${Object.keys(decision).join(', ')}`,
        snapshot: { ...existing }
      });

      savedDecision = {
        ...existing,
        ...decision,
        organisationId: orgId,
        version: newVersion,
        versionHistory,
        updatedAt: new Date().toISOString()
      };

      await setDoc(decRef, savedDecision);

      await this.addAuditLog(orgId, {
        userId: currentUser.uid,
        userName: currentUser.name,
        userRole: currentUser.role,
        action: 'DECISION_EDIT',
        targetType: 'Decision',
        targetId: savedDecision.id,
        targetTitle: savedDecision.title,
        details: `Modified decision v${newVersion} via Cloud Firestore. Current status: ${savedDecision.status}`
      });
    } else {
      savedDecision = {
        id: decId,
        organisationId: orgId,
        title: decision.title || 'Untitled Decision',
        summary: decision.summary || '',
        detailedContext: decision.detailedContext || '',
        reasonForDecision: decision.reasonForDecision || '',
        category: decision.category || 'General Governance',
        department: decision.department || currentUser.department || 'Administration',
        decisionOwner: decision.decisionOwner || currentUser.name,
        approvingAuthority: decision.approvingAuthority || 'Executive Committee',
        decisionDate: decision.decisionDate || new Date().toISOString().split('T')[0],
        effectiveDate: decision.effectiveDate || new Date().toISOString().split('T')[0],
        reviewDate: decision.reviewDate || new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        expiryDate: decision.expiryDate,
        affectedDepartments: decision.affectedDepartments || [currentUser.department || 'Administration'],
        affectedRoles: decision.affectedRoles || ['All Department Staff'],
        affectedGroups: decision.affectedGroups || ['General Faculty'],
        relatedDocuments: decision.relatedDocuments || [],
        confidentialityLevel: decision.confidentialityLevel || 'Normal',
        status: decision.status || 'Draft',
        version: 1,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        createdBy: currentUser.name,
        versionHistory: [
          {
            version: 1,
            modifiedAt: new Date().toISOString(),
            modifiedBy: currentUser.name,
            changeSummary: 'Initial decision creation in ONCEWISE.',
            snapshot: {}
          }
        ]
      };

      await setDoc(decRef, savedDecision);

      await this.addAuditLog(orgId, {
        userId: currentUser.uid,
        userName: currentUser.name,
        userRole: currentUser.role,
        action: 'DECISION_CREATE',
        targetType: 'Decision',
        targetId: savedDecision.id,
        targetTitle: savedDecision.title,
        details: `Created decision record in status: ${savedDecision.status}`
      });
    }

    return savedDecision;
  }

  public async updateDecisionStatus(
    orgId: string,
    decisionId: string,
    newStatus: DecisionStatus,
    reasonOrNotes: string,
    currentUser: { uid: string; name: string; role: UserRole },
    supersededById?: string
  ): Promise<Decision | null> {
    const decRef = doc(db, 'organisations', orgId, 'decisions', decisionId);
    const snap = await getDoc(decRef);
    if (!snap.exists()) return null;

    const existing = snap.data() as Decision;
    const prevStatus = existing.status;

    const updates: Partial<Decision> = {
      status: newStatus,
      updatedAt: new Date().toISOString()
    };

    if (supersededById) {
      updates.supersededBy = supersededById;
    }

    await updateDoc(decRef, updates);
    const updated = { ...existing, ...updates };

    let actionName: any = 'DECISION_REVIEW';
    if (newStatus === 'Superseded') actionName = 'DECISION_SUPERSEDE';
    else if (newStatus === 'Approved' || newStatus === 'Active') actionName = 'DECISION_APPROVE';
    else if (newStatus === 'Renewed') actionName = 'DECISION_RENEW';

    await this.addAuditLog(orgId, {
      userId: currentUser.uid,
      userName: currentUser.name,
      userRole: currentUser.role,
      action: actionName,
      targetType: 'Decision',
      targetId: existing.id,
      targetTitle: existing.title,
      details: `Status transitioned from ${prevStatus} to ${newStatus}. Notes: ${reasonOrNotes || 'Sign-off'}`
    });

    return updated;
  }

  // --- Implementation Items ---
  public subscribeImplementationItems(orgId: string, onUpdate: (items: ImplementationItem[]) => void): Unsubscribe {
    const q = collection(db, 'organisations', orgId, 'implementationItems');
    return onSnapshot(q, (snap) => {
      const list: ImplementationItem[] = [];
      snap.forEach((d) => list.push(d.data() as ImplementationItem));
      list.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      onUpdate(list);
    });
  }

  public async saveImplementationItem(
    orgId: string,
    item: Partial<ImplementationItem>,
    currentUser: { uid: string; name: string; role: UserRole }
  ): Promise<ImplementationItem> {
    const id = item.id || `imp-${String(Math.floor(Math.random() * 9000) + 1000)}`;
    const ref = doc(db, 'organisations', orgId, 'implementationItems', id);
    const snap = await getDoc(ref);

    let saved: ImplementationItem;
    if (snap.exists()) {
      saved = {
        ...snap.data() as ImplementationItem,
        ...item,
        organisationId: orgId,
        updatedAt: new Date().toISOString()
      };
      await setDoc(ref, saved);
    } else {
      saved = {
        id,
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
      await setDoc(ref, saved);

      await this.addAuditLog(orgId, {
        userId: currentUser.uid,
        userName: currentUser.name,
        userRole: currentUser.role,
        action: 'IMPLEMENTATION_CREATE',
        targetType: 'ImplementationItem',
        targetId: saved.id,
        targetTitle: saved.description,
        details: `Created implementation requirement for decision ${saved.decisionId}`
      });
    }

    return saved;
  }

  public async reportImplementationComplete(
    orgId: string,
    itemId: string,
    evidenceNotes: string,
    evidenceUrl: string | undefined,
    currentUser: { uid: string; name: string; role: UserRole }
  ): Promise<ImplementationItem | null> {
    const ref = doc(db, 'organisations', orgId, 'implementationItems', itemId);
    const snap = await getDoc(ref);
    if (!snap.exists()) return null;

    const item = snap.data() as ImplementationItem;
    item.status = 'Reported Complete';
    item.reportedBy = currentUser.name;
    item.reportedDate = new Date().toISOString().split('T')[0];
    item.evidenceNotes = evidenceNotes;
    item.evidenceUrl = evidenceUrl || '';
    item.updatedAt = new Date().toISOString();

    await setDoc(ref, item);

    await this.addAuditLog(orgId, {
      userId: currentUser.uid,
      userName: currentUser.name,
      userRole: currentUser.role,
      action: 'IMPLEMENTATION_REPORT',
      targetType: 'ImplementationItem',
      targetId: item.id,
      targetTitle: item.description,
      details: `Reported complete by ${currentUser.name}. Evidence: ${evidenceNotes}. Awaiting human review verification.`
    });

    return item;
  }

  public async verifyImplementation(
    orgId: string,
    itemId: string,
    verified: boolean,
    verificationNotes: string,
    currentUser: { uid: string; name: string; role: UserRole }
  ): Promise<ImplementationItem | null> {
    const ref = doc(db, 'organisations', orgId, 'implementationItems', itemId);
    const snap = await getDoc(ref);
    if (!snap.exists()) return null;

    const item = snap.data() as ImplementationItem;
    item.status = verified ? 'Verified' : 'Rejected';
    item.verifiedBy = currentUser.name;
    item.verifiedDate = new Date().toISOString().split('T')[0];
    item.verificationNotes = verificationNotes;
    item.updatedAt = new Date().toISOString();

    await setDoc(ref, item);

    await this.addAuditLog(orgId, {
      userId: currentUser.uid,
      userName: currentUser.name,
      userRole: currentUser.role,
      action: 'IMPLEMENTATION_VERIFY',
      targetType: 'ImplementationItem',
      targetId: item.id,
      targetTitle: item.description,
      details: `${verified ? 'VERIFIED' : 'REJECTED'} by ${currentUser.name} (${currentUser.role}). Notes: ${verificationNotes}`
    });

    return item;
  }

  // --- Conflicts ---
  public subscribeConflicts(orgId: string, onUpdate: (conflicts: ConflictRecord[]) => void): Unsubscribe {
    const q = collection(db, 'organisations', orgId, 'conflicts');
    return onSnapshot(q, (snap) => {
      const list: ConflictRecord[] = [];
      snap.forEach((d) => list.push(d.data() as ConflictRecord));
      onUpdate(list);
    });
  }

  public async saveConflict(
    orgId: string,
    conflict: Partial<ConflictRecord>,
    currentUser?: { uid: string; name: string; role: UserRole }
  ): Promise<ConflictRecord> {
    const id = conflict.id || `conf-${String(Math.floor(Math.random() * 900) + 100)}`;
    const ref = doc(db, 'organisations', orgId, 'conflicts', id);
    const saved: ConflictRecord = {
      id,
      organisationId: orgId,
      decisionIdA: conflict.decisionIdA || '',
      decisionIdB: conflict.decisionIdB || '',
      decisionTitleA: conflict.decisionTitleA || '',
      decisionTitleB: conflict.decisionTitleB || '',
      conflictType: conflict.conflictType || 'Contradictory Instructions',
      description: conflict.description || '',
      severity: conflict.severity || 'Medium',
      status: conflict.status || 'Active',
      detectedAt: new Date().toISOString()
    };

    await setDoc(ref, saved);
    return saved;
  }

  public async updateConflictStatus(
    orgId: string,
    conflictId: string,
    status: 'Active' | 'Reviewed' | 'Dismissed',
    resolutionNotes: string,
    currentUser: { uid: string; name: string; role: UserRole }
  ): Promise<void> {
    const ref = doc(db, 'organisations', orgId, 'conflicts', conflictId);
    await updateDoc(ref, {
      status,
      reviewedBy: currentUser.name,
      resolutionNotes
    });

    await this.addAuditLog(orgId, {
      userId: currentUser.uid,
      userName: currentUser.name,
      userRole: currentUser.role,
      action: 'PERMISSION_CHANGE',
      targetType: 'Conflict',
      targetId: conflictId,
      targetTitle: `Conflict ${conflictId}`,
      details: `Conflict status updated to ${status} by ${currentUser.name}. Notes: ${resolutionNotes || 'Review sign-off'}`
    });
  }

  // --- Audit Logs ---
  public subscribeAuditLogs(orgId: string, onUpdate: (logs: AuditLogEntry[]) => void): Unsubscribe {
    const q = collection(db, 'organisations', orgId, 'auditLogs');
    return onSnapshot(q, (snap) => {
      const list: AuditLogEntry[] = [];
      snap.forEach((d) => list.push(d.data() as AuditLogEntry));
      list.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
      onUpdate(list);
    });
  }

  public async addAuditLog(
    orgId: string,
    entry: Omit<AuditLogEntry, 'id' | 'organisationId' | 'timestamp'> & { timestamp?: string }
  ): Promise<AuditLogEntry> {
    const id = `aud-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
    const ref = doc(db, 'organisations', orgId, 'auditLogs', id);
    const log: AuditLogEntry = {
      id,
      organisationId: orgId,
      userId: entry.userId,
      userName: entry.userName,
      userRole: entry.userRole,
      action: entry.action,
      targetType: entry.targetType,
      targetId: entry.targetId,
      targetTitle: entry.targetTitle,
      details: entry.details,
      timestamp: entry.timestamp || new Date().toISOString()
    };

    await setDoc(ref, log);
    return log;
  }
}

export const firestoreService = new FirestoreService();
