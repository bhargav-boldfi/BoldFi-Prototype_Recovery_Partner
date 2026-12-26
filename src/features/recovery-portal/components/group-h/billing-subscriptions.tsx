import { useState } from 'react';
import {
  AlertTriangle,
  ArrowUpRight,
  CheckCircle2,
  CreditCard,
  Download,
  FileSpreadsheet,
  Gauge,
  History,
  Layers,
  Plus,
  ReceiptText,
  Scale,
  Search,
  Trash2,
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
  KpiTile,
  ModuleHero,
  ModuleTabBar,
  OVERVIEW_UI,
  PanelCard,
  StatusPill,
} from '../kit';
import { AdminControlBanner, canManageBilling, downloadCsv, PARTNER_ORG } from './group-h-data';

type TabId = 'overview' | 'plan' | 'invoices' | 'payments' | 'credits' | 'disputes';

interface InvoiceLine {
  item: string;
  qty: string;
  unit: string;
  amount: number;
}

interface InvoiceRow {
  id: string;
  period: string;
  issuedAt: string;
  dueDate: string;
  subtotal: number;
  tax: number;
  total: number;
  status: 'Paid' | 'Due' | 'Payment Failed' | 'Payment Pending';
  lines: InvoiceLine[];
}

interface PaymentMethodRow {
  id: string;
  type: 'Card' | 'ACH / Bank Mandate';
  label: string;
  expiry: string;
  isDefault: boolean;
  status: 'Active' | 'Action Required';
}

interface PaymentHistoryRow {
  id: string;
  invoiceId: string;
  method: string;
  date: string;
  amount: number;
  reference: string;
  status: 'Settled' | 'Failed' | 'Processing';
}

interface DisputeRow {
  id: string;
  invoiceId: string;
  lineItem: string;
  amount: string;
  reason: string;
  submittedAt: string;
  status: 'Under Review' | 'Resolved' | 'Withdrawn';
}

const TABS = [
  { id: 'overview', label: 'Billing Overview', icon: ReceiptText },
  { id: 'plan', label: 'Plan & Usage', icon: Gauge },
  { id: 'invoices', label: 'Invoices', icon: FileSpreadsheet },
  { id: 'payments', label: 'Payments & Failures', icon: CreditCard },
  { id: 'credits', label: 'Credits & Tax', icon: Layers },
  { id: 'disputes', label: 'Disputes & Exports', icon: Scale },
] as const;

const CHARGES_TREND = [
  { month: 'Jul', baseFee: 3200, apiOverage: 240, seatsAddon: 400 },
  { month: 'Aug', baseFee: 3200, apiOverage: 310, seatsAddon: 400 },
  { month: 'Sep', baseFee: 3200, apiOverage: 420, seatsAddon: 400 },
  { month: 'Oct', baseFee: 3200, apiOverage: 380, seatsAddon: 480 },
  { month: 'Nov', baseFee: 3200, apiOverage: 460, seatsAddon: 480 },
  { month: 'Dec', baseFee: 3200, apiOverage: 520, seatsAddon: 480 },
];

const INITIAL_INVOICES: InvoiceRow[] = [
  {
    id: 'INV-2026-12',
    period: 'Dec 2026',
    issuedAt: '01 Dec 2026',
    dueDate: '31 Dec 2026',
    subtotal: 4200,
    tax: 672,
    total: 4872,
    status: 'Due',
    lines: [
      { item: 'Enterprise Platform Subscription', qty: '1', unit: '$3,200.00', amount: 3200 },
      { item: 'Additional Active User Seats (12)', qty: '12', unit: '$40.00', amount: 480 },
      { item: 'API Call Volume Overage (26K)', qty: '26', unit: '$20.00', amount: 520 },
    ],
  },
  {
    id: 'INV-2026-11',
    period: 'Nov 2026',
    issuedAt: '01 Nov 2026',
    dueDate: '30 Nov 2026',
    subtotal: 4140,
    tax: 662,
    total: 4802,
    status: 'Payment Failed',
    lines: [
      { item: 'Enterprise Platform Subscription', qty: '1', unit: '$3,200.00', amount: 3200 },
      { item: 'Additional Active User Seats (12)', qty: '12', unit: '$40.00', amount: 480 },
      { item: 'API Call Volume Overage (23K)', qty: '23', unit: '$20.00', amount: 460 },
    ],
  },
  {
    id: 'INV-2026-10',
    period: 'Oct 2026',
    issuedAt: '01 Oct 2026',
    dueDate: '31 Oct 2026',
    subtotal: 4060,
    tax: 650,
    total: 4710,
    status: 'Paid',
    lines: [
      { item: 'Enterprise Platform Subscription', qty: '1', unit: '$3,200.00', amount: 3200 },
      { item: 'Additional Active User Seats (12)', qty: '12', unit: '$40.00', amount: 480 },
      { item: 'API Call Volume Overage (19K)', qty: '19', unit: '$20.00', amount: 380 },
    ],
  },
];

