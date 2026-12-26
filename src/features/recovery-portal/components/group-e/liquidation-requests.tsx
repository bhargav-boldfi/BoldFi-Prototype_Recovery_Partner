import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowUpRight,
  BarChart3,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Eye,
  FilePlus2,
  FileText,
  History,
  Landmark,
  MessageSquare,
  RotateCcw,
  Scale,
  Search,
  Send,
  ShieldAlert,
  ShieldCheck,
  Upload,
  XCircle,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Progress } from '@/components/ui/progress';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Textarea } from '@/components/ui/textarea';
import type { RoleId } from '../../governance';
import { formatUsd } from '../group-c/group-c-data';
import {
  KpiTile,
  LifecycleStepper,
  ModuleHero,
  ModuleScopeStrip,
  ModuleTabBar,
  OVERVIEW_UI,
  PanelCard,
  StatusPill,
} from '../kit';
import { canApproveLiquidation, canSubmitLiquidation } from './group-e-data';

type TabId =
  | 'overview'
  | 'candidates'
  | 'valuation'
  | 'create'
  | 'review'
  | 'decisions';

const TABS = [
  { id: 'overview', label: 'Overview', icon: BarChart3 },
  { id: 'candidates', label: 'Candidates & Eligibility', icon: Search },
  { id: 'valuation', label: 'Justification & Valuation', icon: Scale },
  { id: 'create', label: 'Create & Evidence', icon: FilePlus2 },
  { id: 'review', label: 'Internal Review', icon: ClipboardCheck },
  { id: 'decisions', label: 'BoldFi & Decisions', icon: Send },
] as const;

const REASON_CATEGORIES = [
  'Repeated payment default',
  'Debtor insolvency or distress',
  'Failed voluntary collection',
  'High ongoing recovery cost',
  'Cross-border enforcement friction',
  'Long projected recovery horizon',
  'Collateralised asset opportunity',
  'Secondary market investor appetite',
  'Mandate exit recommendation',
  'Dispute containment option',
  'Negotiated sale alternative',
] as const;

const LIQUIDATION_METHODS = [
  'Competitive Sealed-Bid Auction',
  'Open Dynamic Auction',
  'Direct Negotiated Sale',
  'Portfolio Pool Inclusion',
  'Buyback Buffer Referral',
  'Structured Assignment with Earn-out',
  'Collateral-Backed Recovery Sale',
  'Specialist Factoring Transfer',
] as const;

const ELIGIBILITY_STATUSES = [
  'Eligible — Ready for Review',
  'Conditionally Eligible',
  'Pending Legal Clearance',
  'Pending Transfer Consent',
  'Pending DRR Verification',
  'Dispute Hold Active',
  'Insufficient Evidence',
  'Mandate Scope Restricted',
  'Ineligible — Policy Restriction',
  'Deferred to Active Recovery',
] as const;

const ANALYSTS = ['K. Mensah', 'S. Wanjiku', 'A. Kamara', 'T. Balogun', 'M. Phiri', 'L. Njoroge'];

const REQUEST_LIFECYCLE = [
  'Draft',
  'Awaiting Partner Review',
  'Submitted',
  'Under BoldFi Review',
  'Approved',
  'Converted to Listing',
];

interface CandidateRecord {
  caseId: string;
  drrId: string;
  drrVersion: string;
  mandateId: string;
  debtor: string;
  originator: string;
  jurisdiction: string;
  caseStatus: string;
  principalUsd: number;
  accruedUsd: number;
  verifiedPaidUsd: number;
  expensesUsd: number;
  claimUsd: number;
  ageingDays: number;
  recoveryProb: number;
  estOngoingCostUsd: number;
  estMonthsToRecover: number;
  enforceability: 'Enforceable' | 'Under Review' | 'Disputed';
  legalStatus: string;
  disputeStatus: string;
  collateralSummary: string;
  distressFlag: boolean;
  mandateReferralAllowed: boolean;
  analyst: string;
  eligibilityStatus: (typeof ELIGIBILITY_STATUSES)[number];
  flagged: boolean;
  transferRestrictions: string;
}

interface EvidenceItem {
  id: string;
  requestId: string;
  item: string;
  category: string;
  owner: string;
  fileName: string;
  status: 'Verified' | 'Uploaded — Pending Review' | 'Missing';
  updated: string;
}

interface LiquidationRequest {
  id: string;
  caseId: string;
  drrId: string;
  mandateId: string;
  debtor: string;
  jurisdiction: string;
  claimUsd: number;
  estRecoverableUsd: number;
  continuedRecoveryNetUsd: number;
  reserveLowUsd: number;
  reserveHighUsd: number;
  method: (typeof LIQUIDATION_METHODS)[number];
  reason: (typeof REASON_CATEGORIES)[number];
  justification: string;
  createdBy: string;
  reviewedBy?: string;
  reviewNote?: string;
  evidenceComplete: number;
  conflictCleared: boolean;
  status:
    | 'Draft'
    | 'Awaiting Partner Review'
    | 'Returned Internally'
    | 'Submitted'
    | 'Under BoldFi Review'
    | 'Clarification Requested'
    | 'Approved'
    | 'Rejected'
    | 'Withdrawn'
    | 'Converted to Listing';
  submittedDate: string;
  slaDueDate: string;
  clarificationNote?: string;
  clarificationReply?: string;
  decisionNote?: string;
  listingRef?: string;
  audit: { time: string; actor: string; action: string }[];
}

