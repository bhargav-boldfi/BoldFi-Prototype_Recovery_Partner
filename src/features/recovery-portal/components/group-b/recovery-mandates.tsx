import { useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { toast } from 'sonner';
import {
  CheckCircle2,
  ClipboardCheck,
  FileSignature,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  XCircle,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Textarea } from '@/components/ui/textarea';
import { cn } from '@/lib/utils';
import { KpiTile, ModuleHero, ModuleScopeStrip, ModuleTabBar, OVERVIEW_UI } from '../kit';

type MandateTabId =
  | 'portfolio'
  | 'scope-authority'
  | 'agreements'
  | 'amendments-renewals'
  | 'lifecycle-audit';

const MANDATE_TABS: { id: MandateTabId; label: string; icon: typeof ClipboardCheck }[] = [
  { id: 'portfolio', label: 'Mandates & Invitations', icon: ClipboardCheck },
  { id: 'scope-authority', label: 'Scope & Authority', icon: ShieldCheck },
  { id: 'agreements', label: 'Agreements & Fees', icon: FileSignature },
  { id: 'amendments-renewals', label: 'Amendments & Renewals', icon: RefreshCw },
  { id: 'lifecycle-audit', label: 'Closure & Audit', icon: CheckCircle2 },
];

interface MandateEntry {
  id: string;
  drrRef: string;
  title: string;
  debtor: string;
  jurisdiction: string;
  type: string;
  amount: string;
  expiry: string;
  priority: 'Urgent' | 'High' | 'Normal';
  status: 'Invited' | 'Pending Acceptance' | 'Active' | 'Expiring' | 'Suspended' | 'Accepted' | 'Rejected';
  eligibility: 'Eligible' | 'Eligible with Conditions' | 'Manual Review';
}

const INITIAL_MANDATES: MandateEntry[] = [
  { id: 'MND-KE-041', drrRef: 'DRR-88210', title: 'East Africa Agri-Trade Portfolio', debtor: 'Rift Valley Agro Ltd', jurisdiction: 'Kenya', type: 'Collection, Field & Legal', amount: '$1.48M', expiry: '2027-03-12', priority: 'High', status: 'Active', eligibility: 'Eligible' },
  { id: 'MND-NG-019', drrRef: 'DRR-88342', title: 'Lagos Industrial Receivables Batch 4', debtor: 'Savannah Freight Services', jurisdiction: 'Nigeria', type: 'Commercial Collection', amount: '$1.24M', expiry: '2027-04-04', priority: 'Normal', status: 'Active', eligibility: 'Eligible' },
  { id: 'MND-GH-012', drrRef: 'DRR-88409', title: 'Accra Import-Export Overdue Pool', debtor: 'Accra Port Logistics Ltd', jurisdiction: 'Ghana', type: 'Liquidation & Recovery', amount: '$920K', expiry: '2027-01-18', priority: 'Urgent', status: 'Expiring', eligibility: 'Eligible with Conditions' },
  { id: 'MND-ZM-007', drrRef: 'DRR-88512', title: 'Copperbelt Supply Chain Mandates', debtor: 'Zambezi Cement Distributors', jurisdiction: 'Zambia', type: 'Investigation & Soft Recovery', amount: '$640K', expiry: '2027-06-22', priority: 'High', status: 'Invited', eligibility: 'Eligible' },
  { id: 'MND-KE-055', drrRef: 'DRR-88690', title: 'Nairobi Cold-Chain Recovery Batch', debtor: 'Highland Fresh Exports', jurisdiction: 'Kenya', type: 'Commercial Collection', amount: '$320K', expiry: '2027-06-24', priority: 'Normal', status: 'Pending Acceptance', eligibility: 'Eligible' },
  { id: 'MND-NG-011', drrRef: 'DRR-86104', title: 'Port Harcourt Legacy Pool', debtor: 'Delta Industrial Co.', jurisdiction: 'Nigeria', type: 'Structured Recovery', amount: '$220K', expiry: '2027-02-28', priority: 'Normal', status: 'Suspended', eligibility: 'Manual Review' },
];

const AUTHORITY_MATRIX = [
  { action: 'Debtor contact & reminders', partner: 'As authorised by mandate', approval: 'Not required per contact' },
  { action: 'Investigation & contact tracing', partner: 'Within approved scope', approval: 'Extra scope requires approval' },
  { action: 'Payment commitment recording', partner: 'Record and report', approval: 'Independent verification' },
  { action: 'Settlement recommendation', partner: 'Submit proposal', approval: 'Required for approval' },
  { action: 'Principal or interest waiver', partner: 'No independent authority', approval: 'Required' },
  { action: 'Legal proceedings & enforcement', partner: 'Authorised legal route only', approval: 'Required per mandate' },
  { action: 'Liquidation referral', partner: 'Recommend or submit', approval: 'Required' },
  { action: 'Receivable ownership transfer', partner: 'No independent authority', approval: 'Required' },
  { action: 'Mandate delegation / subcontracting', partner: 'No automatic authority', approval: 'Required' },
];

const AGREEMENTS = [
  { id: 'AGR-2025-01', type: 'Master Recovery Services Agreement', version: 'v2.3', jurisdiction: 'Kenya', signed: 'Executed', expiry: '2028-01-11' },
  { id: 'AGR-2026-14', type: 'Commission & Fee Schedule', version: 'v1.4', jurisdiction: 'Multi-jurisdiction', signed: 'Executed', expiry: '2027-12-31' },
  { id: 'AGR-2026-19', type: 'Data Processing & Confidentiality Agreement', version: 'v3.0', jurisdiction: 'All approved', signed: 'Executed', expiry: 'Perpetual' },
  { id: 'AGR-2026-27', type: 'Mandate Engagement — Copperbelt Batch', version: 'v1.0', jurisdiction: 'Zambia', signed: 'Pending Signature', expiry: '2027-06-22' },
];

const REJECTION_REASONS = [
  'Insufficient operational capacity',
  'Outside approved service scope',
  'Outside geographic coverage',
  'Insufficient legal authorisation',
  'Conflict of interest',
  'Commercial terms not acceptable',
  'Incomplete documentation',
  'Other',
];

const CLOSURE_ITEMS = [
  'All recovery activities completed or formally discontinued',
  'Final recovery report & outcome evidence submitted',
  'All collections declared with payment evidence',
  'Pending expenses and commission calculations reviewed',
  'Outstanding disputes and remaining balances recorded',
];

export function RecoveryMandatesModule() {
  const reduced = useReducedMotion();
  const [activeTab, setActiveTab] = useState<MandateTabId>('portfolio');
  const [mandates, setMandates] = useState<MandateEntry[]>(INITIAL_MANDATES);
  const [acceptTarget, setAcceptTarget] = useState<MandateEntry | null>(null);
  const [rejectTarget, setRejectTarget] = useState<MandateEntry | null>(null);
  const [conflictChecked, setConflictChecked] = useState(false);
  const [rejectReason, setRejectReason] = useState(REJECTION_REASONS[0]);
  const [rejectNotes, setRejectNotes] = useState('');
  const [closureState, setClosureState] = useState<Record<string, boolean>>({});
  const [amendments, setAmendments] = useState([
    { id: 'AMD-204', mandate: 'MND-GH-012', category: 'Mandate extension (90 days)', status: 'Under Review', submitted: '2026-12-20' },
    { id: 'AMD-207', mandate: 'MND-KE-041', category: 'Additional field visit expense cap', status: 'Approved', submitted: '2026-12-10' },
  ]);
  const [auditEvents, setAuditEvents] = useState([
    { event: 'Mandate invitation issued for Copperbelt Supply Chain Batch', actor: 'BoldFi Operations', when: '2 days ago' },
    { event: 'Extension request submitted for Accra Import-Export Pool', actor: 'David Ochieng', when: '6 days ago' },
    { event: 'Master Recovery Services Agreement v2.3 executed', actor: 'Authorised Signatory', when: '14 days ago' },
  ]);

  const handleConfirmAccept = () => {
    if (!acceptTarget || !conflictChecked) return;
    setMandates(prev =>
      prev.map(m => (m.id === acceptTarget.id ? { ...m, status: 'Accepted' } : m)),
    );
    setAuditEvents(prev => [
      { event: `Mandate ${acceptTarget.id} formally accepted with conflict declaration`, actor: 'David Ochieng', when: 'Just now' },
      ...prev,
    ]);
    toast.success(`Mandate ${acceptTarget.id} accepted`);
    setAcceptTarget(null);
    setConflictChecked(false);
  };

  const handleConfirmReject = () => {
    if (!rejectTarget) return;
    setMandates(prev =>
      prev.map(m => (m.id === rejectTarget.id ? { ...m, status: 'Rejected' } : m)),
    );
    setAuditEvents(prev => [
      { event: `Mandate ${rejectTarget.id} declined (${rejectReason})`, actor: 'David Ochieng', when: 'Just now' },
      ...prev,
    ]);
    toast.info(`Mandate ${rejectTarget.id} declined`);
    setRejectTarget(null);
    setRejectNotes('');
  };

  return (
    <div className={OVERVIEW_UI.shell}>
      <ModuleHero
        title="Recovery Mandates & Engagement Agreements"
        description="Review mandate invitations, verify authority scope and commission schedules, formally accept or decline engagements, and track extensions, amendments, and closures."
      />

      <ModuleScopeStrip>
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <KpiTile icon={ClipboardCheck} label="Total Mandates" value={mandates.length} note="$4.82M referred volume" tone="info" />
          <KpiTile icon={FileSignature} label="New Invitations" value={mandates.filter(m => m.status === 'Invited' || m.status === 'Pending Acceptance').length} note="Awaiting acceptance decision" tone="warning" />
          <KpiTile icon={ShieldCheck} label="Active Mandates" value={mandates.filter(m => m.status === 'Active' || m.status === 'Accepted').length} note="Operating within scope" tone="success" />
          <KpiTile icon={ShieldAlert} label="Expiring / Suspended" value={mandates.filter(m => m.status === 'Expiring' || m.status === 'Suspended').length} note="Requires review" tone="danger" />
        </div>
      </ModuleScopeStrip>

      <div className={OVERVIEW_UI.tabsShell}>
        <ModuleTabBar
          tabs={MANDATE_TABS}
          activeId={activeTab}
          onChange={setActiveTab}
          layoutId="rma-tab-pill"
        />

      <motion.div
        key={activeTab}
        initial={reduced ? false : { opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.2 }}
        className={OVERVIEW_UI.tabBody}
      >
        {activeTab === 'portfolio' && (
          <Card className="gap-0 overflow-hidden rounded-2xl border border-border/70 py-0">
            <div className="border-b border-border/60 px-5 py-4">
              <h3 className="text-sm font-semibold">Mandates &amp; Invitations</h3>
              <p className="text-xs text-muted-foreground">
                Eligibility checks verify approved capabilities, jurisdictions, licences, and capacity prior to acceptance.
              </p>
            </div>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Mandate</TableHead>
                    <TableHead>Debtor / Scope</TableHead>
                    <TableHead>Jurisdiction</TableHead>
                    <TableHead className="text-right">Amount</TableHead>
                    <TableHead>Eligibility</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Action</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {mandates.map(m => {
                    const actionable = m.status === 'Invited' || m.status === 'Pending Acceptance';
                    return (
                      <TableRow key={m.id}>
                        <TableCell>
                          <p className="font-mono text-xs font-semibold text-primary">{m.id}</p>
                          <p className="text-[10.5px] text-muted-foreground">{m.drrRef} · Exp {m.expiry}</p>
                        </TableCell>
                        <TableCell>
                          <p className="text-xs font-semibold">{m.title}</p>
                          <p className="text-[11px] text-muted-foreground">{m.debtor} · {m.type}</p>
                        </TableCell>
                        <TableCell className="text-xs">{m.jurisdiction}</TableCell>
                        <TableCell className="text-right font-mono text-xs font-semibold tabular-nums">{m.amount}</TableCell>
                        <TableCell>
                          <Badge variant="outline" className="text-[10px]">{m.eligibility}</Badge>
                        </TableCell>
                        <TableCell>
                          <Badge
                            variant="secondary"
                            className={cn(
                              'rounded-full text-[10.5px]',
                              (m.status === 'Active' || m.status === 'Accepted') && 'bg-success/10 text-success',
                              (m.status === 'Invited' || m.status === 'Pending Acceptance' || m.status === 'Expiring') && 'bg-warning/10 text-warning',
                              (m.status === 'Suspended' || m.status === 'Rejected') && 'bg-destructive/10 text-destructive',
                            )}
                          >
                            {m.status}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right">
                          {actionable ? (
                            <div className="flex justify-end gap-1.5">
                              <Button size="xs" onClick={() => setAcceptTarget(m)} className="gap-1">
                                <CheckCircle2 className="size-3" /> Accept
                              </Button>
                              <Button size="xs" variant="outline" onClick={() => setRejectTarget(m)} className="gap-1">
                                <XCircle className="size-3" /> Decline
                              </Button>
                            </div>
                          ) : (
                            <Button size="xs" variant="ghost" onClick={() => setActiveTab('scope-authority')}>
                              View scope
                            </Button>
                          )}
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
          </Card>
        )}

        {activeTab === 'scope-authority' && (
          <Card className="gap-0 overflow-hidden rounded-2xl border border-border/70 py-0">
            <div className="border-b border-border/60 px-5 py-4">
              <h3 className="text-sm font-semibold">Mandate Authority Matrix</h3>
              <p className="text-xs text-muted-foreground">
                Defines permitted partner actions versus approvals reserved for BoldFi.
              </p>
            </div>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Action</TableHead>
                    <TableHead>Partner Authority</TableHead>
                    <TableHead>BoldFi Approval</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {AUTHORITY_MATRIX.map(row => (
                    <TableRow key={row.action}>
                      <TableCell className="text-xs font-semibold">{row.action}</TableCell>
                      <TableCell className="text-xs">{row.partner}</TableCell>
                      <TableCell className="text-xs text-muted-foreground">{row.approval}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </Card>
        )}

        {activeTab === 'agreements' && (
          <div className="flex flex-col gap-4">
            <Card className="gap-0 overflow-hidden rounded-2xl border border-border/70 py-0">
              <div className="border-b border-border/60 px-5 py-3.5">
                <h3 className="text-sm font-semibold">Engagement Agreements &amp; Version History</h3>
              </div>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Reference</TableHead>
                      <TableHead>Agreement</TableHead>
                      <TableHead>Version</TableHead>
                      <TableHead>Jurisdiction</TableHead>
                      <TableHead>Expiry</TableHead>
                      <TableHead>Signature Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {AGREEMENTS.map(a => (
                      <TableRow key={a.id}>
                        <TableCell className="font-mono text-xs font-semibold text-primary">{a.id}</TableCell>
                        <TableCell className="text-xs font-medium">{a.type}</TableCell>
                        <TableCell className="font-mono text-xs">{a.version}</TableCell>
                        <TableCell className="text-xs">{a.jurisdiction}</TableCell>
                        <TableCell className="font-mono text-xs">{a.expiry}</TableCell>
                        <TableCell>
                          <Badge className={cn('rounded-full text-[10px]', a.signed === 'Executed' ? 'bg-success/10 text-success' : 'bg-warning/10 text-warning')}>
                            {a.signed}
                          </Badge>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </Card>

            <Card className="gap-3 rounded-2xl border border-border/70 p-5">
              <h3 className="text-sm font-semibold">Approved Commission Structure</h3>
              <p className="text-xs text-muted-foreground">Authoritative fees are governed strictly by the executed agreement attached to each mandate.</p>
              <div className="grid gap-3 sm:grid-cols-3">
                {[
                  { band: 'First Recovery Band', rate: '12%', note: 'Up to $250K realised' },
                  { band: 'Second Recovery Band', rate: '10%', note: '$250K – $750K realised' },
                  { band: 'Third Recovery Band', rate: '8%', note: 'Above $750K realised' },
                ].map(b => (
                  <div key={b.band} className="rounded-xl border border-border/60 bg-background/60 p-3.5">
                    <p className="text-[11px] font-medium text-muted-foreground">{b.band}</p>
                    <p className="mt-1 text-2xl font-semibold text-primary tabular-nums">{b.rate}</p>
                    <p className="text-[10.5px] text-muted-foreground">{b.note}</p>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        )}

        {activeTab === 'amendments-renewals' && (
          <div className="flex flex-col gap-4">
            <div className="flex items-start gap-2.5 rounded-2xl border border-primary/20 bg-primary/[0.05] px-4 py-3 text-xs text-muted-foreground">
              <ShieldAlert className="mt-0.5 size-4 shrink-0 text-primary" />
              <p>
                Submitting a renewal or amendment request does not extend validity or modify mandate terms until approved and executed.
              </p>
            </div>
            <Card className="gap-0 overflow-hidden rounded-2xl border border-border/70 py-0">
              <div className="flex items-center justify-between border-b border-border/60 px-5 py-3.5">
                <h3 className="text-sm font-semibold">Amendment &amp; Renewal Requests</h3>
                <Button
                  size="xs"
                  onClick={() => {
                    const id = `AMD-${Math.floor(210 + Math.random() * 80)}`;
                    setAmendments(prev => [
                      { id, mandate: 'MND-NG-019', category: 'Scope review request', status: 'Under Review', submitted: '2026-12-26' },
                      ...prev,
                    ]);
                    toast.success(`Amendment request ${id} submitted`);
                  }}
                >
                  New Request
                </Button>
              </div>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Request ID</TableHead>
                      <TableHead>Mandate</TableHead>
                      <TableHead>Change Summary</TableHead>
                      <TableHead>Submitted</TableHead>
                      <TableHead>Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {amendments.map(a => (
                      <TableRow key={a.id}>
                        <TableCell className="font-mono text-xs font-semibold text-primary">{a.id}</TableCell>
                        <TableCell className="font-mono text-xs">{a.mandate}</TableCell>
                        <TableCell className="text-xs">{a.category}</TableCell>
                        <TableCell className="font-mono text-xs tabular-nums">{a.submitted}</TableCell>
                        <TableCell>
                          <Badge className={cn('rounded-full text-[10px]', a.status === 'Approved' ? 'bg-success/10 text-success' : 'bg-warning/10 text-warning')}>
                            {a.status}
                          </Badge>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </Card>
          </div>
        )}

        {activeTab === 'lifecycle-audit' && (
          <div className="grid gap-4 lg:grid-cols-2">
            <Card className="gap-3 rounded-2xl border border-border/70 p-5">
              <div>
                <h3 className="text-sm font-semibold">Mandate Closure Checklist</h3>
                <p className="text-xs text-muted-foreground">Complete mandatory conditions before closing a mandate. Transfers preserve audit history and do not transfer legal receivable ownership.</p>
              </div>
              <div className="space-y-2">
                {CLOSURE_ITEMS.map(item => (
                  <label key={item} className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-border/60 bg-background/60 px-3 py-2.5 text-xs">
                    <Checkbox
                      checked={Boolean(closureState[item])}
                      onCheckedChange={() =>
                        setClosureState(prev => ({ ...prev, [item]: !prev[item] }))
                      }
                    />
                    <span className="flex-1">{item}</span>
                  </label>
                ))}
              </div>
            </Card>

            <Card className="gap-0 overflow-hidden rounded-2xl border border-border/70 py-0">
              <div className="border-b border-border/60 px-5 py-3.5">
                <h3 className="text-sm font-semibold">Mandate Audit History</h3>
              </div>
              <ul className="divide-y divide-border/50">
                {auditEvents.map((ev, i) => (
                  <li key={`${ev.event}-${i}`} className="px-5 py-3.5 text-xs">
                    <p className="font-medium text-foreground">{ev.event}</p>
                    <p className="mt-0.5 text-[11px] text-muted-foreground">
                      {ev.actor} · {ev.when}
                    </p>
                  </li>
                ))}
              </ul>
            </Card>
          </div>
        )}
      </motion.div>

      {/* Accept Mandate Dialog */}
      <Dialog open={Boolean(acceptTarget)} onOpenChange={open => !open && setAcceptTarget(null)}>
        <DialogContent className="max-w-md rounded-2xl">
          <DialogHeader>
            <DialogTitle className="text-base">Accept Mandate {acceptTarget?.id}</DialogTitle>
            <DialogDescription className="text-xs">
              {acceptTarget?.title} · {acceptTarget?.jurisdiction} · {acceptTarget?.amount}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3 py-2 text-xs">
            <div className="rounded-xl bg-muted/45 p-3">
              <p className="font-medium text-foreground">Eligibility status: {acceptTarget?.eligibility}</p>
              <p className="mt-1 text-[11px] text-muted-foreground">
                Verified against approved services, jurisdiction licensing, and declared operational capacity.
              </p>
            </div>
            <label className="flex cursor-pointer items-start gap-2.5">
              <Checkbox checked={conflictChecked} onCheckedChange={v => setConflictChecked(Boolean(v))} />
              <span className="leading-relaxed text-muted-foreground">
                I confirm no conflict of interest exists and agree to execute strictly within the authorised mandate scope.
              </span>
            </label>
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="outline" size="sm" onClick={() => setAcceptTarget(null)}>Cancel</Button>
            <Button size="sm" disabled={!conflictChecked} onClick={handleConfirmAccept}>
              Confirm Acceptance
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Decline Mandate Dialog */}
      <Dialog open={Boolean(rejectTarget)} onOpenChange={open => !open && setRejectTarget(null)}>
        <DialogContent className="max-w-md rounded-2xl">
          <DialogHeader>
            <DialogTitle className="text-base">Decline Mandate {rejectTarget?.id}</DialogTitle>
            <DialogDescription className="text-xs">Provide a structured reason for the audit record.</DialogDescription>
          </DialogHeader>
          <div className="space-y-3 py-2">
            <div className="space-y-1">
              <Label className="text-xs">Reason</Label>
              <Select value={rejectReason} onValueChange={setRejectReason}>
                <SelectTrigger className="h-9 text-xs"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {REJECTION_REASONS.map(r => (
                    <SelectItem key={r} value={r} className="text-xs">{r}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1">
              <Label className="text-xs">Comments</Label>
              <Textarea value={rejectNotes} onChange={e => setRejectNotes(e.target.value)} placeholder="Additional context…" rows={3} className="text-xs" />
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="outline" size="sm" onClick={() => setRejectTarget(null)}>Cancel</Button>
            <Button variant="destructive" size="sm" onClick={handleConfirmReject}>Confirm Decline</Button>
          </div>
        </DialogContent>
      </Dialog>
      </div>
    </div>
  );
}
