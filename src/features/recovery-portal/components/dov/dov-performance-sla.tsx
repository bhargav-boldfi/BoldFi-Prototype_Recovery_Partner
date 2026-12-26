import { useState } from 'react';
import { ArrowRight, CheckCircle2, Clock } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { cn } from '@/lib/utils';
import {
  OFFICER_RANKING,
  SLA_CATEGORIES,
  SLA_RECORDS,
  STRATEGY_PERFORMANCE,
  formatCurrency,
  type CurrencyCode,
} from './dov-data';

export function DovPerformanceSection({ currency }: { currency: CurrencyCode }) {
  const [sub, setSub] = useState('targets');

  return (
    <div className="flex flex-col gap-4">
      <Tabs value={sub} onValueChange={setSub} className="gap-0">
        <TabsList className="w-fit rounded-xl bg-muted/70 p-1">
          <TabsTrigger value="targets" className="rounded-lg text-xs">Target Overview</TabsTrigger>
          <TabsTrigger value="team" className="rounded-lg text-xs">Team &amp; Officers</TabsTrigger>
          <TabsTrigger value="strategy" className="rounded-lg text-xs">Strategy Performance</TabsTrigger>
        </TabsList>

        <TabsContent value="targets" className="mt-4 grid gap-4 md:grid-cols-3">
          {[
            { label: 'Annual Target (FY26)', targetUsd: 16_900_000, actualUsd: 14_200_000 },
            { label: 'Quarterly Target (Q4)', targetUsd: 3_950_000, actualUsd: 3_810_000 },
            { label: 'Monthly Target (Dec)', targetUsd: 1_250_000, actualUsd: 1_360_000 },
          ].map(t => {
            const pct = Math.round((t.actualUsd / t.targetUsd) * 100);
            const remaining = Math.max(0, t.targetUsd - t.actualUsd);
            return (
              <Card key={t.label} className="gap-3 rounded-2xl border border-border/70 p-4">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-semibold">{t.label}</p>
                  <Badge className={cn('rounded-full text-[10.5px]', pct >= 100 ? 'bg-success/12 text-success' : 'bg-primary/10 text-primary')}>
                    {pct}%
                  </Badge>
                </div>
                <p className="text-2xl font-bold tabular-nums">{formatCurrency(t.actualUsd, currency, true)}</p>
                <Progress value={Math.min(100, pct)} className="h-2" />
                <div className="flex justify-between text-[11px] text-muted-foreground">
                  <span>Target: {formatCurrency(t.targetUsd, currency, true)}</span>
                  <span>Remaining: {formatCurrency(remaining, currency, true)}</span>
                </div>
              </Card>
            );
          })}
        </TabsContent>

        <TabsContent value="team" className="mt-4">
          <Card className="gap-0 overflow-hidden rounded-2xl border border-border/70 py-0">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Officer</TableHead>
                    <TableHead className="text-right">Assigned</TableHead>
                    <TableHead className="text-right">Active</TableHead>
                    <TableHead className="text-right">Debt Assigned</TableHead>
                    <TableHead className="text-right">Recovered</TableHead>
                    <TableHead className="text-right">Rate</TableHead>
                    <TableHead className="text-right">SLA %</TableHead>
                    <TableHead className="text-right">Escalations</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {OFFICER_RANKING.map(off => (
                    <TableRow key={off.name}>
                      <TableCell className="text-xs font-semibold">{off.name}</TableCell>
                      <TableCell className="text-right font-mono text-xs tabular-nums">{off.assigned}</TableCell>
                      <TableCell className="text-right font-mono text-xs tabular-nums">{off.active}</TableCell>
                      <TableCell className="text-right font-mono text-xs tabular-nums">{formatCurrency(off.debtUsd, currency, true)}</TableCell>
                      <TableCell className="text-right font-mono text-xs font-semibold text-success tabular-nums">{formatCurrency(off.recoveredUsd, currency, true)}</TableCell>
                      <TableCell className="text-right font-mono text-xs tabular-nums">{off.rate}%</TableCell>
                      <TableCell className="text-right font-mono text-xs tabular-nums">{off.sla}%</TableCell>
                      <TableCell className="text-right font-mono text-xs text-warning tabular-nums">{off.escalations}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </Card>
        </TabsContent>

        <TabsContent value="strategy" className="mt-4">
          <Card className="gap-0 overflow-hidden rounded-2xl border border-border/70 py-0">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Strategy</TableHead>
                    <TableHead className="text-right">Cases</TableHead>
                    <TableHead className="text-right">Recovered</TableHead>
                    <TableHead className="text-right">Recovery Rate</TableHead>
                    <TableHead className="text-right">Avg Resolution</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {STRATEGY_PERFORMANCE.map(st => (
                    <TableRow key={st.strategy}>
                      <TableCell className="text-xs font-semibold">{st.strategy}</TableCell>
                      <TableCell className="text-right font-mono text-xs tabular-nums">{st.cases}</TableCell>
                      <TableCell className="text-right font-mono text-xs font-semibold tabular-nums">{formatCurrency(st.recoveredUsd, currency, true)}</TableCell>
                      <TableCell className="text-right font-mono text-xs text-success tabular-nums">{st.rate}%</TableCell>
                      <TableCell className="text-right font-mono text-xs text-muted-foreground tabular-nums">{st.avgDays} days</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

/* ── DOV-06: SLA & Deadline Monitoring ───────────────────────────────────── */
export function DovSlaSection() {
  const slaKpis = [
    { label: 'Total SLA Activities', value: '312', tone: 'neutral' as const },
    { label: 'Within SLA', value: '246', tone: 'positive' as const },
    { label: 'Approaching Deadline', value: '28', tone: 'warning' as const },
    { label: 'SLA Breached', value: '14', tone: 'danger' as const },
    { label: 'Pending Response', value: '16', tone: 'neutral' as const },
    { label: 'Escalated', value: '8', tone: 'danger' as const },
  ];

  const escalationSteps = [
    'SLA Created & Deadline Calculated',
    'Monitor Activity vs Business Calendar',
    'Approaching → Notify Officer',
    'Breached → Notify Ops Manager',
    'Escalation & Corrective Action',
    'Resolution Recorded',
  ];

  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-6">
        {slaKpis.map(k => (
          <div key={k.label} className="glass-card rounded-2xl border p-3">
            <p className="truncate text-[10.5px] font-medium text-muted-foreground">{k.label}</p>
            <p className={cn('mt-1 text-xl font-bold tabular-nums', k.tone === 'positive' && 'text-success', k.tone === 'warning' && 'text-warning', k.tone === 'danger' && 'text-destructive')}>
              {k.value}
            </p>
          </div>
        ))}
      </div>

      {/* Escalation workflow strip (3.6.4) */}
      <Card className="gap-0 overflow-hidden rounded-2xl border border-border/70 p-4">
        <p className="mb-2.5 text-xs font-semibold text-foreground">
          SLA Escalation Process
        </p>
        <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
          {escalationSteps.map((step, i) => (
            <span key={step} className="inline-flex items-center gap-1.5">
              <span className="inline-flex items-center gap-1 rounded-lg border border-primary/20 bg-primary/[0.05] px-2.5 py-1 font-medium">
                {i === escalationSteps.length - 1 ? <CheckCircle2 className="size-3 text-success" /> : <Clock className="size-3 text-primary" />}
                {step}
              </span>
              {i < escalationSteps.length - 1 && <ArrowRight className="size-3 text-muted-foreground" />}
            </span>
          ))}
        </div>
      </Card>

      {/* 11 SLA categories */}
      <div className="flex flex-wrap gap-1.5">
        {SLA_CATEGORIES.map(cat => (
          <Badge key={cat} variant="outline" className="rounded-full text-[10.5px] font-normal">
            {cat}
          </Badge>
        ))}
      </div>

      {/* SLA Table */}
      <Card className="gap-0 overflow-hidden rounded-2xl border border-border/70 py-0">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>SLA Ref</TableHead>
                <TableHead>Case</TableHead>
                <TableHead>Activity Type</TableHead>
                <TableHead>Due</TableHead>
                <TableHead>Remaining</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Owner / Escalation</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {SLA_RECORDS.map(row => (
                <TableRow key={row.ref}>
                  <TableCell className="font-mono text-xs font-semibold text-primary">{row.ref}</TableCell>
                  <TableCell className="font-mono text-xs">{row.caseId}</TableCell>
                  <TableCell className="text-xs font-medium">{row.activity}</TableCell>
                  <TableCell className="text-xs text-muted-foreground tabular-nums">{row.due}</TableCell>
                  <TableCell className={cn('font-mono text-xs font-semibold tabular-nums', row.status === 'Breached' && 'text-destructive', row.status === 'Approaching' && 'text-warning')}>
                    {row.remaining}
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant="secondary"
                      className={cn(
                        'rounded-full text-[10.5px]',
                        row.status === 'Completed' && 'bg-success/10 text-success',
                        row.status === 'On track' && 'bg-primary/10 text-primary',
                        row.status === 'Approaching' && 'bg-warning/10 text-warning',
                        row.status === 'Breached' && 'bg-destructive/10 text-destructive',
                      )}
                    >
                      {row.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-xs">
                    <span>{row.owner}</span>
                    <p className="text-[10.5px] text-muted-foreground">{row.level}</p>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </Card>
    </div>
  );
}
