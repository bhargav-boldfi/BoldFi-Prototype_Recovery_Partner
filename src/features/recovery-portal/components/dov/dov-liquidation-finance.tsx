import { useState } from 'react';
import { Lock, ShieldAlert } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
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
  COMMISSION_RECORDS,
  EXPENSE_RECORDS,
  LIQUIDATION_OPPORTUNITIES,
  SETTLEMENT_RECORDS,
  formatCurrency,
  type CurrencyCode,
} from './dov-data';

export function DovLiquidationSection({
  currency,
  restricted,
  navigate,
}: {
  currency: CurrencyCode;
  restricted: boolean;
  navigate: (path: string) => void;
}) {
  if (restricted) {
    return (
      <div className="flex items-start gap-3 rounded-2xl border border-warning/30 bg-warning/[0.08] p-5 text-xs text-warning">
        <Lock className="mt-0.5 size-4 shrink-0" />
        <div>
          <p className="font-semibold">Restricted liquidation marketplace view</p>
          <p className="mt-1">Separate liquidation participation authorisation is required to view or bid on opportunities.</p>
        </div>
      </div>
    );
  }

  const kpis = [
    { label: 'Referrals', value: '11' },
    { label: 'Pending Eligibility', value: '3' },
    { label: 'Eligible Opps', value: '6' },
    { label: 'Active Opps', value: '9' },
    { label: 'Active Bids', value: '5' },
    { label: 'Successful Awards', value: '4' },
    { label: 'Pending Execution', value: '2' },
    { label: 'Completed', value: '12' },
  ];

  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 xl:grid-cols-8">
        {kpis.map(k => (
          <div key={k.label} className="glass-card rounded-2xl border p-3">
            <p className="truncate text-[10.5px] font-medium text-muted-foreground">{k.label}</p>
            <p className="mt-1 text-xl font-bold tabular-nums">{k.value}</p>
          </div>
        ))}
      </div>

      <Card className="gap-0 overflow-hidden rounded-2xl border border-border/70 py-0">
        <div className="flex items-center justify-between border-b border-border/60 px-5 py-3.5">
          <div>
            <h3 className="text-sm font-semibold">Liquidation &amp; Auction Opportunities</h3>
            <p className="text-xs text-muted-foreground">Authorisation is checked independently per opportunity</p>
          </div>
          <Button size="xs" variant="outline" onClick={() => navigate('/liquidation-marketplace')}>
            Open Marketplace
          </Button>
        </div>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Opportunity / Case</TableHead>
                <TableHead>Debtor</TableHead>
                <TableHead>Type / Country</TableHead>
                <TableHead className="text-right">Outstanding</TableHead>
                <TableHead>Deadline</TableHead>
                <TableHead>Bid Auth</TableHead>
                <TableHead>Bid / Exec</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {LIQUIDATION_OPPORTUNITIES.map(opp => (
                <TableRow key={opp.id}>
                  <TableCell>
                    <p className="font-mono text-xs font-semibold text-primary">{opp.id}</p>
                    <p className="font-mono text-[10.5px] text-muted-foreground">{opp.caseId} · {opp.drrId}</p>
                  </TableCell>
                  <TableCell className="text-xs font-medium">{opp.debtor}</TableCell>
                  <TableCell className="text-xs">
                    <p>{opp.type}</p>
                    <p className="text-[10.5px] text-muted-foreground">{opp.jurisdiction}</p>
                  </TableCell>
                  <TableCell className="text-right font-mono text-xs font-semibold tabular-nums">
                    {formatCurrency(opp.outstandingUsd, currency, true)}
                  </TableCell>
                  <TableCell className="text-xs text-muted-foreground tabular-nums">{opp.deadline}</TableCell>
                  <TableCell>
                    <Badge variant="secondary" className={cn('rounded-full text-[10px]', opp.authorisedToBid ? 'bg-success/10 text-success' : 'bg-muted text-muted-foreground')}>
                      {opp.authorisedToBid ? 'Authorised' : 'View only'}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-xs">
                    <p className="font-medium">{opp.bidStatus}</p>
                    <p className="text-[10.5px] text-muted-foreground">Exec: {opp.execution}</p>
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

/* ── DOV-10: Financial Overview ──────────────────────────────────────────── */
export function DovFinancialSection({
  currency,
  restricted,
}: {
  currency: CurrencyCode;
  restricted: boolean;
}) {
  const [sub, setSub] = useState('commissions');

  if (restricted) {
    return (
      <div className="flex items-start gap-3 rounded-2xl border border-warning/30 bg-warning/[0.08] p-5 text-xs text-warning">
        <Lock className="mt-0.5 size-4 shrink-0" />
        <div>
          <p className="font-semibold">Restricted financial overview</p>
          <p className="mt-1">Commission, expense and settlement figures are restricted for your current role perspective.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-5">
        {[
          { label: 'Verified Proceeds', value: 1_360_000, tone: 'positive' as const },
          { label: 'Earned Commission', value: 111_500, tone: 'neutral' as const },
          { label: 'Pending Commission', value: 14_720, tone: 'warning' as const },
          { label: 'Approved Expenses', value: 4_850, tone: 'positive' as const },
          { label: 'Pending Settlements', value: 582_550, tone: 'warning' as const },
        ].map(k => (
          <div key={k.label} className="glass-card rounded-2xl border p-3.5">
            <p className="text-[11px] font-medium text-muted-foreground">{k.label}</p>
            <p className={cn('mt-1 text-xl font-bold tabular-nums', k.tone === 'positive' && 'text-success', k.tone === 'warning' && 'text-warning')}>
              {formatCurrency(k.value, currency, true)}
            </p>
          </div>
        ))}
      </div>

      {/* Controls banner (3.10.3 / DOV-BR-006 / DOV-BR-007) */}
      <div className="flex items-start gap-2.5 rounded-2xl border border-primary/20 bg-primary/[0.05] px-4 py-3 text-xs text-muted-foreground">
        <ShieldAlert className="mt-0.5 size-4 shrink-0 text-primary" />
        <p>
          <strong className="text-foreground">Financial controls:</strong> Only approved commissions are payable, and only evidenced expenses qualify for reimbursement.
        </p>
      </div>

      <Tabs value={sub} onValueChange={setSub} className="gap-0">
        <TabsList className="w-fit rounded-xl bg-muted/70 p-1">
          <TabsTrigger value="commissions" className="rounded-lg text-xs">Commissions</TabsTrigger>
          <TabsTrigger value="expenses" className="rounded-lg text-xs">Expenses</TabsTrigger>
          <TabsTrigger value="settlements" className="rounded-lg text-xs">Settlements</TabsTrigger>
        </TabsList>

        <TabsContent value="commissions" className="mt-4">
          <Card className="gap-0 overflow-hidden rounded-2xl border border-border/70 py-0">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Mandate / Case</TableHead>
                    <TableHead>Model / Rate</TableHead>
                    <TableHead className="text-right">Base</TableHead>
                    <TableHead className="text-right">Commission</TableHead>
                    <TableHead>Approval</TableHead>
                    <TableHead>Payout</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {COMMISSION_RECORDS.map(c => (
                    <TableRow key={c.caseId}>
                      <TableCell className="font-mono text-xs">{c.mandateId} · {c.caseId}</TableCell>
                      <TableCell className="text-xs">{c.model} ({c.rate})</TableCell>
                      <TableCell className="text-right font-mono text-xs tabular-nums">{formatCurrency(c.baseUsd, currency)}</TableCell>
                      <TableCell className="text-right font-mono text-xs font-semibold tabular-nums">{formatCurrency(c.commissionUsd, currency)}</TableCell>
                      <TableCell><Badge variant="secondary" className={cn('rounded-full text-[10px]', c.approval === 'Approved' ? 'bg-success/10 text-success' : 'bg-warning/10 text-warning')}>{c.approval}</Badge></TableCell>
                      <TableCell className="text-xs">{c.payout}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </Card>
        </TabsContent>

        <TabsContent value="expenses" className="mt-4">
          <Card className="gap-0 overflow-hidden rounded-2xl border border-border/70 py-0">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Ref / Case</TableHead>
                    <TableHead>Category</TableHead>
                    <TableHead className="text-right">Submitted</TableHead>
                    <TableHead>Evidence</TableHead>
                    <TableHead>Approval</TableHead>
                    <TableHead>Reimbursement</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {EXPENSE_RECORDS.map(ex => (
                    <TableRow key={ex.ref}>
                      <TableCell className="font-mono text-xs">{ex.ref} · {ex.caseId}</TableCell>
                      <TableCell className="text-xs font-medium">{ex.category}</TableCell>
                      <TableCell className="text-right font-mono text-xs tabular-nums">{formatCurrency(ex.amountUsd, currency)}</TableCell>
                      <TableCell><Badge variant="outline" className="text-[10px]">{ex.evidence}</Badge></TableCell>
                      <TableCell><Badge variant="secondary" className={cn('rounded-full text-[10px]', ex.approval === 'Approved' && 'bg-success/10 text-success', ex.approval === 'Pending' && 'bg-warning/10 text-warning', ex.approval === 'Rejected' && 'bg-destructive/10 text-destructive')}>{ex.approval}</Badge></TableCell>
                      <TableCell className="text-xs">{ex.reimbursement}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </Card>
        </TabsContent>

        <TabsContent value="settlements" className="mt-4">
          <Card className="gap-0 overflow-hidden rounded-2xl border border-border/70 py-0">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Settlement Ref</TableHead>
                    <TableHead>Period</TableHead>
                    <TableHead className="text-right">Gross Proceeds</TableHead>
                    <TableHead className="text-right">Deductions</TableHead>
                    <TableHead className="text-right">Commission</TableHead>
                    <TableHead className="text-right">Net Settlement</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {SETTLEMENT_RECORDS.map(s => (
                    <TableRow key={s.ref}>
                      <TableCell className="font-mono text-xs font-semibold text-primary">{s.ref}</TableCell>
                      <TableCell className="text-xs">{s.period}</TableCell>
                      <TableCell className="text-right font-mono text-xs tabular-nums">{formatCurrency(s.grossUsd, currency)}</TableCell>
                      <TableCell className="text-right font-mono text-xs text-muted-foreground tabular-nums">{formatCurrency(s.deductionsUsd, currency)}</TableCell>
                      <TableCell className="text-right font-mono text-xs tabular-nums">{formatCurrency(s.commissionUsd, currency)}</TableCell>
                      <TableCell className="text-right font-mono text-xs font-semibold tabular-nums">{formatCurrency(s.netUsd, currency)}</TableCell>
                      <TableCell><Badge variant="secondary" className={cn('rounded-full text-[10px]', s.status === 'Paid' ? 'bg-success/10 text-success' : 'bg-warning/10 text-warning')}>{s.status}</Badge></TableCell>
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
