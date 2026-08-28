import {
  Decision,
  DecisionStatus,
  NotificationItem,
  AuditLogEntry,
  LifecycleTransitionRecord,
  DecisionVersion
} from '../types';
import { storage } from './storage';

export type ReviewNotificationStage = '30d' | '7d' | '1d' | 'overdue';
export type ExpiryNotificationStage = '30d' | '7d' | '1d' | 'expired';

export interface ReviewScheduleAnalysis {
  hasReviewDate: boolean;
  reviewDate?: string;
  daysDiff: number | null;
  stage: 'overdue' | '1d' | '7d' | '30d' | 'upcoming' | 'none';
  label: string;
  isOverdue: boolean;
  isDueWithin30Days: boolean;
  requiresNotification: boolean;
}

export interface ExpiryScheduleAnalysis {
  hasExpiryDate: boolean;
  expiryDate?: string;
  daysDiff: number | null;
  stage: 'expired' | '1d' | '7d' | '30d' | 'active' | 'none';
  label: string;
  isExpired: boolean;
  isExpiringWithin30Days: boolean;
  requiresNotification: boolean;
}

export interface EngineScanResult {
  timestamp: string;
  decisionsAnalyzed: number;
  notificationsCreated: number;
  decisionsMarkedExpired: number;
  overdueReviewCount: number;
  dueSoonReviewCount: number;
  expiringSoonCount: number;
  expiredCount: number;
  noScheduleCount: number;
  details: string[];
}

export class ReviewExpiryEngine {
  /**
   * Calculate diff in whole calendar days (targetDate - refDate)
   */
  public static calculateDayDifference(targetDateStr?: string, refDate: Date = new Date()): number | null {
    if (!targetDateStr) return null;
    const target = new Date(targetDateStr);
    if (isNaN(target.getTime())) return null;

    // Normalize to midnight UTC for fair calendar day comparison
    const targetUtc = Date.UTC(target.getFullYear(), target.getMonth(), target.getDate());
    const refUtc = Date.UTC(refDate.getFullYear(), refDate.getMonth(), refDate.getDate());

    return Math.round((targetUtc - refUtc) / (1000 * 60 * 60 * 24));
  }

  /**
   * Analyze Review schedule for a decision
   */
  public static analyzeReviewSchedule(decision: Decision, refDate: Date = new Date()): ReviewScheduleAnalysis {
    if (!decision.reviewDate) {
      return {
        hasReviewDate: false,
        daysDiff: null,
        stage: 'none',
        label: 'No Review Scheduled (Perpetual)',
        isOverdue: false,
        isDueWithin30Days: false,
        requiresNotification: false
      };
    }

    const daysDiff = this.calculateDayDifference(decision.reviewDate, refDate);
    if (daysDiff === null) {
      return {
        hasReviewDate: false,
        daysDiff: null,
        stage: 'none',
        label: 'Invalid Review Date',
        isOverdue: false,
        isDueWithin30Days: false,
        requiresNotification: false
      };
    }

    // Ignore inactive/archived/superseded/expired for review overdue spam
    const isTerminalStatus =
      decision.status === 'Superseded' ||
      decision.status === 'Expired' ||
      decision.status === 'Archived' ||
      decision.status === 'Draft';

    if (daysDiff < 0) {
      return {
        hasReviewDate: true,
        reviewDate: decision.reviewDate,
        daysDiff,
        stage: 'overdue',
        label: `${Math.abs(daysDiff)} day${Math.abs(daysDiff) === 1 ? '' : 's'} Overdue`,
        isOverdue: true,
        isDueWithin30Days: true,
        requiresNotification: !isTerminalStatus
      };
    } else if (daysDiff === 0 || daysDiff === 1) {
      return {
        hasReviewDate: true,
        reviewDate: decision.reviewDate,
        daysDiff,
        stage: '1d',
        label: daysDiff === 0 ? 'Review Due Today' : 'Review Due Tomorrow (1 Day)',
        isOverdue: false,
        isDueWithin30Days: true,
        requiresNotification: !isTerminalStatus
      };
    } else if (daysDiff <= 7) {
      return {
        hasReviewDate: true,
        reviewDate: decision.reviewDate,
        daysDiff,
        stage: '7d',
        label: `Review Due in ${daysDiff} Days`,
        isOverdue: false,
        isDueWithin30Days: true,
        requiresNotification: !isTerminalStatus
      };
    } else if (daysDiff <= 30) {
      return {
        hasReviewDate: true,
        reviewDate: decision.reviewDate,
        daysDiff,
        stage: '30d',
        label: `Review Due in ${daysDiff} Days (30-day window)`,
        isOverdue: false,
        isDueWithin30Days: true,
        requiresNotification: !isTerminalStatus
      };
    } else {
      return {
        hasReviewDate: true,
        reviewDate: decision.reviewDate,
        daysDiff,
        stage: 'upcoming',
        label: `Scheduled for ${decision.reviewDate} (${daysDiff} days)`,
        isOverdue: false,
        isDueWithin30Days: false,
        requiresNotification: false
      };
    }
  }

