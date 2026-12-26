import { useState } from 'react';
import { toast } from 'sonner';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  CalendarDays,
  Camera,
  CheckCircle2,
  ClipboardCheck,
  LayoutDashboard,
  MapPin,
  Plus,
  Receipt,
  ShieldAlert,
  UserCheck,
  Users,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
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
import { formatUsd, isReadOnlyRole } from '../group-c/group-c-data';
import {
  KpiTile,
  ModuleHero,
  ModuleTabBar,
  OVERVIEW_UI,
  PanelCard,
  StatusPill,
} from '../kit';
import { CaseContextStrip, canAssignField, getCaseAndMandate } from './group-d-data';

type FroTabId = 'overview' | 'assignments' | 'agents' | 'execution' | 'inspections' | 'expenses';

const FRO_TABS = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'assignments', label: 'Assignments & Calendar', icon: CalendarDays },
  { id: 'agents', label: 'Field Agents', icon: Users },
  { id: 'execution', label: 'Visit Execution', icon: UserCheck },
  { id: 'inspections', label: 'Premises & Evidence', icon: Camera },
  { id: 'expenses', label: 'Reports & Expenses', icon: Receipt },
] as const;

const VISIT_PURPOSES = [
  'Debtor address verification',
  'Business operational-status verification',
  'Contact person verification',
  'Payment follow-up',
  'Debtor meeting',
  'Asset existence verification',
  'Collateral condition inspection',
  'Business closure or relocation investigation',
  'Collection document delivery',
  'Other approved field activity',
];

const VISIT_OUTCOMES = [
  'Debtor Contacted',
  'Debtor Not Available',
  'Address Verified',
  'Address Incorrect',
  'Business Operational',
  'Business Closed',
  'Business Relocated',
  'Payment Intention Received',
  'Payment Refused',
  'Asset Located',
  'Asset Not Located',
  'Inspection Completed',
  'Further Investigation Required',
  'Repeat Visit Required',
  'Visit Cancelled',
  'Visit Unsuccessful',
];

const VISITS_BY_HUB = [
  { hub: 'Nairobi / Naivasha', completed: 14, scheduled: 6, failed: 2 },
  { hub: 'Mombasa', completed: 9, scheduled: 4, failed: 1 },
  { hub: 'Lagos', completed: 11, scheduled: 5, failed: 2 },
  { hub: 'Tema / Accra', completed: 7, scheduled: 3, failed: 1 },
];

interface FieldAgent {
  id: string;
  name: string;
  designation: string;
  supervisor: string;
  phone: string;
  region: string;
  jurisdiction: string;
  languages: string;
  certStatus: string;
  backgroundCheck: string;
  workload: string;
  completionRate: string;
  availability: 'Available' | 'On Visit' | 'Near Capacity' | 'Suspended';
}

interface FieldAssignment {
  id: string;
  caseId: string;
  purpose: string;
  location: string;
  agent: string;
  scheduledDate: string;
  window: string;
  priority: 'Critical' | 'High' | 'Medium';
  status: 'Scheduled' | 'Checked In' | 'Report Submitted' | 'Approved' | 'Returned';
  outcome?: string;
}

