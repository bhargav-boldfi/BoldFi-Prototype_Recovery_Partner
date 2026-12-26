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
  History,
  Landmark,
  MessageSquare,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  Wallet,
  XCircle,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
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
import { canSubmitBuffer } from './group-e-data';

type TabId =
  | 'overview'
  | 'programmes'
  | 'requests'
  | 'pricing'
  | 'allocation'
  | 'replenishment';

const TABS = [
  { id: 'overview', label: 'Overview', icon: BarChart3 },
  { id: 'programmes', label: 'Programmes & Screening', icon: Landmark },
  { id: 'requests', label: 'Requests & Justification', icon: FilePlus2 },
  { id: 'pricing', label: 'Pricing & Review', icon: ClipboardCheck },
  { id: 'allocation', label: 'Allocation & Execution', icon: Wallet },
  { id: 'replenishment', label: 'Replenishment & History', icon: History },
] as const;

const SCREENING_OUTCOMES = [
  'Eligible — Within Programme Criteria',
  'Conditionally Eligible — Docs Pending',
  'Eligible — Pricing Review Needed',
  'Pending Jurisdiction Clearance',
  'Hold — Active Debtor Dispute',
  'Ineligible — Exceeds Obligor Cap',
  'Ineligible — Asset Type Excluded',
  'Ineligible — Programme Window Closed',
] as const;

const BUFFER_LIFECYCLE = [
  'Draft',
  'Internal Review',
  'Submitted',
  'Approved — Pending Allocation',
  'Allocated — Not Funded',
  'Execution In Progress',
];

interface BufferProgramme {
  id: string;
  name: string;
  jurisdictions: string;
  eligibleAssets: string;
  excludedAssets: string;
  maxPerCaseUsd: number;
  obligorCapUsd: number;
  pricingMethod: string;
  validity: string;
  status: 'Active' | 'Limited Window';
  replenishmentRequired: boolean;
  replenishmentTerms: string;
  docsRequired: string;
  deskContact: string;
}

interface ScreeningCase {
  caseId: string;
  drrId: string;
  debtor: string;
  programme: string;
  claimUsd: number;
  checks: { label: string; pass: boolean }[];
  outcome: (typeof SCREENING_OUTCOMES)[number];
}

interface BufferRequest {
  id: string;
  programmeId: string;
  caseId: string;
  drrId: string;
  debtor: string;
  claimUsd: number;
  requestedUsd: number;
  disclosedAllocationUsd: number | null;
  pricingBasis: string;
  createdBy: string;
  internalApprovalRef: string;
  justification: string;
  clarificationNote?: string;
  clarificationReply?: string;
  returnNote?: string;
  status:
    | 'Draft'
    | 'Internal Review'
    | 'Returned Internally'
    | 'Submitted'
    | 'Clarification Requested'
    | 'Approved — Pending Allocation'
    | 'Allocated — Not Funded'
    | 'Execution In Progress'
    | 'Withdrawn'
    | 'Rejected';
  submittedDate: string;
  audit: { time: string; actor: string; event: string }[];
}

const PROGRAMMES: BufferProgramme[] = [
  {
    id: 'BBP-01',
    name: 'East Africa Trade Liquidity Buffer',
    jurisdictions: 'Kenya, Tanzania',
    eligibleAssets: 'Secured & partially secured export/trade receivables',
    excludedAssets: 'Disputed invoices, litigation pending >12m, unsecured consumer claims',
    maxPerCaseUsd: 500000,
    obligorCapUsd: 1200000,
    pricingMethod: 'Discounted face value (72%–78% indicative band)',
    validity: '2026-01-01 to 2027-06-30',
    status: 'Active',
    replenishmentRequired: true,
    replenishmentTerms: 'Subsequent debtor collections net of pre-approved expenses remitted monthly until buffer recovery threshold is met.',
    docsRequired: 'DRR snapshot, legal enforceability opinion, warehouse receipt proof',
    deskContact: 'East Africa Liquidity Desk · BoldFi Treasury',
  },
  {
    id: 'BBP-02',
    name: 'West Africa Bridge Recovery Buffer',
    jurisdictions: 'Ghana, Nigeria',
    eligibleAssets: 'Enforceable commercial invoices (>90 DPD, no active litigation)',
    excludedAssets: 'Related-party obligations, unverified oral acknowledgements',
    maxPerCaseUsd: 400000,
    obligorCapUsd: 900000,
    pricingMethod: 'Fixed haircut matrix per credit tier & ageing bucket',
    validity: '2026-04-01 to 2027-03-31',
    status: 'Limited Window',
    replenishmentRequired: false,
    replenishmentTerms: 'Non-replenishing outright bridge transfer.',
    docsRequired: 'DRR snapshot, assignment consent confirmation, demand log',
    deskContact: 'West Africa Buffer Desk · BoldFi Treasury',
  },
];