  /**
   * Analyze Expiry schedule for a decision
   */
  public static analyzeExpirySchedule(decision: Decision, refDate: Date = new Date()): ExpiryScheduleAnalysis {
    if (!decision.expiryDate) {
      return {
        hasExpiryDate: false,
        daysDiff: null,
        stage: 'none',
        label: 'No Expiry Date (Indefinite Policy)',
        isExpired: false,
        isExpiringWithin30Days: false,
        requiresNotification: false
      };
    }

    const daysDiff = this.calculateDayDifference(decision.expiryDate, refDate);
    if (daysDiff === null) {
      return {
        hasExpiryDate: false,
        daysDiff: null,
        stage: 'none',
        label: 'Invalid Expiry Date',
        isExpired: false,
        isExpiringWithin30Days: false,
        requiresNotification: false
      };
    }

    const isTerminalStatus = decision.status === 'Superseded' || decision.status === 'Archived';

    if (daysDiff <= 0) {
      return {
        hasExpiryDate: true,
        expiryDate: decision.expiryDate,
        daysDiff,
        stage: 'expired',
        label: daysDiff === 0 ? 'Expires Today' : `Expired (${Math.abs(daysDiff)} days ago)`,
        isExpired: true,
        isExpiringWithin30Days: true,
        requiresNotification: !isTerminalStatus
      };
    } else if (daysDiff === 1) {
      return {
        hasExpiryDate: true,
        expiryDate: decision.expiryDate,
        daysDiff,
        stage: '1d',
        label: 'Expires Tomorrow (1 Day Warning)',
        isExpired: false,
        isExpiringWithin30Days: true,
        requiresNotification: !isTerminalStatus
      };
    } else if (daysDiff <= 7) {
      return {
        hasExpiryDate: true,
        expiryDate: decision.expiryDate,
        daysDiff,
        stage: '7d',
        label: `Expires in ${daysDiff} Days (7-day Warning)`,
        isExpired: false,
        isExpiringWithin30Days: true,
        requiresNotification: !isTerminalStatus
      };
    } else if (daysDiff <= 30) {
      return {
        hasExpiryDate: true,
        expiryDate: decision.expiryDate,
        daysDiff,
        stage: '30d',
        label: `Expires in ${daysDiff} Days (30-day Notice)`,
        isExpired: false,
        isExpiringWithin30Days: true,
        requiresNotification: !isTerminalStatus
      };
    } else {
      return {
        hasExpiryDate: true,
        expiryDate: decision.expiryDate,
        daysDiff,
        stage: 'active',
        label: `Active until ${decision.expiryDate} (${daysDiff} days)`,
        isExpired: false,
        isExpiringWithin30Days: false,
        requiresNotification: false
      };
    }
  }