const INITIAL_AGENTS: FieldAgent[] = [
  { id: 'AGT-01', name: 'D. Ochieng', designation: 'Senior Field Agent', supervisor: 'S. Wanjiku', phone: '+254 712 301 992', region: 'Nairobi & Mombasa', jurisdiction: 'Kenya', languages: 'English, Swahili', certStatus: 'Verified · Exp Dec 2027', backgroundCheck: 'Cleared', workload: '4 active visits', completionRate: '94%', availability: 'On Visit' },
  { id: 'AGT-02', name: 'S. Wanjiku', designation: 'Field Coordinator', supervisor: 'Ops Manager', phone: '+254 722 881 400', region: 'Nakuru / Naivasha', jurisdiction: 'Kenya', languages: 'English, Swahili', certStatus: 'Verified · Exp Dec 2027', backgroundCheck: 'Cleared', workload: '2 active visits', completionRate: '96%', availability: 'Available' },
  { id: 'AGT-03', name: 'F. Adeyemi', designation: 'Field Recovery Agent', supervisor: 'T. Balogun', phone: '+234 802 119 8841', region: 'Lagos Mainland', jurisdiction: 'Nigeria', languages: 'English, Yoruba', certStatus: 'Verified · Exp Mar 2027', backgroundCheck: 'Cleared', workload: '3 active visits', completionRate: '91%', availability: 'Available' },
  { id: 'AGT-04', name: 'K. Owusu', designation: 'Field Inspection Officer', supervisor: 'K. Mensah', phone: '+233 24 910 2231', region: 'Tema & Accra', jurisdiction: 'Ghana', languages: 'English, Twi', certStatus: 'Renewal Due (45d)', backgroundCheck: 'Cleared', workload: '5 active visits', completionRate: '89%', availability: 'Near Capacity' },
];

const INITIAL_ASSIGNMENTS: FieldAssignment[] = [
  { id: 'FLD-301', caseId: 'RC-2026-0148', purpose: 'Collateral condition inspection', location: 'Shimanzi Silo Bay 3, Mombasa', agent: 'D. Ochieng', scheduledDate: '2026-12-26', window: '09:00–12:00 EAT', priority: 'Critical', status: 'Report Submitted', outcome: 'Inspection Completed' },
  { id: 'FLD-302', caseId: 'RC-2026-0124', purpose: 'Asset existence verification', location: 'Naivasha Industrial Corridor', agent: 'S. Wanjiku', scheduledDate: '2026-12-28', window: '10:00–13:00 EAT', priority: 'High', status: 'Scheduled' },
  { id: 'FLD-303', caseId: 'RC-2026-0134', purpose: 'Business operational-status verification', location: 'Tema Port Berth 4 Annex', agent: 'K. Owusu', scheduledDate: '2026-12-29', window: '08:30–11:30 GMT', priority: 'High', status: 'Scheduled' },
];

