import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowUpRight,
  BarChart3,
  CalendarClock,
  CheckCircle2,
  Download,
  Eye,
  FilePlus2,
  FileText,
  History,
  MessageSquare,
  ReceiptText,
  RefreshCw,
  Scale,
  ShieldAlert,
  ShieldCheck,
  Wallet,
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
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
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
import {
  KpiTile,
  LifecycleStepper,
  ModuleHero,
  ModuleTabBar,
  OVERVIEW_UI,
  PanelCard,
  StatusPill,
} from '../kit';
import {
  FinanceControlBanner,
  canRaiseFinanceDispute,
  formatMoney,
} from './group-f-data';

type TabId =
  | 'overview'
  | 'periods'
  | 'calculation'
  | 'reconciliation'
  | 'statements'
  | 'payouts';

const TABS = [
  { id: 'overview', label: 'Overview', icon: BarChart3 },
  { id: 'periods', label: 'Periods & Register', icon: CalendarClock },
  { id: 'calculation', label: 'Calculation Review', icon: Scale },
  { id: 'reconciliation', label: 'Reconcile & Exceptions', icon: ShieldCheck },
  { id: 'statements', label: 'Statements & Adjust', icon: FileText },
  { id: 'payouts', label: 'Payouts & Audit', icon: Wallet },
] as const;

const PAYOUT_SEQUENCE = [
  'Approved',
  'Instruction Created',
  'Submitted to Payment System',
  'Bank Accepted',
  'Processing',
  'Settled',
  'Reconciled',
];

const RECON_OUTCOMES = [
  'Matched', 'Partially Matched', 'Unmatched', 'Amount Mismatch', 'Currency Mismatch',
  'Duplicate', 'Timing Difference', 'Missing Evidence', 'Under Investigation', 'Resolved',
];

const PERIODS = [
  { id: 'PRD-2026-12', name: 'December 2026 Monthly Cycle', start: '2026-12-01', end: '2026-12-31', cutoff: '2026-12-28', currency: 'USD', collections: 291000, fees: 23400, expenses: 5270, status: 'Reconciliation', statementStatus: 'Draft' },
  { id: 'PRD-2026-11', name: 'November 2026 Monthly Cycle', start: '2026-11-01', end: '2026-11-30', cutoff: '2026-11-28', currency: 'USD', collections: 278000, fees: 20500, expenses: 3180, status: 'Closed', statementStatus: 'Issued' },
];

const SETTLEMENT_REGISTER = [
  { id: 'STL-2026-12', period: 'PRD-2026-12', mandate: 'Portfolio Consolidated', currency: 'USD', base: 291000, grossFees: 5000, commission: 18400, expenses: 5270, adjustments: -1200, withheld: -2870, netPayable: 24600, status: 'Reconciliation Pending', payoutStatus: 'Not Due', statementRef: 'STM-2026-12-v1', issuedAt: 'Draft' },
  { id: 'STL-2026-11', period: 'PRD-2026-11', mandate: 'Portfolio Consolidated', currency: 'USD', base: 278000, grossFees: 4500, commission: 16000, expenses: 3180, adjustments: 0, withheld: -1100, netPayable: 22580, status: 'Closed', payoutStatus: 'Reconciled', statementRef: 'STM-2026-11-v1', issuedAt: '2026-12-02 10:00 UTC' },
];

const CALC_COMPONENTS = [
  { id: 'CMP-01', label: 'Verified collection base', rule: 'Verified proceeds only', source: 'COL-1001, COL-1002, COL-1004', amount: 291000, note: 'Informational base (not payable to partner)' },
  { id: 'CMP-02', label: 'Fixed recovery fees', rule: 'MND-GH-012 ($2,500 × 2)', source: 'FEE-101, FEE-102', amount: 5000, note: 'Approved fixed mobilisation' },
  { id: 'CMP-03', label: 'Success commission', rule: 'Tiered 5.5%–8.0% effective rate', source: 'COM-201–COM-203', amount: 18400, note: 'Calculated on verified receipts' },
  { id: 'CMP-04', label: 'Approved expenses', rule: 'Verified receipts attached', source: 'EXP-301, EXP-302', amount: 5270, note: 'Legal + field disbursements' },
  { id: 'CMP-05', label: 'Prior-period adjustment', rule: 'COL-0988 reversal true-up', source: 'ADJ-S04', amount: -1200, note: 'Preserves prior issued statement' },
  { id: 'CMP-06', label: 'Authorised withholding', rule: '10% tax / dispute retention', source: 'DED-09', amount: -2870, note: 'Release pending tax certificate' },
];

