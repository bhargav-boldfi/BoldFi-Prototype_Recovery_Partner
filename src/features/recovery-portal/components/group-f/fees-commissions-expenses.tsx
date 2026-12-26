import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  BadgeDollarSign,
  BarChart3,
  Calculator,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Download,
  Eye,
  FilePlus2,
  FileText,
  Gavel,
  MapPin,
  MessageSquare,
  Scale,
  ShieldAlert,
  ShieldCheck,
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
  FIN_CASE_REFS,
  FinanceControlBanner,
  canRaiseFinanceDispute,
  canSubmitExpense,
  formatMoney,
} from './group-f-data';

type TabId =
  | 'overview'
  | 'schedules'
  | 'commissions'
  | 'expenses'
  | 'deductions'
  | 'disputes';

const TABS = [
  { id: 'overview', label: 'Overview', icon: BarChart3 },
  { id: 'schedules', label: 'Fee Schedules', icon: FileText },
  { id: 'commissions', label: 'Commissions & Fees', icon: Scale },
  { id: 'expenses', label: 'Expenses (All / Legal / Field)', icon: FilePlus2 },
  { id: 'deductions', label: 'Deductions & Statements', icon: ShieldCheck },
  { id: 'disputes', label: 'Fee Disputes', icon: MessageSquare },
] as const;

const EXPENSE_CATEGORIES = [
  'Travel and transportation',
  'Accommodation',
  'Field investigation',
  'Debtor location and tracing',
  'Document retrieval',
  'Notarisation and certification',
  'Courier and delivery',
  'Legal consultation',
  'Demand letter preparation',
  'Court filing fee',
  'Enforcement officer fee',
] as const;

const EXPENSE_STEPS = ['Draft', 'Submitted', 'Finance Review', 'Approved', 'Included in Settlement', 'Paid'];
const DISPUTE_STEPS = ['Submitted', 'Acknowledged', 'Under Review', 'Decision Issued', 'Closed'];

const FEE_SCHEDULES = [
  { id: 'FS-KE-01', mandateId: 'MND-KE-041', category: 'Tiered Success Commission', basis: 'Verified gross collections', rate: '6.5% ≤ $250K / 8.0% > $250K', currency: 'USD', effective: '2026-01-01 → 2027-06-30', jurisdiction: 'Kenya', version: 'v2.0', status: 'Approved', trigger: 'Verified cash receipt', minCap: '$500 min / No cap', exclusions: 'Unverified declarations, reversed funds', tax: 'VAT exclusive', docRef: 'MND-KE-041-AnnexB.pdf' },
  { id: 'FS-NG-01', mandateId: 'MND-NG-019', category: 'Success Commission', basis: 'Verified net collections', rate: '7.0% flat', currency: 'USD', effective: '2026-02-01 → 2027-03-31', jurisdiction: 'Nigeria', version: 'v1.1', status: 'Approved', trigger: 'Bank-confirmed proceeds', minCap: 'No min / $150K cap', exclusions: 'Disputed amounts held in suspense', tax: 'WHT 10% applicable', docRef: 'MND-NG-019-FeeSched.pdf' },
  { id: 'FS-GH-01', mandateId: 'MND-GH-012', category: 'Hybrid Fixed + Success', basis: 'Case activation + verified proceeds', rate: '$2,500 fixed + 5.5%', currency: 'USD', effective: '2026-01-15 → 2027-01-31', jurisdiction: 'Ghana', version: 'v1.0', status: 'Expiring Soon', trigger: 'Mandate activation / verified receipt', minCap: '$2,500 fixed per case', exclusions: 'Litigation costs billed separately', tax: 'VAT & WHT per statute', docRef: 'MND-GH-012-Schedule.pdf' },
  { id: 'FS-TZ-01', mandateId: 'MND-TZ-015', category: 'Success Commission', basis: 'Approved settlement receipts', rate: '6.25% flat', currency: 'USD', effective: '2026-03-01 → 2027-08-15', jurisdiction: 'Tanzania', version: 'v1.0', status: 'Approved', trigger: 'Executed settlement verified', minCap: 'No min / No cap', exclusions: 'Unauthorised discounts', tax: 'VAT exclusive', docRef: 'MND-TZ-015-Fees.pdf' },
];

