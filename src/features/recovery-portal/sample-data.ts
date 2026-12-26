export interface SampleRecord {
  id: string;
  subject: string;
  meta: string;
  jurisdiction: string;
  amount: string;
  status: string;
  tone: 'positive' | 'warning' | 'danger' | 'neutral';
  owner: string;
  updated: string;
}

export const MONTHLY_COLLECTION_TREND = [
  { month: 'Jul', collected: 0.92, target: 1.0, legal: 0.18 },
  { month: 'Aug', collected: 1.08, target: 1.05, legal: 0.24 },
  { month: 'Sep', collected: 1.15, target: 1.1, legal: 0.29 },
  { month: 'Oct', collected: 1.21, target: 1.18, legal: 0.31 },
  { month: 'Nov', collected: 1.33, target: 1.2, legal: 0.36 },
  { month: 'Dec', collected: 1.42, target: 1.2, legal: 0.41 },
];

export const STRATEGY_MIX = [
  { name: 'Amicable / PTP', value: 46, color: '#0052ff' },
  { name: 'Field Recovery', value: 21, color: '#00a8ff' },
  { name: 'Legal Enforcement', value: 19, color: '#7c3aed' },
  { name: 'Liquidation', value: 14, color: '#00e6b8' },
];

export const AGING_BUCKETS = [
  { bucket: '30–60d', cases: 42, exposure: 3.1 },
  { bucket: '61–90d', cases: 34, exposure: 3.8 },
  { bucket: '91–180d', cases: 31, exposure: 4.5 },
  { bucket: '180d+', cases: 21, exposure: 3.4 },
];

export const PRIORITY_ALERTS = [
  {
    id: 'ALT-901',
    title: 'Statutory demand deadline in 48h',
    detail: 'CASE-4418 · Rift Valley Agro Ltd ($420K) — Counsel confirmation pending',
    severity: 'high' as const,
    targetPath: '/legal-enforcement',
  },
  {
    id: 'ALT-902',
    title: 'Proceeds declaration awaiting BoldFi match',
    detail: 'PRC-2026-118 · $184K collected across 5 receipts',
    severity: 'medium' as const,
    targetPath: '/proceeds-accounting',
  },
  {
    id: 'ALT-903',
    title: 'Auction bid revision window closing',
    detail: 'LOT-GH-024 · Accra Logistics Pool — closes in 18 hours',
    severity: 'high' as const,
    targetPath: '/bidding-auctions',
  },
  {
    id: 'ALT-904',
    title: 'Debtor dispute placed hold on collection step',
    detail: 'DSP-312 · Delta Steel Co. ($112K disputed invoice balance)',
    severity: 'medium' as const,
    targetPath: '/disputes-exceptions',
  },
];

export const ACTIVE_MANDATES_SUMMARY: SampleRecord[] = [
  {
    id: 'MND-KE-041',
    subject: 'East Africa Agri-Trade Portfolio',
    meta: '32 cases · Soft + Field + Legal',
    jurisdiction: 'Kenya (KE)',
    amount: '$4.20M',
    status: 'Active',
    tone: 'positive',
    owner: 'D. Ochieng',
    updated: '2h ago',
  },
  {
    id: 'MND-NG-019',
    subject: 'Lagos Industrial Receivables Batch 4',
    meta: '24 cases · Soft + Enforcement',
    jurisdiction: 'Nigeria (NG)',
    amount: '$3.65M',
    status: 'Active',
    tone: 'positive',
    owner: 'A. Adeyemi',
    updated: '5h ago',
  },
  {
    id: 'MND-GH-012',
    subject: 'Accra Import-Export Overdue Pool',
    meta: '18 cases · Liquidation eligible',
    jurisdiction: 'Ghana (GH)',
    amount: '$2.40M',
    status: 'Renewal Due',
    tone: 'warning',
    owner: 'K. Mensah',
    updated: '1d ago',
  },
  {
    id: 'MND-ZM-007',
    subject: 'Copperbelt Supply Chain Mandates',
    meta: '11 cases · Pending signature',
    jurisdiction: 'Zambia (ZM)',
    amount: '$1.85M',
    status: 'Pending Acceptance',
    tone: 'warning',
    owner: 'M. Phiri',
    updated: '2d ago',
  },
];