const INITIAL_CANDIDATES: CandidateRecord[] = [
  {
    caseId: 'RC-2026-0134',
    drrId: 'DRR-88409',
    drrVersion: 'v4.2',
    mandateId: 'MND-GH-012',
    debtor: 'Accra Port Logistics Ltd',
    originator: 'HarbourLink Trade GH',
    jurisdiction: 'Ghana',
    caseStatus: 'Liquidation Referred',
    principalUsd: 590000,
    accruedUsd: 42000,
    verifiedPaidUsd: 22000,
    expensesUsd: 14500,
    claimUsd: 610000,
    ageingDays: 148,
    recoveryProb: 42,
    estOngoingCostUsd: 64000,
    estMonthsToRecover: 18,
    enforceability: 'Enforceable',
    legalStatus: '2 statutory demands served; no litigation filed',
    disputeStatus: 'No active dispute',
    collateralSummary: 'Assignment of harbour service receipts + parent guarantee',
    distressFlag: true,
    mandateReferralAllowed: true,
    analyst: 'K. Mensah',
    eligibilityStatus: 'Eligible — Ready for Review',
    flagged: true,
    transferRestrictions: 'None — written assignment clause verified in DRR.',
  },
  {
    caseId: 'RC-2026-0124',
    drrId: 'DRR-88210',
    drrVersion: 'v6.1',
    mandateId: 'MND-KE-041',
    debtor: 'Rift Valley Agro Ltd',
    originator: 'Acme Exports Ltd',
    jurisdiction: 'Kenya',
    caseStatus: 'Legal Enforcement',
    principalUsd: 420000,
    accruedUsd: 63400,
    verifiedPaidUsd: 45000,
    expensesUsd: 19200,
    claimUsd: 438400,
    ageingDays: 102,
    recoveryProb: 58,
    estOngoingCostUsd: 49500,
    estMonthsToRecover: 14,
    enforceability: 'Under Review',
    legalStatus: 'Counsel opinion pending on transfer addendum',
    disputeStatus: 'No active dispute',
    collateralSummary: 'Registered warehouse receipts (Shimanzi silos)',
    distressFlag: true,
    mandateReferralAllowed: true,
    analyst: 'S. Wanjiku',
    eligibilityStatus: 'Pending Transfer Consent',
    flagged: true,
    transferRestrictions: 'Debtor security addendum requires counsel confirmation.',
  },
  {
    caseId: 'RC-2026-0148',
    drrId: 'DRR-88601',
    drrVersion: 'v2.4',
    mandateId: 'MND-TZ-015',
    debtor: 'Mombasa Grain Exports',
    originator: 'Rift Freight TZ',
    jurisdiction: 'Tanzania',
    caseStatus: 'Active Recovery',
    principalUsd: 215000,
    accruedUsd: 8200,
    verifiedPaidUsd: 0,
    expensesUsd: 6400,
    claimUsd: 223200,
    ageingDays: 94,
    recoveryProb: 65,
    estOngoingCostUsd: 28000,
    estMonthsToRecover: 11,
    enforceability: 'Enforceable',
    legalStatus: 'Clean title — no proceedings',
    disputeStatus: 'No active dispute',
    collateralSummary: 'Unsecured — invoice & confirmed bill of lading',
    distressFlag: false,
    mandateReferralAllowed: true,
    analyst: 'A. Kamara',
    eligibilityStatus: 'Conditionally Eligible',
    flagged: true,
    transferRestrictions: 'Cross-border tax clearance certificate required before listing.',
  },
  {
    caseId: 'RC-2026-0129',
    drrId: 'DRR-88342',
    drrVersion: 'v3.0',
    mandateId: 'MND-NG-019',
    debtor: 'Savannah Freight Services',
    originator: 'Prime Logistics NG',
    jurisdiction: 'Nigeria',
    caseStatus: 'Payment Commitment',
    principalUsd: 285000,
    accruedUsd: 7900,
    verifiedPaidUsd: 95000,
    expensesUsd: 4200,
    claimUsd: 197900,
    ageingDays: 86,
    recoveryProb: 74,
    estOngoingCostUsd: 16200,
    estMonthsToRecover: 6,
    enforceability: 'Enforceable',
    legalStatus: 'No legal proceedings',
    disputeStatus: 'No active dispute',
    collateralSummary: 'Unsecured — active instalment commitment',
    distressFlag: false,
    mandateReferralAllowed: true,
    analyst: 'T. Balogun',
    eligibilityStatus: 'Deferred to Active Recovery',
    flagged: false,
    transferRestrictions: 'Instalment schedule active; hold referral unless missed.',
  },
  {
    caseId: 'RC-2026-0141',
    drrId: 'DRR-88512',
    drrVersion: 'v1.8',
    mandateId: 'MND-ZM-007',
    debtor: 'Copperbelt Processing Corp',
    originator: 'Zambezi Industrials',
    jurisdiction: 'Zambia',
    caseStatus: 'On Hold',
    principalUsd: 158000,
    accruedUsd: 0,
    verifiedPaidUsd: 0,
    expensesUsd: 9800,
    claimUsd: 158000,
    ageingDays: 121,
    recoveryProb: 31,
    estOngoingCostUsd: 38000,
    estMonthsToRecover: 22,
    enforceability: 'Disputed',
    legalStatus: 'Quality dispute pending technical inspection',
    disputeStatus: 'Active invoice dispute ($42,000)',
    collateralSummary: 'Unsecured trade claim',
    distressFlag: true,
    mandateReferralAllowed: false,
    analyst: 'M. Phiri',
    eligibilityStatus: 'Dispute Hold Active',
    flagged: false,
    transferRestrictions: 'Disputed invoice quality claim & mandate lacks referral authority.',
  },
];

const INITIAL_REQUESTS: LiquidationRequest[] = [
  {
    id: 'LIQ-101',
    caseId: 'RC-2026-0134',
    drrId: 'DRR-88409',
    mandateId: 'MND-GH-012',
    debtor: 'Accra Port Logistics Ltd',
    jurisdiction: 'Ghana',
    claimUsd: 610000,
    estRecoverableUsd: 414800,
    continuedRecoveryNetUsd: 348000,
    reserveLowUsd: 378000,
    reserveHighUsd: 427000,
    method: 'Competitive Sealed-Bid Auction',
    reason: 'Repeated payment default',
    justification: 'Two formal demands went unpaid over 148 DPD. Sealed-bid sale recovers ~$66.8K more net present value than 18-month litigation.',
    createdBy: 'K. Mensah',
    reviewedBy: 'S. Wanjiku',
    evidenceComplete: 100,
    conflictCleared: true,
    status: 'Converted to Listing',
    submittedDate: '2026-12-08',
    slaDueDate: '2026-12-15',
    decisionNote: 'Approved by BoldFi committee and published independently as OPP-401.',
    listingRef: 'OPP-401',
    audit: [
      { time: '2026-12-14 15:30', actor: 'BoldFi Committee', action: 'Converted approved referral into listing OPP-401' },
      { time: '2026-12-12 10:15', actor: 'BoldFi Committee', action: 'Approved liquidation eligibility' },
      { time: '2026-12-09 09:05', actor: 'S. Wanjiku', action: 'Partner approver signed off and submitted' },
      { time: '2026-12-08 16:40', actor: 'K. Mensah', action: 'Created referral with full DRR & evidence pack' },
    ],
  },
  {
    id: 'LIQ-102',
    caseId: 'RC-2026-0124',
    drrId: 'DRR-88210',
    mandateId: 'MND-KE-041',
    debtor: 'Rift Valley Agro Ltd',
    jurisdiction: 'Kenya',
    claimUsd: 438400,
    estRecoverableUsd: 315600,
    continuedRecoveryNetUsd: 268000,
    reserveLowUsd: 285000,
    reserveHighUsd: 332000,
    method: 'Buyback Buffer Referral',
    reason: 'Debtor insolvency or distress',
    justification: 'Debtor liquidity tightened sharply; buffer referral avoids protracted silo foreclosure costs.',
    createdBy: 'S. Wanjiku',
    reviewedBy: 'E. Owusu',
    evidenceComplete: 86,
    conflictCleared: true,
    status: 'Clarification Requested',
    submittedDate: '2026-12-16',
    slaDueDate: '2026-12-27',
    clarificationNote:
      'Please provide updated local counsel opinion confirming security perfection permits assignment to buffer SPV.',
    audit: [
      { time: '2026-12-22 11:20', actor: 'BoldFi Committee', action: 'Requested legal opinion clarification on transfer consent' },
      { time: '2026-12-17 14:10', actor: 'E. Owusu', action: 'Approved and transmitted to BoldFi' },
      { time: '2026-12-16 09:40', actor: 'S. Wanjiku', action: 'Created referral dossier' },
    ],
  },
  {
    id: 'LIQ-103',
    caseId: 'RC-2026-0148',
    drrId: 'DRR-88601',
    mandateId: 'MND-TZ-015',
    debtor: 'Mombasa Grain Exports',
    jurisdiction: 'Tanzania',
    claimUsd: 223200,
    estRecoverableUsd: 162900,
    continuedRecoveryNetUsd: 141000,
    reserveLowUsd: 148000,
    reserveHighUsd: 174000,
    method: 'Direct Negotiated Sale',
    reason: 'High ongoing recovery cost',
    justification: 'Cross-border servicing costs consume 12.5% of claim value; direct specialist assignment accelerates cash realisation.',
    createdBy: 'A. Kamara',
    evidenceComplete: 92,
    conflictCleared: true,
    status: 'Awaiting Partner Review',
    submittedDate: '2026-12-23',
    slaDueDate: '2026-12-29',
    audit: [
      { time: '2026-12-23 17:05', actor: 'A. Kamara', action: 'Submitted referral into internal maker-checker queue' },
    ],
  },
  {
    id: 'LIQ-104',
    caseId: 'RC-2026-0141',
    drrId: 'DRR-88512',
    mandateId: 'MND-ZM-007',
    debtor: 'Copperbelt Processing Corp',
    jurisdiction: 'Zambia',
    claimUsd: 158000,
    estRecoverableUsd: 79000,
    continuedRecoveryNetUsd: 62000,
    reserveLowUsd: 68000,
    reserveHighUsd: 88000,
    method: 'Portfolio Pool Inclusion',
    reason: 'Cross-border enforcement friction',
    justification: 'Draft held pending mandate referral amendment and dispute resolution.',
    createdBy: 'M. Phiri',
    evidenceComplete: 55,
    conflictCleared: false,
    status: 'Draft',
    submittedDate: '2026-12-25',
    slaDueDate: '2027-01-04',
    audit: [
      { time: '2026-12-25 13:20', actor: 'M. Phiri', action: 'Saved draft pending dispute clearance' },
    ],
  },
];

