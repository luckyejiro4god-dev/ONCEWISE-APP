import {
  Decision,
  DecisionStatus,
  UserRole,
  LifecycleTransitionRecord,
  DecisionVersion,
  AuditLogEntry
} from '../types';
import { storage } from './storage';

export interface TransitionPermissionResult {
  allowed: boolean;
  reason?: string;
  requiredRoles?: UserRole[];
}

export interface TransitionDefinition {
  targetStatus: DecisionStatus;
  label: string;
  description: string;
  buttonVariant: 'primary' | 'success' | 'warning' | 'danger' | 'info' | 'purple';
  requiresConfirmation: boolean;
  confirmationTitle: string;
  confirmationMessage: string;
  requiresReason: boolean;
  requiresReviewDate?: boolean;
  requiresSupersedingDecision?: boolean;
  allowedRoles: UserRole[];
}

export class DecisionLifecycleEngine {
  /**
   * Available transitions map by current status
   */
  public static getPossibleTransitions(currentStatus: DecisionStatus): TransitionDefinition[] {
    switch (currentStatus) {
      case 'Draft':
        return [
          {
            targetStatus: 'Submitted for Review',
            label: 'Submit for Review',
            description: 'Submit draft decision to Governance Reviewers for formal evaluation.',
            buttonVariant: 'purple',
            requiresConfirmation: true,
            confirmationTitle: 'Submit Decision for Formal Review',
            confirmationMessage: 'Are you sure you want to submit this decision? It will lock basic editing and notify the review authority.',
            requiresReason: false,
            allowedRoles: [
              'Platform Owner',
              'Organisation Owner',
              'Organisation Administrator',
              'Decision Manager'
            ]
          }
        ];

      case 'Submitted for Review':
        return [
          {
            targetStatus: 'Approved',
            label: 'Formally Approve',
            description: 'Grant formal governance approval to enact this institutional decision.',
            buttonVariant: 'success',
            requiresConfirmation: true,
            confirmationTitle: 'Grant Formal Decision Approval',
            confirmationMessage: 'By approving this decision, you officially authorize its institutional directives and commit required department resources.',
            requiresReason: true,
            allowedRoles: [
              'Platform Owner',
              'Organisation Owner',
              'Organisation Administrator',
              'Reviewer'
            ]
          },
          {
            targetStatus: 'Draft',
            label: 'Return for Revision',
            description: 'Reject current draft or request amendments from the authoring manager.',
            buttonVariant: 'warning',
            requiresConfirmation: true,
            confirmationTitle: 'Request Decision Revision',
            confirmationMessage: 'Return this decision to Draft status with revision instructions.',
            requiresReason: true,
            allowedRoles: [
              'Platform Owner',
              'Organisation Owner',
              'Organisation Administrator',
              'Reviewer'
            ]
          }
        ];

      case 'Approved':
        return [
          {
            targetStatus: 'Active',
            label: 'Directly Activate Policy',
            description: 'Enact policy immediately if no separate operational implementation is required.',
            buttonVariant: 'success',
            requiresConfirmation: true,
            confirmationTitle: 'Directly Activate Policy',
            confirmationMessage: 'Activate this approved decision across all affected departments and roles immediately.',
            requiresReason: false,
            allowedRoles: [
              'Platform Owner',
              'Organisation Owner',
              'Organisation Administrator',
              'Reviewer',
              'Decision Manager'
            ]
          },
          {
            targetStatus: 'Implementation',
            label: 'Initiate Implementation Phase',
            description: 'Begin execution and assign department evidence collection requirements.',
            buttonVariant: 'info',
            requiresConfirmation: true,
            confirmationTitle: 'Initiate Operational Implementation',
            confirmationMessage: 'Move decision into active implementation and track department deliverables.',
            requiresReason: false,
            allowedRoles: [
              'Platform Owner',
              'Organisation Owner',
              'Organisation Administrator',
              'Reviewer',
              'Decision Manager'
            ]
          },
          {
            targetStatus: 'Under Review',
            label: 'Trigger Re-evaluation',
            description: 'Flag decision for scheduled or ad-hoc governance re-evaluation.',
            buttonVariant: 'warning',
            requiresConfirmation: true,
            confirmationTitle: 'Trigger Re-evaluation',
            confirmationMessage: 'Place approved decision under review for potential amendments.',
            requiresReason: true,
            allowedRoles: [
              'Platform Owner',
              'Organisation Owner',
              'Organisation Administrator',
              'Reviewer'
            ]
          }
        ];

      case 'Implementation':
        return [
          {
            targetStatus: 'Verification',
            label: 'Submit for Implementation Verification',
            description: 'Submit collected department implementation evidence for formal governance sign-off.',
            buttonVariant: 'purple',
            requiresConfirmation: true,
            confirmationTitle: 'Submit for Evidence Verification',
            confirmationMessage: 'Notify Reviewers that required implementation tasks have documented evidence ready for audit.',
            requiresReason: false,
            allowedRoles: [
              'Platform Owner',
              'Organisation Owner',
              'Organisation Administrator',
              'Reviewer',
              'Decision Manager'
            ]
          },
          {
            targetStatus: 'Active',
            label: 'Mark Active (Implementation Complete)',
            description: 'Fast-track to Active if all critical milestones are documented.',
            buttonVariant: 'success',
            requiresConfirmation: true,
            confirmationTitle: 'Enact Active Status',
            confirmationMessage: 'Mark decision fully Active in the institutional register.',
            requiresReason: false,
            allowedRoles: [
              'Platform Owner',
              'Organisation Owner',
              'Organisation Administrator',
              'Reviewer'
            ]
          },
          {
            targetStatus: 'Under Review',
            label: 'Halt & Place Under Review',
            description: 'Pause implementation due to operational blocks or policy conflicts.',
            buttonVariant: 'warning',
            requiresConfirmation: true,
            confirmationTitle: 'Pause Implementation for Review',
            confirmationMessage: 'Pause execution and flag for executive governance review.',
            requiresReason: true,
            allowedRoles: [
              'Platform Owner',
              'Organisation Owner',
              'Organisation Administrator',
              'Reviewer'
            ]
          }
        ];

      case 'Verification':
        return [
          {
            targetStatus: 'Active',
            label: 'Verify Evidence & Enact Policy',
            description: 'Confirm all implementation requirements are verified with documentary proof and enact active status.',
            buttonVariant: 'success',
            requiresConfirmation: true,
            confirmationTitle: 'Verify Evidence & Enact Active Policy',
            confirmationMessage: 'Sign off on all submitted implementation proofs and confirm active institutional policy.',
            requiresReason: true,
            allowedRoles: [
              'Platform Owner',
              'Organisation Owner',
              'Organisation Administrator',
              'Reviewer'
            ]
          },
          {
            targetStatus: 'Implementation',
            label: 'Reject Evidence & Reopen Implementation',
            description: 'Request additional evidence or remediation from responsible departments.',
            buttonVariant: 'danger',
            requiresConfirmation: true,
            confirmationTitle: 'Reject Evidence & Reopen Tasks',
            confirmationMessage: 'Send decision back to Implementation phase with audit correction notes.',
            requiresReason: true,
            allowedRoles: [
              'Platform Owner',
              'Organisation Owner',
              'Organisation Administrator',
              'Reviewer'
            ]
          }
        ];

      case 'Active':
        return [
          {
            targetStatus: 'Under Review',
            label: 'Initiate Periodic / Ad-Hoc Review',
            description: 'Begin formal review cycle prior to renewal or policy sunset.',
            buttonVariant: 'warning',
            requiresConfirmation: true,
            confirmationTitle: 'Initiate Decision Review Cycle',
            confirmationMessage: 'Move decision into Under Review status for committee assessment.',
            requiresReason: true,
            allowedRoles: [
              'Platform Owner',
              'Organisation Owner',
              'Organisation Administrator',
              'Reviewer',
              'Decision Manager'
            ]
          },
          {
            targetStatus: 'Renewed',
            label: 'Renew Policy Cycle',
            description: 'Reaffirm decision validity and extend the next scheduled review date.',
            buttonVariant: 'success',
            requiresConfirmation: true,
            confirmationTitle: 'Renew Decision Cycle',
            confirmationMessage: 'Reaffirm active status and establish a new forward review date.',
            requiresReason: true,
            requiresReviewDate: true,
            allowedRoles: [
              'Platform Owner',
              'Organisation Owner',
              'Organisation Administrator',
              'Reviewer'
            ]
          },
          {
            targetStatus: 'Superseded',
            label: 'Supersede with New Policy',
            description: 'Retire this record in favor of a newer institutional decision while preserving complete historical records.',
            buttonVariant: 'danger',
            requiresConfirmation: true,
            confirmationTitle: 'Supersede Decision Record',
            confirmationMessage: 'Mark this decision as superseded by a successor decision. Both records will be permanently linked and retained in institutional memory.',
            requiresReason: true,
            requiresSupersedingDecision: true,
            allowedRoles: [
              'Platform Owner',
              'Organisation Owner',
              'Organisation Administrator',
              'Reviewer'
            ]
          },
          {
            targetStatus: 'Expired',
            label: 'Sunset / Mark Expired',
            description: 'Retire obsolete policy cleanly with immutable sunset reason.',
            buttonVariant: 'danger',
            requiresConfirmation: true,
            confirmationTitle: 'Expire / Sunset Decision',
            confirmationMessage: 'Retire this decision. It will remain searchable and immutable in historical memory.',
            requiresReason: true,
            allowedRoles: [
              'Platform Owner',
              'Organisation Owner',
              'Organisation Administrator',
              'Reviewer'
            ]
          }
        ];

      case 'Under Review':
        return [
          {
            targetStatus: 'Renewed',
            label: 'Renew Policy (Extend Review Cycle)',
            description: 'Conclude review favorably, reaffirm terms, and extend review schedule.',
            buttonVariant: 'success',
            requiresConfirmation: true,
            confirmationTitle: 'Renew Policy & Extend Review Cycle',
            confirmationMessage: 'Reaffirm this decision and establish the next formal review date.',
            requiresReason: true,
            requiresReviewDate: true,
            allowedRoles: [
              'Platform Owner',
              'Organisation Owner',
              'Organisation Administrator',
              'Reviewer'
            ]
          },
          {
            targetStatus: 'Active',
            label: 'Reactivate Without Changes',
            description: 'Conclude review and return to standard active status.',
            buttonVariant: 'info',
            requiresConfirmation: true,
            confirmationTitle: 'Reactivate Decision',
            confirmationMessage: 'Close review cycle and restore active status.',
            requiresReason: true,
            allowedRoles: [
              'Platform Owner',
              'Organisation Owner',
              'Organisation Administrator',
              'Reviewer'
            ]
          },
          {
            targetStatus: 'Modified',
            label: 'Approve & Release New Version (v+1)',
            description: 'Archive current version snapshot in history and release revised version.',
            buttonVariant: 'purple',
            requiresConfirmation: true,
            confirmationTitle: 'Release Revised Version',
            confirmationMessage: 'Increment version number and record snapshot of previous version in immutable history.',
            requiresReason: true,
            allowedRoles: [
              'Platform Owner',
              'Organisation Owner',
              'Organisation Administrator',
              'Reviewer'
            ]
          },
          {
            targetStatus: 'Superseded',
            label: 'Supersede with Successor Decision',
            description: 'Replace with successor decision and preserve historical link.',
            buttonVariant: 'danger',
            requiresConfirmation: true,
            confirmationTitle: 'Supersede Policy',
            confirmationMessage: 'Designate successor decision and archive this record.',
            requiresReason: true,
            requiresSupersedingDecision: true,
            allowedRoles: [
              'Platform Owner',
              'Organisation Owner',
              'Organisation Administrator',
              'Reviewer'
            ]
          },
          {
            targetStatus: 'Expired',
            label: 'Conclude as Expired / Sunset',
            description: 'Retire decision following committee review.',
            buttonVariant: 'danger',
            requiresConfirmation: true,
            confirmationTitle: 'Retire Decision as Expired',
            confirmationMessage: 'Conclude review with decision retirement.',
            requiresReason: true,
            allowedRoles: [
              'Platform Owner',
              'Organisation Owner',
              'Organisation Administrator',
              'Reviewer'
            ]
          }
        ];

      case 'Renewed':
        return [
          {
            targetStatus: 'Active',
            label: 'Return to Active State',
            description: 'Resume normal active operational status under renewed review schedule.',
            buttonVariant: 'success',
            requiresConfirmation: false,
            confirmationTitle: 'Return to Active State',
            confirmationMessage: 'Return renewed decision to standard Active register status.',
            requiresReason: false,
            allowedRoles: [
              'Platform Owner',
              'Organisation Owner',
              'Organisation Administrator',
              'Reviewer',
              'Decision Manager'
            ]
          },
          {
            targetStatus: 'Under Review',
            label: 'Re-open Review',
            description: 'Place renewed decision under review if unexpected circumstances arise.',
            buttonVariant: 'warning',
            requiresConfirmation: true,
            confirmationTitle: 'Re-open Review Cycle',
            confirmationMessage: 'Place renewed decision under review.',
            requiresReason: true,
            allowedRoles: [
              'Platform Owner',
              'Organisation Owner',
              'Organisation Administrator',
              'Reviewer'
            ]
          }
        ];

      case 'Modified':
        return [
          {
            targetStatus: 'Active',
            label: 'Enact Modified Version',
            description: 'Make modified version active across the organisation.',
            buttonVariant: 'success',
            requiresConfirmation: true,
            confirmationTitle: 'Enact Modified Decision',
            confirmationMessage: 'Enact the newly versioned decision.',
            requiresReason: false,
            allowedRoles: [
              'Platform Owner',
              'Organisation Owner',
              'Organisation Administrator',
              'Reviewer',
              'Decision Manager'
            ]
          },
          {
            targetStatus: 'Implementation',
            label: 'Initiate Modified Implementation',
            description: 'Track implementation deliverables required by the new version.',
            buttonVariant: 'info',
            requiresConfirmation: true,
            confirmationTitle: 'Initiate Modified Implementation',
            confirmationMessage: 'Begin execution of updated version requirements.',
            requiresReason: false,
            allowedRoles: [
              'Platform Owner',
              'Organisation Owner',
              'Organisation Administrator',
              'Reviewer',
              'Decision Manager'
            ]
          }
        ];

      case 'Expired':
        return [
          {
            targetStatus: 'Renewed',
            label: 'Renew Policy Cycle',
            description: 'Reinstate and renew this expired policy with an updated review and expiry schedule.',
            buttonVariant: 'success',
            requiresConfirmation: true,
            confirmationTitle: 'Renew Expired Policy',
            confirmationMessage: 'Reinstate and renew this expired decision with a new forward review date.',
            requiresReason: true,
            requiresReviewDate: true,
            allowedRoles: [
              'Platform Owner',
              'Organisation Owner',
              'Organisation Administrator',
              'Reviewer'
            ]
          },
          {
            targetStatus: 'Modified',
            label: 'Modify & Release Revision (v+1)',
            description: 'Revise terms and release a new version of this expired decision.',
            buttonVariant: 'purple',
            requiresConfirmation: true,
            confirmationTitle: 'Modify Expired Policy',
            confirmationMessage: 'Create an amended revision while archiving the original expired snapshot.',
            requiresReason: true,
            allowedRoles: [
              'Platform Owner',
              'Organisation Owner',
              'Organisation Administrator',
              'Reviewer'
            ]
          },
          {
            targetStatus: 'Superseded',
            label: 'Supersede with Successor Policy',
            description: 'Formally replace this expired decision with a successor institutional policy.',
            buttonVariant: 'danger',
            requiresConfirmation: true,
            confirmationTitle: 'Supersede Expired Decision',
            confirmationMessage: 'Mark this expired record as superseded and link to the successor policy.',
            requiresReason: true,
            requiresSupersedingDecision: true,
            allowedRoles: [
              'Platform Owner',
              'Organisation Owner',
              'Organisation Administrator',
              'Reviewer'
            ]
          },
          {
            targetStatus: 'Archived',
            label: 'Formally Archive Record',
            description: 'Move expired decision to permanent historical archive.',
            buttonVariant: 'info',
            requiresConfirmation: true,
            confirmationTitle: 'Archive Expired Decision',
            confirmationMessage: 'Formally move this expired decision to institutional archive memory.',
            requiresReason: true,
            allowedRoles: [
              'Platform Owner',
              'Organisation Owner',
              'Organisation Administrator',
              'Reviewer'
            ]
          },
          {
            targetStatus: 'Under Review',
            label: 'Reopen for Committee Review',
            description: 'Reopen expired record for formal committee re-evaluation.',
            buttonVariant: 'warning',
            requiresConfirmation: true,
            confirmationTitle: 'Reopen Expired Decision for Review',
            confirmationMessage: 'Reopen this sunset decision for committee reconsideration and potential reinstatement.',
            requiresReason: true,
            allowedRoles: [
              'Platform Owner',
              'Organisation Owner',
              'Organisation Administrator',
              'Reviewer'
            ]
          }
        ];

      case 'Superseded':
      case 'Archived':
      default:
        return [];
    }
  }

