import type { RoleId } from '../../governance';

export type ReportingPeriod =
  | 'daily'
  | 'weekly'
  | 'monthly'
  | 'quarterly'
  | 'annual'
  | 'custom';

export type CurrencyCode = 'USD' | 'KES' | 'NGN' | 'GHS' | 'ZMW' | 'EUR';

export interface CurrencyConfig {
  code: CurrencyCode;
  symbol: string;
  rateFromUsd: number;
  asOf: string;
  label: string;
}

export const CURRENCIES: Record<CurrencyCode, CurrencyConfig> = {
  USD: { code: 'USD', symbol: '$', rateFromUsd: 1, asOf: '2026-12-26 00:00 UTC', label: 'USD · US Dollar' },
  EUR: { code: 'EUR', symbol: '€', rateFromUsd: 0.92, asOf: '2026-12-26 00:00 UTC', label: 'EUR · Euro' },
  KES: { code: 'KES', symbol: 'KSh ', rateFromUsd: 129.4, asOf: '2026-12-26 00:00 UTC', label: 'KES · Kenyan Shilling' },
  NGN: { code: 'NGN', symbol: '₦', rateFromUsd: 1585, asOf: '2026-12-26 00:00 UTC', label: 'NGN · Nigerian Naira' },
  GHS: { code: 'GHS', symbol: 'GH₵', rateFromUsd: 15.1, asOf: '2026-12-26 00:00 UTC', label: 'GHS · Ghanaian Cedi' },
  ZMW: { code: 'ZMW', symbol: 'ZK ', rateFromUsd: 26.8, asOf: '2026-12-26 00:00 UTC', label: 'ZMW · Zambian Kwacha' },
};

export const PERIOD_OPTIONS: { id: ReportingPeriod; label: string; rangeLabel: string; factor: number }[] = [
  { id: 'daily', label: 'Daily', rangeLabel: '26 Dec 2026', factor: 0.04 },
  { id: 'weekly', label: 'Weekly', rangeLabel: '20–26 Dec 2026', factor: 0.25 },
  { id: 'monthly', label: 'Monthly (MTD)', rangeLabel: '01–26 Dec 2026', factor: 1 },
  { id: 'quarterly', label: 'Quarterly (Q4)', rangeLabel: 'Oct–Dec 2026', factor: 2.9 },
  { id: 'annual', label: 'Annual (FY26)', rangeLabel: 'Jan–Dec 2026', factor: 11.4 },
  { id: 'custom', label: 'Custom range', rangeLabel: '01 Nov – 26 Dec 2026', factor: 1.8 },
];

export function formatCurrency(
  amountUsd: number,
  currency: CurrencyCode,
  compact = false,
): string {
  const cfg = CURRENCIES[currency];
  const converted = amountUsd * cfg.rateFromUsd;
  if (compact) {
    if (Math.abs(converted) >= 1_000_000_000) {
      return `${cfg.symbol}${(converted / 1_000_000_000).toFixed(2)}B`;
    }
    if (Math.abs(converted) >= 1_000_000) {
      return `${cfg.symbol}${(converted / 1_000_000).toFixed(2)}M`;
    }
    if (Math.abs(converted) >= 1_000) {
      return `${cfg.symbol}${(converted / 1_000).toFixed(1)}K`;
    }
  }
  return `${cfg.symbol}${converted.toLocaleString('en-US', {
    maximumFractionDigits: converted >= 1000 ? 0 : 2,
  })}`;
}

export type DovSectionId =
  | 'dov-01'
  | 'dov-02'
  | 'dov-03'
  | 'dov-04'
  | 'dov-05'
  | 'dov-06'
  | 'dov-07'
  | 'dov-08'
  | 'dov-09'
  | 'dov-10'
  | 'dov-11'
  | 'dov-12';

export interface DovSectionMeta {
  id: DovSectionId;
  shortLabel: string;
  title: string;
  purpose: string;
  screenRange: string;
  restrictedFor?: RoleId[];
}

export const DOV_SECTIONS: DovSectionMeta[] = [
  { id: 'dov-01', shortLabel: 'Executive', title: 'Executive Summary', purpose: 'Overall recovery performance & operational health', screenRange: 'DOV-SCR-001–002' },
  { id: 'dov-02', shortLabel: 'KPIs', title: 'Recovery KPI Dashboard', purpose: '15 operational & financial KPIs with 8 visualisations', screenRange: 'DOV-SCR-003' },
  { id: 'dov-03', shortLabel: 'Mandates', title: 'Mandate Overview', purpose: 'Mandate lifecycle, terms & authority scope', screenRange: 'DOV-SCR-004–005' },
  { id: 'dov-04', shortLabel: 'Cases', title: 'Recovery Case Overview', purpose: 'Case portfolio, 17 statuses & quick actions', screenRange: 'DOV-SCR-006–007' },
  { id: 'dov-05', shortLabel: 'Performance', title: 'Recovery Performance & Targets', purpose: 'Targets, team/officer & strategy effectiveness', screenRange: 'DOV-SCR-008–010' },
  { id: 'dov-06', shortLabel: 'SLA & Deadlines', title: 'SLA & Deadline Monitoring', purpose: '11 SLA categories, breaches & escalation flow', screenRange: 'DOV-SCR-011–012' },
  { id: 'dov-07', shortLabel: 'Engagement', title: 'Debtor Engagement Overview', purpose: 'Contact logs, PTPs & missed commitments', screenRange: 'DOV-SCR-013–014' },
  { id: 'dov-08', shortLabel: 'Collections', title: 'Collections & Payment Overview', purpose: 'Declared vs verified proceeds & evidence tracking', screenRange: 'DOV-SCR-015–016', restrictedFor: ['field-agent'] },
  { id: 'dov-09', shortLabel: 'Liquidation', title: 'Liquidation & Recovery Opportunities', purpose: 'Referrals, authorised auctions & bidding', screenRange: 'DOV-SCR-017–018', restrictedFor: ['field-agent', 'recovery-officer'] },
  { id: 'dov-10', shortLabel: 'Financials', title: 'Financial Overview', purpose: 'Proceeds, commissions, expenses & settlements', screenRange: 'DOV-SCR-019–021', restrictedFor: ['field-agent', 'recovery-officer'] },
  { id: 'dov-11', shortLabel: 'Risk & Compliance', title: 'Risk, Compliance & Exceptions', purpose: 'Risk indicators, severity alerts & exception queue', screenRange: 'DOV-SCR-022–023' },
  { id: 'dov-12', shortLabel: 'Activity & Alerts', title: 'Activity Feed & Notifications', purpose: 'Attributable chronological events & alerts', screenRange: 'DOV-SCR-024–025' },
];

