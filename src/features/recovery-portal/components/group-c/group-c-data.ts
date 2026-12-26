import { findRole, type RoleId } from '../../governance';

export type ProvenanceTag =
  | 'Authoritative'
  | 'Verified'
  | 'Partner Submitted'
  | 'Third-Party'
  | 'Estimated'
  | 'Reported — Unverified';

export interface AuditEventRecord {
  id: string;
  timestamp: string;
  actor: string;
  role: string;
  module: string;
  action: string;
  reference: string;
  previousValue?: string;
  newValue?: string;
  detail: string;
  correlationId: string;
}

export interface MandateScopeRef {
  id: string;
  title: string;
  jurisdiction: string;
  issuingEntity: string;
  status: 'Active' | 'Accepted' | 'Pending' | 'Suspended' | 'Expiring';
  expiryDate: string;
  commissionTerms: string;
  authorisedScopes: {
    softCollection: boolean;
    negotiation: boolean;
    structuredRepayment: boolean;
    fieldRecovery: boolean;
    investigation: boolean;
    preLegalNotice: boolean;
    legalEnforcement: boolean;
    assetRecovery: boolean;
    liquidationReferral: boolean;
    liquidationBidding: boolean;
  };
  reportingFrequency: string;
  maxExposureUsd: number;
}

export interface CoreCaseRef {
  id: string;
  mandateId: string;
  drrId: string;
  debtorId: string;
  debtor: string;
  originator: string;
  invoiceRef: string;
  jurisdiction: string;
  currency: 'USD' | 'KES' | 'NGN' | 'GHS' | 'ZMW' | 'TZS';
  principalUsd: number;
  accruedUsd: number;
  recoveredUsd: number;
  disputedUsd: number;
  dueDate: string;
  assignedDate: string;
  daysPastDue: number;
  caseType:
    | 'Legal Recovery'
    | 'Commercial Collection'
    | 'Liquidation Referral'
    | 'Investigation'
    | 'Field Recovery'
    | 'Structured Recovery';
  debtCategory: 'Trade Receivable' | 'Export Invoice' | 'Freight Finance' | 'Supply Chain Debt';
  secured: 'Secured' | 'Partially Secured' | 'Unsecured';
  crossBorder: 'Domestic' | 'Cross-border';
  complexity: 'Standard' | 'Elevated' | 'Complex';
  priority: 'Critical' | 'High' | 'Medium' | 'Low';
  stage:
    | 'New'
    | 'Pending Acceptance'
    | 'Under Investigation'
    | 'Assessment Pending'
    | 'Strategy Pending'
    | 'Active Recovery'
    | 'Payment Negotiation'
    | 'Payment Commitment'
    | 'Partial Recovery'
    | 'Legal Enforcement'
    | 'Liquidation Referred'
    | 'Escalated'
    | 'On Hold'
    | 'Awaiting Closure'
    | 'Closed';
  sla: 'On track' | 'Due soon' | 'Breached';
  slaDeadline: string;
  primaryManager: string;
  secondaryManager: string;
  recoveryOfficer: string;
  investigator: string;
  fieldAgent: string;
  legalOfficer: string;
  financeOfficer: string;
  complianceOfficer: string;
  team: string;
  recoveryObjective: string;
  nextAction: string;
  lastUpdated: string;
  workQueueTags: string[];
  hasEvidenceGap?: boolean;
  awaitingBoldFi?: boolean;
}

export interface DrrFullRecord {
  drrId: string;
  caseId: string;
  mandateId: string;
  version: string;
  status:
    | 'Active'
    | 'Overdue'
    | 'Under Dispute'
    | 'Under Recovery'
    | 'Partially Paid'
    | 'Fully Paid'
    | 'Settled'
    | 'Closed';
  enforceabilityStatus: 'Enforceable — Verified' | 'Under Legal Review' | 'Disputed — Hold';
  ownershipHolder: string;
  ownershipHistory: { date: string; party: string; event: string; ref: string; status: string }[];
  currency: 'USD';
  originator: {
    id: string;
    name: string;
    registrationNo: string;
    jurisdiction: string;
    industry: string;
    contactRef: string;
  };
  debtor: {
    id: string;
    name: string;
    registrationNo: string;
    jurisdiction: string;
    industry: string;
    contactRef: string;
  };
  receivable: {
    invoiceRef: string;
    invoiceType: string;
    issueDate: string;
    dueDate: string;
    paymentTerms: string;
    poRef: string;
    tradeRef: string;
    originatorRef: string;
    debtorRef: string;
    originalFaceValue: number;
  };
  financials: {
    principal: number;
    verifiedPayments: number;
    unverifiedPayments: number;
    contractualInterest: number;
    otherCharges: number;
    credits: number;
    approvedAdjustments: number;
    disputedAmount: number;
    referredAmount: number;
    lastRefreshed: string;
  };
  tradeStages: {
    stage: string;
    reference: string;
    date: string;
    status: 'Verified' | 'Submitted' | 'Pending' | 'Disputed' | 'Not Applicable';
    note: string;
  }[];
  payments: {
    id: string;
    date: string;
    amount: number;
    method: string;
    bankRef: string;
    payerRef: string;
    allocationStatus: 'Allocated' | 'Pending Allocation' | 'Reversed';
    reversalStatus: 'None' | 'Partial Reversal' | 'Full Reversal';
    source: string;
    provenance: ProvenanceTag;
    evidenceRef: string;
  }[];
  collateral: {
    id: string;
    type: string;
    description: string;
    jurisdiction: string;
    estimatedValue: number;
    perfectionStatus: string;
    source: string;
  }[];
  commercialDocs: { ref: string; name: string; category: string; status: string; updated: string }[];
  priorRecovery: { date: string; party: string; action: string; outcome: string }[];
  disputes: { id: string; raisedDate: string; category: string; amount: number; status: string; summary: string }[];
  versions: { version: string; date: string; actor: string; summary: string; hash: string }[];
}

export const PARTNER_STAFF = [
  { name: 'S. Wanjiku', role: 'Senior Case Manager', jurisdiction: 'Kenya', activeCases: 14, maxCases: 20, status: 'Available' as const },
  { name: 'T. Balogun', role: 'Case Manager', jurisdiction: 'Nigeria', activeCases: 11, maxCases: 18, status: 'Available' as const },
  { name: 'K. Mensah', role: 'Liquidation & Case Lead', jurisdiction: 'Ghana', activeCases: 16, maxCases: 18, status: 'Near Capacity' as const },
  { name: 'M. Phiri', role: 'Investigation Specialist', jurisdiction: 'Zambia', activeCases: 9, maxCases: 16, status: 'Available' as const },
  { name: 'D. Ochieng', role: 'Field Recovery Lead', jurisdiction: 'Kenya', activeCases: 13, maxCases: 16, status: 'Available' as const },
  { name: 'A. Kamara', role: 'Recovery Officer', jurisdiction: 'Tanzania', activeCases: 8, maxCases: 18, status: 'Available' as const },
  { name: 'L. Njoroge', role: 'Legal Recovery Officer', jurisdiction: 'Kenya', activeCases: 10, maxCases: 14, status: 'Available' as const },
  { name: 'R. Adebayo', role: 'Finance Officer', jurisdiction: 'Nigeria', activeCases: 19, maxCases: 25, status: 'Available' as const },
  { name: 'E. Owusu', role: 'Compliance Officer', jurisdiction: 'Ghana', activeCases: 12, maxCases: 20, status: 'Available' as const },
];