  /**
   * Check if a specific user role can execute a target transition
   */
  public static canExecuteTransition(
    currentStatus: DecisionStatus,
    targetStatus: DecisionStatus,
    userRole: UserRole,
    isSuspended: boolean = false
  ): TransitionPermissionResult {
    if (isSuspended) {
      return {
        allowed: false,
        reason: 'Account is suspended. All write and lifecycle operations are strictly locked.'
      };
    }

    if (userRole === 'Staff Viewer') {
      return {
        allowed: false,
        reason: 'Staff Viewer role has read-only institutional access and cannot execute governance transitions.'
      };
    }

    const transitions = this.getPossibleTransitions(currentStatus);
    const targetDef = transitions.find((t) => t.targetStatus === targetStatus);

    if (!targetDef) {
      return {
        allowed: false,
        reason: `Invalid transition: cannot move decision from "${currentStatus}" directly to "${targetStatus}".`
      };
    }

    const isRoleAllowed = targetDef.allowedRoles.includes(userRole);
    if (!isRoleAllowed) {
      return {
        allowed: false,
        reason: `Role "${userRole}" is not authorized for transition to "${targetStatus}". Required: ${targetDef.allowedRoles.join(', ')}`,
        requiredRoles: targetDef.allowedRoles
      };
    }

    return { allowed: true };
  }