const INITIAL_SCREENING: ScreeningCase[] = [
  {
    caseId: 'RC-2026-0124',
    drrId: 'DRR-88210',
    debtor: 'Rift Valley Agro Ltd',
    programme: 'BBP-01',
    claimUsd: 438400,
    checks: [
      { label: 'Jurisdiction eligible (Kenya)', pass: true },
      { label: 'Within per-case cap ($500K)', pass: true },
      { label: 'No active debtor dispute', pass: true },
      { label: 'Transfer consent addendum filed', pass: false },
    ],
    outcome: SCREENING_OUTCOMES[1],
  },
  {
    caseId: 'RC-2026-0148',
    drrId: 'DRR-88601',
    debtor: 'Mombasa Grain Exports',
    programme: 'BBP-01',
    claimUsd: 223200,
    checks: [
      { label: 'Jurisdiction eligible (Tanzania)', pass: true },
      { label: 'Within per-case cap ($500K)', pass: true },
      { label: 'No active debtor dispute', pass: true },
      { label: 'DRR snapshot verified', pass: true },
    ],
    outcome: SCREENING_OUTCOMES[0],
  },
  {
    caseId: 'RC-2026-0134',
    drrId: 'DRR-88409',
    debtor: 'Accra Port Logistics Ltd',
    programme: 'BBP-02',
    claimUsd: 610000,
    checks: [
      { label: 'Jurisdiction eligible (Ghana)', pass: true },
      { label: 'Within per-case cap ($400K)', pass: false },
      { label: 'No active debtor dispute', pass: true },
    ],
    outcome: SCREENING_OUTCOMES[5],
  },
  {
    caseId: 'RC-2026-0141',
    drrId: 'DRR-88512',
    debtor: 'Copperbelt Processing Corp',
    programme: 'BBP-01',
    claimUsd: 158000,
    checks: [
      { label: 'Jurisdiction eligible', pass: false },
      { label: 'No active debtor dispute', pass: false },
    ],
    outcome: SCREENING_OUTCOMES[4],
  },
];

const INITIAL_REQUESTS: BufferRequest[] = [
  {
    id: 'BBR-301',
    programmeId: 'BBP-01',
    caseId: 'RC-2026-0124',
    drrId: 'DRR-88210',
    debtor: 'Rift Valley Agro Ltd',
    claimUsd: 438400,
    requestedUsd: 332000,
    disclosedAllocationUsd: 332000,
    pricingBasis: '75.7% of verified DRR principal + accrued',
    createdBy: 'S. Wanjiku',
    internalApprovalRef: 'APR-2026-091',
    justification: 'Faster liquidity bridge while Shimanzi collateral clearance completes.',
    status: 'Execution In Progress',
    submittedDate: '2026-12-15',
    audit: [
      { time: '2026-12-20', actor: 'BoldFi Treasury', event: 'Disclosed allocation of $332,000; handed to EXE-502' },
      { time: '2026-12-16', actor: 'Partner Approver', event: 'Approved internally (APR-2026-091)' },
    ],
  },
  {
    id: 'BBR-302',
    programmeId: 'BBP-01',
    caseId: 'RC-2026-0148',
    drrId: 'DRR-88601',
    debtor: 'Mombasa Grain Exports',
    claimUsd: 223200,
    requestedUsd: 165000,
    disclosedAllocationUsd: null,
    pricingBasis: '73.9% indicative buffer pricing',
    createdBy: 'A. Kamara',
    internalApprovalRef: 'APR-2026-104',
    justification: 'Short-term cash acceleration; debtor expected to repay within 6 months.',
    clarificationNote: 'Please confirm latest tax clearance filing receipt for cross-border assignment.',
    status: 'Clarification Requested',
    submittedDate: '2026-12-24',
    audit: [
      { time: '2026-12-25', actor: 'BoldFi Treasury', event: 'Requested tax clearance filing confirmation' },
      { time: '2026-12-24', actor: 'Partner Approver', event: 'Approved internally (APR-2026-104)' },
    ],
  },
  {
    id: 'BBR-303',
    programmeId: 'BBP-02',
    caseId: 'RC-2026-0129',
    drrId: 'DRR-88342',
    debtor: 'Savannah Freight Services',
    claimUsd: 197900,
    requestedUsd: 142000,
    disclosedAllocationUsd: null,
    pricingBasis: '71.7% fixed tier-B haircut',
    createdBy: 'T. Balogun',
    internalApprovalRef: 'Pending',
    justification: 'Contingency request if instalment #3 slips beyond grace period.',
    status: 'Internal Review',
    submittedDate: '2026-12-25',
    audit: [
      { time: '2026-12-25', actor: 'T. Balogun', event: 'Submitted to internal partner review queue' },
    ],
  },
];

const INITIAL_REPLENISHMENT = [
  { reportId: 'RPL-01', programme: 'BBP-01', ref: 'BBR-289 (Prior Closed)', collectedUsd: 148000, deductionsUsd: 9200, netRemittedUsd: 138800, payRef: 'SWIFT-KE-44021', status: 'Reconciled by BoldFi' },
  { reportId: 'RPL-02', programme: 'BBP-01', ref: 'BBR-301 (Active)', collectedUsd: 45000, deductionsUsd: 3100, netRemittedUsd: 41900, payRef: 'SWIFT-KE-48812', status: 'Declared — Pending Verification' },
];