export const MANDATE_REFS: MandateScopeRef[] = [
  {
    id: 'MND-KE-041',
    title: 'East Africa Agri-Trade Portfolio',
    jurisdiction: 'Kenya',
    issuingEntity: 'BoldFi Trade Receivables Trust I',
    status: 'Active',
    expiryDate: '2027-06-30',
    commissionTerms: 'Tiered · 6.5% up to $250K / 8.0% above',
    authorisedScopes: {
      softCollection: true,
      negotiation: true,
      structuredRepayment: true,
      fieldRecovery: true,
      investigation: true,
      preLegalNotice: true,
      legalEnforcement: true,
      assetRecovery: true,
      liquidationReferral: true,
      liquidationBidding: false,
    },
    reportingFrequency: 'Weekly operational update',
    maxExposureUsd: 4200000,
  },
  {
    id: 'MND-NG-019',
    title: 'Lagos Industrial Receivables Batch 4',
    jurisdiction: 'Nigeria',
    issuingEntity: 'BoldFi West Africa Facility SPV',
    status: 'Active',
    expiryDate: '2027-03-31',
    commissionTerms: 'Success fee · 7.0% of verified proceeds',
    authorisedScopes: {
      softCollection: true,
      negotiation: true,
      structuredRepayment: true,
      fieldRecovery: true,
      investigation: true,
      preLegalNotice: true,
      legalEnforcement: false,
      assetRecovery: false,
      liquidationReferral: true,
      liquidationBidding: false,
    },
    reportingFrequency: 'Bi-weekly operational update',
    maxExposureUsd: 3650000,
  },
  {
    id: 'MND-GH-012',
    title: 'Accra Import-Export Overdue Pool',
    jurisdiction: 'Ghana',
    issuingEntity: 'BoldFi Gulf Trade SPV',
    status: 'Expiring',
    expiryDate: '2027-01-31',
    commissionTerms: 'Hybrid · $2,500 fixed + 5.5% recovery fee',
    authorisedScopes: {
      softCollection: true,
      negotiation: true,
      structuredRepayment: false,
      fieldRecovery: false,
      investigation: true,
      preLegalNotice: true,
      legalEnforcement: false,
      assetRecovery: false,
      liquidationReferral: true,
      liquidationBidding: true,
    },
    reportingFrequency: 'Weekly operational update',
    maxExposureUsd: 2400000,
  },
  {
    id: 'MND-ZM-007',
    title: 'Lusaka Manufacturing Overdue Series',
    jurisdiction: 'Zambia',
    issuingEntity: 'BoldFi Southern Africa Pool',
    status: 'Active',
    expiryDate: '2027-09-30',
    commissionTerms: 'Success fee · 6.0% of verified proceeds',
    authorisedScopes: {
      softCollection: true,
      negotiation: true,
      structuredRepayment: true,
      fieldRecovery: true,
      investigation: true,
      preLegalNotice: true,
      legalEnforcement: false,
      assetRecovery: false,
      liquidationReferral: false,
      liquidationBidding: false,
    },
    reportingFrequency: 'Monthly operational update',
    maxExposureUsd: 1500000,
  },
  {
    id: 'MND-TZ-015',
    title: 'Dar Corridor Cold-Chain Receivables',
    jurisdiction: 'Tanzania',
    issuingEntity: 'BoldFi East Africa Facility',
    status: 'Active',
    expiryDate: '2027-08-15',
    commissionTerms: 'Success fee · 6.25% of verified proceeds',
    authorisedScopes: {
      softCollection: true,
      negotiation: true,
      structuredRepayment: true,
      fieldRecovery: true,
      investigation: true,
      preLegalNotice: false,
      legalEnforcement: false,
      assetRecovery: false,
      liquidationReferral: true,
      liquidationBidding: false,
    },
    reportingFrequency: 'Bi-weekly operational update',
    maxExposureUsd: 1200000,
  },
];

