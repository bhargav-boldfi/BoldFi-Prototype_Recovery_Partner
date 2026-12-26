import { useState } from 'react';
import { toast } from 'sonner';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  AlertTriangle,
  Calculator,
  CheckCircle2,
  FileSignature,
  Handshake,
  LayoutDashboard,
  Lock,
  Plus,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react';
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
import { formatUsd, isReadOnlyRole } from '../group-c/group-c-data';
import {
  KpiTile,
  ModuleHero,
  ModuleTabBar,
  OVERVIEW_UI,
  PanelCard,
  StatusPill,
} from '../kit';
import { CaseContextStrip, canApproveSettlement, getCaseAndMandate } from './group-d-data';

type RnsTabId = 'overview' | 'proposals' | 'compare' | 'negotiations' | 'approvals' | 'monitoring';

const RNS_TABS = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'proposals', label: 'Requests & Proposals', icon: Handshake },
  { id: 'compare', label: 'Calculate & Compare', icon: Calculator },
  { id: 'negotiations', label: 'Counteroffers', icon: FileSignature },
  { id: 'approvals', label: 'Approvals & Agreements', icon: ShieldCheck },
  { id: 'monitoring', label: 'Defaults & Closure', icon: AlertTriangle },
] as const;

const PROPOSAL_TYPES = [
  'Full and final lump-sum settlement',
  'Partial lump-sum settlement',
  'Instalment settlement',
  'Restructured repayment',
  'Conditional settlement',
  'Other approved arrangement',
];

const DELEGATED_DISCOUNT_LIMIT_PCT = 10;

const PIPELINE_SERIES = [
  { stage: 'Requests', amountK: 640 },
  { stage: 'Proposals', amountK: 855 },
  { stage: 'Counteroffers', amountK: 325 },
  { stage: 'Approved', amountK: 198 },
];

interface SettlementProposal {
  id: string;
  version: string;
  caseId: string;
  type: string;
  claimSnapshot: number;
  proposedAmount: number;
  discountPct: number;
  paymentDate: string;
  createdBy: string;
  withinAuthority: boolean;
  status: 'Draft' | 'Pending Approval' | 'Approved' | 'Issued' | 'Counteroffered' | 'Escalated to BoldFi' | 'Rejected';
}

const INITIAL_REQUESTS = [
  { id: 'SRQ-101', caseId: 'RC-2026-0124', requestedAmt: 330000, urgency: 'High', reason: 'Seasonal harvest cash-flow squeeze', status: 'Assessed' },
  { id: 'SRQ-102', caseId: 'RC-2026-0134', requestedAmt: 480000, urgency: 'Elevated', reason: 'Demurrage offset & port delay', status: 'Under Review' },
];

const INITIAL_PROPOSALS: SettlementProposal[] = [
  { id: 'STL-601', version: 'v1.2', caseId: 'RC-2026-0124', type: 'Instalment settlement', claimSnapshot: 393400, proposedAmount: 360000, discountPct: 8.5, paymentDate: '2027-03-31', createdBy: 'S. Wanjiku', withinAuthority: true, status: 'Pending Approval' },
  { id: 'STL-602', version: 'v1.0', caseId: 'RC-2026-0134', type: 'Partial lump-sum settlement', claimSnapshot: 639500, proposedAmount: 495000, discountPct: 22.6, paymentDate: '2027-02-15', createdBy: 'K. Mensah', withinAuthority: false, status: 'Escalated to BoldFi' },
  { id: 'STL-603', version: 'v2.0', caseId: 'RC-2026-0129', type: 'Restructured repayment', claimSnapshot: 197900, proposedAmount: 197900, discountPct: 0, paymentDate: '2027-01-24', createdBy: 'T. Balogun', withinAuthority: true, status: 'Approved' },
];

