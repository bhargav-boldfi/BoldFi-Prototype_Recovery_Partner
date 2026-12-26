import { useMemo, useState } from 'react';
import { toast } from 'sonner';
import {
  Area,
  AreaChart,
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
  Banknote,
  CalendarDays,
  CheckCircle2,
  ClipboardList,
  LayoutDashboard,
  Plus,
  Receipt,
  ShieldCheck,
  TrendingUp,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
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
import {
  formatUsd,
  isReadOnlyRole,
  makeAuditEvent,
  type AuditEventRecord,
} from '../group-c/group-c-data';
import {
  KpiTile,
  ModuleHero,
  ModuleTabBar,
  OVERVIEW_UI,
  PanelCard,
  StatusPill,
} from '../kit';
import { CaseContextStrip, getCaseAndMandate } from './group-d-data';

type CpfTabId = 'overview' | 'commitments' | 'schedules' | 'declarations' | 'followups' | 'performance';

const CPF_TABS = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'commitments', label: 'Commitments', icon: ClipboardList },
  { id: 'schedules', label: 'Schedules & Builder', icon: CalendarDays },
  { id: 'declarations', label: 'Declarations & Partial', icon: Receipt },
  { id: 'followups', label: 'Missed & Ageing', icon: AlertTriangle },
  { id: 'performance', label: 'Performance & Audit', icon: TrendingUp },
] as const;

interface CommitmentItem {
  id: string;
  caseId: string;
  expectedDate: string;
  amount: number;
  method: string;
  source: string;
  owner: string;
  acknowledgement: string;
  status:
    | 'Draft'
    | 'Recorded'
    | 'Awaiting Confirmation'
    | 'Due'
    | 'Partially Fulfilled'
    | 'Fulfilled — Pending Financial Verification'
    | 'Verified Fulfilled'
    | 'Missed'
    | 'Renegotiation Requested'
    | 'Disputed';
}

interface InstalmentItem {
  seq: number;
  scheduleId: string;
  caseId: string;
  dueDate: string;
  expected: number;
  declared: number;
  verified: number;
  status: 'Verified Fulfilled' | 'Awaiting Verification' | 'Due Soon' | 'Overdue' | 'Upcoming';
}

interface DeclarationItem {
  id: string;
  caseId: string;
  paymentDate: string;
  amount: number;
  channel: string;
  reference: string;
  remitter: string;
  evidenceRef: string;
  allocationNote: string;
  feedback?: string;
  status:
    | 'Submitted'
    | 'Under Review'
    | 'Additional Evidence Required'
    | 'Accepted for Verification'
    | 'Verified'
    | 'Rejected'
    | 'Disputed';
}

const INITIAL_COMMITMENTS: CommitmentItem[] = [
  { id: 'PTP-401', caseId: 'RC-2026-0129', expectedDate: '2026-12-24', amount: 45000, method: 'Bank Transfer', source: 'Debtor Email', owner: 'T. Balogun', acknowledgement: 'Signed transfer intent email', status: 'Fulfilled — Pending Financial Verification' },
  { id: 'PTP-402', caseId: 'RC-2026-0129', expectedDate: '2027-01-24', amount: 95000, method: 'Bank Transfer', source: 'Executed Schedule', owner: 'T. Balogun', acknowledgement: 'Schedule AGR-901 clause 3', status: 'Recorded' },
  { id: 'PTP-403', caseId: 'RC-2026-0124', expectedDate: '2026-12-20', amount: 60000, method: 'RTGS', source: 'Phone Call Log', owner: 'A. Kamara', acknowledgement: 'Verbal commitment — follow-up sent', status: 'Missed' },
  { id: 'PTP-404', caseId: 'RC-2026-0141', expectedDate: '2027-01-10', amount: 30000, method: 'Bank Transfer', source: 'Written Letter', owner: 'M. Phiri', acknowledgement: 'Stamped CFO letter', status: 'Due' },
];