export const ORG_HEADER = {
  partnerId: 'RCP-BLF-001',
  organizationName: 'Apex Recovery Partners Ltd',
  operatingStatus: 'Active' as const,
  primaryJurisdiction: 'Kenya (East & West Africa Hub)',
  jurisdictions: ['Kenya', 'Nigeria', 'Ghana', 'Zambia'],
};

/* ── DOV-02: 15 KPIs & 8 CHART DATASETS ──────────────────────────────────── */
export interface KpiDefinition {
  id: string;
  label: string;
  value: string;
  sub: string;
  delta: string;
  tone: 'positive' | 'warning' | 'neutral';
  definition: string;
  drillPath: string;
  kind: 'count' | 'money' | 'rate' | 'duration';
  baseUsd?: number;
}

export function buildKpis(factor: number, currency: CurrencyCode): KpiDefinition[] {
  const debt = 4_820_000 * factor;
  const recovered = 1_360_000 * factor;
  const avgCost = 1480;
  return [
    { id: 'KPI-001', label: 'Total Assigned Cases', value: String(Math.round(248 * (factor > 1 ? 1 + (factor - 1) * 0.25 : 1))), sub: 'Selected period', delta: '+12 new', tone: 'neutral', definition: 'All cases assigned during selected period', drillPath: '/recovery-cases', kind: 'count' },
    { id: 'KPI-002', label: 'Active Cases', value: '248', sub: 'Under execution', delta: '168 on-track', tone: 'positive', definition: 'Cases currently under execution', drillPath: '/recovery-cases', kind: 'count' },
    { id: 'KPI-003', label: 'Pending Acceptance', value: '11', sub: 'Mandates & cases', delta: 'SLA 24h', tone: 'warning', definition: 'Mandates/cases awaiting partner action', drillPath: '/recovery-mandates', kind: 'count' },
    { id: 'KPI-004', label: 'Successfully Recovered', value: String(Math.round(54 * factor)), sub: 'Completion met', delta: '+8 vs prior', tone: 'positive', definition: 'Cases meeting recovery completion criteria', drillPath: '/recovery-cases', kind: 'count' },
    { id: 'KPI-005', label: 'Partially Recovered', value: '41', sub: 'Partial proceeds', delta: '$680K open', tone: 'neutral', definition: 'Cases with partial proceeds collected', drillPath: '/proceeds-accounting', kind: 'count' },
    { id: 'KPI-006', label: 'Unsuccessful Cases', value: '9', sub: 'Closed unrecovered', delta: '3.6% rate', tone: 'warning', definition: 'Cases closed without recovery', drillPath: '/disputes-exceptions', kind: 'count' },
    { id: 'KPI-007', label: 'Total Assigned Debt', value: formatCurrency(debt, currency, true), sub: 'Outstanding principal', delta: 'Mandate-scoped', tone: 'neutral', definition: 'Outstanding principal assigned for recovery', drillPath: '/receivable-drr', kind: 'money', baseUsd: debt },
    { id: 'KPI-008', label: 'Total Amount Recovered', value: formatCurrency(recovered, currency, true), sub: 'Verified proceeds', delta: '+14.2%', tone: 'positive', definition: 'Verified recovered proceeds', drillPath: '/proceeds-accounting', kind: 'money', baseUsd: recovered },
    { id: 'KPI-009', label: 'Recovery Rate', value: '28.2%', sub: 'vs assigned debt', delta: '+2.4 pts', tone: 'positive', definition: 'Recovered amount divided by defined recovery base', drillPath: '/case-performance', kind: 'rate' },
    { id: 'KPI-010', label: 'Average Recovery Time', value: '38.4d', sub: 'To qualifying outcome', delta: '-3.1d MoM', tone: 'positive', definition: 'Average time to qualifying recovery outcome', drillPath: '/case-performance', kind: 'duration' },
    { id: 'KPI-011', label: 'Average Recovery Cost', value: formatCurrency(avgCost, currency), sub: 'Per recovered case', delta: '6.1% ratio', tone: 'neutral', definition: 'Recovery expenses divided by qualifying recovered cases', drillPath: '/fees-commissions-expenses', kind: 'money', baseUsd: avgCost },
    { id: 'KPI-012', label: 'SLA Compliance Rate', value: '93.8%', sub: 'Completed on time', delta: '+1.6 pts', tone: 'positive', definition: 'Activities completed within SLA divided by SLA-measured activities', drillPath: '/case-performance', kind: 'rate' },
    { id: 'KPI-013', label: 'Case Escalation Rate', value: '12.9%', sub: '32 escalated cases', delta: '4 critical', tone: 'warning', definition: 'Escalated cases divided by eligible active cases', drillPath: '/disputes-exceptions', kind: 'rate' },
    { id: 'KPI-014', label: 'Promise-to-Pay Fulfilment', value: '81.5%', sub: 'Due commitments met', delta: '+3.1 pts', tone: 'positive', definition: 'Fulfilled payment commitments divided by due commitments', drillPath: '/collections-follow-up', kind: 'rate' },
    { id: 'KPI-015', label: 'Collection Efficiency', value: '108.8%', sub: 'Actual vs target', delta: 'Ahead of plan', tone: 'positive', definition: 'Actual collections against collection target', drillPath: '/reports-analytics', kind: 'rate' },
  ];
}