const RECON_ROWS = [
  { id: 'REC-01', colId: 'COL-1001', caseId: 'RC-2026-0129', declared: 95000, verified: 95000, allocated: 95000, diff: 0, result: 'Matched' },
  { id: 'REC-02', colId: 'COL-1002', caseId: 'RC-2026-0134', declared: 164500, verified: 164500, allocated: 152100, diff: 0, result: 'Partially Matched' },
  { id: 'REC-03', colId: 'COL-1004', caseId: 'RC-2026-0148', declared: 31500, verified: 29100, allocated: 4200, diff: 2400, result: 'Amount Mismatch' },
];

const INITIAL_EXCEPTIONS = [
  { id: 'EXC-F01', type: 'Declared amount differs from verified', settlementId: 'STL-2026-12', colId: 'COL-1004', expected: 31500, actual: 29100, diff: 2400, severity: 'High', owner: 'A. Kamara', status: 'Open', rootCause: 'Intermediary correspondent FX deduction under review.', response: '', resolution: '' },
  { id: 'EXC-F02', type: 'Unallocated verified residual', settlementId: 'STL-2026-12', colId: 'COL-1002', expected: 164500, actual: 152100, diff: 12400, severity: 'Medium', owner: 'K. Mensah', status: 'Under Investigation', rootCause: 'Allocation request pending for remaining $12.4K.', response: '', resolution: '' },
];

const INITIAL_PAYOUTS = [
  { payoutId: 'PAY-801', settlementId: 'STL-2026-11', account: 'Apex USD Escrow ····4821', amount: 22580, currency: 'USD', initDate: '2026-12-03', bankRef: 'SWIFT-OUT-2026-90411', rail: 'SWIFT Wire', status: 'Reconciled', valueDate: '2026-12-04' },
  { payoutId: 'PAY-802', settlementId: 'STL-2026-12', account: 'Apex USD Escrow ····4821', amount: 24600, currency: 'USD', initDate: 'Pending release', bankRef: '—', rail: 'SWIFT Wire', status: 'Approved', valueDate: 'Est. 2027-01-05' },
];

const RECON_CHART = [
  { month: 'Sep', matched: 96.4 },
  { month: 'Oct', matched: 97.1 },
  { month: 'Nov', matched: 99.1 },
  { month: 'Dec', matched: 98.2 },
];