const INITIAL_METHODS: PaymentMethodRow[] = [
  { id: 'PM-01', type: 'Card', label: 'Visa Corporate •••• 4242', expiry: '09/28', isDefault: true, status: 'Action Required' },
  { id: 'PM-02', type: 'ACH / Bank Mandate', label: 'Standard Chartered USD •••• 1842', expiry: 'No expiry', isDefault: false, status: 'Active' },
];

const INITIAL_HISTORY: PaymentHistoryRow[] = [
  { id: 'PAY-703', invoiceId: 'INV-2026-11', method: 'Visa •••• 4242', date: '01 Dec 2026', amount: 4802, reference: 'CARD-DECLINE-LIMIT', status: 'Failed' },
  { id: 'PAY-702', invoiceId: 'INV-2026-10', method: 'Visa •••• 4242', date: '28 Oct 2026', amount: 4710, reference: 'TXN-8841209', status: 'Settled' },
  { id: 'PAY-701', invoiceId: 'INV-2026-09', method: 'ACH •••• 1842', date: '29 Sep 2026', amount: 4663, reference: 'ACH-5591021', status: 'Settled' },
];

const INITIAL_CREDITS = [
  { id: 'CRD-2026-04', appliesTo: 'INV-2026-10', amount: '$200.00', reason: 'API maintenance SLA goodwill credit', issuedAt: '15 Oct 2026', status: 'Applied' },
  { id: 'CRD-2026-05', appliesTo: 'Next Invoice', amount: '$150.00', reason: 'Over-billed seat adjustment (P. Otieno offboarding)', issuedAt: '10 Dec 2026', status: 'Available' },
];

const INITIAL_DISPUTES: DisputeRow[] = [
  {
    id: 'BD-108',
    invoiceId: 'INV-2026-12',
    lineItem: 'API Call Volume Overage (26K)',
    amount: '$140.00',
    reason: 'Sandbox health-check traffic appears counted alongside production quota.',
    submittedAt: '14 Dec 2026',
    status: 'Under Review',
  },
];