const COMMISSIONS = [
  { id: 'COM-201', mandateId: 'MND-NG-019', caseId: 'RC-2026-0129', colId: 'COL-1001', basis: 'Verified net collections', eligible: 95000, rate: '7.0%', fixed: 0, adj: 0, calculated: 6650, status: 'Approved', ruleVer: 'FS-NG-01 v1.1' },
  { id: 'COM-202', mandateId: 'MND-GH-012', caseId: 'RC-2026-0134', colId: 'COL-1002', basis: 'Verified liquidation proceeds', eligible: 164500, rate: '5.5%', fixed: 2500, adj: 0, calculated: 11547.5, status: 'Approved', ruleVer: 'FS-GH-01 v1.0' },
  { id: 'COM-203', mandateId: 'MND-TZ-015', caseId: 'RC-2026-0148', colId: 'COL-1004', basis: 'Verified partial receipt', eligible: 31500, rate: '6.25%', fixed: 0, adj: 0, calculated: 1968.75, status: 'Pending Review', ruleVer: 'FS-TZ-01 v1.0' },
];

interface ExpenseClaim {
  id: string;
  caseId: string;
  mandateId: string;
  stream: 'Operational' | 'Legal' | 'Field';
  category: (typeof EXPENSE_CATEGORIES)[number];
  description: string;
  invoiceNo: string;
  provider: string;
  date: string;
  submittedAmount: number;
  approvedAmount: number;
  taxAmount: number;
  linkedRef: string;
  extraMeta?: string;
  status: 'Draft' | 'Submitted' | 'Finance Review' | 'Additional Evidence Required' | 'Approved' | 'Partially Approved' | 'Rejected' | 'Withdrawn' | 'Included in Settlement' | 'Paid';
  submittedBy: string;
  reviewerNote?: string;
}

const INITIAL_EXPENSES: ExpenseClaim[] = [
  { id: 'EXP-301', caseId: 'RC-2026-0124', mandateId: 'MND-KE-041', stream: 'Legal', category: 'Demand letter preparation', description: 'Statutory demand drafting & service (Nairobi panel counsel)', invoiceNo: 'INV-KWL-8841', provider: 'Karanja & Advocates', date: '2026-12-14', submittedAmount: 3850, approvedAmount: 3850, taxAmount: 0, linkedRef: 'LEG-201', extraMeta: 'Proceeding: Pre-legal statutory demand', status: 'Included in Settlement', submittedBy: 'L. Njoroge' },
  { id: 'EXP-302', caseId: 'RC-2026-0124', mandateId: 'MND-KE-041', stream: 'Field', category: 'Field investigation', description: 'Shimanzi silo inspection mileage & local verification', invoiceNo: 'FLD-KE-409', provider: 'Apex Field Ops', date: '2026-12-18', submittedAmount: 1420, approvedAmount: 1420, taxAmount: 0, linkedRef: 'FLD-301', extraMeta: 'Mombasa · 48 km round trip', status: 'Approved', submittedBy: 'D. Ochieng' },
  { id: 'EXP-303', caseId: 'RC-2026-0148', mandateId: 'MND-TZ-015', stream: 'Operational', category: 'Notarisation and certification', description: 'Certified corporate registry extracts for Dar debtor', invoiceNo: 'TZ-NOT-229', provider: 'Dar Registry Services', date: '2026-12-22', submittedAmount: 650, approvedAmount: 0, taxAmount: 0, linkedRef: '—', status: 'Finance Review', submittedBy: 'A. Kamara' },
  { id: 'EXP-304', caseId: 'RC-2026-0134', mandateId: 'MND-GH-012', stream: 'Legal', category: 'Court filing fee', description: 'Registry lien search & transfer consent confirmation', invoiceNo: 'GH-CT-7712', provider: 'Accra High Court Registry', date: '2026-12-23', submittedAmount: 1450, approvedAmount: 0, taxAmount: 0, linkedRef: 'LEG-204', extraMeta: 'High Court Commercial Div.', status: 'Additional Evidence Required', submittedBy: 'K. Mensah', reviewerNote: 'Upload official stamped court receipt.' },
];

const DEDUCTIONS = [
  { id: 'DED-09', settlementId: 'STL-2026-12', category: 'Tax withholding', basis: 'Statutory WHT 10% (Ghana/Kenya cross-border)', amount: 2340, condition: 'Released on tax residence cert', status: 'Active Hold' },
  { id: 'DED-10', settlementId: 'STL-2026-12', category: 'Returned proceeds true-up', basis: 'COL-0988 reversal clawback', amount: 1200, condition: 'Final adjustment applied', status: 'Applied' },
  { id: 'DED-11', settlementId: 'STL-2026-12', category: 'Dispute retention', basis: 'EXP-304 awaiting official court receipt', amount: 530, condition: 'Released upon evidence approval', status: 'Active Hold' },
];

const EXP_CHART = [
  { category: 'Commission', amount: 18400 },
  { category: 'Fixed Fees', amount: 5000 },
  { category: 'Legal Costs', amount: 3850 },
  { category: 'Field Ops', amount: 1420 },
  { category: 'General', amount: 650 },
];

