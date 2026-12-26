import { useState } from 'react';
import { Lock, Plus, ShieldAlert } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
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
  ENGAGEMENT_RECORDS,
  PAYMENT_STATUS_STAGES,
  formatCurrency,
  type CollectionRecord,
  type CurrencyCode,
} from './dov-data';

export function DovEngagementSection({
  currency,
  onRecordEngagement,
}: {
  currency: CurrencyCode;
  onRecordEngagement: () => void;
}) {
  const kpis = [
    { label: 'Total Debtors', value: '184' },
    { label: 'Contacted Debtors', value: '149' },
    { label: 'Unreachable', value: '18' },
    { label: 'Active Negotiations', value: '21' },
    { label: 'Payment Commitments', value: '52' },
    { label: 'Commitments Due', value: '14' },
    { label: 'Missed Commitments', value: '7' },
    { label: 'Disputed Debts', value: '6' },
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
            <h3 className="text-sm font-semibold">Debtor Engagement Register</h3>
            <p className="text-xs text-muted-foreground">Interactions, negotiations &amp; promises-to-pay</p>
          </div>
          <Button size="xs" onClick={onRecordEngagement} className="gap-1">
            <Plus className="size-3" /> Record Engagement
          </Button>
        </div>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>ID / Case</TableHead>
                <TableHead>Debtor &amp; Contact</TableHead>
                <TableHead>Channel / Type</TableHead>
                <TableHead>Outcome</TableHead>
                <TableHead className="text-right">Commitment</TableHead>
                <TableHead>Next Follow-up</TableHead>
                <TableHead>Officer</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {ENGAGEMENT_RECORDS.map(e => (
                <TableRow key={e.id}>
                  <TableCell>
                    <p className="font-mono text-xs font-semibold text-primary">{e.id}</p>
                    <p className="font-mono text-[10.5px] text-muted-foreground">{e.caseId}</p>
                  </TableCell>
                  <TableCell>
                    <p className="text-xs font-medium">{e.debtor}</p>
                    <p className="text-[10.5px] text-muted-foreground">{e.contact}</p>
                  </TableCell>
                  <TableCell className="text-xs">
                    <p>{e.channel}</p>
                    <p className="text-[10.5px] text-muted-foreground">{e.type}</p>
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant="secondary"
                      className={cn(
                        'rounded-full text-[10.5px]',
                        e.outcome === 'Successful' && 'bg-success/10 text-success',
                        e.outcome === 'No response' && 'bg-warning/10 text-warning',
                        e.outcome === 'Unsuccessful' && 'bg-destructive/10 text-destructive',
                      )}
                    >
                      {e.outcome}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right font-mono text-xs font-semibold tabular-nums">
                    {e.commitmentUsd > 0 ? formatCurrency(e.commitmentUsd, currency) : '—'}
                  </TableCell>
                  <TableCell className="text-xs text-muted-foreground tabular-nums">{e.nextFollowUp}</TableCell>
                  <TableCell className="text-xs">{e.officer}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </Card>
    </div>
  );
}

/* ── DOV-08: Collections & Payment Overview ──────────────────────────────── */
export function DovCollectionsSection({
  collections,
  currency,
  restricted,
  onDeclareCollection,
}: {
  collections: CollectionRecord[];
  currency: CurrencyCode;
  restricted: boolean;
  onDeclareCollection: (payload: { caseId: string; debtor: string; ref: string; amountUsd: number }) => void;
}) {
  const [open, setOpen] = useState(false);
  const [caseId, setCaseId] = useState('CASE-4429');
  const [debtor, setDebtor] = useState('Savannah Freight Services');
  const [ref, setRef] = useState('');
  const [amount, setAmount] = useState('45000');

  if (restricted) {
    return (
      <div className="flex items-start gap-3 rounded-2xl border border-warning/30 bg-warning/[0.08] p-5 text-xs text-warning">
        <Lock className="mt-0.5 size-4 shrink-0" />
        <div>
          <p className="font-semibold">Restricted financial collections view</p>
          <p className="mt-1">Collection accounting records are not available under your current role permissions.</p>
        </div>
      </div>
    );
  }

  const declaredTotal = collections.reduce((acc, c) => acc + c.declaredUsd, 0);
  const pendingTotal = collections.filter(c => c.verificationStatus === 'Pending').reduce((acc, c) => acc + c.declaredUsd, 0);
  const verifiedTotal = collections.filter(c => c.verificationStatus === 'Verified').reduce((acc, c) => acc + c.declaredUsd, 0);
  const rejectedTotal = collections.filter(c => c.verificationStatus === 'Rejected').reduce((acc, c) => acc + c.declaredUsd, 0);

  return (
    <div className="flex flex-col gap-4">
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <div className="glass-card rounded-2xl border p-3.5">
          <p className="text-[11px] font-medium text-muted-foreground">Total Declared by Partner</p>
          <p className="mt-1 text-xl font-bold tabular-nums">{formatCurrency(declaredTotal, currency, true)}</p>
          <p className="text-[10.5px] text-muted-foreground">Distinct from verified proceeds</p>
        </div>
        <div className="glass-card rounded-2xl border p-3.5">
          <p className="text-[11px] font-medium text-muted-foreground">Pending Verification</p>
          <p className="mt-1 text-xl font-bold text-warning tabular-nums">{formatCurrency(pendingTotal, currency, true)}</p>
          <p className="text-[10.5px] text-muted-foreground">Awaiting BoldFi review</p>
        </div>
        <div className="glass-card rounded-2xl border p-3.5">
          <p className="text-[11px] font-medium text-muted-foreground">Verified Collections</p>
          <p className="mt-1 text-xl font-bold text-success tabular-nums">{formatCurrency(verifiedTotal, currency, true)}</p>
          <p className="text-[10.5px] text-muted-foreground">Authority-confirmed</p>
        </div>
        <div className="glass-card rounded-2xl border p-3.5">
          <p className="text-[11px] font-medium text-muted-foreground">Rejected Declarations</p>
          <p className="mt-1 text-xl font-bold text-destructive tabular-nums">{formatCurrency(rejectedTotal, currency, true)}</p>
          <p className="text-[10.5px] text-muted-foreground">Requires resubmission</p>
        </div>
      </div>

      {/* Critical operational boundary (3.8.4 / DOV-BR-005) */}
      <div className="flex items-start gap-2.5 rounded-2xl border border-primary/20 bg-primary/[0.05] px-4 py-3 text-xs">
        <ShieldAlert className="mt-0.5 size-4 shrink-0 text-primary" />
        <p className="leading-relaxed text-muted-foreground">
          <strong className="text-foreground">Verification control:</strong> Submitted collection declarations and payment evidence remain pending until independently verified and reconciled by BoldFi settlement authorities.
        </p>
      </div>

      {/* Payment status categories */}
      <div className="flex flex-wrap gap-1.5">
        {PAYMENT_STATUS_STAGES.map(st => (
          <Badge key={st} variant="outline" className="rounded-full text-[10px]">
            {st}
          </Badge>
        ))}
      </div>

      <Card className="gap-0 overflow-hidden rounded-2xl border border-border/70 py-0">
        <div className="flex items-center justify-between border-b border-border/60 px-5 py-3.5">
          <div>
            <h3 className="text-sm font-semibold">Collections &amp; Verification Register</h3>
            <p className="text-xs text-muted-foreground">{collections.length} declarations</p>
          </div>
          <Button size="xs" onClick={() => setOpen(true)} className="gap-1">
            <Plus className="size-3" /> Submit Declaration
          </Button>
        </div>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Collection / Case</TableHead>
                <TableHead>Debtor / Ref</TableHead>
                <TableHead className="text-right">Declared Amount</TableHead>
                <TableHead>Evidence</TableHead>
                <TableHead>Verification</TableHead>
                <TableHead>Reconciliation</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {collections.map(col => (
                <TableRow key={col.id}>
                  <TableCell>
                    <p className="font-mono text-xs font-semibold text-primary">{col.id}</p>
                    <p className="font-mono text-[10.5px] text-muted-foreground">{col.caseId} · {col.drrId}</p>
                  </TableCell>
                  <TableCell>
                    <p className="text-xs font-medium">{col.debtorName}</p>
                    <p className="font-mono text-[10.5px] text-muted-foreground">{col.paymentRef} · {col.paymentDate}</p>
                  </TableCell>
                  <TableCell className="text-right font-mono text-xs font-semibold tabular-nums">
                    {formatCurrency(col.declaredUsd, currency)}
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline" className={cn('text-[10px]', col.evidenceStatus === 'Missing' && 'border-destructive/40 text-destructive')}>
                      {col.evidenceStatus}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant="secondary"
                      className={cn(
                        'rounded-full text-[10.5px]',
                        col.verificationStatus === 'Verified' && 'bg-success/10 text-success',
                        col.verificationStatus === 'Pending' && 'bg-warning/10 text-warning',
                        col.verificationStatus === 'Rejected' && 'bg-destructive/10 text-destructive',
                      )}
                    >
                      {col.verificationStatus}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline" className="text-[10px]">
                      {col.reconciledStatus}
                    </Badge>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </Card>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-md rounded-2xl">
          <DialogHeader>
            <DialogTitle className="text-base">Submit Collection Declaration</DialogTitle>
            <DialogDescription className="text-xs">
              Submitted declarations enter Pending Verification until confirmed by BoldFi.
            </DialogDescription>
          </DialogHeader>
          <form
            className="space-y-3 py-2"
            onSubmit={e => {
              e.preventDefault();
              onDeclareCollection({
                caseId,
                debtor,
                ref: ref.trim() || `WIRE-${Math.floor(10000 + Math.random() * 90000)}`,
                amountUsd: Number(amount) || 0,
              });
              setRef('');
              setOpen(false);
            }}
          >
            <div className="space-y-1">
              <Label className="text-xs">Case ID</Label>
              <Input value={caseId} onChange={e => setCaseId(e.target.value)} className="h-9 text-xs font-mono" />
            </div>
            <div className="space-y-1">
              <Label className="text-xs">Debtor Name</Label>
              <Input value={debtor} onChange={e => setDebtor(e.target.value)} className="h-9 text-xs" />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div className="space-y-1">
                <Label className="text-xs">Payment Ref</Label>
                <Input value={ref} onChange={e => setRef(e.target.value)} placeholder="WIRE-99401" className="h-9 text-xs font-mono" />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">Amount (USD)</Label>
                <Input type="number" value={amount} onChange={e => setAmount(e.target.value)} className="h-9 text-xs font-mono" />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="outline" size="sm" onClick={() => setOpen(false)}>Cancel</Button>
              <Button type="submit" size="sm">Submit as Pending Verification</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