const INITIAL_INSTALMENTS: InstalmentItem[] = [
  { seq: 1, scheduleId: 'SCH-NG-019', caseId: 'RC-2026-0129', dueDate: '2026-11-15', expected: 95000, declared: 95000, verified: 95000, status: 'Verified Fulfilled' },
  { seq: 2, scheduleId: 'SCH-NG-019', caseId: 'RC-2026-0129', dueDate: '2026-12-24', expected: 95000, declared: 45000, verified: 0, status: 'Awaiting Verification' },
  { seq: 3, scheduleId: 'SCH-NG-019', caseId: 'RC-2026-0129', dueDate: '2027-01-24', expected: 95000, declared: 0, verified: 0, status: 'Upcoming' },
  { seq: 1, scheduleId: 'SCH-KE-041', caseId: 'RC-2026-0124', dueDate: '2026-12-20', expected: 60000, declared: 0, verified: 0, status: 'Overdue' },
];

const INITIAL_DECLARATIONS: DeclarationItem[] = [
  { id: 'DEC-801', caseId: 'RC-2026-0129', paymentDate: '2026-11-15', amount: 95000, channel: 'NIP / SWIFT', reference: 'GTB-NG-771204', remitter: 'Savannah Freight Services', evidenceRef: 'DOC-0102', allocationNote: 'Full allocation to tranche #1', feedback: 'Matched by BoldFi settlement ledger.', status: 'Verified' },
  { id: 'DEC-802', caseId: 'RC-2026-0129', paymentDate: '2026-12-24', amount: 45000, channel: 'Bank Transfer', reference: 'ZEN-NG-PENDING', remitter: 'Savannah Freight Services', evidenceRef: 'DOC-0118', allocationNote: 'Partial allocation to tranche #2', feedback: 'Awaiting clearing credit confirmation from receiving bank.', status: 'Under Review' },
  { id: 'DEC-803', caseId: 'RC-2026-0124', paymentDate: '2026-10-29', amount: 20000, channel: 'RTGS', reference: 'KCBL-KE-448120', remitter: 'Rift Valley Agro Ltd', evidenceRef: 'DOC-0091', allocationNote: 'Principal reduction', feedback: 'Verified on ledger v3.1.', status: 'Verified' },
];

const TREND_SERIES = [
  { week: 'W1', committedK: 85, declaredK: 40, verifiedK: 35 },
  { week: 'W2', committedK: 130, declaredK: 95, verifiedK: 75 },
  { week: 'W3', committedK: 175, declaredK: 120, verifiedK: 95 },
  { week: 'W4', committedK: 230, declaredK: 160, verifiedK: 115 },
];

const DELINQUENCY_AGEING = [
  { bucket: '0–15d', count: 5, valueK: 110 },
  { bucket: '16–30d', count: 3, valueK: 82 },
  { bucket: '31–60d', count: 2, valueK: 60 },
  { bucket: '60d+', count: 1, valueK: 45 },
];

const OFFICER_PERF = [
  { officer: 'T. Balogun', declaredK: 140, verifiedK: 95 },
  { officer: 'S. Wanjiku', declaredK: 65, verifiedK: 45 },
  { officer: 'M. Phiri', declaredK: 25, verifiedK: 15 },
  { officer: 'K. Mensah', declaredK: 18, verifiedK: 0 },
];