export const CORE_CASES: CoreCaseRef[] = [
  {
    id: 'RC-2026-0124',
    mandateId: 'MND-KE-041',
    drrId: 'DRR-88210',
    debtorId: 'DBT-KE-904',
    debtor: 'Rift Valley Agro Ltd',
    originator: 'Acme Exports Ltd',
    invoiceRef: 'INV-2026-4418',
    jurisdiction: 'Kenya',
    currency: 'USD',
    principalUsd: 420000,
    accruedUsd: 18400,
    recoveredUsd: 45000,
    disputedUsd: 0,
    dueDate: '2026-09-15',
    assignedDate: '2026-10-12',
    daysPastDue: 102,
    caseType: 'Legal Recovery',
    debtCategory: 'Export Invoice',
    secured: 'Partially Secured',
    crossBorder: 'Cross-border',
    complexity: 'Complex',
    priority: 'Critical',
    stage: 'Legal Enforcement',
    sla: 'Due soon',
    slaDeadline: '2026-12-28 17:00',
    primaryManager: 'S. Wanjiku',
    secondaryManager: 'D. Ochieng',
    recoveryOfficer: 'A. Kamara',
    investigator: 'M. Phiri',
    fieldAgent: 'D. Ochieng',
    legalOfficer: 'L. Njoroge',
    financeOfficer: 'R. Adebayo',
    complianceOfficer: 'E. Owusu',
    team: 'East Africa Legal & Enforcement',
    recoveryObjective: 'Recover full verified claim via statutory demand and negotiated settlement fallback.',
    nextAction: 'Confirm statutory demand letter draft with panel counsel',
    lastUpdated: '35m ago',
    workQueueTags: ['Action Pending', 'Overdue Tasks'],
    awaitingBoldFi: false,
  },
  {
    id: 'RC-2026-0129',
    mandateId: 'MND-NG-019',
    drrId: 'DRR-88342',
    debtorId: 'DBT-NG-311',
    debtor: 'Savannah Freight Services',
    originator: 'Prime Logistics NG',
    invoiceRef: 'INV-2026-5082',
    jurisdiction: 'Nigeria',
    currency: 'USD',
    principalUsd: 285000,
    accruedUsd: 7900,
    recoveredUsd: 95000,
    disputedUsd: 0,
    dueDate: '2026-10-01',
    assignedDate: '2026-10-28',
    daysPastDue: 86,
    caseType: 'Structured Recovery',
    debtCategory: 'Freight Finance',
    secured: 'Unsecured',
    crossBorder: 'Domestic',
    complexity: 'Standard',
    priority: 'High',
    stage: 'Payment Commitment',
    sla: 'On track',
    slaDeadline: '2027-01-05 17:00',
    primaryManager: 'T. Balogun',
    secondaryManager: 'S. Wanjiku',
    recoveryOfficer: 'T. Balogun',
    investigator: 'M. Phiri',
    fieldAgent: 'Unassigned',
    legalOfficer: 'L. Njoroge',
    financeOfficer: 'R. Adebayo',
    complianceOfficer: 'E. Owusu',
    team: 'West Africa Commercial Desk',
    recoveryObjective: 'Complete 3-tranche instalment schedule with verified bank confirmations.',
    nextAction: 'Verify instalment #2 bank confirmation reference',
    lastUpdated: '2h ago',
    workQueueTags: ['Action Pending'],
  },
  {
    id: 'RC-2026-0134',
    mandateId: 'MND-GH-012',
    drrId: 'DRR-88409',
    debtorId: 'DBT-GH-528',
    debtor: 'Accra Port Logistics Ltd',
    originator: 'GoldCoast Trade',
    invoiceRef: 'INV-2026-6114',
    jurisdiction: 'Ghana',
    currency: 'USD',
    principalUsd: 610000,
    accruedUsd: 29500,
    recoveredUsd: 0,
    disputedUsd: 48000,
    dueDate: '2026-07-22',
    assignedDate: '2026-09-18',
    daysPastDue: 157,
    caseType: 'Liquidation Referral',
    debtCategory: 'Trade Receivable',
    secured: 'Secured',
    crossBorder: 'Cross-border',
    complexity: 'Complex',
    priority: 'Critical',
    stage: 'Assessment Pending',
    sla: 'Due soon',
    slaDeadline: '2026-12-27 12:00',
    primaryManager: 'K. Mensah',
    secondaryManager: 'S. Wanjiku',
    recoveryOfficer: 'K. Mensah',
    investigator: 'M. Phiri',
    fieldAgent: 'D. Ochieng',
    legalOfficer: 'L. Njoroge',
    financeOfficer: 'R. Adebayo',
    complianceOfficer: 'E. Owusu',
    team: 'Special Situations & Liquidation',
    recoveryObjective: 'Evaluate liquidation eligibility and prepare referral pack for BoldFi approval.',
    nextAction: 'Resolve $48K demurrage invoice discrepancy and submit assessment',
    lastUpdated: '5h ago',
    workQueueTags: ['Assessment Pending', 'Awaiting BoldFi Instructions'],
    hasEvidenceGap: true,
    awaitingBoldFi: true,
  },
  {
    id: 'RC-2026-0141',
    mandateId: 'MND-ZM-007',
    drrId: 'DRR-88512',
    debtorId: 'DBT-ZM-209',
    debtor: 'Zambezi Cement Distributors',
    originator: 'Lusaka Industrial',
    invoiceRef: 'INV-2026-7391',
    jurisdiction: 'Zambia',
    currency: 'USD',
    principalUsd: 148500,
    accruedUsd: 4200,
    recoveredUsd: 15000,
    disputedUsd: 0,
    dueDate: '2026-11-05',
    assignedDate: '2026-11-22',
    daysPastDue: 51,
    caseType: 'Investigation',
    debtCategory: 'Supply Chain Debt',
    secured: 'Unsecured',
    crossBorder: 'Domestic',
    complexity: 'Standard',
    priority: 'Medium',
    stage: 'Under Investigation',
    sla: 'On track',
    slaDeadline: '2027-01-03 17:00',
    primaryManager: 'M. Phiri',
    secondaryManager: 'T. Balogun',
    recoveryOfficer: 'A. Kamara',
    investigator: 'M. Phiri',
    fieldAgent: 'Unassigned',
    legalOfficer: 'Unassigned',
    financeOfficer: 'R. Adebayo',
    complianceOfficer: 'E. Owusu',
    team: 'Investigation & Tracing Unit',
    recoveryObjective: 'Complete registry, bank, and asset-tracing verification before strategy selection.',
    nextAction: 'Finish corporate registry & director verification',
    lastUpdated: '1d ago',
    workQueueTags: ['Investigation Pending'],
    hasEvidenceGap: true,
  },
  {
    id: 'RC-2026-0148',
    mandateId: 'MND-KE-041',
    drrId: 'DRR-88601',
    debtorId: 'DBT-KE-715',
    debtor: 'Mombasa Grain Traders',
    originator: 'Acme Exports Ltd',
    invoiceRef: 'INV-2026-4902',
    jurisdiction: 'Kenya',
    currency: 'USD',
    principalUsd: 223200,
    accruedUsd: 11800,
    recoveredUsd: 0,
    disputedUsd: 22000,
    dueDate: '2026-08-30',
    assignedDate: '2026-10-04',
    daysPastDue: 118,
    caseType: 'Field Recovery',
    debtCategory: 'Trade Receivable',
    secured: 'Partially Secured',
    crossBorder: 'Domestic',
    complexity: 'Elevated',
    priority: 'High',
    stage: 'Escalated',
    sla: 'Breached',
    slaDeadline: '2026-12-24 17:00',
    primaryManager: 'D. Ochieng',
    secondaryManager: 'S. Wanjiku',
    recoveryOfficer: 'D. Ochieng',
    investigator: 'M. Phiri',
    fieldAgent: 'D. Ochieng',
    legalOfficer: 'L. Njoroge',
    financeOfficer: 'R. Adebayo',
    complianceOfficer: 'E. Owusu',
    team: 'East Africa Field Operations',
    recoveryObjective: 'Verify warehouse stock collateral and escalate uncontactable directors to legal.',
    nextAction: 'Review SLA breach escalation and approve legal handover request',
    lastUpdated: '14h ago',
    workQueueTags: ['Escalated', 'Overdue Tasks', 'Awaiting BoldFi Instructions'],
    awaitingBoldFi: true,
  },
  {
    id: 'RC-2026-0152',
    mandateId: 'MND-TZ-015',
    drrId: 'DRR-88715',
    debtorId: 'DBT-TZ-118',
    debtor: 'Kilimanjaro Cold Chain Ltd',
    originator: 'Dar Agri Exports',
    invoiceRef: 'INV-2026-8025',
    jurisdiction: 'Tanzania',
    currency: 'USD',
    principalUsd: 196400,
    accruedUsd: 3600,
    recoveredUsd: 0,
    disputedUsd: 0,
    dueDate: '2026-11-18',
    assignedDate: '2026-12-19',
    daysPastDue: 38,
    caseType: 'Commercial Collection',
    debtCategory: 'Export Invoice',
    secured: 'Unsecured',
    crossBorder: 'Cross-border',
    complexity: 'Standard',
    priority: 'Medium',
    stage: 'Strategy Pending',
    sla: 'On track',
    slaDeadline: '2027-01-08 17:00',
    primaryManager: 'Unassigned',
    secondaryManager: 'S. Wanjiku',
    recoveryOfficer: 'A. Kamara',
    investigator: 'M. Phiri',
    fieldAgent: 'Unassigned',
    legalOfficer: 'Unassigned',
    financeOfficer: 'R. Adebayo',
    complianceOfficer: 'E. Owusu',
    team: 'New Intake Queue',
    recoveryObjective: 'Assign primary case manager and approve initial amicable recovery plan.',
    nextAction: 'Assign primary manager and finalize recovery strategy',
    lastUpdated: '6h ago',
    workQueueTags: ['New Intake', 'Unassigned', 'Strategy Pending'],
  },
];

