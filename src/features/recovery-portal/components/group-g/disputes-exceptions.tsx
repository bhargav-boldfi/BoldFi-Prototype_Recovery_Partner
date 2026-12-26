import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowUpRight,
  BarChart3,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Eye,
  FilePlus2,
  MessageSquare,
  Scale,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Badge } from '@/components/ui/badge';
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
import { GovernanceBanner, canSubmitDispute } from './group-g-data';

type TabId = 'overview' | 'register' | 'debtor' | 'drr-pay' | 'complaints' | 'escalations';

const TABS = [
  { id: 'overview', label: 'Overview', icon: BarChart3 },
  { id: 'register', label: 'Dispute Register', icon: ClipboardCheck },
  { id: 'debtor', label: 'Debtor & Actions', icon: MessageSquare },
  { id: 'drr-pay', label: 'Payment, DRR & Liq.', icon: Scale },
  { id: 'complaints', label: 'Complaints & Exc.', icon: AlertTriangle },
  { id: 'escalations', label: 'L1–L5 & Appeals', icon: ArrowUpRight },
] as const;

const DISPUTE_STEPS = ['Registered', 'Under Initial Review', 'Investigation', 'Awaiting BoldFi Decision', 'Resolution Proposed', 'Resolved', 'Closed'];
const COMPLAINT_STEPS = ['Received', 'Acknowledged', 'Investigation', 'Resolution Communicated', 'Closed'];

const DRR_FIELDS = [
  'Debtor Legal Name', 'Invoice Amount', 'Invoice Number', 'Due Date',
  'Currency', 'Purchase Order Ref', 'Delivery Evidence', 'Ownership Status',
];

const INVESTIGATION_CHECKLIST = [
  'Validate dispute or incident source', 'Identify affected case & parties', 'Preserve original evidence',
  'Establish chronological event record', 'Identify relevant control / mandate term', 'Obtain party responses',
  'Assess supporting evidence', 'Record findings & rationale', 'Recommend corrective action', 'Submit for authorised decision',
];

const ESCALATION_LEVELS = [
  { level: 'L1', recipient: 'Partner Case Supervisor', scope: 'Routine operational issue' },
  { level: 'L2', recipient: 'Partner Compliance / Ops Manager', scope: 'Repeated issue or missed SLA' },
  { level: 'L3', recipient: 'BoldFi Recovery Operations', scope: 'Material case or execution issue' },
  { level: 'L4', recipient: 'BoldFi Legal, Risk or Compliance', scope: 'Legal, regulatory or conduct matter' },
  { level: 'L5', recipient: 'Senior Authority / Committee', scope: 'Critical financial or reputational exposure' },
];

interface DisputeItem {
  id: string;
  category: 'Debtor Dispute' | 'Counterparty Dispute' | 'Recovery Action' | 'Payment Dispute' | 'DRR Discrepancy' | 'Liquidation Dispute';
  caseId: string;
  drrId: string;
  party: string;
  source: string;
  amountUsd: number;
  severity: 'Critical' | 'High' | 'Medium' | 'Low';
  escalationLevel: 'L1' | 'L2' | 'L3' | 'L4' | 'L5';
  status: string;
  summary: string;
  existingValue?: string;
  proposedValue?: string;
  field?: string;
  date: string;
  notes?: string;
}

const INITIAL_DISPUTES: DisputeItem[] = [
  { id: 'DSP-501', category: 'Debtor Dispute', caseId: 'RC-2026-0141', drrId: 'DRR-88512', party: 'Copperbelt Processing Corp', source: 'Debtor', amountUsd: 42000, severity: 'High', escalationLevel: 'L3', status: 'Investigation', summary: 'Debtor alleges partial delivery quality defect pending technical inspection.', date: '2026-12-19' },
  { id: 'DSP-502', category: 'DRR Discrepancy', caseId: 'RC-2026-0141', drrId: 'DRR-88512', party: 'Copperbelt Processing Corp', source: 'Partner', amountUsd: 42000, severity: 'Medium', escalationLevel: 'L3', status: 'Awaiting BoldFi Decision', summary: 'Requested correction of invoice quantity field after delivery note cross-check.', field: 'Invoice Amount', existingValue: '$158,000', proposedValue: '$116,000', date: '2026-12-20' },
  { id: 'DSP-503', category: 'Payment Dispute', caseId: 'RC-2026-0148', drrId: 'DRR-88601', party: 'Mombasa Grain Exports', source: 'Partner', amountUsd: 2400, severity: 'Medium', escalationLevel: 'L2', status: 'Under Initial Review', summary: 'Correspondent bank FX deduction variance between declared and verified credit.', date: '2026-12-23' },
  { id: 'DSP-504', category: 'Liquidation Dispute', caseId: 'RC-2026-0134', drrId: 'DRR-88409', party: 'Accra Port Logistics Ltd', source: 'Partner', amountUsd: 12000, severity: 'Low', escalationLevel: 'L2', status: 'Resolved', summary: 'Clarification on cut-off timestamp for amended data-room opinion.', date: '2026-12-12' },
];