export const MODULE_SAMPLE_RECORDS: Record<string, SampleRecord[]> = {
  'recovery-mandates': ACTIVE_MANDATES_SUMMARY,
  'recovery-cases': [
    {
      id: 'CASE-4418',
      subject: 'Rift Valley Agro Ltd',
      meta: 'DRR-88210 · 124 DPD · Legal track',
      jurisdiction: 'Nairobi, KE',
      amount: '$420,000',
      status: 'Legal Escalation',
      tone: 'danger',
      owner: 'S. Wanjiku',
      updated: '35m ago',
    },
    {
      id: 'CASE-4429',
      subject: 'Savannah Freight Services',
      meta: 'DRR-88342 · 78 DPD · Active PTP',
      jurisdiction: 'Lagos, NG',
      amount: '$285,000',
      status: 'In Execution',
      tone: 'positive',
      owner: 'T. Balogun',
      updated: '2h ago',
    },
    {
      id: 'CASE-4451',
      subject: 'Accra Port Logistics Ltd',
      meta: 'DRR-88409 · 192 DPD · Liquidation review',
      jurisdiction: 'Accra, GH',
      amount: '$610,000',
      status: 'Referral Staged',
      tone: 'warning',
      owner: 'K. Mensah',
      updated: '6h ago',
    },
    {
      id: 'CASE-4470',
      subject: 'Zambezi Cement Distributors',
      meta: 'DRR-88512 · 45 DPD · Intake complete',
      jurisdiction: 'Lusaka, ZM',
      amount: '$148,500',
      status: 'Assessment',
      tone: 'neutral',
      owner: 'M. Phiri',
      updated: '1d ago',
    },
  ],
  'proceeds-accounting': [
    {
      id: 'PRC-2026-118',
      subject: 'Kano Milling Corp · Wire #TRX-90821',
      meta: 'CASE-4391 · DRR-87904 · 3rd instalment',
      jurisdiction: 'Nigeria (NG)',
      amount: '$184,000',
      status: 'Pending Verification',
      tone: 'warning',
      owner: 'F. Njoroge',
      updated: '1h ago',
    },
    {
      id: 'PRC-2026-117',
      subject: 'Nairobi ColdChain Ltd · RTGS-44312',
      meta: 'CASE-4312 · DRR-87122 · Final settlement',
      jurisdiction: 'Kenya (KE)',
      amount: '$310,500',
      status: 'Verified & Posted',
      tone: 'positive',
      owner: 'F. Njoroge',
      updated: '1d ago',
    },
    {
      id: 'PRC-2026-116',
      subject: 'Tema Maritime Imports · SWIFT-7712',
      meta: 'CASE-4288 · DRR-86910 · Partial recovery',
      jurisdiction: 'Ghana (GH)',
      amount: '$92,400',
      status: 'Reconciled',
      tone: 'positive',
      owner: 'E. Boateng',
      updated: '2d ago',
    },
  ],
  'liquidation-marketplace': [
    {
      id: 'LOT-GH-024',
      subject: 'Accra Logistics Distressed Pool',
      meta: '6 DRRs · Reserve 62% · Bidding cleared',
      jurisdiction: 'Ghana (GH)',
      amount: '$1.45M',
      status: 'Live Auction',
      tone: 'warning',
      owner: 'L. Karanja',
      updated: '18h left',
    },
    {
      id: 'LOT-KE-018',
      subject: 'Rift Valley Agribusiness Claims',
      meta: '4 DRRs · Reserve 58% · Data room open',
      jurisdiction: 'Kenya (KE)',
      amount: '$980,000',
      status: 'Eligible',
      tone: 'positive',
      owner: 'L. Karanja',
      updated: '3d left',
    },
    {
      id: 'LOT-NG-031',
      subject: 'Delta Industrial Receivables',
      meta: '9 DRRs · Additional KYC required',
      jurisdiction: 'Nigeria (NG)',
      amount: '$2.10M',
      status: 'Approval Pending',
      tone: 'neutral',
      owner: 'A. Adeyemi',
      updated: '5d left',
    },
  ],
};

export function getModuleSampleRecords(
  slug: string,
  title: string,
  code: string,
): SampleRecord[] {
  if (MODULE_SAMPLE_RECORDS[slug]) return MODULE_SAMPLE_RECORDS[slug];
  return [
    {
      id: `${code}-101`,
      subject: `Rift Valley Agro Ltd — ${title}`,
      meta: 'MND-KE-041 · DRR-88210 · Mandate-scoped',
      jurisdiction: 'Kenya (KE)',
      amount: '$420,000',
      status: 'In Progress',
      tone: 'positive',
      owner: 'S. Wanjiku',
      updated: '1h ago',
    },
    {
      id: `${code}-102`,
      subject: `Savannah Freight Services — Review`,
      meta: 'MND-NG-019 · DRR-88342 · Evidence linked',
      jurisdiction: 'Nigeria (NG)',
      amount: '$285,000',
      status: 'Pending Review',
      tone: 'warning',
      owner: 'T. Balogun',
      updated: '4h ago',
    },
    {
      id: `${code}-103`,
      subject: `Accra Port Logistics — Action Item`,
      meta: 'MND-GH-012 · DRR-88409 · SLA monitored',
      jurisdiction: 'Ghana (GH)',
      amount: '$610,000',
      status: 'Completed',
      tone: 'neutral',
      owner: 'K. Mensah',
      updated: '1d ago',
    },
  ];
}