export function SettlementReconciliationModule({
  activeRole,
  navigate,
}: {
  activeRole?: RoleId;
  navigate: (path: string) => void;
}) {
  const [tab, setTab] = useState<TabId>('overview');
  const [statusFilter, setStatusFilter] = useState('all');
  const [exceptions, setExceptions] = useState(INITIAL_EXCEPTIONS);
  const [payouts, setPayouts] = useState(INITIAL_PAYOUTS);
  const [adjustments, setAdjustments] = useState([
    { id: 'ADJ-S04', settlementId: 'STL-2026-12', category: 'Prior-period correction', original: 25800, proposed: 24600, reason: 'COL-0988 reversal true-up preserving STM-2026-11-v1.', status: 'Approved' },
  ]);
  const [reconRunNote, setReconRunNote] = useState('Last automated matching run: 26 Dec 2026, 08:30 UTC');

  // Sheets & Modals
  const [stmtSheet, setStmtSheet] = useState<(typeof SETTLEMENT_REGISTER)[number] | null>(null);
  const [respTarget, setRespTarget] = useState<(typeof INITIAL_EXCEPTIONS)[number] | null>(null);
  const [respText, setRespText] = useState('');
  const [resolveTarget, setResolveTarget] = useState<(typeof INITIAL_EXCEPTIONS)[number] | null>(null);
  const [resolveText, setResolveText] = useState('');
  const [adjOpen, setAdjOpen] = useState(false);
  const [adjCat, setAdjCat] = useState('Commission correction');
  const [adjAmt, setAdjAmt] = useState('');
  const [adjReason, setAdjReason] = useState('');
  const [disputeOpen, setDisputeOpen] = useState(false);
  const [disputeText, setDisputeText] = useState('');
  const [disputes, setDisputes] = useState<string[]>([]);
  const [auditLog, setAuditLog] = useState([
    { time: '2026-12-26 08:30 UTC', actor: 'Reconciliation Engine', action: 'Completed matching run for PRD-2026-12 (2 exceptions raised)' },
    { time: '2026-12-04 16:20 UTC', actor: 'BoldFi Settlement', action: 'Confirmed payout PAY-801 settled & reconciled ($22,580)' },
    { time: '2026-12-02 10:00 UTC', actor: 'BoldFi Finance', action: 'Issued versioned statement STM-2026-11-v1' },
  ]);

  const canDispute = canRaiseFinanceDispute(activeRole);
  const netPayableCalc = useMemo(() => CALC_COMPONENTS.filter(c => c.id !== 'CMP-01').reduce((s, c) => s + c.amount, 0), []);
  const filteredSettlements = SETTLEMENT_REGISTER.filter(s => statusFilter === 'all' || s.status === statusFilter);
  const activePayout = payouts.find(p => p.payoutId === 'PAY-802') ?? payouts[0];

  const handleDownloadCsv = (statementId: string) => {
    const csv = ['Component,Rule,Source,Amount (USD)', ...CALC_COMPONENTS.map(c => `"${c.label}","${c.rule}","${c.source}",${c.amount}`), `"Net Payable","","",${netPayableCalc}`].join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = `${statementId}.csv`; a.click(); URL.revokeObjectURL(url);
  };

  const handleAdvancePayout = (payoutId: string) => {
    setPayouts(prev => prev.map(p => {
      if (p.payoutId !== payoutId) return p;
      const idx = PAYOUT_SEQUENCE.indexOf(p.status);
      if (idx === -1 || idx >= PAYOUT_SEQUENCE.length - 1) return p;
      const next = PAYOUT_SEQUENCE[idx + 1];
      setAuditLog(a => [{ time: 'Just now', actor: 'Payment Orchestration', action: `${payoutId} moved from ${p.status} → ${next}` }, ...a]);
      return { ...p, status: next, bankRef: next === 'Submitted to Payment System' ? 'SWIFT-OUT-2026-99501' : p.bankRef, initDate: next === 'Instruction Created' ? '2026-12-26' : p.initDate };
    }));
  };

  return (
    <div className={OVERVIEW_UI.shell}>
      <ModuleHero
        title="Settlement & Financial Reconciliation"
        description="Track settlement cycles, transparent calculation breakdowns, multi-source reconciliation matching, exception resolution, versioned statements with adjustments, and payout finality."
        actions={
          <>
            <Button size="sm" variant="outline" className="h-8 gap-1.5 bg-background/70 text-xs" onClick={() => { setReconRunNote('Re-matched just now — all tolerances re-evaluated.'); setAuditLog(prev => [{ time: 'Just now', actor: 'Current User', action: 'Triggered reconciliation rerun for PRD-2026-12' }, ...prev]); }}>
              <RefreshCw className="size-3.5" /> Rerun Matching
            </Button>
            <Button size="sm" className="h-8 gap-1.5 text-xs shadow-sm" disabled={!canDispute} onClick={() => setDisputeOpen(true)}>Raise Dispute</Button>
          </>
        }
        notice={
          <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
            <ShieldAlert className="size-4 shrink-0 text-warning" />
            <span><strong className="text-foreground">Bank Acceptance ≠ Payout Finality:</strong> Issued statements are version-locked; adjustments create separate traceable records without overwriting history.</span>
          </div>
        }
      />

      <FinanceControlBanner navigate={navigate} />

      <div className={OVERVIEW_UI.tabsShell}>
        <ModuleTabBar tabs={TABS} activeId={tab} onChange={setTab} layoutId="group-f-m25-tabs" />

        <div className={OVERVIEW_UI.tabBody}>
          {tab === 'overview' && (
            <>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
                <KpiTile icon={Wallet} label="Settlement Due" value={formatMoney(netPayableCalc)} note="STL-2026-12" tone="info" onClick={() => setTab('calculation')} />
                <KpiTile icon={ShieldCheck} label="Matched Rate" value="98.2%" note="Rolling 30 days" tone="success" onClick={() => setTab('reconciliation')} />
                <KpiTile icon={AlertTriangle} label="Open Exceptions" value={exceptions.filter(e => e.status !== 'Resolved').length} note="Variance queue" tone="danger" onClick={() => setTab('reconciliation')} />
                <KpiTile icon={CheckCircle2} label="PAY-802 Status" value={activePayout.status} note="$24,600 queued" tone="info" onClick={() => setTab('payouts')} />
                <KpiTile icon={ReceiptText} label="Total Paid (YTD)" value="$648K" note="11 cycles" tone="success" />
              </div>

              <div className="grid gap-4 lg:grid-cols-2">
                <PanelCard icon={BarChart3} title="Reconciliation Match Rate (%)" description="Automated matching performance by month">
                  <div className="h-56">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={RECON_CHART} margin={{ top: 8, right: 12, left: -12, bottom: 4 }}>
                        <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.25} />
                        <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                        <YAxis domain={[92, 100]} tick={{ fontSize: 11 }} />
                        <Tooltip /><Legend wrapperStyle={{ fontSize: 11 }} />
                        <Bar dataKey="matched" name="Match Rate %" fill="#0052ff" radius={[8, 8, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </PanelCard>
                <PanelCard icon={Wallet} title={`Payout Finality Tracker — ${activePayout.payoutId}`} description="Stepwise finality from approval through bank settlement & reconciliation">
                  <LifecycleStepper sequence={PAYOUT_SEQUENCE} current={activePayout.status} />
                </PanelCard>
              </div>
            </>
          )}

          {tab === 'periods' && (
            <div className="space-y-4">
              <PanelCard icon={CalendarClock} title="Settlement Periods" description="Closure and reopening controlled by BoldFi finance">
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader><TableRow><TableHead>Period</TableHead><TableHead>Window / Cutoff</TableHead><TableHead>Eligible Collections</TableHead><TableHead>Fees / Expenses</TableHead><TableHead>Status</TableHead><TableHead>Statement</TableHead></TableRow></TableHeader>
                    <TableBody>
                      {PERIODS.map(p => (
                        <TableRow key={p.id}>
                          <TableCell className="text-xs"><div className="font-mono font-semibold text-primary">{p.id}</div><div>{p.name}</div></TableCell>
                          <TableCell className="text-xs">{p.start} → {p.end}<div className="text-[10.5px] text-muted-foreground">Cutoff {p.cutoff}</div></TableCell>
                          <TableCell className="text-xs font-semibold tabular-nums">{formatMoney(p.collections)}</TableCell>
                          <TableCell className="text-xs tabular-nums">{formatMoney(p.fees)} / {formatMoney(p.expenses)}</TableCell>
                          <TableCell><StatusPill status={p.status} /></TableCell>
                          <TableCell><StatusPill status={p.statementStatus} /></TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </PanelCard>

              <PanelCard
                icon={ReceiptText}
                title="Partner Settlement Register"
                description="Filter by settlement lifecycle status"
                action={
                  <Select value={statusFilter} onValueChange={setStatusFilter}>
                    <SelectTrigger className="h-8 w-44 text-xs"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Statuses</SelectItem>
                      <SelectItem value="Reconciliation Pending">Reconciliation Pending</SelectItem>
                      <SelectItem value="Closed">Closed</SelectItem>
                    </SelectContent>
                  </Select>
                }
              >
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader><TableRow><TableHead>Settlement</TableHead><TableHead>Verified Base</TableHead><TableHead>Fees + Comm.</TableHead><TableHead>Expenses</TableHead><TableHead>Adj / Hold</TableHead><TableHead>Net Payable</TableHead><TableHead>Status</TableHead><TableHead className="text-right">Action</TableHead></TableRow></TableHeader>
                    <TableBody>
                      {filteredSettlements.map(s => (
                        <TableRow key={s.id}>
                          <TableCell className="text-xs"><div className="font-mono font-semibold text-primary">{s.id}</div><div className="text-[10.5px] text-muted-foreground">{s.period} · {s.statementRef}</div></TableCell>
                          <TableCell className="text-xs tabular-nums">{formatMoney(s.base)}</TableCell>
                          <TableCell className="text-xs tabular-nums">{formatMoney(s.grossFees + s.commission)}</TableCell>
                          <TableCell className="text-xs tabular-nums">{formatMoney(s.expenses)}</TableCell>
                          <TableCell className="text-xs tabular-nums">{formatMoney(s.adjustments + s.withheld)}</TableCell>
                          <TableCell className="text-xs font-semibold text-primary tabular-nums">{formatMoney(s.netPayable)}</TableCell>
                          <TableCell><StatusPill status={s.status} /></TableCell>
                          <TableCell className="text-right"><Button size="xs" variant="outline" onClick={() => setStmtSheet(s)}><Eye className="mr-1 size-3" /> Statement</Button></TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </PanelCard>
            </div>
          )}

          {tab === 'calculation' && (
            <PanelCard icon={Scale} title="Settlement Calculation Breakdown (STL-2026-12)" description="Line-by-line remuneration formula with source transaction references">
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader><TableRow><TableHead>Component</TableHead><TableHead>Rule Reference</TableHead><TableHead>Source</TableHead><TableHead>Note</TableHead><TableHead className="text-right">Amount (USD)</TableHead></TableRow></TableHeader>
                  <TableBody>
                    {CALC_COMPONENTS.map(c => (
                      <TableRow key={c.id} className={c.id === 'CMP-01' ? 'bg-muted/20' : undefined}>
                        <TableCell className="text-xs font-medium">{c.label}</TableCell>
                        <TableCell className="text-xs text-muted-foreground">{c.rule}</TableCell>
                        <TableCell className="font-mono text-[11px]">{c.source}</TableCell>
                        <TableCell className="text-[11px] text-muted-foreground">{c.note}</TableCell>
                        <TableCell className={`text-right text-xs font-semibold tabular-nums ${c.amount < 0 ? 'text-destructive' : ''}`}>{formatMoney(c.amount)}</TableCell>
                      </TableRow>
                    ))}
                    <TableRow className="border-t-2 border-primary/25 bg-primary/[0.04]">
                      <TableCell colSpan={4} className="text-sm font-semibold">Net Payable to Partner (STL-2026-12)</TableCell>
                      <TableCell className="text-right text-base font-bold text-primary tabular-nums">{formatMoney(netPayableCalc)}</TableCell>
                    </TableRow>
                  </TableBody>
                </Table>
              </div>
            </PanelCard>
          )}

          {tab === 'reconciliation' && (
            <div className="space-y-4">
              <PanelCard icon={ShieldCheck} title="Multi-Source Financial Reconciliation" description={reconRunNote}>
                <div className="mb-3 flex flex-wrap gap-1.5">
                  {RECON_OUTCOMES.map(o => <Badge key={o} variant="outline" className="text-[10px] font-normal">{o}</Badge>)}
                </div>
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader><TableRow><TableHead>Recon / Col</TableHead><TableHead>Declared</TableHead><TableHead>Verified</TableHead><TableHead>Allocated</TableHead><TableHead>Diff</TableHead><TableHead>Result</TableHead></TableRow></TableHeader>
                    <TableBody>
                      {RECON_ROWS.map(r => (
                        <TableRow key={r.id}>
                          <TableCell className="font-mono text-xs font-semibold text-primary">{r.id} · {r.colId}</TableCell>
                          <TableCell className="text-xs tabular-nums">{formatMoney(r.declared)}</TableCell>
                          <TableCell className="text-xs tabular-nums">{formatMoney(r.verified)}</TableCell>
                          <TableCell className="text-xs tabular-nums">{formatMoney(r.allocated)}</TableCell>
                          <TableCell className={`text-xs font-semibold tabular-nums ${r.diff > 0 ? 'text-destructive' : 'text-success'}`}>{formatMoney(r.diff)}</TableCell>
                          <TableCell><StatusPill status={r.result} /></TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </PanelCard>

              <PanelCard icon={AlertTriangle} title="Reconciliation Exception Queue" description="Respond with evidence or record authorised resolution">
                <div className="space-y-2.5 text-xs">
                  {exceptions.map(ex => (
                    <Card key={ex.id} className="glass-card rounded-xl border border-warning/30 bg-warning/5 p-3.5">
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div>
                          <div className="flex flex-wrap items-center gap-2"><span className="font-mono font-semibold text-primary">{ex.id}</span><span className="font-semibold">{ex.type}</span><StatusPill status={ex.severity} /><StatusPill status={ex.status} /></div>
                          <p className="mt-1 text-muted-foreground">{ex.colId} · Expected {formatMoney(ex.expected)} vs Actual {formatMoney(ex.actual)} · Variance <strong className="text-destructive">{formatMoney(ex.diff)}</strong></p>
                          <p className="mt-0.5 text-muted-foreground">{ex.rootCause}</p>
                          {ex.response && <p className="mt-1 text-foreground"><strong>Partner Response:</strong> {ex.response}</p>}
                          {ex.resolution && <p className="mt-1 text-success"><strong>Resolution:</strong> {ex.resolution}</p>}
                        </div>
                        {ex.status !== 'Resolved' && (
                          <div className="flex gap-1.5">
                            <Button size="xs" variant="outline" onClick={() => { setRespTarget(ex); setRespText(''); }}><MessageSquare className="mr-1 size-3" /> Respond</Button>
                            <Button size="xs" onClick={() => { setResolveTarget(ex); setResolveText(''); }}>Resolve</Button>
                          </div>
                        )}
                      </div>
                    </Card>
                  ))}
                </div>
              </PanelCard>
            </div>
          )}

          {tab === 'statements' && (
            <div className="grid gap-4 lg:grid-cols-2">
              <PanelCard icon={FileText} title="Versioned Settlement Statements" description="Prior issued statement versions remain permanently preserved">
                <div className="space-y-3 text-xs">
                  {SETTLEMENT_REGISTER.map(s => (
                    <div key={s.statementRef} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border/60 bg-background/55 p-3.5">
                      <div>
                        <div className="flex items-center gap-2"><span className="font-mono font-semibold text-primary">{s.statementRef}</span><StatusPill status={s.status} /></div>
                        <p className="mt-1 text-muted-foreground">Net Payable: <strong className="text-foreground">{formatMoney(s.netPayable)}</strong> · {s.issuedAt}</p>
                      </div>
                      <div className="flex gap-1.5">
                        <Button size="xs" variant="outline" onClick={() => setStmtSheet(s)}>Preview</Button>
                        <Button size="xs" variant="outline" onClick={() => handleDownloadCsv(s.statementRef)}><Download className="mr-1 size-3" /> CSV</Button>
                      </div>
                    </div>
                  ))}
                  {disputes.map((d, i) => <div key={i} className="rounded-xl border border-warning/30 bg-warning/5 px-3 py-2"><strong className="text-warning">Dispute #{i + 1}:</strong> {d}</div>)}
                </div>
              </PanelCard>

              <PanelCard icon={FilePlus2} title="Settlement Adjustments" description="Traceable adjustments referencing the original statement" action={<Button size="xs" variant="outline" onClick={() => setAdjOpen(true)}>Request Adjustment</Button>}>
                <div className="space-y-2.5 text-xs">
                  {adjustments.map(a => (
                    <div key={a.id} className="rounded-xl border border-border/60 bg-background/55 p-3">
                      <div className="flex items-center justify-between gap-2"><span className="font-mono font-semibold text-primary">{a.id} · {a.category}</span><StatusPill status={a.status} /></div>
                      <p className="mt-1 font-medium">{formatMoney(a.original)} → {formatMoney(a.proposed)} ({a.settlementId})</p>
                      <p className="text-[11px] text-muted-foreground">{a.reason}</p>
                    </div>
                  ))}
                </div>
              </PanelCard>
            </div>
          )}

          {tab === 'payouts' && (
            <div className="space-y-4">
              <PanelCard icon={Wallet} title="Partner Payout Tracking" description="Step through bank acceptance vs settled finality states" action={<Button size="xs" variant="outline" className="gap-1" onClick={() => navigate('/accounts-settlements')}>Bank Accounts <ArrowUpRight className="size-3" /></Button>}>
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader><TableRow><TableHead>Payout / Settlement</TableHead><TableHead>Account</TableHead><TableHead>Amount</TableHead><TableHead>Rail / Bank Ref</TableHead><TableHead>Value Date</TableHead><TableHead>Status</TableHead><TableHead className="text-right">Action</TableHead></TableRow></TableHeader>
                    <TableBody>
                      {payouts.map(p => (
                        <TableRow key={p.payoutId}>
                          <TableCell className="font-mono text-xs font-semibold text-primary">{p.payoutId} · {p.settlementId}</TableCell>
                          <TableCell className="text-xs">{p.account}</TableCell>
                          <TableCell className="text-xs font-semibold tabular-nums">{formatMoney(p.amount, p.currency)}</TableCell>
                          <TableCell className="text-xs"><div>{p.rail}</div><div className="font-mono text-[10.5px] text-muted-foreground">{p.bankRef}</div></TableCell>
                          <TableCell className="text-xs">{p.valueDate}</TableCell>
                          <TableCell><StatusPill status={p.status} /></TableCell>
                          <TableCell className="text-right">
                            {p.status !== 'Reconciled' ? (
                              <Button size="xs" variant="outline" onClick={() => handleAdvancePayout(p.payoutId)}>Advance Stage</Button>
                            ) : (
                              <Button size="xs" variant="ghost" onClick={() => handleDownloadCsv(p.payoutId)}><Download className="size-3" /></Button>
                            )}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </PanelCard>

              <PanelCard icon={History} title="Settlement Audit Trail" description="Immutable log of reconciliation runs, statements, adjustments, and payouts">
                <ul className="space-y-2 text-xs">
                  {auditLog.map((item, i) => (
                    <li key={i} className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border/50 bg-background/50 px-3 py-2">
                      <span className="font-medium">{item.action}</span>
                      <span className="text-[11px] text-muted-foreground">{item.actor} · {item.time}</span>
                    </li>
                  ))}
                </ul>
              </PanelCard>
            </div>
          )}
        </div>
      </div>

      {/* Statement Preview Sheet */}
      <Sheet open={Boolean(stmtSheet)} onOpenChange={open => !open && setStmtSheet(null)}>
        <SheetContent className="sm:max-w-lg overflow-y-auto">
          {stmtSheet && (
            <>
              <SheetHeader><SheetTitle>{stmtSheet.statementRef} — Settlement Statement</SheetTitle><SheetDescription>{stmtSheet.period} · Issued {stmtSheet.issuedAt}</SheetDescription></SheetHeader>
              <div className="mt-5 space-y-3 text-xs">
                <div className="rounded-xl border border-border/60 bg-muted/25 p-3 space-y-1">
                  <p><strong>Partner:</strong> Apex Recovery Partners</p>
                  <p><strong>Issuing Entity:</strong> BoldFi Settlement Operations</p>
                  <p><strong>Verified Collection Base:</strong> {formatMoney(stmtSheet.base)}</p>
                  <p><strong>Gross Fees + Commission:</strong> {formatMoney(stmtSheet.grossFees + stmtSheet.commission)}</p>
                  <p><strong>Approved Expenses:</strong> {formatMoney(stmtSheet.expenses)}</p>
                  <p><strong>Adjustments & Withholding:</strong> {formatMoney(stmtSheet.adjustments + stmtSheet.withheld)}</p>
                  <p className="border-t border-border/60 pt-2 text-sm font-bold text-primary">Net Payable: {formatMoney(stmtSheet.netPayable)}</p>
                </div>
                <Button size="sm" className="w-full gap-1.5" onClick={() => handleDownloadCsv(stmtSheet.statementRef)}><Download className="size-3.5" /> Download CSV Export</Button>
              </div>
            </>
          )}
        </SheetContent>
      </Sheet>

      {/* Modals */}
      <Dialog open={Boolean(respTarget)} onOpenChange={open => !open && setRespTarget(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader><DialogTitle>Respond to Exception ({respTarget?.id})</DialogTitle><DialogDescription>{respTarget?.type}</DialogDescription></DialogHeader>
          <Textarea rows={3} value={respText} onChange={e => setRespText(e.target.value)} className="text-xs" />
          <DialogFooter><Button variant="outline" size="sm" onClick={() => setRespTarget(null)}>Cancel</Button><Button size="sm" disabled={!respText.trim()} onClick={() => { if (!respTarget) return; setExceptions(prev => prev.map(e => (e.id === respTarget.id ? { ...e, response: respText.trim(), status: 'Under Investigation' } : e))); setRespTarget(null); }}>Send Response</Button></DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={Boolean(resolveTarget)} onOpenChange={open => !open && setResolveTarget(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader><DialogTitle>Resolve Exception ({resolveTarget?.id})</DialogTitle><DialogDescription>Record approved corrective action and root cause closure.</DialogDescription></DialogHeader>
          <Textarea rows={3} value={resolveText} onChange={e => setResolveText(e.target.value)} placeholder="Resolution note..." className="text-xs" />
          <DialogFooter><Button variant="outline" size="sm" onClick={() => setResolveTarget(null)}>Cancel</Button><Button size="sm" disabled={!resolveText.trim()} onClick={() => { if (!resolveTarget) return; setExceptions(prev => prev.map(e => (e.id === resolveTarget.id ? { ...e, resolution: resolveText.trim(), status: 'Resolved' } : e))); setAuditLog(a => [{ time: 'Just now', actor: 'BoldFi Finance', action: `Resolved exception ${resolveTarget.id}` }, ...a]); setResolveTarget(null); }}>Mark Resolved</Button></DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={adjOpen} onOpenChange={setAdjOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader><DialogTitle>Request Settlement Adjustment</DialogTitle></DialogHeader>
          <div className="space-y-3 text-xs">
            <Input value={adjCat} onChange={e => setAdjCat(e.target.value)} placeholder="Adjustment Category" className="h-9 text-xs" />
            <Input type="number" value={adjAmt} onChange={e => setAdjAmt(e.target.value)} placeholder="Proposed Revised Net Amount ($)" className="h-9 text-xs" />
            <Textarea rows={3} value={adjReason} onChange={e => setAdjReason(e.target.value)} placeholder="Reason referencing original statement..." className="text-xs" />
          </div>
          <DialogFooter><Button variant="outline" size="sm" onClick={() => setAdjOpen(false)}>Cancel</Button><Button size="sm" disabled={!adjReason.trim()} onClick={() => { setAdjustments(prev => [{ id: `ADJ-S0${prev.length + 5}`, settlementId: 'STL-2026-12', category: adjCat, original: 24600, proposed: Number(adjAmt) || 24600, reason: adjReason.trim(), status: 'Pending Review' }, ...prev]); setAdjOpen(false); setAdjReason(''); }}>Submit Request</Button></DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={disputeOpen} onOpenChange={setDisputeOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader><DialogTitle>Raise Settlement Dispute</DialogTitle></DialogHeader>
          <Textarea rows={3} value={disputeText} onChange={e => setDisputeText(e.target.value)} placeholder="Identify line item, amount, and contractual basis..." className="text-xs" />
          <DialogFooter><Button variant="outline" size="sm" onClick={() => setDisputeOpen(false)}>Cancel</Button><Button size="sm" disabled={!disputeText.trim()} onClick={() => { setDisputes(prev => [disputeText.trim(), ...prev]); setDisputeOpen(false); setDisputeText(''); setTab('statements'); }}>Submit Dispute</Button></DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