export function FeesCommissionsExpensesModule({
  activeRole,
  navigate,
}: {
  activeRole?: RoleId;
  navigate: (path: string) => void;
}) {
  const [tab, setTab] = useState<TabId>('overview');
  const [expenses, setExpenses] = useState<ExpenseClaim[]>(INITIAL_EXPENSES);
  const [streamFilter, setStreamFilter] = useState<'all' | 'Operational' | 'Legal' | 'Field'>('all');
  const [schedSheet, setSchedSheet] = useState<(typeof FEE_SCHEDULES)[number] | null>(null);
  const [expSheet, setExpSheet] = useState<ExpenseClaim | null>(null);
  const [claimOpen, setClaimOpen] = useState(false);
  const [disputeOpen, setDisputeOpen] = useState(false);
  const [disputes, setDisputes] = useState([
    { id: 'DSP-F01', ref: 'COM-203', category: 'Incorrect commission basis', amount: 850, status: 'Under Review', explanation: 'Questioning whether partial FX fee deduction should reduce commissionable base.' },
  ]);

  // Interactive commission sandbox
  const [calcBase, setCalcBase] = useState('300000');
  const [calcMandate, setCalcMandate] = useState('MND-KE-041');
  const calcAmt = Number(calcBase) || 0;
  const calcResult = useMemo(() => {
    if (calcMandate === 'MND-KE-041') return Math.min(calcAmt, 250000) * 0.065 + Math.max(0, calcAmt - 250000) * 0.08;
    if (calcMandate === 'MND-NG-019') return calcAmt * 0.07;
    if (calcMandate === 'MND-GH-012') return 2500 + calcAmt * 0.055;
    return calcAmt * 0.0625;
  }, [calcAmt, calcMandate]);

  // Claim form state (with Legal/Field conditional inputs)
  const [clCaseId, setClCaseId] = useState(FIN_CASE_REFS[0].caseId);
  const [clStream, setClStream] = useState<ExpenseClaim['stream']>('Legal');
  const [clCat, setClCat] = useState<(typeof EXPENSE_CATEGORIES)[number]>('Legal consultation');
  const [clInv, setClInv] = useState('');
  const [clProvider, setClProvider] = useState('');
  const [clAmt, setClAmt] = useState('750');
  const [clDesc, setClDesc] = useState('');
  const [clLinkRef, setClLinkRef] = useState('');
  const [clExtra, setClExtra] = useState('');
  const [clAck, setClAck] = useState(false);

  // Dispute form state
  const [dpRef, setDpRef] = useState('EXP-304');
  const [dpCat, setDpCat] = useState('Rejected expense');
  const [dpAmt, setDpAmt] = useState('530');
  const [dpText, setDpText] = useState('');

  const canClaim = canSubmitExpense(activeRole);
  const canDispute = canRaiseFinanceDispute(activeRole);
  const clCase = FIN_CASE_REFS.find(c => c.caseId === clCaseId) ?? FIN_CASE_REFS[0];
  const isDupInvoice = Boolean(clInv.trim() && expenses.some(e => e.invoiceNo.toLowerCase() === clInv.trim().toLowerCase()));
  const filteredExpenses = useMemo(() => expenses.filter(e => streamFilter === 'all' || e.stream === streamFilter), [expenses, streamFilter]);
  const totalFeesEarned = COMMISSIONS.reduce((s, c) => s + c.calculated, 0);
  const totalExpApproved = expenses.reduce((s, e) => s + e.approvedAmount, 0);
  const totalExpPending = expenses.filter(e => e.status === 'Submitted' || e.status === 'Finance Review' || e.status === 'Additional Evidence Required').reduce((s, e) => s + e.submittedAmount, 0);

  const handleDownloadRemuneration = () => {
    const csv = ['Item,Amount (USD)', `Gross Fees & Commissions,${totalFeesEarned}`, `Approved Expenses,${totalExpApproved}`, 'Deductions & Withholdings,-4070', `Net Remuneration Estimate,${totalFeesEarned + totalExpApproved - 4070}`].join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = 'remuneration-statement-2026-12.csv'; a.click(); URL.revokeObjectURL(url);
  };

  const handleSubmitClaim = (mode: 'Draft' | 'Submitted') => {
    const amt = Number(clAmt) || 0;
    if (amt <= 0 || !clDesc.trim()) return;
    if (mode === 'Submitted' && (!clAck || isDupInvoice)) return;
    setExpenses(prev => [{
      id: `EXP-${301 + prev.length}`, caseId: clCase.caseId, mandateId: clCase.mandateId, stream: clStream,
      category: clCat, description: clDesc.trim(), invoiceNo: clInv.trim() || `INV-${Math.floor(1000 + Math.random() * 8999)}`,
      provider: clProvider.trim() || 'Authorised Vendor', date: '2026-12-26', submittedAmount: amt, approvedAmount: 0,
      taxAmount: 0, linkedRef: clLinkRef.trim() || '—', extraMeta: clExtra.trim() || undefined, status: mode, submittedBy: 'Current User',
    }, ...prev]);
    setClaimOpen(false); setClInv(''); setClDesc(''); setClExtra(''); setClAck(false);
  };

  const activeExpSheet = expSheet ? expenses.find(e => e.id === expSheet.id) ?? expSheet : null;

  return (
    <div className={OVERVIEW_UI.shell}>
      <ModuleHero
        title="Fees, Commissions & Expenses"
        description="Inspect read-only mandate fee schedules, model tiered commissions, submit operational/legal/field expense claims with duplicate-receipt checks, track approval decisions, review deductions, and manage fee disputes."
        actions={
          <>
            <Button size="sm" variant="outline" className="h-8 gap-1.5 bg-background/70 text-xs" disabled={!canDispute} onClick={() => setDisputeOpen(true)}>Raise Fee Dispute</Button>
            <Button size="sm" className="h-8 gap-1.5 text-xs shadow-sm" disabled={!canClaim} onClick={() => setClaimOpen(true)}>
              <FilePlus2 className="size-3.5" /> Submit Expense Claim
            </Button>
          </>
        }
        notice={
          <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
            <ShieldAlert className="size-4 shrink-0 text-warning" />
            <span><strong className="text-foreground">Contractual Entitlement Boundary:</strong> Signed fee schedules are read-only. Partner users cannot self-approve their own commissions or expense claims.</span>
          </div>
        }
      />

      <FinanceControlBanner navigate={navigate} />

      <div className={OVERVIEW_UI.tabsShell}>
        <ModuleTabBar tabs={TABS} activeId={tab} onChange={setTab} layoutId="group-f-m26-tabs" />

        <div className={OVERVIEW_UI.tabBody}>
          {tab === 'overview' && (
            <>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
                <KpiTile icon={BadgeDollarSign} label="Fees & Comm. Earned" value={formatMoney(totalFeesEarned)} note="Effective schedules" tone="success" onClick={() => setTab('commissions')} />
                <KpiTile icon={CheckCircle2} label="Approved Expenses" value={formatMoney(totalExpApproved)} note="Eligible for payout" tone="success" onClick={() => setTab('expenses')} />
                <KpiTile icon={Clock} label="Pending Claims" value={formatMoney(totalExpPending)} note="Review / evidence" tone="warning" onClick={() => setTab('expenses')} />
                <KpiTile icon={AlertTriangle} label="Expiring Schedules" value="1" note="FS-GH-01 (Jan 31)" tone="warning" onClick={() => setTab('schedules')} />
                <KpiTile icon={MessageSquare} label="Disputed Amount" value="$850" note={`${disputes.length} open`} tone="danger" onClick={() => setTab('disputes')} />
              </div>

              <PanelCard icon={BarChart3} title="Remuneration & Recoverable Expense Breakdown (USD)" description="Earned commission, fixed fees, and approved claim categories">
                <div className="h-60">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={EXP_CHART} margin={{ top: 8, right: 12, left: -8, bottom: 4 }}>
                      <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.25} />
                      <XAxis dataKey="category" tick={{ fontSize: 11 }} /><YAxis tick={{ fontSize: 11 }} />
                      <Tooltip formatter={v => `$${Number(v ?? 0).toLocaleString()}`} /><Legend wrapperStyle={{ fontSize: 11 }} />
                      <Bar dataKey="amount" name="Amount (USD)" fill="#0052ff" radius={[8, 8, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </PanelCard>
            </>
          )}

          {tab === 'schedules' && (
            <PanelCard icon={FileText} title="Mandate Fee Schedules (Read-Only)" description="Click Details to inspect triggers, caps, exclusions, tax treatment, and signed document reference">
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader><TableRow><TableHead>Schedule / Mandate</TableHead><TableHead>Category</TableHead><TableHead>Rate / Amount</TableHead><TableHead>Effective Window</TableHead><TableHead>Version / Status</TableHead><TableHead className="text-right">Action</TableHead></TableRow></TableHeader>
                  <TableBody>
                    {FEE_SCHEDULES.map(fs => (
                      <TableRow key={fs.id}>
                        <TableCell className="text-xs"><div className="font-mono font-semibold text-primary">{fs.id}</div><div className="text-[11px] text-muted-foreground">{fs.mandateId} · {fs.jurisdiction}</div></TableCell>
                        <TableCell className="text-xs font-medium">{fs.category}</TableCell>
                        <TableCell className="text-xs font-semibold">{fs.rate}</TableCell>
                        <TableCell className="text-xs">{fs.effective}</TableCell>
                        <TableCell className="space-x-1"><Badge variant="outline" className="text-[10px]">{fs.version}</Badge><StatusPill status={fs.status} /></TableCell>
                        <TableCell className="text-right"><Button size="xs" variant="outline" onClick={() => setSchedSheet(fs)}>Details</Button></TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </PanelCard>
          )}

          {tab === 'commissions' && (
            <div className="space-y-4">
              <PanelCard icon={Scale} title="Commission Calculations & Recovery Fee Register" description="Calculated strictly from verified collections using effective-date mandate rules">
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader><TableRow><TableHead>Commission ID</TableHead><TableHead>Case / Collection</TableHead><TableHead>Basis & Rule</TableHead><TableHead>Eligible Base</TableHead><TableHead>Rate / Fixed</TableHead><TableHead>Calculated</TableHead><TableHead>Status</TableHead></TableRow></TableHeader>
                    <TableBody>
                      {COMMISSIONS.map(c => (
                        <TableRow key={c.id}>
                          <TableCell className="font-mono text-xs font-semibold text-primary">{c.id}</TableCell>
                          <TableCell className="text-xs">{c.caseId} · {c.colId}</TableCell>
                          <TableCell className="text-xs"><div>{c.basis}</div><div className="font-mono text-[10.5px] text-muted-foreground">{c.ruleVer}</div></TableCell>
                          <TableCell className="text-xs tabular-nums">{formatMoney(c.eligible)}</TableCell>
                          <TableCell className="text-xs">{c.rate}{c.fixed > 0 ? ` + ${formatMoney(c.fixed)}` : ''}</TableCell>
                          <TableCell className="text-xs font-semibold text-success tabular-nums">{formatMoney(c.calculated)}</TableCell>
                          <TableCell><StatusPill status={c.status} /></TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </PanelCard>

              <PanelCard icon={Calculator} title="Indicative Commission Calculator" description="Model commission outcomes across signed mandate fee schedules">
                <div className="grid gap-4 sm:grid-cols-3 text-xs items-end">
                  <div className="space-y-1"><Label className="text-xs">Mandate Schedule</Label><Select value={calcMandate} onValueChange={setCalcMandate}><SelectTrigger className="h-9 text-xs"><SelectValue /></SelectTrigger><SelectContent>{FEE_SCHEDULES.map(f => <SelectItem key={f.mandateId} value={f.mandateId} className="text-xs">{f.mandateId} ({f.rate})</SelectItem>)}</SelectContent></Select></div>
                  <div className="space-y-1"><Label className="text-xs">Verified Eligible Proceeds (USD)</Label><Input type="number" value={calcBase} onChange={e => setCalcBase(e.target.value)} className="h-9 text-xs" /></div>
                  <div className="rounded-xl border border-primary/25 bg-primary/[0.05] px-4 py-2.5">
                    <p className="text-[10px] font-semibold text-muted-foreground uppercase">Indicative Commission</p>
                    <p className="text-lg font-bold text-primary tabular-nums">{formatMoney(calcResult)}</p>
                  </div>
                </div>
              </PanelCard>
            </div>
          )}

          {tab === 'expenses' && (
            <PanelCard
              icon={FilePlus2}
              title="Expense Claim Management (Operational · Legal · Field)"
              description="Click Inspect to view approval pipeline, receipt metadata, and status controls"
              action={
                <div className="flex flex-wrap items-center gap-1.5">
                  {(['all', 'Operational', 'Legal', 'Field'] as const).map(s => (
                    <Button key={s} size="xs" variant={streamFilter === s ? 'default' : 'outline'} onClick={() => setStreamFilter(s)} className="text-[11px]">{s === 'all' ? 'All' : s}</Button>
                  ))}
                  <Button size="xs" className="gap-1" disabled={!canClaim} onClick={() => setClaimOpen(true)}><FilePlus2 className="size-3" /> New Claim</Button>
                </div>
              }
            >
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader><TableRow><TableHead>Claim / Stream</TableHead><TableHead>Case / Ref</TableHead><TableHead>Category & Provider</TableHead><TableHead>Submitted</TableHead><TableHead>Approved</TableHead><TableHead>Status</TableHead><TableHead className="text-right">Action</TableHead></TableRow></TableHeader>
                  <TableBody>
                    {filteredExpenses.map(e => (
                      <TableRow key={e.id}>
                        <TableCell className="text-xs"><div className="flex items-center gap-1.5 font-mono font-semibold text-primary">{e.stream === 'Legal' && <Gavel className="size-3" />}{e.stream === 'Field' && <MapPin className="size-3" />}{e.id}</div><div className="text-[10.5px] text-muted-foreground">{e.stream} · {e.date}</div></TableCell>
                        <TableCell className="text-xs"><div>{e.caseId}</div><div className="font-mono text-[10.5px] text-muted-foreground">{e.linkedRef}</div></TableCell>
                        <TableCell className="text-xs"><div className="font-medium">{e.category}</div><div className="text-[10.5px] text-muted-foreground">{e.provider} · {e.invoiceNo}</div></TableCell>
                        <TableCell className="text-xs font-semibold tabular-nums">{formatMoney(e.submittedAmount)}</TableCell>
                        <TableCell className="text-xs font-semibold text-success tabular-nums">{e.approvedAmount > 0 ? formatMoney(e.approvedAmount) : '—'}</TableCell>
                        <TableCell><StatusPill status={e.status} /></TableCell>
                        <TableCell className="text-right"><Button size="xs" variant="outline" onClick={() => setExpSheet(e)}><Eye className="mr-1 size-3" /> Inspect</Button></TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </PanelCard>
          )}

          {tab === 'deductions' && (
            <div className="grid gap-4 lg:grid-cols-2">
              <PanelCard icon={ShieldCheck} title="Authorised Deductions & Withholding" description="Every deduction displays its contractual or statutory basis">
                <div className="space-y-2.5 text-xs">
                  {DEDUCTIONS.map(d => (
                    <div key={d.id} className="rounded-xl border border-border/60 bg-background/55 p-3">
                      <div className="flex items-center justify-between gap-2"><span className="font-mono font-semibold text-primary">{d.id} · {d.category}</span><StatusPill status={d.status} /></div>
                      <p className="mt-1 font-semibold text-destructive tabular-nums">-{formatMoney(d.amount)}</p>
                      <p className="text-[11px] text-muted-foreground">{d.basis}</p>
                      <p className="mt-0.5 text-[10.5px] text-primary">Release: {d.condition}</p>
                    </div>
                  ))}
                </div>
              </PanelCard>

              <PanelCard icon={ClipboardCheck} title="Remuneration Summary Statement (Dec 2026)" description="Consolidated gross remuneration less authorised holds">
                <div className="space-y-2 text-xs">
                  <div className="flex justify-between py-1"><span>Gross Commissions & Fixed Fees</span><span className="font-semibold tabular-nums">{formatMoney(totalFeesEarned)}</span></div>
                  <div className="flex justify-between py-1"><span>Approved Legal & Field Expenses</span><span className="font-semibold tabular-nums">{formatMoney(totalExpApproved)}</span></div>
                  <div className="flex justify-between py-1 text-destructive"><span>Deductions & Withholdings</span><span className="font-semibold tabular-nums">-{formatMoney(4070)}</span></div>
                  <div className="flex justify-between border-t border-border/70 pt-2.5 text-sm font-bold"><span>Net Remuneration Estimate</span><span className="text-primary tabular-nums">{formatMoney(totalFeesEarned + totalExpApproved - 4070)}</span></div>
                  <div className="flex gap-2 pt-3">
                    <Button size="sm" variant="outline" className="flex-1 gap-1.5" onClick={handleDownloadRemuneration}><Download className="size-3.5" /> Export CSV</Button>
                    <Button size="sm" variant="outline" className="flex-1" onClick={() => navigate('/settlement-reconciliation')}>Settlement View</Button>
                  </div>
                </div>
              </PanelCard>
            </div>
          )}

          {tab === 'disputes' && (
            <PanelCard icon={MessageSquare} title="Fee & Expense Disputes Register" description="Track formal lifecycle from submission through financial adjustment and closure" action={<Button size="xs" disabled={!canDispute} onClick={() => setDisputeOpen(true)}>New Dispute</Button>}>
              <div className="space-y-2.5 text-xs">
                {disputes.map(d => (
                  <Card key={d.id} className="glass-card rounded-xl border border-border/60 p-3.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2"><span className="font-mono font-semibold text-primary">{d.id}</span><span className="font-semibold">{d.category} ({d.ref})</span></div>
                      <div className="flex items-center gap-2">
                        <StatusPill status={d.status} />
                        {d.status !== 'Closed' && (
                          <Button size="xs" variant="outline" onClick={() => setDisputes(prev => prev.map(x => {
                            if (x.id !== d.id) return x;
                            const idx = DISPUTE_STEPS.indexOf(x.status);
                            return { ...x, status: DISPUTE_STEPS[Math.min(DISPUTE_STEPS.length - 1, Math.max(0, idx + 1))] };
                          }))}>Advance Stage</Button>
                        )}
                      </div>
                    </div>
                    <p className="mt-1 font-semibold tabular-nums">Disputed: {formatMoney(d.amount)}</p>
                    <p className="mt-0.5 text-muted-foreground">{d.explanation}</p>
                  </Card>
                ))}
              </div>
            </PanelCard>
          )}
        </div>
      </div>

      {/* Fee Schedule Detail Sheet */}
      <Sheet open={Boolean(schedSheet)} onOpenChange={open => !open && setSchedSheet(null)}>
        <SheetContent className="sm:max-w-md overflow-y-auto">
          {schedSheet && (
            <>
              <SheetHeader><SheetTitle>{schedSheet.id} — {schedSheet.mandateId}</SheetTitle><SheetDescription>{schedSheet.category} · {schedSheet.version}</SheetDescription></SheetHeader>
              <div className="mt-5 space-y-2.5 rounded-xl border border-border/60 bg-muted/25 p-3.5 text-xs">
                <p><strong>Calculation Basis:</strong> {schedSheet.basis}</p>
                <p><strong>Rate / Amount:</strong> {schedSheet.rate}</p>
                <p><strong>Payment Trigger:</strong> {schedSheet.trigger}</p>
                <p><strong>Min / Max Cap:</strong> {schedSheet.minCap}</p>
                <p><strong>Exclusions:</strong> {schedSheet.exclusions}</p>
                <p><strong>Tax Treatment:</strong> {schedSheet.tax}</p>
                <p><strong>Contract Document:</strong> <span className="font-mono">{schedSheet.docRef}</span></p>
              </div>
            </>
          )}
        </SheetContent>
      </Sheet>

      {/* Expense Claim Detail & Approval Sheet */}
      <Sheet open={Boolean(activeExpSheet)} onOpenChange={open => !open && setExpSheet(null)}>
        <SheetContent className="sm:max-w-md overflow-y-auto">
          {activeExpSheet && (
            <>
              <SheetHeader><SheetTitle>{activeExpSheet.id} — {activeExpSheet.stream} Expense</SheetTitle><SheetDescription>{activeExpSheet.caseId} · {activeExpSheet.mandateId}</SheetDescription></SheetHeader>
              <div className="mt-5 space-y-4 text-xs">
                <LifecycleStepper sequence={EXPENSE_STEPS} current={activeExpSheet.status} />
                <div className="space-y-1.5 rounded-xl border border-border/60 bg-muted/25 p-3">
                  <p><strong>Category:</strong> {activeExpSheet.category}</p>
                  <p><strong>Provider / Invoice:</strong> {activeExpSheet.provider} · {activeExpSheet.invoiceNo}</p>
                  <p><strong>Submitted:</strong> {formatMoney(activeExpSheet.submittedAmount)} · By {activeExpSheet.submittedBy}</p>
                  <p><strong>Description:</strong> {activeExpSheet.description}</p>
                  {activeExpSheet.extraMeta && <p><strong>Stream Metadata:</strong> {activeExpSheet.extraMeta}</p>}
                  {activeExpSheet.reviewerNote && <p className="text-warning"><strong>Reviewer Note:</strong> {activeExpSheet.reviewerNote}</p>}
                </div>
                {activeExpSheet.status === 'Submitted' || activeExpSheet.status === 'Finance Review' ? (
                  <div className="flex gap-2">
                    <Button size="sm" variant="outline" className="flex-1" disabled={activeExpSheet.submittedBy === 'Current User'} onClick={() => setExpenses(prev => prev.map(x => (x.id === activeExpSheet.id ? { ...x, status: 'Approved', approvedAmount: x.submittedAmount } : x)))}>
                      {activeExpSheet.submittedBy === 'Current User' ? 'Self-Lock' : 'Approve (BoldFi)'}
                    </Button>
                    <Button size="sm" variant="outline" className="text-destructive" onClick={() => setExpenses(prev => prev.map(x => (x.id === activeExpSheet.id ? { ...x, status: 'Withdrawn' } : x)))}>Withdraw</Button>
                  </div>
                ) : null}
              </div>
            </>
          )}
        </SheetContent>
      </Sheet>

      {/* Submit Expense Claim Dialog (with Legal/Field stream fields) */}
      <Dialog open={claimOpen} onOpenChange={setClaimOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader><DialogTitle>Submit Recoverable Expense Claim</DialogTitle><DialogDescription>Links to case/mandate and checks for duplicate invoices.</DialogDescription></DialogHeader>
          <div className="space-y-3 text-xs">
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1"><Label className="text-xs">Recovery Case</Label><Select value={clCaseId} onValueChange={setClCaseId}><SelectTrigger className="h-9 text-xs"><SelectValue /></SelectTrigger><SelectContent>{FIN_CASE_REFS.map(c => <SelectItem key={c.caseId} value={c.caseId} className="text-xs">{c.caseId} · {c.debtor}</SelectItem>)}</SelectContent></Select></div>
              <div className="space-y-1"><Label className="text-xs">Claim Stream</Label><Select value={clStream} onValueChange={v => setClStream(v as ExpenseClaim['stream'])}><SelectTrigger className="h-9 text-xs"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="Operational">Operational</SelectItem><SelectItem value="Legal">Legal Cost</SelectItem><SelectItem value="Field">Field Expense</SelectItem></SelectContent></Select></div>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1"><Label className="text-xs">Category</Label><Select value={clCat} onValueChange={v => setClCat(v as (typeof EXPENSE_CATEGORIES)[number])}><SelectTrigger className="h-9 text-xs"><SelectValue /></SelectTrigger><SelectContent>{EXPENSE_CATEGORIES.map(c => <SelectItem key={c} value={c} className="text-xs">{c}</SelectItem>)}</SelectContent></Select></div>
              <div className="space-y-1"><Label className="text-xs">Amount (USD)</Label><Input type="number" value={clAmt} onChange={e => setClAmt(e.target.value)} className="h-9 text-xs" /></div>
            </div>
            <div className="grid gap-3 sm:grid-cols-3">
              <Input value={clInv} onChange={e => setClInv(e.target.value)} placeholder="Invoice No." className="h-9 text-xs font-mono" />
              <Input value={clProvider} onChange={e => setClProvider(e.target.value)} placeholder={clStream === 'Legal' ? 'Law Firm' : 'Service Provider'} className="h-9 text-xs" />
              <Input value={clLinkRef} onChange={e => setClLinkRef(e.target.value)} placeholder={clStream === 'Field' ? 'Field Visit ID' : 'Legal / Case Ref'} className="h-9 text-xs font-mono" />
            </div>
            {(clStream === 'Legal' || clStream === 'Field') && (
              <Input value={clExtra} onChange={e => setClExtra(e.target.value)} placeholder={clStream === 'Legal' ? 'Proceeding / Court Reference' : 'Location & Distance (e.g., Mombasa · 48 km)'} className="h-9 text-xs" />
            )}
            {isDupInvoice && <div className="flex items-center gap-2 rounded-lg border border-destructive/30 bg-destructive/5 p-2.5 text-[11px] text-destructive"><AlertTriangle className="size-3.5 shrink-0" />Duplicate invoice detected.</div>}
            <Textarea rows={2} value={clDesc} onChange={e => setClDesc(e.target.value)} placeholder="Business purpose..." className="text-xs" />
            <label className="flex items-start gap-2 rounded-lg border border-border/60 bg-muted/30 p-2.5"><Checkbox checked={clAck} onCheckedChange={v => setClAck(Boolean(v))} className="mt-0.5" /><span className="text-[11px] text-muted-foreground">Expense relates strictly to {clCase.mandateId}, is supported by receipts, and has not been claimed before.</span></label>
          </div>
          <DialogFooter className="gap-2">
            <Button variant="outline" size="sm" onClick={() => handleSubmitClaim('Draft')}>Save Draft</Button>
            <Button size="sm" disabled={!clAck || isDupInvoice || !clDesc.trim()} onClick={() => handleSubmitClaim('Submitted')}>Submit Claim</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Dispute Modal */}
      <Dialog open={disputeOpen} onOpenChange={setDisputeOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader><DialogTitle>Raise Fee or Expense Dispute</DialogTitle></DialogHeader>
          <div className="space-y-3 text-xs">
            <Input value={dpRef} onChange={e => setDpRef(e.target.value)} placeholder="Reference" className="h-9 text-xs font-mono" />
            <Input value={dpCat} onChange={e => setDpCat(e.target.value)} placeholder="Dispute Category" className="h-9 text-xs" />
            <Input type="number" value={dpAmt} onChange={e => setDpAmt(e.target.value)} placeholder="Amount (USD)" className="h-9 text-xs" />
            <Textarea rows={3} value={dpText} onChange={e => setDpText(e.target.value)} placeholder="Explanation & contractual basis..." className="text-xs" />
          </div>
          <DialogFooter><Button variant="outline" size="sm" onClick={() => setDisputeOpen(false)}>Cancel</Button><Button size="sm" disabled={!dpText.trim()} onClick={() => { setDisputes(prev => [{ id: `DSP-F0${prev.length + 1}`, ref: dpRef, category: dpCat, amount: Number(dpAmt) || 0, status: 'Submitted', explanation: dpText.trim() }, ...prev]); setDisputeOpen(false); setDpText(''); setTab('disputes'); }}>Submit Dispute</Button></DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
