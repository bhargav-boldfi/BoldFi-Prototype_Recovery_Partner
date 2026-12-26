export type RoleId =
  | 'partner-admin'
  | 'ops-manager'
  | 'case-manager'
  | 'recovery-officer'
  | 'field-agent'
  | 'legal-officer'
  | 'liquidation-specialist'
  | 'finance-officer'
  | 'compliance-officer'
  | 'reporting-analyst';

export type AccessLevel = 'Approve' | 'Execute' | 'View' | 'Audit' | 'None';

export interface PartnerRole {
  id: RoleId;
  name: string;
  shortName: string;
  responsibilities: string;
  badgeTone: string;
}

export const PARTNER_ROLES: PartnerRole[] = [
  {
    id: 'partner-admin',
    name: 'Partner Administrator',
    shortName: 'Partner Admin',
    responsibilities:
      'Organization, onboarding, users, configuration and partner-level approvals',
    badgeTone: 'bg-primary/10 text-primary border-primary/20',
  },
  {
    id: 'ops-manager',
    name: 'Recovery Operations Manager',
    shortName: 'Ops Manager',
    responsibilities:
      'Mandates, case allocation, recovery strategy and operational supervision',
    badgeTone: 'bg-indigo-500/10 text-indigo-700 border-indigo-500/20 dark:text-indigo-300',
  },
  {
    id: 'case-manager',
    name: 'Case Manager',
    shortName: 'Case Manager',
    responsibilities:
      'Case intake, investigation, follow-up and case closure',
    badgeTone: 'bg-sky-500/10 text-sky-700 border-sky-500/20 dark:text-sky-300',
  },
  {
    id: 'recovery-officer',
    name: 'Recovery Officer',
    shortName: 'Recovery Officer',
    responsibilities:
      'Debtor engagement, collection activities and payment follow-up',
    badgeTone: 'bg-cyan-500/10 text-cyan-700 border-cyan-500/20 dark:text-cyan-300',
  },
  {
    id: 'field-agent',
    name: 'Field Recovery Agent',
    shortName: 'Field Agent',
    responsibilities:
      'Field visits, debtor contact, inspection and evidence submission',
    badgeTone: 'bg-teal-500/10 text-teal-700 border-teal-500/20 dark:text-teal-300',
  },
  {
    id: 'legal-officer',
    name: 'Legal Recovery Officer',
    shortName: 'Legal Officer',
    responsibilities:
      'Legal notices, counsel coordination and enforcement documentation',
    badgeTone: 'bg-violet-500/10 text-violet-700 border-violet-500/20 dark:text-violet-300',
  },
  {
    id: 'liquidation-specialist',
    name: 'Liquidation Specialist',
    shortName: 'Liquidation',
    responsibilities:
      'Liquidation opportunities, bidding, auction and execution',
    badgeTone: 'bg-amber-500/10 text-amber-700 border-amber-500/20 dark:text-amber-300',
  },
  {
    id: 'finance-officer',
    name: 'Finance Officer',
    shortName: 'Finance',
    responsibilities:
      'Recovery proceeds, expenses, commissions and reconciliation',
    badgeTone: 'bg-emerald-500/10 text-emerald-700 border-emerald-500/20 dark:text-emerald-300',
  },
  {
    id: 'compliance-officer',
    name: 'Compliance Officer',
    shortName: 'Compliance',
    responsibilities:
      'Licensing, conduct, complaints, compliance and audit',
    badgeTone: 'bg-rose-500/10 text-rose-700 border-rose-500/20 dark:text-rose-300',
  },
  {
    id: 'reporting-analyst',
    name: 'Reporting Analyst',
    shortName: 'Analytics',
    responsibilities:
      'Recovery performance, analytics and operational reporting',
    badgeTone: 'bg-slate-500/10 text-slate-700 border-slate-500/20 dark:text-slate-300',
  },
];

export type BoundaryId =
  | 'case-ownership'
  | 'mandate-authority'
  | 'legal-enforcement'
  | 'drr-integrity'
  | 'proceeds-control'
  | 'liquidation-participation'
  | 'buyback-buffer'
  | 'auditability';

export interface ArchitecturalBoundary {
  id: BoundaryId;
  title: string;
  rule: string;
  enforcedBy: string;
}