export const RECOVERY_TREND_SERIES = [
  { month: 'Jul', recovered: 0.88, declared: 0.96, target: 1.0, cost: 0.06 },
  { month: 'Aug', recovered: 1.02, declared: 1.11, target: 1.05, cost: 0.07 },
  { month: 'Sep', recovered: 1.09, declared: 1.18, target: 1.1, cost: 0.07 },
  { month: 'Oct', recovered: 1.18, declared: 1.26, target: 1.15, cost: 0.08 },
  { month: 'Nov', recovered: 1.27, declared: 1.38, target: 1.2, cost: 0.08 },
  { month: 'Dec', recovered: 1.36, declared: 1.54, target: 1.25, cost: 0.09 },
];

export const CASES_BY_STATUS_DONUT = [
  { name: 'On-track', value: 168, color: '#0052ff' },
  { name: 'At-risk', value: 48, color: '#f59e0b' },
  { name: 'Overdue', value: 32, color: '#d92d20' },
];

export const RECOVERY_BY_JURISDICTION = [
  { country: 'Kenya', recovered: 0.56, outstanding: 1.82, cases: 96, onTrack: 70 },
  { country: 'Nigeria', recovered: 0.42, outstanding: 1.48, cases: 74, onTrack: 48 },
  { country: 'Ghana', recovered: 0.24, outstanding: 0.92, cases: 46, onTrack: 30 },
  { country: 'Zambia', recovered: 0.14, outstanding: 0.60, cases: 32, onTrack: 20 },
];

export const RECOVERY_BY_DEBTOR_CATEGORY = [
  { category: 'Agribusiness', recovered: 0.41, target: 0.38 },
  { category: 'Logistics', recovered: 0.31, target: 0.30 },
  { category: 'Manufacturing', recovered: 0.29, target: 0.32 },
  { category: 'FMCG Trade', recovered: 0.21, target: 0.20 },
  { category: 'Energy', recovered: 0.14, target: 0.15 },
];

export const RECOVERY_DURATION_DIST = [
  { bucket: '0–15d', count: 14 },
  { bucket: '16–30d', count: 29 },
  { bucket: '31–60d', count: 44 },
  { bucket: '61–90d', count: 22 },
  { bucket: '90d+', count: 11 },
];

export const OFFICER_RANKING = [
  { name: 'S. Wanjiku', assigned: 38, active: 26, debtUsd: 780_000, recoveredUsd: 268_000, rate: 34.4, sla: 96.8, escalations: 2 },
  { name: 'T. Balogun', assigned: 34, active: 22, debtUsd: 710_000, recoveredUsd: 224_000, rate: 31.5, sla: 95.1, escalations: 3 },
  { name: 'K. Mensah', assigned: 30, active: 21, debtUsd: 620_000, recoveredUsd: 181_000, rate: 29.2, sla: 93.4, escalations: 4 },
  { name: 'M. Phiri', assigned: 26, active: 18, debtUsd: 510_000, recoveredUsd: 142_000, rate: 27.8, sla: 91.9, escalations: 3 },
  { name: 'L. Karanja', assigned: 22, active: 16, debtUsd: 490_000, recoveredUsd: 129_000, rate: 26.3, sla: 92.6, escalations: 1 },
];

/* ── DOV-03: MANDATES ────────────────────────────────────────────────────── */
export interface MandateRecord {
  id: string;
  title: string;
  issuingEntity: string;
  assignedDate: string;
  acceptanceDeadline: string;
  jurisdiction: string;
  assignedCases: number;
  outstandingUsd: number;
  commissionType: 'Fixed' | 'Percentage' | 'Tiered';
  commissionRate: string;
  expiryDate: string;
  status: 'Pending' | 'Accepted' | 'Active' | 'Suspended' | 'Expiring' | 'Completed' | 'Terminated';
  hasLiquidationAuth: boolean;
  hasLegalAuth: boolean;
}