  /**
   * Run full Review & Expiry scan across all decisions in storage.
   * Generates exact threshold notifications (30d, 7d, 1d, overdue / expired).
   * Ensures expired decisions show 'Expired' status, preserve history, and are never auto-renewed or deleted.
   */
  public static runEngineScan(refDate: Date = new Date(), customOrgId?: string): EngineScanResult {
    const orgId = customOrgId || storage.getCurrentOrgId();
    const decisions = storage.getDecisions(orgId);
    const existingNotifs = storage.getNotifications(orgId);

    const result: EngineScanResult = {
      timestamp: refDate.toISOString(),
      decisionsAnalyzed: decisions.length,
      notificationsCreated: 0,
      decisionsMarkedExpired: 0,
      overdueReviewCount: 0,
      dueSoonReviewCount: 0,
      expiringSoonCount: 0,
      expiredCount: 0,
      noScheduleCount: 0,
      details: []
    };

    const newNotifications: NotificationItem[] = [];

    decisions.forEach((decision) => {
      const reviewAnalysis = this.analyzeReviewSchedule(decision, refDate);
      const expiryAnalysis = this.analyzeExpirySchedule(decision, refDate);

      if (!reviewAnalysis.hasReviewDate && !expiryAnalysis.hasExpiryDate) {
        result.noScheduleCount++;
      }

      // 1. Process Review Notifications (30d, 7d, 1d, overdue)
      if (reviewAnalysis.hasReviewDate && reviewAnalysis.requiresNotification) {
        if (reviewAnalysis.stage === 'overdue') {
          result.overdueReviewCount++;
          const notifId = `notif-rev-overdue-${decision.id}`;
          if (!existingNotifs.some((n) => n.id === notifId) && !newNotifications.some((n) => n.id === notifId)) {
            newNotifications.push({
              id: notifId,
              organisationId: orgId,
              title: `Review Overdue: ${decision.title}`,
              message: `Scheduled review date (${decision.reviewDate}) has passed (${Math.abs(reviewAnalysis.daysDiff || 0)} days overdue). Immediate governance review required.`,
              type: 'review_overdue',
              stage: 'overdue',
              linkId: decision.id,
              linkType: 'decision',
              createdAt: refDate.toISOString(),
              read: false
            });
            result.notificationsCreated++;
            result.details.push(`Generated Overdue Review notice for [${decision.id}] ${decision.title}`);
          }
        } else if (reviewAnalysis.stage === '1d') {
          result.dueSoonReviewCount++;
          const notifId = `notif-rev-1d-${decision.id}`;
          if (!existingNotifs.some((n) => n.id === notifId) && !newNotifications.some((n) => n.id === notifId)) {
            newNotifications.push({
              id: notifId,
              organisationId: orgId,
              title: `Review Due Tomorrow (1 Day): ${decision.title}`,
              message: `Scheduled periodic review is due tomorrow on ${decision.reviewDate}. Prepare committee evaluation.`,
              type: 'review_1d',
              stage: '1d',
              linkId: decision.id,
              linkType: 'decision',
              createdAt: refDate.toISOString(),
              read: false
            });
            result.notificationsCreated++;
            result.details.push(`Generated 1-Day Review notice for [${decision.id}] ${decision.title}`);
          }
        } else if (reviewAnalysis.stage === '7d') {
          result.dueSoonReviewCount++;
          const notifId = `notif-rev-7d-${decision.id}`;
          if (!existingNotifs.some((n) => n.id === notifId) && !newNotifications.some((n) => n.id === notifId)) {
            newNotifications.push({
              id: notifId,
              organisationId: orgId,
              title: `Review Due in 7 Days: ${decision.title}`,
              message: `Scheduled review is approaching in ${reviewAnalysis.daysDiff} days on ${decision.reviewDate}.`,
              type: 'review_7d',
              stage: '7d',
              linkId: decision.id,
              linkType: 'decision',
              createdAt: refDate.toISOString(),
              read: false
            });
            result.notificationsCreated++;
            result.details.push(`Generated 7-Day Review notice for [${decision.id}] ${decision.title}`);
          }
        } else if (reviewAnalysis.stage === '30d') {
          result.dueSoonReviewCount++;
          const notifId = `notif-rev-30d-${decision.id}`;
          if (!existingNotifs.some((n) => n.id === notifId) && !newNotifications.some((n) => n.id === notifId)) {
            newNotifications.push({
              id: notifId,
              organisationId: orgId,
              title: `Review Due in 30 Days: ${decision.title}`,
              message: `Periodic review scheduled for ${decision.reviewDate} (${reviewAnalysis.daysDiff} days remaining). Notify custodian ${decision.decisionOwner}.`,
              type: 'review_30d',
              stage: '30d',
              linkId: decision.id,
              linkType: 'decision',
              createdAt: refDate.toISOString(),
              read: false
            });
            result.notificationsCreated++;
            result.details.push(`Generated 30-Day Review notice for [${decision.id}] ${decision.title}`);
          }
        }
      }

      // 2. Process Expiry Notifications (30d, 7d, 1d, expired)
      if (expiryAnalysis.hasExpiryDate && expiryAnalysis.requiresNotification) {
        if (expiryAnalysis.stage === 'expired') {
          result.expiredCount++;

          // If decision is currently in active/approved/under review/renewed state, transition to Expired
          if (decision.status !== 'Expired' && decision.status !== 'Superseded' && decision.status !== 'Archived') {
            storage.expireDecision(
              decision.id,
              `Sunset date (${decision.expiryDate}) elapsed. Auto-transitioned to Expired status while preserving full historical records.`,
              refDate
            );
            result.decisionsMarkedExpired++;
            result.details.push(`Marked [${decision.id}] as Expired (Historical archive preserved)`);
          }

          const notifId = `notif-exp-expired-${decision.id}`;
          if (!existingNotifs.some((n) => n.id === notifId) && !newNotifications.some((n) => n.id === notifId)) {
            newNotifications.push({
              id: notifId,
              organisationId: orgId,
              title: `Policy Expired: ${decision.title}`,
              message: `Sunset clause elapsed on ${decision.expiryDate}. Decision is marked Expired, preserving history and searchability. Authorized users may Renew, Modify, Supersede, or Archive.`,
              type: 'expiry_expired',
              stage: 'expired',
              linkId: decision.id,
              linkType: 'decision',
              createdAt: refDate.toISOString(),
              read: false
            });
            result.notificationsCreated++;
            result.details.push(`Generated Expired notification for [${decision.id}] ${decision.title}`);
          }
        } else if (expiryAnalysis.stage === '1d') {
          result.expiringSoonCount++;
          const notifId = `notif-exp-1d-${decision.id}`;
          if (!existingNotifs.some((n) => n.id === notifId) && !newNotifications.some((n) => n.id === notifId)) {
            newNotifications.push({
              id: notifId,
              organisationId: orgId,
              title: `Policy Expires Tomorrow (1 Day): ${decision.title}`,
              message: `Sunset expiry is scheduled tomorrow (${decision.expiryDate}). Action required by authorized users: Renew, Modify, Supersede, or allow sunset.`,
              type: 'expiry_1d',
              stage: '1d',
              linkId: decision.id,
              linkType: 'decision',
              createdAt: refDate.toISOString(),
              read: false
            });
            result.notificationsCreated++;
            result.details.push(`Generated 1-Day Expiry notice for [${decision.id}] ${decision.title}`);
          }
        } else if (expiryAnalysis.stage === '7d') {
          result.expiringSoonCount++;
          const notifId = `notif-exp-7d-${decision.id}`;
          if (!existingNotifs.some((n) => n.id === notifId) && !newNotifications.some((n) => n.id === notifId)) {
            newNotifications.push({
              id: notifId,
              organisationId: orgId,
              title: `Policy Expiry in 7 Days: ${decision.title}`,
              message: `Sunset date is approaching in ${expiryAnalysis.daysDiff} days on ${decision.expiryDate}.`,
              type: 'expiry_7d',
              stage: '7d',
              linkId: decision.id,
              linkType: 'decision',
              createdAt: refDate.toISOString(),
              read: false
            });
            result.notificationsCreated++;
            result.details.push(`Generated 7-Day Expiry notice for [${decision.id}] ${decision.title}`);
          }
        } else if (expiryAnalysis.stage === '30d') {
          result.expiringSoonCount++;
          const notifId = `notif-exp-30d-${decision.id}`;
          if (!existingNotifs.some((n) => n.id === notifId) && !newNotifications.some((n) => n.id === notifId)) {
            newNotifications.push({
              id: notifId,
              organisationId: orgId,
              title: `Policy Expiry in 30 Days: ${decision.title}`,
              message: `Sunset date is approaching in ${expiryAnalysis.daysDiff} days on ${decision.expiryDate}. Review for potential renewal or replacement.`,
              type: 'expiry_30d',
              stage: '30d',
              linkId: decision.id,
              linkType: 'decision',
              createdAt: refDate.toISOString(),
              read: false
            });
            result.notificationsCreated++;
            result.details.push(`Generated 30-Day Expiry notice for [${decision.id}] ${decision.title}`);
          }
        }
      }
    });

    // Save batch of new notifications
    if (newNotifications.length > 0) {
      storage.addBatchNotifications(newNotifications);
    }

    return result;
  }