export const DRR_RECORDS: Record<string, DrrFullRecord> = {
  'DRR-88210': {
    drrId: 'DRR-88210',
    caseId: 'RC-2026-0124',
    mandateId: 'MND-KE-041',
    version: 'v3.2',
    status: 'Under Recovery',
    enforceabilityStatus: 'Enforceable — Verified',
    ownershipHolder: 'BoldFi Trade Receivables Trust I',
    currency: 'USD',
    originator: {
      id: 'ORG-KE-112',
      name: 'Acme Exports Ltd',
      registrationNo: 'PVT-KE-2016-4490',
      jurisdiction: 'Kenya',
      industry: 'Agricultural Export & Processing',
      contactRef: 'trade-ops@acme-exports.co.ke',
    },
    debtor: {
      id: 'DBT-KE-904',
      name: 'Rift Valley Agro Ltd',
      registrationNo: 'PVT-92834-KE',
      jurisdiction: 'Kenya',
      industry: 'Agricultural Processing & Distribution',
      contactRef: 'accounts@riftvalleyagro.co.ke',
    },
    receivable: {
      invoiceRef: 'INV-2026-4418',
      invoiceType: 'Commercial Export Tax Invoice',
      issueDate: '2026-07-17',
      dueDate: '2026-09-15',
      paymentTerms: 'Net 60 days from Bill of Lading',
      poRef: 'PO-RV-2026-119',
      tradeRef: 'TRD-EAC-88210',
      originatorRef: 'ACM-EXP-04418',
      debtorRef: 'RVA-AP-7721',
      originalFaceValue: 420000,
    },
    financials: {
      principal: 420000,
      verifiedPayments: 45000,
      unverifiedPayments: 0,
      contractualInterest: 18400,
      otherCharges: 2150,
      credits: 0,
      approvedAdjustments: 0,
      disputedAmount: 0,
      referredAmount: 395550,
      lastRefreshed: '2026-12-26 01:15 UTC',
    },
    tradeStages: [
      { stage: 'Commercial Contract', reference: 'CNT-2026-0091', date: '2026-06-04', status: 'Verified', note: 'Master supply agreement executed by both parties.' },
      { stage: 'Purchase Order', reference: 'PO-RV-2026-119', date: '2026-06-18', status: 'Verified', note: 'Covers 1,200 MT grade-A maize consignment.' },
      { stage: 'PO Amendments', reference: 'AMD-01', date: '2026-06-25', status: 'Verified', note: 'Delivery window shifted 5 days; price unchanged.' },
      { stage: 'Goods / Services', reference: 'LOT-MZ-4418', date: '2026-07-10', status: 'Verified', note: 'Pre-shipment quality certificate attached.' },
      { stage: 'Shipment', reference: 'WB-2026-7712', date: '2026-07-12', status: 'Verified', note: 'Dispatched via Naivasha corridor bonded fleet.' },
      { stage: 'Delivery Note', reference: 'DN-2026-3081', date: '2026-07-14', status: 'Verified', note: 'Stamped at Naivasha intake gate.' },
      { stage: 'Goods Receipt Note (GRN)', reference: 'GRN-RV-884', date: '2026-07-15', status: 'Verified', note: '1,200 MT received; zero short-weight.' },
      { stage: 'Inspection', reference: 'INS-2026-219', date: '2026-07-15', status: 'Verified', note: 'Moisture and grade compliant per SGS log.' },
      { stage: 'Acceptance', reference: 'ACC-RV-4418', date: '2026-07-16', status: 'Verified', note: 'Signed by warehouse controller.' },
      { stage: 'Debtor Confirmation', reference: 'CNF-2026-4418', date: '2026-07-19', status: 'Verified', note: 'Balance confirmed on ERP portal.' },
      { stage: 'Invoice Issuance', reference: 'INV-2026-4418', date: '2026-07-17', status: 'Verified', note: 'Authoritative e-invoice registered on DRR ledger.' },
      { stage: 'Correspondence / Trade Disputes', reference: 'CORR-118', date: '2026-09-20', status: 'Pending', note: 'No formal dispute raised; debtor requested 45-day rollover.' },
    ],
    payments: [
      { id: 'PAY-9910', date: '2026-09-18', amount: 25000, method: 'Bank Transfer (SWIFT)', bankRef: 'SBK-KE-992014', payerRef: 'RVA-TRX-011', allocationStatus: 'Allocated', reversalStatus: 'None', source: 'Settlement Ledger', provenance: 'Authoritative', evidenceRef: 'DOC-0084' },
      { id: 'PAY-9942', date: '2026-10-29', amount: 20000, method: 'RTGS', bankRef: 'KCBL-KE-448120', payerRef: 'RVA-TRX-019', allocationStatus: 'Allocated', reversalStatus: 'None', source: 'Settlement Ledger', provenance: 'Verified', evidenceRef: 'DOC-0091' },
    ],
    ownershipHistory: [
      { date: '2026-07-17', party: 'Acme Exports Ltd', event: 'Receivable originated & minted', ref: 'TX-MINT-88210', status: 'Completed' },
      { date: '2026-07-21', party: 'BoldFi Trade Receivables Trust I', event: 'Authoritative assignment recorded', ref: 'TX-ASG-88210', status: 'Active' },
      { date: '2026-10-12', party: 'Recovery Partner (RCP-BLF-001)', event: 'Recovery mandate linked (no title transfer)', ref: 'MND-KE-041', status: 'Authorised' },
    ],
    collateral: [
      { id: 'COL-KE-01', type: 'Inventory Charge', description: 'Floating charge over Naivasha dry-grain stock', jurisdiction: 'Kenya', estimatedValue: 185000, perfectionStatus: 'Registered — MPSR Filing', source: 'Registry Filing' },
      { id: 'COL-KE-02', type: 'Director Personal Guarantee', description: 'Joint & several guarantee — two executive directors', jurisdiction: 'Kenya', estimatedValue: 150000, perfectionStatus: 'Executed — Original Held', source: 'Legal Vault' },
    ],
    commercialDocs: [
      { ref: 'DOC-0011', name: 'Executed Commercial Supply Contract', category: 'Contract & Agreement', status: 'Verified', updated: '2026-07-18' },
      { ref: 'DOC-0014', name: 'Signed Goods Receipt Note (GRN-RV-884)', category: 'Delivery & GRN', status: 'Verified', updated: '2026-07-19' },
      { ref: 'DOC-0019', name: 'Export Tax Invoice INV-2026-4418', category: 'Invoice & Receivable', status: 'Verified', updated: '2026-07-19' },
      { ref: 'DOC-0084', name: 'SWIFT Credit Advice ($25,000)', category: 'Payment Evidence', status: 'Verified', updated: '2026-09-19' },
    ],
    priorRecovery: [
      { date: '2026-09-22', party: 'BoldFi Pre-Collections Desk', action: 'Automated reminder & courtesy call', outcome: 'Debtor acknowledged balance; promised partial payment.' },
      { date: '2026-10-08', party: 'BoldFi Ops', action: 'Escalated to formal recovery mandate', outcome: 'Assigned to RCP-BLF-001 under MND-KE-041.' },
    ],
    disputes: [],
    versions: [
      { version: 'v3.2', date: '2026-12-26 01:15 UTC', actor: 'BoldFi Settlement Ledger', summary: 'Refreshed accrued contractual interest calculation.', hash: '9c4e…2a71' },
      { version: 'v3.1', date: '2026-10-30 09:42 UTC', actor: 'BoldFi Settlement Ledger', summary: 'Allocated verified RTGS payment PAY-9942 ($20,000).', hash: '71bf…e044' },
      { version: 'v3.0', date: '2026-10-12 14:10 UTC', actor: 'LRMS Mandate Engine', summary: 'Linked recovery mandate MND-KE-041 (read-only partner grant).', hash: '3f12…88c0' },
    ],
  },
  'DRR-88342': {
    drrId: 'DRR-88342',
    caseId: 'RC-2026-0129',
    mandateId: 'MND-NG-019',
    version: 'v2.4',
    status: 'Partially Paid',
    enforceabilityStatus: 'Enforceable — Verified',
    ownershipHolder: 'BoldFi West Africa Facility SPV',
    currency: 'USD',
    originator: {
      id: 'ORG-NG-204',
      name: 'Prime Logistics NG',
      registrationNo: 'RC-NG-1482901',
      jurisdiction: 'Nigeria',
      industry: 'Freight & Port Forwarding',
      contactRef: 'billing@primelogistics.ng',
    },
    debtor: {
      id: 'DBT-NG-311',
      name: 'Savannah Freight Services',
      registrationNo: 'RC-NG-2019442',
      jurisdiction: 'Nigeria',
      industry: 'Interstate Haulage & Warehousing',
      contactRef: 'finance@savannahfreight.ng',
    },
    receivable: {
      invoiceRef: 'INV-2026-5082',
      invoiceType: 'Consolidated Freight Services Invoice',
      issueDate: '2026-08-02',
      dueDate: '2026-10-01',
      paymentTerms: 'Net 60 days',
      poRef: 'PO-SFS-2026-44',
      tradeRef: 'TRD-WA-88342',
      originatorRef: 'PLG-INV-5082',
      debtorRef: 'SFS-AP-9910',
      originalFaceValue: 285000,
    },
    financials: {
      principal: 285000,
      verifiedPayments: 95000,
      unverifiedPayments: 45000,
      contractualInterest: 7900,
      otherCharges: 0,
      credits: 0,
      approvedAdjustments: 0,
      disputedAmount: 0,
      referredAmount: 197900,
      lastRefreshed: '2026-12-26 00:50 UTC',
    },
    tradeStages: [
      { stage: 'Commercial Contract', reference: 'MSA-NG-2025-18', date: '2025-11-12', status: 'Verified', note: 'Annual haulage framework agreement.' },
      { stage: 'Purchase Order', reference: 'PO-SFS-2026-44', date: '2026-07-02', status: 'Verified', note: 'Lagos–Abuja corridor fleet charter.' },
      { stage: 'PO Amendments', reference: '—', date: '—', status: 'Not Applicable', note: 'No amendments issued.' },
      { stage: 'Goods / Services', reference: 'LOG-Q3-2026', date: '2026-07-29', status: 'Verified', note: '38 completed trip manifests logged.' },
      { stage: 'Shipment', reference: 'MNF-38-BATCH', date: '2026-07-30', status: 'Verified', note: 'GPS dispatch records matched.' },
      { stage: 'Delivery Note', reference: 'POD-PACK-5082', date: '2026-08-01', status: 'Verified', note: 'All 38 PODs signed.' },
      { stage: 'Goods Receipt Note (GRN)', reference: 'SVC-COMP-44', date: '2026-08-01', status: 'Verified', note: 'Service completion certificate issued.' },
      { stage: 'Inspection', reference: '—', date: '—', status: 'Not Applicable', note: 'Services invoice — no physical inspection.' },
      { stage: 'Acceptance', reference: 'ACC-SFS-5082', date: '2026-08-04', status: 'Verified', note: 'Accepted by Operations Director.' },
      { stage: 'Debtor Confirmation', reference: 'CNF-NG-5082', date: '2026-08-05', status: 'Verified', note: 'Written email confirmation on file.' },
      { stage: 'Invoice Issuance', reference: 'INV-2026-5082', date: '2026-08-02', status: 'Verified', note: 'Registered on DRR ledger.' },
      { stage: 'Correspondence / Trade Disputes', reference: 'CORR-319', date: '2026-11-04', status: 'Verified', note: 'No disputes; instalment schedule active.' },
    ],
    payments: [
      { id: 'PAY-10021', date: '2026-11-15', amount: 95000, method: 'Bank Transfer (NIP/SWIFT)', bankRef: 'GTB-NG-771204', payerRef: 'SFS-TR1', allocationStatus: 'Allocated', reversalStatus: 'None', source: 'Settlement Ledger', provenance: 'Authoritative', evidenceRef: 'DOC-0102' },
      { id: 'PAY-10089', date: '2026-12-24', amount: 45000, method: 'Bank Transfer (Declared)', bankRef: 'ZEN-NG-PENDING', payerRef: 'SFS-TR2', allocationStatus: 'Pending Allocation', reversalStatus: 'None', source: 'Partner Declaration', provenance: 'Reported — Unverified', evidenceRef: 'DOC-0118' },
    ],
    ownershipHistory: [
      { date: '2026-08-02', party: 'Prime Logistics NG', event: 'Receivable originated', ref: 'TX-MINT-88342', status: 'Completed' },
      { date: '2026-08-06', party: 'BoldFi West Africa Facility SPV', event: 'Authoritative assignment recorded', ref: 'TX-ASG-88342', status: 'Active' },
      { date: '2026-10-28', party: 'Recovery Partner (RCP-BLF-001)', event: 'Recovery mandate linked', ref: 'MND-NG-019', status: 'Authorised' },
    ],
    collateral: [],
    commercialDocs: [
      { ref: 'DOC-0098', name: 'Haulage Master Services Agreement', category: 'Contract & Agreement', status: 'Verified', updated: '2026-08-03' },
      { ref: 'DOC-0102', name: 'GTBank Tranche 1 Advice ($95,000)', category: 'Payment Evidence', status: 'Verified', updated: '2026-11-16' },
      { ref: 'DOC-0118', name: 'Instalment #2 Transfer Slip (Unverified)', category: 'Payment Evidence', status: 'Pending Review', updated: '2026-12-24' },
    ],
    priorRecovery: [
      { date: '2026-11-01', party: 'Recovery Partner', action: 'Negotiated 3-tranche repayment plan', outcome: 'First tranche settled on time; tranche 2 pending bank match.' },
    ],
    disputes: [],
    versions: [
      { version: 'v2.4', date: '2026-12-24 16:05 UTC', actor: 'Partner Declaration Feed', summary: 'Logged unverified instalment #2 declaration ($45,000). Balance unchanged until settled.', hash: '82aa…19d3' },
      { version: 'v2.3', date: '2026-11-16 10:20 UTC', actor: 'BoldFi Settlement Ledger', summary: 'Allocated verified payment PAY-10021 ($95,000).', hash: '50cd…4f08' },
    ],
  },
  'DRR-88409': {
    drrId: 'DRR-88409',
    caseId: 'RC-2026-0134',
    mandateId: 'MND-GH-012',
    version: 'v4.0',
    status: 'Under Dispute',
    enforceabilityStatus: 'Under Legal Review',
    ownershipHolder: 'BoldFi Gulf Trade SPV',
    currency: 'USD',
    originator: {
      id: 'ORG-GH-088',
      name: 'GoldCoast Trade',
      registrationNo: 'CS-GH-0098412',
      jurisdiction: 'Ghana',
      industry: 'Industrial Equipment & Imports',
      contactRef: 'receivables@goldcoasttrade.gh',
    },
    debtor: {
      id: 'DBT-GH-528',
      name: 'Accra Port Logistics Ltd',
      registrationNo: 'CS-GH-0156789',
      jurisdiction: 'Ghana',
      industry: 'Port Terminal & Customs Clearance',
      contactRef: 'cfo@accraportlogistics.gh',
    },
    receivable: {
      invoiceRef: 'INV-2026-6114',
      invoiceType: 'Port Equipment Supply & Commissioning',
      issueDate: '2026-05-23',
      dueDate: '2026-07-22',
      paymentTerms: 'Net 60 days',
      poRef: 'PO-APL-2026-08',
      tradeRef: 'TRD-GH-88409',
      originatorRef: 'GCT-6114',
      debtorRef: 'APL-FIN-2026-19',
      originalFaceValue: 610000,
    },
    financials: {
      principal: 610000,
      verifiedPayments: 0,
      unverifiedPayments: 0,
      contractualInterest: 29500,
      otherCharges: 6400,
      credits: 0,
      approvedAdjustments: 0,
      disputedAmount: 48000,
      referredAmount: 645900,
      lastRefreshed: '2026-12-25 22:10 UTC',
    },
    tradeStages: [
      { stage: 'Commercial Contract', reference: 'CNT-GH-2026-04', date: '2026-03-10', status: 'Verified', note: 'Supply contract for 2 gantry crane sub-assemblies.' },
      { stage: 'Purchase Order', reference: 'PO-APL-2026-08', date: '2026-03-22', status: 'Verified', note: 'Approved by terminal procurement.' },
      { stage: 'PO Amendments', reference: 'AMD-GH-02', date: '2026-04-14', status: 'Submitted', note: 'Demurrage allocation clause disputed by debtor.' },
      { stage: 'Goods / Services', reference: 'EQP-GC-6114', date: '2026-05-10', status: 'Verified', note: 'OEM packing lists verified.' },
      { stage: 'Shipment', reference: 'BL-TEMA-88409', date: '2026-05-12', status: 'Verified', note: 'Arrived Tema Port berth 4.' },
      { stage: 'Delivery Note', reference: 'DN-GH-6114', date: '2026-05-19', status: 'Verified', note: 'Handover logged.' },
      { stage: 'Goods Receipt Note (GRN)', reference: 'GRN-APL-19', date: '2026-05-20', status: 'Disputed', note: 'Debtor noted $48K demurrage offset claim.' },
      { stage: 'Inspection', reference: 'INS-GH-6114', date: '2026-05-21', status: 'Pending', note: 'Final commissioning sign-off awaited.' },
      { stage: 'Acceptance', reference: 'ACC-GH-PENDING', date: '—', status: 'Disputed', note: 'Conditional acceptance issued pending demurrage credit.' },
      { stage: 'Debtor Confirmation', reference: 'CNF-GH-PARTIAL', date: '2026-06-01', status: 'Submitted', note: 'Undisputed base confirmed ($562K).' },
      { stage: 'Invoice Issuance', reference: 'INV-2026-6114', date: '2026-05-23', status: 'Verified', note: 'Authoritative invoice on ledger.' },
      { stage: 'Correspondence / Trade Disputes', reference: 'DSP-GH-088', date: '2026-08-14', status: 'Disputed', note: 'Formal $48,000 demurrage counter-claim open.' },
    ],
    payments: [],
    ownershipHistory: [
      { date: '2026-05-23', party: 'GoldCoast Trade', event: 'Receivable originated', ref: 'TX-MINT-88409', status: 'Completed' },
      { date: '2026-05-28', party: 'BoldFi Gulf Trade SPV', event: 'Authoritative assignment recorded', ref: 'TX-ASG-88409', status: 'Active' },
      { date: '2026-09-18', party: 'Recovery Partner (RCP-BLF-001)', event: 'Recovery mandate linked', ref: 'MND-GH-012', status: 'Authorised' },
    ],
    collateral: [
      { id: 'COL-GH-01', type: 'Equipment Lien', description: 'First-ranking charge on gantry crane sub-assemblies', jurisdiction: 'Ghana', estimatedValue: 410000, perfectionStatus: 'Filing Verified — Collateral Registry', source: 'Ghana Collateral Registry' },
    ],
    commercialDocs: [
      { ref: 'DOC-0121', name: 'Port Equipment Supply Contract', category: 'Contract & Agreement', status: 'Verified', updated: '2026-05-25' },
      { ref: 'DOC-0124', name: 'Bill of Lading BL-TEMA-88409', category: 'Shipment Document', status: 'Verified', updated: '2026-05-25' },
      { ref: 'DOC-0130', name: 'Debtor Demurrage Counter-Claim Notice', category: 'Dispute Documentation', status: 'Under Review', updated: '2026-08-15' },
    ],
    priorRecovery: [
      { date: '2026-08-29', party: 'BoldFi Dispute Desk', action: 'Requested originator response on demurrage clause', outcome: 'Originator disputed debtor offset; referred for liquidation review.' },
    ],
    disputes: [
      { id: 'DSP-GH-088', raisedDate: '2026-08-14', category: 'Demurrage & Port Offset', amount: 48000, status: 'Open — Under Legal Review', summary: 'Debtor claims late vessel documentation caused $48K storage demurrage at Tema Port.' },
    ],
    versions: [
      { version: 'v4.0', date: '2026-11-04 11:30 UTC', actor: 'BoldFi Risk & Legal', summary: 'Enforceability downgraded to Under Legal Review pending demurrage resolution.', hash: 'd41b…02f9' },
      { version: 'v3.2', date: '2026-08-15 08:12 UTC', actor: 'Dispute Management', summary: 'Recorded open debtor dispute DSP-GH-088 ($48,000).', hash: '66ea…771a' },
    ],
  },
  'DRR-88512': {
    drrId: 'DRR-88512',
    caseId: 'RC-2026-0141',
    mandateId: 'MND-ZM-007',
    version: 'v1.5',
    status: 'Overdue',
    enforceabilityStatus: 'Enforceable — Verified',
    ownershipHolder: 'BoldFi Southern Africa Pool',
    currency: 'USD',
    originator: {
      id: 'ORG-ZM-031',
      name: 'Lusaka Industrial',
      registrationNo: 'PACRA-12018004',
      jurisdiction: 'Zambia',
      industry: 'Building Materials & Bulk Cement',
      contactRef: 'credit@lusakaindustrial.zm',
    },
    debtor: {
      id: 'DBT-ZM-209',
      name: 'Zambezi Cement Distributors',
      registrationNo: 'PACRA-12020118',
      jurisdiction: 'Zambia',
      industry: 'Regional Wholesale Distribution',
      contactRef: 'accounts@zambezicement.zm',
    },
    receivable: {
      invoiceRef: 'INV-2026-7391',
      invoiceType: 'Bulk Supply Tax Invoice',
      issueDate: '2026-09-06',
      dueDate: '2026-11-05',
      paymentTerms: 'Net 60 days',
      poRef: 'PO-ZCD-2026-309',
      tradeRef: 'TRD-ZM-88512',
      originatorRef: 'LIN-7391',
      debtorRef: 'ZCD-PO-309',
      originalFaceValue: 148500,
    },
    financials: {
      principal: 148500,
      verifiedPayments: 15000,
      unverifiedPayments: 0,
      contractualInterest: 4200,
      otherCharges: 0,
      credits: 0,
      approvedAdjustments: 0,
      disputedAmount: 0,
      referredAmount: 137700,
      lastRefreshed: '2026-12-25 23:40 UTC',
    },
    tradeStages: [
      { stage: 'Commercial Contract', reference: 'CNT-ZM-2026-14', date: '2026-04-02', status: 'Verified', note: 'Annual distribution agreement.' },
      { stage: 'Purchase Order', reference: 'PO-ZCD-2026-309', date: '2026-09-01', status: 'Verified', note: 'Standard pallet order.' },
      { stage: 'PO Amendments', reference: '—', date: '—', status: 'Not Applicable', note: 'No amendments.' },
      { stage: 'Goods / Services', reference: 'CMT-ZM-7391', date: '2026-09-04', status: 'Verified', note: 'Dispatched ex-Lusaka plant.' },
      { stage: 'Shipment', reference: 'DSP-ZM-902', date: '2026-09-04', status: 'Verified', note: 'Local flat-bed delivery.' },
      { stage: 'Delivery Note', reference: 'DN-ZM-7391', date: '2026-09-05', status: 'Verified', note: 'Signed at depot.' },
      { stage: 'Goods Receipt Note (GRN)', reference: 'GRN-ZCD-401', date: '2026-09-05', status: 'Verified', note: 'Accepted in full.' },
      { stage: 'Inspection', reference: '—', date: '—', status: 'Not Applicable', note: 'Standard bulk product.' },
      { stage: 'Acceptance', reference: 'ACC-ZCD-7391', date: '2026-09-06', status: 'Verified', note: 'Confirmed by depot manager.' },
      { stage: 'Debtor Confirmation', reference: 'CNF-ZM-7391', date: '2026-09-08', status: 'Pending', note: 'Awaiting audited AP ledger extract.' },
      { stage: 'Invoice Issuance', reference: 'INV-2026-7391', date: '2026-09-06', status: 'Verified', note: 'Authoritative e-invoice registered.' },
      { stage: 'Correspondence / Trade Disputes', reference: 'CORR-ZM-11', date: '2026-11-19', status: 'Pending', note: 'No dispute; slow collections cited.' },
    ],
    payments: [
      { id: 'PAY-10104', date: '2026-12-03', amount: 15000, method: 'Bank Transfer', bankRef: 'ZANACO-229104', payerRef: 'ZCD-PART-1', allocationStatus: 'Allocated', reversalStatus: 'None', source: 'Settlement Ledger', provenance: 'Authoritative', evidenceRef: 'DOC-0141' },
    ],
    ownershipHistory: [
      { date: '2026-09-06', party: 'Lusaka Industrial', event: 'Receivable originated', ref: 'TX-MINT-88512', status: 'Completed' },
      { date: '2026-09-09', party: 'BoldFi Southern Africa Pool', event: 'Authoritative assignment recorded', ref: 'TX-ASG-88512', status: 'Active' },
      { date: '2026-11-22', party: 'Recovery Partner (RCP-BLF-001)', event: 'Recovery mandate linked', ref: 'MND-ZM-007', status: 'Authorised' },
    ],
    collateral: [],
    commercialDocs: [
      { ref: 'DOC-0138', name: 'Distribution Framework Agreement', category: 'Contract & Agreement', status: 'Verified', updated: '2026-09-08' },
      { ref: 'DOC-0141', name: 'Zanaco Partial Receipt ($15,000)', category: 'Payment Evidence', status: 'Verified', updated: '2026-12-04' },
    ],
    priorRecovery: [
      { date: '2026-11-25', party: 'Investigation Unit', action: 'Initiated corporate registry & bank checks', outcome: 'In progress.' },
    ],
    disputes: [],
    versions: [
      { version: 'v1.5', date: '2026-12-04 13:15 UTC', actor: 'BoldFi Settlement Ledger', summary: 'Allocated verified payment PAY-10104 ($15,000).', hash: 'ab10…9c4f' },
    ],
  },
  'DRR-88601': {
    drrId: 'DRR-88601',
    caseId: 'RC-2026-0148',
    mandateId: 'MND-KE-041',
    version: 'v2.9',
    status: 'Under Dispute',
    enforceabilityStatus: 'Enforceable — Verified',
    ownershipHolder: 'BoldFi Trade Receivables Trust I',
    currency: 'USD',
    originator: {
      id: 'ORG-KE-112',
      name: 'Acme Exports Ltd',
      registrationNo: 'PVT-KE-2016-4490',
      jurisdiction: 'Kenya',
      industry: 'Agricultural Export & Processing',
      contactRef: 'trade-ops@acme-exports.co.ke',
    },
    debtor: {
      id: 'DBT-KE-715',
      name: 'Mombasa Grain Traders',
      registrationNo: 'PVT-KE-2018-8824',
      jurisdiction: 'Kenya',
      industry: 'Grain Trading & Silo Storage',
      contactRef: 'ops@mombasagrain.co.ke',
    },
    receivable: {
      invoiceRef: 'INV-2026-4902',
      invoiceType: 'Domestic Bulk Grain Invoice',
      issueDate: '2026-07-01',
      dueDate: '2026-08-30',
      paymentTerms: 'Net 60 days',
      poRef: 'PO-MGT-2026-77',
      tradeRef: 'TRD-KE-88601',
      originatorRef: 'ACM-4902',
      debtorRef: 'MGT-AP-0041',
      originalFaceValue: 223200,
    },
    financials: {
      principal: 223200,
      verifiedPayments: 0,
      unverifiedPayments: 0,
      contractualInterest: 11800,
      otherCharges: 1450,
      credits: 0,
      approvedAdjustments: 0,
      disputedAmount: 22000,
      referredAmount: 236450,
      lastRefreshed: '2026-12-26 00:10 UTC',
    },
    tradeStages: [
      { stage: 'Commercial Contract', reference: 'CNT-KE-2026-55', date: '2026-05-12', status: 'Verified', note: 'Annual grain purchase contract.' },
      { stage: 'Purchase Order', reference: 'PO-MGT-2026-77', date: '2026-06-20', status: 'Verified', note: '600 MT sorghum consignment.' },
      { stage: 'PO Amendments', reference: '—', date: '—', status: 'Not Applicable', note: 'None.' },
      { stage: 'Goods / Services', reference: 'LOT-SR-4902', date: '2026-06-27', status: 'Verified', note: 'Weighbridge verified ex-origin.' },
      { stage: 'Shipment', reference: 'WB-KE-4902', date: '2026-06-28', status: 'Verified', note: 'Rail cargo dispatch.' },
      { stage: 'Delivery Note', reference: 'DN-KE-4902', date: '2026-06-30', status: 'Disputed', note: 'Quality moisture variance alleged.' },
      { stage: 'Goods Receipt Note (GRN)', reference: 'GRN-MGT-204', date: '2026-06-30', status: 'Disputed', note: 'Short-allowance claim of $22K.' },
      { stage: 'Inspection', reference: 'INS-MGT-PENDING', date: '—', status: 'Pending', note: 'Independent assay pending.' },
      { stage: 'Acceptance', reference: 'ACC-MGT-PART', date: '2026-07-02', status: 'Submitted', note: 'Partial acceptance logged.' },
      { stage: 'Debtor Confirmation', reference: 'CNF-MGT-4902', date: '2026-07-05', status: 'Pending', note: 'Unresponsive since November.' },
      { stage: 'Invoice Issuance', reference: 'INV-2026-4902', date: '2026-07-01', status: 'Verified', note: 'Authoritative e-invoice registered.' },
      { stage: 'Correspondence / Trade Disputes', reference: 'DSP-KE-041', date: '2026-09-12', status: 'Disputed', note: 'Unresolved quality claim; debtor unreachable.' },
    ],
    payments: [],
    ownershipHistory: [
      { date: '2026-07-01', party: 'Acme Exports Ltd', event: 'Receivable originated', ref: 'TX-MINT-88601', status: 'Completed' },
      { date: '2026-07-05', party: 'BoldFi Trade Receivables Trust I', event: 'Authoritative assignment recorded', ref: 'TX-ASG-88601', status: 'Active' },
      { date: '2026-10-04', party: 'Recovery Partner (RCP-BLF-001)', event: 'Recovery mandate linked', ref: 'MND-KE-041', status: 'Authorised' },
    ],
    collateral: [
      { id: 'COL-KE-09', type: 'Warehouse Receipt', description: 'Silo bay 3 bonded grain receipt (subject to field verification)', jurisdiction: 'Kenya', estimatedValue: 96000, perfectionStatus: 'Verification Required', source: 'Originator Vault' },
    ],
    commercialDocs: [
      { ref: 'DOC-0155', name: 'Grain Supply Agreement CNT-KE-2026-55', category: 'Contract & Agreement', status: 'Verified', updated: '2026-07-02' },
      { ref: 'DOC-0162', name: 'Field Visit Photo Pack — Mombasa Silo', category: 'Field Recovery Evidence', status: 'Verified', updated: '2026-12-10' },
    ],
    priorRecovery: [
      { date: '2026-12-10', party: 'Field Recovery Team', action: 'Premises inspection — Shimanzi industrial area', outcome: 'Warehouse partially vacated; escalated to ops manager.' },
    ],
    disputes: [
      { id: 'DSP-KE-041', raisedDate: '2026-09-12', category: 'Quality & Moisture Variance', amount: 22000, status: 'Open — Evidence Requested', summary: 'Debtor alleged 1.8% moisture excess on delivery without third-party lab report.' },
    ],
    versions: [
      { version: 'v2.9', date: '2026-12-10 17:45 UTC', actor: 'Field Ops Sync', summary: 'Attached field evidence note without mutating authoritative balance.', hash: 'c70a…1f22' },
    ],
  },
};