  /**
   * Execute a state transition with full audit and lifecycle tracking
   */
  public static executeTransition(
    decisionId: string,
    targetStatus: DecisionStatus,
    reason: string,
    options?: {
      supersededById?: string;
      newReviewDate?: string;
      overrideRole?: UserRole;
    }
  ): { success: boolean; decision?: Decision; error?: string } {
    const decision = storage.getDecisionById(decisionId);
    if (!decision) {
      return { success: false, error: 'Decision record not found.' };
    }

    const currentMember = storage.getCurrentMembership();
    const roleToUse = options?.overrideRole || currentMember.role;
    const isSuspended = currentMember.status === 'Suspended';

    // Verify permission
    const check = this.canExecuteTransition(decision.status, targetStatus, roleToUse, isSuspended);
    if (!check.allowed) {
      return { success: false, error: check.reason };
    }

    const prevStatus = decision.status;
    const timestamp = new Date().toISOString();

    // Map Action Type for Audit Log
    let auditAction: AuditLogEntry['action'] = 'DECISION_REVIEW';
    if (targetStatus === 'Submitted for Review') auditAction = 'DECISION_SUBMIT';
    else if (targetStatus === 'Approved') auditAction = 'DECISION_APPROVE';
    else if (targetStatus === 'Active') auditAction = 'DECISION_ACTIVATE';
    else if (targetStatus === 'Implementation') auditAction = 'DECISION_IMPLEMENT';
    else if (targetStatus === 'Verification') auditAction = 'DECISION_VERIFY';
    else if (targetStatus === 'Renewed') auditAction = 'DECISION_RENEW';
    else if (targetStatus === 'Modified') auditAction = 'DECISION_MODIFY';
    else if (targetStatus === 'Superseded') auditAction = 'DECISION_SUPERSEDE';
    else if (targetStatus === 'Expired') auditAction = 'DECISION_EXPIRE';
    else if (prevStatus === 'Submitted for Review' && targetStatus === 'Draft') auditAction = 'DECISION_REJECT';

    // Create Lifecycle Record
    const transitionRecord: LifecycleTransitionRecord = {
      id: `tr-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      timestamp,
      userId: currentMember.userId,
      userName: currentMember.userName,
      userRole: roleToUse,
      previousStatus: prevStatus,
      newStatus: targetStatus,
      reason: reason || 'Standard workflow progression',
      metadata: {
        supersededById: options?.supersededById,
        newReviewDate: options?.newReviewDate
      }
    };

    // Update Decision Properties
    decision.status = targetStatus;
    decision.updatedAt = timestamp;
    if (!decision.lifecycleTransitions) {
      decision.lifecycleTransitions = [];
    }
    decision.lifecycleTransitions.push(transitionRecord);

    if (options?.supersededById) {
      decision.supersededBy = options.supersededById;
      // Link the target decision bidirectionally
      const targetDecision = storage.getDecisionById(options.supersededById);
      if (targetDecision) {
        targetDecision.supersedes = decision.id;
        storage.saveDecision(targetDecision);
      }
    }

    if (options?.newReviewDate) {
      decision.reviewDate = options.newReviewDate;
    }

    // Save Decision
    const updated = storage.saveDecision(decision);

    // Record Audit Log Entry
    storage.addAuditLog({
      action: auditAction,
      targetType: 'Decision',
      targetId: decision.id,
      targetTitle: decision.title,
      details: `Transitioned [${prevStatus}] -> [${targetStatus}] by ${currentMember.userName} (${roleToUse}). Reason: ${reason || 'N/A'}`
    });

    return { success: true, decision: updated };
  }

  /**
   * Version bump & immutable historical snapshot creator
   */
  public static createVersionRevision(
    decisionId: string,
    updates: Partial<Decision>,
    changeSummary: string
  ): { success: boolean; decision?: Decision; error?: string } {
    const decision = storage.getDecisionById(decisionId);
    if (!decision) {
      return { success: false, error: 'Decision not found.' };
    }

    const currentMember = storage.getCurrentMembership();
    if (currentMember.status === 'Suspended') {
      return { success: false, error: 'Account suspended.' };
    }

    const currentVersion = decision.version || 1;
    const nextVersion = currentVersion + 1;
    const timestamp = new Date().toISOString();

    const previousSnapshot: Partial<Decision> = {
      title: decision.title,
      summary: decision.summary,
      detailedContext: decision.detailedContext,
      reasonForDecision: decision.reasonForDecision,
      category: decision.category,
      department: decision.department,
      decisionOwner: decision.decisionOwner,
      approvingAuthority: decision.approvingAuthority,
      decisionDate: decision.decisionDate,
      effectiveDate: decision.effectiveDate,
      reviewDate: decision.reviewDate,
      affectedDepartments: [...(decision.affectedDepartments || [])],
      affectedRoles: [...(decision.affectedRoles || [])],
      affectedGroups: [...(decision.affectedGroups || [])],
      confidentialityLevel: decision.confidentialityLevel,
      status: decision.status,
      version: currentVersion
    };

    const versionEntry: DecisionVersion = {
      version: currentVersion,
      modifiedAt: timestamp,
      modifiedBy: `${currentMember.userName} (${currentMember.role})`,
      changeSummary: changeSummary || 'Governance revision & update',
      snapshot: previousSnapshot
    };

    const history = decision.versionHistory || [];
    history.push(versionEntry);

    const updatedDecision: Decision = {
      ...decision,
      ...updates,
      version: nextVersion,
      versionHistory: history,
      status: 'Modified',
      updatedAt: timestamp
    };

    // Transition record
    const transitionRecord: LifecycleTransitionRecord = {
      id: `tr-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      timestamp,
      userId: currentMember.userId,
      userName: currentMember.userName,
      userRole: currentMember.role,
      previousStatus: decision.status,
      newStatus: 'Modified',
      reason: `Version revision to v${nextVersion}: ${changeSummary}`,
      metadata: {
        versionCreated: nextVersion
      }
    };

    if (!updatedDecision.lifecycleTransitions) {
      updatedDecision.lifecycleTransitions = [];
    }
    updatedDecision.lifecycleTransitions.push(transitionRecord);

    const saved = storage.saveDecision(updatedDecision);

    storage.addAuditLog({
      action: 'DECISION_MODIFY',
      targetType: 'Decision',
      targetId: saved.id,
      targetTitle: saved.title,
      details: `Created version v${nextVersion}. Previous v${currentVersion} archived in history. Reason: ${changeSummary}`
    });

    return { success: true, decision: saved };
  }
}