export function BuybackBufferModule({
  activeRole,
  navigate,
}: {
  activeRole?: RoleId;
  navigate: (path: string) => void;
}) {
  const [tab, setTab] = useState<TabId>('overview');
  const [requests, setRequests] = useState<BufferRequest[]>(INITIAL_REQUESTS);
  const [screening, setScreening] = useState<ScreeningCase[]>(INITIAL_SCREENING);
  const [replenishments, setReplenishments] = useState(INITIAL_REPLENISHMENT);

  // Sheets & Modals
  const [progSheet, setProgSheet] = useState<BufferProgramme | null>(null);
  const [screenSheet, setScreenSheet] = useState<ScreeningCase | null>(null);
  const [reqSheet, setReqSheet] = useState<BufferRequest | null>(null);
  const [createOpen, setCreateOpen] = useState(false);
  const [replyTarget, setReplyTarget] = useState<BufferRequest | null>(null);
  const [replyText, setReplyText] = useState('');
  const [returnTarget, setReturnTarget] = useState<BufferRequest | null>(null);
  const [returnNote, setReturnNote] = useState('');
  const [withdrawTarget, setWithdrawTarget] = useState<BufferRequest | null>(null);
  const [withdrawReason, setWithdrawReason] = useState('');
  const [replOpen, setReplOpen] = useState(false);

  // Create form
  const [selectedProg, setSelectedProg] = useState('BBP-01');
  const [newCaseId, setNewCaseId] = useState('RC-2026-0148');
  const [newAmount, setNewAmount] = useState('160000');
  const [newJustification, setNewJustification] = useState('');
  const [newAck, setNewAck] = useState(false);

  // Replenishment form
  const [replRef, setReplRef] = useState('BBR-301 (Active)');
  const [replCollected, setReplCollected] = useState('25000');
  const [replDeductions, setReplDeductions] = useState('1500');
  const [replPayRef, setReplPayRef] = useState('');

  const canSubmit = canSubmitBuffer(activeRole);
  const chartData = useMemo(
    () => requests.map(r => ({
      id: r.id,
      requestedK: Math.round(r.requestedUsd / 1000),
      allocatedK: r.disclosedAllocationUsd ? Math.round(r.disclosedAllocationUsd / 1000) : 0,
    })),
    [requests],
  );

  const appendAudit = (r: BufferRequest, event: string, actor = 'Current User') => ({
    ...r,
    audit: [{ time: '2026-12-26 Just now', actor, event }, ...r.audit],
  });

  const handleCreate = (mode: 'Draft' | 'Internal Review') => {
    const matchCase = screening.find(c => c.caseId === newCaseId) ?? screening[0];
    const req: BufferRequest = {
      id: `BBR-${301 + requests.length}`,
      programmeId: selectedProg,
      caseId: matchCase.caseId,
      drrId: matchCase.drrId,
      debtor: matchCase.debtor,
      claimUsd: matchCase.claimUsd,
      requestedUsd: Number(newAmount) || 0,
      disclosedAllocationUsd: null,
      pricingBasis: 'Indicative — subject to BoldFi treasury review',
      createdBy: 'Current User',
      internalApprovalRef: 'Pending',
      justification: newJustification.trim() || 'Submitted via partner buffer screening desk.',
      status: mode,
      submittedDate: '2026-12-26',
      audit: [{ time: '2026-12-26 Just now', actor: 'Current User', event: `Created request as ${mode}` }],
    };
    setRequests(prev => [req, ...prev]);
    setCreateOpen(false);
    setNewJustification('');
    setNewAck(false);
    setTab(mode === 'Draft' ? 'requests' : 'pricing');
  };

  const handleApproveInternal = (id: string) => {
    setRequests(prev =>
      prev.map(r =>
        r.id === id && r.createdBy !== 'Current User'
          ? appendAudit({ ...r, status: 'Submitted', internalApprovalRef: `APR-2026-${Math.floor(110 + Math.random() * 80)}` }, 'Approved internally and transmitted to BoldFi treasury', 'Partner Approver')
          : r,
      ),
    );
  };

  const handleReturnInternal = () => {
    if (!returnTarget || !returnNote.trim()) return;
    setRequests(prev =>
      prev.map(r =>
        r.id === returnTarget.id
          ? appendAudit({ ...r, status: 'Returned Internally', returnNote: returnNote.trim() }, `Returned internally: ${returnNote.trim()}`, 'Partner Approver')
          : r,
      ),
    );
    setReturnTarget(null);
    setReturnNote('');
  };

  const handleClarifyReply = () => {
    if (!replyTarget || !replyText.trim()) return;
    setRequests(prev =>
      prev.map(r =>
        r.id === replyTarget.id
          ? appendAudit({ ...r, clarificationReply: replyText.trim(), status: 'Submitted' }, 'Responded to BoldFi treasury clarification')
          : r,
      ),
    );
    setReplyTarget(null);
    setReplyText('');
  };

  const handleWithdraw = () => {
    if (!withdrawTarget || !withdrawReason.trim()) return;
    setRequests(prev =>
      prev.map(r =>
        r.id === withdrawTarget.id
          ? appendAudit({ ...r, status: 'Withdrawn' }, `Withdrew request: ${withdrawReason.trim()}`)
          : r,
      ),
    );
    setWithdrawTarget(null);
    setWithdrawReason('');
  };

  const handleSubmitRepl = () => {
    const col = Number(replCollected) || 0;
    const ded = Number(replDeductions) || 0;
    setReplenishments(prev => [
      {
        reportId: `RPL-0${prev.length + 1}`,
        programme: 'BBP-01',
        ref: replRef,
        collectedUsd: col,
        deductionsUsd: ded,
        netRemittedUsd: Math.max(0, col - ded),
        payRef: replPayRef.trim() || `SWIFT-KE-${Math.floor(50000 + Math.random() * 9000)}`,
        status: 'Declared — Pending Verification',
      },
      ...prev,
    ]);
    setReplOpen(false);
    setReplPayRef('');
  };

  const activeReqSheet = reqSheet ? requests.find(r => r.id === reqSheet.id) ?? reqSheet : null;

  return (
    <div className={OVERVIEW_UI.shell}>
      <ModuleHero
        title="Buyback Buffer & Buffer Operations"
        description="Inspect read-only buffer programme rules, screen eligible cases rule-by-rule, submit justified buyback requests with maker-checker review, track disclosed allocations, and report conditional replenishment collections."
        actions={
          <>
            <Button size="sm" variant="outline" className="h-8 gap-1.5 bg-background/70 text-xs" onClick={() => navigate('/execution-transfer')}>
              Execution Transfer <ArrowUpRight className="size-3.5" />
            </Button>
            <Button size="sm" className="h-8 gap-1.5 text-xs shadow-sm" disabled={!canSubmit} onClick={() => setCreateOpen(true)}>
              <FilePlus2 className="size-3.5" /> New Buffer Request
            </Button>
          </>
        }
        notice={
          <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
            <ShieldAlert className="size-4 shrink-0 text-warning" />
            <span>
              <strong className="text-foreground">Treasury Governance Boundary:</strong>{' '}
              The Recovery Partner does not control buffer treasury capital or guarantee allocation. Request approval ≠ cash disbursement.
            </span>
          </div>
        }
      />

      <ModuleScopeStrip>
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex flex-wrap items-center gap-2">
            <Wallet className="size-4 text-primary" />
            <span className="font-semibold">Read-Only Programme Parameters</span>
            <Badge variant="outline" className="text-[10.5px]">2 Active Programmes</Badge>
            <Badge variant="outline" className="text-[10.5px]">No Unilateral Reserve Access</Badge>
          </div>
          <span className="text-muted-foreground">Replenishment reporting applies only where contractually required.</span>
        </div>
      </ModuleScopeStrip>

      <div className={OVERVIEW_UI.tabsShell}>
        <ModuleTabBar tabs={TABS} activeId={tab} onChange={setTab} layoutId="group-e-m22-tabs" />

        <div className={OVERVIEW_UI.tabBody}>
          {/* ── OVERVIEW ───────────────────────────────────────────────── */}
          {tab === 'overview' && (
            <>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                <KpiTile icon={Landmark} label="Programmes" value={PROGRAMMES.length} note="Read-only terms" tone="info" onClick={() => setTab('programmes')} />
                <KpiTile icon={FilePlus2} label="Active Requests" value={requests.length} note={`${requests.filter(r => r.status === 'Internal Review').length} internal review`} tone="info" />
                <KpiTile icon={MessageSquare} label="Clarifications" value={requests.filter(r => r.status === 'Clarification Requested').length} note="Query open" tone="warning" onClick={() => setTab('requests')} />
                <KpiTile icon={CheckCircle2} label="Disclosed Allocation" value={formatUsd(requests.reduce((s, r) => s + (r.disclosedAllocationUsd ?? 0), 0))} note="1 in execution" tone="success" onClick={() => setTab('allocation')} />
                <KpiTile icon={ClipboardCheck} label="Eligible Cases" value={screening.filter(c => c.outcome.startsWith('Eligible')).length} note="Screened pool" tone="success" />
                <KpiTile icon={AlertTriangle} label="Ineligible / Hold" value={screening.filter(c => !c.outcome.startsWith('Eligible') && !c.outcome.startsWith('Conditionally')).length} note="Policy / dispute gates" tone="warning" />
                <KpiTile icon={History} label="Replenished (YTD)" value={formatUsd(replenishments.reduce((s, l) => s + l.netRemittedUsd, 0))} note={`${replenishments.length} filings`} tone="success" onClick={() => setTab('replenishment')} />
                <KpiTile icon={Clock} label="Next Window" value="5 days" note="BBP-02 intake cutoff" tone="warning" />
              </div>

              <PanelCard icon={BarChart3} title="Requested vs Disclosed Allocation ($K)" description="Only BoldFi-disclosed allocation amounts appear below — internal treasury balances remain restricted">
                <div className="h-60">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={chartData} margin={{ top: 8, right: 12, left: -12, bottom: 4 }}>
                      <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.25} />
                      <XAxis dataKey="id" tick={{ fontSize: 11 }} />
                      <YAxis tick={{ fontSize: 11 }} />
                      <Tooltip formatter={v => `$${v ?? 0}K`} />
                      <Legend wrapperStyle={{ fontSize: 11 }} />
                      <Bar dataKey="requestedK" name="Requested" fill="#94a3b8" radius={[6, 6, 0, 0]} />
                      <Bar dataKey="allocatedK" name="Disclosed Allocation" fill="#0052ff" radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </PanelCard>
            </>
          )}

          {/* ── PROGRAMMES & SCREENING ─────────────────────────────────── */}
          {tab === 'programmes' && (
            <div className="space-y-4">
              <div className="grid gap-4 lg:grid-cols-2">
                {PROGRAMMES.map(p => (
                  <Card key={p.id} className="glass-card rounded-2xl border border-border/70 p-4 text-xs space-y-2.5">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="font-mono font-semibold text-primary">{p.id}</p>
                        <h3 className="text-sm font-semibold">{p.name}</h3>
                      </div>
                      <StatusPill status={p.status} />
                    </div>
                    <p className="text-muted-foreground"><strong className="text-foreground">Jurisdictions:</strong> {p.jurisdictions}</p>
                    <p className="text-muted-foreground"><strong className="text-foreground">Per-Case Cap:</strong> {formatUsd(p.maxPerCaseUsd)} · Obligor Cap: {formatUsd(p.obligorCapUsd)}</p>
                    <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                      <Badge variant="outline" className="text-[10.5px]">
                        {p.replenishmentRequired ? 'Replenishment Required' : 'Non-Replenishing'}
                      </Badge>
                      <Button size="xs" variant="outline" onClick={() => setProgSheet(p)}>Programme Details</Button>
                    </div>
                  </Card>
                ))}
              </div>

              <PanelCard icon={ShieldCheck} title="Eligible Case Screening Matrix" description={`Evaluates cases across ${SCREENING_OUTCOMES.length} standardised screening outcomes`}>
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Case / DRR</TableHead>
                        <TableHead>Debtor</TableHead>
                        <TableHead>Programme</TableHead>
                        <TableHead>Claim Value</TableHead>
                        <TableHead>Screening Outcome</TableHead>
                        <TableHead className="text-right">Action</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {screening.map(c => (
                        <TableRow key={c.caseId}>
                          <TableCell className="text-xs font-mono font-semibold text-primary">{c.caseId} · {c.drrId}</TableCell>
                          <TableCell className="text-xs font-medium">{c.debtor}</TableCell>
                          <TableCell className="text-xs font-mono">{c.programme}</TableCell>
                          <TableCell className="text-xs tabular-nums">{formatUsd(c.claimUsd)}</TableCell>
                          <TableCell><StatusPill status={c.outcome} /></TableCell>
                          <TableCell className="text-right">
                            <Button size="xs" variant="outline" onClick={() => setScreenSheet(c)}>Checklist</Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </PanelCard>
            </div>
          )}

          {/* ── REQUESTS & JUSTIFICATION ───────────────────────────────── */}
          {tab === 'requests' && (
            <div className="grid gap-3">
              {requests.map(r => (
                <Card key={r.id} className="glass-card rounded-2xl border border-border/70 p-4 text-xs">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono font-semibold text-primary">{r.id}</span>
                        <span className="text-sm font-semibold">{r.debtor}</span>
                        <StatusPill status={r.status} />
                      </div>
                      <p className="mt-1 text-muted-foreground">
                        {r.programmeId} · {r.caseId} / {r.drrId} · Submitted {r.submittedDate} · Requested <strong className="text-primary tabular-nums">{formatUsd(r.requestedUsd)}</strong>
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <Button size="xs" variant="outline" className="gap-1" onClick={() => setReqSheet(r)}>
                        <Eye className="size-3" /> Details
                      </Button>
                      {r.status === 'Clarification Requested' && (
                        <Button size="xs" className="gap-1" onClick={() => { setReplyTarget(r); setReplyText(''); }}>
                          <MessageSquare className="size-3" /> Respond
                        </Button>
                      )}
                      {r.status === 'Returned Internally' && (
                        <Button size="xs" variant="outline" className="gap-1" onClick={() => setRequests(prev => prev.map(x => (x.id === r.id ? appendAudit({ ...x, status: 'Internal Review' }, 'Resubmitted to internal review') : x)))}>
                          <RotateCcw className="size-3" /> Resubmit
                        </Button>
                      )}
                      {r.status !== 'Execution In Progress' && r.status !== 'Withdrawn' && (
                        <Button size="xs" variant="ghost" className="text-destructive" onClick={() => { setWithdrawTarget(r); setWithdrawReason(''); }}>
                          <XCircle className="size-3.5" />
                        </Button>
                      )}
                    </div>
                  </div>
                  <p className="mt-2.5 rounded-lg border border-border/50 bg-background/55 px-3 py-2 text-muted-foreground">
                    <strong className="text-foreground">Justification:</strong> {r.justification}
                  </p>
                  {r.clarificationNote && (
                    <div className="mt-2 rounded-lg border border-warning/30 bg-warning/5 p-2.5">
                      <p className="font-semibold text-warning">BoldFi Treasury Query</p>
                      <p className="text-muted-foreground">{r.clarificationNote}</p>
                      {r.clarificationReply && <p className="mt-1 border-t border-warning/20 pt-1 text-foreground"><strong>Reply:</strong> {r.clarificationReply}</p>}
                    </div>
                  )}
                  {r.returnNote && (
                    <div className="mt-2 rounded-lg border border-destructive/25 bg-destructive/5 px-3 py-2 text-destructive">
                      <strong>Internal Return Note:</strong> {r.returnNote}
                    </div>
                  )}
                </Card>
              ))}
            </div>
          )}

          {/* ── PRICING & REVIEW ───────────────────────────────────────── */}
          {tab === 'pricing' && (
            <PanelCard icon={ClipboardCheck} title="Pricing Terms & Maker-Checker Review Queue" description="Creator cannot self-approve — independent partner approval precedes BoldFi submission">
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Request</TableHead>
                      <TableHead>Pricing Breakdown</TableHead>
                      <TableHead>Requested / % Claim</TableHead>
                      <TableHead>Creator / Ref</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="text-right">Action</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {requests.map(r => {
                      const pct = r.claimUsd > 0 ? ((r.requestedUsd / r.claimUsd) * 100).toFixed(1) : '0.0';
                      const isSelf = r.createdBy === 'Current User';
                      return (
                        <TableRow key={r.id}>
                          <TableCell className="text-xs">
                            <div className="font-mono font-semibold text-primary">{r.id}</div>
                            <div className="text-[11px] text-muted-foreground">{r.debtor}</div>
                          </TableCell>
                          <TableCell className="text-xs">{r.pricingBasis}</TableCell>
                          <TableCell className="text-xs font-semibold tabular-nums">
                            {formatUsd(r.requestedUsd)} <span className="font-normal text-muted-foreground">({pct}%)</span>
                          </TableCell>
                          <TableCell className="text-xs">
                            <div>{r.createdBy}</div>
                            <div className="font-mono text-[10.5px] text-muted-foreground">{r.internalApprovalRef}</div>
                          </TableCell>
                          <TableCell><StatusPill status={r.status} /></TableCell>
                          <TableCell className="text-right">
                            {r.status === 'Internal Review' ? (
                              <div className="flex justify-end gap-1.5">
                                <Button size="xs" variant="outline" disabled={isSelf} onClick={() => { setReturnTarget(r); setReturnNote(''); }}>Return</Button>
                                <Button size="xs" disabled={isSelf} title={isSelf ? 'Creator cannot self-approve' : undefined} onClick={() => handleApproveInternal(r.id)}>
                                  {isSelf ? 'Self-Lock' : 'Approve'}
                                </Button>
                              </div>
                            ) : (
                              <span className="text-[11px] text-muted-foreground">—</span>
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

          {/* ── ALLOCATION & EXECUTION ─────────────────────────────────── */}
          {tab === 'allocation' && (
            <PanelCard icon={Wallet} title="Disclosed Allocation Status & Execution Hand-off" description="Approval ≠ allocation ≠ funding — execution coordinates via formal settlement and transfer controls">
              <div className="space-y-3">
                {requests.map(r => (
                  <div key={r.id} className="rounded-xl border border-border/60 bg-background/55 p-4 text-xs">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono font-semibold text-primary">{r.id}</span>
                          <span className="font-semibold">{r.debtor}</span>
                          <StatusPill status={r.status} />
                        </div>
                        <p className="mt-1 text-muted-foreground">
                          Disclosed allocation:{' '}
                          <strong className="text-foreground tabular-nums">
                            {r.disclosedAllocationUsd !== null ? formatUsd(r.disclosedAllocationUsd) : 'Pending BoldFi disclosure'}
                          </strong>
                        </p>
                      </div>
                      {r.status === 'Execution In Progress' && (
                        <Button size="xs" className="gap-1" onClick={() => navigate('/execution-transfer')}>
                          Coordinate Transfer (EXE-502) <ArrowUpRight className="size-3" />
                        </Button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </PanelCard>
          )}

          {/* ── REPLENISHMENT & HISTORY ────────────────────────────────── */}
          {tab === 'replenishment' && (
            <PanelCard
              icon={History}
              title="Replenishment & Post-Recovery Reporting"
              description="Submit subsequent collection declarations where programme agreements require replenishment"
              action={
                <Button size="xs" className="gap-1" onClick={() => setReplOpen(true)}>
                  <FilePlus2 className="size-3" /> Submit Collection Report
                </Button>
              }
            >
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Report ID</TableHead>
                      <TableHead>Programme / Ref</TableHead>
                      <TableHead>Collected</TableHead>
                      <TableHead>Deductions</TableHead>
                      <TableHead>Net Remitted</TableHead>
                      <TableHead>Payment Ref</TableHead>
                      <TableHead>Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {replenishments.map(l => (
                      <TableRow key={l.reportId}>
                        <TableCell className="font-mono text-xs font-semibold text-primary">{l.reportId}</TableCell>
                        <TableCell className="text-xs">{l.programme} · {l.ref}</TableCell>
                        <TableCell className="text-xs tabular-nums">{formatUsd(l.collectedUsd)}</TableCell>
                        <TableCell className="text-xs tabular-nums">{formatUsd(l.deductionsUsd)}</TableCell>
                        <TableCell className="text-xs font-semibold tabular-nums">{formatUsd(l.netRemittedUsd)}</TableCell>
                        <TableCell className="font-mono text-[11px]">{l.payRef}</TableCell>
                        <TableCell><StatusPill status={l.status} /></TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </PanelCard>
          )}
        </div>
      </div>

      {/* Programme Detail Sheet */}
      <Sheet open={Boolean(progSheet)} onOpenChange={open => !open && setProgSheet(null)}>
        <SheetContent className="sm:max-w-md overflow-y-auto">
          {progSheet && (
            <>
              <SheetHeader>
                <SheetTitle>{progSheet.id} — {progSheet.name}</SheetTitle>
                <SheetDescription>{progSheet.validity} · Read-only parameters</SheetDescription>
              </SheetHeader>
              <div className="mt-5 space-y-3 text-xs rounded-xl border border-border/60 bg-muted/25 p-3.5">
                <p><strong>Jurisdictions:</strong> {progSheet.jurisdictions}</p>
                <p><strong>Eligible Assets:</strong> {progSheet.eligibleAssets}</p>
                <p><strong>Excluded Assets:</strong> {progSheet.excludedAssets}</p>
                <p><strong>Pricing Method:</strong> {progSheet.pricingMethod}</p>
                <p><strong>Limits:</strong> {formatUsd(progSheet.maxPerCaseUsd)} per case / {formatUsd(progSheet.obligorCapUsd)} obligor cap</p>
                <p><strong>Required Docs:</strong> {progSheet.docsRequired}</p>
                <p><strong>Replenishment:</strong> {progSheet.replenishmentTerms}</p>
                <p><strong>Desk Contact:</strong> {progSheet.deskContact}</p>
              </div>
            </>
          )}
        </SheetContent>
      </Sheet>

      {/* Screening Checklist Sheet */}
      <Sheet open={Boolean(screenSheet)} onOpenChange={open => !open && setScreenSheet(null)}>
        <SheetContent className="sm:max-w-md overflow-y-auto">
          {screenSheet && (
            <>
              <SheetHeader>
                <SheetTitle>Screening Checklist — {screenSheet.caseId}</SheetTitle>
                <SheetDescription>{screenSheet.debtor} · {screenSheet.programme}</SheetDescription>
              </SheetHeader>
              <div className="mt-5 space-y-3 text-xs">
                {screenSheet.checks.map(ch => (
                  <div key={ch.label} className="flex items-center justify-between rounded-lg border border-border/60 bg-background/60 px-3 py-2">
                    <span>{ch.label}</span>
                    <StatusPill status={ch.pass ? 'Pass' : 'Flagged'} />
                  </div>
                ))}
                <div className="space-y-1 pt-2">
                  <Label className="text-xs">Update Screening Outcome</Label>
                  <Select
                    value={screenSheet.outcome}
                    onValueChange={v => {
                      const out = v as (typeof SCREENING_OUTCOMES)[number];
                      setScreening(prev => prev.map(x => (x.caseId === screenSheet.caseId ? { ...x, outcome: out } : x)));
                      setScreenSheet({ ...screenSheet, outcome: out });
                    }}
                  >
                    <SelectTrigger className="h-9 text-xs"><SelectValue /></SelectTrigger>
                    <SelectContent>{SCREENING_OUTCOMES.map(o => <SelectItem key={o} value={o} className="text-xs">{o}</SelectItem>)}</SelectContent>
                  </Select>
                </div>
              </div>
            </>
          )}
        </SheetContent>
      </Sheet>

      {/* Request Detail Sheet */}
      <Sheet open={Boolean(activeReqSheet)} onOpenChange={open => !open && setReqSheet(null)}>
        <SheetContent className="sm:max-w-md overflow-y-auto">
          {activeReqSheet && (
            <>
              <SheetHeader>
                <SheetTitle>{activeReqSheet.id} — {activeReqSheet.debtor}</SheetTitle>
                <SheetDescription>{activeReqSheet.programmeId} · {activeReqSheet.caseId}</SheetDescription>
              </SheetHeader>
              <div className="mt-5 space-y-4 text-xs">
                <LifecycleStepper sequence={BUFFER_LIFECYCLE} current={activeReqSheet.status} />
                <div className="space-y-2">
                  <p className="text-[11px] font-semibold tracking-wide text-muted-foreground uppercase">Audit Trail</p>
                  {activeReqSheet.audit.map((a, i) => (
                    <div key={i} className="rounded-lg border border-border/50 bg-background/60 p-2.5">
                      <p className="font-medium">{a.event}</p>
                      <p className="text-[10.5px] text-muted-foreground">{a.actor} · {a.time}</p>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}
        </SheetContent>
      </Sheet>

      {/* New Buffer Request Modal */}
      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Submit Buyback Buffer Request</DialogTitle>
            <DialogDescription>Save as Draft or route to internal partner maker-checker review.</DialogDescription>
          </DialogHeader>
          <div className="space-y-3 text-xs">
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1">
                <Label className="text-xs">Programme</Label>
                <Select value={selectedProg} onValueChange={setSelectedProg}>
                  <SelectTrigger className="h-9 text-xs"><SelectValue /></SelectTrigger>
                  <SelectContent>{PROGRAMMES.map(p => <SelectItem key={p.id} value={p.id} className="text-xs">{p.id} · {p.name}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div className="space-y-1">
                <Label className="text-xs">Eligible Case</Label>
                <Select value={newCaseId} onValueChange={setNewCaseId}>
                  <SelectTrigger className="h-9 text-xs"><SelectValue /></SelectTrigger>
                  <SelectContent>{screening.map(c => <SelectItem key={c.caseId} value={c.caseId} className="text-xs">{c.caseId} · {c.debtor}</SelectItem>)}</SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-1">
              <Label className="text-xs">Requested Buyback Amount (USD)</Label>
              <Input type="number" value={newAmount} onChange={e => setNewAmount(e.target.value)} className="h-9 text-xs" />
            </div>
            <Textarea rows={3} value={newJustification} onChange={e => setNewJustification(e.target.value)} placeholder="Outline expected recovery timeline and justification..." className="text-xs" />
            <label className="flex items-start gap-2 rounded-lg border border-border/60 bg-muted/30 p-2.5">
              <Checkbox checked={newAck} onCheckedChange={v => setNewAck(Boolean(v))} className="mt-0.5" />
              <span className="text-[11px] text-muted-foreground">I acknowledge buyback requests do not guarantee treasury allocation or immediate funding.</span>
            </label>
          </div>
          <DialogFooter className="gap-2">
            <Button variant="outline" size="sm" onClick={() => handleCreate('Draft')}>Save Draft</Button>
            <Button size="sm" disabled={!newAck} onClick={() => handleCreate('Internal Review')}>Submit to Review</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Submit Replenishment Report Modal */}
      <Dialog open={replOpen} onOpenChange={setReplOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Submit Replenishment Collection Report</DialogTitle>
            <DialogDescription>Declarations remain pending until reconciled by BoldFi financial operations.</DialogDescription>
          </DialogHeader>
          <div className="space-y-3 text-xs">
            <div className="space-y-1">
              <Label className="text-xs">Buffer Request Reference</Label>
              <Input value={replRef} onChange={e => setReplRef(e.target.value)} className="h-9 text-xs" />
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1">
                <Label className="text-xs">Gross Collected ($)</Label>
                <Input type="number" value={replCollected} onChange={e => setReplCollected(e.target.value)} className="h-9 text-xs" />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">Approved Deductions ($)</Label>
                <Input type="number" value={replDeductions} onChange={e => setReplDeductions(e.target.value)} className="h-9 text-xs" />
              </div>
            </div>
            <div className="space-y-1">
              <Label className="text-xs">Bank Payment Reference</Label>
              <Input value={replPayRef} onChange={e => setReplPayRef(e.target.value)} placeholder="e.g., SWIFT-KE-55019" className="h-9 text-xs font-mono" />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" size="sm" onClick={() => setReplOpen(false)}>Cancel</Button>
            <Button size="sm" onClick={handleSubmitRepl}>Declare Collection</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Clarification / Return / Withdraw Dialogs */}
      <Dialog open={Boolean(replyTarget)} onOpenChange={open => !open && setReplyTarget(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Reply to BoldFi Query ({replyTarget?.id})</DialogTitle>
            <DialogDescription>{replyTarget?.clarificationNote}</DialogDescription>
          </DialogHeader>
          <Textarea rows={3} value={replyText} onChange={e => setReplyText(e.target.value)} className="text-xs" />
          <DialogFooter>
            <Button variant="outline" size="sm" onClick={() => setReplyTarget(null)}>Cancel</Button>
            <Button size="sm" disabled={!replyText.trim()} onClick={handleClarifyReply}>Send Reply</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={Boolean(returnTarget)} onOpenChange={open => !open && setReturnTarget(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Return Buffer Request ({returnTarget?.id})</DialogTitle>
          </DialogHeader>
          <Textarea rows={3} value={returnNote} onChange={e => setReturnNote(e.target.value)} placeholder="Correction required..." className="text-xs" />
          <DialogFooter>
            <Button variant="outline" size="sm" onClick={() => setReturnTarget(null)}>Cancel</Button>
            <Button size="sm" disabled={!returnNote.trim()} onClick={handleReturnInternal}>Return Request</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={Boolean(withdrawTarget)} onOpenChange={open => !open && setWithdrawTarget(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Withdraw Request ({withdrawTarget?.id})</DialogTitle>
          </DialogHeader>
          <Textarea rows={3} value={withdrawReason} onChange={e => setWithdrawReason(e.target.value)} placeholder="Reason for withdrawal..." className="text-xs" />
          <DialogFooter>
            <Button variant="outline" size="sm" onClick={() => setWithdrawTarget(null)}>Cancel</Button>
            <Button size="sm" variant="destructive" disabled={!withdrawReason.trim()} onClick={handleWithdraw}>Confirm Withdrawal</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