const INITIAL_COMPLAINTS = [
  { id: 'CMP-11', source: 'Debtor', category: 'Communication frequency', severity: 'Low', caseId: 'RC-2026-0124', status: 'Acknowledged', ackDate: '2026-12-22', note: 'Requested consolidation of email reminders to AP controller only.' },
];

const INITIAL_EXCEPTIONS = [
  { id: 'EXC-O1', category: 'Technology', affected: 'Bank Feed API', severity: 'Medium', owner: 'Ops Tech', status: 'In Progress', note: 'Delayed MT940 confirmation webhook for East Africa corridor.' },
  { id: 'EXC-O2', category: 'Evidence', affected: 'DRR-88210', severity: 'High', owner: 'L. Njoroge', status: 'Triaged', note: 'Transfer consent addendum awaiting wet-ink notarised scan.' },
];

export function DisputesExceptionsModule({ activeRole, navigate }: { activeRole?: RoleId; navigate: (path: string) => void }) {
  const [tab, setTab] = useState<TabId>('overview');
  const [disputes, setDisputes] = useState<DisputeItem[]>(INITIAL_DISPUTES);
  const [complaints, setComplaints] = useState(INITIAL_COMPLAINTS);
  const [exceptions, setExceptions] = useState(INITIAL_EXCEPTIONS);
  const [escalationLog, setEscalationLog] = useState<Array<{ id: string; level: string; note: string; time: string }>>([]);
  const [appeals, setAppeals] = useState<Array<{ id: string; ref: string; grounds: string; status: string }>>([]);

  // Filters
  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState('all');
  const [sevFilter, setSevFilter] = useState('all');
  const [detailDispute, setDetailDispute] = useState<DisputeItem | null>(null);
  const [noteInput, setNoteInput] = useState('');

  // Modals
  const [newOpen, setNewOpen] = useState(false);
  const [dCat, setDCat] = useState<DisputeItem['category']>('Debtor Dispute');
  const [dCase, setDCase] = useState('RC-2026-0124');
  const [dSource, setDSource] = useState('Debtor');
  const [dAmt, setDAmt] = useState('0');
  const [dSev, setDSev] = useState<DisputeItem['severity']>('Medium');
  const [dSummary, setDSummary] = useState('');

  const [drrOpen, setDrrOpen] = useState(false);
  const [drrField, setDrrField] = useState('Invoice Amount');
  const [drrExisting] = useState('$420,000');
  const [drrProposed, setDrrProposed] = useState('');
  const [drrReason, setDrrReason] = useState('');

  const [cmpOpen, setCmpOpen] = useState(false); const [cmpNote, setCmpNote] = useState('');
  const [excOpen, setExcOpen] = useState(false); const [excCat, setExcCat] = useState('Technology'); const [excAffected, setExcAffected] = useState(''); const [excNote, setExcNote] = useState('');
  const [appealOpen, setAppealOpen] = useState(false); const [appealRef, setAppealRef] = useState('DSP-504'); const [appealGrounds, setAppealGrounds] = useState('');

  const canSubmit = canSubmitDispute(activeRole);
  const filtered = useMemo(() => disputes.filter(d => {
    if (catFilter !== 'all' && d.category !== catFilter) return false;
    if (sevFilter !== 'all' && d.severity !== sevFilter) return false;
    if (search && !d.id.toLowerCase().includes(search.toLowerCase()) && !d.party.toLowerCase().includes(search.toLowerCase()) && !d.caseId.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  }), [disputes, catFilter, sevFilter, search]);

  const catChart = useMemo(() => {
    const map = new Map<string, number>();
    disputes.forEach(d => map.set(d.category.replace(' Dispute', ''), (map.get(d.category.replace(' Dispute', '')) ?? 0) + 1));
    return Array.from(map.entries()).map(([category, count]) => ({ category, count }));
  }, [disputes]);

  const activeDetail = detailDispute ? disputes.find(d => d.id === detailDispute.id) ?? detailDispute : null;

  return (
    <div className={OVERVIEW_UI.shell}>
      <ModuleHero
        title="Disputes, Complaints & Exceptions"
        description="Unified intake, investigation checklist, L1–L5 escalation, independent appeals, DRR discrepancy requests, confidential complaints, and operational exception tracking."
        actions={
          <>
            <Button size="sm" variant="outline" className="h-8 gap-1.5 bg-background/70 text-xs" onClick={() => setDrrOpen(true)}>DRR Discrepancy</Button>
            <Button size="sm" className="h-8 gap-1.5 text-xs shadow-sm" disabled={!canSubmit} onClick={() => setNewOpen(true)}><FilePlus2 className="size-3.5" /> Register Dispute</Button>
          </>
        }
        notice={<div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground"><ShieldAlert className="size-4 shrink-0 text-warning" /><span><strong className="text-foreground">Non-Mutating Guarantee:</strong> Disputes, complaints, and discrepancy requests never automatically rewrite DRR records, invalidate receivables, reverse auction awards, or modify financial ledgers.</span></div>}
      />

      <GovernanceBanner navigate={navigate} />

      <div className={OVERVIEW_UI.tabsShell}>
        <ModuleTabBar tabs={TABS} activeId={tab} onChange={setTab} layoutId="group-g-m29-tabs" />

        <div className={OVERVIEW_UI.tabBody}>
          {tab === 'overview' && (
            <>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                <KpiTile icon={ShieldAlert} label="Open Disputes" value={disputes.filter(d => d.status !== 'Resolved' && d.status !== 'Closed').length} note={`${disputes.length} total`} tone="warning" onClick={() => setTab('register')} />
                <KpiTile icon={Scale} label="DRR Discrepancies" value={disputes.filter(d => d.category === 'DRR Discrepancy').length} note="Read-only source" tone="info" onClick={() => setTab('drr-pay')} />
                <KpiTile icon={MessageSquare} label="Open Complaints" value={complaints.length} note="Non-retaliation policy" tone="warning" onClick={() => setTab('complaints')} />
                <KpiTile icon={AlertTriangle} label="Operational Exc." value={exceptions.filter(e => e.status !== 'Resolved').length} note={`${exceptions.length} logged`} tone="danger" onClick={() => setTab('complaints')} />
                <KpiTile icon={ArrowUpRight} label="Escalated (L3–L5)" value={disputes.filter(d => d.escalationLevel === 'L3' || d.escalationLevel === 'L4' || d.escalationLevel === 'L5').length} note="BoldFi visibility" tone="warning" onClick={() => setTab('escalations')} />
                <KpiTile icon={Clock} label="Avg Resolution" value="4.1d" note="Target ≤ 7d" tone="success" />
                <KpiTile icon={CheckCircle2} label="Resolved" value={disputes.filter(d => d.status === 'Resolved' || d.status === 'Closed').length} note="Appeal tracked" tone="success" />
                <KpiTile icon={ShieldCheck} label="Appeals Open" value={appeals.length} note="Independent reviewer" tone="info" onClick={() => setTab('escalations')} />
              </div>
              <PanelCard icon={BarChart3} title="Disputes by Category" description="Distribution across recovery, DRR, payment, and liquidation">
                <div className="h-56"><ResponsiveContainer width="100%" height="100%"><BarChart data={catChart} margin={{ top: 8, right: 12, left: -16, bottom: 4 }}><CartesianGrid strokeDasharray="3 3" strokeOpacity={0.25} /><XAxis dataKey="category" tick={{ fontSize: 11 }} /><YAxis allowDecimals={false} tick={{ fontSize: 11 }} /><Tooltip /><Bar dataKey="count" fill="#0052ff" radius={[8, 8, 0, 0]} /></BarChart></ResponsiveContainer></div>
              </PanelCard>
            </>
          )}

          {tab === 'register' && (
            <PanelCard
              icon={ClipboardCheck}
              title="Unified Dispute Register"
              description="Search & filter by category or severity — click View for lifecycle, notes & escalation"
              action={
                <div className="flex flex-wrap items-center gap-2">
                  <Input placeholder="Search ID, party, case..." value={search} onChange={e => setSearch(e.target.value)} className="h-8 w-44 text-xs" />
                  <Select value={catFilter} onValueChange={setCatFilter}>
                    <SelectTrigger className="h-8 w-40 text-xs"><SelectValue /></SelectTrigger>
                    <SelectContent><SelectItem value="all">All Categories</SelectItem><SelectItem value="Debtor Dispute">Debtor Dispute</SelectItem><SelectItem value="DRR Discrepancy">DRR Discrepancy</SelectItem><SelectItem value="Payment Dispute">Payment Dispute</SelectItem><SelectItem value="Liquidation Dispute">Liquidation Dispute</SelectItem></SelectContent>
                  </Select>
                  <Select value={sevFilter} onValueChange={setSevFilter}>
                    <SelectTrigger className="h-8 w-32 text-xs"><SelectValue /></SelectTrigger>
                    <SelectContent><SelectItem value="all">All Severities</SelectItem><SelectItem value="Critical">Critical</SelectItem><SelectItem value="High">High</SelectItem><SelectItem value="Medium">Medium</SelectItem><SelectItem value="Low">Low</SelectItem></SelectContent>
                  </Select>
                </div>
              }
            >
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader><TableRow><TableHead>Ref / Category</TableHead><TableHead>Case / DRR / Party</TableHead><TableHead>Amount</TableHead><TableHead>Esc.</TableHead><TableHead>Severity</TableHead><TableHead>Status</TableHead><TableHead className="text-right">Action</TableHead></TableRow></TableHeader>
                  <TableBody>
                    {filtered.map(d => (
                      <TableRow key={d.id}>
                        <TableCell className="text-xs"><div className="font-mono font-semibold text-primary">{d.id}</div><div className="text-[11px] text-muted-foreground">{d.category}</div></TableCell>
                        <TableCell className="text-xs"><div className="font-medium">{d.party}</div><div className="text-[11px] text-muted-foreground">{d.caseId} · {d.drrId} · {d.source}</div></TableCell>
                        <TableCell className="text-xs font-semibold tabular-nums">${d.amountUsd.toLocaleString()}</TableCell>
                        <TableCell className="font-mono text-xs">{d.escalationLevel}</TableCell>
                        <TableCell><StatusPill status={d.severity} /></TableCell><TableCell><StatusPill status={d.status} /></TableCell>
                        <TableCell className="text-right"><Button size="xs" variant="outline" onClick={() => { setDetailDispute(d); setNoteInput(''); }}><Eye className="mr-1 size-3" /> View</Button></TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </PanelCard>
          )}

          {tab === 'debtor' && (
            <PanelCard icon={MessageSquare} title="Debtor, Counterparty & Recovery Action Disputes" description="Disputes do not automatically extinguish payment obligations">
              <div className="space-y-2.5 text-xs">
                {disputes.filter(d => d.category === 'Debtor Dispute' || d.category === 'Counterparty Dispute' || d.category === 'Recovery Action').map(d => (
                  <Card key={d.id} className="glass-card rounded-xl border border-border/60 p-3.5">
                    <div className="flex flex-wrap items-center justify-between gap-2"><div><span className="font-mono font-semibold text-primary">{d.id}</span> · <strong>{d.party}</strong> ({d.caseId})</div><div className="flex gap-1.5"><StatusPill status={d.status} /><Button size="xs" variant="outline" onClick={() => { setDetailDispute(d); setNoteInput(''); }}>Investigate</Button></div></div>
                    <p className="mt-1 text-muted-foreground">{d.summary}</p>
                  </Card>
                ))}
              </div>
            </PanelCard>
          )}

          {tab === 'drr-pay' && (
            <div className="grid gap-4 lg:grid-cols-2">
              <PanelCard icon={Scale} title="DRR Data Discrepancy Requests" description="Existing values remain read-only until BoldFi creates a new DRR version" action={<Button size="xs" variant="outline" onClick={() => setDrrOpen(true)}>Request Correction</Button>}>
                <div className="space-y-2.5 text-xs">
                  {disputes.filter(d => d.category === 'DRR Discrepancy').map(d => (
                    <div key={d.id} className="rounded-xl border border-border/60 bg-background/55 p-3">
                      <div className="flex items-center justify-between"><span className="font-mono font-semibold text-primary">{d.id} · {d.drrId}</span><StatusPill status={d.status} /></div>
                      <p className="mt-1"><strong>{d.field ?? 'Field'}:</strong> {d.existingValue} → <strong>{d.proposedValue}</strong></p>
                      <p className="text-[11px] text-muted-foreground">{d.summary}</p>
                    </div>
                  ))}
                </div>
              </PanelCard>
              <PanelCard icon={ShieldCheck} title="Payment & Liquidation Disputes" description="Never alters confirmed ledgers or reverses auction awards automatically">
                <div className="space-y-2.5 text-xs">
                  {disputes.filter(d => d.category === 'Payment Dispute' || d.category === 'Liquidation Dispute').map(d => (
                    <div key={d.id} className="flex flex-wrap items-start justify-between gap-2 rounded-xl border border-border/60 bg-background/55 p-3">
                      <div><span className="font-mono font-semibold text-primary">{d.id} · {d.category}</span><p className="mt-1 text-muted-foreground">{d.summary}</p></div>
                      <Button size="xs" variant="ghost" className="text-primary" onClick={() => navigate(d.category === 'Payment Dispute' ? '/proceeds-accounting' : '/execution-transfer')}>Open Module</Button>
                    </div>
                  ))}
                </div>
              </PanelCard>
            </div>
          )}

          {tab === 'complaints' && (
            <div className="grid gap-4 lg:grid-cols-2">
              <PanelCard icon={MessageSquare} title="Complaints Register" description="Protected handling with non-retaliation policy" action={<Button size="xs" variant="outline" onClick={() => setCmpOpen(true)}>Log Complaint</Button>}>
                <div className="space-y-2.5 text-xs">
                  {complaints.map(c => (
                    <div key={c.id} className="rounded-xl border border-border/60 bg-background/55 p-3 space-y-1.5">
                      <div className="flex items-center justify-between"><span className="font-mono font-semibold text-primary">{c.id} · {c.source}</span><StatusPill status={c.status} /></div>
                      <p className="font-medium">{c.category} ({c.caseId})</p><p className="text-[11px] text-muted-foreground">{c.note}</p>
                      {c.status !== 'Closed' && (
                        <Button size="xs" variant="outline" onClick={() => setComplaints(prev => prev.map(x => { if (x.id !== c.id) return x; const idx = COMPLAINT_STEPS.indexOf(x.status); return { ...x, status: COMPLAINT_STEPS[Math.min(COMPLAINT_STEPS.length - 1, Math.max(0, idx + 1))] }; }))}>Advance Stage</Button>
                      )}
                    </div>
                  ))}
                </div>
              </PanelCard>
              <PanelCard icon={AlertTriangle} title="Operational Exceptions" description="Log and resolve execution, technology, and evidence exceptions" action={<Button size="xs" variant="outline" onClick={() => setExcOpen(true)}>Log Exception</Button>}>
                <div className="space-y-2.5 text-xs">
                  {exceptions.map(ex => (
                    <div key={ex.id} className="flex flex-wrap items-start justify-between gap-2 rounded-xl border border-border/60 bg-background/55 p-3">
                      <div><span className="font-mono font-semibold text-primary">{ex.id} · {ex.category}</span> <span className="text-[11px] text-muted-foreground">({ex.affected})</span><p className="mt-0.5 text-muted-foreground">{ex.note}</p></div>
                      <div className="flex items-center gap-1.5">
                        <StatusPill status={ex.status} />
                        {ex.status !== 'Resolved' && <Button size="xs" variant="outline" onClick={() => setExceptions(prev => prev.map(x => (x.id === ex.id ? { ...x, status: 'Resolved' } : x)))}>Resolve</Button>}
                      </div>
                    </div>
                  ))}
                </div>
              </PanelCard>
            </div>
          )}

          {tab === 'escalations' && (
            <div className="space-y-4">
              <div className="grid gap-4 lg:grid-cols-2">
                <PanelCard icon={ArrowUpRight} title="L1–L5 Escalation Matrix" description="Structured authority routing by risk and exposure">
                  <div className="space-y-2 text-xs">
                    {ESCALATION_LEVELS.map(lv => <div key={lv.level} className="flex items-center justify-between rounded-lg border border-border/60 bg-background/55 px-3 py-2"><div><Badge variant="outline" className="mr-2 font-mono text-[10.5px]">{lv.level}</Badge><strong>{lv.recipient}</strong></div><span className="text-[11px] text-muted-foreground">{lv.scope}</span></div>)}
                  </div>
                </PanelCard>
                <PanelCard icon={ClipboardCheck} title="10-Step Investigation Checklist" description="Common standard applied across disputes, complaints, and exceptions">
                  <div className="grid gap-1.5 sm:grid-cols-2 text-xs">
                    {INVESTIGATION_CHECKLIST.map(st => <div key={st} className="flex items-center gap-2 rounded-lg border border-border/50 bg-background/55 px-2.5 py-1.5"><CheckCircle2 className="size-3.5 shrink-0 text-primary" /><span>{st}</span></div>)}
                  </div>
                </PanelCard>
              </div>
              <div className="grid gap-4 lg:grid-cols-2">
                <PanelCard icon={ArrowUpRight} title="Recent Escalation Events" description="Recorded escalations triggered from Dispute Register">
                  {escalationLog.length === 0 ? <p className="text-xs text-muted-foreground">No new escalations triggered in this session.</p> : (
                    <div className="space-y-2 text-xs">{escalationLog.map((el, i) => <div key={i} className="rounded-lg border border-border/50 bg-background/55 px-3 py-2"><strong className="font-mono text-primary">{el.id} → {el.level}</strong> · {el.note} <span className="text-[10.5px] text-muted-foreground">({el.time})</span></div>)}</div>
                  )}
                </PanelCard>
                <PanelCard icon={Scale} title="Appeals & Reconsideration" description="Independent reviewer separation enforced" action={<Button size="xs" variant="outline" onClick={() => setAppealOpen(true)}>File Appeal</Button>}>
                  {appeals.length === 0 ? <p className="text-xs text-muted-foreground">No active appeals filed.</p> : (
                    <div className="space-y-2 text-xs">{appeals.map(a => <div key={a.id} className="rounded-lg border border-border/60 bg-background/55 p-3"><div className="flex justify-between"><span className="font-mono font-semibold text-primary">{a.id} · {a.ref}</span><StatusPill status={a.status} /></div><p className="mt-1 text-muted-foreground">{a.grounds}</p></div>)}</div>
                  )}
                </PanelCard>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Dispute Detail Sheet */}
      <Sheet open={Boolean(activeDetail)} onOpenChange={open => !open && setDetailDispute(null)}>
        <SheetContent className="sm:max-w-md overflow-y-auto">
          {activeDetail && (
            <>
              <SheetHeader><SheetTitle>{activeDetail.id} — {activeDetail.category}</SheetTitle><SheetDescription>{activeDetail.caseId} · {activeDetail.drrId}</SheetDescription></SheetHeader>
              <div className="mt-5 space-y-4 text-xs">
                <LifecycleStepper sequence={DISPUTE_STEPS} current={activeDetail.status} />
                <div className="rounded-xl border border-border/60 bg-muted/25 p-3 space-y-1">
                  <p><strong>Party:</strong> {activeDetail.party} ({activeDetail.source})</p>
                  <p><strong>Amount:</strong> ${activeDetail.amountUsd.toLocaleString()} · <strong>Tier:</strong> {activeDetail.escalationLevel}</p>
                  <p><strong>Summary:</strong> {activeDetail.summary}</p>
                  {activeDetail.notes && <p className="text-foreground"><strong>Notes:</strong> {activeDetail.notes}</p>}
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs">Investigation Note</Label>
                  <Textarea rows={2} value={noteInput} onChange={e => setNoteInput(e.target.value)} placeholder="Add findings or party response summary..." className="text-xs" />
                  <Button size="xs" variant="outline" disabled={!noteInput.trim()} onClick={() => { setDisputes(prev => prev.map(x => (x.id === activeDetail.id ? { ...x, notes: noteInput.trim() } : x))); setNoteInput(''); }}>Save Note</Button>
                </div>
                <div className="flex gap-2">
                  <Button size="sm" variant="outline" className="flex-1" onClick={() => {
                    const nextTier = activeDetail.escalationLevel === 'L1' ? 'L2' : activeDetail.escalationLevel === 'L2' ? 'L3' : activeDetail.escalationLevel === 'L3' ? 'L4' : 'L5';
                    setDisputes(prev => prev.map(x => (x.id === activeDetail.id ? { ...x, escalationLevel: nextTier } : x)));
                    setEscalationLog(prev => [{ id: activeDetail.id, level: nextTier, note: 'Manual escalation from detail drawer', time: 'Just now' }, ...prev]);
                  }}>Escalate Tier</Button>
                  {activeDetail.status !== 'Closed' && (
                    <Button size="sm" className="flex-1" onClick={() => setDisputes(prev => prev.map(x => { if (x.id !== activeDetail.id) return x; const idx = DISPUTE_STEPS.indexOf(x.status); return { ...x, status: DISPUTE_STEPS[Math.min(DISPUTE_STEPS.length - 1, Math.max(0, idx + 1))] }; }))}>Advance Status</Button>
                  )}
                </div>
              </div>
            </>
          )}
        </SheetContent>
      </Sheet>

      {/* Modals */}
      <Dialog open={newOpen} onOpenChange={setNewOpen}>
        <DialogContent className="sm:max-w-md"><DialogHeader><DialogTitle>Register Dispute</DialogTitle></DialogHeader>
          <div className="space-y-3 text-xs">
            <div className="grid gap-3 sm:grid-cols-2">
              <Select value={dCat} onValueChange={v => setDCat(v as DisputeItem['category'])}><SelectTrigger className="h-9 text-xs"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="Debtor Dispute">Debtor Dispute</SelectItem><SelectItem value="Counterparty Dispute">Counterparty Dispute</SelectItem><SelectItem value="Recovery Action">Recovery Action</SelectItem><SelectItem value="Payment Dispute">Payment Dispute</SelectItem><SelectItem value="Liquidation Dispute">Liquidation Dispute</SelectItem></SelectContent></Select>
              <Select value={dSource} onValueChange={setDSource}><SelectTrigger className="h-9 text-xs"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="Debtor">Debtor</SelectItem><SelectItem value="Partner">Partner</SelectItem><SelectItem value="Originator">Originator</SelectItem><SelectItem value="BoldFi">BoldFi</SelectItem></SelectContent></Select>
            </div>
            <div className="grid gap-3 sm:grid-cols-2"><Input value={dCase} onChange={e => setDCase(e.target.value)} placeholder="Case ID" className="h-9 text-xs font-mono" /><Input type="number" value={dAmt} onChange={e => setDAmt(e.target.value)} placeholder="Disputed $" className="h-9 text-xs" /></div>
            <Select value={dSev} onValueChange={v => setDSev(v as DisputeItem['severity'])}><SelectTrigger className="h-9 text-xs"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="Low">Low</SelectItem><SelectItem value="Medium">Medium</SelectItem><SelectItem value="High">High</SelectItem><SelectItem value="Critical">Critical</SelectItem></SelectContent></Select>
            <Textarea rows={3} value={dSummary} onChange={e => setDSummary(e.target.value)} placeholder="Detailed description and requested resolution..." className="text-xs" />
          </div>
          <DialogFooter><Button variant="outline" size="sm" onClick={() => setNewOpen(false)}>Cancel</Button><Button size="sm" disabled={!dSummary.trim()} onClick={() => { setDisputes(prev => [{ id: `DSP-${501 + prev.length}`, category: dCat, caseId: dCase, drrId: 'DRR-88210', party: 'Registered Party', source: dSource, amountUsd: Number(dAmt) || 0, severity: dSev, escalationLevel: dSev === 'Critical' ? 'L4' : 'L2', status: 'Under Initial Review', summary: dSummary.trim(), date: '2026-12-26' }, ...prev]); setNewOpen(false); setDSummary(''); setTab('register'); }}>Register</Button></DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={drrOpen} onOpenChange={setDrrOpen}>
        <DialogContent className="sm:max-w-md"><DialogHeader><DialogTitle>Submit DRR Discrepancy Request</DialogTitle><DialogDescription>Existing values stay read-only until BoldFi creates a new DRR version.</DialogDescription></DialogHeader>
          <div className="space-y-3 text-xs">
            <Select value={drrField} onValueChange={setDrrField}><SelectTrigger className="h-9 text-xs"><SelectValue /></SelectTrigger><SelectContent>{DRR_FIELDS.map(f => <SelectItem key={f} value={f} className="text-xs">{f}</SelectItem>)}</SelectContent></Select>
            <Input value={drrExisting} readOnly className="h-9 bg-muted/40 text-xs" />
            <Input value={drrProposed} onChange={e => setDrrProposed(e.target.value)} placeholder="Proposed corrected value" className="h-9 text-xs" />
            <Textarea rows={3} value={drrReason} onChange={e => setDrrReason(e.target.value)} placeholder="Reason & supporting evidence..." className="text-xs" />
          </div>
          <DialogFooter><Button variant="outline" size="sm" onClick={() => setDrrOpen(false)}>Cancel</Button><Button size="sm" disabled={!drrProposed.trim() || !drrReason.trim()} onClick={() => { setDisputes(prev => [{ id: `DSP-${501 + prev.length}`, category: 'DRR Discrepancy', caseId: 'RC-2026-0124', drrId: 'DRR-88210', party: 'Rift Valley Agro Ltd', source: 'Partner', amountUsd: 0, severity: 'Medium', escalationLevel: 'L3', status: 'Awaiting BoldFi Decision', summary: drrReason.trim(), field: drrField, existingValue: drrExisting, proposedValue: drrProposed.trim(), date: '2026-12-26' }, ...prev]); setDrrOpen(false); setDrrProposed(''); setDrrReason(''); setTab('drr-pay'); }}>Submit</Button></DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={cmpOpen} onOpenChange={setCmpOpen}>
        <DialogContent className="sm:max-w-md"><DialogHeader><DialogTitle>Log Confidential Complaint</DialogTitle></DialogHeader>
          <Textarea rows={3} value={cmpNote} onChange={e => setCmpNote(e.target.value)} placeholder="Complaint summary..." className="text-xs" />
          <DialogFooter><Button variant="outline" size="sm" onClick={() => setCmpOpen(false)}>Cancel</Button><Button size="sm" disabled={!cmpNote.trim()} onClick={() => { setComplaints(prev => [{ id: `CMP-${11 + prev.length}`, source: 'Stakeholder', category: 'Service / Conduct', severity: 'Medium', caseId: 'RC-2026-0124', status: 'Received', ackDate: 'Pending', note: cmpNote.trim() }, ...prev]); setCmpOpen(false); setCmpNote(''); }}>Submit</Button></DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={excOpen} onOpenChange={setExcOpen}>
        <DialogContent className="sm:max-w-md"><DialogHeader><DialogTitle>Log Operational Exception</DialogTitle></DialogHeader>
          <div className="space-y-3 text-xs">
            <Input value={excCat} onChange={e => setExcCat(e.target.value)} placeholder="Category (e.g., Technology, Legal, Evidence)" className="h-9 text-xs" />
            <Input value={excAffected} onChange={e => setExcAffected(e.target.value)} placeholder="Affected Case / Service" className="h-9 text-xs" />
            <Textarea rows={3} value={excNote} onChange={e => setExcNote(e.target.value)} placeholder="Exception description & impact..." className="text-xs" />
          </div>
          <DialogFooter><Button variant="outline" size="sm" onClick={() => setExcOpen(false)}>Cancel</Button><Button size="sm" disabled={!excNote.trim()} onClick={() => { setExceptions(prev => [{ id: `EXC-O${prev.length + 1}`, category: excCat, affected: excAffected || 'General', severity: 'Medium', owner: 'Ops Desk', status: 'Triaged', note: excNote.trim() }, ...prev]); setExcOpen(false); setExcAffected(''); setExcNote(''); }}>Record</Button></DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={appealOpen} onOpenChange={setAppealOpen}>
        <DialogContent className="sm:max-w-md"><DialogHeader><DialogTitle>File Appeal / Reconsideration</DialogTitle><DialogDescription>Assigned outside the original decision-maker.</DialogDescription></DialogHeader>
          <div className="space-y-3 text-xs"><Input value={appealRef} onChange={e => setAppealRef(e.target.value)} className="h-9 text-xs font-mono" /><Textarea rows={3} value={appealGrounds} onChange={e => setAppealGrounds(e.target.value)} placeholder="Appeal grounds & new evidence..." className="text-xs" /></div>
          <DialogFooter><Button variant="outline" size="sm" onClick={() => setAppealOpen(false)}>Cancel</Button><Button size="sm" disabled={!appealGrounds.trim()} onClick={() => { setAppeals(prev => [{ id: `APL-0${prev.length + 1}`, ref: appealRef, grounds: appealGrounds.trim(), status: 'Under Independent Review' }, ...prev]); setAppealOpen(false); setAppealGrounds(''); }}>Submit Appeal</Button></DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