const INITIAL_EVIDENCE: EvidenceItem[] = [
  { id: 'EV-01', requestId: 'LIQ-102', item: 'Read-only DRR claim snapshot (v6.1)', category: 'Authoritative Snapshot', owner: 'System', fileName: 'DRR-88210-v6.1.pdf', status: 'Verified', updated: '2026-12-16' },
  { id: 'EV-02', requestId: 'LIQ-102', item: 'Executed mandate & referral scope confirmation', category: 'Mandate Authority', owner: 'Legal', fileName: 'MND-KE-041-Scope.pdf', status: 'Verified', updated: '2026-12-16' },
  { id: 'EV-03', requestId: 'LIQ-102', item: 'Chronological collection & contact summary', category: 'Recovery History', owner: 'Case Manager', fileName: 'RC-0124-ActivityLog.pdf', status: 'Verified', updated: '2026-12-15' },
  { id: 'EV-04', requestId: 'LIQ-102', item: 'Debtor distress & silo asset tracing brief', category: 'Investigation', owner: 'Investigation', fileName: 'Shimanzi-Trace-Report.pdf', status: 'Verified', updated: '2026-12-14' },
  { id: 'EV-05', requestId: 'LIQ-102', item: 'Local counsel transfer perfection opinion', category: 'Legal Opinion', owner: 'External Counsel', fileName: 'Awaiting upload', status: 'Missing', updated: '—' },
  { id: 'EV-06', requestId: 'LIQ-103', item: 'Cost-vs-liquidation net recovery model', category: 'Valuation', owner: 'Analyst', fileName: 'LIQ-103-NetComp.xlsx', status: 'Uploaded — Pending Review', updated: '2026-12-23' },
  { id: 'EV-07', requestId: 'LIQ-103', item: 'Conflict-of-interest & confidentiality declaration', category: 'Compliance', owner: 'Compliance', fileName: 'LIQ-103-COI-Signed.pdf', status: 'Verified', updated: '2026-12-23' },
];

const FUNNEL_COLORS = ['#0052ff', '#3b82f6', '#8b5cf6', '#f59e0b', '#10b981'];

