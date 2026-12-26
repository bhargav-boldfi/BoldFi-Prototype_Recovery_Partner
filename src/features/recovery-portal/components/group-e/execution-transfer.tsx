import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  BarChart3,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  ExternalLink,
  FileCheck2,
  FileText,
  History,
  Lock,
  PauseCircle,
  PlayCircle,
  Scale,
  ShieldAlert,
  ShieldCheck,
  Upload,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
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
import {
  EXECUTION_TRANSACTIONS,
  canCoordinateExecution,
  type ExecutionTransactionRef,
} from './group-e-data';

type TabId =
  | 'overview'
  | 'instructions'
  | 'readiness'
  | 'docs'
  | 'transfer'
  | 'exceptions';

const TABS = [
  { id: 'overview', label: 'Overview', icon: BarChart3 },
  { id: 'instructions', label: 'Instructions & Accept', icon: ClipboardCheck },
  { id: 'readiness', label: 'Readiness & CPs', icon: ShieldCheck },
  { id: 'docs', label: 'Docs, Legal & Settle', icon: FileText },
  { id: 'transfer', label: 'Transfer & DRR State', icon: Scale },
  { id: 'exceptions', label: 'Exceptions & Close', icon: AlertTriangle },
] as const;

const READINESS_OUTCOMES = [
  'Ready for Execution',
  'Ready — Minor CP Outstanding',
  'Pending Legal Opinion',
  'Pending Settlement Instruction',
  'Pending Signatory Verification',
  'Pending Tax Clearance',
  'Blocked — Missing Assignment Deed',
  'Blocked — Active Dispute / Hold',
  'Escalated to BoldFi Committee',
] as const;

const EXCEPTION_CATEGORIES = [
  'Settlement Payment Delay',
  'Unverified Payment Proof',
  'Signatory Authority Mismatch',
  'Assignment Deed Defect',
  'Third-Party Lien Discovered',
  'Debtor Injunction / Stay',
  'Tax Clearance Rejection',
  'DRR Version Conflict',
  'TSAS Sync Timeout',
  'Currency / FX Variance',
  'Counterparty Withdrawal',
  'Missing Evidence Pack',
  'Compliance Screening Hit',
  'Debtor Notice Bounce',
  'Custody / Escrow Hold',
  'Operational Cutoff Breach',
] as const;

const STAGE_SEQUENCE = [
  'Award Accepted',
  'Agreement Executed',
  'Settlement Verified',
  'Legal Transfer Effective',
  'DRR & TSAS Updated',
  'Transaction Closed',
];

interface CpItem {
  id: string;
  category: string;
  owner: string;
  due: string;
  status: 'Verified' | 'Open' | 'Pending Verification' | 'Waiver Requested';
  waiverAllowed: boolean;
  note?: string;
}

interface TransferDoc {
  ref: string;
  name: string;
  version: string;
  hash: string;
  signedDate: string;
  signatories: string;
  status: string;
}

interface ExceptionItem {
  id: string;
  category: string;
  severity: 'Medium' | 'High' | 'Critical';
  owner: string;
  status: 'Open' | 'Escalated' | 'Resolved';
  note: string;
  resolution?: string;
}

interface TxWorkflowState {
  executionStatus: ExecutionTransactionRef['executionStatus'];
  readinessOutcome: (typeof READINESS_OUTCOMES)[number];
  awardAccepted: boolean;
  cps: CpItem[];
  docs: TransferDoc[];
  settlementRef: string;
  settlementStatus: ExecutionTransactionRef['settlementStatus'];
  legalEffective: boolean;
  drrUpdateStatus: ExecutionTransactionRef['drrUpdateStatus'];
  digitalStateStatus: ExecutionTransactionRef['digitalStateStatus'];
  tsasTxHash: string;
  noticeStatus: 'Draft Ready' | 'Dispatched' | 'Acknowledged';
  noticeRecipient: string;
  handoverConfirmed: boolean;
  suspended: boolean;
  suspensionReason?: string;
  exceptions: ExceptionItem[];
  auditTrail: { time: string; actor: string; event: string }[];
}

const makeCps = (allVerified: boolean, partial = false): CpItem[] => [
  { id: 'CP-01', category: 'Award Acceptance Signed', owner: 'Partner Lead', due: '2026-12-21', status: 'Verified', waiverAllowed: false },
  { id: 'CP-02', category: 'KYC / Sanctions Refresh', owner: 'Compliance', due: '2026-12-26', status: 'Verified', waiverAllowed: false },
  { id: 'CP-03', category: 'Transfer Deed Executed', owner: 'Legal Officer', due: '2026-12-29', status: allVerified || !partial ? 'Verified' : 'Open', waiverAllowed: false },
  { id: 'CP-04', category: 'Legal Rights & Lien Check', owner: 'External Counsel', due: '2026-12-30', status: 'Verified', waiverAllowed: false },
  { id: 'CP-05', category: 'Tax / Stamp Duty Clearance', owner: 'Finance', due: '2027-01-03', status: allVerified ? 'Verified' : 'Open', waiverAllowed: true },
  { id: 'CP-06', category: 'Debtor Notice Draft Approved', owner: 'Legal Officer', due: '2027-01-04', status: allVerified ? 'Verified' : 'Open', waiverAllowed: false },
  { id: 'CP-07', category: 'Settlement Funds Verified', owner: 'BoldFi Treasury', due: '2027-01-06', status: allVerified ? 'Verified' : 'Pending Verification', waiverAllowed: false },
  { id: 'CP-08', category: 'Escrow / Account Confirmation', owner: 'Finance', due: '2027-01-05', status: 'Verified', waiverAllowed: false },
  { id: 'CP-09', category: 'Insurance / Collateral Endorsement', owner: 'Operations', due: '2027-01-07', status: allVerified ? 'Verified' : 'Open', waiverAllowed: true },
  { id: 'CP-10', category: 'Regulatory Filing Receipt', owner: 'Compliance', due: '2027-01-07', status: allVerified ? 'Verified' : 'Open', waiverAllowed: false },
  { id: 'CP-11', category: 'DRR Pre-Sync Version Lock', owner: 'BoldFi Registry', due: '2027-01-08', status: 'Verified', waiverAllowed: false },
];