export const ARCHITECTURAL_BOUNDARIES: ArchitecturalBoundary[] = [
  {
    id: 'case-ownership',
    title: 'Case ownership',
    rule: 'Recovery partners access only cases assigned to their organization and authorised personnel.',
    enforcedBy: 'Identity & TSAS · LRMS',
  },
  {
    id: 'mandate-authority',
    title: 'Mandate authority',
    rule: 'Every recovery action must remain within the approved recovery mandate and its jurisdictional scope.',
    enforcedBy: 'LRMS · Policy Engine',
  },
  {
    id: 'legal-enforcement',
    title: 'Legal enforcement',
    rule: 'Partners cannot independently alter legal rights, ownership records or enforcement authority. Legal instructions and approvals must be controlled by the authorised parties.',
    enforcedBy: 'LRMS · EaaS · Legal Authority',
  },
  {
    id: 'drr-integrity',
    title: 'DRR integrity',
    rule: 'Recovery partners can submit evidence and operational updates, but cannot independently rewrite the authoritative Digital Receivable Record.',
    enforcedBy: 'DRR Authoritative Ledger',
  },
  {
    id: 'proceeds-control',
    title: 'Proceeds control',
    rule: 'Collection declarations and payment evidence are submitted by the partner; reconciliation and financial approval remain controlled by designated BoldFi or settlement authorities.',
    enforcedBy: 'Settlement · Treasury',
  },
  {
    id: 'liquidation-participation',
    title: 'Liquidation participation',
    rule: 'Bidding permissions must be separately authorised. A recovery mandate does not automatically grant auction or asset-purchase authority.',
    enforcedBy: 'Marketplace · Identity & TSAS',
  },
  {
    id: 'buyback-buffer',
    title: 'Buyback buffer',
    rule: 'Buffer allocation, treasury reserves and replenishment decisions remain under BoldFi treasury governance. The partner receives only the information and execution permissions required for its role.',
    enforcedBy: 'Treasury Governance',
  },
  {
    id: 'auditability',
    title: 'Auditability',
    rule: 'Every material case action, document submission, debtor interaction, approval and financial declaration must be attributable to an authorised user.',
    enforcedBy: 'Immutable Audit Log · TSAS',
  },
];

export type PlatformService =
  | 'Identity & TSAS'
  | 'DRR'
  | 'LRMS'
  | 'EaaS'
  | 'Risk Engine'
  | 'Marketplace'
  | 'Treasury'
  | 'Settlement';

export interface LifecycleStage {
  step: number;
  title: string;
  flow: string[];
  targetSlug: string;
  metricLabel: string;
  metricValue: string;
  status: 'active' | 'healthy' | 'attention';
}

export const RECOVERY_LIFECYCLE: LifecycleStage[] = [
  {
    step: 1,
    title: 'Partner onboarding',
    flow: [
      'Organization registration',
      'KYB',
      'Licensing',
      'Capability verification',
      'Geographic coverage',
      'Partner approval',
    ],
    targetSlug: 'partner-onboarding',
    metricLabel: 'Compliance',
    metricValue: 'Verified · 6 Jurisdictions',
    status: 'healthy',
  },
  {
    step: 2,
    title: 'Mandate acceptance',
    flow: [
      'Mandate invitation',
      'Scope review',
      'Fee & commission review',
      'Authority verification',
      'Mandate acceptance',
    ],
    targetSlug: 'recovery-mandates',
    metricLabel: 'Mandates',
    metricValue: '14 Active · 3 Pending',
    status: 'active',
  },
  {
    step: 3,
    title: 'Case intake & investigation',
    flow: [
      'Case assignment',
      'DRR review',
      'Evidence review',
      'Debtor investigation',
      'Balance verification',
    ],
    targetSlug: 'recovery-cases',
    metricLabel: 'Open Cases',
    metricValue: '128 Assigned',
    status: 'active',
  },
  {
    step: 4,
    title: 'Assessment & planning',
    flow: [
      'Recovery probability',
      'Debtor assessment',
      'Strategy selection',
      'Recovery plan',
      'Action allocation',
    ],
    targetSlug: 'recovery-strategy',
    metricLabel: 'Avg Recoverability',
    metricValue: '68.4% Expected',
    status: 'healthy',
  },
  {
    step: 5,
    title: 'Recovery execution',
    flow: [
      'Debtor engagement',
      'Payment negotiation',
      'Field operations',
      'Collection follow-up',
      'Legal enforcement',
    ],
    targetSlug: 'collections-follow-up',
    metricLabel: 'Overdue Actions',
    metricValue: '19 Escalations',
    status: 'attention',
  },
  {
    step: 6,
    title: 'Liquidation & distressed recovery',
    flow: [
      'Liquidation referral',
      'Eligibility assessment',
      'Marketplace participation',
      'Bidding',
      'Award',
      'Execution',
    ],
    targetSlug: 'liquidation-marketplace',
    metricLabel: 'Live Opportunities',
    metricValue: '9 Auctions · 2 Awards',
    status: 'active',
  },
  {
    step: 7,
    title: 'Proceeds & settlement',
    flow: [
      'Payment collection',
      'Proceeds declaration',
      'Reconciliation',
      'Approved deductions',
      'Partner commission',
      'Payout',
    ],
    targetSlug: 'proceeds-accounting',
    metricLabel: 'MTD Collected',
    metricValue: '$1.42M Declared',
    status: 'healthy',
  },
  {
    step: 8,
    title: 'Performance & case closure',
    flow: [
      'Recovery outcome',
      'Evidence submission',
      'SLA evaluation',
      'Case closure',
      'Performance reporting',
    ],
    targetSlug: 'case-performance',
    metricLabel: 'SLA Attainment',
    metricValue: '94.2% On-Time',
    status: 'healthy',
  },
];

export function findRole(roleId: RoleId): PartnerRole {
  return PARTNER_ROLES.find(r => r.id === roleId) ?? PARTNER_ROLES[0];
}