export const INITIAL_MANDATES: MandateRecord[] = [
  { id: 'MND-KE-041', title: 'East Africa Agri-Trade Portfolio', issuingEntity: 'BoldFi Trade SPV I', assignedDate: '2026-09-12', acceptanceDeadline: '2026-09-18', jurisdiction: 'Kenya', assignedCases: 74, outstandingUsd: 1_480_000, commissionType: 'Tiered', commissionRate: '6.5%–9.5%', expiryDate: '2027-03-12', status: 'Active', hasLiquidationAuth: true, hasLegalAuth: true },
  { id: 'MND-NG-019', title: 'Lagos Industrial Receivables Batch 4', issuingEntity: 'BoldFi West Africa', assignedDate: '2026-10-04', acceptanceDeadline: '2026-10-10', jurisdiction: 'Nigeria', assignedCases: 62, outstandingUsd: 1_240_000, commissionType: 'Percentage', commissionRate: '8.0%', expiryDate: '2027-04-04', status: 'Active', hasLiquidationAuth: false, hasLegalAuth: true },
  { id: 'MND-GH-012', title: 'Accra Import-Export Overdue Pool', issuingEntity: 'BoldFi Trade SPV II', assignedDate: '2026-06-20', acceptanceDeadline: '2026-06-25', jurisdiction: 'Ghana', assignedCases: 46, outstandingUsd: 920_000, commissionType: 'Tiered', commissionRate: '7.0%–10.5%', expiryDate: '2027-01-18', status: 'Expiring', hasLiquidationAuth: true, hasLegalAuth: false },
  { id: 'MND-ZM-007', title: 'Copperbelt Supply Chain Mandates', issuingEntity: 'BoldFi Africa Treasury', assignedDate: '2026-12-22', acceptanceDeadline: '2026-12-29', jurisdiction: 'Zambia', assignedCases: 28, outstandingUsd: 640_000, commissionType: 'Percentage', commissionRate: '7.5%', expiryDate: '2027-06-22', status: 'Pending', hasLiquidationAuth: false, hasLegalAuth: false },
  { id: 'MND-KE-055', title: 'Nairobi Cold-Chain Recovery Batch', issuingEntity: 'BoldFi Trade SPV I', assignedDate: '2026-12-24', acceptanceDeadline: '2026-12-30', jurisdiction: 'Kenya', assignedCases: 18, outstandingUsd: 320_000, commissionType: 'Fixed', commissionRate: '$4,200 + 4%', expiryDate: '2027-06-24', status: 'Pending', hasLiquidationAuth: false, hasLegalAuth: true },
  { id: 'MND-NG-011', title: 'Port Harcourt Legacy Pool', issuingEntity: 'BoldFi West Africa', assignedDate: '2026-04-01', acceptanceDeadline: '2026-04-07', jurisdiction: 'Nigeria', assignedCases: 20, outstandingUsd: 220_000, commissionType: 'Percentage', commissionRate: '8.5%', expiryDate: '2027-02-28', status: 'Suspended', hasLiquidationAuth: false, hasLegalAuth: false },
];

/* ── DOV-04: RECOVERY CASES & 17 STATUSES ────────────────────────────────── */
export const CASE_STATUS_COUNTS: { status: string; count: number; tone: 'neutral' | 'positive' | 'warning' | 'danger' }[] = [
  { status: 'New', count: 12, tone: 'neutral' },
  { status: 'Pending Acceptance', count: 7, tone: 'warning' },
  { status: 'Under Investigation', count: 24, tone: 'neutral' },
  { status: 'Assessment Pending', count: 14, tone: 'neutral' },
  { status: 'Recovery Planning', count: 18, tone: 'neutral' },
  { status: 'Active Recovery', count: 52, tone: 'positive' },
  { status: 'Payment Negotiation', count: 21, tone: 'positive' },
  { status: 'Payment Commitment', count: 28, tone: 'positive' },
  { status: 'Partial Recovery', count: 26, tone: 'positive' },
  { status: 'Legal Enforcement', count: 19, tone: 'danger' },
  { status: 'Liquidation Referred', count: 8, tone: 'warning' },
  { status: 'Liquidation Active', count: 5, tone: 'warning' },
  { status: 'Escalated', count: 14, tone: 'danger' },
  { status: 'On Hold', count: 6, tone: 'warning' },
  { status: 'Successfully Recovered', count: 54, tone: 'positive' },
  { status: 'Unsuccessful', count: 9, tone: 'danger' },
  { status: 'Closed', count: 38, tone: 'neutral' },
];

export interface CasePortfolioRecord {
  caseId: string;
  drrId: string;
  mandateId: string;
  jurisdiction: string;
  debtorName: string;
  originatorName: string;
  invoiceRef: string;
  principalUsd: number;
  accruedUsd: number;
  assignedDate: string;
  caseManager: string;
  recoveryOfficer: string;
  priority: 'Critical' | 'High' | 'Medium' | 'Low';
  status: string;
  slaDeadline: string;
  lastActivity: string;
  nextAction: string;
  strategy: string;
}