const INITIAL_TX_STATES: Record<string, TxWorkflowState> = {
  'EXE-501': {
    executionStatus: 'Pending Settlement',
    readinessOutcome: 'Ready — Minor CP Outstanding',
    awardAccepted: true,
    cps: makeCps(false),
    docs: [
      { ref: 'DOC-901', name: 'Deed of Assignment & Transfer', version: 'v2.0', hash: 'sha256:9f82…c41b', signedDate: '2026-12-23', signatories: 'Both Parties Signed', status: 'Executed' },
      { ref: 'DOC-902', name: 'Notice of Assignment (Debtor)', version: 'v1.2', hash: 'sha256:3a11…e09d', signedDate: 'Pending Closing', signatories: 'Legal Approved', status: 'Draft Ready' },
      { ref: 'DOC-903', name: 'Settlement Wire Advice & Proof', version: 'v1.0', hash: 'sha256:7c55…81fa', signedDate: '2026-12-25', signatories: 'Partner Finance', status: 'Declared — Unverified' },
    ],
    settlementRef: 'SWIFT-GH-2026-99412',
    settlementStatus: 'Declared — Unverified',
    legalEffective: false,
    drrUpdateStatus: 'Snapshot Locked',
    digitalStateStatus: 'Awaiting Legal Gate',
    tsasTxHash: 'Not yet triggered',
    noticeStatus: 'Draft Ready',
    noticeRecipient: 'CFO · Accra Port Logistics Ltd',
    handoverConfirmed: false,
    suspended: false,
    exceptions: [
      { id: 'EXC-01', category: 'Unverified Payment Proof', severity: 'High', owner: 'R. Adebayo', status: 'Open', note: 'MT103 uploaded; awaiting correspondent bank credit confirmation in BoldFi escrow.' },
    ],
    auditTrail: [
      { time: '2026-12-25 14:22', actor: 'R. Adebayo', event: 'Uploaded settlement proof SWIFT-GH-2026-99412 (Declared — Unverified)' },
      { time: '2026-12-23 11:05', actor: 'L. Njoroge', event: 'Deed of Assignment v2.0 executed by authorised signatories' },
      { time: '2026-12-18 17:00', actor: 'BoldFi Engine', event: 'Award notice issued from Auction AUC-201 ($402,600)' },
    ],
  },
  'EXE-502': {
    executionStatus: 'Conditions Open',
    readinessOutcome: 'Pending Legal Opinion',
    awardAccepted: false,
    cps: makeCps(false, true),
    docs: [
      { ref: 'DOC-910', name: 'Buyback Buffer Purchase Agreement', version: 'v1.1', hash: 'sha256:1b42…7e8c', signedDate: 'Draft', signatories: 'Legal Review', status: 'Pending Signature' },
    ],
    settlementRef: 'PENDING-TREASURY-INST',
    settlementStatus: 'Instruction Issued',
    legalEffective: false,
    drrUpdateStatus: 'Snapshot Locked',
    digitalStateStatus: 'Not Triggered',
    tsasTxHash: 'Not yet triggered',
    noticeStatus: 'Draft Ready',
    noticeRecipient: 'Finance Director · Rift Valley Agro Ltd',
    handoverConfirmed: false,
    suspended: false,
    exceptions: [],
    auditTrail: [
      { time: '2026-12-20 15:10', actor: 'BoldFi Treasury', event: 'Issued buyback allocation notice BBR-301 ($332,000)' },
    ],
  },
  'EXE-503': {
    executionStatus: 'Completed',
    readinessOutcome: 'Ready for Execution',
    awardAccepted: true,
    cps: makeCps(true),
    docs: [
      { ref: 'DOC-880', name: 'Executed Deed of Assignment', version: 'v3.0', hash: 'sha256:aa19…44d0', signedDate: '2026-12-14', signatories: 'Both Parties Signed', status: 'Executed' },
      { ref: 'DOC-881', name: 'BoldFi Verified Settlement Receipt', version: 'v1.0', hash: 'sha256:bb32…91f2', signedDate: '2026-12-18', signatories: 'BoldFi Settlement', status: 'Verified' },
    ],
    settlementRef: 'SWIFT-NG-2026-77104',
    settlementStatus: 'Verified by BoldFi',
    legalEffective: true,
    drrUpdateStatus: 'Authoritative Updated',
    digitalStateStatus: 'TSAS Synced',
    tsasTxHash: 'tx:0x4a9e…c821 (Confirmed)',
    noticeStatus: 'Acknowledged',
    noticeRecipient: 'Legal & AP · Savannah Freight Services',
    handoverConfirmed: true,
    suspended: false,
    exceptions: [],
    auditTrail: [
      { time: '2026-12-21 16:40', actor: 'BoldFi Engine', event: 'Closed execution transaction EXE-503 after full verification' },
      { time: '2026-12-20 09:15', actor: 'BoldFi Registry', event: 'TSAS digital layer synced (tx:0x4a9e…c821)' },
      { time: '2026-12-18 14:00', actor: 'BoldFi Settlement', event: 'Cash settlement verified ($164,500)' },
    ],
  },
};

const POST_TRANSFER_OBLIGATIONS = [
  { item: 'Final tax & stamp duty filing retention', due: '2027-02-15', owner: 'Finance', status: 'Scheduled' },
  { item: 'Archive watermarked closing bundle (7-yr retention)', due: '2027-01-31', owner: 'Compliance', status: 'In Progress' },
  { item: 'Confirm residual reporting closed on Recovery Case', due: '2027-01-20', owner: 'Case Manager', status: 'Scheduled' },
];