  /**
   * Execute Action: RENEW
   * Reaffirms policy validity, sets new review date (and optional expiry date), updates status to 'Renewed' or 'Active',
   * and creates an audit log.
   */
  public static renewDecision(
    decisionId: string,
    payload: {
      newReviewDate?: string;
      newExpiryDate?: string;
      targetStatus?: 'Renewed' | 'Active';
      notes: string;
      approvingAuthority?: string;
    }
  ): { success: boolean; decision?: Decision; message: string } {
    return storage.renewDecision(decisionId, payload);
  }

  /**
   * Execute Action: MODIFY
   * Creates a new version (v+1), saves snapshot in versionHistory, updates fields, updates status to 'Modified' or 'Active',
   * and creates an audit log.
   */
  public static modifyDecision(
    decisionId: string,
    payload: {
      updates: Partial<Decision>;
      changeSummary: string;
      newReviewDate?: string;
      newExpiryDate?: string;
    }
  ): { success: boolean; decision?: Decision; message: string } {
    return storage.modifyDecision(decisionId, payload);
  }

  /**
   * Execute Action: SUPERSEDE
   * Designates successor decision, marks old decision as 'Superseded', links IDs bidirectionally,
   * preserves all history, and creates an audit log.
   */
  public static supersedeDecision(
    decisionId: string,
    payload: {
      supersededById: string;
      reason: string;
    }
  ): { success: boolean; decision?: Decision; message: string } {
    return storage.supersedeDecision(decisionId, payload);
  }

  /**
   * Execute Action: ARCHIVE
   * Formally archives decision, transitions status to 'Archived', preserves full immutable history,
   * and creates an audit log.
   */
  public static archiveDecision(
    decisionId: string,
    payload: {
      reason: string;
    }
  ): { success: boolean; decision?: Decision; message: string } {
    return storage.archiveDecision(decisionId, payload);
  }
}