export const INITIAL_CASES: CasePortfolioRecord[] = [
  { caseId: 'CASE-4418', drrId: 'DRR-88210', mandateId: 'MND-KE-041', jurisdiction: 'Kenya', debtorName: 'Rift Valley Agro Ltd', originatorName: 'Acme Exports Ltd', invoiceRef: 'INV-2026-8821', principalUsd: 400_000, accruedUsd: 20_000, assignedDate: '2026-09-20', caseManager: 'D. Ochieng', recoveryOfficer: 'S. Wanjiku', priority: 'Critical', status: 'Legal Enforcement', slaDeadline: '2026-12-27 17:00', lastActivity: '35m ago', nextAction: 'Serve statutory demand', strategy: 'Legal enforcement' },
  { caseId: 'CASE-4429', drrId: 'DRR-88342', mandateId: 'MND-NG-019', jurisdiction: 'Nigeria', debtorName: 'Savannah Freight Services', originatorName: 'Prime Logistics NG', invoiceRef: 'INV-2026-7944', principalUsd: 270_000, accruedUsd: 15_000, assignedDate: '2026-10-12', caseManager: 'A. Adeyemi', recoveryOfficer: 'T. Balogun', priority: 'High', status: 'Payment Commitment', slaDeadline: '2026-12-28 12:00', lastActivity: '2h ago', nextAction: 'Confirm instalment #2', strategy: 'Instalment recovery' },
  { caseId: 'CASE-4451', drrId: 'DRR-88409', mandateId: 'MND-GH-012', jurisdiction: 'Ghana', debtorName: 'Accra Port Logistics Ltd', originatorName: 'GoldCoast Trade', invoiceRef: 'INV-2026-6620', principalUsd: 590_000, accruedUsd: 20_000, assignedDate: '2026-07-08', caseManager: 'K. Mensah', recoveryOfficer: 'K. Mensah', priority: 'Critical', status: 'Liquidation Referred', slaDeadline: '2026-12-26 20:00', lastActivity: '5h ago', nextAction: 'Await eligibility approval', strategy: 'Liquidation referral' },
  { caseId: 'CASE-4470', drrId: 'DRR-88512', mandateId: 'MND-ZM-007', jurisdiction: 'Zambia', debtorName: 'Zambezi Cement Distributors', originatorName: 'Lusaka Industrial', invoiceRef: 'INV-2026-9102', principalUsd: 145_000, accruedUsd: 3_500, assignedDate: '2026-12-23', caseManager: 'M. Phiri', recoveryOfficer: 'M. Phiri', priority: 'Medium', status: 'Pending Acceptance', slaDeadline: '2026-12-27 10:00', lastActivity: '1d ago', nextAction: 'Accept & assign officer', strategy: 'Voluntary repayment' },
  { caseId: 'CASE-4483', drrId: 'DRR-88601', mandateId: 'MND-KE-041', jurisdiction: 'Kenya', debtorName: 'Mombasa Grain Traders', originatorName: 'Acme Exports Ltd', invoiceRef: 'INV-2026-9308', principalUsd: 215_000, accruedUsd: 8_200, assignedDate: '2026-11-04', caseManager: 'D. Ochieng', recoveryOfficer: 'S. Wanjiku', priority: 'High', status: 'Escalated', slaDeadline: 'Overdue by 14h', lastActivity: '18h ago', nextAction: 'Escalate missed PTP', strategy: 'Field recovery' },
  { caseId: 'CASE-4490', drrId: 'DRR-88719', mandateId: 'MND-NG-019', jurisdiction: 'Nigeria', debtorName: 'Kano Milling Corp', originatorName: 'Northern Agro Foods', invoiceRef: 'INV-2026-9422', principalUsd: 310_000, accruedUsd: 9_000, assignedDate: '2026-10-18', caseManager: 'A. Adeyemi', recoveryOfficer: 'T. Balogun', priority: 'Medium', status: 'Partial Recovery', slaDeadline: '2027-01-03 17:00', lastActivity: '4h ago', nextAction: 'Verify $184K receipt', strategy: 'Negotiated settlement' },
];

/* ── DOV-05: STRATEGY PERFORMANCE ────────────────────────────────────────── */
export const STRATEGY_PERFORMANCE = [
  { strategy: 'Negotiated settlement', cases: 44, recoveredUsd: 410_000, rate: 84.6, avgDays: 29 },
  { strategy: 'Voluntary repayment', cases: 38, recoveredUsd: 320_000, rate: 91.2, avgDays: 19 },
  { strategy: 'Instalment recovery', cases: 52, recoveredUsd: 290_000, rate: 76.4, avgDays: 48 },
  { strategy: 'Field recovery', cases: 34, recoveredUsd: 155_000, rate: 62.1, avgDays: 37 },
  { strategy: 'Legal enforcement', cases: 27, recoveredUsd: 112_000, rate: 54.0, avgDays: 94 },
  { strategy: 'Liquidation referral', cases: 14, recoveredUsd: 52_000, rate: 48.5, avgDays: 112 },
  { strategy: 'Asset recovery', cases: 8, recoveredUsd: 21_000, rate: 41.2, avgDays: 126 },
];

/* ── DOV-06: SLA MONITORING ──────────────────────────────────────────────── */
export const SLA_CATEGORIES = [
  'Mandate acceptance SLA',
  'Initial case review SLA',
  'Debtor investigation SLA',
  'Recovery assessment SLA',
  'Initial debtor contact SLA',
  'Payment follow-up SLA',
  'Field visit SLA',
  'Legal instruction SLA',
  'Payment commitment follow-up SLA',
  'Proceeds declaration SLA',
  'Recovery reporting SLA',
];

export const SLA_RECORDS = [
  { ref: 'SLA-9042', caseId: 'CASE-4483', activity: 'Payment commitment follow-up SLA', start: '2026-12-24 09:00', due: '2026-12-25 17:00', completed: '—', remaining: '-14h', status: 'Breached' as const, owner: 'S. Wanjiku', level: 'L2 Ops Manager' },
  { ref: 'SLA-9048', caseId: 'CASE-4451', activity: 'Recovery reporting SLA', start: '2026-12-23 11:00', due: '2026-12-26 20:00', completed: '—', remaining: '18h', status: 'Approaching' as const, owner: 'K. Mensah', level: 'L1 Officer' },
  { ref: 'SLA-9051', caseId: 'CASE-4418', activity: 'Legal instruction SLA', start: '2026-12-22 14:00', due: '2026-12-27 17:00', completed: '—', remaining: '40h', status: 'Approaching' as const, owner: 'S. Wanjiku', level: 'L1 Officer' },
  { ref: 'SLA-9054', caseId: 'CASE-4470', activity: 'Initial case review SLA', start: '2026-12-25 08:00', due: '2026-12-28 08:00', completed: '—', remaining: '55h', status: 'On track' as const, owner: 'M. Phiri', level: 'Standard' },
  { ref: 'SLA-9033', caseId: 'CASE-4490', activity: 'Proceeds declaration SLA', start: '2026-12-24 10:00', due: '2026-12-25 10:00', completed: '2026-12-24 16:40', remaining: '—', status: 'Completed' as const, owner: 'F. Njoroge', level: 'Met' },
];