export function BillingSubscriptionsModule({
  activeRole,
  navigate,
}: {
  activeRole?: RoleId;
  navigate?: (path: string) => void;
}) {
  const canEdit = canManageBilling(activeRole);
  const [tab, setTab] = useState<TabId>('overview');
  const [invoices, setInvoices] = useState(INITIAL_INVOICES);
  const [invSearch, setInvSearch] = useState('');
  const [invStatus, setInvStatus] = useState('All');
  const [selectedInvoice, setSelectedInvoice] = useState<InvoiceRow | null>(null);
  const [methods, setMethods] = useState(INITIAL_METHODS);
  const [payHistory, setPayHistory] = useState(INITIAL_HISTORY);
  const [disputes, setDisputes] = useState(INITIAL_DISPUTES);
  const [currentPlan] = useState('Enterprise');
  const [cancelRequested, setCancelRequested] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  // Tax profile state
  const [taxId, setTaxId] = useState('P051482910K');
  const [vatRef, setVatRef] = useState('KE-VAT-STANDARD');
  const [billingEmail, setBillingEmail] = useState('ap@apexrecovery.example');
  const [billingAddr, setBillingAddr] = useState('18 Waiyaki Way, Tower B, Fl 9, Nairobi, Kenya');
  const [taxUpdatedAt, setTaxUpdatedAt] = useState('12 Nov 2026');

  // Modals
  const [planModalOpen, setPlanModalOpen] = useState(false);
  const [requestedPlan, setRequestedPlan] = useState('Institutional');
  const [planNote, setPlanNote] = useState('');

  const [cancelModalOpen, setCancelModalOpen] = useState(false);
  const [cancelReason, setCancelReason] = useState('');

  const [pmModalOpen, setPmModalOpen] = useState(false);
  const [pmType, setPmType] = useState<'Card' | 'ACH / Bank Mandate'>('ACH / Bank Mandate');
  const [pmLast4, setPmLast4] = useState('');

  const [dispModalOpen, setDispModalOpen] = useState(false);
  const [dispInv, setDispInv] = useState('INV-2026-12');
  const [dispLine, setDispLine] = useState('API Call Volume Overage (26K)');
  const [dispAmount, setDispAmount] = useState('$120.00');
  const [dispReason, setDispReason] = useState('');

  const flash = (msg: string) => {
    setNotice(msg);
    setTimeout(() => setNotice(null), 4500);
  };

  const failedInvoice = invoices.find(i => i.status === 'Payment Failed');

  const handleSetDefault = (id: string) => {
    setMethods(prev => prev.map(m => ({ ...m, isDefault: m.id === id })));
    flash('Default payment method updated for future platform invoices.');
  };

  const handleRemoveMethod = (id: string) => {
    const m = methods.find(x => x.id === id);
    if (!m || m.isDefault) return;
    setMethods(prev => prev.filter(x => x.id !== id));
    flash(`Removed payment method ${m.label}.`);
  };

  const handleRetryFailedPayment = () => {
    if (!failedInvoice) return;
    const activeAch = methods.find(m => m.type === 'ACH / Bank Mandate' && m.status === 'Active') ?? methods.find(m => m.isDefault);
    setInvoices(prev => prev.map(i => (i.id === failedInvoice.id ? { ...i, status: 'Payment Pending' } : i)));
    setPayHistory(prev => [
      {
        id: `PAY-${704 + prev.length}`,
        invoiceId: failedInvoice.id,
        method: activeAch?.label ?? 'ACH Mandate',
        date: '26 Dec 2026',
        amount: failedInvoice.total,
        reference: `RETRY-${Date.now().toString().slice(-5)}`,
        status: 'Processing',
      },
      ...prev,
    ]);
    flash(`Payment retry initiated for ${failedInvoice.id} using ${activeAch?.label ?? 'default method'}.`);
  };

  const handleAddMethod = () => {
    if (pmLast4.trim().length < 4) return;
    setMethods(prev => [
      ...prev,
      {
        id: `PM-0${prev.length + 1}`,
        type: pmType,
        label: pmType === 'Card' ? `Mastercard •••• ${pmLast4.slice(-4)}` : `Bank Mandate •••• ${pmLast4.slice(-4)}`,
        expiry: pmType === 'Card' ? '12/29' : 'No expiry',
        isDefault: false,
        status: 'Active',
      },
    ]);
    setPmModalOpen(false);
    setPmLast4('');
    flash('Payment method added.');
  };

  const handleSaveTaxProfile = () => {
    if (!taxId.trim() || !billingEmail.includes('@')) {
      flash('Enter a valid tax registration ID and corporate billing email.');
      return;
    }
    setTaxUpdatedAt('26 Dec 2026');
    flash('Tax & billing profile updated for future issued invoices.');
  };

  const handleSubmitDispute = () => {
    if (!dispReason.trim()) return;
    const id = `BD-${109 + disputes.length}`;
    setDisputes(prev => [
      {
        id,
        invoiceId: dispInv,
        lineItem: dispLine,
        amount: dispAmount,
        reason: dispReason.trim(),
        submittedAt: '26 Dec 2026',
        status: 'Under Review',
      },
      ...prev,
    ]);
    setDispModalOpen(false);
    setDispReason('');
    flash(`Billing dispute ${id} linked to ${dispInv}. Issued invoice remains immutable.`);
  };

  const visibleInvoices = invoices.filter(i => {
    const q = invSearch.trim().toLowerCase();
    const matchQ = !q || i.id.toLowerCase().includes(q) || i.period.toLowerCase().includes(q);
    const matchS = invStatus === 'All' || i.status === invStatus;
    return matchQ && matchS;
  });

  return (
    <div className={OVERVIEW_UI.shell}>
      <ModuleHero
        title="Billing, Subscription & Invoicing"
        description="Manage BoldFi platform subscription tiers, seat and API usage entitlements, immutable SaaS invoices, payment methods, credits, tax profile, and billing disputes."
        actions={
          navigate && (
            <Button size="sm" variant="outline" className="h-8 gap-1.5 bg-background/70 text-xs" onClick={() => navigate('/proceeds-accounting')}>
              Recovery Commissions (Group F) <ArrowUpRight className="size-3.5" />
            </Button>
          )
        }
        notice={
          notice ? (
            <div className="flex w-full items-center gap-2 text-xs text-primary">
              <CheckCircle2 className="size-4 shrink-0" />
              <span>{notice}</span>
            </div>
          ) : (
            <div className="flex w-full flex-wrap items-center justify-between gap-2 text-xs">
              <span className="text-muted-foreground">
                <strong className="text-foreground">Financial Separation:</strong> Platform subscription billing is strictly segregated from recovery proceeds, commissions, recoverable expenses, and partner payouts.
              </span>
              <StatusPill status="Segregated Ledger" tone="info" />
            </div>
          )
        }
      />

      <AdminControlBanner label="Platform Billing · Immutable Issued Invoices" extraNotice={cancelRequested ? 'Cancel requested' : undefined} navigate={navigate} />

      <div className={OVERVIEW_UI.tabsShell}>
        <ModuleTabBar tabs={TABS} activeId={tab} onChange={setTab} layoutId="billing-tabs" />

        <div className={OVERVIEW_UI.tabBody}>
          {tab === 'overview' && (
            <>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                <KpiTile icon={Gauge} label="Current Plan" value={currentPlan} note={cancelRequested ? 'Cancellation in review' : 'Annual · Renews Jan 2027'} tone={cancelRequested ? 'warning' : 'success'} onClick={() => setTab('plan')} />
                <KpiTile icon={ReceiptText} label="Current Invoice" value="$4,872" note="INV-2026-12 due 31 Dec" tone="info" onClick={() => setTab('invoices')} />
                <KpiTile icon={AlertTriangle} label="Payment Failed" value={failedInvoice ? '1 Invoice' : '0 Failed'} note={failedInvoice ? `${failedInvoice.id} · action needed` : 'All settled or processing'} tone={failedInvoice ? 'danger' : 'success'} onClick={() => setTab('payments')} />
                <KpiTile icon={Layers} label="Available Credit" value="$150.00" note="Auto-applies next cycle" tone="success" onClick={() => setTab('credits')} />
              </div>

              <PanelCard icon={ReceiptText} title="Monthly Platform Charges Breakdown (USD)" description="Base subscription fee, additional seat add-ons, and API volume overage">
                <div className="h-60">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={CHARGES_TREND} margin={{ top: 8, right: 12, left: -8, bottom: 4 }}>
                      <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.25} />
                      <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                      <YAxis tick={{ fontSize: 11 }} />
                      <Tooltip formatter={v => `$${v ?? 0}`} />
                      <Legend wrapperStyle={{ fontSize: 11 }} />
                      <Bar dataKey="baseFee" stackId="a" name="Base Plan" fill="#0052ff" />
                      <Bar dataKey="seatsAddon" stackId="a" name="Seat Add-ons" fill="#10b981" />
                      <Bar dataKey="apiOverage" stackId="a" name="API Overage" fill="#f59e0b" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </PanelCard>
            </>
          )}

          {tab === 'plan' && (
            <div className="space-y-5">
              <div className="grid gap-4 md:grid-cols-3">
                {[
                  { name: 'Growth', price: '$1,450/mo', seats: '25 seats', api: '100K calls/mo', active: false },
                  { name: 'Enterprise', price: '$3,200/mo', seats: '50 included + add-ons', api: '250K calls/mo', active: true },
                  { name: 'Institutional', price: '$5,800/mo', seats: 'Unlimited seats', api: '1M calls/mo + SLA', active: false },
                ].map(p => (
                  <Card key={p.name} className={`glass-card flex flex-col gap-3 rounded-2xl border p-5 ${p.active ? 'border-primary' : 'border-border/70'}`}>
                    <div className="flex items-center justify-between">
                      <h3 className="text-sm font-semibold">{p.name}</h3>
                      {p.active && <StatusPill status="Current Plan" tone="info" />}
                    </div>
                    <p className="text-2xl font-semibold tabular-nums">{p.price}</p>
                    <p className="text-xs text-muted-foreground">{p.seats} · {p.api}</p>
                    <Button
                      size="sm"
                      variant={p.active ? 'outline' : 'default'}
                      className="mt-auto text-xs"
                      disabled={p.active || !canEdit}
                      onClick={() => {
                        setRequestedPlan(p.name);
                        setPlanModalOpen(true);
                      }}
                    >
                      {p.active ? 'Active Subscription' : `Request ${p.name}`}
                    </Button>
                  </Card>
                ))}
              </div>

              <PanelCard
                icon={Gauge}
                title="Usage & Entitlements vs Plan Quotas"
                description="Real-time consumption for December 2026 billing period"
                action={
                  <Button size="xs" variant="outline" className="text-destructive" disabled={!canEdit || cancelRequested} onClick={() => setCancelModalOpen(true)}>
                    {cancelRequested ? 'Cancellation Requested' : 'Request Cancellation'}
                  </Button>
                }
              >
                <div className="grid gap-4 md:grid-cols-2">
                  {[
                    { label: 'Active User Seats', used: '62 / 62 (12 add-on)', pct: 100 },
                    { label: 'Production API Requests', used: '276K / 250K (+26K overage)', pct: 100 },
                    { label: 'Document Evidence Storage', used: '412 GB / 1 TB', pct: 41 },
                    { label: 'Scheduled Analytics Exports', used: '6 / 20 active', pct: 30 },
                  ].map(u => (
                    <div key={u.label} className="rounded-xl border border-border/60 bg-background/60 p-3.5">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-medium">{u.label}</span>
                        <span className="tabular-nums text-muted-foreground">{u.used}</span>
                      </div>
                      <Progress value={u.pct} className="mt-2 h-2" />
                    </div>
                  ))}
                </div>
              </PanelCard>
            </div>
          )}

          {tab === 'invoices' && (
            <PanelCard
              icon={FileSpreadsheet}
              title="Invoice Register"
              description="Issued invoices are immutable financial records. Adjustments are issued solely via credit notes."
              action={
                <div className="flex flex-wrap items-center gap-2">
                  <div className="relative">
                    <Search className="pointer-events-none absolute top-2 left-2.5 size-3.5 text-muted-foreground" />
                    <Input className="h-8 w-40 pl-8 text-xs" placeholder="Search invoice..." value={invSearch} onChange={e => setInvSearch(e.target.value)} />
                  </div>
                  <Select value={invStatus} onValueChange={setInvStatus}>
                    <SelectTrigger className="h-8 w-36 text-xs"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="All">All Status</SelectItem>
                      <SelectItem value="Paid">Paid</SelectItem>
                      <SelectItem value="Due">Due</SelectItem>
                      <SelectItem value="Payment Failed">Payment Failed</SelectItem>
                      <SelectItem value="Payment Pending">Payment Pending</SelectItem>
                    </SelectContent>
                  </Select>
                  <Button
                    size="sm"
                    variant="outline"
                    className="h-8 gap-1.5 text-xs"
                    onClick={() =>
                      downloadCsv(
                        'platform-invoices.csv',
                        ['Invoice ID', 'Period', 'Issued', 'Due', 'Subtotal', 'Tax', 'Total', 'Status'],
                        visibleInvoices.map(i => [i.id, i.period, i.issuedAt, i.dueDate, i.subtotal, i.tax, i.total, i.status]),
                      )
                    }
                  >
                    <Download className="size-3.5" /> CSV
                  </Button>
                </div>
              }
            >
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Invoice</TableHead>
                      <TableHead>Billing Period</TableHead>
                      <TableHead>Issued</TableHead>
                      <TableHead>Due Date</TableHead>
                      <TableHead className="text-right">Total (USD)</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="text-right">Action</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {visibleInvoices.map(inv => (
                      <TableRow key={inv.id}>
                        <TableCell className="font-mono text-xs font-semibold">{inv.id}</TableCell>
                        <TableCell className="text-xs">{inv.period}</TableCell>
                        <TableCell className="text-xs tabular-nums">{inv.issuedAt}</TableCell>
                        <TableCell className="text-xs tabular-nums">{inv.dueDate}</TableCell>
                        <TableCell className="text-right text-xs font-semibold tabular-nums">${inv.total.toLocaleString()}</TableCell>
                        <TableCell><StatusPill status={inv.status} /></TableCell>
                        <TableCell className="text-right">
                          <Button size="xs" variant="outline" onClick={() => setSelectedInvoice(inv)}>View Detail</Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </PanelCard>
          )}

          {tab === 'payments' && (
            <div className="space-y-5">
              <PanelCard icon={AlertTriangle} title="Payment Failure Centre" description="Resolve declined platform invoice collections before grace period ends">
                {failedInvoice ? (
                  <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-destructive/30 bg-destructive/[0.06] p-4 text-xs">
                    <div>
                      <p className="font-semibold text-destructive">{failedInvoice.id} (${failedInvoice.total.toLocaleString()}.00) — Card declined (issuer spending limit)</p>
                      <p className="mt-0.5 text-muted-foreground">Retry scheduled for 28 Dec 2026. Initiate an immediate retry using verified ACH mandate PM-02.</p>
                    </div>
                    <Button size="sm" disabled={!canEdit} onClick={handleRetryFailedPayment}>
                      Retry Payment Now
                    </Button>
                  </div>
                ) : (
                  <div className="rounded-xl border border-success/30 bg-success/[0.06] p-4 text-xs text-success">
                    No failed invoice collections require action. Recent retry is processing cleanly.
                  </div>
                )}
              </PanelCard>

              <PanelCard
                icon={CreditCard}
                title="Payment Methods"
                description="Masked corporate cards and ACH mandates for platform subscription fees"
                action={
                  <Button size="sm" className="h-8 gap-1.5 text-xs" disabled={!canEdit} onClick={() => setPmModalOpen(true)}>
                    <Plus className="size-3.5" /> Add Method
                  </Button>
                }
              >
                <div className="grid gap-3 md:grid-cols-2">
                  {methods.map(m => (
                    <Card key={m.id} className="glass-card rounded-xl border border-border/70 p-4 text-xs">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="font-semibold">{m.label}</p>
                          <p className="text-[11px] text-muted-foreground">{m.type} · Expiry {m.expiry}</p>
                        </div>
                        <StatusPill status={m.isDefault ? 'Default' : m.status} tone={m.isDefault ? 'info' : m.status === 'Active' ? 'success' : 'warning'} />
                      </div>
                      {!m.isDefault && canEdit && (
                        <div className="mt-3 flex items-center gap-2">
                          <Button size="xs" variant="outline" onClick={() => handleSetDefault(m.id)}>Set as default</Button>
                          <Button size="xs" variant="ghost" className="text-destructive" onClick={() => handleRemoveMethod(m.id)}>
                            <Trash2 className="size-3" />
                          </Button>
                        </div>
                      )}
                    </Card>
                  ))}
                </div>
              </PanelCard>

              <PanelCard
                icon={History}
                title="Payment History"
                description="Chronological record of platform subscription collections and retries"
                action={
                  <Button
                    size="sm"
                    variant="outline"
                    className="h-8 gap-1.5 text-xs"
                    onClick={() =>
                      downloadCsv(
                        'platform-payment-history.csv',
                        ['Payment ID', 'Invoice', 'Method', 'Date', 'Amount (USD)', 'Reference', 'Status'],
                        payHistory.map(p => [p.id, p.invoiceId, p.method, p.date, p.amount, p.reference, p.status]),
                      )
                    }
                  >
                    <Download className="size-3.5" /> Export CSV
                  </Button>
                }
              >
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Payment ID</TableHead>
                        <TableHead>Invoice</TableHead>
                        <TableHead>Method</TableHead>
                        <TableHead>Date</TableHead>
                        <TableHead>Reference</TableHead>
                        <TableHead className="text-right">Amount</TableHead>
                        <TableHead>Status</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {payHistory.map(p => (
                        <TableRow key={p.id}>
                          <TableCell className="font-mono text-[11px]">{p.id}</TableCell>
                          <TableCell className="font-mono text-[11px]">{p.invoiceId}</TableCell>
                          <TableCell className="text-xs">{p.method}</TableCell>
                          <TableCell className="text-xs tabular-nums">{p.date}</TableCell>
                          <TableCell className="font-mono text-[11px] text-muted-foreground">{p.reference}</TableCell>
                          <TableCell className="text-right text-xs font-semibold tabular-nums">${p.amount.toLocaleString()}</TableCell>
                          <TableCell><StatusPill status={p.status} /></TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </PanelCard>
            </div>
          )}

          {tab === 'credits' && (
            <div className="grid gap-5 xl:grid-cols-2">
              <PanelCard icon={Layers} title="Credits & Adjustments" description="Credit notes adjust balances without overwriting original issued invoices">
                <div className="space-y-2.5">
                  {INITIAL_CREDITS.map(c => (
                    <div key={c.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border/60 bg-background/60 p-3.5 text-xs">
                      <div>
                        <p className="font-semibold">{c.id} · {c.amount}</p>
                        <p className="text-[11px] text-muted-foreground">{c.reason}</p>
                        <p className="mt-0.5 text-[10px] text-primary">Applies to: {c.appliesTo} (Issued {c.issuedAt} · original invoice preserved)</p>
                      </div>
                      <StatusPill status={c.status} />
                    </div>
                  ))}
                </div>
              </PanelCard>

              <PanelCard icon={ReceiptText} title="Tax & Billing Profile" description={`Legal entity billing metadata for ${PARTNER_ORG.legalName} · Updated ${taxUpdatedAt}`}>
                <div className="space-y-3">
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div className="space-y-1.5"><Label className="text-xs">Tax Registration ID</Label><Input className="h-9 text-xs" value={taxId} onChange={e => setTaxId(e.target.value)} /></div>
                    <div className="space-y-1.5"><Label className="text-xs">VAT / Tax Regime</Label><Input className="h-9 text-xs" value={vatRef} onChange={e => setVatRef(e.target.value)} /></div>
                  </div>
                  <div className="space-y-1.5"><Label className="text-xs">Billing Contact Email</Label><Input className="h-9 text-xs" value={billingEmail} onChange={e => setBillingEmail(e.target.value)} /></div>
                  <div className="space-y-1.5"><Label className="text-xs">Billing Address</Label><Textarea rows={2} className="text-xs" value={billingAddr} onChange={e => setBillingAddr(e.target.value)} /></div>
                  <div className="flex justify-end">
                    <Button size="sm" disabled={!canEdit} onClick={handleSaveTaxProfile}>Save Billing Profile</Button>
                  </div>
                </div>
              </PanelCard>
            </div>
          )}

          {tab === 'disputes' && (
            <div className="space-y-5">
              <PanelCard
                icon={Scale}
                title="Billing Disputes"
                description="Line-item invoice challenges tracked separately from recovery case disputes"
                action={
                  <Button size="sm" className="h-8 gap-1.5 text-xs" disabled={!canEdit} onClick={() => setDispModalOpen(true)}>
                    <Plus className="size-3.5" /> Raise Billing Dispute
                  </Button>
                }
              >
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Dispute</TableHead>
                        <TableHead>Invoice</TableHead>
                        <TableHead>Line Item</TableHead>
                        <TableHead>Amount</TableHead>
                        <TableHead>Reason</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead className="text-right">Action</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {disputes.map(d => (
                        <TableRow key={d.id}>
                          <TableCell className="font-mono text-[11px] font-medium">{d.id}</TableCell>
                          <TableCell className="font-mono text-[11px]">{d.invoiceId}</TableCell>
                          <TableCell className="text-xs font-medium">{d.lineItem}</TableCell>
                          <TableCell className="text-xs tabular-nums">{d.amount}</TableCell>
                          <TableCell className="text-xs text-muted-foreground">{d.reason}</TableCell>
                          <TableCell><StatusPill status={d.status} /></TableCell>
                          <TableCell className="text-right">
                            {d.status === 'Under Review' && canEdit && (
                              <Button
                                size="xs"
                                variant="outline"
                                onClick={() => {
                                  setDisputes(prev => prev.map(x => (x.id === d.id ? { ...x, status: 'Withdrawn' } : x)));
                                  flash(`Billing dispute ${d.id} withdrawn.`);
                                }}
                              >
                                Withdraw
                              </Button>
                            )}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </PanelCard>

              <PanelCard icon={Download} title="Billing Export Centre" description="Download dedicated CSV statements for finance and tax reconciliation">
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                  <Card className="glass-card flex flex-col gap-2 rounded-xl border border-border/70 p-4 text-xs">
                    <p className="font-semibold">Invoice Ledger CSV</p>
                    <p className="text-[11px] text-muted-foreground">Issued invoices, VAT, and totals</p>
                    <Button size="xs" variant="outline" className="mt-auto w-fit gap-1" onClick={() => downloadCsv('invoice-ledger.csv', ['Invoice', 'Period', 'Issued', 'Due', 'Subtotal', 'Tax', 'Total', 'Status'], invoices.map(i => [i.id, i.period, i.issuedAt, i.dueDate, i.subtotal, i.tax, i.total, i.status]))}>
                      <Download className="size-3" /> Download
                    </Button>
                  </Card>
                  <Card className="glass-card flex flex-col gap-2 rounded-xl border border-border/70 p-4 text-xs">
                    <p className="font-semibold">Usage & Charges CSV</p>
                    <p className="text-[11px] text-muted-foreground">Monthly base, seat, and API charges</p>
                    <Button size="xs" variant="outline" className="mt-auto w-fit gap-1" onClick={() => downloadCsv('usage-charges.csv', ['Month', 'Base Fee', 'Seat Add-ons', 'API Overage'], CHARGES_TREND.map(c => [c.month, c.baseFee, c.seatsAddon, c.apiOverage]))}>
                      <Download className="size-3" /> Download
                    </Button>
                  </Card>
                  <Card className="glass-card flex flex-col gap-2 rounded-xl border border-border/70 p-4 text-xs">
                    <p className="font-semibold">Credits & Adjustments CSV</p>
                    <p className="text-[11px] text-muted-foreground">Applied and available credit notes</p>
                    <Button size="xs" variant="outline" className="mt-auto w-fit gap-1" onClick={() => downloadCsv('credits-adjustments.csv', ['Credit ID', 'Applies To', 'Amount', 'Reason', 'Issued', 'Status'], INITIAL_CREDITS.map(c => [c.id, c.appliesTo, c.amount, c.reason, c.issuedAt, c.status]))}>
                      <Download className="size-3" /> Download
                    </Button>
                  </Card>
                  <Card className="glass-card flex flex-col gap-2 rounded-xl border border-border/70 p-4 text-xs">
                    <p className="font-semibold">Tax Profile Summary CSV</p>
                    <p className="text-[11px] text-muted-foreground">Tax ID, regime, and billing contact</p>
                    <Button size="xs" variant="outline" className="mt-auto w-fit gap-1" onClick={() => downloadCsv('tax-summary.csv', ['Entity', 'Tax ID', 'Regime', 'Billing Email', 'Address', 'Updated'], [[PARTNER_ORG.legalName, taxId, vatRef, billingEmail, billingAddr, taxUpdatedAt]])}>
                      <Download className="size-3" /> Download
                    </Button>
                  </Card>
                </div>
              </PanelCard>
            </div>
          )}
        </div>
      </div>

      {/* Invoice Detail Sheet */}
      <Sheet open={!!selectedInvoice} onOpenChange={open => !open && setSelectedInvoice(null)}>
        <SheetContent className="w-full sm:max-w-lg">
          {selectedInvoice && (
            <>
              <SheetHeader>
                <SheetTitle>{selectedInvoice.id} — {selectedInvoice.period}</SheetTitle>
                <SheetDescription>Immutable issued invoice · Due {selectedInvoice.dueDate}</SheetDescription>
              </SheetHeader>
              <div className="mt-5 space-y-4 text-xs">
                <StatusPill status={selectedInvoice.status} />
                <div className="rounded-xl border border-border/60">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Line Item</TableHead>
                        <TableHead>Qty</TableHead>
                        <TableHead className="text-right">Amount</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {selectedInvoice.lines.map(l => (
                        <TableRow key={l.item}>
                          <TableCell className="text-xs">{l.item}</TableCell>
                          <TableCell className="text-xs tabular-nums">{l.qty}</TableCell>
                          <TableCell className="text-right text-xs tabular-nums">${l.amount.toLocaleString()}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
                <div className="space-y-1 rounded-xl border border-border/60 bg-muted/40 p-3 text-xs">
                  <div className="flex justify-between"><span>Subtotal</span><span className="tabular-nums">${selectedInvoice.subtotal.toLocaleString()}</span></div>
                  <div className="flex justify-between"><span>VAT / Tax (16%)</span><span className="tabular-nums">${selectedInvoice.tax.toLocaleString()}</span></div>
                  <div className="flex justify-between border-t border-border/60 pt-1.5 font-semibold"><span>Total</span><span className="tabular-nums">${selectedInvoice.total.toLocaleString()}</span></div>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Button size="sm" variant="outline" className="gap-1.5" onClick={() => downloadCsv(`${selectedInvoice.id}.csv`, ['Item', 'Qty', 'Unit', 'Amount'], selectedInvoice.lines.map(l => [l.item, l.qty, l.unit, l.amount]))}>
                    <Download className="size-3.5" /> Export Line Items
                  </Button>
                  <Button size="sm" variant="outline" onClick={() => { setDispInv(selectedInvoice.id); setDispLine(selectedInvoice.lines[0].item); setSelectedInvoice(null); setDispModalOpen(true); }}>
                    Dispute Line Item
                  </Button>
                </div>
              </div>
            </>
          )}
        </SheetContent>
      </Sheet>

      {/* Plan Change Request Modal */}
      <Dialog open={planModalOpen} onOpenChange={setPlanModalOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-base">Request Plan Change — {requestedPlan}</DialogTitle>
            <DialogDescription className="text-xs">Tier changes take effect at the next billing cycle following commercial confirmation.</DialogDescription>
          </DialogHeader>
          <Textarea rows={3} className="text-xs" value={planNote} onChange={e => setPlanNote(e.target.value)} placeholder="Add expected seat growth or contract term preference..." />
          <DialogFooter>
            <Button size="sm" variant="outline" onClick={() => setPlanModalOpen(false)}>Cancel</Button>
            <Button size="sm" onClick={() => { setPlanModalOpen(false); setPlanNote(''); flash(`Subscription change request to ${requestedPlan} submitted.`); }}>Submit Request</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Cancellation Request Modal */}
      <Dialog open={cancelModalOpen} onOpenChange={setCancelModalOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-base">Request Subscription Cancellation</DialogTitle>
            <DialogDescription className="text-xs">Cancellation requests require commercial notice review and apply at the end of the current contract term.</DialogDescription>
          </DialogHeader>
          <Textarea rows={3} className="text-xs" value={cancelReason} onChange={e => setCancelReason(e.target.value)} placeholder="Reason for cancellation request..." />
          <DialogFooter>
            <Button size="sm" variant="outline" onClick={() => setCancelModalOpen(false)}>Keep Plan</Button>
            <Button size="sm" variant="destructive" onClick={() => { setCancelRequested(true); setCancelModalOpen(false); setCancelReason(''); flash('Subscription cancellation request logged for end-of-term review.'); }}>
              Submit Cancellation Request
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Add Payment Method Modal */}
      <Dialog open={pmModalOpen} onOpenChange={setPmModalOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-base">Add Payment Method</DialogTitle>
            <DialogDescription className="text-xs">Sensitive details are tokenised — only masked last 4 digits are displayed.</DialogDescription>
          </DialogHeader>
          <div className="space-y-3 py-1">
            <div className="space-y-1.5">
              <Label className="text-xs">Method Type</Label>
              <Select value={pmType} onValueChange={v => setPmType(v as PaymentMethodRow['type'])}>
                <SelectTrigger className="h-9 text-xs"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="ACH / Bank Mandate">ACH / Bank Mandate</SelectItem>
                  <SelectItem value="Card">Corporate Card</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">Last 4 Digits</Label>
              <Input className="h-9 text-xs" maxLength={4} value={pmLast4} onChange={e => setPmLast4(e.target.value.replace(/\D/g, ''))} placeholder="8841" />
            </div>
          </div>
          <DialogFooter>
            <Button size="sm" variant="outline" onClick={() => setPmModalOpen(false)}>Cancel</Button>
            <Button size="sm" onClick={handleAddMethod}>Save Method</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Raise Billing Dispute Modal */}
      <Dialog open={dispModalOpen} onOpenChange={setDispModalOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-base">Raise Billing Dispute</DialogTitle>
            <DialogDescription className="text-xs">Disputes link directly to an invoice line item without modifying the issued invoice.</DialogDescription>
          </DialogHeader>
          <div className="space-y-3 py-1">
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label className="text-xs">Invoice</Label>
                <Select value={dispInv} onValueChange={setDispInv}>
                  <SelectTrigger className="h-9 text-xs"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {invoices.map(i => <SelectItem key={i.id} value={i.id}>{i.id}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5"><Label className="text-xs">Disputed Amount</Label><Input className="h-9 text-xs" value={dispAmount} onChange={e => setDispAmount(e.target.value)} /></div>
            </div>
            <div className="space-y-1.5"><Label className="text-xs">Line Item</Label><Input className="h-9 text-xs" value={dispLine} onChange={e => setDispLine(e.target.value)} /></div>
            <div className="space-y-1.5"><Label className="text-xs">Reason</Label><Textarea rows={3} className="text-xs" value={dispReason} onChange={e => setDispReason(e.target.value)} /></div>
          </div>
          <DialogFooter>
            <Button size="sm" variant="outline" onClick={() => setDispModalOpen(false)}>Cancel</Button>
            <Button size="sm" onClick={handleSubmitDispute}>Submit Dispute</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
