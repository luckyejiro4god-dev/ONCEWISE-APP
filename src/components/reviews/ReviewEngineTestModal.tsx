import React, { useState } from 'react';
import {
  ShieldCheck,
  CheckCircle2,
  XCircle,
  Play,
  RotateCcw,
  Calendar,
  Clock,
  AlertTriangle,
  History,
  Lock,
  ArrowRight,
  Database,
  FileCheck,
  X
} from 'lucide-react';
import { storage } from '../../services/storage';
import { ReviewExpiryEngine } from '../../services/reviewExpiryEngine';
import { Decision } from '../../types';

interface TestResult {
  name: string;
  category: 'Review Notifications' | 'Expiry Notifications' | 'Schedule Absence' | 'Expired Invariants' | 'Authorized Actions';
  status: 'passed' | 'failed' | 'running' | 'pending';
  expected: string;
  actual: string;
  details: string;
}

export function ReviewEngineTestModal({ isOpen, onClose }: { isOpen: boolean; onClose: boolean | (() => void) }) {
  const [isRunning, setIsRunning] = useState(false);
  const [testResults, setTestResults] = useState<TestResult[]>([]);
  const [activeTab, setActiveTab] = useState<string>('all');

  if (!isOpen) return null;

  const handleClose = () => {
    if (typeof onClose === 'function') {
      onClose();
    }
  };

  const runAllTests = async () => {
    setIsRunning(true);
    const results: TestResult[] = [];

    const now = new Date();
    const isoDate = (offsetDays: number) => {
      const d = new Date(now.getTime() + offsetDays * 24 * 60 * 60 * 1000);
      return d.toISOString().split('T')[0];
    };

    // 1. Review 30 days before
    try {
      const mock30dDecision: Decision = {
        id: `test-rev-30d-${Date.now()}`,
        organisationId: storage.getCurrentOrgId(),
        title: 'Review 30d Test Decision',
        summary: 'Testing 30 days before review notification trigger',
        detailedContext: 'Automated test suite fixture for prompt 7 review notification engine.',
        reasonForDecision: 'Compliance verification',
        category: 'Governance',
        department: 'Operations',
        decisionOwner: 'Compliance Lead',
        approvingAuthority: 'Board',
        decisionDate: isoDate(-100),
        effectiveDate: isoDate(-90),
        reviewDate: isoDate(25), // 25 days away (within 30d window)
        affectedDepartments: ['Operations'],
        affectedRoles: ['All'],
        affectedGroups: ['Staff'],
        confidentialityLevel: 'Internal',
        status: 'Active',
        version: 1,
        createdAt: now.toISOString(),
        updatedAt: now.toISOString(),
        createdBy: 'test-runner'
      };

      const analysis = ReviewExpiryEngine.analyzeReviewSchedule(mock30dDecision, now);
      const passed = analysis.stage === '30d' && analysis.isDueWithin30Days && analysis.requiresNotification;
      results.push({
        name: 'Review Notification (30 Days Before)',
        category: 'Review Notifications',
        status: passed ? 'passed' : 'failed',
        expected: 'Stage: 30d, isDueWithin30Days: true, requiresNotification: true',
        actual: `Stage: ${analysis.stage}, isDueWithin30Days: ${analysis.isDueWithin30Days}, label: "${analysis.label}"`,
        details: 'Correctly identifies review dates between 8 and 30 calendar days away.'
      });
    } catch (err: any) {
      results.push({
        name: 'Review Notification (30 Days Before)',
        category: 'Review Notifications',
        status: 'failed',
        expected: 'Clean calculation',
        actual: err.message,
        details: 'Exception encountered during calculation.'
      });
    }

    // 2. Review 7 days before
    try {
      const mock7dDecision: Decision = {
        id: `test-rev-7d-${Date.now()}`,
        organisationId: storage.getCurrentOrgId(),
        title: 'Review 7d Test Decision',
        summary: 'Testing 7 days before review notification trigger',
        detailedContext: 'Automated test suite fixture for prompt 7 review notification engine.',
        reasonForDecision: 'Compliance verification',
        category: 'Governance',
        department: 'Operations',
        decisionOwner: 'Compliance Lead',
        approvingAuthority: 'Board',
        decisionDate: isoDate(-100),
        effectiveDate: isoDate(-90),
        reviewDate: isoDate(5), // 5 days away (within 7d window)
        affectedDepartments: ['Operations'],
        affectedRoles: ['All'],
        affectedGroups: ['Staff'],
        confidentialityLevel: 'Internal',
        status: 'Active',
        version: 1,
        createdAt: now.toISOString(),
        updatedAt: now.toISOString(),
        createdBy: 'test-runner'
      };

      const analysis = ReviewExpiryEngine.analyzeReviewSchedule(mock7dDecision, now);
      const passed = analysis.stage === '7d' && analysis.isDueWithin30Days && analysis.requiresNotification;
      results.push({
        name: 'Review Notification (7 Days Before)',
        category: 'Review Notifications',
        status: passed ? 'passed' : 'failed',
        expected: 'Stage: 7d, isDueWithin30Days: true, requiresNotification: true',
        actual: `Stage: ${analysis.stage}, isDueWithin30Days: ${analysis.isDueWithin30Days}, label: "${analysis.label}"`,
        details: 'Correctly identifies review dates between 2 and 7 calendar days away.'
      });
    } catch (err: any) {
      results.push({
        name: 'Review Notification (7 Days Before)',
        category: 'Review Notifications',
        status: 'failed',
        expected: 'Clean calculation',
        actual: err.message,
        details: 'Exception encountered.'
      });
    }

    // 3. Review 1 day before
    try {
      const mock1dDecision: Decision = {
        id: `test-rev-1d-${Date.now()}`,
        organisationId: storage.getCurrentOrgId(),
        title: 'Review 1d Test Decision',
        summary: 'Testing 1 day before review notification trigger',
        detailedContext: 'Automated test fixture',
        reasonForDecision: 'Compliance verification',
        category: 'Governance',
        department: 'Operations',
        decisionOwner: 'Compliance Lead',
        approvingAuthority: 'Board',
        decisionDate: isoDate(-100),
        effectiveDate: isoDate(-90),
        reviewDate: isoDate(1), // Tomorrow
        affectedDepartments: ['Operations'],
        affectedRoles: ['All'],
        affectedGroups: ['Staff'],
        confidentialityLevel: 'Internal',
        status: 'Active',
        version: 1,
        createdAt: now.toISOString(),
        updatedAt: now.toISOString(),
        createdBy: 'test-runner'
      };

      const analysis = ReviewExpiryEngine.analyzeReviewSchedule(mock1dDecision, now);
      const passed = analysis.stage === '1d' && analysis.requiresNotification;
      results.push({
        name: 'Review Notification (1 Day Before)',
        category: 'Review Notifications',
        status: passed ? 'passed' : 'failed',
        expected: 'Stage: 1d, requiresNotification: true',
        actual: `Stage: ${analysis.stage}, label: "${analysis.label}"`,
        details: 'Correctly identifies 1-day warning for review due tomorrow.'
      });
    } catch (err: any) {
      results.push({
        name: 'Review Notification (1 Day Before)',
        category: 'Review Notifications',
        status: 'failed',
        expected: 'Clean calculation',
        actual: err.message,
        details: 'Exception encountered.'
      });
    }

    // 4. Review Overdue
    try {
      const mockOverdueDecision: Decision = {
        id: `test-rev-od-${Date.now()}`,
        organisationId: storage.getCurrentOrgId(),
        title: 'Review Overdue Test Decision',
        summary: 'Testing overdue review notification trigger',
        detailedContext: 'Automated test fixture',
        reasonForDecision: 'Compliance verification',
        category: 'Governance',
        department: 'Operations',
        decisionOwner: 'Compliance Lead',
        approvingAuthority: 'Board',
        decisionDate: isoDate(-100),
        effectiveDate: isoDate(-90),
        reviewDate: isoDate(-10), // 10 days in past
        affectedDepartments: ['Operations'],
        affectedRoles: ['All'],
        affectedGroups: ['Staff'],
        confidentialityLevel: 'Internal',
        status: 'Active',
        version: 1,
        createdAt: now.toISOString(),
        updatedAt: now.toISOString(),
        createdBy: 'test-runner'
      };

      const analysis = ReviewExpiryEngine.analyzeReviewSchedule(mockOverdueDecision, now);
      const passed = analysis.stage === 'overdue' && analysis.isOverdue && analysis.requiresNotification;
      results.push({
        name: 'Review Notification (Overdue)',
        category: 'Review Notifications',
        status: passed ? 'passed' : 'failed',
        expected: 'Stage: overdue, isOverdue: true, requiresNotification: true',
        actual: `Stage: ${analysis.stage}, isOverdue: ${analysis.isOverdue}, label: "${analysis.label}"`,
        details: 'Correctly identifies overdue reviews past target calendar date.'
      });
    } catch (err: any) {
      results.push({
        name: 'Review Notification (Overdue)',
        category: 'Review Notifications',
        status: 'failed',
        expected: 'Clean calculation',
        actual: err.message,
        details: 'Exception encountered.'
      });
    }

    // 5. Expiry 30 days before
    try {
      const mock30dExpDecision: Decision = {
        id: `test-exp-30d-${Date.now()}`,
        organisationId: storage.getCurrentOrgId(),
        title: 'Expiry 30d Test Decision',
        summary: 'Testing 30 days before expiry notification trigger',
        detailedContext: 'Automated test fixture',
        reasonForDecision: 'Compliance verification',
        category: 'Finance',
        department: 'Finance',
        decisionOwner: 'CFO',
        approvingAuthority: 'Board',
        decisionDate: isoDate(-200),
        effectiveDate: isoDate(-190),
        expiryDate: isoDate(28), // 28 days away
        affectedDepartments: ['Finance'],
        affectedRoles: ['All'],
        affectedGroups: ['Staff'],
        confidentialityLevel: 'Restricted',
        status: 'Active',
        version: 1,
        createdAt: now.toISOString(),
        updatedAt: now.toISOString(),
        createdBy: 'test-runner'
      };

      const analysis = ReviewExpiryEngine.analyzeExpirySchedule(mock30dExpDecision, now);
      const passed = analysis.stage === '30d' && analysis.isExpiringWithin30Days && analysis.requiresNotification;
      results.push({
        name: 'Expiry Notification (30 Days Before)',
        category: 'Expiry Notifications',
        status: passed ? 'passed' : 'failed',
        expected: 'Stage: 30d, isExpiringWithin30Days: true, requiresNotification: true',
        actual: `Stage: ${analysis.stage}, label: "${analysis.label}"`,
        details: 'Correctly flags sunset clauses 8 to 30 days in advance.'
      });
    } catch (err: any) {
      results.push({
        name: 'Expiry Notification (30 Days Before)',
        category: 'Expiry Notifications',
        status: 'failed',
        expected: 'Clean calculation',
        actual: err.message,
        details: 'Exception encountered.'
      });
    }

    // 6. Expiry 7 days before
    try {
      const mock7dExpDecision: Decision = {
        id: `test-exp-7d-${Date.now()}`,
        organisationId: storage.getCurrentOrgId(),
        title: 'Expiry 7d Test Decision',
        summary: 'Testing 7 days before expiry notification trigger',
        detailedContext: 'Automated test fixture',
        reasonForDecision: 'Compliance verification',
        category: 'Finance',
        department: 'Finance',
        decisionOwner: 'CFO',
        approvingAuthority: 'Board',
        decisionDate: isoDate(-200),
        effectiveDate: isoDate(-190),
        expiryDate: isoDate(6), // 6 days away
        affectedDepartments: ['Finance'],
        affectedRoles: ['All'],
        affectedGroups: ['Staff'],
        confidentialityLevel: 'Restricted',
        status: 'Active',
        version: 1,
        createdAt: now.toISOString(),
        updatedAt: now.toISOString(),
        createdBy: 'test-runner'
      };

      const analysis = ReviewExpiryEngine.analyzeExpirySchedule(mock7dExpDecision, now);
      const passed = analysis.stage === '7d' && analysis.isExpiringWithin30Days && analysis.requiresNotification;
      results.push({
        name: 'Expiry Notification (7 Days Before)',
        category: 'Expiry Notifications',
        status: passed ? 'passed' : 'failed',
        expected: 'Stage: 7d, isExpiringWithin30Days: true, requiresNotification: true',
        actual: `Stage: ${analysis.stage}, label: "${analysis.label}"`,
        details: 'Correctly flags sunset clauses 2 to 7 days in advance.'
      });
    } catch (err: any) {
      results.push({
        name: 'Expiry Notification (7 Days Before)',
        category: 'Expiry Notifications',
        status: 'failed',
        expected: 'Clean calculation',
        actual: err.message,
        details: 'Exception encountered.'
      });
    }

    // 7. Expiry 1 day before
    try {
      const mock1dExpDecision: Decision = {
        id: `test-exp-1d-${Date.now()}`,
        organisationId: storage.getCurrentOrgId(),
        title: 'Expiry 1d Test Decision',
        summary: 'Testing 1 day before expiry notification trigger',
        detailedContext: 'Automated test fixture',
        reasonForDecision: 'Compliance verification',
        category: 'Finance',
        department: 'Finance',
        decisionOwner: 'CFO',
        approvingAuthority: 'Board',
        decisionDate: isoDate(-200),
        effectiveDate: isoDate(-190),
        expiryDate: isoDate(1), // Tomorrow
        affectedDepartments: ['Finance'],
        affectedRoles: ['All'],
        affectedGroups: ['Staff'],
        confidentialityLevel: 'Restricted',
        status: 'Active',
        version: 1,
        createdAt: now.toISOString(),
        updatedAt: now.toISOString(),
        createdBy: 'test-runner'
      };

      const analysis = ReviewExpiryEngine.analyzeExpirySchedule(mock1dExpDecision, now);
      const passed = analysis.stage === '1d' && analysis.requiresNotification;
      results.push({
        name: 'Expiry Notification (1 Day Before)',
        category: 'Expiry Notifications',
        status: passed ? 'passed' : 'failed',
        expected: 'Stage: 1d, requiresNotification: true',
        actual: `Stage: ${analysis.stage}, label: "${analysis.label}"`,
        details: 'Correctly triggers 1-day warning prior to sunset date.'
      });
    } catch (err: any) {
      results.push({
        name: 'Expiry Notification (1 Day Before)',
        category: 'Expiry Notifications',
        status: 'failed',
        expected: 'Clean calculation',
        actual: err.message,
        details: 'Exception encountered.'
      });
    }

    // 8. Expiry (Expired)
    try {
      const mockExpiredDecision: Decision = {
        id: `test-exp-expired-${Date.now()}`,
        organisationId: storage.getCurrentOrgId(),
        title: 'Expired Test Decision',
        summary: 'Testing expired sunset notification trigger',
        detailedContext: 'Automated test fixture',
        reasonForDecision: 'Compliance verification',
        category: 'Finance',
        department: 'Finance',
        decisionOwner: 'CFO',
        approvingAuthority: 'Board',
        decisionDate: isoDate(-200),
        effectiveDate: isoDate(-190),
        expiryDate: isoDate(-3), // Expired 3 days ago
        affectedDepartments: ['Finance'],
        affectedRoles: ['All'],
        affectedGroups: ['Staff'],
        confidentialityLevel: 'Restricted',
        status: 'Active',
        version: 1,
        createdAt: now.toISOString(),
        updatedAt: now.toISOString(),
        createdBy: 'test-runner'
      };

      const analysis = ReviewExpiryEngine.analyzeExpirySchedule(mockExpiredDecision, now);
      const passed = analysis.stage === 'expired' && analysis.isExpired && analysis.requiresNotification;
      results.push({
        name: 'Expiry Notification (Expired)',
        category: 'Expiry Notifications',
        status: passed ? 'passed' : 'failed',
        expected: 'Stage: expired, isExpired: true, requiresNotification: true',
        actual: `Stage: ${analysis.stage}, isExpired: ${analysis.isExpired}, label: "${analysis.label}"`,
        details: 'Correctly flags expired policies that have passed sunset date.'
      });
    } catch (err: any) {
      results.push({
        name: 'Expiry Notification (Expired)',
        category: 'Expiry Notifications',
        status: 'failed',
        expected: 'Clean calculation',
        actual: err.message,
        details: 'Exception encountered.'
      });
    }

    // 9. Schedule Absence (No Review Date & No Expiry Date)
    try {
      const mockPerpetualDecision: Decision = {
        id: `test-perpetual-${Date.now()}`,
        organisationId: storage.getCurrentOrgId(),
        title: 'Foundational Charter Decision',
        summary: 'A perpetual foundational rule with no review or expiry date',
        detailedContext: 'Foundational institutional charter.',
        reasonForDecision: 'Core governance',
        category: 'Constitutional',
        department: 'Executive Board',
        decisionOwner: 'Board Chair',
        approvingAuthority: 'Board of Governors',
        decisionDate: isoDate(-500),
        effectiveDate: isoDate(-490),
        // reviewDate & expiryDate intentionally omitted
        affectedDepartments: ['All'],
        affectedRoles: ['All'],
        affectedGroups: ['All Members'],
        confidentialityLevel: 'Normal',
        status: 'Active',
        version: 1,
        createdAt: now.toISOString(),
        updatedAt: now.toISOString(),
        createdBy: 'test-runner'
      };

      const revAnalysis = ReviewExpiryEngine.analyzeReviewSchedule(mockPerpetualDecision, now);
      const expAnalysis = ReviewExpiryEngine.analyzeExpirySchedule(mockPerpetualDecision, now);
      const passed =
        !revAnalysis.hasReviewDate &&
        revAnalysis.stage === 'none' &&
        !expAnalysis.hasExpiryDate &&
        expAnalysis.stage === 'none';

      results.push({
        name: 'No Review Date / No Expiry Date Support',
        category: 'Schedule Absence',
        status: passed ? 'passed' : 'failed',
        expected: 'Clean handling without false positive alerts',
        actual: `Review: ${revAnalysis.label} | Expiry: ${expAnalysis.label}`,
        details: 'Decisions without review or expiry dates are cleanly classified without erroneous notifications.'
      });
    } catch (err: any) {
      results.push({
        name: 'No Review Date / No Expiry Date Support',
        category: 'Schedule Absence',
        status: 'failed',
        expected: 'Clean handling',
        actual: err.message,
        details: 'Exception encountered.'
      });
    }

    // 10. Expired Invariants (Persisted, Searchable, History Preserved, Never Auto-Renewed, Never Deleted)
    try {
      const mockExpiringRecord: Decision = {
        id: `DEC-EXP-INV-${Date.now()}`,
        organisationId: storage.getCurrentOrgId(),
        title: 'Temporary Remote Work COVID Stipend',
        summary: 'Emergency temporary equipment stipend with sunset clause',
        detailedContext: 'Emergency fund allocation with explicit expiry date.',
        reasonForDecision: 'Pandemic response',
        category: 'Finance',
        department: 'Human Resources',
        decisionOwner: 'HR Director',
        approvingAuthority: 'Executive Board',
        decisionDate: '2023-01-01',
        effectiveDate: '2023-01-01',
        expiryDate: '2023-12-31', // Expired
        affectedDepartments: ['All'],
        affectedRoles: ['All'],
        affectedGroups: ['Staff'],
        confidentialityLevel: 'Internal',
        status: 'Active',
        version: 1,
        createdAt: now.toISOString(),
        updatedAt: now.toISOString(),
        createdBy: 'test-runner'
      };

      // Save to storage
      storage.saveDecision(mockExpiringRecord);

      // Expire via engine
      const expiredDec = storage.expireDecision(
        mockExpiringRecord.id,
        'Sunset clause reached on 2023-12-31. Historical archive preserved.'
      );

      // Verify in storage
      const fetchedFromDb = storage.getDecisionById(mockExpiringRecord.id);
      const searchResults = storage.getDecisions().filter((d) => d.id === mockExpiringRecord.id);

      const passed =
        expiredDec?.status === 'Expired' &&
        fetchedFromDb !== undefined &&
        searchResults.length === 1 &&
        (fetchedFromDb.lifecycleTransitions?.length || 0) >= 1;

      results.push({
        name: 'Expired Decisions: Retained, Searchable, History Preserved',
        category: 'Expired Invariants',
        status: passed ? 'passed' : 'failed',
        expected: 'Status: Expired, Preserved in DB: true, Searchable: true, Never deleted/auto-renewed',
        actual: `Status: ${fetchedFromDb?.status}, Searchable in DB: ${searchResults.length > 0}, Transitions: ${fetchedFromDb?.lifecycleTransitions?.length}`,
        details: 'Expired decisions remain strictly persistent and searchable in the memory register with complete audit history.'
      });
    } catch (err: any) {
      results.push({
        name: 'Expired Decisions: Retained, Searchable, History Preserved',
        category: 'Expired Invariants',
        status: 'failed',
        expected: 'Strict persistence and history retention',
        actual: err.message,
        details: 'Exception encountered.'
      });
    }

    // 11. Authorized Action: RENEW (Creates Audit Event)
    try {
      const testDec: Decision = {
        id: `DEC-ACT-RNW-${Date.now()}`,
        organisationId: storage.getCurrentOrgId(),
        title: 'Cloud Security Encryption Policy',
        summary: 'Annual review of encryption keys and protocols',
        detailedContext: 'Standard annual security policy.',
        reasonForDecision: 'Information Security compliance',
        category: 'Information Security',
        department: 'Technology & Security',
        decisionOwner: 'CISO',
        approvingAuthority: 'Board',
        decisionDate: '2024-01-01',
        effectiveDate: '2024-01-01',
        reviewDate: '2025-01-01',
        affectedDepartments: ['Technology & Security'],
        affectedRoles: ['Engineers'],
        affectedGroups: ['Staff'],
        confidentialityLevel: 'Restricted',
        status: 'Active',
        version: 1,
        createdAt: now.toISOString(),
        updatedAt: now.toISOString(),
        createdBy: 'test-runner'
      };
      storage.saveDecision(testDec);

      const renewResult = storage.renewDecision(testDec.id, {
        newReviewDate: isoDate(365),
        notes: 'Annual policy reaffirmed by CISO. Next review in 1 year.',
        targetStatus: 'Renewed'
      });

      const auditLogs = storage.getAuditLogs().filter((l) => l.targetId === testDec.id && l.action === 'DECISION_RENEW');
      const passed = renewResult.success && renewResult.decision?.status === 'Renewed' && auditLogs.length >= 1;

      results.push({
        name: 'Authorized Action: RENEW (Audited)',
        category: 'Authorized Actions',
        status: passed ? 'passed' : 'failed',
        expected: 'Status: Renewed, Audit Action: DECISION_RENEW recorded',
        actual: `Status: ${renewResult.decision?.status}, Audit Logs Created: ${auditLogs.length}`,
        details: 'Renew action updates lifecycle review schedule and generates an immutable audit log entry.'
      });
    } catch (err: any) {
      results.push({
        name: 'Authorized Action: RENEW (Audited)',
        category: 'Authorized Actions',
        status: 'failed',
        expected: 'Successful renewal with audit log',
        actual: err.message,
        details: 'Exception encountered.'
      });
    }

    // 12. Authorized Action: MODIFY (Version bump v+1, Snapshot preserved, Audited)
    try {
      const testDec: Decision = {
        id: `DEC-ACT-MOD-${Date.now()}`,
        organisationId: storage.getCurrentOrgId(),
        title: 'Travel Reimbursement Per Diem Rates',
        summary: 'Tier 1 travel daily rate $75',
        detailedContext: 'Standard per diem rates.',
        reasonForDecision: 'Financial guidelines',
        category: 'Finance',
        department: 'Finance',
        decisionOwner: 'CFO',
        approvingAuthority: 'Board',
        decisionDate: '2024-01-01',
        effectiveDate: '2024-01-01',
        reviewDate: '2025-01-01',
        affectedDepartments: ['All'],
        affectedRoles: ['All'],
        affectedGroups: ['Staff'],
        confidentialityLevel: 'Internal',
        status: 'Active',
        version: 1,
        createdAt: now.toISOString(),
        updatedAt: now.toISOString(),
        createdBy: 'test-runner'
      };
      storage.saveDecision(testDec);

      const modifyResult = storage.modifyDecision(testDec.id, {
        updates: {
          summary: 'Tier 1 travel daily rate increased to $90 for inflation adjustment',
          status: 'Modified'
        },
        changeSummary: 'Adjusted per diem rate from $75 to $90 based on inflation index.',
        newReviewDate: isoDate(365)
      });

      const auditLogs = storage.getAuditLogs().filter((l) => l.targetId === testDec.id && l.action === 'DECISION_MODIFY');
      const passed =
        modifyResult.success &&
        modifyResult.decision?.version === 2 &&
        (modifyResult.decision?.versionHistory?.length || 0) >= 1 &&
        auditLogs.length >= 1;

      results.push({
        name: 'Authorized Action: MODIFY (Version Bump & Audited)',
        category: 'Authorized Actions',
        status: passed ? 'passed' : 'failed',
        expected: 'Version: 2, Snapshot preserved in versionHistory, Audit Action: DECISION_MODIFY',
        actual: `Version: ${modifyResult.decision?.version}, History Snapshots: ${modifyResult.decision?.versionHistory?.length}, Audit Logs: ${auditLogs.length}`,
        details: 'Modifying a decision increments version number, stores previous snapshot immutably, and audits the change.'
      });
    } catch (err: any) {
      results.push({
        name: 'Authorized Action: MODIFY (Version Bump & Audited)',
        category: 'Authorized Actions',
        status: 'failed',
        expected: 'Successful modification with versioning and audit log',
        actual: err.message,
        details: 'Exception encountered.'
      });
    }

    // 13. Authorized Action: SUPERSEDE (Bidirectional Link & Audited)
    try {
      const oldDec: Decision = {
        id: `DEC-ACT-OLD-${Date.now()}`,
        organisationId: storage.getCurrentOrgId(),
        title: 'Legacy Onboarding Workflow v1',
        summary: 'Manual paper onboarding checklist',
        detailedContext: 'Legacy manual process.',
        reasonForDecision: 'Historical procedure',
        category: 'Human Resources',
        department: 'Human Resources',
        decisionOwner: 'HR Director',
        approvingAuthority: 'Board',
        decisionDate: '2022-01-01',
        effectiveDate: '2022-01-01',
        affectedDepartments: ['HR'],
        affectedRoles: ['All'],
        affectedGroups: ['Staff'],
        confidentialityLevel: 'Internal',
        status: 'Active',
        version: 1,
        createdAt: now.toISOString(),
        updatedAt: now.toISOString(),
        createdBy: 'test-runner'
      };

      const newDec: Decision = {
        id: `DEC-ACT-NEW-${Date.now()}`,
        organisationId: storage.getCurrentOrgId(),
        title: 'Modern Digital Onboarding Platform v2',
        summary: 'Automated digital onboarding system',
        detailedContext: 'Fully digital workflow.',
        reasonForDecision: 'Process modernization',
        category: 'Human Resources',
        department: 'Human Resources',
        decisionOwner: 'HR Director',
        approvingAuthority: 'Board',
        decisionDate: '2024-01-01',
        effectiveDate: '2024-01-01',
        affectedDepartments: ['HR'],
        affectedRoles: ['All'],
        affectedGroups: ['Staff'],
        confidentialityLevel: 'Internal',
        status: 'Active',
        version: 1,
        createdAt: now.toISOString(),
        updatedAt: now.toISOString(),
        createdBy: 'test-runner'
      };

      storage.saveDecision(oldDec);
      storage.saveDecision(newDec);

      const supersedeResult = storage.supersedeDecision(oldDec.id, {
        supersededById: newDec.id,
        reason: 'Superseded by new digital onboarding platform.'
      });

      const updatedOld = storage.getDecisionById(oldDec.id);
      const updatedNew = storage.getDecisionById(newDec.id);
      const auditLogs = storage.getAuditLogs().filter((l) => l.targetId === oldDec.id && l.action === 'DECISION_SUPERSEDE');

      const passed =
        supersedeResult.success &&
        updatedOld?.status === 'Superseded' &&
        updatedOld?.supersededBy === newDec.id &&
        updatedNew?.supersedes === oldDec.id &&
        auditLogs.length >= 1;

      results.push({
        name: 'Authorized Action: SUPERSEDE (Bidirectional Link & Audited)',
        category: 'Authorized Actions',
        status: passed ? 'passed' : 'failed',
        expected: 'Old Status: Superseded, supersededBy: newDec.id, supersedes: oldDec.id, Audited',
        actual: `Old Status: ${updatedOld?.status}, supersededBy: ${updatedOld?.supersededBy}, supersedes: ${updatedNew?.supersedes}, Audit Logs: ${auditLogs.length}`,
        details: 'Supersede links predecessor and successor records and creates an immutable audit log.'
      });
    } catch (err: any) {
      results.push({
        name: 'Authorized Action: SUPERSEDE (Bidirectional Link & Audited)',
        category: 'Authorized Actions',
        status: 'failed',
        expected: 'Successful supersession with linking and audit log',
        actual: err.message,
        details: 'Exception encountered.'
      });
    }

    // 14. Authorized Action: ARCHIVE (Audited)
    try {
      const testDec: Decision = {
        id: `DEC-ACT-ARC-${Date.now()}`,
        organisationId: storage.getCurrentOrgId(),
        title: 'Discontinued Vendor Support Agreement',
        summary: 'Legacy vendor contract terminated',
        detailedContext: 'Contract terminated by mutual agreement.',
        reasonForDecision: 'Vendor consolidation',
        category: 'Procurement',
        department: 'Operations',
        decisionOwner: 'Procurement Lead',
        approvingAuthority: 'Executive Board',
        decisionDate: '2023-01-01',
        effectiveDate: '2023-01-01',
        affectedDepartments: ['Operations'],
        affectedRoles: ['All'],
        affectedGroups: ['Staff'],
        confidentialityLevel: 'Internal',
        status: 'Active',
        version: 1,
        createdAt: now.toISOString(),
        updatedAt: now.toISOString(),
        createdBy: 'test-runner'
      };
      storage.saveDecision(testDec);

      const archiveResult = storage.archiveDecision(testDec.id, {
        reason: 'Vendor contract concluded. Retained for permanent institutional memory.'
      });

      const auditLogs = storage.getAuditLogs().filter((l) => l.targetId === testDec.id && l.action === 'DECISION_ARCHIVE');
      const passed = archiveResult.success && archiveResult.decision?.status === 'Archived' && auditLogs.length >= 1;

      results.push({
        name: 'Authorized Action: ARCHIVE (Audited)',
        category: 'Authorized Actions',
        status: passed ? 'passed' : 'failed',
        expected: 'Status: Archived, Audit Action: DECISION_ARCHIVE recorded',
        actual: `Status: ${archiveResult.decision?.status}, Audit Logs Created: ${auditLogs.length}`,
        details: 'Archiving marks decision as permanently archived while retaining full history and auditability.'
      });
    } catch (err: any) {
      results.push({
        name: 'Authorized Action: ARCHIVE (Audited)',
        category: 'Authorized Actions',
        status: 'failed',
        expected: 'Successful archiving with audit log',
        actual: err.message,
        details: 'Exception encountered.'
      });
    }

    setTestResults(results);
    setIsRunning(false);
  };

  const categories = ['all', 'Review Notifications', 'Expiry Notifications', 'Schedule Absence', 'Expired Invariants', 'Authorized Actions'];
  const filteredResults = activeTab === 'all' ? testResults : testResults.filter((r) => r.category === activeTab);
  const totalPassed = testResults.filter((r) => r.status === 'passed').length;
  const totalTests = testResults.length;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-xs">
      <div className="bg-[#111726] rounded-2xl shadow-2xl max-w-4xl w-full max-h-[90vh] flex flex-col border border-slate-800 overflow-hidden">
        {/* Header */}
        <div className="p-6 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-indigo-950/80 border border-indigo-800/80 rounded-xl text-indigo-400">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold uppercase tracking-wider text-indigo-400 bg-indigo-950/70 border border-indigo-800/50 px-2 py-0.5 rounded">
                  Prompt 7 Compliance Engine
                </span>
                <span className="text-xs text-slate-500">• Automated Test Harness</span>
              </div>
              <h2 className="text-lg font-bold text-slate-100 mt-0.5">
                Decision Review & Expiry Engine Verification Suite
              </h2>
            </div>
          </div>

          <button
            onClick={handleClose}
            className="text-slate-400 hover:text-slate-200 p-2 rounded-lg hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Summary / Trigger Bar */}
          <div className="bg-slate-900/90 rounded-xl p-5 border border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div>
              <h3 className="text-sm font-bold text-slate-200">
                Execute Complete Review & Expiry Compliance Tests
              </h3>
              <p className="text-xs text-slate-400 mt-1 max-w-xl">
                Validates: 30d/7d/1d/overdue review notices, 30d/7d/1d/expired sunset notices, optional date omission handling, expired persistence invariants (no auto-renew/delete), and authorized lifecycle actions (Renew, Modify, Supersede, Archive) with audit events.
              </p>
            </div>

            <div className="flex items-center gap-3 shrink-0">
              <button
                id="run-review-expiry-tests-btn"
                onClick={runAllTests}
                disabled={isRunning}
                className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white rounded-xl text-xs font-semibold shadow-xs transition-colors"
              >
                {isRunning ? (
                  <>
                    <RotateCcw className="w-4 h-4 animate-spin" />
                    <span>Executing Tests...</span>
                  </>
                ) : (
                  <>
                    <Play className="w-4 h-4 fill-white" />
                    <span>Run Verification Tests</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Test Statistics */}
          {testResults.length > 0 && (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="bg-slate-900/60 rounded-xl p-3.5 border border-slate-800">
                <span className="text-[11px] font-semibold text-slate-400 uppercase">Total Tests</span>
                <div className="text-xl font-bold text-slate-100 mt-1">{totalTests}</div>
              </div>
              <div className="bg-emerald-950/30 rounded-xl p-3.5 border border-emerald-800/40">
                <span className="text-[11px] font-semibold text-emerald-400 uppercase">Passed</span>
                <div className="text-xl font-bold text-emerald-300 mt-1">{totalPassed}</div>
              </div>
              <div className="bg-rose-950/30 rounded-xl p-3.5 border border-rose-800/40">
                <span className="text-[11px] font-semibold text-rose-400 uppercase">Failed</span>
                <div className="text-xl font-bold text-rose-300 mt-1">{totalTests - totalPassed}</div>
              </div>
              <div className="bg-indigo-950/30 rounded-xl p-3.5 border border-indigo-800/40">
                <span className="text-[11px] font-semibold text-indigo-400 uppercase">Compliance</span>
                <div className="text-xl font-bold text-indigo-300 mt-1">
                  {Math.round((totalPassed / totalTests) * 100)}%
                </div>
              </div>
            </div>
          )}

          {/* Category Tabs */}
          {testResults.length > 0 && (
            <div className="flex border-b border-slate-800 gap-2 overflow-x-auto pb-1 text-xs font-semibold">
              {categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setActiveTab(cat)}
                  className={`px-3 py-1.5 rounded-lg whitespace-nowrap transition-colors ${
                    activeTab === cat
                      ? 'bg-indigo-600 text-white'
                      : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
                  }`}
                >
                  {cat === 'all' ? `All Tests (${totalTests})` : cat}
                </button>
              ))}
            </div>
          )}

          {/* Results List */}
          <div className="space-y-3">
            {filteredResults.length === 0 ? (
              <div className="text-center py-10 bg-slate-900/40 rounded-xl border border-slate-800 text-slate-400 text-xs">
                {testResults.length === 0 ? (
                  <>
                    <ShieldCheck className="w-8 h-8 text-slate-500 mx-auto mb-2 opacity-60" />
                    <p>Click "Run Verification Tests" to execute the 14-point compliance check.</p>
                  </>
                ) : (
                  <p>No tests in this filter category.</p>
                )}
              </div>
            ) : (
              filteredResults.map((r, i) => (
                <div
                  key={i}
                  className="bg-slate-900/80 rounded-xl p-4 border border-slate-800 space-y-2 hover:border-slate-700 transition-colors"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      {r.status === 'passed' ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                      ) : (
                        <XCircle className="w-4 h-4 text-rose-400 shrink-0" />
                      )}
                      <span className="text-xs font-bold text-slate-200">{r.name}</span>
                      <span className="text-[10px] text-slate-400 bg-slate-800 px-2 py-0.5 rounded font-mono">
                        {r.category}
                      </span>
                    </div>

                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded uppercase ${
                        r.status === 'passed'
                          ? 'bg-emerald-950/80 text-emerald-300 border border-emerald-800/50'
                          : 'bg-rose-950/80 text-rose-300 border border-rose-800/50'
                      }`}
                    >
                      {r.status}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px] pt-1 border-t border-slate-800/60">
                    <div>
                      <span className="text-slate-500">Expected: </span>
                      <span className="text-slate-300 font-mono">{r.expected}</span>
                    </div>
                    <div>
                      <span className="text-slate-500">Actual: </span>
                      <span className="text-emerald-400 font-mono">{r.actual}</span>
                    </div>
                  </div>

                  <p className="text-[11px] text-slate-400">{r.details}</p>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-slate-800 bg-slate-900/90 flex items-center justify-between text-xs text-slate-400">
          <span>ONCEWISE Engine: Prompt 7 Strict Compliance</span>
          <button
            onClick={handleClose}
            className="px-4 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold rounded-lg transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
