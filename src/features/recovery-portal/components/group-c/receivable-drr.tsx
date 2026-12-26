import { useMemo, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { toast } from 'sonner';
import {
  AlertTriangle,
  Building2,
  CreditCard,
  FileSpreadsheet,
  FileText,
  History,
  Lock,
  Plus,
  Scale,
  Search,
  ShieldCheck,
} from 'lucide-react';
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
import type { RoleId } from '../../governance';
import { ModuleHero, ModuleScopeStrip, ModuleTabBar, OVERVIEW_UI } from '../kit';
import {
  DRR_RECORDS,
  formatUsd,
  isReadOnlyRole,
  makeAuditEvent,
  type AuditEventRecord,
  type DrrFullRecord,
  type ProvenanceTag,
} from './group-c-data';

type DrrTabId = 'summary' | 'trade' | 'payments' | 'ownership' | 'discrepancies';

const DRR_TABS: { id: DrrTabId; label: string; icon: typeof FileSpreadsheet }[] = [
  { id: 'summary', label: 'Summary & Parties', icon: FileSpreadsheet },
  { id: 'trade', label: 'Trade Lifecycle', icon: FileText },
  { id: 'payments', label: 'Payments & Balance', icon: CreditCard },
  { id: 'ownership', label: 'Ownership & Security', icon: Scale },
  { id: 'discrepancies', label: 'Observations & Audit', icon: History },
];

const DISCREPANCY_CATEGORIES = [
  'Principal Balance Variance',
  'Unrecorded Payment / Receipt',
  'Payment Reversal / Chargeback',
  'Interest / Charge Calculation',
  'Credit Note / Rebate Missing',
  'Invoice Date / Due Date Error',
  'Duplicate Invoice Reference',
  'Debtor Legal Entity Name / ID',
  'Originator Reference Mismatch',
  'Delivery / GRN Discrepancy',
  'Dispute / Offset Claim Update',
  'Collateral / Guarantee Details',
  'Other Supporting Evidence Gap',
];

interface ObservationItem {
  id: string;
  drrId: string;
  caseId: string;
  category: string;
  affectedField: string;
  existingValue: string;
  observedValue: string;
  severity: 'High' | 'Medium' | 'Low';
  evidenceRef: string;
  note: string;
  submittedBy: string;
  submittedAt: string;
  status: 'Submitted — Pending BoldFi Review' | 'Under Review' | 'Accepted' | 'Declined';
}

const INITIAL_OBSERVATIONS: ObservationItem[] = [
  {
    id: 'OBS-301',
    drrId: 'DRR-88342',
    caseId: 'RC-2026-0129',
    category: 'Unrecorded Payment / Receipt',
    affectedField: 'Verified Payments',
    existingValue: '$95,000',
    observedValue: '$140,000 ($45,000 slip pending)',
    severity: 'Medium',
    evidenceRef: 'DOC-0118',
    note: 'Partner received debtor Zenith Bank transfer advice; authoritative balance remains $197,900 until settled.',
    submittedBy: 'T. Balogun',
    submittedAt: '2026-12-24 16:08 UTC',
    status: 'Under Review',
  },
  {
    id: 'OBS-302',
    drrId: 'DRR-88409',
    caseId: 'RC-2026-0134',
    category: 'Dispute / Offset Claim Update',
    affectedField: 'Disputed Amount',
    existingValue: '$48,000',
    observedValue: '$48,000 (awaiting port authority log)',
    severity: 'High',
    evidenceRef: 'DOC-0130',
    note: 'Requested independent Tema Port demurrage log from originator to validate offset basis.',
    submittedBy: 'K. Mensah',
    submittedAt: '2026-12-21 10:15 UTC',
    status: 'Submitted — Pending BoldFi Review',
  },
];

const DRR_STATUS_TONE: Record<DrrFullRecord['status'], string> = {
  Active: 'bg-primary/10 text-primary',
  Overdue: 'bg-warning/10 text-warning',
  'Under Dispute': 'bg-destructive/10 text-destructive',
  'Under Recovery': 'bg-violet-500/10 text-violet-700 dark:text-violet-300',
  'Partially Paid': 'bg-sky-500/10 text-sky-700 dark:text-sky-300',
  'Fully Paid': 'bg-success/10 text-success',
  Settled: 'bg-success/10 text-success',
  Closed: 'bg-muted text-muted-foreground',
};

const PROV_TONE: Record<ProvenanceTag, string> = {
  Authoritative: 'border-primary/30 bg-primary/10 text-primary',
  Verified: 'border-success/30 bg-success/10 text-success',
  'Partner Submitted': 'border-sky-500/30 bg-sky-500/10 text-sky-700 dark:text-sky-300',
  'Third-Party': 'border-indigo-500/30 bg-indigo-500/10 text-indigo-700 dark:text-indigo-300',
  Estimated: 'border-warning/30 bg-warning/10 text-warning',
  'Reported — Unverified': 'border-warning/30 bg-warning/10 text-warning',
};

const STAGE_STATUS_TONE: Record<string, string> = {
  Verified: 'bg-success/10 text-success',
  Submitted: 'bg-primary/10 text-primary',
  Pending: 'bg-warning/10 text-warning',
  Disputed: 'bg-destructive/10 text-destructive',
  'Not Applicable': 'bg-muted text-muted-foreground',
};

export function ReceivableDrrModule({
  activeRole,
}: {
  activeRole?: RoleId;
}) {
  const reduced = useReducedMotion();
  const readOnly = isReadOnlyRole(activeRole);
  const allDrrs = Object.values(DRR_RECORDS);

  const [activeTab, setActiveTab] = useState<DrrTabId>('summary');
  const [selectedId, setSelectedId] = useState<string>(allDrrs[0].drrId);
  const [registerSearch, setRegisterSearch] = useState('');
  const [observations, setObservations] = useState<ObservationItem[]>(INITIAL_OBSERVATIONS);
  const [obsOpen, setObsOpen] = useState(false);

  const [auditLog, setAuditLog] = useState<AuditEventRecord[]>([
    makeAuditEvent({
      actor: 'T. Balogun',
      module: 'DRR Workspace',
      action: 'Observation Submitted',
      reference: 'DRR-88342',
      detail: 'Logged unverified payment slip OBS-301 ($45,000) without modifying authoritative DRR balance.',
    }),
    makeAuditEvent({
      actor: 'S. Wanjiku',
      module: 'DRR Workspace',
      action: 'Record Viewed',
      reference: 'DRR-88210',
      detail: 'Opened authoritative DRR v3.2 for case RC-2026-0124.',
    }),
  ]);

  // Observation modal form
  const [obsCat, setObsCat] = useState(DISCREPANCY_CATEGORIES[0]);
  const [obsField, setObsField] = useState('Principal Balance');
  const [obsExisting, setObsExisting] = useState('');
  const [obsObserved, setObsObserved] = useState('');
  const [obsSeverity, setObsSeverity] = useState<ObservationItem['severity']>('Medium');
  const [obsEvidence, setObsEvidence] = useState('');
  const [obsNote, setObsNote] = useState('');

  const drr = DRR_RECORDS[selectedId] ?? allDrrs[0];

  const netOutstanding =
    drr.financials.principal -
    drr.financials.verifiedPayments +
    drr.financials.contractualInterest +
    drr.financials.otherCharges -
    drr.financials.credits +
    drr.financials.approvedAdjustments;

  const filteredRegister = useMemo(() => {
    if (!registerSearch.trim()) return allDrrs;
    const q = registerSearch.toLowerCase();
    return allDrrs.filter(r =>
      `${r.drrId} ${r.caseId} ${r.debtor.name} ${r.originator.name} ${r.receivable.invoiceRef}`.toLowerCase().includes(q),
    );
  }, [allDrrs, registerSearch]);

  const drrObs = observations.filter(o => o.drrId === drr.drrId);

  const handleSelectDrr = (id: string) => {
    setSelectedId(id);
    setAuditLog(prev => [
      makeAuditEvent({
        role: activeRole,
        module: 'DRR Workspace',
        action: 'Record Viewed',
        reference: id,
        detail: `Viewed authoritative ${id} (${DRR_RECORDS[id].version}).`,
      }),
      ...prev,
    ]);
  };

  const handleSubmitObservation = (e: React.FormEvent) => {
    e.preventDefault();
    if (!obsObserved.trim() || !obsNote.trim()) {
      toast.error('Enter both the observed value and explanatory note.');
      return;
    }
    const item: ObservationItem = {
      id: `OBS-${Math.floor(310 + Math.random() * 689)}`,
      drrId: drr.drrId,
      caseId: drr.caseId,
      category: obsCat,
      affectedField: obsField,
      existingValue: obsExisting || 'Per current ledger',
      observedValue: obsObserved.trim(),
      severity: obsSeverity,
      evidenceRef: obsEvidence.trim() || 'Pending upload',
      note: obsNote.trim(),
      submittedBy: 'S. Wanjiku',
      submittedAt: new Date().toISOString().replace('T', ' ').slice(0, 16) + ' UTC',
      status: 'Submitted — Pending BoldFi Review',
    };
    setObservations(prev => [item, ...prev]);
    setAuditLog(prev => [
      makeAuditEvent({
        role: activeRole,
        module: 'DRR Workspace',
        action: 'Discrepancy Flagged',
        reference: drr.drrId,
        previousValue: item.existingValue,
        newValue: item.observedValue,
        detail: `${item.category} (${item.severity}) submitted for BoldFi review.`,
      }),
      ...prev,
    ]);
    setObsOpen(false);
    setObsObserved('');
    setObsNote('');
    setObsEvidence('');
    toast.success(`Observation ${item.id} submitted. Authoritative DRR remains unchanged.`);
  };

  return (
    <div className={OVERVIEW_UI.shell}>
      <ModuleHero
        title="Receivable & Digital Receivable Record Workspace"
        description="Read-only authoritative receivable ledger, trade lifecycle verification, payment provenance, ownership chain, collateral references, and discrepancy flagging."
        actions={
          <>
            <Select value={selectedId} onValueChange={handleSelectDrr}>
              <SelectTrigger className="h-8 w-64 bg-background/80 text-xs font-medium">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {allDrrs.map(r => (
                  <SelectItem key={r.drrId} value={r.drrId} className="text-xs">
                    {r.drrId} · {r.debtor.name} ({r.version})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Button
              size="sm"
              variant="outline"
              disabled={readOnly}
              className="h-8 gap-1.5 bg-background/80 text-xs"
              onClick={() => {
                setObsExisting(formatUsd(drr.financials.principal));
                setObsOpen(true);
              }}
            >
              <Plus className="size-3.5" /> Flag Discrepancy
            </Button>
          </>
        }
        notice={
          <div className="flex items-start gap-2.5 text-xs text-muted-foreground">
            <Lock className="mt-0.5 size-4 shrink-0 text-primary" />
            <p className="leading-relaxed">
              <span className="font-semibold text-foreground">Read-Only Authoritative Record ({drr.drrId} · {drr.version}):</span>{' '}
              Recovery partners cannot edit ownership, enforceability, or ledger balances directly. Submit observations or discrepancies for BoldFi verification.
            </p>
          </div>
        }
      />

      <ModuleScopeStrip>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-6">
          <div className="glass-card rounded-2xl border p-3.5">
            <p className="text-[10.5px] font-semibold tracking-[0.06em] text-muted-foreground uppercase">Linked DRRs</p>
            <p className="mt-1 text-xl font-semibold tabular-nums">{allDrrs.length}</p>
          </div>
          <div className="glass-card rounded-2xl border p-3.5">
            <p className="text-[10.5px] font-semibold tracking-[0.06em] text-muted-foreground uppercase">Selected Status</p>
            <Badge className={cn('mt-1.5 border-0 text-[10.5px]', DRR_STATUS_TONE[drr.status])}>{drr.status}</Badge>
          </div>
          <div className="glass-card rounded-2xl border p-3.5">
            <p className="text-[10.5px] font-semibold tracking-[0.06em] text-muted-foreground uppercase">Original Principal</p>
            <p className="mt-1 text-lg font-semibold tabular-nums">{formatUsd(drr.financials.principal)}</p>
          </div>
          <div className="glass-card rounded-2xl border p-3.5">
            <p className="text-[10.5px] font-semibold tracking-[0.06em] text-muted-foreground uppercase">Verified Payments</p>
            <p className="mt-1 text-lg font-semibold tabular-nums text-success">{formatUsd(drr.financials.verifiedPayments)}</p>
          </div>
          <div className="glass-card rounded-2xl border p-3.5">
            <p className="text-[10.5px] font-semibold tracking-[0.06em] text-muted-foreground uppercase">Net Claim Balance</p>
            <p className="mt-1 text-lg font-semibold tabular-nums text-primary">{formatUsd(netOutstanding)}</p>
          </div>
          <div className="glass-card rounded-2xl border p-3.5">
            <p className="text-[10.5px] font-semibold tracking-[0.06em] text-muted-foreground uppercase">Disputed / Unverified</p>
            <p className="mt-1 text-lg font-semibold tabular-nums text-warning">
              {formatUsd(drr.financials.disputedAmount + drr.financials.unverifiedPayments)}
            </p>
          </div>
        </div>
      </ModuleScopeStrip>

      <div className={OVERVIEW_UI.tabsShell}>
        <ModuleTabBar
          tabs={DRR_TABS}
          activeId={activeTab}
          onChange={setActiveTab}
          layoutId="rdr-tab-pill"
        />
        <div className={OVERVIEW_UI.tabBody}>

      {/* ============ SUMMARY & PARTIES TAB ============ */}
      {activeTab === 'summary' && (
        <div className="flex flex-col gap-5">
          {/* Selected DRR Receivable Profile + Originator + Debtor */}
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
            <Card className="gap-3 rounded-2xl border border-border/70 p-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold">Receivable Profile</h3>
                <Badge variant="outline" className={PROV_TONE.Authoritative}>Authoritative</Badge>
              </div>
              <div className="space-y-1.5 text-xs">
                {[
                  ['DRR ID', drr.drrId],
                  ['Linked Case', drr.caseId],
                  ['Mandate ID', drr.mandateId],
                  ['Invoice Reference', drr.receivable.invoiceRef],
                  ['Invoice Type', drr.receivable.invoiceType],
                  ['Issue / Due Date', `${drr.receivable.issueDate} → ${drr.receivable.dueDate}`],
                  ['Payment Terms', drr.receivable.paymentTerms],
                  ['PO Reference', drr.receivable.poRef],
                  ['Trade Reference', drr.receivable.tradeRef],
                  ['Originator Ref', drr.receivable.originatorRef],
                  ['Debtor AP Ref', drr.receivable.debtorRef],
                ].map(([k, v]) => (
                  <div key={k} className="flex items-center justify-between gap-2 border-b border-border/40 pb-1 last:border-0">
                    <span className="text-muted-foreground">{k}</span>
                    <span className="text-right font-medium">{v}</span>
                  </div>
                ))}
              </div>
            </Card>

            <Card className="gap-3 rounded-2xl border border-border/70 p-4">
              <div className="flex items-center gap-2">
                <Building2 className="size-4 text-primary" />
                <h3 className="text-sm font-semibold">Originator Profile</h3>
              </div>
              <div className="space-y-1.5 text-xs">
                {[
                  ['Entity Name', drr.originator.name],
                  ['Originator ID', drr.originator.id],
                  ['Registration No.', drr.originator.registrationNo],
                  ['Jurisdiction', drr.originator.jurisdiction],
                  ['Industry', drr.originator.industry],
                  ['Operations Contact', drr.originator.contactRef],
                ].map(([k, v]) => (
                  <div key={k} className="flex items-center justify-between gap-2 border-b border-border/40 pb-1 last:border-0">
                    <span className="text-muted-foreground">{k}</span>
                    <span className="text-right font-medium">{v}</span>
                  </div>
                ))}
              </div>
            </Card>

            <Card className="gap-3 rounded-2xl border border-border/70 p-4">
              <div className="flex items-center gap-2">
                <Building2 className="size-4 text-warning" />
                <h3 className="text-sm font-semibold">Debtor Profile</h3>
              </div>
              <div className="space-y-1.5 text-xs">
                {[
                  ['Entity Name', drr.debtor.name],
                  ['Debtor ID', drr.debtor.id],
                  ['Registration No.', drr.debtor.registrationNo],
                  ['Jurisdiction', drr.debtor.jurisdiction],
                  ['Industry', drr.debtor.industry],
                  ['Authorised Contact', drr.debtor.contactRef],
                ].map(([k, v]) => (
                  <div key={k} className="flex items-center justify-between gap-2 border-b border-border/40 pb-1 last:border-0">
                    <span className="text-muted-foreground">{k}</span>
                    <span className="text-right font-medium">{v}</span>
                  </div>
                ))}
              </div>
            </Card>
          </div>

          {/* Searchable DRR Register */}
          <Card className="gap-0 overflow-hidden rounded-2xl border border-border/70 py-0">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border/60 px-5 py-3.5">
              <div>
                <h3 className="text-sm font-semibold">Assigned DRR Register</h3>
                <p className="text-xs text-muted-foreground">Select any row to inspect the complete authoritative record</p>
              </div>
              <div className="relative w-64">
                <Search className="absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-muted-foreground" />
                <Input
                  value={registerSearch}
                  onChange={e => setRegisterSearch(e.target.value)}
                  placeholder="Filter DRR, invoice, debtor…"
                  className="h-8 pl-8 text-xs"
                />
              </div>
            </div>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>DRR / Version</TableHead>
                    <TableHead>Case / Mandate</TableHead>
                    <TableHead>Debtor</TableHead>
                    <TableHead>Invoice</TableHead>
                    <TableHead className="text-right">Principal</TableHead>
                    <TableHead className="text-right">Verified Paid</TableHead>
                    <TableHead>Enforceability</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredRegister.map(r => (
                    <TableRow
                      key={r.drrId}
                      onClick={() => handleSelectDrr(r.drrId)}
                      className={cn('cursor-pointer', r.drrId === drr.drrId && 'bg-primary/[0.04]')}
                    >
                      <TableCell>
                        <span className="font-mono text-xs font-semibold text-primary">{r.drrId}</span>
                        <span className="ml-1.5 text-[10.5px] text-muted-foreground">{r.version}</span>
                      </TableCell>
                      <TableCell className="font-mono text-[11px]">{r.caseId} · {r.mandateId}</TableCell>
                      <TableCell className="text-xs">{r.debtor.name}</TableCell>
                      <TableCell className="font-mono text-xs">{r.receivable.invoiceRef}</TableCell>
                      <TableCell className="text-right text-xs tabular-nums">{formatUsd(r.financials.principal)}</TableCell>
                      <TableCell className="text-right text-xs tabular-nums text-success">{formatUsd(r.financials.verifiedPayments)}</TableCell>
                      <TableCell className="text-xs">{r.enforceabilityStatus}</TableCell>
                      <TableCell><Badge className={cn('border-0 text-[10.5px]', DRR_STATUS_TONE[r.status])}>{r.status}</Badge></TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </Card>
        </div>
      )}

      {/* ============ TRADE LIFECYCLE TAB ============ */}
      {activeTab === 'trade' && (
        <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">
          <Card className="gap-0 overflow-hidden rounded-2xl border border-border/70 py-0 xl:col-span-2">
            <div className="border-b border-border/60 px-5 py-3.5">
              <h3 className="text-sm font-semibold">12-Stage Trade Transaction Record — {drr.drrId}</h3>
              <p className="text-xs text-muted-foreground">Authoritative underlying commercial trail from contract to dispute check</p>
            </div>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Stage</TableHead>
                    <TableHead>Reference</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Notes</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {drr.tradeStages.map(st => (
                    <TableRow key={st.stage}>
                      <TableCell className="text-xs font-medium">{st.stage}</TableCell>
                      <TableCell className="font-mono text-[11px] text-primary">{st.reference}</TableCell>
                      <TableCell className="whitespace-nowrap text-xs tabular-nums text-muted-foreground">{st.date}</TableCell>
                      <TableCell><Badge className={cn('border-0 text-[10.5px]', STAGE_STATUS_TONE[st.status])}>{st.status}</Badge></TableCell>
                      <TableCell className="text-xs text-muted-foreground">{st.note}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </Card>

          <div className="flex flex-col gap-4">
            <Card className="gap-3 rounded-2xl border border-border/70 p-4">
              <h3 className="text-sm font-semibold">Linked Commercial Evidence</h3>
              <div className="space-y-2">
                {drr.commercialDocs.map(doc => (
                  <div key={doc.ref} className="rounded-xl border border-border/60 p-2.5 text-xs">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[11px] font-semibold text-primary">{doc.ref}</span>
                      <Badge variant="outline" className="text-[10px]">{doc.status}</Badge>
                    </div>
                    <p className="mt-1 font-medium">{doc.name}</p>
                    <p className="text-[10.5px] text-muted-foreground">{doc.category} · {doc.updated}</p>
                  </div>
                ))}
              </div>
            </Card>

            <Card className="gap-3 rounded-2xl border border-border/70 p-4">
              <h3 className="text-sm font-semibold">Prior Recovery History</h3>
              <div className="space-y-2">
                {drr.priorRecovery.map((p, i) => (
                  <div key={i} className="rounded-xl border border-border/60 p-2.5 text-xs">
                    <p className="font-medium">{p.action}</p>
                    <p className="mt-0.5 text-muted-foreground">{p.outcome}</p>
                    <p className="mt-1 text-[10.5px] text-muted-foreground">{p.party} · {p.date}</p>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        </div>
      )}

      {/* ============ PAYMENTS & BALANCE TAB ============ */}
      {activeTab === 'payments' && (
        <div className="flex flex-col gap-5">
          <Card className="gap-3 rounded-2xl border border-border/70 p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-sm font-semibold">Authoritative Financial Summary — {drr.drrId}</h3>
                <p className="text-xs text-muted-foreground">Last ledger refresh: {drr.financials.lastRefreshed}</p>
              </div>
              <Badge variant="outline" className={PROV_TONE.Authoritative}>Unverified slips excluded from balance</Badge>
            </div>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
              {[
                { label: 'Original Principal', value: drr.financials.principal, prov: 'Authoritative' as ProvenanceTag },
                { label: 'Verified Payments (−)', value: drr.financials.verifiedPayments, prov: 'Verified' as ProvenanceTag },
                { label: 'Contractual Interest (+)', value: drr.financials.contractualInterest, prov: 'Authoritative' as ProvenanceTag },
                { label: 'Other Charges (+)', value: drr.financials.otherCharges, prov: 'Authoritative' as ProvenanceTag },
                { label: 'Credits (−)', value: drr.financials.credits, prov: 'Authoritative' as ProvenanceTag },
                { label: 'Approved Adjustments', value: drr.financials.approvedAdjustments, prov: 'Verified' as ProvenanceTag },
                { label: 'Disputed Amount', value: drr.financials.disputedAmount, prov: 'Third-Party' as ProvenanceTag },
                { label: 'Referred Amount', value: drr.financials.referredAmount, prov: 'Authoritative' as ProvenanceTag },
                { label: 'Unverified Declared', value: drr.financials.unverifiedPayments, prov: 'Reported — Unverified' as ProvenanceTag },
                { label: 'Authoritative Net Claim', value: netOutstanding, prov: 'Authoritative' as ProvenanceTag },
              ].map(row => (
                <div key={row.label} className="rounded-xl border border-border/60 bg-background/60 p-3">
                  <p className="text-[10.5px] text-muted-foreground">{row.label}</p>
                  <p className="mt-1 text-base font-bold tabular-nums">{formatUsd(row.value)}</p>
                  <Badge variant="outline" className={cn('mt-1.5 text-[9.5px]', PROV_TONE[row.prov])}>{row.prov}</Badge>
                </div>
              ))}
            </div>
          </Card>

          <Card className="gap-0 overflow-hidden rounded-2xl border border-border/70 py-0">
            <div className="border-b border-border/60 px-5 py-3.5">
              <h3 className="text-sm font-semibold">Payment & Allocation History</h3>
              <p className="text-xs text-muted-foreground">Bank references, allocation status, reversal status, and provenance</p>
            </div>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Payment / Date</TableHead>
                    <TableHead className="text-right">Amount</TableHead>
                    <TableHead>Method</TableHead>
                    <TableHead>Bank / Payer Ref</TableHead>
                    <TableHead>Allocation</TableHead>
                    <TableHead>Reversal</TableHead>
                    <TableHead>Provenance</TableHead>
                    <TableHead>Evidence</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {drr.payments.map(p => (
                    <TableRow key={p.id}>
                      <TableCell>
                        <p className="font-mono text-xs font-semibold text-primary">{p.id}</p>
                        <p className="text-[10.5px] text-muted-foreground">{p.date}</p>
                      </TableCell>
                      <TableCell className="text-right text-xs font-semibold tabular-nums">{formatUsd(p.amount)}</TableCell>
                      <TableCell className="text-xs">{p.method}</TableCell>
                      <TableCell>
                        <p className="font-mono text-[11px]">{p.bankRef}</p>
                        <p className="text-[10.5px] text-muted-foreground">{p.payerRef}</p>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline" className="text-[10.5px]">{p.allocationStatus}</Badge>
                      </TableCell>
                      <TableCell className="text-xs text-muted-foreground">{p.reversalStatus}</TableCell>
                      <TableCell>
                        <Badge variant="outline" className={cn('text-[10px]', PROV_TONE[p.provenance])}>
                          {p.provenance}
                        </Badge>
                      </TableCell>
                      <TableCell className="font-mono text-xs text-primary">{p.evidenceRef}</TableCell>
                    </TableRow>
                  ))}
                  {drr.payments.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={8} className="py-8 text-center text-xs text-muted-foreground">
                        No verified payments or pending declarations recorded against {drr.drrId}.
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
          </Card>
        </div>
      )}

      {/* ============ OWNERSHIP & SECURITY TAB ============ */}
      {activeTab === 'ownership' && (
        <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
          <Card className="gap-3 rounded-2xl border border-border/70 p-5">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-semibold">Ownership & Enforceability Reference</h3>
                <p className="text-xs text-muted-foreground">Current holder: {drr.ownershipHolder}</p>
              </div>
              <Badge className="border-0 bg-primary/10 text-primary">{drr.enforceabilityStatus}</Badge>
            </div>
            <div className="space-y-2.5">
              {drr.ownershipHistory.map((h, i) => (
                <div key={i} className="flex items-start justify-between rounded-xl border border-border/60 p-3 text-xs">
                  <div>
                    <p className="font-semibold">{h.event}</p>
                    <p className="mt-0.5 text-muted-foreground">{h.party} · Ref {h.ref}</p>
                  </div>
                  <div className="text-right">
                    <Badge variant="outline" className="text-[10px]">{h.status}</Badge>
                    <p className="mt-1 text-[10.5px] text-muted-foreground">{h.date}</p>
                  </div>
                </div>
              ))}
            </div>
          </Card>

          <div className="flex flex-col gap-5">
            <Card className="gap-3 rounded-2xl border border-border/70 p-5">
              <h3 className="text-sm font-semibold">Collateral & Security References</h3>
              {drr.collateral.length > 0 ? (
                <div className="space-y-2.5">
                  {drr.collateral.map(c => (
                    <div key={c.id} className="rounded-xl border border-border/60 p-3 text-xs">
                      <div className="flex items-center justify-between">
                        <span className="font-semibold">{c.type}</span>
                        <span className="font-bold tabular-nums">{formatUsd(c.estimatedValue)}</span>
                      </div>
                      <p className="mt-1 text-muted-foreground">{c.description}</p>
                      <p className="mt-1 text-[10.5px] text-muted-foreground">
                        {c.perfectionStatus} · {c.jurisdiction} · Source: {c.source}
                      </p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-muted-foreground">No registered collateral or guarantees recorded for {drr.drrId}.</p>
              )}
            </Card>

            <Card className="gap-3 rounded-2xl border border-border/70 p-5">
              <h3 className="text-sm font-semibold">Disputes & Exceptions</h3>
              {drr.disputes.length > 0 ? (
                <div className="space-y-2.5">
                  {drr.disputes.map(d => (
                    <div key={d.id} className="rounded-xl border border-destructive/25 bg-destructive/[0.04] p-3 text-xs">
                      <div className="flex items-center justify-between">
                        <span className="font-mono font-semibold text-destructive">{d.id} · {d.category}</span>
                        <span className="font-bold tabular-nums">{formatUsd(d.amount)}</span>
                      </div>
                      <p className="mt-1 text-muted-foreground">{d.summary}</p>
                      <p className="mt-1 text-[10.5px] text-muted-foreground">Raised {d.raisedDate} · {d.status}</p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="flex items-center gap-1.5 text-xs text-success">
                  <ShieldCheck className="size-4" /> No open disputes recorded on {drr.drrId}.
                </p>
              )}
            </Card>
          </div>
        </div>
      )}

      {/* ============ OBSERVATIONS & AUDIT TAB ============ */}
      {activeTab === 'discrepancies' && (
        <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
          <Card className="gap-0 overflow-hidden rounded-2xl border border-border/70 py-0">
            <div className="flex items-center justify-between border-b border-border/60 px-5 py-3.5">
              <div>
                <h3 className="text-sm font-semibold">Discrepancy Observations ({drrObs.length})</h3>
                <p className="text-xs text-muted-foreground">Partner submissions awaiting BoldFi verification</p>
              </div>
              <Button size="xs" disabled={readOnly} onClick={() => setObsOpen(true)} className="gap-1">
                <Plus className="size-3" /> Submit Observation
              </Button>
            </div>
            <div className="divide-y divide-border/60">
              {drrObs.map(o => (
                <div key={o.id} className="space-y-1.5 px-5 py-3.5 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold">{o.id} · {o.category}</span>
                    <Badge variant="outline" className="text-[10px]">{o.status}</Badge>
                  </div>
                  <p className="text-muted-foreground">
                    <span className="font-medium text-foreground">{o.affectedField}:</span> {o.existingValue} → {o.observedValue}
                  </p>
                  <p className="text-muted-foreground">{o.note}</p>
                  <p className="text-[10.5px] text-muted-foreground">
                    Evidence: {o.evidenceRef} · {o.submittedBy} ({o.submittedAt})
                  </p>
                </div>
              ))}
              {drrObs.length === 0 && (
                <p className="px-5 py-8 text-center text-xs text-muted-foreground">
                  No discrepancy observations submitted for {drr.drrId}.
                </p>
              )}
            </div>
          </Card>

          <div className="flex flex-col gap-5">
            <Card className="gap-3 rounded-2xl border border-border/70 p-5">
              <h3 className="text-sm font-semibold">DRR Version History — {drr.drrId}</h3>
              <div className="space-y-2">
                {drr.versions.map(v => (
                  <div key={v.version} className="rounded-xl border border-border/60 p-3 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="font-mono font-semibold text-primary">{v.version}</span>
                      <span className="font-mono text-[10.5px] text-muted-foreground">Integrity {v.hash}</span>
                    </div>
                    <p className="mt-1">{v.summary}</p>
                    <p className="mt-0.5 text-[10.5px] text-muted-foreground">{v.actor} · {v.date}</p>
                  </div>
                ))}
              </div>
            </Card>

            <Card className="gap-3 rounded-2xl border border-border/70 p-5">
              <h3 className="text-sm font-semibold">DRR Access & Activity Log</h3>
              <div className="max-h-60 space-y-2 overflow-y-auto pr-1">
                {auditLog.map(a => (
                  <div key={a.id} className="rounded-xl border border-border/60 p-2.5 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="font-medium">{a.action} · {a.reference}</span>
                      <span className="font-mono text-[10px] text-muted-foreground">{a.timestamp}</span>
                    </div>
                    <p className="mt-0.5 text-[11px] text-muted-foreground">{a.actor}: {a.detail}</p>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        </div>
      )}

      {/* ============ SUBMIT OBSERVATION DIALOG ============ */}
      <Dialog open={obsOpen} onOpenChange={setObsOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <AlertTriangle className="size-4 text-warning" /> Submit DRR Observation — {drr.drrId}
            </DialogTitle>
            <DialogDescription>
              Flagging a discrepancy creates a reviewable record for BoldFi without changing the authoritative DRR.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmitObservation} className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label className="text-xs">Discrepancy Category</Label>
                <Select value={obsCat} onValueChange={setObsCat}>
                  <SelectTrigger className="h-9 text-xs"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {DISCREPANCY_CATEGORIES.map(c => (
                      <SelectItem key={c} value={c} className="text-xs">{c}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1">
                <Label className="text-xs">Severity</Label>
                <Select value={obsSeverity} onValueChange={v => setObsSeverity(v as ObservationItem['severity'])}>
                  <SelectTrigger className="h-9 text-xs"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="High" className="text-xs">High</SelectItem>
                    <SelectItem value="Medium" className="text-xs">Medium</SelectItem>
                    <SelectItem value="Low" className="text-xs">Low</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-1">
              <Label className="text-xs">Affected Field</Label>
              <Input value={obsField} onChange={e => setObsField(e.target.value)} className="h-9 text-xs" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label className="text-xs">Existing DRR Value</Label>
                <Input value={obsExisting} onChange={e => setObsExisting(e.target.value)} className="h-9 text-xs" />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">Observed Value</Label>
                <Input value={obsObserved} onChange={e => setObsObserved(e.target.value)} placeholder="e.g. $405,000" className="h-9 text-xs" />
              </div>
            </div>
            <div className="space-y-1">
              <Label className="text-xs">Supporting Evidence Reference</Label>
              <Input value={obsEvidence} onChange={e => setObsEvidence(e.target.value)} placeholder="e.g. DOC-0118" className="h-9 font-mono text-xs" />
            </div>
            <div className="space-y-1">
              <Label className="text-xs">Explanation & Impact</Label>
              <Textarea value={obsNote} onChange={e => setObsNote(e.target.value)} rows={3} className="text-xs" />
            </div>
            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" size="sm" onClick={() => setObsOpen(false)}>Cancel</Button>
              <Button type="submit" size="sm">Submit for BoldFi Review</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
        </div>
      </div>
    </div>
  );
}
