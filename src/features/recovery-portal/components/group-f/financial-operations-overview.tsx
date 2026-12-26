import {
  AlertTriangle,
  ArrowRight,
  ArrowUpRight,
  BadgeDollarSign,
  Banknote,
  BarChart3,
  Building2,
  CheckCircle2,
  Clock,
  HandCoins,
  Landmark,
  ReceiptText,
  Scale,
  ShieldCheck,
  Wallet,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import {
  KpiTile,
  ModuleHero,
  ModuleScopeStrip,
  OVERVIEW_UI,
  PanelCard,
  StatusPill,
} from '../kit';
import { FEE_BREAKDOWN_DATA, FIN_TREND_DATA } from './group-f-data';

const PIE_COLORS = ['#0052ff', '#10b981', '#8b5cf6', '#f59e0b'];

const PILLARS = [
  {
    step: 'Collect & Declare',
    title: 'Recovery Proceeds & Collections Accounting',
    path: '/proceeds-accounting',
    icon: HandCoins,
    metrics: [
      { label: 'Declared', value: '$336K' },
      { label: 'Verified', value: '$291K' },
      { label: 'Unallocated', value: '$12.4K' },
    ],
    summary:
      'Collection register, payment declarations with duplicate-reference detection, evidence SHA-256 verification, obligation allocations, reversals, and outstanding balances.',
  },
  {
    step: 'Match & Settle',
    title: 'Settlement & Financial Reconciliation',
    path: '/settlement-reconciliation',
    icon: ReceiptText,
    metrics: [
      { label: 'Matched', value: '98.2%' },
      { label: 'Exceptions', value: '2' },
      { label: 'Net Payable', value: '$24.6K' },
    ],
    summary:
      'Settlement periods, partner settlement register, calculation component review, multi-source reconciliation engine, exception workflows, versioned statements, and payouts.',
  },
  {
    step: 'Earn & Claim',
    title: 'Fees, Commissions & Expenses',
    path: '/fees-commissions-expenses',
    icon: BadgeDollarSign,
    metrics: [
      { label: 'Fees Earned', value: '$23.4K' },
      { label: 'Exp. Pending', value: '$2.1K' },
      { label: 'Disputed', value: '$850' },
    ],
    summary:
      'Read-only mandate fee schedules, versioned commission rules, recovery fee register, expense claims (legal & field), approval tracking, deductions, and fee disputes.',
  },
  {
    step: 'Remit & Rail',
    title: 'Accounts, Wallets & Capital Provider Settlements',
    path: '/accounts-settlements',
    icon: Landmark,
    metrics: [
      { label: 'Bank Accts', value: '4' },
      { label: 'Wallets', value: '3' },
      { label: 'Remitted MTD', value: '$264K' },
    ],
    summary:
      'Verified banking accounts, escrow & institutional wallet integrations, FX-locked capital provider remittance instructions, auto-sweep rules, and payout finality tracking.',
  },
];

const CONTROL_BOUNDARIES = [
  {
    title: 'Payment Declaration ≠ Verified Funds',
    description:
      'Uploaded receipts and partner declarations remain unverified until confirmed independently by BoldFi financial verification.',
    owner: 'Payment Verification Authority',
  },
  {
    title: 'Bank Acceptance ≠ Settlement Finality',
    description:
      'Payment instructions distinguish submitted, bank accepted, processing, settled, and reconciled states across all payout and remittance rails.',
    owner: 'Banking & Treasury Control',
  },
  {
    title: 'Authoritative Ledger & Fee Schedules',
    description:
      'Partners cannot edit verified records, overwrite issued statements, modify signed mandate fee schedules, or approve their own payable amounts.',
    owner: 'BoldFi Accounting & Settlement',
  },
];

const ACTION_QUEUE = [
  { title: 'COL-1003 ($45,000) awaiting bank confirmation verification', detail: 'MT103 received for Rift Valley Agro (RC-2026-0124); verification SLA due 27 Dec.', path: '/proceeds-accounting', status: 'Pending Verification' },
  { title: 'Reconciliation exception EXC-F01 ($2,400 amount mismatch)', detail: 'Declared $62,400 vs verified bank credit $60,000 (intermediary fee check).', path: '/settlement-reconciliation', status: 'Exception Raised' },
  { title: 'Legal cost claim EXP-304 ($1,450) needs supporting invoice', detail: 'External counsel filing receipt requested before Finance approval.', path: '/fees-commissions-expenses', status: 'Clarification Required' },
  { title: 'Remittance REM-501 ($164,500) to BoldFi Gulf SPV awaiting finality', detail: 'Bank accepted instruction — awaiting final settled confirmation.', path: '/accounts-settlements', status: 'Bank Accepted' },
];

export function FinancialOperationsOverview({
  navigate,
}: {
  navigate: (path: string) => void;
}) {
  return (
    <div className={OVERVIEW_UI.shell}>
      <ModuleHero
        title="Financial Operations — Overview"
        description="Consolidated command centre connecting debtor collection declarations, authoritative verification and allocation, settlement reconciliation, contractual remuneration, expense reimbursement, and capital provider remittance rails."
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Button size="sm" variant="outline" className="h-8 gap-1.5 bg-background/70 text-xs" onClick={() => navigate('/accounts-settlements')}>
              Accounts & Wallets <ArrowUpRight className="size-3.5" />
            </Button>
            <Button size="sm" className="h-8 gap-1.5 text-xs shadow-sm" onClick={() => navigate('/proceeds-accounting')}>
              Declare Collection <ArrowUpRight className="size-3.5" />
            </Button>
          </div>
        }
      />

      <ModuleScopeStrip>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <KpiTile icon={HandCoins} label="Total Declared" value="$336K" note="December cycle" tone="info" onClick={() => navigate('/proceeds-accounting')} />
          <KpiTile icon={CheckCircle2} label="Verified Collections" value="$291K" note="86.6% verified" tone="success" onClick={() => navigate('/proceeds-accounting')} />
          <KpiTile icon={Clock} label="Pending Verification" value="$45K" note="1 declaration" tone="warning" onClick={() => navigate('/proceeds-accounting')} />
          <KpiTile icon={Scale} label="Unallocated Proceeds" value="$12.4K" note="2 suspense refs" tone="warning" onClick={() => navigate('/proceeds-accounting')} />
          <KpiTile icon={Banknote} label="Outstanding Balance" value="$1.24M" note="4 active cases" tone="neutral" onClick={() => navigate('/proceeds-accounting')} />
          <KpiTile icon={AlertTriangle} label="Reconciliation Open" value="$2.4K" note="2 exceptions" tone="danger" onClick={() => navigate('/settlement-reconciliation')} />
          <KpiTile icon={BadgeDollarSign} label="Fees Earned (MTD)" value="$23.4K" note="Commission + fixed" tone="success" onClick={() => navigate('/fees-commissions-expenses')} />
          <KpiTile icon={ReceiptText} label="Expenses Pending" value="$2.1K" note="3 claims in review" tone="warning" onClick={() => navigate('/fees-commissions-expenses')} />
          <KpiTile icon={Wallet} label="Net Settlement Due" value="$24.6K" note="After adjustments" tone="info" onClick={() => navigate('/settlement-reconciliation')} />
          <KpiTile icon={Building2} label="Remitted to Providers" value="$264K" note="Verified rails MTD" tone="success" onClick={() => navigate('/accounts-settlements')} />
        </div>
      </ModuleScopeStrip>

      <div className={cn(OVERVIEW_UI.tabsShell, 'p-4 sm:p-5')}>
        <div className="flex flex-col gap-5">
          {/* End-to-End Financial Lifecycle Bar */}
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-border/60 bg-background/55 px-4 py-3 text-xs">
            {[
              { label: '1. Collection & Declaration', path: '/proceeds-accounting' },
              { label: '2. Reconciliation & Match', path: '/settlement-reconciliation' },
              { label: '3. Fees & Expenses', path: '/fees-commissions-expenses' },
              { label: '4. Payout & Provider Remittance', path: '/accounts-settlements' },
            ].map((step, i, arr) => (
              <div key={step.path} className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => navigate(step.path)}
                  className="rounded-lg border border-border/70 bg-background/80 px-2.5 py-1 font-medium text-foreground transition-colors hover:border-primary/40 hover:text-primary"
                >
                  {step.label}
                </button>
                {i < arr.length - 1 && <ArrowRight className="size-3.5 text-muted-foreground" />}
              </div>
            ))}
          </div>

          {/* 4-Pillar Workspace Cards */}
          <div className="grid gap-4 md:grid-cols-2">
            {PILLARS.map(pillar => {
              const Icon = pillar.icon;
              return (
                <Card key={pillar.path} className="glass-card flex flex-col gap-4 rounded-2xl border border-border/70 p-5">
                  <div className="flex items-start justify-between gap-3">
                    <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary ring-1 ring-inset ring-primary/15">
                      <Icon className="size-5" strokeWidth={1.85} />
                    </span>
                    <span className="rounded-full bg-muted px-2.5 py-0.5 text-[10.5px] font-medium text-muted-foreground">
                      {pillar.step}
                    </span>
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold tracking-tight text-foreground">{pillar.title}</h3>
                    <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{pillar.summary}</p>
                  </div>
                  <div className="grid grid-cols-3 gap-2 rounded-xl border border-border/60 bg-background/60 p-3">
                    {pillar.metrics.map(m => (
                      <div key={m.label}>
                        <p className="text-sm font-semibold text-foreground tabular-nums">{m.value}</p>
                        <p className="text-[10px] leading-tight text-muted-foreground">{m.label}</p>
                      </div>
                    ))}
                  </div>
                  <Button variant="outline" size="sm" onClick={() => navigate(pillar.path)} className="mt-auto justify-between rounded-xl text-xs font-medium">
                    Open workspace
                    <ArrowUpRight className="size-3.5 text-primary" />
                  </Button>
                </Card>
              );
            })}
          </div>

          {/* Visuals Row */}
          <div className="grid gap-4 xl:grid-cols-2">
            <PanelCard icon={BarChart3} title="Collections Trend ($K)" description="Monthly declared vs independently verified proceeds">
              <div className="h-60">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={FIN_TREND_DATA} margin={{ top: 8, right: 12, left: -12, bottom: 4 }}>
                    <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.25} />
                    <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                    <YAxis tick={{ fontSize: 11 }} />
                    <Tooltip formatter={v => `$${v ?? 0}K`} />
                    <Legend wrapperStyle={{ fontSize: 11 }} />
                    <Area type="monotone" dataKey="declaredK" name="Declared" stroke="#94a3b8" fill="#94a3b8" fillOpacity={0.14} strokeWidth={2} />
                    <Area type="monotone" dataKey="verifiedK" name="Verified" stroke="#0052ff" fill="#0052ff" fillOpacity={0.16} strokeWidth={2.2} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </PanelCard>

            <PanelCard icon={BadgeDollarSign} title="Remuneration & Recoverable Expense Mix" description="Current open settlement cycle breakdown (USD)">
              <div className="h-60">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={FEE_BREAKDOWN_DATA} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={52} outerRadius={86} paddingAngle={3}>
                      {FEE_BREAKDOWN_DATA.map((_, idx) => <Cell key={idx} fill={PIE_COLORS[idx % PIE_COLORS.length]} />)}
                    </Pie>
                    <Tooltip formatter={v => `$${Number(v ?? 0).toLocaleString()}`} />
                    <Legend wrapperStyle={{ fontSize: 11 }} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </PanelCard>
          </div>

          {/* Controls + Action Queue */}
          <div className="grid gap-5 xl:grid-cols-2">
            <PanelCard icon={ShieldCheck} title="Financial Control Boundaries" description="Non-negotiable accounting and segregation-of-duties rules">
              <div className="space-y-2.5">
                {CONTROL_BOUNDARIES.map(c => (
                  <div key={c.title} className="flex flex-wrap items-start justify-between gap-2 rounded-xl border border-border/60 bg-background/60 p-3.5 text-xs">
                    <div className="min-w-0 flex-1">
                      <p className="font-semibold text-foreground">{c.title}</p>
                      <p className="mt-0.5 text-[11px] text-muted-foreground">{c.description}</p>
                      <p className="mt-1 text-[10px] font-medium text-primary">{c.owner}</p>
                    </div>
                    <StatusPill status="Enforced" tone="success" />
                  </div>
                ))}
              </div>
            </PanelCard>

            <PanelCard icon={AlertTriangle} title="Cross-Module Financial Action Queue" description="Priority verification, exception, expense, and remittance items">
              <ul className="space-y-2.5">
                {ACTION_QUEUE.map(item => (
                  <li key={item.title} className="flex items-start justify-between gap-3 rounded-xl border border-border/60 bg-background/60 p-3.5">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="text-xs font-semibold text-foreground">{item.title}</p>
                        <StatusPill status={item.status} />
                      </div>
                      <p className="mt-1 text-[11px] text-muted-foreground">{item.detail}</p>
                    </div>
                    <Button variant="ghost" size="xs" onClick={() => navigate(item.path)} className="shrink-0 text-primary">
                      Open
                    </Button>
                  </li>
                ))}
              </ul>
            </PanelCard>
          </div>
        </div>
      </div>
    </div>
  );
}