/* ── DOV-07: DEBTOR ENGAGEMENT ───────────────────────────────────────────── */
export const ENGAGEMENT_RECORDS = [
  { id: 'ENG-7712', caseId: 'CASE-4429', debtor: 'Savannah Freight Services', contact: 'B. Okafor (CFO)', channel: 'Phone', date: '2026-12-25', type: 'Negotiation', outcome: 'Successful', commitmentUsd: 95_000, commitmentDate: '2026-12-28', nextFollowUp: '2026-12-28', officer: 'T. Balogun' },
  { id: 'ENG-7715', caseId: 'CASE-4483', debtor: 'Mombasa Grain Traders', contact: 'J. Kariuki (MD)', channel: 'Letter', date: '2026-12-24', type: 'Reminder', outcome: 'No response', commitmentUsd: 0, commitmentDate: '—', nextFollowUp: '2026-12-26', officer: 'S. Wanjiku' },
  { id: 'ENG-7718', caseId: 'CASE-4490', debtor: 'Kano Milling Corp', contact: 'A. Musa (Treasury)', channel: 'Email', date: '2026-12-25', type: 'Reminder', outcome: 'Successful', commitmentUsd: 184_000, commitmentDate: '2026-12-25', nextFollowUp: '2027-01-03', officer: 'T. Balogun' },
  { id: 'ENG-7720', caseId: 'CASE-4418', debtor: 'Rift Valley Agro Ltd', contact: 'Legal Counsel', channel: 'Authorised notice', date: '2026-12-25', type: 'Initial contact', outcome: 'Unsuccessful', commitmentUsd: 0, commitmentDate: '—', nextFollowUp: '2026-12-27', officer: 'S. Wanjiku' },
];

/* ── DOV-08: COLLECTIONS ─────────────────────────────────────────────────── */
export interface CollectionRecord {
  id: string;
  caseId: string;
  drrId: string;
  debtorName: string;
  paymentRef: string;
  declaredUsd: number;
  currency: string;
  paymentDate: string;
  channel: string;
  evidenceStatus: 'Submitted' | 'Pending' | 'Missing';
  verificationStatus: 'Pending' | 'Verified' | 'Rejected';
  reconciledStatus: 'Pending' | 'Reconciled' | 'Exception';
  declarationDate: string;
}

export const INITIAL_COLLECTIONS: CollectionRecord[] = [
  { id: 'COL-2026-118', caseId: 'CASE-4490', drrId: 'DRR-88719', debtorName: 'Kano Milling Corp', paymentRef: 'WIRE-90821', declaredUsd: 184_000, currency: 'USD', paymentDate: '2026-12-25', channel: 'Bank transfer', evidenceStatus: 'Submitted', verificationStatus: 'Pending', reconciledStatus: 'Pending', declarationDate: '2026-12-25' },
  { id: 'COL-2026-117', caseId: 'CASE-4312', drrId: 'DRR-87122', debtorName: 'Nairobi ColdChain Ltd', paymentRef: 'RTGS-44312', declaredUsd: 310_500, currency: 'USD', paymentDate: '2026-12-22', channel: 'Bank transfer', evidenceStatus: 'Submitted', verificationStatus: 'Verified', reconciledStatus: 'Reconciled', declarationDate: '2026-12-22' },
  { id: 'COL-2026-116', caseId: 'CASE-4288', drrId: 'DRR-86910', debtorName: 'Tema Maritime Imports', paymentRef: 'SWIFT-7712', declaredUsd: 92_400, currency: 'USD', paymentDate: '2026-12-20', channel: 'Bank transfer', evidenceStatus: 'Submitted', verificationStatus: 'Verified', reconciledStatus: 'Reconciled', declarationDate: '2026-12-20' },
  { id: 'COL-2026-115', caseId: 'CASE-4399', drrId: 'DRR-87904', debtorName: 'Delta Steel Co.', paymentRef: 'EFT-33108', declaredUsd: 64_000, currency: 'USD', paymentDate: '2026-12-19', channel: 'Approved channel', evidenceStatus: 'Missing', verificationStatus: 'Pending', reconciledStatus: 'Pending', declarationDate: '2026-12-20' },
  { id: 'COL-2026-114', caseId: 'CASE-4271', drrId: 'DRR-86401', debtorName: 'Lusaka Agro Inputs', paymentRef: 'WIRE-22019', declaredUsd: 48_200, currency: 'USD', paymentDate: '2026-12-18', channel: 'Bank transfer', evidenceStatus: 'Submitted', verificationStatus: 'Rejected', reconciledStatus: 'Exception', declarationDate: '2026-12-18' },
];

export const PAYMENT_STATUS_STAGES = [
  'Expected',
  'Commitment received',
  'Declared by partner',
  'Evidence submitted',
  'Awaiting verification',
  'Verified',
  'Reconciled',
  'Rejected',
  'Reversed / disputed',
];