export function ExecutionTransferModule({
  activeRole,
  navigate,
}: {
  activeRole?: RoleId;
  navigate: (path: string) => void;
}) {
  const [tab, setTab] = useState<TabId>('overview');
  const [selectedTxId, setSelectedTxId] = useState('EXE-501');
  const [txStates, setTxStates] = useState<Record<string, TxWorkflowState>>(INITIAL_TX_STATES);
  const [cpFilter, setCpFilter] = useState<'all' | 'open' | 'verified'>('all');

  // Modals
  const [acceptOpen, setAcceptOpen] = useState(false);
  const [acceptAck, setAcceptAck] = useState(false);
  const [waiverTarget, setWaiverTarget] = useState<CpItem | null>(null);
  const [waiverReason, setWaiverReason] = useState('');
  const [uploadOpen, setUploadOpen] = useState(false);
  const [docName, setDocName] = useState('');
  const [docVer, setDocVer] = useState('v2.1');
  const [excOpen, setExcOpen] = useState(false);
  const [excCategory, setExcCategory] = useState<(typeof EXCEPTION_CATEGORIES)[number]>('Settlement Payment Delay');
  const [excSeverity, setExcSeverity] = useState<'High' | 'Critical' | 'Medium'>('High');
  const [excNote, setExcNote] = useState('');
  const [suspendOpen, setSuspendOpen] = useState(false);
  const [suspendReason, setSuspendReason] = useState('');
  const [resolveTarget, setResolveTarget] = useState<ExceptionItem | null>(null);
  const [resolveNote, setResolveNote] = useState('');

  const canCoord = canCoordinateExecution(activeRole);
  const tx = EXECUTION_TRANSACTIONS.find(t => t.transactionId === selectedTxId) ?? EXECUTION_TRANSACTIONS[0];
  const st = txStates[tx.transactionId];

  const updateSt = (fn: (prev: TxWorkflowState) => TxWorkflowState) => {
    setTxStates(prev => ({ ...prev, [tx.transactionId]: fn(prev[tx.transactionId]) }));
  };

  const logEvent = (event: string, actor = 'Current User') => {
    updateSt(prev => ({
      ...prev,
      auditTrail: [{ time: '2026-12-26 Just now', actor, event }, ...prev.auditTrail],
    }));
  };

  const openCps = st.cps.filter(c => c.status !== 'Verified').length;
  const openExceptions = st.exceptions.filter(e => e.status !== 'Resolved').length;
  const canClose =
    openCps === 0 &&
    st.settlementStatus === 'Verified by BoldFi' &&
    st.legalEffective &&
    st.digitalStateStatus === 'TSAS Synced' &&
    st.handoverConfirmed &&
    !st.suspended &&
    openExceptions === 0;

  const filteredCps = useMemo(() => {
    if (cpFilter === 'open') return st.cps.filter(c => c.status !== 'Verified');
    if (cpFilter === 'verified') return st.cps.filter(c => c.status === 'Verified');
    return st.cps;
  }, [st.cps, cpFilter]);

  const stageChart = useMemo(() => {
    const vals = Object.values(txStates);
    return [
      { stage: 'Conditions', count: vals.filter(v => v.executionStatus === 'Conditions Open').length },
      { stage: 'Settlement', count: vals.filter(v => v.executionStatus === 'Pending Settlement').length },
      { stage: 'Completed', count: vals.filter(v => v.executionStatus === 'Completed').length },
    ];
  }, [txStates]);

  const currentStep =
    st.executionStatus === 'Completed'
      ? 'Transaction Closed'
      : st.digitalStateStatus === 'TSAS Synced'
        ? 'DRR & TSAS Updated'
        : st.legalEffective
          ? 'Legal Transfer Effective'
          : st.settlementStatus === 'Verified by BoldFi'
            ? 'Settlement Verified'
            : st.awardAccepted
              ? 'Agreement Executed'
              : 'Award Accepted';

  return (
    <div className={OVERVIEW_UI.shell}>
      <ModuleHero
        title="Recovery Execution & Transfer Operations"
        description="Per-transaction closing desk coordinating award acceptance, readiness, 11 conditions precedent, versioned transfer deeds, verified settlement, legal rights perfection, gated DRR/TSAS sync, debtor notices, exceptions, and controlled closure."
        actions={
          <>
            <Button size="sm" variant="outline" className="h-8 gap-1.5 bg-background/70 text-xs" onClick={() => setExcOpen(true)}>
              <AlertTriangle className="size-3.5 text-warning" /> Log Exception
            </Button>
            <Button
              size="sm"
              variant={st.suspended ? 'default' : 'outline'}
              className="h-8 gap-1.5 bg-background/70 text-xs"
              onClick={() => { setSuspendReason(''); setSuspendOpen(true); }}
            >
              {st.suspended ? <PlayCircle className="size-3.5" /> : <PauseCircle className="size-3.5" />}
              {st.suspended ? 'Resume Execution' : 'Suspend'}
            </Button>
          </>
        }
        notice={
          <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
            <ShieldAlert className="size-4 shrink-0 text-warning" />
            <span>
              <strong className="text-foreground">Four-Gate Closing Separation:</strong>{' '}
              Award → Agreement → Verified Settlement → Legal Transfer Effective → DRR & Digital/TSAS Sync. Each transaction tracks its own isolated closing state.
            </span>
          </div>
        }
      />

      {/* Live Transaction Context Strip reflecting isolated per-tx state */}
      <ModuleScopeStrip>
        <div className="flex flex-col gap-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2.5">
              <Select value={tx.transactionId} onValueChange={setSelectedTxId}>
                <SelectTrigger className="h-9 w-80 bg-background/85 text-xs font-medium"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {EXECUTION_TRANSACTIONS.map(t => (
                    <SelectItem key={t.transactionId} value={t.transactionId} className="text-xs">
                      {t.transactionId} · {t.debtor} ({txStates[t.transactionId].executionStatus})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <StatusPill status={st.suspended ? 'Suspended' : st.executionStatus} />
              <StatusPill status={tx.slaStatus} />
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              <Button size="xs" variant="outline" className="h-7 gap-1 bg-background/70 text-[11px]" onClick={() => navigate('/receivable-drr')}>
                DRR {tx.drrId} ({tx.drrVersion}) <ExternalLink className="size-3" />
              </Button>
              <Button size="xs" variant="outline" className="h-7 gap-1 bg-background/70 text-[11px]" onClick={() => navigate('/recovery-cases')}>
                Case {tx.caseId} <ExternalLink className="size-3" />
              </Button>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6 text-xs">
            <div className="rounded-xl border border-border/60 bg-background/55 px-3 py-2">
              <p className="text-[10px] font-semibold text-muted-foreground uppercase">Source Ref</p>
              <p className="mt-0.5 font-mono font-semibold text-primary">{tx.opportunityId} · {tx.auctionOrBufferRef}</p>
            </div>
            <div className="rounded-xl border border-border/60 bg-background/55 px-3 py-2">
              <p className="text-[10px] font-semibold text-muted-foreground uppercase">Mandate</p>
              <p className="mt-0.5 font-mono font-semibold">{tx.mandateId}</p>
            </div>
            <div className="rounded-xl border border-border/60 bg-background/55 px-3 py-2">
              <p className="text-[10px] font-semibold text-muted-foreground uppercase">Type</p>
              <p className="mt-0.5 truncate font-medium">{tx.transactionType}</p>
            </div>
            <div className="rounded-xl border border-border/60 bg-background/55 px-3 py-2">
              <p className="text-[10px] font-semibold text-muted-foreground uppercase">Value ({tx.currency})</p>
              <p className="mt-0.5 font-semibold text-primary tabular-nums">{formatUsd(tx.amountUsd)}</p>
            </div>
            <div className="rounded-xl border border-border/60 bg-background/55 px-3 py-2">
              <p className="text-[10px] font-semibold text-muted-foreground uppercase">Transferor → Transferee</p>
              <p className="mt-0.5 truncate font-medium">{tx.transferor.split(' ')[0]} → {tx.transferee.split(' ')[0]}</p>
            </div>
            <div className="rounded-xl border border-border/60 bg-background/55 px-3 py-2">
              <p className="text-[10px] font-semibold text-muted-foreground uppercase">Assigned Lead</p>
              <p className="mt-0.5 font-medium">{tx.assignedOwner}</p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 text-[11px]">
            <div className="flex items-center justify-between gap-2 rounded-lg border border-border/50 bg-background/40 px-2.5 py-1.5">
              <span className="text-muted-foreground">Legal Transfer</span>
              <StatusPill status={st.legalEffective ? 'Legally Effective' : 'Under Legal Review'} />
            </div>
            <div className="flex items-center justify-between gap-2 rounded-lg border border-border/50 bg-background/40 px-2.5 py-1.5">
              <span className="text-muted-foreground">Settlement</span>
              <StatusPill status={st.settlementStatus} />
            </div>
            <div className="flex items-center justify-between gap-2 rounded-lg border border-border/50 bg-background/40 px-2.5 py-1.5">
              <span className="text-muted-foreground">DRR Authority</span>
              <StatusPill status={st.drrUpdateStatus} />
            </div>
            <div className="flex items-center justify-between gap-2 rounded-lg border border-border/50 bg-background/40 px-2.5 py-1.5">
              <span className="text-muted-foreground">Digital / TSAS</span>
              <StatusPill status={st.digitalStateStatus} />
            </div>
          </div>
        </div>
      </ModuleScopeStrip>

      <div className={OVERVIEW_UI.tabsShell}>
        <ModuleTabBar tabs={TABS} activeId={tab} onChange={setTab} layoutId="group-e-m23-tabs" />

        <div className={OVERVIEW_UI.tabBody}>
          {/* ── OVERVIEW ───────────────────────────────────────────────── */}
          {tab === 'overview' && (
            <>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                <KpiTile icon={FileCheck2} label="Active Transactions" value={EXECUTION_TRANSACTIONS.length} note={`${Object.values(txStates).filter(x => x.executionStatus === 'Completed').length} completed`} tone="info" />
                <KpiTile icon={ClipboardCheck} label="Open CPs" value={openCps} note={`of ${st.cps.length} for ${tx.transactionId}`} tone={openCps === 0 ? 'success' : 'warning'} onClick={() => setTab('readiness')} />
                <KpiTile icon={Scale} label="Legal Transfer" value={st.legalEffective ? 'Effective' : 'Pending'} note={tx.jurisdiction} tone={st.legalEffective ? 'success' : 'violet'} onClick={() => setTab('transfer')} />
                <KpiTile icon={ShieldCheck} label="Settlement" value={st.settlementStatus === 'Verified by BoldFi' ? 'Verified' : 'Unverified'} note={st.settlementRef} tone={st.settlementStatus === 'Verified by BoldFi' ? 'success' : 'warning'} onClick={() => setTab('docs')} />
                <KpiTile icon={Lock} label="Digital / TSAS" value={st.digitalStateStatus === 'TSAS Synced' ? 'Synced' : 'Locked'} note="Gated by legal + cash" tone={st.digitalStateStatus === 'TSAS Synced' ? 'success' : 'warning'} />
                <KpiTile icon={AlertTriangle} label="Open Exceptions" value={openExceptions} note={st.suspended ? 'Execution suspended' : 'Active monitoring'} tone={openExceptions > 0 || st.suspended ? 'danger' : 'success'} onClick={() => setTab('exceptions')} />
                <KpiTile icon={Clock} label="Target Close" value={tx.targetCloseDate} note={tx.slaStatus} tone="info" />
                <KpiTile icon={History} label="Audit Entries" value={st.auditTrail.length} note={`For ${tx.transactionId}`} tone="neutral" />
              </div>

              <div className="grid gap-4 lg:grid-cols-2">
                <PanelCard icon={BarChart3} title="Portfolio Execution Pipeline" description="Live count updated as transactions close">
                  <div className="h-56">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={stageChart} margin={{ top: 8, right: 12, left: -16, bottom: 4 }}>
                        <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.25} />
                        <XAxis dataKey="stage" tick={{ fontSize: 11 }} />
                        <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                        <Tooltip />
                        <Bar dataKey="count" fill="#0052ff" radius={[8, 8, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </PanelCard>

                <PanelCard icon={CheckCircle2} title="Closing Sequence Progress" description={`${tx.transactionId} — ${tx.debtor}`}>
                  <LifecycleStepper sequence={STAGE_SEQUENCE} current={currentStep} />
                </PanelCard>
              </div>
            </>
          )}

          {/* ── INSTRUCTIONS & ACCEPT ──────────────────────────────────── */}
          {tab === 'instructions' && (
            <PanelCard
              icon={ClipboardCheck}
              title="Execution Instruction Register & Award Acceptance"
              description="Click any row to switch the active transaction workspace"
              action={
                <Button size="xs" disabled={st.awardAccepted || !canCoord} onClick={() => { setAcceptAck(false); setAcceptOpen(true); }}>
                  {st.awardAccepted ? `Accepted (${tx.transactionId})` : `Accept ${tx.transactionId}`}
                </Button>
              }
            >
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Transaction</TableHead>
                      <TableHead>Type / Source</TableHead>
                      <TableHead>Value</TableHead>
                      <TableHead>Award → Target</TableHead>
                      <TableHead>Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {EXECUTION_TRANSACTIONS.map(row => (
                      <TableRow
                        key={row.transactionId}
                        className={row.transactionId === tx.transactionId ? 'bg-primary/[0.04]' : 'cursor-pointer'}
                        onClick={() => setSelectedTxId(row.transactionId)}
                      >
                        <TableCell className="text-xs">
                          <div className="font-mono font-semibold text-primary">{row.transactionId}</div>
                          <div>{row.debtor}</div>
                        </TableCell>
                        <TableCell className="text-xs">
                          <div>{row.transactionType}</div>
                          <div className="text-[11px] text-muted-foreground">{row.opportunityId} · {row.auctionOrBufferRef}</div>
                        </TableCell>
                        <TableCell className="text-xs font-semibold tabular-nums">{formatUsd(row.amountUsd)}</TableCell>
                        <TableCell className="text-xs">{row.awardDate} → {row.targetCloseDate}</TableCell>
                        <TableCell><StatusPill status={txStates[row.transactionId].executionStatus} /></TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </PanelCard>
          )}

          {/* ── READINESS & CPs ────────────────────────────────────────── */}
          {tab === 'readiness' && (
            <div className="space-y-4">
              <PanelCard
                icon={ShieldCheck}
                title={`Execution Readiness — ${tx.transactionId}`}
                description="Select current readiness assessment across 9 standardised classifications"
              >
                <div className="flex flex-wrap items-center gap-3 text-xs">
                  <Select value={st.readinessOutcome} onValueChange={v => { updateSt(p => ({ ...p, readinessOutcome: v as (typeof READINESS_OUTCOMES)[number] })); logEvent(`Readiness outcome updated to: ${v}`); }}>
                    <SelectTrigger className="h-9 w-72 text-xs"><SelectValue /></SelectTrigger>
                    <SelectContent>{READINESS_OUTCOMES.map(o => <SelectItem key={o} value={o} className="text-xs">{o}</SelectItem>)}</SelectContent>
                  </Select>
                  <StatusPill status={st.readinessOutcome} />
                </div>
              </PanelCard>

              <PanelCard
                icon={ClipboardCheck}
                title="Conditions Precedent Register (11 Categories)"
                description="Filter, verify, or request waivers (waivers permitted only where eligible)"
                action={
                  <Select value={cpFilter} onValueChange={v => setCpFilter(v as 'all' | 'open' | 'verified')}>
                    <SelectTrigger className="h-8 w-32 text-xs"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All ({st.cps.length})</SelectItem>
                      <SelectItem value="open">Open ({openCps})</SelectItem>
                      <SelectItem value="verified">Verified ({st.cps.length - openCps})</SelectItem>
                    </SelectContent>
                  </Select>
                }
              >
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Ref</TableHead>
                        <TableHead>Category</TableHead>
                        <TableHead>Owner</TableHead>
                        <TableHead>Due</TableHead>
                        <TableHead>Waiver Rule</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead className="text-right">Action</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredCps.map(c => (
                        <TableRow key={c.id}>
                          <TableCell className="font-mono text-xs font-semibold text-primary">{c.id}</TableCell>
                          <TableCell className="text-xs font-medium">{c.category}</TableCell>
                          <TableCell className="text-xs">{c.owner}</TableCell>
                          <TableCell className="text-xs">{c.due}</TableCell>
                          <TableCell className="text-[11px] text-muted-foreground">{c.waiverAllowed ? 'Waiver eligible' : 'Non-waivable'}</TableCell>
                          <TableCell><StatusPill status={c.status} /></TableCell>
                          <TableCell className="text-right">
                            <div className="flex justify-end gap-1">
                              {c.waiverAllowed && c.status !== 'Verified' && (
                                <Button size="xs" variant="ghost" onClick={() => { setWaiverTarget(c); setWaiverReason(''); }}>Waiver</Button>
                              )}
                              <Button
                                size="xs"
                                variant="outline"
                                onClick={() => {
                                  updateSt(p => ({ ...p, cps: p.cps.map(x => (x.id === c.id ? { ...x, status: x.status === 'Verified' ? 'Open' : 'Verified' } : x)) }));
                                  logEvent(`${c.id} marked ${c.status === 'Verified' ? 'Open' : 'Verified'}`);
                                }}
                              >
                                {c.status === 'Verified' ? 'Reopen' : 'Verify'}
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </PanelCard>
            </div>
          )}

          {/* ── DOCS, LEGAL & SETTLEMENT ───────────────────────────────── */}
          {tab === 'docs' && (
            <div className="grid gap-4 lg:grid-cols-2">
              <PanelCard
                icon={FileText}
                title="Transfer Documentation & Integrity"
                description="Versioned deeds with cryptographic hash and signatory status"
                action={
                  <Button size="xs" variant="outline" className="gap-1" onClick={() => setUploadOpen(true)}>
                    <Upload className="size-3" /> New Version
                  </Button>
                }
              >
                <div className="space-y-2.5 text-xs">
                  {st.docs.map(d => (
                    <div key={d.ref} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border/60 bg-background/55 p-3">
                      <div>
                        <p className="font-semibold">{d.ref} · {d.name} ({d.version})</p>
                        <p className="text-[10.5px] font-mono text-muted-foreground">{d.hash} · {d.signatories}</p>
                      </div>
                      <StatusPill status={d.status} />
                    </div>
                  ))}
                </div>
              </PanelCard>

              <PanelCard icon={ShieldCheck} title="Financial Settlement Coordination" description="Partner declarations never confirm cash settlement without BoldFi verification">
                <div className="space-y-3 text-xs">
                  <div className="rounded-xl border border-border/60 bg-muted/25 p-3 space-y-1">
                    <p><strong>Escrow Instruction:</strong> BoldFi Settlement Account · USD Wire</p>
                    <p><strong>Expected Value:</strong> <span className="font-semibold tabular-nums">{formatUsd(tx.amountUsd)}</span> · Value Date {tx.targetCloseDate}</p>
                  </div>
                  <div className="space-y-1">
                    <Label className="text-xs">Payment Wire Reference</Label>
                    <Input value={st.settlementRef} onChange={e => updateSt(p => ({ ...p, settlementRef: e.target.value }))} className="h-9 text-xs font-mono" />
                  </div>
                  <div className="flex items-center justify-between rounded-xl border border-border/60 bg-background/55 p-3">
                    <span>Verification Status</span>
                    <StatusPill status={st.settlementStatus} />
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <Button size="xs" variant="outline" onClick={() => { updateSt(p => ({ ...p, settlementStatus: 'Declared — Unverified' })); logEvent(`Declared settlement wire ${st.settlementRef}`); }}>
                      Submit Declaration
                    </Button>
                    <Button size="xs" onClick={() => { updateSt(p => ({ ...p, settlementStatus: 'Verified by BoldFi', executionStatus: p.executionStatus === 'Completed' ? 'Completed' : 'Pending Legal Transfer' })); logEvent(`BoldFi settlement verification recorded for ${st.settlementRef}`, 'BoldFi Settlement'); }}>
                      Verify Settlement (BoldFi)
                    </Button>
                  </div>
                </div>
              </PanelCard>
            </div>
          )}

          {/* ── TRANSFER & DRR STATE ───────────────────────────────────── */}
          {tab === 'transfer' && (
            <div className="grid gap-4 lg:grid-cols-2">
              <PanelCard icon={Scale} title="Legal Rights Transfer & Debtor Notice" description="Legal perfection is verified independently before digital sync">
                <div className="space-y-3 text-xs">
                  <div className="flex items-center justify-between rounded-xl border border-border/60 bg-background/55 p-3.5">
                    <div>
                      <p className="font-semibold">Legal Assignment Perfection</p>
                      <p className="text-[11px] text-muted-foreground">Governing jurisdiction: {tx.jurisdiction}</p>
                    </div>
                    <StatusPill status={st.legalEffective ? 'Legally Effective' : 'Under Legal Review'} />
                  </div>
                  <div className="flex items-center justify-between rounded-xl border border-border/60 bg-background/55 p-3.5">
                    <div>
                      <p className="font-semibold">Notice of Assignment</p>
                      <p className="text-[11px] text-muted-foreground">Recipient: {st.noticeRecipient}</p>
                    </div>
                    <StatusPill status={st.noticeStatus} />
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <Button
                      size="xs"
                      disabled={st.settlementStatus !== 'Verified by BoldFi' || st.legalEffective}
                      onClick={() => {
                        updateSt(p => ({ ...p, legalEffective: true, digitalStateStatus: 'Awaiting Legal Gate', drrUpdateStatus: 'Queued for Sync', executionStatus: p.executionStatus === 'Completed' ? 'Completed' : 'Pending DRR Sync' }));
                        logEvent('Legal rights transfer confirmed effective under governing law', 'Legal Authority');
                      }}
                    >
                      Mark Legal Effective
                    </Button>
                    <Button
                      size="xs"
                      variant="outline"
                      onClick={() => {
                        const next = st.noticeStatus === 'Draft Ready' ? 'Dispatched' : 'Acknowledged';
                        updateSt(p => ({ ...p, noticeStatus: next }));
                        logEvent(`Debtor Notice of Assignment updated to ${next}`);
                      }}
                    >
                      {st.noticeStatus === 'Draft Ready' ? 'Dispatch Notice' : st.noticeStatus === 'Dispatched' ? 'Log Acknowledged' : 'Acknowledged'}
                    </Button>
                  </div>
                </div>
              </PanelCard>

              <PanelCard icon={Lock} title="DRR & Digital / TSAS State Sync" description="Triggers only after both verified cash settlement and effective legal transfer">
                <div className="space-y-2.5 text-xs">
                  <div className="flex items-center justify-between rounded-xl border border-border/60 bg-background/55 p-3">
                    <span>Authoritative DRR</span>
                    <span className="font-mono font-semibold text-primary">{tx.drrId} · {tx.drrVersion}</span>
                  </div>
                  <div className="flex items-center justify-between rounded-xl border border-border/60 bg-background/55 p-3">
                    <span>DRR Sync Status</span>
                    <StatusPill status={st.drrUpdateStatus} />
                  </div>
                  <div className="flex items-center justify-between rounded-xl border border-border/60 bg-background/55 p-3">
                    <span>TSAS Digital Proof</span>
                    <span className="font-mono text-[11px] text-muted-foreground">{st.tsasTxHash}</span>
                  </div>
                  <Button
                    size="sm"
                    className="w-full"
                    disabled={!st.legalEffective || st.settlementStatus !== 'Verified by BoldFi' || st.digitalStateStatus === 'TSAS Synced'}
                    onClick={() => {
                      const hash = `tx:0x${Math.random().toString(16).slice(2, 6)}…${Math.random().toString(16).slice(2, 6)} (Confirmed)`;
                      updateSt(p => ({ ...p, drrUpdateStatus: 'Authoritative Updated', digitalStateStatus: 'TSAS Synced', tsasTxHash: hash }));
                      logEvent(`Triggered DRR & TSAS registry sync (${hash})`, 'BoldFi Registry');
                    }}
                  >
                    {st.digitalStateStatus === 'TSAS Synced' ? 'Registry Synced' : 'Trigger Authoritative DRR & TSAS Sync'}
                  </Button>
                </div>
              </PanelCard>
            </div>
          )}

          {/* ── EXCEPTIONS & CLOSE ─────────────────────────────────────── */}
          {tab === 'exceptions' && (
            <div className="space-y-4">
              <div className="grid gap-4 lg:grid-cols-2">
                <PanelCard icon={AlertTriangle} title="Execution Exceptions Register" description={`${EXCEPTION_CATEGORIES.length} controlled exception categories`}>
                  {st.exceptions.length === 0 ? (
                    <p className="text-xs text-muted-foreground">No exceptions logged for {tx.transactionId}.</p>
                  ) : (
                    <div className="space-y-2.5 text-xs">
                      {st.exceptions.map(ex => (
                        <div key={ex.id} className="rounded-xl border border-warning/30 bg-warning/5 p-3 space-y-1.5">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="font-mono font-semibold text-primary">{ex.id} · {ex.category}</span>
                            <div className="flex items-center gap-1.5">
                              <StatusPill status={ex.severity} />
                              <StatusPill status={ex.status} />
                            </div>
                          </div>
                          <p className="text-muted-foreground">{ex.note}</p>
                          {ex.resolution && <p className="text-foreground"><strong>Resolution:</strong> {ex.resolution}</p>}
                          {ex.status !== 'Resolved' && (
                            <div className="flex gap-1.5 pt-1">
                              <Button size="xs" variant="outline" onClick={() => { updateSt(p => ({ ...p, exceptions: p.exceptions.map(x => (x.id === ex.id ? { ...x, status: 'Escalated' } : x)) })); logEvent(`Escalated exception ${ex.id}`); }}>
                                Escalate
                              </Button>
                              <Button size="xs" onClick={() => { setResolveTarget(ex); setResolveNote(''); }}>Resolve</Button>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </PanelCard>

                <PanelCard icon={CheckCircle2} title="Completion Checklist & Closure Gate" description="Blocked until all CPs, settlement, legal transfer, TSAS sync, exceptions, and handover verify">
                  <div className="space-y-2 text-xs">
                    <div className="flex items-center justify-between rounded-lg border border-border/60 bg-background/55 px-3 py-2">
                      <span>All 11 Conditions Precedent Verified</span>
                      <StatusPill status={openCps === 0 ? 'Verified' : `${openCps} Open`} />
                    </div>
                    <div className="flex items-center justify-between rounded-lg border border-border/60 bg-background/55 px-3 py-2">
                      <span>Cash Settlement Verified by BoldFi</span>
                      <StatusPill status={st.settlementStatus} />
                    </div>
                    <div className="flex items-center justify-between rounded-lg border border-border/60 bg-background/55 px-3 py-2">
                      <span>Legal Rights Transfer Effective</span>
                      <StatusPill status={st.legalEffective ? 'Verified' : 'Pending'} />
                    </div>
                    <div className="flex items-center justify-between rounded-lg border border-border/60 bg-background/55 px-3 py-2">
                      <span>DRR & TSAS Registry Synced</span>
                      <StatusPill status={st.digitalStateStatus} />
                    </div>
                    <label className="flex items-center gap-2 rounded-lg border border-border/60 bg-muted/30 px-3 py-2">
                      <Checkbox checked={st.handoverConfirmed} onCheckedChange={v => updateSt(p => ({ ...p, handoverConfirmed: Boolean(v) }))} />
                      <span>Confirm transferee operational handover pack received</span>
                    </label>
                    <Button
                      size="sm"
                      className="w-full"
                      disabled={!canClose || st.executionStatus === 'Completed'}
                      onClick={() => {
                        updateSt(p => ({ ...p, executionStatus: 'Completed' }));
                        logEvent(`Closed execution transaction ${tx.transactionId} — all gates verified`);
                      }}
                    >
                      {st.executionStatus === 'Completed' ? 'Transaction Closed' : canClose ? 'Close Execution Transaction' : 'Closure Blocked — Complete Required Gates'}
                    </Button>
                  </div>
                </PanelCard>
              </div>

              <PanelCard icon={Clock} title="Post-Transfer Monitoring Obligations" description="Residual closing compliance and archive duties">
                <div className="grid gap-2.5 sm:grid-cols-3 text-xs">
                  {POST_TRANSFER_OBLIGATIONS.map(ob => (
                    <div key={ob.item} className="rounded-xl border border-border/60 bg-background/55 p-3">
                      <div className="flex items-center justify-between gap-2">
                        <Badge variant="outline" className="text-[10px]">{ob.owner}</Badge>
                        <StatusPill status={ob.status} />
                      </div>
                      <p className="mt-1.5 font-medium">{ob.item}</p>
                      <p className="mt-0.5 text-[10.5px] text-muted-foreground">Due {ob.due}</p>
                    </div>
                  ))}
                </div>
              </PanelCard>

              <PanelCard icon={History} title={`Audit Trail — ${tx.transactionId}`} description="Immutable record of material closing events">
                <ul className="space-y-2 text-xs">
                  {st.auditTrail.map((entry, idx) => (
                    <li key={idx} className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border/50 bg-background/50 px-3 py-2">
                      <span className="font-medium">{entry.event}</span>
                      <span className="text-[11px] text-muted-foreground">{entry.actor} · {entry.time}</span>
                    </li>
                  ))}
                </ul>
              </PanelCard>
            </div>
          )}
        </div>
      </div>

      {/* Award Acceptance Modal */}
      <Dialog open={acceptOpen} onOpenChange={setAcceptOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Accept Execution Instruction ({tx.transactionId})</DialogTitle>
            <DialogDescription>Target closing date {tx.targetCloseDate}. Acceptance does not transfer ownership.</DialogDescription>
          </DialogHeader>
          <label className="flex items-start gap-2 rounded-xl border border-border/60 bg-muted/30 p-3 text-xs">
            <Checkbox checked={acceptAck} onCheckedChange={v => setAcceptAck(Boolean(v))} className="mt-0.5" />
            <span className="text-[11px] text-muted-foreground">I confirm acceptance of execution obligations on behalf of Apex Recovery Partners.</span>
          </label>
          <DialogFooter>
            <Button variant="outline" size="sm" onClick={() => setAcceptOpen(false)}>Cancel</Button>
            <Button size="sm" disabled={!acceptAck} onClick={() => { updateSt(p => ({ ...p, awardAccepted: true })); logEvent(`Accepted execution instruction ${tx.transactionId}`); setAcceptOpen(false); }}>Confirm Acceptance</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Waiver Request Modal */}
      <Dialog open={Boolean(waiverTarget)} onOpenChange={open => !open && setWaiverTarget(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Request CP Waiver ({waiverTarget?.id})</DialogTitle>
            <DialogDescription>{waiverTarget?.category} — requires BoldFi approval.</DialogDescription>
          </DialogHeader>
          <Textarea rows={3} value={waiverReason} onChange={e => setWaiverReason(e.target.value)} placeholder="Provide commercial or legal justification for waiver..." className="text-xs" />
          <DialogFooter>
            <Button variant="outline" size="sm" onClick={() => setWaiverTarget(null)}>Cancel</Button>
            <Button size="sm" disabled={!waiverReason.trim()} onClick={() => {
              if (!waiverTarget) return;
              updateSt(p => ({ ...p, cps: p.cps.map(c => (c.id === waiverTarget.id ? { ...c, status: 'Waiver Requested', note: waiverReason.trim() } : c)) }));
              logEvent(`Requested BoldFi waiver for ${waiverTarget.id}`);
              setWaiverTarget(null);
            }}>Submit Waiver Request</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Upload Document Version Modal */}
      <Dialog open={uploadOpen} onOpenChange={setUploadOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Upload Transfer Document Version</DialogTitle>
          </DialogHeader>
          <div className="space-y-3 text-xs">
            <div className="space-y-1"><Label className="text-xs">Document Name</Label><Input value={docName} onChange={e => setDocName(e.target.value)} placeholder="e.g., Amended Deed of Assignment" className="h-9 text-xs" /></div>
            <div className="space-y-1"><Label className="text-xs">Version</Label><Input value={docVer} onChange={e => setDocVer(e.target.value)} className="h-9 text-xs font-mono" /></div>
          </div>
          <DialogFooter>
            <Button variant="outline" size="sm" onClick={() => setUploadOpen(false)}>Cancel</Button>
            <Button size="sm" disabled={!docName.trim()} onClick={() => {
              const ref = `DOC-${920 + st.docs.length}`;
              const hash = `sha256:${Math.random().toString(16).slice(2, 6)}…${Math.random().toString(16).slice(2, 6)}`;
              updateSt(p => ({ ...p, docs: [{ ref, name: docName.trim(), version: docVer, hash, signedDate: '2026-12-26', signatories: 'Pending Signature', status: 'Uploaded' }, ...p.docs] }));
              logEvent(`Uploaded ${ref} (${docName.trim()} ${docVer})`);
              setUploadOpen(false);
              setDocName('');
            }}>Upload Version</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Suspension / Resume Modal */}
      <Dialog open={suspendOpen} onOpenChange={setSuspendOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{st.suspended ? `Resume Execution (${tx.transactionId})` : `Suspend Execution (${tx.transactionId})`}</DialogTitle>
            <DialogDescription>Controlled state change recorded in immutable audit trail.</DialogDescription>
          </DialogHeader>
          <Textarea rows={3} value={suspendReason} onChange={e => setSuspendReason(e.target.value)} placeholder={st.suspended ? 'Confirm conditions cleared to resume...' : 'Reason for controlled suspension...'} className="text-xs" />
          <DialogFooter>
            <Button variant="outline" size="sm" onClick={() => setSuspendOpen(false)}>Cancel</Button>
            <Button size="sm" disabled={!suspendReason.trim()} onClick={() => {
              const next = !st.suspended;
              updateSt(p => ({ ...p, suspended: next, suspensionReason: next ? suspendReason.trim() : undefined }));
              logEvent(`${next ? 'Suspended' : 'Resumed'} execution: ${suspendReason.trim()}`);
              setSuspendOpen(false);
            }}>{st.suspended ? 'Confirm Resume' : 'Confirm Suspension'}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Log Exception Modal */}
      <Dialog open={excOpen} onOpenChange={setExcOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Log Execution Exception ({tx.transactionId})</DialogTitle>
          </DialogHeader>
          <div className="space-y-3 text-xs">
            <Select value={excCategory} onValueChange={v => setExcCategory(v as (typeof EXCEPTION_CATEGORIES)[number])}>
              <SelectTrigger className="h-9 text-xs"><SelectValue /></SelectTrigger>
              <SelectContent>{EXCEPTION_CATEGORIES.map(c => <SelectItem key={c} value={c} className="text-xs">{c}</SelectItem>)}</SelectContent>
            </Select>
            <Select value={excSeverity} onValueChange={v => setExcSeverity(v as 'High' | 'Critical' | 'Medium')}>
              <SelectTrigger className="h-9 text-xs"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="Medium">Medium</SelectItem>
                <SelectItem value="High">High</SelectItem>
                <SelectItem value="Critical">Critical</SelectItem>
              </SelectContent>
            </Select>
            <Textarea rows={3} value={excNote} onChange={e => setExcNote(e.target.value)} placeholder="Describe exception and recommended action..." className="text-xs" />
          </div>
          <DialogFooter>
            <Button variant="outline" size="sm" onClick={() => setExcOpen(false)}>Cancel</Button>
            <Button size="sm" disabled={!excNote.trim()} onClick={() => {
              const id = `EXC-0${st.exceptions.length + 1}`;
              updateSt(p => ({ ...p, exceptions: [{ id, category: excCategory, severity: excSeverity, owner: tx.assignedOwner, status: 'Open', note: excNote.trim() }, ...p.exceptions] }));
              logEvent(`Logged exception ${id} (${excCategory} · ${excSeverity})`);
              setExcOpen(false);
              setExcNote('');
            }}>Record Exception</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Resolve Exception Modal */}
      <Dialog open={Boolean(resolveTarget)} onOpenChange={open => !open && setResolveTarget(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Resolve Exception ({resolveTarget?.id})</DialogTitle>
          </DialogHeader>
          <Textarea rows={3} value={resolveNote} onChange={e => setResolveNote(e.target.value)} placeholder="Resolution evidence and sign-off note..." className="text-xs" />
          <DialogFooter>
            <Button variant="outline" size="sm" onClick={() => setResolveTarget(null)}>Cancel</Button>
            <Button size="sm" disabled={!resolveNote.trim()} onClick={() => {
              if (!resolveTarget) return;
              updateSt(p => ({ ...p, exceptions: p.exceptions.map(x => (x.id === resolveTarget.id ? { ...x, status: 'Resolved', resolution: resolveNote.trim() } : x)) }));
              logEvent(`Resolved exception ${resolveTarget.id}: ${resolveNote.trim()}`);
              setResolveTarget(null);
            }}>Mark Resolved</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