export function CollectionsFollowUpModule({
  activeRole,
  navigate,
}: {
  activeRole?: RoleId;
  navigate?: (path: string) => void;
}) {
  const readOnly = isReadOnlyRole(activeRole);
  const [activeTab, setActiveTab] = useState<CpfTabId>('overview');
  const [selectedCaseId, setSelectedCaseId] = useState('RC-2026-0129');
  const [commitments, setCommitments] = useState(INITIAL_COMMITMENTS);
  const [instalments, setInstalments] = useState(INITIAL_INSTALMENTS);
  const [declarations, setDeclarations] = useState(INITIAL_DECLARATIONS);
  const [auditLog, setAuditLog] = useState<AuditEventRecord[]>([
    makeAuditEvent({ actor: 'T. Balogun', module: 'Collections & Follow-up', action: 'Payment Declaration Submitted', reference: 'DEC-802', newValue: 'Under Review', detail: 'Submitted $45,000 instalment #2 declaration with transfer slip DOC-0118.' }),
  ]);

  // Drawers & Modals
  const [selectedPtp, setSelectedPtp] = useState<CommitmentItem | null>(null);
  const [selectedDecl, setSelectedDecl] = useState<DeclarationItem | null>(null);
  const [ptpOpen, setPtpOpen] = useState(false);
  const [declOpen, setDeclOpen] = useState(false);
  const [builderOpen, setBuilderOpen] = useState(false);

  // Forms
  const [ptpAmt, setPtpAmt] = useState('50000');
  const [ptpDate, setPtpDate] = useState('2027-01-18');
  const [ptpMethod, setPtpMethod] = useState('Bank Transfer');
  const [ptpSource, setPtpSource] = useState('Debtor Email');
  const [dcAmt, setDcAmt] = useState('25000');
  const [dcDate, setDcDate] = useState('2026-12-26');
  const [dcChannel, setDcChannel] = useState('Bank Transfer / SWIFT');
  const [dcRef, setDcRef] = useState('');
  const [dcRemitter, setDcRemitter] = useState('');
  const [dcEvidence, setDcEvidence] = useState('');
  const [dcNote, setDcNote] = useState('');
  const [schCount, setSchCount] = useState('3');
  const [schStart, setSchStart] = useState('2027-01-15');

  const { caseItem } = getCaseAndMandate(selectedCaseId);
  const claimOutstanding = caseItem.principalUsd + caseItem.accruedUsd - caseItem.recoveredUsd;
  const caseCommitments = useMemo(() => commitments.filter(c => c.caseId === selectedCaseId), [commitments, selectedCaseId]);
  const caseInstalments = useMemo(() => instalments.filter(i => i.caseId === selectedCaseId), [instalments, selectedCaseId]);
  const caseDeclarations = useMemo(() => declarations.filter(d => d.caseId === selectedCaseId), [declarations, selectedCaseId]);

  const totalCommitted = commitments.reduce((s, c) => s + c.amount, 0);
  const totalDeclared = declarations.reduce((s, d) => s + d.amount, 0);
  const totalVerified = declarations.filter(d => d.status === 'Verified').reduce((s, d) => s + d.amount, 0);
  const missedCount = commitments.filter(c => c.status === 'Missed').length;
  const awaitingVerif = declarations.filter(d => d.status === 'Under Review' || d.status === 'Submitted').length;
  const dupRef = Boolean(dcRef.trim() && declarations.some(d => d.reference.toLowerCase() === dcRef.trim().toLowerCase()));

  const pushAudit = (action: string, ref: string, detail: string, prev?: string, next?: string) => {
    setAuditLog(prevLog => [
      makeAuditEvent({ role: activeRole, module: 'Collections & Follow-up', action, reference: ref, previousValue: prev, newValue: next, detail }),
      ...prevLog,
    ]);
  };

  return (
    <div className={OVERVIEW_UI.shell}>
      <ModuleHero
        title="Collections & Payment Follow-up"
        description="Collections command overview, payment commitments, repayment schedule builder, instalment tracking, partial payment allocation, payment declarations, and delinquency monitoring."
        actions={
          <>
            <Button size="sm" variant="outline" className="h-8 gap-1.5 bg-background/80 text-xs" disabled={readOnly} onClick={() => setPtpOpen(true)}>
              <Plus className="size-3.5" /> Record Commitment
            </Button>
            <Button size="sm" className="h-8 gap-1.5 text-xs shadow-sm" disabled={readOnly} onClick={() => setDeclOpen(true)}>
              <Receipt className="size-3.5" /> Declare Payment
            </Button>
          </>
        }
        notice={
          <div className="flex items-start gap-2.5 text-xs text-warning">
            <ShieldCheck className="mt-0.5 size-4 shrink-0" />
            <p className="leading-relaxed">
              Promise to pay ≠ Declared payment ≠ Verified collection. Partner payment declarations never reduce the authoritative DRR balance until independently confirmed by financial operations.
            </p>
          </div>
        }
      />

      <CaseContextStrip selectedCaseId={selectedCaseId} onCaseChange={setSelectedCaseId} navigate={navigate} />

      <div className={OVERVIEW_UI.tabsShell}>
        <ModuleTabBar tabs={CPF_TABS} activeId={activeTab} onChange={setActiveTab} layoutId="cpf-tab-pill" />

        <div className={OVERVIEW_UI.tabBody}>
          {/* ============ OVERVIEW TAB ============ */}
          {activeTab === 'overview' && (
            <div className="flex flex-col gap-5">
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-8">
                <KpiTile icon={Banknote} label="Active Collection" value="$1.88M" note="6 active cases" tone="info" />
                <KpiTile icon={ClipboardList} label="Committed (PTP)" value={formatUsd(totalCommitted)} note={`${commitments.length} promises`} tone="info" />
                <KpiTile icon={CalendarDays} label="Due This Week" value="$95K" note="2 instalments" tone="warning" />
                <KpiTile icon={AlertTriangle} label="Missed PTPs" value={missedCount} note="Escalation req." tone={missedCount ? 'danger' : 'success'} />
                <KpiTile icon={Receipt} label="Declared Total" value={formatUsd(totalDeclared)} note="Partner reported" tone="warning" />
                <KpiTile icon={CheckCircle2} label="Awaiting Verify" value={awaitingVerif} note="Pending ledger match" tone="warning" />
                <KpiTile icon={Banknote} label="Verified Total" value={formatUsd(totalVerified)} note="Authoritative credit" tone="success" />
                <KpiTile icon={TrendingUp} label="Fulfilment Rate" value="62%" note="30d trailing" tone="info" />
              </div>

              <div className="grid gap-5 lg:grid-cols-2">
                <PanelCard icon={TrendingUp} title="Committed vs Declared vs Verified ($K)" description="Shows the controlled separation across collection lifecycle stages">
                  <div className="h-60 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={TREND_SERIES} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
                        <XAxis dataKey="week" tick={{ fontSize: 11 }} />
                        <YAxis tickFormatter={v => `$${v}K`} tick={{ fontSize: 10 }} />
                        <Tooltip formatter={v => `$${v}K`} />
                        <Area type="monotone" dataKey="committedK" name="Committed ($K)" stroke="var(--chart-2)" fill="var(--chart-2)" fillOpacity={0.12} strokeWidth={2} />
                        <Area type="monotone" dataKey="declaredK" name="Declared ($K)" stroke="var(--chart-4)" fill="var(--chart-4)" fillOpacity={0.12} strokeWidth={2} />
                        <Area type="monotone" dataKey="verifiedK" name="Verified ($K)" stroke="var(--chart-1)" fill="var(--chart-1)" fillOpacity={0.16} strokeWidth={2} />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </PanelCard>

                <PanelCard icon={AlertTriangle} title="Missed Commitment Ageing ($K)" description="Overdue commitment exposure by ageing bucket">
                  <div className="h-60 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={DELINQUENCY_AGEING} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
                        <XAxis dataKey="bucket" tick={{ fontSize: 11 }} />
                        <YAxis tickFormatter={v => `$${v}K`} tick={{ fontSize: 10 }} />
                        <Tooltip formatter={v => `$${v}K`} />
                        <Bar dataKey="valueK" name="Overdue ($K)" fill="var(--chart-4)" radius={[6, 6, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </PanelCard>
              </div>
            </div>
          )}

          {/* ============ COMMITMENTS TAB ============ */}
          {activeTab === 'commitments' && (
            <PanelCard icon={ClipboardList} title={`Payment Commitment Register — ${caseItem.id}`} description="Click any commitment to view debtor acknowledgement, request amendment, or dispute" action={<Button size="xs" disabled={readOnly} onClick={() => setPtpOpen(true)}><Plus className="size-3" /> Add</Button>} bodyClassName="p-0">
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader><TableRow><TableHead>Commitment</TableHead><TableHead>Expected Date</TableHead><TableHead className="text-right">Amount</TableHead><TableHead>Method / Source</TableHead><TableHead>Owner</TableHead><TableHead>Status</TableHead><TableHead className="text-right">Action</TableHead></TableRow></TableHeader>
                  <TableBody>
                    {caseCommitments.map(ptp => (
                      <TableRow key={ptp.id}>
                        <TableCell className="font-mono text-xs font-semibold text-primary">{ptp.id}</TableCell>
                        <TableCell className="text-xs tabular-nums">{ptp.expectedDate}</TableCell>
                        <TableCell className="text-right text-xs font-semibold tabular-nums">{formatUsd(ptp.amount)}</TableCell>
                        <TableCell className="text-xs">{ptp.method} · <span className="text-muted-foreground">{ptp.source}</span></TableCell>
                        <TableCell className="text-xs">{ptp.owner}</TableCell>
                        <TableCell><StatusPill status={ptp.status} /></TableCell>
                        <TableCell className="text-right"><Button size="xs" variant="outline" onClick={() => setSelectedPtp(ptp)}>Detail</Button></TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </PanelCard>
          )}

          {/* ============ SCHEDULES & BUILDER TAB ============ */}
          {activeTab === 'schedules' && (
            <PanelCard
              icon={CalendarDays}
              title={`Repayment Schedule & Instalment Tracker — ${caseItem.id}`}
              description="Expected, declared, and verified amounts side by side with schedule builder"
              action={<Button size="xs" disabled={readOnly} onClick={() => setBuilderOpen(true)} className="gap-1"><Plus className="size-3" /> Propose Schedule</Button>}
              bodyClassName="p-0"
            >
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader><TableRow><TableHead>Instalment</TableHead><TableHead>Due Date</TableHead><TableHead className="text-right">Expected</TableHead><TableHead className="text-right">Declared</TableHead><TableHead className="text-right">Verified</TableHead><TableHead>Progress</TableHead><TableHead>Status</TableHead></TableRow></TableHeader>
                  <TableBody>
                    {caseInstalments.map(ins => {
                      const pct = Math.round((ins.verified / Math.max(1, ins.expected)) * 100);
                      return (
                        <TableRow key={`${ins.scheduleId}-${ins.seq}`}>
                          <TableCell className="font-mono text-xs font-semibold text-primary">#{ins.seq} · {ins.scheduleId}</TableCell>
                          <TableCell className="text-xs tabular-nums">{ins.dueDate}</TableCell>
                          <TableCell className="text-right text-xs tabular-nums">{formatUsd(ins.expected)}</TableCell>
                          <TableCell className="text-right text-xs tabular-nums text-warning">{formatUsd(ins.declared)}</TableCell>
                          <TableCell className="text-right text-xs font-semibold tabular-nums text-success">{formatUsd(ins.verified)}</TableCell>
                          <TableCell className="w-36"><Progress value={pct} className="h-1.5" /></TableCell>
                          <TableCell><StatusPill status={ins.status} /></TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </div>
            </PanelCard>
          )}

          {/* ============ DECLARATIONS & PARTIAL TAB ============ */}
          {activeTab === 'declarations' && (
            <PanelCard icon={Receipt} title={`Payment Declarations — ${caseItem.id}`} description="Click any declaration to view financial verification feedback and allocation notes" action={<Button size="xs" disabled={readOnly} onClick={() => setDeclOpen(true)}><Plus className="size-3" /> Declare</Button>} bodyClassName="p-0">
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader><TableRow><TableHead>Declaration</TableHead><TableHead>Payment Date</TableHead><TableHead className="text-right">Amount</TableHead><TableHead>Channel / Ref</TableHead><TableHead>Evidence</TableHead><TableHead>Status</TableHead><TableHead className="text-right">Detail</TableHead></TableRow></TableHeader>
                  <TableBody>
                    {caseDeclarations.map(d => (
                      <TableRow key={d.id}>
                        <TableCell><p className="font-mono text-xs font-semibold text-primary">{d.id}</p><p className="text-[10.5px] text-muted-foreground">{d.remitter}</p></TableCell>
                        <TableCell className="text-xs tabular-nums">{d.paymentDate}</TableCell>
                        <TableCell className="text-right text-xs font-semibold tabular-nums">{formatUsd(d.amount)}</TableCell>
                        <TableCell><p className="text-xs">{d.channel}</p><p className="font-mono text-[10.5px] text-muted-foreground">{d.reference}</p></TableCell>
                        <TableCell className="font-mono text-xs text-primary">{d.evidenceRef}</TableCell>
                        <TableCell><StatusPill status={d.status} /></TableCell>
                        <TableCell className="text-right"><Button size="xs" variant="outline" onClick={() => setSelectedDecl(d)}>Inspect</Button></TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </PanelCard>
          )}

          {/* ============ MISSED & AGEING TAB ============ */}
          {activeTab === 'followups' && (
            <PanelCard icon={AlertTriangle} title="Missed Commitments & Delinquency Queue" description="Trigger debtor outreach, recovery reassessment, or legal escalation">
              <div className="space-y-2.5">
                {commitments.filter(c => c.status === 'Missed' || c.status === 'Due').map(item => (
                  <div key={item.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border/60 bg-background/60 p-3.5 text-xs">
                    <div>
                      <p className="font-semibold"><span className="font-mono text-primary">{item.id}</span> · {item.caseId} — {formatUsd(item.amount)}</p>
                      <p className="mt-0.5 text-[11px] text-muted-foreground">Expected {item.expectedDate} · {item.method} · Owner: {item.owner}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <StatusPill status={item.status} />
                      {navigate && <Button size="xs" variant="outline" onClick={() => navigate('/debtor-engagement')}>Follow up</Button>}
                      {navigate && <Button size="xs" variant="ghost" onClick={() => navigate('/recovery-assessment')}>Reassess</Button>}
                    </div>
                  </div>
                ))}
              </div>
            </PanelCard>
          )}

          {/* ============ PERFORMANCE & AUDIT TAB ============ */}
          {activeTab === 'performance' && (
            <div className="grid gap-5 xl:grid-cols-2">
              <PanelCard icon={TrendingUp} title="Declared vs Verified by Officer ($K)" description="Collection conversion performance">
                <div className="h-60 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={OFFICER_PERF} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
                      <XAxis dataKey="officer" tick={{ fontSize: 11 }} />
                      <YAxis tickFormatter={v => `$${v}K`} tick={{ fontSize: 10 }} />
                      <Tooltip formatter={v => `$${v}K`} />
                      <Bar dataKey="declaredK" name="Declared ($K)" fill="var(--chart-4)" radius={[6, 6, 0, 0]} />
                      <Bar dataKey="verifiedK" name="Verified ($K)" fill="var(--chart-1)" radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </PanelCard>
              <PanelCard icon={CheckCircle2} title="Collections Audit Trail" description="Attributable commitment and declaration history">
                <div className="space-y-2">
                  {auditLog.map(a => (
                    <div key={a.id} className="rounded-xl border border-border/60 bg-background/60 p-3 text-xs">
                      <p className="font-semibold">{a.action} · <span className="font-mono text-primary">{a.reference}</span></p>
                      <p className="mt-0.5 text-[11px] text-muted-foreground">{a.actor}: {a.detail}</p>
                      <p className="mt-0.5 font-mono text-[10px] text-muted-foreground">{a.timestamp}</p>
                    </div>
                  ))}
                </div>
              </PanelCard>
            </div>
          )}
        </div>
      </div>

      {/* Commitment Detail Sheet */}
      <Sheet open={Boolean(selectedPtp)} onOpenChange={open => !open && setSelectedPtp(null)}>
        <SheetContent className="w-full sm:max-w-md">
          {selectedPtp && (
            <>
              <SheetHeader><SheetTitle>{selectedPtp.id} — {formatUsd(selectedPtp.amount)}</SheetTitle><SheetDescription>{selectedPtp.caseId} · Expected {selectedPtp.expectedDate}</SheetDescription></SheetHeader>
              <div className="mt-4 space-y-3 text-xs">
                <StatusPill status={selectedPtp.status} />
                <div className="space-y-2 rounded-xl border border-border/60 bg-background/60 p-3.5">
                  <p><span className="text-muted-foreground">Method:</span> {selectedPtp.method}</p>
                  <p><span className="text-muted-foreground">Source:</span> {selectedPtp.source}</p>
                  <p><span className="text-muted-foreground">Acknowledgement:</span> {selectedPtp.acknowledgement}</p>
                  <p><span className="text-muted-foreground">Owner:</span> {selectedPtp.owner}</p>
                </div>
                {!readOnly && (
                  <div className="flex flex-wrap gap-2">
                    <Button size="sm" variant="outline" onClick={() => {
                      setCommitments(prev => prev.map(c => (c.id === selectedPtp.id ? { ...c, status: 'Renegotiation Requested' } : c)));
                      toast.info(`Amendment request logged for ${selectedPtp.id}.`);
                      setSelectedPtp(null);
                    }}>Request Amendment</Button>
                    <Button size="sm" variant="destructive" onClick={() => {
                      setCommitments(prev => prev.map(c => (c.id === selectedPtp.id ? { ...c, status: 'Missed' } : c)));
                      toast.warning(`${selectedPtp.id} flagged missed.`);
                      setSelectedPtp(null);
                    }}>Mark Missed</Button>
                  </div>
                )}
              </div>
            </>
          )}
        </SheetContent>
      </Sheet>

      {/* Declaration Detail Sheet */}
      <Sheet open={Boolean(selectedDecl)} onOpenChange={open => !open && setSelectedDecl(null)}>
        <SheetContent className="w-full sm:max-w-md">
          {selectedDecl && (
            <>
              <SheetHeader><SheetTitle>{selectedDecl.id} — {formatUsd(selectedDecl.amount)}</SheetTitle><SheetDescription>{selectedDecl.caseId} · Ref {selectedDecl.reference}</SheetDescription></SheetHeader>
              <div className="mt-4 space-y-3 text-xs">
                <StatusPill status={selectedDecl.status} />
                <div className="space-y-2 rounded-xl border border-border/60 bg-background/60 p-3.5">
                  <p><span className="text-muted-foreground">Payment Date:</span> {selectedDecl.paymentDate}</p>
                  <p><span className="text-muted-foreground">Channel:</span> {selectedDecl.channel}</p>
                  <p><span className="text-muted-foreground">Remitter:</span> {selectedDecl.remitter}</p>
                  <p><span className="text-muted-foreground">Evidence:</span> <span className="font-mono text-primary">{selectedDecl.evidenceRef}</span></p>
                  <p><span className="text-muted-foreground">Allocation Proposal:</span> {selectedDecl.allocationNote}</p>
                  <p><span className="text-muted-foreground">Financial Feedback:</span> {selectedDecl.feedback ?? 'Pending review'}</p>
                </div>
              </div>
            </>
          )}
        </SheetContent>
      </Sheet>

      {/* Dialogs */}
      <Dialog open={ptpOpen} onOpenChange={setPtpOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader><DialogTitle>Record Payment Commitment — {caseItem.id}</DialogTitle><DialogDescription>Does not reduce the authoritative receivable balance.</DialogDescription></DialogHeader>
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1"><Label className="text-xs">Amount (USD)</Label><Input type="number" value={ptpAmt} onChange={e => setPtpAmt(e.target.value)} className="h-9 text-xs tabular-nums" /></div>
              <div className="space-y-1"><Label className="text-xs">Expected Date</Label><Input type="date" value={ptpDate} onChange={e => setPtpDate(e.target.value)} className="h-9 text-xs" /></div>
            </div>
            <Input value={ptpMethod} onChange={e => setPtpMethod(e.target.value)} className="h-9 text-xs" />
            <Input value={ptpSource} onChange={e => setPtpSource(e.target.value)} className="h-9 text-xs" />
          </div>
          <DialogFooter><Button variant="outline" size="sm" onClick={() => setPtpOpen(false)}>Cancel</Button><Button size="sm" onClick={() => {
            const id = `PTP-${Math.floor(410 + Math.random() * 589)}`;
            setCommitments(prev => [{ id, caseId: selectedCaseId, expectedDate: ptpDate, amount: Number(ptpAmt) || 0, method: ptpMethod, source: ptpSource, owner: 'S. Wanjiku', acknowledgement: 'Logged in portal', status: 'Recorded' }, ...prev]);
            pushAudit('Payment Commitment Recorded', id, `${formatUsd(Number(ptpAmt) || 0)} expected ${ptpDate}.`);
            setPtpOpen(false);
            toast.success(`Commitment ${id} recorded.`);
          }}>Record</Button></DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={builderOpen} onOpenChange={setBuilderOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader><DialogTitle>Propose Repayment Schedule — {caseItem.id}</DialogTitle><DialogDescription>Splits outstanding {formatUsd(claimOutstanding)} into equal proposed instalments.</DialogDescription></DialogHeader>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1"><Label className="text-xs">Instalments</Label><Input type="number" min={2} max={12} value={schCount} onChange={e => setSchCount(e.target.value)} className="h-9 text-xs tabular-nums" /></div>
            <div className="space-y-1"><Label className="text-xs">First Due Date</Label><Input type="date" value={schStart} onChange={e => setSchStart(e.target.value)} className="h-9 text-xs" /></div>
          </div>
          <p className="rounded-xl border border-border/60 bg-background/60 p-3 text-xs">
            Est. instalment: <span className="font-semibold tabular-nums">{formatUsd(Math.round(claimOutstanding / Math.max(1, Number(schCount) || 3)))}</span> × {schCount} (routed for approval before activation).
          </p>
          <DialogFooter><Button variant="outline" size="sm" onClick={() => setBuilderOpen(false)}>Cancel</Button><Button size="sm" onClick={() => {
            const count = Math.max(2, Math.min(12, Number(schCount) || 3));
            const each = Math.round(claimOutstanding / count);
            const schId = `SCH-${Math.floor(100 + Math.random() * 899)}`;
            const generated: InstalmentItem[] = Array.from({ length: count }, (_, idx) => ({
              seq: idx + 1, scheduleId: schId, caseId: selectedCaseId, dueDate: schStart, expected: each, declared: 0, verified: 0, status: 'Upcoming',
            }));
            setInstalments(prev => [...generated, ...prev]);
            pushAudit('Repayment Schedule Proposed', schId, `${count} instalments of ${formatUsd(each)}.`);
            setBuilderOpen(false);
            toast.success(`Proposed schedule ${schId} created.`);
          }}>Submit Schedule</Button></DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={declOpen} onOpenChange={setDeclOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader><DialogTitle>Submit Payment Declaration — {caseItem.id}</DialogTitle><DialogDescription>Verified status is set only by BoldFi financial operations.</DialogDescription></DialogHeader>
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1"><Label className="text-xs">Amount (USD)</Label><Input type="number" value={dcAmt} onChange={e => setDcAmt(e.target.value)} className="h-9 text-xs tabular-nums" /></div>
              <div className="space-y-1"><Label className="text-xs">Payment Date</Label><Input type="date" value={dcDate} onChange={e => setDcDate(e.target.value)} className="h-9 text-xs" /></div>
            </div>
            <Input value={dcChannel} onChange={e => setDcChannel(e.target.value)} className="h-9 text-xs" />
            <div className="space-y-1"><Input value={dcRef} onChange={e => setDcRef(e.target.value)} placeholder="Bank / transaction reference" className="h-9 font-mono text-xs" />{dupRef && <p className="text-[11px] text-destructive">Duplicate reference detected.</p>}</div>
            <Input value={dcRemitter} onChange={e => setDcRemitter(e.target.value)} placeholder="Remitter name" className="h-9 text-xs" />
            <Input value={dcEvidence} onChange={e => setDcEvidence(e.target.value)} placeholder="Evidence doc ref" className="h-9 font-mono text-xs" />
            <Textarea value={dcNote} onChange={e => setDcNote(e.target.value)} placeholder="Partial allocation note…" rows={2} className="text-xs" />
          </div>
          <DialogFooter><Button variant="outline" size="sm" onClick={() => setDeclOpen(false)}>Cancel</Button><Button size="sm" onClick={() => {
            if (!dcRef.trim() || dupRef) { toast.error(dupRef ? 'Duplicate transaction reference.' : 'Enter transaction reference.'); return; }
            const id = `DEC-${Math.floor(810 + Math.random() * 189)}`;
            setDeclarations(prev => [{ id, caseId: selectedCaseId, paymentDate: dcDate, amount: Number(dcAmt) || 0, channel: dcChannel, reference: dcRef.trim(), remitter: dcRemitter.trim() || caseItem.debtor, evidenceRef: dcEvidence.trim() || 'Pending Upload', allocationNote: dcNote.trim() || 'Submitted for allocation', status: 'Submitted' }, ...prev]);
            pushAudit('Payment Declaration Submitted', id, `${formatUsd(Number(dcAmt) || 0)} ref ${dcRef.trim()}.`);
            setDcRef(''); setDcRemitter(''); setDcEvidence(''); setDcNote(''); setDeclOpen(false);
            toast.success(`Declaration ${id} submitted for verification.`);
          }}>Submit</Button></DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