export function formatUsd(n: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(n);
}

export function isReadOnlyRole(role?: RoleId): boolean {
  return role === 'reporting-analyst' || role === 'compliance-officer';
}

export function makeAuditEvent(params: {
  role?: RoleId;
  actor?: string;
  module: string;
  action: string;
  reference: string;
  previousValue?: string;
  newValue?: string;
  detail: string;
}): AuditEventRecord {
  const roleObj = params.role ? findRole(params.role) : null;
  const ts = new Date().toISOString().replace('T', ' ').slice(0, 19) + ' UTC';
  return {
    id: `AUD-${Math.floor(10000 + Math.random() * 89999)}`,
    timestamp: ts,
    actor: params.actor ?? (roleObj ? `${roleObj.shortName} User` : 'S. Wanjiku'),
    role: roleObj?.shortName ?? 'Case Manager',
    module: params.module,
    action: params.action,
    reference: params.reference,
    previousValue: params.previousValue,
    newValue: params.newValue,
    detail: params.detail,
    correlationId: `COR-${Math.random().toString(36).slice(2, 8).toUpperCase()}`,
  };
}

export const STAGE_TONE: Record<string, string> = {
  New: 'bg-primary/10 text-primary',
  'Pending Acceptance': 'bg-warning/10 text-warning',
  'Under Investigation': 'bg-primary/10 text-primary',
  'Assessment Pending': 'bg-warning/10 text-warning',
  'Strategy Pending': 'bg-indigo-500/10 text-indigo-700 dark:text-indigo-300',
  'Active Recovery': 'bg-primary/10 text-primary',
  'Payment Negotiation': 'bg-sky-500/10 text-sky-700 dark:text-sky-300',
  'Payment Commitment': 'bg-success/10 text-success',
  'Partial Recovery': 'bg-success/10 text-success',
  'Legal Enforcement': 'bg-violet-500/10 text-violet-700 dark:text-violet-300',
  'Liquidation Referred': 'bg-amber-500/10 text-amber-700 dark:text-amber-300',
  Escalated: 'bg-destructive/10 text-destructive',
  'On Hold': 'bg-muted text-muted-foreground',
  'Awaiting Closure': 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300',
  Closed: 'bg-muted text-muted-foreground',
};

export const PRIORITY_TONE: Record<string, string> = {
  Critical: 'bg-destructive/10 text-destructive',
  High: 'bg-warning/10 text-warning',
  Medium: 'bg-primary/10 text-primary',
  Low: 'bg-muted text-muted-foreground',
};

export const SLA_TONE: Record<string, string> = {
  'On track': 'bg-success/10 text-success',
  'Due soon': 'bg-warning/10 text-warning',
  Breached: 'bg-destructive/10 text-destructive',
};