/* ── DOV-09: LIQUIDATION OPPORTUNITIES ───────────────────────────────────── */
export const LIQUIDATION_OPPORTUNITIES = [
  { id: 'OPP-GH-024', caseId: 'CASE-4451', drrId: 'DRR-88409', debtor: 'Accra Port Logistics Ltd', outstandingUsd: 610_000, type: 'Auction', jurisdiction: 'Ghana', deadline: '2026-12-27 16:00', participation: 'Eligible', bidStatus: 'Submitted', execution: 'Pending', authorisedToBid: true },
  { id: 'OPP-KE-018', caseId: 'CASE-4418', drrId: 'DRR-88210', debtor: 'Rift Valley Agro Ltd', outstandingUsd: 420_000, type: 'Factoring desk', jurisdiction: 'Kenya', deadline: '2026-12-30 12:00', participation: 'Eligible', bidStatus: 'Not started', execution: 'Pending', authorisedToBid: true },
  { id: 'OPP-NG-031', caseId: 'CASE-4399', drrId: 'DRR-87904', debtor: 'Delta Steel Co.', outstandingUsd: 380_000, type: 'Distressed pool', jurisdiction: 'Nigeria', deadline: '2027-01-04 17:00', participation: 'Pending', bidStatus: 'Not started', execution: 'Pending', authorisedToBid: false },
  { id: 'OPP-KE-011', caseId: 'CASE-4205', drrId: 'DRR-86110', debtor: 'Eldoret Mills Ltd', outstandingUsd: 295_000, type: 'Asset auction', jurisdiction: 'Kenya', deadline: 'Closed', participation: 'Participating', bidStatus: 'Awarded', execution: 'Active', authorisedToBid: true },
];

/* ── DOV-10: FINANCIALS ──────────────────────────────────────────────────── */
export const COMMISSION_RECORDS = [
  { mandateId: 'MND-KE-041', caseId: 'CASE-4312', model: 'Tiered', rate: '8.5%', baseUsd: 310_500, commissionUsd: 26_393, approval: 'Approved', payout: 'Scheduled' },
  { mandateId: 'MND-GH-012', caseId: 'CASE-4288', model: 'Tiered', rate: '8.0%', baseUsd: 92_400, commissionUsd: 7_392, approval: 'Approved', payout: 'Paid' },
  { mandateId: 'MND-NG-019', caseId: 'CASE-4490', model: 'Percentage', rate: '8.0%', baseUsd: 184_000, commissionUsd: 14_720, approval: 'Pending verification', payout: 'Blocked' },
];

export const EXPENSE_RECORDS = [
  { ref: 'EXP-412', caseId: 'CASE-4418', category: 'External legal counsel', amountUsd: 4_850, evidence: 'Submitted', approval: 'Approved', reimbursement: 'Pending' },
  { ref: 'EXP-418', caseId: 'CASE-4483', category: 'Field visit disbursement', amountUsd: 620, evidence: 'Submitted', approval: 'Pending', reimbursement: 'Not payable' },
  { ref: 'EXP-420', caseId: 'CASE-4451', category: 'Court filing fee', amountUsd: 1_240, evidence: 'Missing', approval: 'Rejected', reimbursement: 'Rejected' },
];

export const SETTLEMENT_RECORDS = [
  { ref: 'SET-2026-12A', period: '01–15 Dec 2026', grossUsd: 720_000, deductionsUsd: 5_400, commissionUsd: 58_900, netUsd: 655_700, date: '2026-12-18', status: 'Paid' },
  { ref: 'SET-2026-12B', period: '16–31 Dec 2026', grossUsd: 640_000, deductionsUsd: 4_850, commissionUsd: 52_600, netUsd: 582_550, date: '2027-01-03', status: 'Pending Approval' },
];

/* ── DOV-11: RISK & EXCEPTIONS ───────────────────────────────────────────── */
export const RISK_INDICATORS = [
  { label: 'High-Risk Cases', count: 29, tone: 'danger' as const },
  { label: 'Low Recovery Probability', count: 18, tone: 'warning' as const },
  { label: 'Debtor Disputes', count: 6, tone: 'warning' as const },
  { label: 'Fraud Alerts', count: 1, tone: 'danger' as const },
  { label: 'Evidence Exceptions', count: 11, tone: 'warning' as const },
  { label: 'Jurisdiction Restrictions', count: 2, tone: 'neutral' as const },
  { label: 'Legal Escalations', count: 14, tone: 'danger' as const },
  { label: 'Conduct Complaints', count: 2, tone: 'warning' as const },
  { label: 'Compliance Exceptions', count: 3, tone: 'danger' as const },
  { label: 'Mandate Scope Exceptions', count: 1, tone: 'danger' as const },
];

export interface ExceptionRecord {
  id: string;
  caseId: string;
  type: 'Risk' | 'Legal' | 'Compliance' | 'Operational';
  severity: 'Critical' | 'High' | 'Medium' | 'Low';
  description: string;
  detectedDate: string;
  assignedTo: string;
  dueDate: string;
  status: 'Open' | 'Investigating' | 'Resolved' | 'Closed';
  resolution: string;
}