export function NegotiationsSettlementsModule({
  activeRole,
  navigate,
}: {
  activeRole?: RoleId;
  navigate?: (path: string) => void;
}) {
  const readOnly = isReadOnlyRole(activeRole);
  const currentActorLabel = activeRole === 'case-manager' ? 'S. Wanjiku' : 'Ops Reviewer';
  const [activeTab, setActiveTab] = useState<RnsTabId>('overview');
  const [selectedCaseId, setSelectedCaseId] = useState('RC-2026-0124');
  const [requests, setRequests] = useState(INITIAL_REQUESTS);
  const [proposals, setProposals] = useState(INITIAL_PROPOSALS);
  const [counteroffers, setCounteroffers] = useState([
    { id: 'COF-101', proposalId: 'STL-601', debtorOffer: 325000, originalOffer: 360000, discountPct: 17.4, date: '2026-12-23', justification: 'Seasonal cash flow compression until Q1 harvest.', status: 'Under Review' },
  ]);
  const [agreements] = useState([
    { id: 'AGR-901', proposalId: 'STL-603', caseId: 'RC-2026-0129', version: 'v2.0 (Locked)', amount: 197900, effectiveDate: '2026-11-05', nextDue: '2027-01-24', status: 'Executed' },
  ]);
  const [closureChecks, setClosureChecks] = useState([true, true, false, false]);

  // Dialogs
  const [createOpen, setCreateOpen] = useState(false);
  const [requestOpen, setRequestOpen] = useState(false);
  const [counterOpen, setCounterOpen] = useState(false);
  const [defaultOpen, setDefaultOpen] = useState(false);

  const [pType, setPType] = useState(PROPOSAL_TYPES[0]);
  const [pAmt, setPAmt] = useState('350000');
  const [pDate, setPDate] = useState('2027-02-28');
  const [pTerms, setPTerms] = useState('');
  const [rqAmt, setRqAmt] = useState('310000');
  const [rqReason, setRqReason] = useState('');
  const [cfAmt, setCfAmt] = useState('340000');
  const [cfNote, setCfNote] = useState('');
  const [dfNote, setDfNote] = useState('');

  const { caseItem } = getCaseAndMandate(selectedCaseId);
  const claimSnapshot = caseItem.principalUsd + caseItem.accruedUsd - caseItem.recoveredUsd;
  const parsedAmt = Math.max(0, Number(pAmt) || 0);
  const liveDiscountPct = Math.max(0, Math.round(((claimSnapshot - parsedAmt) / Math.max(1, claimSnapshot)) * 1000) / 10);
  const withinDelegated = liveDiscountPct <= DELEGATED_DISCOUNT_LIMIT_PCT;

  const compareChart = [
    { scenario: 'Full Claim', gross: Math.round(claimSnapshot / 1000), net: Math.round((claimSnapshot - 12000) / 1000) },
    { scenario: 'Lump-Sum', gross: Math.round((claimSnapshot * 0.88) / 1000), net: Math.round((claimSnapshot * 0.88 - 3200) / 1000) },
    { scenario: 'Instalment', gross: Math.round((claimSnapshot * 0.94) / 1000), net: Math.round((claimSnapshot * 0.94 - 4500) / 1000) },
    { scenario: 'Legal Rec.', gross: Math.round((claimSnapshot * 0.82) / 1000), net: Math.round((claimSnapshot * 0.82 - 24000) / 1000) },
  ];

  const handleApproveProposal = (p: SettlementProposal) => {
    if (!p.withinAuthority) {
      toast.error(`Discount (${p.discountPct}%) exceeds delegated limit (${DELEGATED_DISCOUNT_LIMIT_PCT}%). Escalate to BoldFi.`);
      return;
    }
    if (p.createdBy === currentActorLabel) {
      toast.error('Maker-checker control: proposal creator cannot approve their own proposal.');
      return;
    }
    if (!canApproveSettlement(activeRole)) {
      toast.error('Approval requires Partner Admin or Recovery Ops Manager role.');
      return;
    }
    setProposals(prev => prev.map(x => (x.id === p.id ? { ...x, status: 'Approved' } : x)));
    toast.success(`Proposal ${p.id} approved for agreement preparation.`);
  };

  return (
    <div className={OVERVIEW_UI.shell}>
      <ModuleHero
        title="Recovery Negotiations & Settlements"
        description="Negotiation overview, settlement request intake, eligibility assessment, scenario comparison, counteroffer tracking, maker-checker approvals, version-locked agreements, default handling, and closure."
        actions={
          <>
            <Button size="sm" variant="outline" className="h-8 gap-1.5 bg-background/80 text-xs" disabled={readOnly} onClick={() => setRequestOpen(true)}>
              <Plus className="size-3.5" /> Register Request
            </Button>
            <Button size="sm" className="h-8 gap-1.5 text-xs shadow-sm" disabled={readOnly} onClick={() => setCreateOpen(true)}>
              <Handshake className="size-3.5" /> Create Proposal
            </Button>
          </>
        }
        notice={
          <div className="flex items-start gap-2.5 text-xs text-muted-foreground">
            <Lock className="mt-0.5 size-4 shrink-0 text-primary" />
            <p className="leading-relaxed">
              <span className="font-semibold text-foreground">Delegated Authority &amp; Maker-Checker:</span> Discounts above <span className="font-semibold text-foreground">{DELEGATED_DISCOUNT_LIMIT_PCT}%</span> escalate automatically to BoldFi, and creators cannot approve their own proposals.
            </p>
          </div>
        }
      />

      <CaseContextStrip selectedCaseId={selectedCaseId} onCaseChange={setSelectedCaseId} navigate={navigate} />

      <div className={OVERVIEW_UI.tabsShell}>
        <ModuleTabBar tabs={RNS_TABS} activeId={activeTab} onChange={setActiveTab} layoutId="rns-tab-pill" />

        <div className={OVERVIEW_UI.tabBody}>
          {activeTab === 'overview' && (
            <div className="flex flex-col gap-5">
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-8">
                <KpiTile icon={Handshake} label="Active Proposals" value={proposals.length} note="In pipeline" tone="info" />
                <KpiTile icon={Plus} label="Requests In" value={requests.length} note="Debtor initiated" tone="info" />
                <KpiTile icon={ShieldAlert} label="Escalated" value={proposals.filter(p => !p.withinAuthority).length} note={`> ${DELEGATED_DISCOUNT_LIMIT_PCT}% discount`} tone="warning" />
                <KpiTile icon={FileSignature} label="Counteroffers" value={counteroffers.length} note="Under review" tone="warning" />
                <KpiTile icon={Lock} label="Executed" value={agreements.length} note="Version-locked" tone="success" />
                <KpiTile icon={AlertTriangle} label="Defaults" value="0" note="Active monitoring" tone="success" />
                <KpiTile icon={Calculator} label="Proposed Total" value={formatUsd(proposals.reduce((s, p) => s + p.proposedAmount, 0))} note="Gross value" tone="info" />
                <KpiTile icon={CheckCircle2} label="Avg Approval" value="1.8 days" note="Maker-checker SLA" tone="success" />
              </div>

              <div className="grid gap-5 lg:grid-cols-2">
                <PanelCard icon={Handshake} title="Settlement Pipeline Value ($K)" description="Current exposure across requests, proposals, counteroffers, and executed agreements">
                  <div className="h-60 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={PIPELINE_SERIES} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
                        <XAxis dataKey="stage" tick={{ fontSize: 11 }} />
                        <YAxis tickFormatter={v => `$${v}K`} tick={{ fontSize: 10 }} />
                        <Tooltip formatter={v => `$${v}K`} />
                        <Bar dataKey="amountK" name="Value ($K)" fill="var(--chart-1)" radius={[6, 6, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </PanelCard>

                <PanelCard icon={ShieldCheck} title="Eligibility Summary — Selected Case" description={`Snapshot anchored to ${caseItem.drrId}`}>
                  <div className="space-y-2 text-xs">
                    {[
                      ['Authoritative Claim Base', formatUsd(claimSnapshot)],
                      ['Delegated Discount Limit', `${DELEGATED_DISCOUNT_LIMIT_PCT}% (${formatUsd(Math.round(claimSnapshot * 0.9))} floor)`],
                      ['Open Disputes', caseItem.disputedUsd > 0 ? formatUsd(caseItem.disputedUsd) : 'None'],
                      ['Recommended Settlement Range', `${formatUsd(Math.round(claimSnapshot * 0.88))} – ${formatUsd(Math.round(claimSnapshot * 0.96))}`],
                    ].map(([k, v]) => (
                      <div key={k} className="flex justify-between rounded-xl border border-border/60 bg-background/60 p-3">
                        <span className="text-muted-foreground">{k}</span>
                        <span className="font-semibold tabular-nums">{v}</span>
                      </div>
                    ))}
                  </div>
                </PanelCard>
              </div>
            </div>
          )}

          {activeTab === 'proposals' && (
            <div className="flex flex-col gap-5">
              <PanelCard icon={Plus} title="Settlement Request Register" description="Debtor settlement requests logged for eligibility review" action={<Button size="xs" disabled={readOnly} onClick={() => setRequestOpen(true)}><Plus className="size-3" /> Add Request</Button>} bodyClassName="p-0">
                <Table>
                  <TableHeader><TableRow><TableHead>Request</TableHead><TableHead>Case</TableHead><TableHead className="text-right">Requested Amount</TableHead><TableHead>Urgency</TableHead><TableHead>Reason</TableHead><TableHead>Status</TableHead></TableRow></TableHeader>
                  <TableBody>
                    {requests.map(r => (
                      <TableRow key={r.id}>
                        <TableCell className="font-mono text-xs font-semibold text-primary">{r.id}</TableCell>
                        <TableCell className="font-mono text-xs">{r.caseId}</TableCell>
                        <TableCell className="text-right text-xs font-semibold tabular-nums">{formatUsd(r.requestedAmt)}</TableCell>
                        <TableCell><StatusPill status={r.urgency} /></TableCell>
                        <TableCell className="text-xs text-muted-foreground">{r.reason}</TableCell>
                        <TableCell><StatusPill status={r.status} /></TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </PanelCard>

              <PanelCard icon={Handshake} title="Settlement Proposal Register" description="Proposals anchored to verified claim snapshots" action={<Button size="xs" disabled={readOnly} onClick={() => setCreateOpen(true)}><Plus className="size-3" /> Create</Button>} bodyClassName="p-0">
                <Table>
                  <TableHeader><TableRow><TableHead>Proposal</TableHead><TableHead>Case</TableHead><TableHead>Type</TableHead><TableHead className="text-right">Proposed / Claim</TableHead><TableHead className="text-right">Discount</TableHead><TableHead>Authority</TableHead><TableHead>Status</TableHead></TableRow></TableHeader>
                  <TableBody>
                    {proposals.map(p => (
                      <TableRow key={p.id}>
                        <TableCell><p className="font-mono text-xs font-semibold text-primary">{p.id} ({p.version})</p><p className="text-[10.5px] text-muted-foreground">By {p.createdBy}</p></TableCell>
                        <TableCell className="font-mono text-xs">{p.caseId}</TableCell>
                        <TableCell className="text-xs">{p.type}</TableCell>
                        <TableCell className="text-right text-xs tabular-nums"><span className="font-semibold">{formatUsd(p.proposedAmount)}</span><span className="block text-[10.5px] text-muted-foreground">of {formatUsd(p.claimSnapshot)}</span></TableCell>
                        <TableCell className="text-right text-xs font-semibold tabular-nums">{p.discountPct}%</TableCell>
                        <TableCell><StatusPill status={p.withinAuthority ? 'Within Limit' : 'BoldFi Approval'} tone={p.withinAuthority ? 'success' : 'warning'} /></TableCell>
                        <TableCell><StatusPill status={p.status} /></TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </PanelCard>
            </div>
          )}

          {activeTab === 'compare' && (
            <PanelCard icon={Calculator} title={`Scenario Net Recovery Comparison — ${caseItem.id} ($K)`} description="Calculated from verified claim snapshot minus estimated costs">
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={compareChart} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
                    <XAxis dataKey="scenario" tick={{ fontSize: 11 }} />
                    <YAxis tickFormatter={v => `$${v}K`} tick={{ fontSize: 10 }} />
                    <Tooltip formatter={v => `$${v}K`} />
                    <Bar dataKey="gross" name="Gross ($K)" fill="var(--chart-2)" radius={[6, 6, 0, 0]} />
                    <Bar dataKey="net" name="Net After Costs ($K)" fill="var(--chart-1)" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </PanelCard>
          )}

          {activeTab === 'negotiations' && (
            <PanelCard icon={FileSignature} title="Debtor Counteroffer Register" description="Log and evaluate debtor counteroffers against issued terms" action={<Button size="xs" disabled={readOnly} onClick={() => setCounterOpen(true)}><Plus className="size-3" /> Register Counteroffer</Button>} bodyClassName="p-0">
              <Table>
                <TableHeader><TableRow><TableHead>Counteroffer</TableHead><TableHead className="text-right">Original</TableHead><TableHead className="text-right">Debtor Offer</TableHead><TableHead className="text-right">Discount</TableHead><TableHead>Justification</TableHead><TableHead>Status</TableHead></TableRow></TableHeader>
                <TableBody>
                  {counteroffers.map(c => (
                    <TableRow key={c.id}>
                      <TableCell className="font-mono text-xs font-semibold text-primary">{c.id} ({c.proposalId})</TableCell>
                      <TableCell className="text-right text-xs tabular-nums">{formatUsd(c.originalOffer)}</TableCell>
                      <TableCell className="text-right text-xs font-semibold tabular-nums">{formatUsd(c.debtorOffer)}</TableCell>
                      <TableCell className="text-right text-xs font-semibold tabular-nums text-warning">{c.discountPct}%</TableCell>
                      <TableCell className="text-xs text-muted-foreground">{c.justification}</TableCell>
                      <TableCell><StatusPill status={c.status} /></TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </PanelCard>
          )}

          {activeTab === 'approvals' && (
            <div className="grid gap-5 xl:grid-cols-2">
              <PanelCard icon={ShieldCheck} title="Settlement Approval Queue" description="Enforces delegated limit & maker-checker separation">
                <div className="space-y-2.5">
                  {proposals.filter(p => p.status === 'Pending Approval' || p.status === 'Escalated to BoldFi').map(p => (
                    <div key={p.id} className="space-y-2 rounded-xl border border-border/60 bg-background/60 p-3.5 text-xs">
                      <div className="flex items-center justify-between"><span className="font-mono font-semibold text-primary">{p.id} · {p.caseId}</span><StatusPill status={p.status} /></div>
                      <p>{p.type} — <span className="font-semibold">{formatUsd(p.proposedAmount)}</span> ({p.discountPct}% discount)</p>
                      <p className="text-[11px] text-muted-foreground">Maker: {p.createdBy} · Due {p.paymentDate}</p>
                      <div className="flex gap-2">
                        <Button size="xs" disabled={readOnly} onClick={() => handleApproveProposal(p)}>Approve</Button>
                        <Button size="xs" variant="outline" disabled={readOnly} onClick={() => toast.info(`${p.id} returned for revision.`)}>Revise</Button>
                      </div>
                    </div>
                  ))}
                </div>
              </PanelCard>
              <PanelCard icon={Lock} title="Executed Agreements (Version-Locked)" description="Amendments require a new controlled version">
                <div className="space-y-2.5">
                  {agreements.map(a => (
                    <div key={a.id} className="rounded-xl border border-success/25 bg-success/[0.05] p-3.5 text-xs">
                      <div className="flex justify-between"><span className="font-mono font-semibold text-primary">{a.id} · {a.version}</span><StatusPill status={a.status} /></div>
                      <p className="mt-1 font-semibold">{formatUsd(a.amount)} — Case {a.caseId}</p>
                      <p className="mt-0.5 text-[11px] text-muted-foreground">Effective {a.effectiveDate} · Next due {a.nextDue}</p>
                    </div>
                  ))}
                </div>
              </PanelCard>
            </div>
          )}

          {activeTab === 'monitoring' && (
            <div className="grid gap-5 xl:grid-cols-2">
              <PanelCard icon={AlertTriangle} title="Settlement Payment Monitoring & Default Trigger" description="Missed settlement instalments require controlled default assessment" action={<Button size="xs" variant="outline" disabled={readOnly} onClick={() => setDefaultOpen(true)}>Log Default Review</Button>}>
                <div className="rounded-xl border border-border/60 bg-background/60 p-3.5 text-xs">
                  <div className="flex justify-between"><span className="font-semibold">AGR-901 · RC-2026-0129</span><StatusPill status="On Track" /></div>
                  <p className="mt-1 text-[11px] text-muted-foreground">Next tranche $95,000 due 2027-01-24 · No default trigger active.</p>
                </div>
              </PanelCard>
              <PanelCard icon={CheckCircle2} title="Settlement Completion & Closure Checklist" description="All financial & legal conditions required prior to closure recommendation">
                <div className="space-y-2 text-xs">
                  {['Final payment verified by financial operations', 'Remaining balance reconciled to zero', 'Legal release conditions confirmed', 'Closure recommendation signed off'].map((lbl, i) => (
                    <label key={lbl} className="flex items-center gap-2 rounded-xl border border-border/60 bg-background/60 p-2.5">
                      <Checkbox checked={closureChecks[i]} disabled={readOnly} onCheckedChange={v => setClosureChecks(prev => prev.map((x, idx) => (idx === i ? Boolean(v) : x)))} />
                      <span>{lbl}</span>
                    </label>
                  ))}
                </div>
              </PanelCard>
            </div>
          )}
        </div>
      </div>

      {/* Dialogs */}
      <Dialog open={requestOpen} onOpenChange={setRequestOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader><DialogTitle>Register Settlement Request — {caseItem.id}</DialogTitle></DialogHeader>
          <div className="space-y-3">
            <Input type="number" value={rqAmt} onChange={e => setRqAmt(e.target.value)} placeholder="Requested amount USD" className="h-9 text-xs tabular-nums" />
            <Textarea value={rqReason} onChange={e => setRqReason(e.target.value)} placeholder="Debtor financial circumstances & justification…" rows={3} className="text-xs" />
          </div>
          <DialogFooter><Button variant="outline" size="sm" onClick={() => setRequestOpen(false)}>Cancel</Button><Button size="sm" onClick={() => {
            setRequests(prev => [{ id: `SRQ-${Math.floor(110 + Math.random() * 89)}`, caseId: selectedCaseId, requestedAmt: Number(rqAmt) || 0, urgency: 'High', reason: rqReason || 'Debtor request logged', status: 'Under Review' }, ...prev]);
            setRqReason(''); setRequestOpen(false);
            toast.success('Settlement request registered.');
          }}>Save Request</Button></DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader><DialogTitle>Create Settlement Proposal — {caseItem.id}</DialogTitle><DialogDescription>Claim snapshot: {formatUsd(claimSnapshot)}.</DialogDescription></DialogHeader>
          <div className="space-y-3">
            <Select value={pType} onValueChange={setPType}><SelectTrigger className="h-9 text-xs"><SelectValue /></SelectTrigger><SelectContent>{PROPOSAL_TYPES.map(t => <SelectItem key={t} value={t} className="text-xs">{t}</SelectItem>)}</SelectContent></Select>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1"><Label className="text-xs">Amount (USD)</Label><Input type="number" value={pAmt} onChange={e => setPAmt(e.target.value)} className="h-9 text-xs tabular-nums" /></div>
              <div className="space-y-1"><Label className="text-xs">Payment Date</Label><Input type="date" value={pDate} onChange={e => setPDate(e.target.value)} className="h-9 text-xs" /></div>
            </div>
            <div className="rounded-xl border p-3 text-xs"><p className="font-semibold">Discount: {liveDiscountPct}%</p><p className="text-muted-foreground">{withinDelegated ? 'Within partner authority — internal checker review.' : `Exceeds ${DELEGATED_DISCOUNT_LIMIT_PCT}% — escalates to BoldFi.`}</p></div>
            <Textarea value={pTerms} onChange={e => setPTerms(e.target.value)} placeholder="Conditions & default clauses…" rows={2} className="text-xs" />
          </div>
          <DialogFooter><Button variant="outline" size="sm" onClick={() => setCreateOpen(false)}>Cancel</Button><Button size="sm" onClick={() => {
            const id = `STL-${Math.floor(610 + Math.random() * 389)}`;
            setProposals(prev => [{ id, version: 'v1.0', caseId: selectedCaseId, type: pType, claimSnapshot, proposedAmount: parsedAmt, discountPct: liveDiscountPct, paymentDate: pDate, createdBy: currentActorLabel, withinAuthority: withinDelegated, status: withinDelegated ? 'Pending Approval' : 'Escalated to BoldFi' }, ...prev]);
            setPTerms(''); setCreateOpen(false);
            toast.success(withinDelegated ? `Proposal ${id} queued for checker approval.` : `Proposal ${id} escalated to BoldFi.`);
          }}>{withinDelegated ? 'Submit Proposal' : 'Escalate to BoldFi'}</Button></DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={counterOpen} onOpenChange={setCounterOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader><DialogTitle>Register Debtor Counteroffer</DialogTitle></DialogHeader>
          <div className="space-y-3">
            <Input type="number" value={cfAmt} onChange={e => setCfAmt(e.target.value)} placeholder="Counteroffer amount USD" className="h-9 text-xs tabular-nums" />
            <Textarea value={cfNote} onChange={e => setCfNote(e.target.value)} placeholder="Debtor justification…" rows={3} className="text-xs" />
          </div>
          <DialogFooter><Button variant="outline" size="sm" onClick={() => setCounterOpen(false)}>Cancel</Button><Button size="sm" onClick={() => {
            const offer = Number(cfAmt) || 0;
            const disc = Math.max(0, Math.round(((claimSnapshot - offer) / Math.max(1, claimSnapshot)) * 1000) / 10);
            setCounteroffers(prev => [{ id: `COF-${Math.floor(110 + Math.random() * 89)}`, proposalId: proposals[0].id, debtorOffer: offer, originalOffer: proposals[0].proposedAmount, discountPct: disc, date: new Date().toISOString().slice(0, 10), justification: cfNote || 'Submitted via negotiation', status: 'Under Review' }, ...prev]);
            setCfNote(''); setCounterOpen(false);
            toast.success('Counteroffer logged for authority evaluation.');
          }}>Save Counteroffer</Button></DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={defaultOpen} onOpenChange={setDefaultOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader><DialogTitle>Controlled Default Assessment</DialogTitle><DialogDescription>Evaluates grace period, cure opportunity, and legal escalation.</DialogDescription></DialogHeader>
          <Textarea value={dfNote} onChange={e => setDfNote(e.target.value)} placeholder="Missed payment trigger, debtor explanation, and recommended action…" rows={3} className="text-xs" />
          <DialogFooter><Button variant="outline" size="sm" onClick={() => setDefaultOpen(false)}>Cancel</Button><Button size="sm" variant="destructive" onClick={() => {
            setDfNote(''); setDefaultOpen(false);
            toast.warning('Default assessment logged and routed to Legal & Recovery Review.');
          }}>Submit Assessment</Button></DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
