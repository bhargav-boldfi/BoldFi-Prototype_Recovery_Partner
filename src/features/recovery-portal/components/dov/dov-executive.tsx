import {
  AlertTriangle,
  ArrowUpRight,
  ClipboardCheck,
  Clock,
  DollarSign,
  Globe2,
  TrendingUp,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ComposedChart,
  Legend,
  Line,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { cn } from '@/lib/utils';
import {
  CASES_BY_STATUS_DONUT,
  OFFICER_RANKING,
  PERIOD_OPTIONS,
  RECOVERY_BY_DEBTOR_CATEGORY,
  RECOVERY_BY_JURISDICTION,
  RECOVERY_DURATION_DIST,
  RECOVERY_TREND_SERIES,
  buildKpis,
  formatCurrency,
  type CurrencyCode,
  type DovSectionId,
  type ReportingPeriod,
} from './dov-data';

const TOOLTIP_STYLE = {
  borderRadius: 12,
  border: '1px solid rgba(227,233,242,0.9)',
  backgroundColor: 'rgba(255,255,255,0.96)',
  boxShadow: '0 12px 30px -12px rgba(15,23,42,0.22)',
  fontSize: 12,
};

export function DovExecutiveSection({
  period,
  currency,
  jurisdiction,
  navigate,
  onJumpSection,
}: {
  period: ReportingPeriod;
  currency: CurrencyCode;
  jurisdiction: string;
  navigate: (path: string) => void;
  onJumpSection: (id: DovSectionId) => void;
}) {
  const factor = PERIOD_OPTIONS.find(p => p.id === period)?.factor ?? 1;
  const outstandingUsd = 4_820_000;
  const recoveredUsd = 1_360_000 * factor;
  const targetUsd = 1_250_000 * factor;
  const targetPct = Math.min(100, Math.round((recoveredUsd / targetUsd) * 100));

  const geoRows =
    jurisdiction === 'All'
      ? RECOVERY_BY_JURISDICTION
      : RECOVERY_BY_JURISDICTION.filter(r => r.country === jurisdiction);

  const execCards = [
    {
      label: 'Active Cases',
      value: '248',
      sub: '12 newly assigned',
      badge: '168 on track',
      badgeTone: 'positive' as const,
      icon: ClipboardCheck,
      onClick: () => navigate('/recovery-cases'),
    },
    {
      label: 'Outstanding Debt',
      value: formatCurrency(outstandingUsd, currency, true),
      sub: 'Total under recovery',
      badge: '4 jurisdictions',
      badgeTone: 'neutral' as const,
      icon: Clock,
      onClick: () => navigate('/receivable-drr'),
    },
    {
      label: 'Verified Recoveries',
      value: formatCurrency(recoveredUsd, currency, true),
      sub: period === 'monthly' ? 'Month to date' : `Selected: ${period}`,
      badge: '+14.2%',
      badgeTone: 'positive' as const,
      icon: DollarSign,
      onClick: () => onJumpSection('dov-08'),
    },
    {
      label: 'Recovery Rate',
      value: '28.2%',
      sub: 'Of assigned principal',
      badge: '+2.4 pts',
      badgeTone: 'positive' as const,
      icon: TrendingUp,
      onClick: () => onJumpSection('dov-05'),
    },
  ];

  const priorityActions = [
    { label: '11 mandates and cases awaiting acceptance', tone: 'warning' as const, action: () => onJumpSection('dov-03') },
    { label: '32 overdue cases requiring follow-up', tone: 'danger' as const, action: () => onJumpSection('dov-06') },
    { label: '1 receipt discrepancy pending review', tone: 'danger' as const, action: () => onJumpSection('dov-11') },
    { label: '2 liquidation auctions closing within 7 days', tone: 'warning' as const, action: () => onJumpSection('dov-09') },
  ];

  return (
    <div className="flex flex-col gap-5">
      {/* Executive KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {execCards.map(card => {
          const Icon = card.icon;
          return (
            <button
              key={card.label}
              type="button"
              onClick={card.onClick}
              className="group glass-card flex flex-col gap-4 rounded-2xl border p-5 text-left transition-all hover:border-primary/35 hover:shadow-md"
            >
              <div className="flex items-start justify-between gap-2">
                <p className="min-w-0 text-[10.5px] leading-tight font-semibold tracking-[0.09em] text-muted-foreground uppercase">
                  {card.label}
                </p>
                <span className="grid size-8 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary ring-1 ring-inset ring-primary/20">
                  <Icon className="size-4" strokeWidth={1.85} />
                </span>
              </div>
              <div>
                <div className="flex items-baseline justify-between gap-2">
                  <p className="text-[24px] leading-7 font-semibold tracking-[-0.02em] text-foreground tabular-nums">
                    {card.value}
                  </p>
                  <span
                    className={cn(
                      'rounded-full px-2 py-0.5 text-[10px] font-medium whitespace-nowrap ring-1 ring-inset tabular-nums',
                      card.badgeTone === 'positive'
                        ? 'bg-success/10 text-success ring-success/20'
                        : 'bg-muted text-muted-foreground ring-border',
                    )}
                  >
                    {card.badge}
                  </span>
                </div>
                <div className="mt-1.5 flex items-center justify-between text-[11px] text-muted-foreground">
                  <span>{card.sub}</span>
                  <ArrowUpRight className="size-3.5 text-primary opacity-0 transition-opacity group-hover:opacity-100" />
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Portfolio Health, Target Progress & Priority Actions */}
      <div className="grid gap-4 xl:grid-cols-3">
        <Card className="gap-0 overflow-hidden rounded-2xl border border-border/70 py-0">
          <div className="border-b border-border/60 px-5 py-4">
            <h3 className="text-sm font-semibold tracking-tight">Portfolio Health</h3>
            <p className="mt-0.5 text-xs text-muted-foreground">
              Distribution across 248 active cases
            </p>
          </div>
          <div className="grid grid-cols-3 gap-3 p-5">
            <div className="rounded-xl border border-success/20 bg-success/[0.06] p-3 text-center">
              <p className="text-[11px] font-medium text-success">On track</p>
              <p className="mt-1.5 text-2xl font-semibold text-foreground tabular-nums">168</p>
              <p className="mt-0.5 text-[10.5px] text-muted-foreground tabular-nums">67.7%</p>
            </div>
            <div className="rounded-xl border border-warning/25 bg-warning/[0.07] p-3 text-center">
              <p className="text-[11px] font-medium text-warning">At risk</p>
              <p className="mt-1.5 text-2xl font-semibold text-foreground tabular-nums">48</p>
              <p className="mt-0.5 text-[10.5px] text-muted-foreground tabular-nums">19.4%</p>
            </div>
            <div className="rounded-xl border border-destructive/25 bg-destructive/[0.06] p-3 text-center">
              <p className="text-[11px] font-medium text-destructive">Overdue</p>
              <p className="mt-1.5 text-2xl font-semibold text-foreground tabular-nums">32</p>
              <p className="mt-0.5 text-[10.5px] text-muted-foreground tabular-nums">12.9%</p>
            </div>
          </div>
        </Card>

        <Card className="gap-0 overflow-hidden rounded-2xl border border-border/70 py-0">
          <div className="flex items-start justify-between border-b border-border/60 px-5 py-4">
            <div>
              <h3 className="text-sm font-semibold tracking-tight">Recovery Target</h3>
              <p className="mt-0.5 text-xs text-muted-foreground">
                Verified proceeds against period goal
              </p>
            </div>
            <Badge className="rounded-full bg-success/12 text-[11px] font-medium text-success">
              {targetPct}%
            </Badge>
          </div>
          <div className="space-y-4 p-5">
            <div>
              <div className="mb-2 flex items-baseline justify-between text-xs">
                <span className="font-semibold text-foreground tabular-nums">
                  {formatCurrency(recoveredUsd, currency, true)}
                </span>
                <span className="text-muted-foreground tabular-nums">
                  Goal {formatCurrency(targetUsd, currency, true)}
                </span>
              </div>
              <Progress value={targetPct} className="h-2" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-xl border border-border/60 bg-background/60 p-3">
                <p className="text-[11px] text-muted-foreground">Pending verification</p>
                <p className="mt-1 text-sm font-semibold text-warning tabular-nums">
                  {formatCurrency(248_000, currency, true)}
                </p>
              </div>
              <div className="rounded-xl border border-border/60 bg-background/60 p-3">
                <p className="text-[11px] text-muted-foreground">Verified proceeds</p>
                <p className="mt-1 text-sm font-semibold text-success tabular-nums">
                  {formatCurrency(recoveredUsd, currency, true)}
                </p>
              </div>
            </div>
          </div>
        </Card>

        <Card className="gap-0 overflow-hidden rounded-2xl border border-border/70 py-0">
          <div className="border-b border-border/60 px-5 py-4">
            <h3 className="text-sm font-semibold tracking-tight">Attention Required</h3>
            <p className="mt-0.5 text-xs text-muted-foreground">
              Items needing operational follow-up
            </p>
          </div>
          <ul className="divide-y divide-border/50">
            {priorityActions.map(item => (
              <li key={item.label} className="flex items-center justify-between gap-2 px-5 py-3">
                <span className="inline-flex min-w-0 items-center gap-2.5 text-xs">
                  <AlertTriangle
                    className={cn(
                      'size-3.5 shrink-0',
                      item.tone === 'danger' ? 'text-destructive' : 'text-warning',
                    )}
                  />
                  <span className="truncate text-foreground">{item.label}</span>
                </span>
                <Button variant="ghost" size="xs" onClick={item.action} className="shrink-0 text-primary">
                  Review
                </Button>
              </li>
            ))}
          </ul>
        </Card>
      </div>

      {/* Regional Performance & Shortcuts */}
      <div className="grid gap-4 xl:grid-cols-[minmax(0,1.45fr)_minmax(0,1fr)]">
        <Card className="gap-0 overflow-hidden rounded-2xl border border-border/70 py-0">
          <div className="flex items-center justify-between border-b border-border/60 px-5 py-4">
            <div className="flex items-center gap-2">
              <Globe2 className="size-4 text-primary" />
              <h3 className="text-sm font-semibold tracking-tight">
                Regional Recovery Summary
              </h3>
            </div>
            <Button variant="ghost" size="xs" onClick={() => navigate('/geographic-coverage')}>
              View coverage <ArrowUpRight className="size-3.5" />
            </Button>
          </div>
          <div className="grid gap-3 p-5 sm:grid-cols-2">
            {geoRows.map(geo => {
              const rate = Math.round((geo.recovered / geo.outstanding) * 100);
              return (
                <div key={geo.country} className="rounded-xl border border-border/70 bg-background/60 p-3.5">
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-semibold text-foreground">{geo.country}</p>
                    <span className="text-[11px] text-muted-foreground tabular-nums">
                      {geo.cases} cases
                    </span>
                  </div>
                  <div className="mt-2.5 flex items-baseline justify-between text-[11px]">
                    <span className="text-muted-foreground">
                      Recovered {formatCurrency(geo.recovered * 1_000_000, currency, true)}
                    </span>
                    <span className="font-semibold text-success tabular-nums">{rate}%</span>
                  </div>
                  <Progress value={rate} className="mt-1.5 h-1.5" />
                </div>
              );
            })}
          </div>
        </Card>

        <Card className="gap-0 overflow-hidden rounded-2xl border border-border/70 py-0">
          <div className="border-b border-border/60 px-5 py-4">
            <h3 className="text-sm font-semibold tracking-tight">Quick Access</h3>
            <p className="mt-0.5 text-xs text-muted-foreground">
              Open key operational workspaces
            </p>
          </div>
          <div className="grid grid-cols-2 gap-2.5 p-5">
            {[
              { label: 'Recovery Cases', path: '/recovery-cases' },
              { label: 'Active Mandates', path: '/recovery-mandates' },
              { label: 'SLA & Performance', path: '/case-performance' },
              { label: 'Proceeds Ledger', path: '/proceeds-accounting' },
              { label: 'Legal Enforcement', path: '/legal-enforcement' },
              { label: 'Liquidation Market', path: '/liquidation-marketplace' },
            ].map(link => (
              <Button
                key={link.path}
                variant="outline"
                size="sm"
                onClick={() => navigate(link.path)}
                className="justify-between rounded-xl text-xs font-medium"
              >
                <span className="truncate">{link.label}</span>
                <ArrowUpRight className="size-3.5 shrink-0 text-primary" />
              </Button>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}

export function DovKpiSection({
  period,
  currency,
  navigate,
}: {
  period: ReportingPeriod;
  currency: CurrencyCode;
  navigate: (path: string) => void;
}) {
  const factor = PERIOD_OPTIONS.find(p => p.id === period)?.factor ?? 1;
  const kpis = buildKpis(factor, currency);

  return (
    <div className="flex flex-col gap-5">
      {/* KPI Grid (clean labels, zero internal KPI codes) */}
      <Card className="gap-0 overflow-hidden rounded-2xl border border-border/70 py-0">
        <div className="grid gap-3 p-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
          {kpis.map(kpi => (
            <button
              key={kpi.id}
              type="button"
              onClick={() => navigate(kpi.drillPath)}
              title={kpi.definition}
              className="group flex flex-col gap-1.5 rounded-xl border border-border/65 bg-background/60 p-3.5 text-left transition-all hover:border-primary/35 hover:bg-primary/[0.03]"
            >
              <div className="flex items-center justify-between gap-2">
                <p className="line-clamp-1 text-[11px] font-medium text-muted-foreground">
                  {kpi.label}
                </p>
                <span
                  className={cn(
                    'shrink-0 rounded-full px-1.5 py-0.5 text-[9.5px] font-medium tabular-nums',
                    kpi.tone === 'positive'
                      ? 'bg-success/10 text-success'
                      : kpi.tone === 'warning'
                        ? 'bg-warning/10 text-warning'
                        : 'bg-muted text-muted-foreground',
                  )}
                >
                  {kpi.delta}
                </span>
              </div>
              <p className="text-xl font-semibold tracking-tight text-foreground tabular-nums">
                {kpi.value}
              </p>
              <p className="text-[10.5px] text-muted-foreground">{kpi.sub}</p>
            </button>
          ))}
        </div>
      </Card>

      {/* 8 Visualisations */}
      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="gap-0 overflow-hidden rounded-2xl border border-border/70 py-0">
          <div className="border-b border-border/60 px-5 py-3.5">
            <h4 className="text-[13px] font-semibold">Recovery Trend</h4>
            <p className="text-[11px] text-muted-foreground">Verified vs declared proceeds and target ($M)</p>
          </div>
          <div className="h-[230px] p-4">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={RECOVERY_TREND_SERIES}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(100,116,139,0.14)" vertical={false} />
                <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} unit="M" />
                <Tooltip contentStyle={TOOLTIP_STYLE} />
                <Legend wrapperStyle={{ fontSize: 11 }} />
                <Line type="monotone" dataKey="recovered" name="Verified" stroke="#0052ff" strokeWidth={2.5} dot={{ r: 3 }} />
                <Line type="monotone" dataKey="declared" name="Declared" stroke="#f59e0b" strokeDasharray="4 4" strokeWidth={2} dot={false} />
                <Line type="monotone" dataKey="target" name="Target" stroke="#047857" strokeWidth={2} dot={false} />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="gap-0 overflow-hidden rounded-2xl border border-border/70 py-0">
          <div className="border-b border-border/60 px-5 py-3.5">
            <h4 className="text-[13px] font-semibold">Cases by Status</h4>
            <p className="text-[11px] text-muted-foreground">248 active cases by operational health</p>
          </div>
          <div className="flex h-[230px] items-center gap-4 p-4">
            <div className="h-full flex-1">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={CASES_BY_STATUS_DONUT} dataKey="value" nameKey="name" innerRadius={52} outerRadius={78} paddingAngle={3}>
                    {CASES_BY_STATUS_DONUT.map(item => (
                      <Cell key={item.name} fill={item.color} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={TOOLTIP_STYLE} />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="flex w-36 flex-col gap-2 text-xs">
              {CASES_BY_STATUS_DONUT.map(item => (
                <div key={item.name} className="flex items-center justify-between rounded-xl bg-muted/50 px-3 py-2">
                  <span className="inline-flex items-center gap-2 text-[11px]">
                    <span className="size-2 rounded-full" style={{ backgroundColor: item.color }} />
                    {item.name}
                  </span>
                  <span className="font-semibold tabular-nums">{item.value}</span>
                </div>
              ))}
            </div>
          </div>
        </Card>

        <Card className="gap-0 overflow-hidden rounded-2xl border border-border/70 py-0">
          <div className="border-b border-border/60 px-5 py-3.5">
            <h4 className="text-[13px] font-semibold">Recovery by Jurisdiction</h4>
            <p className="text-[11px] text-muted-foreground">Recovered proceeds vs outstanding balance ($M)</p>
          </div>
          <div className="h-[230px] p-4">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={RECOVERY_BY_JURISDICTION} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(100,116,139,0.14)" horizontal={false} />
                <XAxis type="number" tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} unit="M" />
                <YAxis dataKey="country" type="category" tick={{ fontSize: 11, fill: '#475569' }} axisLine={false} tickLine={false} width={64} />
                <Tooltip contentStyle={TOOLTIP_STYLE} />
                <Bar dataKey="recovered" name="Recovered" fill="#0052ff" radius={[0, 6, 6, 0]} />
                <Bar dataKey="outstanding" name="Outstanding" fill="#cbd5e1" radius={[0, 6, 6, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="gap-0 overflow-hidden rounded-2xl border border-border/70 py-0">
          <div className="border-b border-border/60 px-5 py-3.5">
            <h4 className="text-[13px] font-semibold">Recovery by Sector</h4>
            <p className="text-[11px] text-muted-foreground">Actual collections vs target by debtor category ($M)</p>
          </div>
          <div className="h-[230px] p-4">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={RECOVERY_BY_DEBTOR_CATEGORY}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(100,116,139,0.14)" vertical={false} />
                <XAxis dataKey="category" tick={{ fontSize: 10.5, fill: '#64748b' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} unit="M" />
                <Tooltip contentStyle={TOOLTIP_STYLE} />
                <Bar dataKey="recovered" name="Recovered" fill="#00a8ff" radius={[6, 6, 0, 0]} />
                <Bar dataKey="target" name="Target" fill="#047857" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="gap-0 overflow-hidden rounded-2xl border border-border/70 py-0">
          <div className="border-b border-border/60 px-5 py-3.5">
            <h4 className="text-[13px] font-semibold">Target Achievement</h4>
            <p className="text-[11px] text-muted-foreground">Annual, quarterly, and monthly attainment</p>
          </div>
          <div className="flex h-[230px] flex-col justify-center gap-4 px-5">
            {[
              { label: 'Annual (FY26)', value: 84, actual: '$14.2M / $16.9M' },
              { label: 'Quarterly (Q4)', value: 96, actual: '$3.81M / $3.95M' },
              { label: 'Monthly (MTD)', value: 100, actual: '$1.36M / $1.25M (108.8%)' },
            ].map(row => (
              <div key={row.label} className="space-y-1.5">
                <div className="flex justify-between text-xs">
                  <span className="font-medium text-foreground">{row.label}</span>
                  <span className="text-[11px] text-muted-foreground tabular-nums">{row.actual}</span>
                </div>
                <Progress value={row.value} className="h-2" />
              </div>
            ))}
          </div>
        </Card>

        <Card className="gap-0 overflow-hidden rounded-2xl border border-border/70 py-0">
          <div className="border-b border-border/60 px-5 py-3.5">
            <h4 className="text-[13px] font-semibold">Top Performing Officers</h4>
            <p className="text-[11px] text-muted-foreground">Ranked by verified proceeds recovered</p>
          </div>
          <div className="flex h-[230px] flex-col justify-center gap-3 px-5">
            {OFFICER_RANKING.map((off, idx) => (
              <div key={off.name} className="flex items-center gap-3 text-xs">
                <span className="grid size-5 shrink-0 place-items-center rounded-md bg-primary/10 text-[10.5px] font-semibold text-primary tabular-nums">
                  {idx + 1}
                </span>
                <span className="w-24 truncate font-medium">{off.name}</span>
                <Progress value={off.rate * 2.5} className="h-1.5 flex-1" />
                <span className="w-16 text-right font-semibold tabular-nums">
                  {formatCurrency(off.recoveredUsd, currency, true)}
                </span>
              </div>
            ))}
          </div>
        </Card>

        <Card className="gap-0 overflow-hidden rounded-2xl border border-border/70 py-0">
          <div className="border-b border-border/60 px-5 py-3.5">
            <h4 className="text-[13px] font-semibold">Resolution Time Distribution</h4>
            <p className="text-[11px] text-muted-foreground">Closed cases grouped by days to outcome</p>
          </div>
          <div className="h-[230px] p-4">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={RECOVERY_DURATION_DIST}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(100,116,139,0.14)" vertical={false} />
                <XAxis dataKey="bucket" tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={TOOLTIP_STYLE} />
                <Bar dataKey="count" name="Cases" fill="#7c3aed" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="gap-0 overflow-hidden rounded-2xl border border-border/70 py-0">
          <div className="border-b border-border/60 px-5 py-3.5">
            <h4 className="text-[13px] font-semibold">Cost vs Proceeds</h4>
            <p className="text-[11px] text-muted-foreground">Monthly verified proceeds compared to recovery costs ($M)</p>
          </div>
          <div className="h-[230px] p-4">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={RECOVERY_TREND_SERIES}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(100,116,139,0.14)" vertical={false} />
                <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} unit="M" />
                <Tooltip contentStyle={TOOLTIP_STYLE} />
                <Legend wrapperStyle={{ fontSize: 11 }} />
                <Bar dataKey="recovered" name="Proceeds" fill="#00e6b8" radius={[6, 6, 0, 0]} />
                <Bar dataKey="cost" name="Expenses" fill="#d92d20" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>
    </div>
  );
}