export const INITIAL_EXCEPTIONS: ExceptionRecord[] = [
  { id: 'EXC-901', caseId: 'CASE-4271', type: 'Compliance', severity: 'Critical', description: 'Material discrepancy between declared receipt ($48.2K) and bank confirmation.', detectedDate: '2026-12-25', assignedTo: 'Compliance Officer', dueDate: '2026-12-26', status: 'Investigating', resolution: 'Awaiting bank MT103 verification' },
  { id: 'EXC-902', caseId: 'CASE-4483', type: 'Operational', severity: 'High', description: 'Missed material payment commitment ($75K) and SLA breach (-14h).', detectedDate: '2026-12-25', assignedTo: 'S. Wanjiku', dueDate: '2026-12-27', status: 'Open', resolution: 'Pending manager review' },
  { id: 'EXC-903', caseId: 'CASE-4399', type: 'Legal', severity: 'High', description: 'Debtor formally disputed invoice quality; collection step paused.', detectedDate: '2026-12-22', assignedTo: 'Legal Officer', dueDate: '2026-12-29', status: 'Investigating', resolution: 'GRN evidence dossier under review' },
  { id: 'EXC-904', caseId: 'CASE-4451', type: 'Operational', severity: 'Medium', description: 'Delayed field visit inspection photo upload from Accra hub.', detectedDate: '2026-12-24', assignedTo: 'K. Mensah', dueDate: '2026-12-28', status: 'Open', resolution: 'Field agent reminded' },
  { id: 'EXC-905', caseId: 'MND-GH-012', type: 'Compliance', severity: 'Low', description: 'Accra collection mandate approaching contractual expiry (23 days).', detectedDate: '2026-12-20', assignedTo: 'D. Ochieng', dueDate: '2027-01-10', status: 'Open', resolution: 'Renewal draft prepared' },
];

/* ── DOV-12: ACTIVITY FEED & NOTIFICATIONS ───────────────────────────────── */
export interface ActivityItem {
  id: string;
  type: string;
  description: string;
  caseId?: string;
  mandateId?: string;
  initiatedBy: string;
  timestamp: string;
  priority: 'Critical' | 'High' | 'Medium' | 'Low';
  actionRequired: boolean;
  read: boolean;
  deepLink: string;
}

export const INITIAL_ACTIVITIES: ActivityItem[] = [
  { id: 'ACT-501', type: 'Collection declared', description: 'Declaration COL-2026-118 ($184,000) submitted — awaiting BoldFi verification.', caseId: 'CASE-4490', mandateId: 'MND-NG-019', initiatedBy: 'F. Njoroge (Finance)', timestamp: '35m ago', priority: 'High', actionRequired: true, read: false, deepLink: '/proceeds-accounting' },
  { id: 'ACT-502', type: 'SLA breached', description: 'Payment commitment follow-up SLA breached by 14h on Mombasa Grain Traders.', caseId: 'CASE-4483', mandateId: 'MND-KE-041', initiatedBy: 'LRMS SLA Engine', timestamp: '1h ago', priority: 'Critical', actionRequired: true, read: false, deepLink: '/case-performance' },
  { id: 'ACT-503', type: 'New mandate received', description: 'Mandate MND-KE-055 ($320K, 18 cases) awaiting acceptance decision.', mandateId: 'MND-KE-055', initiatedBy: 'BoldFi Mandate Service', timestamp: '3h ago', priority: 'High', actionRequired: true, read: false, deepLink: '/recovery-mandates' },
  { id: 'ACT-504', type: 'Bid submitted', description: 'Recovery bid posted for OPP-GH-024 (Accra Port Logistics Pool).', caseId: 'CASE-4451', mandateId: 'MND-GH-012', initiatedBy: 'L. Karanja (Liquidation)', timestamp: '5h ago', priority: 'Medium', actionRequired: false, read: true, deepLink: '/bidding-auctions' },
  { id: 'ACT-505', type: 'Compliance exception raised', description: 'Discrepancy flagged on COL-2026-114 ($48.2K) — investigation opened.', caseId: 'CASE-4271', initiatedBy: 'BoldFi Verification Service', timestamp: '6h ago', priority: 'Critical', actionRequired: true, read: false, deepLink: '/disputes-exceptions' },
  { id: 'ACT-506', type: 'Collection verified', description: 'BoldFi verified $310,500 on Nairobi ColdChain Ltd (RTGS-44312).', caseId: 'CASE-4312', mandateId: 'MND-KE-041', initiatedBy: 'BoldFi Settlement Rail', timestamp: '1d ago', priority: 'Low', actionRequired: false, read: true, deepLink: '/settlement-reconciliation' },
];

export const ROLE_FOCUS_NOTES: Record<RoleId, { focus: string; restricted: string }> = {
  'partner-admin': { focus: 'Organization-wide KPIs, mandates, users, performance', restricted: 'No unrestricted BoldFi internal controls' },
  'ops-manager': { focus: 'Cases, assignments, SLA, team performance', restricted: 'Financial approvals outside delegated authority' },
  'case-manager': { focus: 'Assigned portfolio, overdue cases, case actions', restricted: 'Unassigned cases' },
  'recovery-officer': { focus: 'Assigned cases, contacts, commitments, collections', restricted: 'Financial & liquidation execution controls' },
  'field-agent': { focus: 'Today’s visits, assigned debtors, field tasks', restricted: 'Financial, liquidation & legal management data' },
  'legal-officer': { focus: 'Legal cases, deadlines, notices, enforcement', restricted: 'Unauthorised financial actions' },
  'liquidation-specialist': { focus: 'Opportunities, bids, awards, execution', restricted: 'Treasury buffer allocation controls' },
  'finance-officer': { focus: 'Declared proceeds, expenses, commissions, reconciliation', restricted: 'Unauthorised payout approvals' },
  'compliance-officer': { focus: 'Compliance alerts, complaints, audit events', restricted: 'Unrelated operational modification rights' },
  'reporting-analyst': { focus: 'Permitted reports and analytics', restricted: 'Restricted personal or confidential records' },
};
