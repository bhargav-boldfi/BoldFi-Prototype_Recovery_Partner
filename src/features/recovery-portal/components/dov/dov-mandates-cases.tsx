import { useState } from 'react';
import {
  CheckCircle2,
  ShieldAlert,
  UserPlus,
  XCircle,
} from 'lucide-react';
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
import { cn } from '@/lib/utils';
import {
  CASE_STATUS_COUNTS,
  formatCurrency,
  type CasePortfolioRecord,
  type CurrencyCode,
  type MandateRecord,
} from './dov-data';

const MANDATE_TONE: Record<MandateRecord['status'], string> = {
  Active: 'bg-success/10 text-success',
  Accepted: 'bg-primary/10 text-primary',
  Pending: 'bg-warning/10 text-warning',
  Expiring: 'bg-warning/10 text-warning',
  Suspended: 'bg-destructive/10 text-destructive',
  Completed: 'bg-muted text-muted-foreground',
  Terminated: 'bg-destructive/10 text-destructive',
};

export function DovMandatesSection({
  mandates,
  currency,
  jurisdiction,
  onAcceptMandate,
  onRejectMandate,
  navigate,
}: {
  mandates: MandateRecord[];
  currency: CurrencyCode;
  jurisdiction: string;
  onAcceptMandate: (id: string) => void;
  onRejectMandate: (id: string) => void;
  navigate: (path: string) => void;
}) {
  const filtered =
    jurisdiction === 'All'
      ? mandates
      : mandates.filter(m => m.jurisdiction === jurisdiction);

  const summary = [
    { label: 'Total Mandates', value: mandates.length },
    { label: 'Pending Invitations', value: mandates.filter(m => m.status === 'Pending').length },
    { label: 'Accepted', value: mandates.filter(m => m.status === 'Accepted').length },
    { label: 'Active', value: mandates.filter(m => m.status === 'Active').length },
    { label: 'Suspended', value: mandates.filter(m => m.status === 'Suspended').length },
    { label: 'Expiring', value: mandates.filter(m => m.status === 'Expiring').length },
    { label: 'Completed', value: mandates.filter(m => m.status === 'Completed').length },
    { label: 'Terminated', value: mandates.filter(m => m.status === 'Terminated').length },
  ];

  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 xl:grid-cols-8">
        {summary.map(s => (
          <div key={s.label} className="glass-card rounded-2xl border p-3">
            <p className="truncate text-[10.5px] font-medium text-muted-foreground">{s.label}</p>
            <p className="mt-1 text-xl font-bold tabular-nums">{s.value}</p>
          </div>
        ))}
      </div>

      {/* Control Notice (3.3.4 / DOV-BR-003 / DOV-BR-010) */}
      <div className="flex items-start gap-2.5 rounded-2xl border border-warning/25 bg-warning/[0.07] px-4 py-3 text-xs text-warning">
        <ShieldAlert className="mt-0.5 size-4 shrink-0" />
        <p className="leading-relaxed">
          Pending mandates are excluded from active execution until accepted, and suspended mandates cannot initiate new recovery actions. Liquidation bidding and independent legal enforcement require separate authorisation.
        </p>
      </div>

      <Card className="gap-0 overflow-hidden rounded-2xl border border-border/70 py-0">
        <div className="flex items-center justify-between border-b border-border/60 px-5 py-3.5">
          <div>
            <h3 className="text-sm font-semibold">Mandate Register</h3>
            <p className="text-xs text-muted-foreground">Showing {filtered.length} mandates</p>
          </div>
          <Button size="xs" variant="outline" onClick={() => navigate('/recovery-mandates')}>
            Open full workspace
          </Button>
        </div>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Mandate</TableHead>
                <TableHead>Jurisdiction</TableHead>
                <TableHead className="text-right">Cases</TableHead>
                <TableHead className="text-right">Outstanding</TableHead>
                <TableHead>Commission</TableHead>
                <TableHead>Scope Flags</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map(m => (
                <TableRow key={m.id}>
                  <TableCell>
                    <p className="font-mono text-xs font-semibold text-primary">{m.id}</p>
                    <p className="text-xs font-medium">{m.title}</p>
                    <p className="text-[10.5px] text-muted-foreground">
                      {m.issuingEntity} · Exp {m.expiryDate}
                    </p>
                  </TableCell>
                  <TableCell className="text-xs">{m.jurisdiction}</TableCell>
                  <TableCell className="text-right font-mono text-xs tabular-nums">{m.assignedCases}</TableCell>
                  <TableCell className="text-right font-mono text-xs font-semibold tabular-nums">
                    {formatCurrency(m.outstandingUsd, currency, true)}
                  </TableCell>
                  <TableCell className="text-xs">
                    <span className="font-medium">{m.commissionType}</span>
                    <p className="text-[10.5px] text-muted-foreground">{m.commissionRate}</p>
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-wrap gap-1">
                      <Badge variant="outline" className="text-[9.5px]">
                        Legal: {m.hasLegalAuth ? 'Auth' : 'No'}
                      </Badge>
                      <Badge variant="outline" className="text-[9.5px]">
                        Bid: {m.hasLiquidationAuth ? 'Auth' : 'No'}
                      </Badge>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant="secondary" className={cn('rounded-full text-[10.5px]', MANDATE_TONE[m.status])}>
                      {m.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    {m.status === 'Pending' ? (
                      <div className="flex justify-end gap-1">
                        <Button size="xs" onClick={() => onAcceptMandate(m.id)} className="gap-1">
                          <CheckCircle2 className="size-3" /> Accept
                        </Button>
                        <Button size="xs" variant="outline" onClick={() => onRejectMandate(m.id)} className="gap-1">
                          <XCircle className="size-3" /> Reject
                        </Button>
                      </div>
                    ) : (
                      <Button size="xs" variant="ghost" onClick={() => navigate('/recovery-mandates')}>
                        View
                      </Button>
                    )}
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

/* ── DOV-04: Recovery Case Overview ──────────────────────────────────────── */
export function DovCasesSection({
  cases,
  currency,
  jurisdiction,
  mandate,
  onQuickAction,
  navigate,
}: {
  cases: CasePortfolioRecord[];
  currency: CurrencyCode;
  jurisdiction: string;
  mandate: string;
  onQuickAction: (caseId: string, action: string) => void;
  navigate: (path: string) => void;
}) {
  const [statusFilter, setStatusFilter] = useState<string>('All');
  const filtered = cases.filter(c => {
    if (jurisdiction !== 'All' && c.jurisdiction !== jurisdiction) return false;
    if (mandate !== 'All' && c.mandateId !== mandate) return false;
    if (statusFilter !== 'All' && c.status !== statusFilter) return false;
    return true;
  });

  return (
    <div className="flex flex-col gap-4">
      {/* 17-Status Distribution */}
      <Card className="gap-0 overflow-hidden rounded-2xl border border-border/70 py-0">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/60 px-5 py-3.5">
          <div>
            <h3 className="text-sm font-semibold">Case Status Distribution</h3>
            <p className="text-xs text-muted-foreground">Select a status to filter the portfolio below.</p>
          </div>
          {statusFilter !== 'All' && (
            <Button size="xs" variant="ghost" onClick={() => setStatusFilter('All')}>
              Clear filter ({statusFilter})
            </Button>
          )}
        </div>
        <div className="flex flex-wrap gap-2 p-4">
          {CASE_STATUS_COUNTS.map(s => {
            const active = statusFilter === s.status;
            return (
              <button
                key={s.status}
                type="button"
                onClick={() => setStatusFilter(active ? 'All' : s.status)}
                className={cn(
                  'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-medium transition-colors',
                  active
                    ? 'border-primary bg-primary text-white'
                    : s.tone === 'danger'
                      ? 'border-destructive/20 bg-destructive/[0.06] text-destructive hover:border-destructive/40'
                      : s.tone === 'warning'
                        ? 'border-warning/25 bg-warning/[0.06] text-warning hover:border-warning/40'
                        : s.tone === 'positive'
                          ? 'border-success/20 bg-success/[0.06] text-success hover:border-success/40'
                          : 'border-border bg-background/70 text-foreground hover:border-primary/30',
                )}
              >
                <span>{s.status}</span>
                <span className="font-mono text-[10px] opacity-80 tabular-nums">{s.count}</span>
              </button>
            );
          })}
        </div>
      </Card>

      {/* Case Portfolio Table */}
      <Card className="gap-0 overflow-hidden rounded-2xl border border-border/70 py-0">
        <div className="flex items-center justify-between border-b border-border/60 px-5 py-3.5">
          <div>
            <h3 className="text-sm font-semibold">Case Portfolio</h3>
            <p className="text-xs text-muted-foreground">
              {filtered.length} visible cases · DRR &amp; mandate ownership enforced
            </p>
          </div>
          <Button size="xs" variant="outline" onClick={() => navigate('/recovery-cases')}>
            Open full register
          </Button>
        </div>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Case / DRR</TableHead>
                <TableHead>Debtor / Originator</TableHead>
                <TableHead className="text-right">Total Claim</TableHead>
                <TableHead>Team</TableHead>
                <TableHead>Priority</TableHead>
                <TableHead>Status / SLA</TableHead>
                <TableHead className="text-right">Quick Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="py-8 text-center text-xs text-muted-foreground">
                    No cases match the active filters.
                  </TableCell>
                </TableRow>
              ) : (
                filtered.map(c => (
                  <TableRow key={c.caseId}>
                    <TableCell>
                      <p className="font-mono text-xs font-semibold text-primary">{c.caseId}</p>
                      <p className="font-mono text-[10.5px] text-muted-foreground">{c.drrId}</p>
                    </TableCell>
                    <TableCell>
                      <p className="text-xs font-medium">{c.debtorName}</p>
                      <p className="text-[10.5px] text-muted-foreground">
                        {c.originatorName} · {c.invoiceRef}
                      </p>
                    </TableCell>
                    <TableCell className="text-right font-mono text-xs font-semibold tabular-nums">
                      {formatCurrency(c.principalUsd + c.accruedUsd, currency)}
                    </TableCell>
                    <TableCell className="text-xs">
                      <p>{c.recoveryOfficer}</p>
                      <p className="text-[10.5px] text-muted-foreground">Mgr: {c.caseManager}</p>
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant="secondary"
                        className={cn(
                          'rounded-full text-[10px]',
                          c.priority === 'Critical' && 'bg-destructive/10 text-destructive',
                          c.priority === 'High' && 'bg-warning/10 text-warning',
                        )}
                      >
                        {c.priority}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <p className="text-xs font-medium">{c.status}</p>
                      <p className={cn('text-[10.5px]', c.slaDeadline.includes('Overdue') ? 'font-semibold text-destructive' : 'text-muted-foreground')}>
                        {c.slaDeadline}
                      </p>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-1">
                        <Button size="xs" variant="outline" onClick={() => onQuickAction(c.caseId, 'Assign Officer')} title="Assign Officer">
                          <UserPlus className="size-3" />
                        </Button>
                        <Button size="xs" variant="outline" onClick={() => onQuickAction(c.caseId, 'Escalate')}>
                          Escalate
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </Card>
    </div>
  );
}