export function FieldRecoveryModule({
  activeRole,
  navigate,
}: {
  activeRole?: RoleId;
  navigate?: (path: string) => void;
}) {
  const readOnly = isReadOnlyRole(activeRole);
  const allowAssign = canAssignField(activeRole) && !readOnly;
  const [activeTab, setActiveTab] = useState<FroTabId>('overview');
  const [selectedCaseId, setSelectedCaseId] = useState('RC-2026-0148');
  const [agents, setAgents] = useState(INITIAL_AGENTS);
  const [assignments, setAssignments] = useState(INITIAL_ASSIGNMENTS);
  const [selectedAgent, setSelectedAgent] = useState<FieldAgent | null>(null);
  const [selectedVisit, setSelectedVisit] = useState<FieldAssignment | null>(null);
  const [evidence, setEvidence] = useState([
    { id: 'FEV-01', visit: 'FLD-301', type: 'Site Photo Pack (18 imgs)', hash: 'sha256:58dc…991e', uploaded: '2026-12-26', status: 'Under Review' },
    { id: 'FEV-02', visit: 'FLD-302', type: 'Signed Gate Entry Slip', hash: 'sha256:20af…71b4', uploaded: '2026-12-22', status: 'Approved' },
  ]);
  const [expenses, setExpenses] = useState([
    { id: 'EXP-201', caseId: 'RC-2026-0148', visit: 'FLD-301', category: 'Local Transportation', amount: 185, date: '2026-12-23', receipt: 'DOC-0162', status: 'Pending Review' },
    { id: 'EXP-202', caseId: 'RC-2026-0124', visit: 'FLD-302', category: 'Travel & Mileage', amount: 240, date: '2026-12-18', receipt: 'RCP-881', status: 'Approved' },
  ]);

  const [createOpen, setCreateOpen] = useState(false);
  const [expenseOpen, setExpenseOpen] = useState(false);
  const [asPurpose, setAsPurpose] = useState(VISIT_PURPOSES[0]);
  const [asLoc, setAsLoc] = useState('');
  const [asAgent, setAsAgent] = useState(INITIAL_AGENTS[0].name);
  const [asDate, setAsDate] = useState('2026-12-30');
  const [asPriority, setAsPriority] = useState<FieldAssignment['priority']>('High');
  const [execVisitId, setExecVisitId] = useState(INITIAL_ASSIGNMENTS[0].id);
  const [execOutcome, setExecOutcome] = useState(VISIT_OUTCOMES[2]);
  const [execNote, setExecNote] = useState('Registered signage visible; warehouse manager confirmed active operations.');
  const [premChecks, setPremChecks] = useState([true, true, true, false]);
  const [expCat, setExpCat] = useState('Travel & Mileage');
  const [expAmt, setExpAmt] = useState('120');
  const [expReceipt, setExpReceipt] = useState('');

  const { caseItem } = getCaseAndMandate(selectedCaseId);
  const activeVisit = assignments.find(a => a.id === execVisitId) ?? assignments[0];

  return (
    <div className={OVERVIEW_UI.shell}>
      <ModuleHero
        title="Field Recovery Operations"
        description="Field operations dashboard, agent directory, visit calendar & conflict tracking, premises verification, asset inspection checklists, evidence review, and expense claims."
        actions={
          <>
            <Button size="sm" variant="outline" className="h-8 gap-1.5 bg-background/80 text-xs" disabled={readOnly} onClick={() => setExpenseOpen(true)}>
              <Receipt className="size-3.5" /> Submit Expense
            </Button>
            <Button size="sm" className="h-8 gap-1.5 text-xs shadow-sm" disabled={!allowAssign} onClick={() => setCreateOpen(true)}>
              <Plus className="size-3.5" /> Create Assignment
            </Button>
          </>
        }
        notice={
          <div className="flex items-start gap-2.5 text-xs text-warning">
            <ShieldAlert className="mt-0.5 size-4 shrink-0" />
            <p className="leading-relaxed">
              Field activities are strictly observational and engagement-focused. Agents have no independent powers of entry, seizure, possession, or disposal unless authorised by court order and applicable law.
            </p>
          </div>
        }
      />

      <CaseContextStrip selectedCaseId={selectedCaseId} onCaseChange={setSelectedCaseId} navigate={navigate} />

      <div className={OVERVIEW_UI.tabsShell}>
        <ModuleTabBar tabs={FRO_TABS} activeId={activeTab} onChange={setActiveTab} layoutId="fro-tab-pill" />

        <div className={OVERVIEW_UI.tabBody}>
          {activeTab === 'overview' && (
            <div className="flex flex-col gap-5">
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-8">
                <KpiTile icon={MapPin} label="Active Assignments" value={assignments.length} note="3 hubs live" tone="info" />
                <KpiTile icon={CalendarDays} label="Scheduled Today" value="1" note="FLD-301 Mombasa" tone="info" />
                <KpiTile icon={CheckCircle2} label="Completed MTD" value="41" note="92% completion rate" tone="success" />
                <KpiTile icon={ClipboardCheck} label="Pending Reports" value={assignments.filter(a => a.status === 'Report Submitted').length} note="Supervisor queue" tone="warning" />
                <KpiTile icon={Camera} label="Evidence Review" value={evidence.filter(e => e.status === 'Under Review').length} note="Awaiting validation" tone="warning" />
                <KpiTile icon={Users} label="Available Agents" value={agents.filter(a => a.availability === 'Available').length} note={`${agents.length} total`} tone="success" />
                <KpiTile icon={Receipt} label="Pending Expenses" value={formatUsd(expenses.filter(e => e.status === 'Pending Review').reduce((s, e) => s + e.amount, 0))} note="Receipts attached" tone="info" />
                <KpiTile icon={ShieldAlert} label="Failed / Repeat" value="6" note="14% repeat ratio" tone="danger" />
              </div>

              <div className="grid gap-5 lg:grid-cols-2">
                <PanelCard icon={MapPin} title="Visits by Operating Hub" description="Completed, scheduled, and failed visits across active regions">
                  <div className="h-60 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={VISITS_BY_HUB} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
                        <XAxis dataKey="hub" tick={{ fontSize: 11 }} />
                        <YAxis allowDecimals={false} tick={{ fontSize: 10 }} />
                        <Tooltip />
                        <Bar dataKey="completed" name="Completed" fill="var(--chart-1)" radius={[5, 5, 0, 0]} />
                        <Bar dataKey="scheduled" name="Scheduled" fill="var(--chart-2)" radius={[5, 5, 0, 0]} />
                        <Bar dataKey="failed" name="Failed" fill="var(--chart-4)" radius={[5, 5, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </PanelCard>

                <PanelCard icon={CalendarDays} title="Upcoming Visit Schedule" description="Click any visit to inspect scope & required evidence">
                  <div className="space-y-2">
                    {assignments.map(v => (
                      <button
                        key={v.id}
                        type="button"
                        onClick={() => setSelectedVisit(v)}
                        className="flex w-full items-center justify-between gap-3 rounded-xl border border-border/60 bg-background/60 p-3 text-left text-xs transition hover:border-primary/40"
                      >
                        <div>
                          <p className="font-semibold"><span className="font-mono text-primary">{v.id}</span> · {v.purpose}</p>
                          <p className="text-[10.5px] text-muted-foreground">{v.agent} · {v.scheduledDate} ({v.window}) · {v.location}</p>
                        </div>
                        <StatusPill status={v.status} />
                      </button>
                    ))}
                  </div>
                </PanelCard>
              </div>
            </div>
          )}

          {activeTab === 'assignments' && (
            <PanelCard icon={CalendarDays} title="Field Assignment Register & Schedule" description="Grouped schedule windows and location planning" action={<Button size="xs" disabled={!allowAssign} onClick={() => setCreateOpen(true)}><Plus className="size-3" /> New</Button>} bodyClassName="p-0">
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader><TableRow><TableHead>Assignment</TableHead><TableHead>Case</TableHead><TableHead>Purpose</TableHead><TableHead>Location</TableHead><TableHead>Agent / Window</TableHead><TableHead>Status</TableHead><TableHead className="text-right">Action</TableHead></TableRow></TableHeader>
                  <TableBody>
                    {assignments.map(a => (
                      <TableRow key={a.id}>
                        <TableCell className="font-mono text-xs font-semibold text-primary">{a.id}</TableCell>
                        <TableCell className="font-mono text-xs">{a.caseId}</TableCell>
                        <TableCell className="text-xs font-medium">{a.purpose}</TableCell>
                        <TableCell className="text-xs text-muted-foreground">{a.location}</TableCell>
                        <TableCell className="text-xs">{a.agent}<span className="block text-[10.5px] text-muted-foreground">{a.scheduledDate} · {a.window}</span></TableCell>
                        <TableCell><StatusPill status={a.status} /></TableCell>
                        <TableCell className="text-right"><Button size="xs" variant="outline" onClick={() => setSelectedVisit(a)}>Details</Button></TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </PanelCard>
          )}

          {activeTab === 'agents' && (
            <PanelCard icon={Users} title="Authorised Field Agent Directory" description="Click any agent to inspect credentials, supervisor, background check, and status" bodyClassName="p-0">
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader><TableRow><TableHead>Agent</TableHead><TableHead>Region / Jurisdiction</TableHead><TableHead>Languages</TableHead><TableHead>Certification</TableHead><TableHead>Workload</TableHead><TableHead>Completion</TableHead><TableHead>Status</TableHead></TableRow></TableHeader>
                  <TableBody>
                    {agents.map(ag => (
                      <TableRow key={ag.id} className="cursor-pointer" onClick={() => setSelectedAgent(ag)}>
                        <TableCell><p className="text-xs font-semibold text-primary">{ag.name}</p><p className="text-[10.5px] text-muted-foreground">{ag.designation}</p></TableCell>
                        <TableCell className="text-xs">{ag.region}<span className="block text-[10.5px] text-muted-foreground">{ag.jurisdiction}</span></TableCell>
                        <TableCell className="text-xs">{ag.languages}</TableCell>
                        <TableCell className="text-xs">{ag.certStatus}</TableCell>
                        <TableCell className="text-xs">{ag.workload}</TableCell>
                        <TableCell className="text-xs font-semibold tabular-nums">{ag.completionRate}</TableCell>
                        <TableCell><StatusPill status={ag.availability} /></TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </PanelCard>
          )}

          {activeTab === 'execution' && (
            <PanelCard icon={UserCheck} title="Field Visit Check-In & Outcome Recording" description="Lawful check-in, visit notes, and 16 standard visit outcome classifications">
              <div className="grid gap-4 lg:grid-cols-2">
                <div className="space-y-3">
                  <Select value={execVisitId} onValueChange={setExecVisitId}><SelectTrigger className="h-9 text-xs"><SelectValue /></SelectTrigger><SelectContent>{assignments.map(a => <SelectItem key={a.id} value={a.id} className="text-xs">{a.id} · {a.caseId} ({a.agent})</SelectItem>)}</SelectContent></Select>
                  <Select value={execOutcome} onValueChange={setExecOutcome}><SelectTrigger className="h-9 text-xs"><SelectValue /></SelectTrigger><SelectContent>{VISIT_OUTCOMES.map(o => <SelectItem key={o} value={o} className="text-xs">{o}</SelectItem>)}</SelectContent></Select>
                  <Textarea value={execNote} onChange={e => setExecNote(e.target.value)} rows={3} className="text-xs" />
                  <div className="flex flex-wrap gap-2">
                    <Button size="sm" variant="outline" disabled={readOnly} onClick={() => { setAssignments(prev => prev.map(a => (a.id === activeVisit.id ? { ...a, status: 'Checked In' } : a))); toast.info(`Checked in to ${activeVisit.id}.`); }}>Check In</Button>
                    <Button size="sm" disabled={readOnly} onClick={() => { setAssignments(prev => prev.map(a => (a.id === activeVisit.id ? { ...a, status: 'Report Submitted', outcome: execOutcome } : a))); toast.success(`Report submitted for ${activeVisit.id}.`); }}>Submit Visit Report</Button>
                  </div>
                </div>
                <div className="space-y-2 rounded-xl border border-border/60 bg-background/60 p-4 text-xs">
                  <p className="font-semibold">Permitted Scope Checklist</p>
                  {['Registered address confirmed', 'Business signage / occupancy observed', 'Operating hours documented', 'No unauthorised entry or asset seizure'].map((lbl, i) => (
                    <label key={lbl} className="flex items-center gap-2">
                      <Checkbox checked={premChecks[i]} disabled={readOnly} onCheckedChange={v => setPremChecks(prev => prev.map((x, idx) => (idx === i ? Boolean(v) : x)))} />
                      <span>{lbl}</span>
                    </label>
                  ))}
                </div>
              </div>
            </PanelCard>
          )}

          {activeTab === 'inspections' && (
            <div className="grid gap-5 xl:grid-cols-2">
              <PanelCard icon={Camera} title="Asset & Collateral Inspection" description="Observational condition check — does not grant seizure authority">
                <div className="space-y-2.5 text-xs">
                  <div className="rounded-xl border border-border/60 bg-background/60 p-3.5">
                    <div className="flex justify-between"><span className="font-semibold">Silo Bay 3 Grain Stock — {caseItem.debtor}</span><StatusPill status="Inspection Completed" /></div>
                    <p className="mt-1 text-muted-foreground">Condition: Fair (~40% bay capacity observed). Weighbridge assay recommended prior to valuation update.</p>
                    <p className="mt-1 text-[10.5px] text-muted-foreground">Access limitations: Warehouse supervisor declined inner-bay entry.</p>
                  </div>
                </div>
              </PanelCard>

              <PanelCard icon={CheckCircle2} title="Field Evidence Register" description="Integrity hashes & supervisor review outcomes" bodyClassName="p-0">
                <Table>
                  <TableHeader><TableRow><TableHead>Evidence</TableHead><TableHead>Visit</TableHead><TableHead>Integrity</TableHead><TableHead>Status</TableHead></TableRow></TableHeader>
                  <TableBody>
                    {evidence.map(ev => (
                      <TableRow key={ev.id}>
                        <TableCell className="text-xs font-medium">{ev.type}</TableCell>
                        <TableCell className="font-mono text-xs">{ev.visit}</TableCell>
                        <TableCell className="font-mono text-[10.5px] text-muted-foreground">{ev.hash}</TableCell>
                        <TableCell>
                          <StatusPill status={ev.status} />
                          {ev.status === 'Under Review' && !readOnly && (
                            <Button size="xs" variant="ghost" className="ml-2" onClick={() => {
                              setEvidence(prev => prev.map(x => (x.id === ev.id ? { ...x, status: 'Approved' } : x)));
                              toast.success(`Evidence ${ev.id} approved.`);
                            }}>Approve</Button>
                          )}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </PanelCard>
            </div>
          )}

          {activeTab === 'expenses' && (
            <div className="grid gap-5 xl:grid-cols-2">
              <PanelCard icon={CheckCircle2} title="Supervisor Field Report Queue" description="Reports require approval before feeding Investigation & Assessment">
                <div className="space-y-2.5">
                  {assignments.filter(a => a.status === 'Report Submitted').map(r => (
                    <div key={r.id} className="flex items-center justify-between gap-3 rounded-xl border border-border/60 bg-background/60 p-3 text-xs">
                      <div><p className="font-semibold">{r.id} · {r.caseId}</p><p className="text-[11px] text-muted-foreground">{r.agent} — {r.outcome ?? r.purpose}</p></div>
                      {!readOnly && (
                        <div className="flex gap-1.5">
                          <Button size="xs" onClick={() => { setAssignments(prev => prev.map(x => (x.id === r.id ? { ...x, status: 'Approved' } : x))); toast.success(`Report ${r.id} approved.`); }}>Approve</Button>
                          <Button size="xs" variant="outline" onClick={() => { setAssignments(prev => prev.map(x => (x.id === r.id ? { ...x, status: 'Returned' } : x))); toast.info(`Report ${r.id} returned.`); }}>Return</Button>
                        </div>
                      )}
                    </div>
                  ))}
                  {assignments.filter(a => a.status === 'Report Submitted').length === 0 && <p className="py-6 text-center text-xs text-muted-foreground">No pending reports.</p>}
                </div>
              </PanelCard>

              <PanelCard icon={Receipt} title="Field Expenses & Claims" description="Policy-validated visit reimbursements" action={<Button size="xs" disabled={readOnly} onClick={() => setExpenseOpen(true)}><Plus className="size-3" /> Add</Button>} bodyClassName="p-0">
                <Table>
                  <TableHeader><TableRow><TableHead>Expense</TableHead><TableHead>Category</TableHead><TableHead className="text-right">Amount</TableHead><TableHead>Status</TableHead></TableRow></TableHeader>
                  <TableBody>
                    {expenses.map(ex => (
                      <TableRow key={ex.id}>
                        <TableCell className="font-mono text-xs">{ex.id} · {ex.visit}</TableCell>
                        <TableCell className="text-xs">{ex.category}</TableCell>
                        <TableCell className="text-right text-xs font-semibold tabular-nums">{formatUsd(ex.amount)}</TableCell>
                        <TableCell>
                          <StatusPill status={ex.status} />
                          {ex.status === 'Pending Review' && !readOnly && (
                            <Button size="xs" variant="ghost" className="ml-2" onClick={() => { setExpenses(prev => prev.map(x => (x.id === ex.id ? { ...x, status: 'Approved' } : x))); toast.success(`Expense ${ex.id} approved.`); }}>Approve</Button>
                          )}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </PanelCard>
            </div>
          )}
        </div>
      </div>

      {/* Agent Profile Sheet */}
      <Sheet open={Boolean(selectedAgent)} onOpenChange={open => !open && setSelectedAgent(null)}>
        <SheetContent className="w-full sm:max-w-md">
          {selectedAgent && (
            <>
              <SheetHeader><SheetTitle>{selectedAgent.name}</SheetTitle><SheetDescription>{selectedAgent.designation} · {selectedAgent.id}</SheetDescription></SheetHeader>
              <div className="mt-4 space-y-3 text-xs">
                <StatusPill status={selectedAgent.availability} />
                <div className="space-y-2 rounded-xl border border-border/60 bg-background/60 p-3.5">
                  <p><span className="text-muted-foreground">Supervisor:</span> {selectedAgent.supervisor}</p>
                  <p><span className="text-muted-foreground">Phone:</span> {selectedAgent.phone}</p>
                  <p><span className="text-muted-foreground">Regions:</span> {selectedAgent.region} ({selectedAgent.jurisdiction})</p>
                  <p><span className="text-muted-foreground">Languages:</span> {selectedAgent.languages}</p>
                  <p><span className="text-muted-foreground">Certification:</span> {selectedAgent.certStatus}</p>
                  <p><span className="text-muted-foreground">Background Check:</span> {selectedAgent.backgroundCheck}</p>
                  <p><span className="text-muted-foreground">Completion Rate:</span> {selectedAgent.completionRate}</p>
                </div>
                {!readOnly && (
                  <Button size="sm" variant="outline" className="w-full" onClick={() => {
                    const next = selectedAgent.availability === 'Suspended' ? 'Available' : 'Suspended';
                    setAgents(prev => prev.map(a => (a.id === selectedAgent.id ? { ...a, availability: next } : a)));
                    setSelectedAgent({ ...selectedAgent, availability: next });
                    toast.info(`${selectedAgent.name} status set to ${next}.`);
                  }}>
                    {selectedAgent.availability === 'Suspended' ? 'Reactivate Agent' : 'Suspend Agent'}
                  </Button>
                )}
              </div>
            </>
          )}
        </SheetContent>
      </Sheet>

      {/* Visit Detail Sheet */}
      <Sheet open={Boolean(selectedVisit)} onOpenChange={open => !open && setSelectedVisit(null)}>
        <SheetContent className="w-full sm:max-w-md">
          {selectedVisit && (
            <>
              <SheetHeader><SheetTitle>{selectedVisit.id} — {selectedVisit.caseId}</SheetTitle><SheetDescription>{selectedVisit.purpose}</SheetDescription></SheetHeader>
              <div className="mt-4 space-y-3 text-xs">
                <StatusPill status={selectedVisit.status} />
                <div className="space-y-2 rounded-xl border border-border/60 bg-background/60 p-3.5">
                  <p><span className="text-muted-foreground">Location:</span> {selectedVisit.location}</p>
                  <p><span className="text-muted-foreground">Agent:</span> {selectedVisit.agent}</p>
                  <p><span className="text-muted-foreground">Window:</span> {selectedVisit.scheduledDate} · {selectedVisit.window}</p>
                  <p><span className="text-muted-foreground">Priority:</span> {selectedVisit.priority}</p>
                  <p><span className="text-muted-foreground">Permitted Scope:</span> Observation, contact check, photo evidence (no entry/seizure).</p>
                </div>
              </div>
            </>
          )}
        </SheetContent>
      </Sheet>

      {/* Create Assignment Dialog */}
      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader><DialogTitle>Create Field Assignment — {caseItem.id}</DialogTitle></DialogHeader>
          <div className="space-y-3">
            <Select value={asPurpose} onValueChange={setAsPurpose}><SelectTrigger className="h-9 text-xs"><SelectValue /></SelectTrigger><SelectContent>{VISIT_PURPOSES.map(p => <SelectItem key={p} value={p} className="text-xs">{p}</SelectItem>)}</SelectContent></Select>
            <Input value={asLoc} onChange={e => setAsLoc(e.target.value)} placeholder="Location address" className="h-9 text-xs" />
            <div className="grid grid-cols-2 gap-2">
              <Select value={asAgent} onValueChange={setAsAgent}><SelectTrigger className="h-9 text-xs"><SelectValue /></SelectTrigger><SelectContent>{agents.map(a => <SelectItem key={a.id} value={a.name} className="text-xs">{a.name}</SelectItem>)}</SelectContent></Select>
              <Input type="date" value={asDate} onChange={e => setAsDate(e.target.value)} className="h-9 text-xs" />
            </div>
            <Select value={asPriority} onValueChange={v => setAsPriority(v as FieldAssignment['priority'])}><SelectTrigger className="h-9 text-xs"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="Critical" className="text-xs">Critical</SelectItem><SelectItem value="High" className="text-xs">High</SelectItem><SelectItem value="Medium" className="text-xs">Medium</SelectItem></SelectContent></Select>
          </div>
          <DialogFooter><Button variant="outline" size="sm" onClick={() => setCreateOpen(false)}>Cancel</Button><Button size="sm" onClick={() => {
            const id = `FLD-${Math.floor(310 + Math.random() * 689)}`;
            setAssignments(prev => [{ id, caseId: selectedCaseId, purpose: asPurpose, location: asLoc || caseItem.jurisdiction, agent: asAgent, scheduledDate: asDate, window: '09:00–12:00 local', priority: asPriority, status: 'Scheduled' }, ...prev]);
            setAsLoc(''); setCreateOpen(false);
            toast.success(`Assignment ${id} published.`);
          }}>Publish</Button></DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Add Expense Dialog */}
      <Dialog open={expenseOpen} onOpenChange={setExpenseOpen}>
        <DialogContent className="max-w-sm">
          <DialogHeader><DialogTitle>Submit Field Expense</DialogTitle></DialogHeader>
          <div className="space-y-3">
            <Input value={expCat} onChange={e => setExpCat(e.target.value)} placeholder="Category" className="h-9 text-xs" />
            <Input type="number" value={expAmt} onChange={e => setExpAmt(e.target.value)} placeholder="Amount USD" className="h-9 text-xs tabular-nums" />
            <Input value={expReceipt} onChange={e => setExpReceipt(e.target.value)} placeholder="Receipt reference" className="h-9 font-mono text-xs" />
          </div>
          <DialogFooter><Button variant="outline" size="sm" onClick={() => setExpenseOpen(false)}>Cancel</Button><Button size="sm" onClick={() => {
            setExpenses(prev => [{ id: `EXP-${Date.now()}`, caseId: selectedCaseId, visit: activeVisit.id, category: expCat, amount: Number(expAmt) || 0, date: new Date().toISOString().slice(0, 10), receipt: expReceipt || 'Pending', status: 'Pending Review' }, ...prev]);
            setExpReceipt(''); setExpenseOpen(false);
            toast.success('Field expense submitted for approval.');
          }}>Submit</Button></DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