export function LiquidationRequestsModule({
  activeRole,
  navigate,
}: {
  activeRole?: RoleId;
  navigate: (path: string) => void;
}) {
  const [tab, setTab] = useState<TabId>('overview');
  const [candidates, setCandidates] = useState<CandidateRecord[]>(INITIAL_CANDIDATES);
  const [requests, setRequests] = useState<LiquidationRequest[]>(INITIAL_REQUESTS);
  const [evidence, setEvidence] = useState<EvidenceItem[]>(INITIAL_EVIDENCE);

  // Filters
  const [search, setSearch] = useState('');
  const [jurisdictionFilter, setJurisdictionFilter] = useState('all');
  const [enforceabilityFilter, setEnforceabilityFilter] = useState('all');
  const [minClaim, setMinClaim] = useState('');
  const [distressOnly, setDistressOnly] = useState(false);

  // Drawers & Modals
  const [candidateSheet, setCandidateSheet] = useState<CandidateRecord | null>(null);
  const [requestSheet, setRequestSheet] = useState<LiquidationRequest | null>(null);
  const [createOpen, setCreateOpen] = useState(false);
  const [editingRequestId, setEditingRequestId] = useState<string | null>(null);
  const [replyTarget, setReplyTarget] = useState<LiquidationRequest | null>(null);
  const [replyText, setReplyText] = useState('');
  const [withdrawTarget, setWithdrawTarget] = useState<LiquidationRequest | null>(null);
  const [withdrawReason, setWithdrawReason] = useState('');
  const [returnTarget, setReturnTarget] = useState<LiquidationRequest | null>(null);
  const [returnNote, setReturnNote] = useState('');
  const [uploadOpen, setUploadOpen] = useState(false);
  const [uploadReqId, setUploadReqId] = useState('LIQ-102');
  const [uploadItemName, setUploadItemName] = useState('');
  const [uploadFileName, setUploadFileName] = useState('');

  // Create / Edit Request form state
  const [newCaseId, setNewCaseId] = useState('RC-2026-0134');
  const [newReason, setNewReason] = useState<(typeof REASON_CATEGORIES)[number]>('Repeated payment default');
  const [newMethod, setNewMethod] = useState<(typeof LIQUIDATION_METHODS)[number]>('Competitive Sealed-Bid Auction');
  const [newEstValue, setNewEstValue] = useState('395000');
  const [newContNet, setNewContNet] = useState('348000');
  const [newJustification, setNewJustification] = useState('');
  const [newConflictCleared, setNewConflictCleared] = useState(true);

  const canSubmit = canSubmitLiquidation(activeRole);
  const canApprove = canApproveLiquidation(activeRole);

  const filteredCandidates = useMemo(() => {
    const floor = Number(minClaim) || 0;
    return candidates.filter(c => {
      const matchJ = jurisdictionFilter === 'all' || c.jurisdiction === jurisdictionFilter;
      const matchE = enforceabilityFilter === 'all' || c.enforceability === enforceabilityFilter;
      const matchMin = c.claimUsd >= floor;
      const matchD = !distressOnly || c.distressFlag;
      const matchQ =
        !search ||
        c.debtor.toLowerCase().includes(search.toLowerCase()) ||
        c.caseId.toLowerCase().includes(search.toLowerCase()) ||
        c.drrId.toLowerCase().includes(search.toLowerCase());
      return matchJ && matchE && matchMin && matchD && matchQ;
    });
  }, [candidates, jurisdictionFilter, enforceabilityFilter, minClaim, distressOnly, search]);

  const selectedCreateCandidate = candidates.find(c => c.caseId === newCaseId) ?? candidates[0];

  const funnelData = useMemo(() => [
    { stage: 'Candidates', count: candidates.length },
    { stage: 'Draft / Review', count: requests.filter(r => r.status === 'Draft' || r.status === 'Awaiting Partner Review' || r.status === 'Returned Internally').length },
    { stage: 'Submitted', count: requests.filter(r => r.status === 'Submitted' || r.status === 'Under BoldFi Review').length },
    { stage: 'Clarification', count: requests.filter(r => r.status === 'Clarification Requested').length },
    { stage: 'Approved / Listed', count: requests.filter(r => r.status === 'Approved' || r.status === 'Converted to Listing').length },
  ], [candidates, requests]);

  const comparisonData = useMemo(() =>
    requests.map(r => ({
      id: r.id,
      continuedK: Math.round(r.continuedRecoveryNetUsd / 1000),
      liquidationK: Math.round(r.estRecoverableUsd / 1000),
    })),
  [requests]);

  const totalEstValue = requests.reduce((sum, r) => sum + r.estRecoverableUsd, 0);

  const appendAudit = (r: LiquidationRequest, action: string, actor = 'Current User') => ({
    ...r,
    audit: [{ time: '2026-12-26 Just now', actor, action }, ...r.audit],
  });

  const handleToggleFlag = (caseId: string) => {
    setCandidates(prev => prev.map(c => (c.caseId === caseId ? { ...c, flagged: !c.flagged } : c)));
  };

  const handleAssignAnalyst = (caseId: string, analyst: string) => {
    setCandidates(prev => prev.map(c => (c.caseId === caseId ? { ...c, analyst } : c)));
    setCandidateSheet(prev => (prev && prev.caseId === caseId ? { ...prev, analyst } : prev));
  };

  const handleUpdateEligibility = (caseId: string, eligibilityStatus: (typeof ELIGIBILITY_STATUSES)[number]) => {
    setCandidates(prev => prev.map(c => (c.caseId === caseId ? { ...c, eligibilityStatus } : c)));
    setCandidateSheet(prev => (prev && prev.caseId === caseId ? { ...prev, eligibilityStatus } : prev));
  };

  const handleSaveRequest = (mode: 'Draft' | 'Awaiting Partner Review') => {
    const cand = selectedCreateCandidate;
    if (!cand) return;
    if (mode === 'Awaiting Partner Review' && (!newConflictCleared || !cand.mandateReferralAllowed)) return;
    const est = Math.max(0, Number(newEstValue) || Math.round(cand.claimUsd * 0.65));
    const contNet = Math.max(0, Number(newContNet) || Math.round(est * 0.85));

    if (editingRequestId) {
      setRequests(prev =>
        prev.map(r =>
          r.id === editingRequestId
            ? appendAudit({
                ...r,
                reason: newReason,
                method: newMethod,
                estRecoverableUsd: est,
                continuedRecoveryNetUsd: contNet,
                reserveLowUsd: Math.round(est * 0.9),
                reserveHighUsd: Math.round(est * 1.08),
                justification: newJustification.trim() || r.justification,
                conflictCleared: newConflictCleared,
                status: mode,
              }, `Updated request and set status to ${mode}`)
            : r,
        ),
      );
    } else {
      const nextId = `LIQ-${101 + requests.length}`;
      const newReq: LiquidationRequest = {
        id: nextId,
        caseId: cand.caseId,
        drrId: cand.drrId,
        mandateId: cand.mandateId,
        debtor: cand.debtor,
        jurisdiction: cand.jurisdiction,
        claimUsd: cand.claimUsd,
        estRecoverableUsd: est,
        continuedRecoveryNetUsd: contNet,
        reserveLowUsd: Math.round(est * 0.9),
        reserveHighUsd: Math.round(est * 1.08),
        method: newMethod,
        reason: newReason,
        justification: newJustification.trim() || 'Structured referral created from candidate screening.',
        createdBy: 'Current User',
        evidenceComplete: newJustification.trim().length > 20 ? 90 : 75,
        conflictCleared: newConflictCleared,
        status: mode,
        submittedDate: '2026-12-26',
        slaDueDate: '2027-01-05',
        audit: [{ time: '2026-12-26 Just now', actor: 'Current User', action: `Created request as ${mode}` }],
      };
      setRequests(prev => [newReq, ...prev]);
    }
    setCreateOpen(false);
    setEditingRequestId(null);
    setNewJustification('');
    setTab(mode === 'Draft' ? 'decisions' : 'review');
  };

  const openEditRequest = (req: LiquidationRequest) => {
    setEditingRequestId(req.id);
    setNewCaseId(req.caseId);
    setNewReason(req.reason);
    setNewMethod(req.method);
    setNewEstValue(String(req.estRecoverableUsd));
    setNewContNet(String(req.continuedRecoveryNetUsd));
    setNewJustification(req.justification);
    setNewConflictCleared(req.conflictCleared);
    setCreateOpen(true);
  };

  const handleApproveInternal = (id: string) => {
    setRequests(prev =>
      prev.map(r =>
        r.id === id && r.createdBy !== 'Current User'
          ? appendAudit({ ...r, status: 'Submitted', reviewedBy: 'Partner Approver' }, 'Partner maker-checker approved and transmitted to BoldFi', 'Partner Approver')
          : r,
      ),
    );
  };

  const handleConfirmReturn = () => {
    if (!returnTarget || !returnNote.trim()) return;
    setRequests(prev =>
      prev.map(r =>
        r.id === returnTarget.id
          ? appendAudit({ ...r, status: 'Returned Internally', reviewNote: returnNote.trim(), reviewedBy: 'Partner Approver' }, `Returned internally: ${returnNote.trim()}`, 'Partner Approver')
          : r,
      ),
    );
    setReturnTarget(null);
    setReturnNote('');
  };

  const handleSendClarificationReply = () => {
    if (!replyTarget || !replyText.trim()) return;
    setRequests(prev =>
      prev.map(r =>
        r.id === replyTarget.id
          ? appendAudit({ ...r, clarificationReply: replyText.trim(), status: 'Under BoldFi Review' }, 'Responded to BoldFi clarification query')
          : r,
      ),
    );
    setReplyTarget(null);
    setReplyText('');
  };

  const handleConfirmWithdraw = () => {
    if (!withdrawTarget || !withdrawReason.trim()) return;
    setRequests(prev =>
      prev.map(r =>
        r.id === withdrawTarget.id
          ? appendAudit({ ...r, status: 'Withdrawn', decisionNote: `Withdrawn: ${withdrawReason.trim()}` }, `Withdrew referral: ${withdrawReason.trim()}`)
          : r,
      ),
    );
    setWithdrawTarget(null);
    setWithdrawReason('');
  };

  const handleBoldFiDecision = (id: string, outcome: 'Approved' | 'Rejected') => {
    setRequests(prev =>
      prev.map(r =>
        r.id === id
          ? appendAudit({
              ...r,
              status: outcome,
              decisionNote:
                outcome === 'Approved'
                  ? 'Eligibility approved by BoldFi. Note: does not auto-publish a marketplace listing.'
                  : 'Declined by BoldFi committee — additional recovery effort or dispute resolution required.',
            }, `BoldFi decision recorded: ${outcome}`, 'BoldFi Committee')
          : r,
      ),
    );
  };

  const handleUpdateValuation = (id: string, estUsd: number) => {
    setRequests(prev =>
      prev.map(r =>
        r.id === id
          ? appendAudit({
              ...r,
              estRecoverableUsd: estUsd,
              reserveLowUsd: Math.round(estUsd * 0.9),
              reserveHighUsd: Math.round(estUsd * 1.08),
            }, `Updated indicative valuation to ${formatUsd(estUsd)}`)
          : r,
      ),
    );
  };

  const handleUploadEvidence = () => {
    if (!uploadItemName.trim()) return;
    const next: EvidenceItem = {
      id: `EV-0${evidence.length + 1}`,
      requestId: uploadReqId,
      item: uploadItemName.trim(),
      category: 'Supporting Evidence',
      owner: 'Current User',
      fileName: uploadFileName.trim() || `${uploadReqId}-evidence.pdf`,
      status: 'Uploaded — Pending Review',
      updated: '2026-12-26',
    };
    setEvidence(prev => [next, ...prev]);
    setUploadOpen(false);
    setUploadItemName('');
    setUploadFileName('');
  };

  const handleVerifyEvidence = (evId: string) => {
    setEvidence(prev => prev.map(e => (e.id === evId ? { ...e, status: e.status === 'Verified' ? 'Uploaded — Pending Review' : 'Verified' } : e)));
  };

  const activeRequestSheet = requestSheet ? requests.find(r => r.id === requestSheet.id) ?? requestSheet : null;

  return (
    <div className={OVERVIEW_UI.shell}>
      <ModuleHero
        title="Recovery Liquidation Requests"
        description="Screen distressed cases, inspect full read-only DRR claim breakdowns, compare net liquidation vs continued recovery economics, attach evidence, complete maker-checker review, and track BoldFi referral decisions."
        actions={
          <>
            <Button size="sm" variant="outline" className="h-8 gap-1.5 bg-background/70 text-xs" onClick={() => navigate('/liquidation-marketplace')}>
              View Marketplace <ArrowUpRight className="size-3.5" />
            </Button>
            <Button
              size="sm"
              className="h-8 gap-1.5 text-xs shadow-sm"
              disabled={!canSubmit}
              onClick={() => { setEditingRequestId(null); setCreateOpen(true); }}
            >
              <FilePlus2 className="size-3.5" /> New Request
            </Button>
          </>
        }
        notice={
          <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
            <ShieldAlert className="size-4 shrink-0 text-warning" />
            <span>
              <strong className="text-foreground">Liquidation request ≠ marketplace listing:</strong>{' '}
              An approved partner referral confirms eligibility for consideration only. BoldFi independently controls reserve pricing and listing publication.
            </span>
          </div>
        }
      />

      <ModuleScopeStrip>
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex flex-wrap items-center gap-2">
            <Landmark className="size-4 text-primary" />
            <span className="font-semibold text-foreground">Liquidation Referral Desk</span>
            <Badge variant="outline" className="text-[10.5px]">DRR Snapshots Read-Only</Badge>
            <Badge variant="outline" className="text-[10.5px]">Maker-Checker Enforced</Badge>
            {requests.some(r => r.status === 'Clarification Requested') && (
              <StatusPill status="1 Clarification Due Soon" tone="warning" />
            )}
          </div>
          <span className="text-muted-foreground">
            {candidates.length} candidates · {requests.length} requests · {evidence.filter(e => e.status === 'Missing').length} missing evidence items
          </span>
        </div>
      </ModuleScopeStrip>

      <div className={OVERVIEW_UI.tabsShell}>
        <ModuleTabBar tabs={TABS} activeId={tab} onChange={setTab} layoutId="group-e-m19-tabs" />

        <div className={OVERVIEW_UI.tabBody}>
          {/* ── OVERVIEW ───────────────────────────────────────────────── */}
          {tab === 'overview' && (
            <>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                <KpiTile icon={Search} label="Candidates" value={candidates.length} note={`${candidates.filter(c => c.flagged).length} flagged`} tone="info" onClick={() => setTab('candidates')} />
                <KpiTile icon={FileText} label="Draft / Returned" value={requests.filter(r => r.status === 'Draft' || r.status === 'Returned Internally').length} note="Actionable drafts" tone="neutral" onClick={() => setTab('decisions')} />
                <KpiTile icon={ClipboardCheck} label="Internal Review" value={requests.filter(r => r.status === 'Awaiting Partner Review').length} note="Maker-checker queue" tone="warning" onClick={() => setTab('review')} />
                <KpiTile icon={Send} label="With BoldFi" value={requests.filter(r => r.status === 'Submitted' || r.status === 'Under BoldFi Review').length} note="Awaiting decision" tone="info" onClick={() => setTab('decisions')} />
                <KpiTile icon={MessageSquare} label="Clarifications" value={requests.filter(r => r.status === 'Clarification Requested').length} note="SLA due 27 Dec" tone="warning" onClick={() => setTab('decisions')} />
                <KpiTile icon={CheckCircle2} label="Approved / Listed" value={requests.filter(r => r.status === 'Approved' || r.status === 'Converted to Listing').length} note="1 converted to OPP-401" tone="success" />
                <KpiTile icon={Scale} label="Est. Recoverable" value={formatUsd(totalEstValue)} note="Indicative estimates" tone="info" onClick={() => setTab('valuation')} />
                <KpiTile icon={AlertTriangle} label="Evidence Gaps" value={evidence.filter(e => e.status === 'Missing').length} note="Pending counsel opinion" tone="danger" onClick={() => setTab('create')} />
              </div>

              <div className="grid gap-4 lg:grid-cols-2">
                <PanelCard icon={BarChart3} title="Liquidation Referral Funnel" description="Distribution from screened cases to approved referrals">
                  <div className="h-60">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={funnelData} margin={{ top: 8, right: 12, left: -16, bottom: 4 }}>
                        <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.25} />
                        <XAxis dataKey="stage" tick={{ fontSize: 11 }} />
                        <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                        <Tooltip />
                        <Bar dataKey="count" radius={[8, 8, 0, 0]}>
                          {funnelData.map((_, i) => (
                            <Cell key={i} fill={FUNNEL_COLORS[i % FUNNEL_COLORS.length]} />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </PanelCard>

                <PanelCard icon={Scale} title="Continued Recovery vs Liquidation Net ($K)" description="Side-by-side indicative value comparison per referral">
                  <div className="h-60">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={comparisonData} margin={{ top: 8, right: 16, left: -12, bottom: 4 }}>
                        <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.25} />
                        <XAxis dataKey="id" tick={{ fontSize: 11 }} />
                        <YAxis tick={{ fontSize: 11 }} />
                        <Tooltip formatter={val => `$${val ?? 0}K`} />
                        <Legend wrapperStyle={{ fontSize: 11 }} />
                        <Bar dataKey="continuedK" name="Continued Recovery Net" fill="#94a3b8" radius={[6, 6, 0, 0]} />
                        <Bar dataKey="liquidationK" name="Est. Liquidation Value" fill="#0052ff" radius={[6, 6, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </PanelCard>
              </div>
            </>
          )}

          {/* ── CANDIDATES & ELIGIBILITY ───────────────────────────────── */}
          {tab === 'candidates' && (
            <PanelCard
              icon={Search}
              title="Candidate Identification & Eligibility Screening"
              description="Filter by jurisdiction, enforceability, minimum claim size, or debtor distress — click Inspect for full DRR breakdown"
              action={
                <div className="flex flex-wrap items-center gap-2">
                  <Input placeholder="Search case, DRR, debtor..." value={search} onChange={e => setSearch(e.target.value)} className="h-8 w-44 text-xs" />
                  <Input type="number" placeholder="Min $ claim" value={minClaim} onChange={e => setMinClaim(e.target.value)} className="h-8 w-28 text-xs" />
                  <Select value={jurisdictionFilter} onValueChange={setJurisdictionFilter}>
                    <SelectTrigger className="h-8 w-32 text-xs"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Countries</SelectItem>
                      <SelectItem value="Ghana">Ghana</SelectItem>
                      <SelectItem value="Kenya">Kenya</SelectItem>
                      <SelectItem value="Tanzania">Tanzania</SelectItem>
                      <SelectItem value="Nigeria">Nigeria</SelectItem>
                      <SelectItem value="Zambia">Zambia</SelectItem>
                    </SelectContent>
                  </Select>
                  <Select value={enforceabilityFilter} onValueChange={setEnforceabilityFilter}>
                    <SelectTrigger className="h-8 w-32 text-xs"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Legal</SelectItem>
                      <SelectItem value="Enforceable">Enforceable</SelectItem>
                      <SelectItem value="Under Review">Under Review</SelectItem>
                      <SelectItem value="Disputed">Disputed</SelectItem>
                    </SelectContent>
                  </Select>
                  <label className="flex items-center gap-1.5 text-xs text-muted-foreground">
                    <Checkbox checked={distressOnly} onCheckedChange={v => setDistressOnly(Boolean(v))} />
                    Distress
                  </label>
                </div>
              }
            >
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Case / DRR</TableHead>
                      <TableHead>Debtor & Mandate</TableHead>
                      <TableHead>Claim Snapshot</TableHead>
                      <TableHead>Ageing / Prob.</TableHead>
                      <TableHead>Analyst</TableHead>
                      <TableHead>Eligibility</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredCandidates.map(c => (
                      <TableRow key={c.caseId}>
                        <TableCell className="text-xs">
                          <div className="font-mono font-semibold text-primary">{c.caseId}</div>
                          <div className="text-[11px] text-muted-foreground">{c.drrId} · {c.drrVersion}</div>
                        </TableCell>
                        <TableCell className="text-xs">
                          <div className="flex items-center gap-1.5 font-medium">
                            {c.debtor}
                            {c.distressFlag && <Badge variant="destructive" className="px-1.5 py-0 text-[9.5px]">Distress</Badge>}
                          </div>
                          <div className="text-[11px] text-muted-foreground">{c.jurisdiction} · {c.mandateId}</div>
                        </TableCell>
                        <TableCell className="text-xs font-semibold tabular-nums">
                          {formatUsd(c.claimUsd)}
                          <div className="text-[10px] font-normal text-muted-foreground">Read-only DRR</div>
                        </TableCell>
                        <TableCell className="text-xs tabular-nums">
                          <div>{c.ageingDays}d · {c.estMonthsToRecover}m est.</div>
                          <div className="text-[11px] text-muted-foreground">{c.recoveryProb}% prob.</div>
                        </TableCell>
                        <TableCell>
                          <Select value={c.analyst} onValueChange={v => handleAssignAnalyst(c.caseId, v)}>
                            <SelectTrigger className="h-7 w-28 text-[11px]"><SelectValue /></SelectTrigger>
                            <SelectContent>
                              {ANALYSTS.map(a => <SelectItem key={a} value={a} className="text-xs">{a}</SelectItem>)}
                            </SelectContent>
                          </Select>
                        </TableCell>
                        <TableCell><StatusPill status={c.eligibilityStatus} /></TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end gap-1">
                            <Button size="xs" variant="outline" onClick={() => setCandidateSheet(c)}>Inspect</Button>
                            <Button size="xs" variant={c.flagged ? 'default' : 'outline'} onClick={() => handleToggleFlag(c.caseId)}>
                              {c.flagged ? 'Flagged' : 'Flag'}
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </PanelCard>
          )}

          {/* ── JUSTIFICATION & VALUATION ──────────────────────────────── */}
          {tab === 'valuation' && (
            <div className="grid gap-4 lg:grid-cols-2">
              <PanelCard icon={Scale} title="Interactive Valuation & Reserve Comparison" description="Adjust indicative recoverable value — never supersedes BoldFi reserve pricing">
                <div className="space-y-3">
                  {requests.map(req => {
                    const ratio = Math.round((req.estRecoverableUsd / req.claimUsd) * 100);
                    const delta = req.estRecoverableUsd - req.continuedRecoveryNetUsd;
                    return (
                      <div key={req.id} className="rounded-xl border border-border/60 bg-background/60 p-3.5 text-xs space-y-2.5">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div>
                            <p className="font-semibold text-foreground">{req.id} · {req.debtor}</p>
                            <p className="text-[11px] text-muted-foreground">{req.reason} · {req.method}</p>
                          </div>
                          <StatusPill status={req.status} />
                        </div>
                        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 rounded-lg border border-border/50 bg-muted/30 p-2.5">
                          <div>
                            <p className="text-[10px] text-muted-foreground">Claim</p>
                            <p className="font-semibold tabular-nums">{formatUsd(req.claimUsd)}</p>
                          </div>
                          <div>
                            <p className="text-[10px] text-muted-foreground">Est. Value ({ratio}%)</p>
                            <Input
                              type="number"
                              value={req.estRecoverableUsd}
                              onChange={e => handleUpdateValuation(req.id, Math.max(0, Number(e.target.value) || 0))}
                              className="mt-0.5 h-7 w-full text-xs font-semibold tabular-nums"
                            />
                          </div>
                          <div>
                            <p className="text-[10px] text-muted-foreground">Reserve Band</p>
                            <p className="font-semibold tabular-nums">{formatUsd(req.reserveLowUsd)}–{formatUsd(req.reserveHighUsd)}</p>
                          </div>
                          <div>
                            <p className="text-[10px] text-muted-foreground">vs Continued</p>
                            <p className={`font-semibold tabular-nums ${delta >= 0 ? 'text-success' : 'text-destructive'}`}>
                              {delta >= 0 ? '+' : ''}{formatUsd(delta)}
                            </p>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </PanelCard>

              <PanelCard icon={FileText} title="Taxonomy: 11 Reasons & 8 Methods" description="Standardised classifications applied to all liquidation recommendations">
                <div className="space-y-4 text-xs">
                  <div>
                    <p className="mb-2 text-[11px] font-semibold tracking-wide text-muted-foreground uppercase">Justification Categories</p>
                    <div className="flex flex-wrap gap-1.5">
                      {REASON_CATEGORIES.map(reason => (
                        <Badge key={reason} variant="secondary" className="text-[11px] font-normal">{reason}</Badge>
                      ))}
                    </div>
                  </div>
                  <div>
                    <p className="mb-2 text-[11px] font-semibold tracking-wide text-muted-foreground uppercase">Liquidation Method Options</p>
                    <div className="grid gap-1.5 sm:grid-cols-2">
                      {LIQUIDATION_METHODS.map(method => (
                        <div key={method} className="flex items-center gap-2 rounded-lg border border-border/50 bg-background/50 px-2.5 py-2">
                          <CheckCircle2 className="size-3.5 shrink-0 text-primary" />
                          <span>{method}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </PanelCard>
            </div>
          )}

          {/* ── CREATE & EVIDENCE ──────────────────────────────────────── */}
          {tab === 'create' && (
            <div className="grid gap-4 lg:grid-cols-5">
              <PanelCard
                icon={Upload}
                title="Request Evidence Dossier"
                description="Attach supporting documents, link to specific referrals, and verify completeness"
                className="lg:col-span-3"
                action={
                  <Button size="xs" className="gap-1" onClick={() => setUploadOpen(true)}>
                    <Upload className="size-3" /> Attach Evidence
                  </Button>
                }
              >
                <div className="space-y-2">
                  {evidence.map(row => (
                    <div key={row.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border/60 bg-background/55 px-3 py-2.5 text-xs">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="font-mono font-semibold text-primary">{row.requestId}</span>
                          <span className="font-medium text-foreground">{row.item}</span>
                        </div>
                        <p className="text-[10.5px] text-muted-foreground">
                          {row.category} · {row.fileName} · Owner: {row.owner} · {row.updated}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <StatusPill status={row.status} />
                        {row.status !== 'Missing' && (
                          <Button size="xs" variant="outline" onClick={() => handleVerifyEvidence(row.id)}>
                            {row.status === 'Verified' ? 'Unverify' : 'Verify'}
                          </Button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </PanelCard>

              <PanelCard icon={ShieldCheck} title="Submission Gate Controls" description="Enforced before a referral enters internal approval" className="lg:col-span-2">
                <div className="space-y-3 text-xs">
                  <div className="rounded-xl border border-border/60 bg-background/55 p-3">
                    <p className="font-semibold">Active Mandate & Referral Scope</p>
                    <p className="mt-0.5 text-[11px] text-muted-foreground">Blocks submission if the mandate does not authorise liquidation referrals (e.g., MND-ZM-007).</p>
                  </div>
                  <div className="rounded-xl border border-border/60 bg-background/55 p-3">
                    <p className="font-semibold">Authoritative DRR Integrity</p>
                    <p className="mt-0.5 text-[11px] text-muted-foreground">Claim amounts pull strictly from the locked read-only DRR version snapshot.</p>
                  </div>
                  <div className="rounded-xl border border-border/60 bg-background/55 p-3">
                    <p className="font-semibold">Conflict-of-Interest Check</p>
                    <p className="mt-0.5 text-[11px] text-muted-foreground">Mandatory attestation required before submitting to maker-checker review.</p>
                  </div>
                  <Button className="w-full gap-1.5 text-xs" disabled={!canSubmit} onClick={() => { setEditingRequestId(null); setCreateOpen(true); }}>
                    <FilePlus2 className="size-3.5" /> Open Request Builder
                  </Button>
                </div>
              </PanelCard>
            </div>
          )}

          {/* ── INTERNAL REVIEW ────────────────────────────────────────── */}
          {tab === 'review' && (
            <PanelCard icon={ClipboardCheck} title="Partner Maker-Checker Review Queue" description="Creators cannot self-approve — independent partner sign-off required prior to BoldFi submission">
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Request ID</TableHead>
                      <TableHead>Case & Debtor</TableHead>
                      <TableHead>Method & Reason</TableHead>
                      <TableHead>Evidence</TableHead>
                      <TableHead>Creator</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="text-right">Action</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {requests.map(r => {
                      const isSelfCreated = r.createdBy === 'Current User';
                      return (
                        <TableRow key={r.id}>
                          <TableCell className="font-mono text-xs font-semibold text-primary">{r.id}</TableCell>
                          <TableCell className="text-xs">
                            <div className="font-medium">{r.debtor}</div>
                            <div className="text-[11px] text-muted-foreground">{r.caseId} · {formatUsd(r.estRecoverableUsd)}</div>
                          </TableCell>
                          <TableCell className="text-xs">
                            <div>{r.method}</div>
                            <div className="text-[11px] text-muted-foreground">{r.reason}</div>
                          </TableCell>
                          <TableCell className="w-28">
                            <div className="flex items-center gap-2 text-[11px]">
                              <Progress value={r.evidenceComplete} className="h-1.5 flex-1" />
                              <span className="tabular-nums">{r.evidenceComplete}%</span>
                            </div>
                          </TableCell>
                          <TableCell className="text-xs">{r.createdBy}</TableCell>
                          <TableCell><StatusPill status={r.status} /></TableCell>
                          <TableCell className="text-right">
                            {r.status === 'Awaiting Partner Review' ? (
                              <div className="flex justify-end gap-1.5">
                                <Button size="xs" variant="outline" disabled={!canApprove || isSelfCreated} onClick={() => { setReturnTarget(r); setReturnNote(''); }}>
                                  Return
                                </Button>
                                <Button size="xs" disabled={!canApprove || isSelfCreated} title={isSelfCreated ? 'Creator cannot self-approve' : undefined} onClick={() => handleApproveInternal(r.id)}>
                                  {isSelfCreated ? 'Self-Lock' : 'Approve'}
                                </Button>
                              </div>
                            ) : (
                              <Button size="xs" variant="ghost" onClick={() => setRequestSheet(r)}>
                                <Eye className="size-3.5" />
                              </Button>
                            )}
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </div>
            </PanelCard>
          )}

          {/* ── BOLDFI & DECISIONS ─────────────────────────────────────── */}
          {tab === 'decisions' && (
            <div className="grid gap-4">
              {requests.map(r => (
                <Card key={r.id} className="glass-card rounded-2xl border border-border/70 p-4">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-xs font-semibold text-primary">{r.id}</span>
                        <span className="text-sm font-semibold">{r.debtor}</span>
                        <StatusPill status={r.status} />
                        <Badge variant="outline" className="gap-1 text-[10.5px]">
                          <Clock className="size-3" /> SLA {r.slaDueDate}
                        </Badge>
                        {r.listingRef && <Badge variant="secondary" className="text-[10.5px]">Listing {r.listingRef}</Badge>}
                      </div>
                      <p className="text-xs text-muted-foreground">
                        {r.caseId} · {r.drrId} · {r.jurisdiction} · Submitted {r.submittedDate} · Est. {formatUsd(r.estRecoverableUsd)} (Claim {formatUsd(r.claimUsd)})
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <Button size="xs" variant="outline" className="gap-1" onClick={() => setRequestSheet(r)}>
                        <History className="size-3" /> Details
                      </Button>
                      {(r.status === 'Draft' || r.status === 'Returned Internally' || r.status === 'Rejected') && (
                        <Button size="xs" variant="outline" className="gap-1" onClick={() => openEditRequest(r)}>
                          <RotateCcw className="size-3" /> Edit / Resubmit
                        </Button>
                      )}
                      {r.status === 'Clarification Requested' && (
                        <Button size="xs" className="gap-1" onClick={() => { setReplyTarget(r); setReplyText(''); }}>
                          <MessageSquare className="size-3" /> Respond
                        </Button>
                      )}
                      {(r.status === 'Submitted' || r.status === 'Under BoldFi Review') && (
                        <>
                          <Button size="xs" variant="outline" onClick={() => handleBoldFiDecision(r.id, 'Approved')}>Record Approved</Button>
                          <Button size="xs" variant="outline" onClick={() => handleBoldFiDecision(r.id, 'Rejected')}>Record Declined</Button>
                        </>
                      )}
                      {r.status !== 'Converted to Listing' && r.status !== 'Withdrawn' && (
                        <Button size="xs" variant="ghost" className="text-destructive" onClick={() => { setWithdrawTarget(r); setWithdrawReason(''); }}>
                          <XCircle className="size-3.5" />
                        </Button>
                      )}
                      {r.listingRef && (
                        <Button size="xs" className="gap-1" onClick={() => navigate('/liquidation-marketplace')}>
                          Open Opportunity <ArrowUpRight className="size-3" />
                        </Button>
                      )}
                    </div>
                  </div>
                  {r.reviewNote && (
                    <div className="mt-2.5 rounded-lg border border-destructive/25 bg-destructive/5 px-3 py-2 text-xs text-destructive">
                      <strong>Internal Return Note:</strong> {r.reviewNote}
                    </div>
                  )}
                  {r.clarificationNote && (
                    <div className="mt-2.5 rounded-xl border border-warning/30 bg-warning/5 p-3 text-xs">
                      <p className="font-semibold text-warning">BoldFi Clarification Query</p>
                      <p className="mt-0.5 text-muted-foreground">{r.clarificationNote}</p>
                      {r.clarificationReply && (
                        <p className="mt-2 border-t border-warning/20 pt-2 text-foreground">
                          <span className="font-semibold">Partner Response:</span> {r.clarificationReply}
                        </p>
                      )}
                    </div>
                  )}
                  {r.decisionNote && (
                    <div className="mt-2.5 rounded-lg border border-border/60 bg-background/55 px-3 py-2 text-xs text-muted-foreground">
                      <strong className="text-foreground">Decision / Status Note:</strong> {r.decisionNote}
                    </div>
                  )}
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Candidate Detail & Eligibility Sheet */}
      <Sheet open={Boolean(candidateSheet)} onOpenChange={open => !open && setCandidateSheet(null)}>
        <SheetContent className="sm:max-w-lg overflow-y-auto">
          {candidateSheet && (
            <>
              <SheetHeader>
                <SheetTitle>{candidateSheet.caseId} — {candidateSheet.debtor}</SheetTitle>
                <SheetDescription>Read-only DRR claim snapshot ({candidateSheet.drrId} · {candidateSheet.drrVersion}) & eligibility assessment</SheetDescription>
              </SheetHeader>
              <div className="mt-5 space-y-4 text-xs">
                <div className="grid grid-cols-2 gap-2.5 rounded-xl border border-border/60 bg-muted/25 p-3">
                  <div><p className="text-[10px] text-muted-foreground">Principal</p><p className="font-semibold tabular-nums">{formatUsd(candidateSheet.principalUsd)}</p></div>
                  <div><p className="text-[10px] text-muted-foreground">Accrued Interest / Fees</p><p className="font-semibold tabular-nums">{formatUsd(candidateSheet.accruedUsd)}</p></div>
                  <div><p className="text-[10px] text-muted-foreground">Verified Paid</p><p className="font-semibold text-success tabular-nums">{formatUsd(candidateSheet.verifiedPaidUsd)}</p></div>
                  <div><p className="text-[10px] text-muted-foreground">Recovery Expenses</p><p className="font-semibold tabular-nums">{formatUsd(candidateSheet.expensesUsd)}</p></div>
                </div>
                <div className="space-y-1.5 rounded-xl border border-border/60 p-3">
                  <p><strong className="text-foreground">Originator:</strong> {candidateSheet.originator}</p>
                  <p><strong className="text-foreground">Mandate Scope:</strong> {candidateSheet.mandateId} — {candidateSheet.mandateReferralAllowed ? 'Liquidation referral authorised' : 'Referral authority missing'}</p>
                  <p><strong className="text-foreground">Legal Status:</strong> {candidateSheet.legalStatus}</p>
                  <p><strong className="text-foreground">Dispute Status:</strong> {candidateSheet.disputeStatus}</p>
                  <p><strong className="text-foreground">Collateral:</strong> {candidateSheet.collateralSummary}</p>
                  <p><strong className="text-foreground">Transfer Restrictions:</strong> {candidateSheet.transferRestrictions}</p>
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs">Update Eligibility Classification</Label>
                  <Select value={candidateSheet.eligibilityStatus} onValueChange={v => handleUpdateEligibility(candidateSheet.caseId, v as (typeof ELIGIBILITY_STATUSES)[number])}>
                    <SelectTrigger className="h-9 text-xs"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {ELIGIBILITY_STATUSES.map(st => <SelectItem key={st} value={st} className="text-xs">{st}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <Button className="w-full" disabled={!canSubmit} onClick={() => { setNewCaseId(candidateSheet.caseId); setCandidateSheet(null); setEditingRequestId(null); setCreateOpen(true); }}>
                  Create Liquidation Request for {candidateSheet.caseId}
                </Button>
              </div>
            </>
          )}
        </SheetContent>
      </Sheet>

      {/* Request Detail & Audit Sheet */}
      <Sheet open={Boolean(activeRequestSheet)} onOpenChange={open => !open && setRequestSheet(null)}>
        <SheetContent className="sm:max-w-lg overflow-y-auto">
          {activeRequestSheet && (
            <>
              <SheetHeader>
                <SheetTitle>{activeRequestSheet.id} — {activeRequestSheet.debtor}</SheetTitle>
                <SheetDescription>{activeRequestSheet.caseId} · {activeRequestSheet.drrId} · {activeRequestSheet.jurisdiction}</SheetDescription>
              </SheetHeader>
              <div className="mt-5 space-y-5 text-xs">
                <LifecycleStepper sequence={REQUEST_LIFECYCLE} current={activeRequestSheet.status} />
                <div className="rounded-xl border border-border/60 bg-muted/25 p-3 space-y-1">
                  <p><strong>Reason:</strong> {activeRequestSheet.reason}</p>
                  <p><strong>Method:</strong> {activeRequestSheet.method}</p>
                  <p><strong>Rationale:</strong> {activeRequestSheet.justification}</p>
                </div>
                <div>
                  <p className="mb-2 text-[11px] font-semibold tracking-wide text-muted-foreground uppercase">Request Audit History</p>
                  <ul className="space-y-2">
                    {activeRequestSheet.audit.map((ev, i) => (
                      <li key={i} className="rounded-lg border border-border/50 bg-background/60 p-2.5">
                        <p className="font-medium">{ev.action}</p>
                        <p className="text-[10.5px] text-muted-foreground">{ev.actor} · {ev.time}</p>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </>
          )}
        </SheetContent>
      </Sheet>

      {/* Create / Edit Request Dialog */}
      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>{editingRequestId ? `Edit Request ${editingRequestId}` : 'Create Liquidation Request'}</DialogTitle>
            <DialogDescription>Validates mandate referral scope, conflict declaration, and read-only DRR snapshot.</DialogDescription>
          </DialogHeader>
          <div className="space-y-3 text-xs">
            <div className="space-y-1">
              <Label className="text-xs">Recovery Case & DRR Snapshot</Label>
              <Select value={newCaseId} onValueChange={setNewCaseId} disabled={Boolean(editingRequestId)}>
                <SelectTrigger className="h-9 text-xs"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {candidates.map(c => (
                    <SelectItem key={c.caseId} value={c.caseId} className="text-xs">
                      {c.caseId} · {c.debtor} ({formatUsd(c.claimUsd)})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {!selectedCreateCandidate.mandateReferralAllowed && (
                <p className="rounded-lg border border-destructive/30 bg-destructive/5 px-2.5 py-1.5 text-[11px] text-destructive">
                  Mandate {selectedCreateCandidate.mandateId} does not grant liquidation referral authority. You may save as Draft only.
                </p>
              )}
              {selectedCreateCandidate.disputeStatus !== 'No active dispute' && (
                <p className="rounded-lg border border-warning/30 bg-warning/5 px-2.5 py-1.5 text-[11px] text-warning">
                  Warning: {selectedCreateCandidate.disputeStatus}.
                </p>
              )}
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1">
                <Label className="text-xs">Justification Category</Label>
                <Select value={newReason} onValueChange={v => setNewReason(v as (typeof REASON_CATEGORIES)[number])}>
                  <SelectTrigger className="h-9 text-xs"><SelectValue /></SelectTrigger>
                  <SelectContent>{REASON_CATEGORIES.map(reason => <SelectItem key={reason} value={reason} className="text-xs">{reason}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div className="space-y-1">
                <Label className="text-xs">Recommended Method</Label>
                <Select value={newMethod} onValueChange={v => setNewMethod(v as (typeof LIQUIDATION_METHODS)[number])}>
                  <SelectTrigger className="h-9 text-xs"><SelectValue /></SelectTrigger>
                  <SelectContent>{LIQUIDATION_METHODS.map(m => <SelectItem key={m} value={m} className="text-xs">{m}</SelectItem>)}</SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1">
                <Label className="text-xs">Est. Liquidation Value (USD)</Label>
                <Input type="number" value={newEstValue} onChange={e => setNewEstValue(e.target.value)} className="h-9 text-xs" />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">Continued Recovery Net (USD)</Label>
                <Input type="number" value={newContNet} onChange={e => setNewContNet(e.target.value)} className="h-9 text-xs" />
              </div>
            </div>
            <div className="space-y-1">
              <Label className="text-xs">Referral Rationale</Label>
              <Textarea rows={3} value={newJustification} onChange={e => setNewJustification(e.target.value)} placeholder="Compare net recovery value, costs, legal risks, and expected timeline..." className="text-xs" />
            </div>
            <label className="flex items-start gap-2 rounded-lg border border-border/60 bg-muted/30 p-2.5">
              <Checkbox checked={newConflictCleared} onCheckedChange={v => setNewConflictCleared(Boolean(v))} className="mt-0.5" />
              <span className="text-[11px] text-muted-foreground">No undisclosed conflict of interest exists; approved referrals do not auto-publish marketplace listings.</span>
            </label>
          </div>
          <DialogFooter className="gap-2">
            <Button variant="outline" size="sm" onClick={() => handleSaveRequest('Draft')}>Save as Draft</Button>
            <Button size="sm" disabled={!newConflictCleared || !selectedCreateCandidate.mandateReferralAllowed} onClick={() => handleSaveRequest('Awaiting Partner Review')}>Submit to Review</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Upload Evidence Dialog */}
      <Dialog open={uploadOpen} onOpenChange={setUploadOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Attach Supporting Evidence</DialogTitle>
            <DialogDescription>Link a document to an active liquidation referral pack.</DialogDescription>
          </DialogHeader>
          <div className="space-y-3 text-xs">
            <div className="space-y-1">
              <Label className="text-xs">Linked Request</Label>
              <Select value={uploadReqId} onValueChange={setUploadReqId}>
                <SelectTrigger className="h-9 text-xs"><SelectValue /></SelectTrigger>
                <SelectContent>{requests.map(r => <SelectItem key={r.id} value={r.id} className="text-xs">{r.id} · {r.debtor}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div className="space-y-1">
              <Label className="text-xs">Evidence Description</Label>
              <Input value={uploadItemName} onChange={e => setUploadItemName(e.target.value)} placeholder="e.g., Updated counsel transfer consent opinion" className="h-9 text-xs" />
            </div>
            <div className="space-y-1">
              <Label className="text-xs">File Reference</Label>
              <Input value={uploadFileName} onChange={e => setUploadFileName(e.target.value)} placeholder="e.g., Counsel-Consent-2026.pdf" className="h-9 text-xs" />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" size="sm" onClick={() => setUploadOpen(false)}>Cancel</Button>
            <Button size="sm" disabled={!uploadItemName.trim()} onClick={handleUploadEvidence}>Attach Document</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Clarification Reply Dialog */}
      <Dialog open={Boolean(replyTarget)} onOpenChange={open => !open && setReplyTarget(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Respond to BoldFi Clarification ({replyTarget?.id})</DialogTitle>
            <DialogDescription>{replyTarget?.clarificationNote}</DialogDescription>
          </DialogHeader>
          <Textarea rows={4} value={replyText} onChange={e => setReplyText(e.target.value)} placeholder="Provide counsel opinion ref, document link, or explanation..." className="text-xs" />
          <DialogFooter>
            <Button variant="outline" size="sm" onClick={() => setReplyTarget(null)}>Cancel</Button>
            <Button size="sm" disabled={!replyText.trim()} onClick={handleSendClarificationReply}>Send Response</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Internal Return Dialog */}
      <Dialog open={Boolean(returnTarget)} onOpenChange={open => !open && setReturnTarget(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Return Referral Internally ({returnTarget?.id})</DialogTitle>
            <DialogDescription>Specify what must be corrected before resubmission to BoldFi.</DialogDescription>
          </DialogHeader>
          <Textarea rows={3} value={returnNote} onChange={e => setReturnNote(e.target.value)} placeholder="Reason for return..." className="text-xs" />
          <DialogFooter>
            <Button variant="outline" size="sm" onClick={() => setReturnTarget(null)}>Cancel</Button>
            <Button size="sm" disabled={!returnNote.trim()} onClick={handleConfirmReturn}>Return to Creator</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Withdraw Dialog */}
      <Dialog open={Boolean(withdrawTarget)} onOpenChange={open => !open && setWithdrawTarget(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Withdraw Liquidation Request ({withdrawTarget?.id})</DialogTitle>
            <DialogDescription>Record reason for withdrawing this referral from consideration.</DialogDescription>
          </DialogHeader>
          <Textarea rows={3} value={withdrawReason} onChange={e => setWithdrawReason(e.target.value)} placeholder="e.g., Debtor remitted overdue instalment or settlement agreed..." className="text-xs" />
          <DialogFooter>
            <Button variant="outline" size="sm" onClick={() => setWithdrawTarget(null)}>Cancel</Button>
            <Button size="sm" variant="destructive" disabled={!withdrawReason.trim()} onClick={handleConfirmWithdraw}>Confirm Withdrawal</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
