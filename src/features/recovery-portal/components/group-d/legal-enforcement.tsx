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
  Briefcase,
  CalendarDays,
  FileText,
  Gavel,
  Landmark,
  LayoutDashboard,
  Plus,
  Scale,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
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
import { CaseContextStrip, canRequestLegal, getCaseAndMandate } from './group-d-data';

type LreTabId = 'overview' | 'assessment' | 'counsel' | 'notices' | 'proceedings' | 'judgments';

const LRE_TABS = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'assessment', label: 'Assessment & Authority', icon: ShieldCheck },
  { id: 'counsel', label: 'Counsel & Instructions', icon: Briefcase },
  { id: 'notices', label: 'Notices & Pre-Litigation', icon: FileText },
  { id: 'proceedings', label: 'Proceedings & Hearings', icon: CalendarDays },
  { id: 'judgments', label: 'Judgments & Expenses', icon: Gavel },
] as const;

const ASSESSMENT_OUTCOMES = [
  'Legally Ready for Further Review',
  'Additional Evidence Required',
  'Legal Feasibility Unclear',
  'Jurisdictional Review Required',
  'Settlement Recommended',
  'Legal Escalation Recommended',
  'Not Suitable for Legal Escalation',
  'External Legal Opinion Required',
];

const NOTICE_CATEGORIES = [
  'Payment demand notice',
  'Contractual notice',
  'Notice of default',
  'Notice of breach',
  'Pre-litigation notice',
  'Notice of intended legal action',
  'Other jurisdiction-specific legal communication',
];

const LEGAL_PIPELINE = [
  { stage: 'Assessment', count: 4 },
  { stage: 'Notices', count: 3 },
  { stage: 'Counsel Brief', count: 2 },
  { stage: 'Proceedings', count: 1 },
  { stage: 'Judgments', count: 0 },
];

interface CounselProfile {
  id: string;
  firm: string;
  lawyer: string;
  barRef: string;
  jurisdiction: string;
  practice: string;
  feeModel: string;
  agreementRef: string;
  conflict: string;
  status: string;
}

const COUNSEL_DIR: CounselProfile[] = [
  { id: 'CNS-01', firm: 'Nairobi Commercial Chambers', lawyer: 'Adv. P. Maina', barRef: 'LSK/P105/19244', jurisdiction: 'Kenya', practice: 'Trade Receivables & Insolvency', feeModel: 'Fixed stage + 4% court award', agreementRef: 'ENG-KE-2026-02', conflict: 'Clear', status: 'Appointed' },
  { id: 'CNS-02', firm: 'Lagos Maritime & Credit LLP', lawyer: 'A. Ogunleye, SAN', barRef: 'NBA-44821', jurisdiction: 'Nigeria', practice: 'Commercial Enforcement', feeModel: 'Blended hourly / cap', agreementRef: 'ENG-NG-2025-11', conflict: 'Clear', status: 'Approved Panel' },
  { id: 'CNS-03', firm: 'Accra Corporate Counsel', lawyer: 'E. Asante', barRef: 'GBA-11904', jurisdiction: 'Ghana', practice: 'Port Claims & Arbitration', feeModel: 'Fixed opinion fee', agreementRef: 'ENG-GH-2026-04', conflict: 'Pending Refresh', status: 'Approved Panel' },
];

export function LegalEnforcementModule({
  activeRole,
  navigate,
}: {
  activeRole?: RoleId;
  navigate?: (path: string) => void;
}) {
  const readOnly = isReadOnlyRole(activeRole);
  const allowLegal = canRequestLegal(activeRole) && !readOnly;
  const [activeTab, setActiveTab] = useState<LreTabId>('overview');
  const [selectedCaseId, setSelectedCaseId] = useState('RC-2026-0124');
  const [outcome, setOutcome] = useState(ASSESSMENT_OUTCOMES[0]);
  const [selectedCounsel, setSelectedCounsel] = useState<CounselProfile | null>(null);

  const [instructions, setInstructions] = useState([
    { id: 'INS-501', caseId: 'RC-2026-0124', counsel: 'Nairobi Commercial Chambers', objective: 'Issue statutory demand & advise on MPSR enforcement', status: 'Acknowledged', created: '2026-12-22' },
    { id: 'INS-502', caseId: 'RC-2026-0134', counsel: 'Accra Corporate Counsel', objective: 'Assess $48K Tema Port demurrage counter-claim merits', status: 'Draft', created: '2026-12-24' },
  ]);
  const [notices, setNotices] = useState([
    { id: 'NTC-201', caseId: 'RC-2026-0124', category: 'Payment demand notice', jurisdiction: 'Kenya', responseDue: '2027-01-04', method: 'Registered Courier + Email', status: 'Pending Approval' },
    { id: 'NTC-202', caseId: 'RC-2026-0148', category: 'Notice of default', jurisdiction: 'Kenya', responseDue: '2026-12-29', method: 'Registered Courier', status: 'Dispatched' },
  ]);
  const [proceedings, setProceedings] = useState([
    { id: 'LIT-701', caseId: 'RC-2026-0124', court: 'Milimani Commercial Division, Nairobi', ref: 'HCCOMM/E882/2026', nextHearing: '2027-02-11', counsel: 'Adv. P. Maina', status: 'Pre-Filing Prep' },
  ]);
  const [judgments, setJudgments] = useState<{ id: string; caseId: string; court: string; amount: number; appealDeadline: string; status: string }[]>([]);
  const [legalExpenses, setLegalExpenses] = useState([
    { id: 'LEX-01', caseId: 'RC-2026-0124', category: 'Counsel Fees', budget: 12000, actual: 3500, status: 'Approved' },
    { id: 'LEX-02', caseId: 'RC-2026-0124', category: 'Filing & Court Fees', budget: 9500, actual: 0, status: 'Budgeted' },
    { id: 'LEX-03', caseId: 'RC-2026-0124', category: 'Translation & Notarisation', budget: 400, actual: 180, status: 'Approved' },
  ]);

  // Dialogs
  const [instOpen, setInstOpen] = useState(false);
  const [noticeOpen, setNoticeOpen] = useState(false);
  const [hearingOpen, setHearingOpen] = useState(false);
  const [expenseOpen, setExpenseOpen] = useState(false);
  const [judgmentOpen, setJudgmentOpen] = useState(false);

  const [inCounsel, setInCounsel] = useState(COUNSEL_DIR[0].firm);
  const [inObj, setInObj] = useState('');
  const [ntCat, setNtCat] = useState(NOTICE_CATEGORIES[0]);
  const [ntDue, setNtDue] = useState('2027-01-12');
  const [hrCourt, setHrCourt] = useState('Milimani Commercial Division');
  const [hrDate, setHrDate] = useState('2027-02-18');
  const [hrRef, setHrRef] = useState('');
  const [exCat, setExCat] = useState('Enforcement Expenses');
  const [exAmt, setExAmt] = useState('1500');
  const [jgAmt, setJgAmt] = useState('393400');

  const { caseItem, mandate } = getCaseAndMandate(selectedCaseId);
  const legalAuthorised = mandate.authorisedScopes.legalEnforcement;
  const preLegalAuthorised = mandate.authorisedScopes.preLegalNotice;
  const totalBudget = legalExpenses.reduce((s, e) => s + e.budget, 0);
  const totalActual = legalExpenses.reduce((s, e) => s + e.actual, 0);

  return (
    <div className={OVERVIEW_UI.shell}>
      <ModuleHero
        title="Legal Recovery & Enforcement"
        description="Legal command overview, mandate authority gate, feasibility assessments, counsel directory & instructions, notices, hearing calendar, judgments, enforcement, insolvency checks, and legal expenses."
        actions={
          <>
            <Button size="sm" variant="outline" className="h-8 gap-1.5 bg-background/80 text-xs" disabled={!allowLegal || !preLegalAuthorised} onClick={() => setNoticeOpen(true)}>
              <FileText className="size-3.5" /> Prepare Notice
            </Button>
            <Button size="sm" className="h-8 gap-1.5 text-xs shadow-sm" disabled={!allowLegal} onClick={() => setInstOpen(true)}>
              <Plus className="size-3.5" /> {legalAuthorised ? 'Create Instruction' : 'Request Legal Authority'}
            </Button>
          </>
        }
        notice={
          <div className="flex items-start gap-2.5 text-xs">
            {legalAuthorised ? (
              <><ShieldCheck className="mt-0.5 size-4 shrink-0 text-success" /><p className="leading-relaxed text-muted-foreground"><span className="font-semibold text-foreground">Authority Verified ({mandate.id}):</span> Legal enforcement coordination is permitted. Court filings and legal advice remain strictly under qualified panel counsel.</p></>
            ) : (
              <><ShieldAlert className="mt-0.5 size-4 shrink-0 text-warning" /><p className="leading-relaxed text-warning"><span className="font-semibold">Authority Gate Active ({mandate.id}):</span> Legal enforcement is not authorised on this mandate. Escalations require separate BoldFi approval.</p></>
            )}
          </div>
        }
      />

      <CaseContextStrip selectedCaseId={selectedCaseId} onCaseChange={setSelectedCaseId} navigate={navigate} />

      <div className={OVERVIEW_UI.tabsShell}>
        <ModuleTabBar tabs={LRE_TABS} activeId={activeTab} onChange={setActiveTab} layoutId="lre-tab-pill" />

        <div className={OVERVIEW_UI.tabBody}>
          {activeTab === 'overview' && (
            <div className="flex flex-col gap-5">
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-8">
                <KpiTile icon={Scale} label="Mandate Legal Auth" value={legalAuthorised ? 'Authorised' : 'Restricted'} note={mandate.id} tone={legalAuthorised ? 'success' : 'warning'} />
                <KpiTile icon={Briefcase} label="Instructions" value={instructions.length} note="Counsel assigned" tone="info" />
                <KpiTile icon={FileText} label="Pending Notices" value={notices.filter(n => n.status === 'Pending Approval').length} note={`${notices.length} total`} tone="warning" />
                <KpiTile icon={CalendarDays} label="Proceedings" value={proceedings.length} note="Next hearing Feb 11" tone="violet" />
                <KpiTile icon={Gavel} label="Judgments" value={judgments.length} note="Enforceable orders" tone="info" />
                <KpiTile icon={Landmark} label="Budget Used" value={formatUsd(totalActual)} note={`of ${formatUsd(totalBudget)}`} tone="info" />
                <KpiTile icon={ShieldCheck} label="SLA Attainment" value="93%" note="Legal deadlines" tone="success" />
                <KpiTile icon={ShieldAlert} label="Moratorium Flags" value="0" note="Clear across cases" tone="success" />
              </div>

              <div className="grid gap-5 lg:grid-cols-2">
                <PanelCard icon={Scale} title="Legal Escalation Pipeline" description="Active matters progressing from feasibility assessment to judgment">
                  <div className="h-60 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={LEGAL_PIPELINE} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
                        <XAxis dataKey="stage" tick={{ fontSize: 11 }} />
                        <YAxis allowDecimals={false} tick={{ fontSize: 10 }} />
                        <Tooltip />
                        <Bar dataKey="count" name="Matters" fill="var(--chart-3)" radius={[6, 6, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </PanelCard>

                <PanelCard icon={Landmark} title="Legal Budget vs Actual ($K)" description="Controlled spend tracking by legal expense category">
                  <div className="h-60 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={legalExpenses.map(e => ({ cat: e.category.split(' ')[0], budget: e.budget / 1000, actual: e.actual / 1000 }))} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
                        <XAxis dataKey="cat" tick={{ fontSize: 11 }} />
                        <YAxis tickFormatter={v => `$${v}K`} tick={{ fontSize: 10 }} />
                        <Tooltip formatter={v => `$${v}K`} />
                        <Bar dataKey="budget" name="Budget ($K)" fill="var(--chart-2)" radius={[5, 5, 0, 0]} />
                        <Bar dataKey="actual" name="Actual ($K)" fill="var(--chart-1)" radius={[5, 5, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </PanelCard>
              </div>
            </div>
          )}

          {activeTab === 'assessment' && (
            <div className="grid gap-5 xl:grid-cols-2">
              <PanelCard icon={ShieldCheck} title={`Legal Feasibility Assessment — ${caseItem.id}`} description="Readiness checklist before instructing counsel">
                <div className="space-y-3 text-xs">
                  <Select value={outcome} onValueChange={setOutcome} disabled={readOnly}><SelectTrigger className="h-9 text-xs"><SelectValue /></SelectTrigger><SelectContent>{ASSESSMENT_OUTCOMES.map(o => <SelectItem key={o} value={o} className="text-xs">{o}</SelectItem>)}</SelectContent></Select>
                  <div className="grid grid-cols-2 gap-2.5">
                    {[
                      ['DRR Title Chain', 'Verified'],
                      ['Evidence Pack', 'Complete (7/7)'],
                      ['Debtor Acknowledgement', 'ERP Confirmed'],
                      ['Limitation Headroom', '> 4 years (Counsel review)'],
                      ['Dispute-Resolution Clause', 'Commercial Court / Mediation'],
                      ['Security / Guarantee', caseItem.secured],
                    ].map(([k, v]) => (
                      <div key={k} className="rounded-xl border border-border/60 bg-background/60 p-2.5"><p className="text-[10px] text-muted-foreground">{k}</p><p className="font-semibold">{v}</p></div>
                    ))}
                  </div>
                </div>
              </PanelCard>

              <PanelCard icon={Scale} title="Authority & Scope Matrix" description={`Active mandate: ${mandate.id}`}>
                <div className="space-y-2 text-xs">
                  {[
                    ['Pre-Legal Notice Issuance', mandate.authorisedScopes.preLegalNotice],
                    ['Legal Enforcement Coordination', mandate.authorisedScopes.legalEnforcement],
                    ['Asset / Collateral Recovery', mandate.authorisedScopes.assetRecovery],
                    ['Liquidation Referral', mandate.authorisedScopes.liquidationReferral],
                  ].map(([label, ok]) => (
                    <div key={label as string} className="flex items-center justify-between rounded-xl border border-border/60 bg-background/60 p-3">
                      <span className="font-medium">{label as string}</span>
                      <StatusPill status={ok ? 'Authorised' : 'Restricted'} tone={ok ? 'success' : 'warning'} />
                    </div>
                  ))}
                </div>
              </PanelCard>
            </div>
          )}

          {activeTab === 'counsel' && (
            <div className="flex flex-col gap-5">
              <PanelCard icon={Briefcase} title="Legal Counsel Directory" description="Click any panel firm to inspect engagement agreement, fees, and conflict status" bodyClassName="p-0">
                <Table>
                  <TableHeader><TableRow><TableHead>Firm / Lawyer</TableHead><TableHead>Bar Ref</TableHead><TableHead>Jurisdiction</TableHead><TableHead>Fee Model</TableHead><TableHead>Conflict</TableHead><TableHead>Status</TableHead></TableRow></TableHeader>
                  <TableBody>
                    {COUNSEL_DIR.map(c => (
                      <TableRow key={c.id} className="cursor-pointer" onClick={() => setSelectedCounsel(c)}>
                        <TableCell><p className="text-xs font-semibold text-primary">{c.firm}</p><p className="text-[10.5px] text-muted-foreground">{c.lawyer}</p></TableCell>
                        <TableCell className="font-mono text-xs">{c.barRef}</TableCell>
                        <TableCell className="text-xs">{c.jurisdiction}</TableCell>
                        <TableCell className="text-xs">{c.feeModel}</TableCell>
                        <TableCell><StatusPill status={c.conflict} /></TableCell>
                        <TableCell><StatusPill status={c.status} /></TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </PanelCard>

              <PanelCard icon={FileText} title="Legal Instructions Register" description="Issuing an instruction does not mark a legal proceeding successful" action={<Button size="xs" disabled={!allowLegal} onClick={() => setInstOpen(true)}><Plus className="size-3" /> New</Button>} bodyClassName="p-0">
                <Table>
                  <TableHeader><TableRow><TableHead>Instruction</TableHead><TableHead>Case</TableHead><TableHead>Counsel</TableHead><TableHead>Objective</TableHead><TableHead>Status</TableHead></TableRow></TableHeader>
                  <TableBody>
                    {instructions.map(ins => (
                      <TableRow key={ins.id}>
                        <TableCell className="font-mono text-xs font-semibold text-primary">{ins.id}</TableCell>
                        <TableCell className="font-mono text-xs">{ins.caseId}</TableCell>
                        <TableCell className="text-xs">{ins.counsel}</TableCell>
                        <TableCell className="text-xs text-muted-foreground">{ins.objective}</TableCell>
                        <TableCell><StatusPill status={ins.status} /></TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </PanelCard>
            </div>
          )}

          {activeTab === 'notices' && (
            <PanelCard icon={FileText} title="Legal Notices & Pre-Litigation Register" description="Jurisdiction-reviewed templates with cure-period tracking" action={<Button size="xs" disabled={!allowLegal || !preLegalAuthorised} onClick={() => setNoticeOpen(true)}><Plus className="size-3" /> Prepare</Button>} bodyClassName="p-0">
              <Table>
                <TableHeader><TableRow><TableHead>Notice</TableHead><TableHead>Case</TableHead><TableHead>Category</TableHead><TableHead>Method</TableHead><TableHead>Response Due</TableHead><TableHead>Status</TableHead></TableRow></TableHeader>
                <TableBody>
                  {notices.map(n => (
                    <TableRow key={n.id}>
                      <TableCell className="font-mono text-xs font-semibold text-primary">{n.id}</TableCell>
                      <TableCell className="font-mono text-xs">{n.caseId}</TableCell>
                      <TableCell className="text-xs font-medium">{n.category}</TableCell>
                      <TableCell className="text-xs text-muted-foreground">{n.method}</TableCell>
                      <TableCell className="text-xs tabular-nums">{n.responseDue}</TableCell>
                      <TableCell>
                        <StatusPill status={n.status} />
                        {n.status === 'Pending Approval' && allowLegal && (
                          <Button size="xs" variant="ghost" className="ml-2" onClick={() => { setNotices(prev => prev.map(x => (x.id === n.id ? { ...x, status: 'Dispatched' } : x))); toast.success(`Notice ${n.id} dispatched.`); }}>Approve</Button>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </PanelCard>
          )}

          {activeTab === 'proceedings' && (
            <PanelCard icon={CalendarDays} title="Court Proceedings & Hearing Calendar" description="Procedural milestones coordinated through qualified counsel" action={<Button size="xs" disabled={!allowLegal} onClick={() => setHearingOpen(true)}><Plus className="size-3" /> Add Hearing</Button>} bodyClassName="p-0">
              <Table>
                <TableHeader><TableRow><TableHead>Litigation Ref</TableHead><TableHead>Case</TableHead><TableHead>Court / Tribunal</TableHead><TableHead>Counsel</TableHead><TableHead>Next Hearing</TableHead><TableHead>Status</TableHead></TableRow></TableHeader>
                <TableBody>
                  {proceedings.map(p => (
                    <TableRow key={p.id}>
                      <TableCell><p className="font-mono text-xs font-semibold text-primary">{p.id}</p><p className="font-mono text-[10.5px] text-muted-foreground">{p.ref}</p></TableCell>
                      <TableCell className="font-mono text-xs">{p.caseId}</TableCell>
                      <TableCell className="text-xs">{p.court}</TableCell>
                      <TableCell className="text-xs">{p.counsel}</TableCell>
                      <TableCell className="text-xs tabular-nums">{p.nextHearing}</TableCell>
                      <TableCell><StatusPill status={p.status} /></TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </PanelCard>
          )}

          {activeTab === 'judgments' && (
            <div className="grid gap-5 xl:grid-cols-2">
              <PanelCard icon={Gavel} title="Judgments & Enforcement Orders" description="Enforcement requires a valid judgment/order and separate authority" action={<Button size="xs" disabled={!allowLegal} onClick={() => setJudgmentOpen(true)}><Plus className="size-3" /> Register Judgment</Button>}>
                {judgments.length > 0 ? (
                  <div className="space-y-2 text-xs">
                    {judgments.map(j => (
                      <div key={j.id} className="rounded-xl border border-border/60 bg-background/60 p-3">
                        <div className="flex justify-between"><span className="font-mono font-semibold text-primary">{j.id} · {j.caseId}</span><StatusPill status={j.status} /></div>
                        <p className="mt-1 font-semibold">{formatUsd(j.amount)} — {j.court}</p>
                        <p className="text-[10.5px] text-muted-foreground">Appeal deadline: {j.appealDeadline}</p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="rounded-xl border border-border/60 bg-background/60 p-4 text-xs text-muted-foreground">No judgments recorded yet for {caseItem.id}.</p>
                )}
              </PanelCard>

              <PanelCard icon={Landmark} title="Legal Expenses vs Budget" description="Counsel, court, filing, and notarisation costs" action={<Button size="xs" disabled={readOnly} onClick={() => setExpenseOpen(true)}><Plus className="size-3" /> Add Expense</Button>} bodyClassName="p-0">
                <Table>
                  <TableHeader><TableRow><TableHead>Category</TableHead><TableHead className="text-right">Budget</TableHead><TableHead className="text-right">Actual</TableHead><TableHead>Status</TableHead></TableRow></TableHeader>
                  <TableBody>
                    {legalExpenses.map(e => (
                      <TableRow key={e.id}>
                        <TableCell className="text-xs font-medium">{e.category}</TableCell>
                        <TableCell className="text-right text-xs tabular-nums">{formatUsd(e.budget)}</TableCell>
                        <TableCell className="text-right text-xs font-semibold tabular-nums">{formatUsd(e.actual)}</TableCell>
                        <TableCell><StatusPill status={e.status} /></TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </PanelCard>
            </div>
          )}
        </div>
      </div>

      {/* Counsel Profile Sheet */}
      <Sheet open={Boolean(selectedCounsel)} onOpenChange={open => !open && setSelectedCounsel(null)}>
        <SheetContent className="w-full sm:max-w-md">
          {selectedCounsel && (
            <>
              <SheetHeader><SheetTitle>{selectedCounsel.firm}</SheetTitle><SheetDescription>{selectedCounsel.lawyer} · {selectedCounsel.barRef}</SheetDescription></SheetHeader>
              <div className="mt-4 space-y-2 rounded-xl border border-border/60 bg-background/60 p-3.5 text-xs">
                <p><span className="text-muted-foreground">Jurisdiction:</span> {selectedCounsel.jurisdiction}</p>
                <p><span className="text-muted-foreground">Practice Area:</span> {selectedCounsel.practice}</p>
                <p><span className="text-muted-foreground">Fee Arrangement:</span> {selectedCounsel.feeModel}</p>
                <p><span className="text-muted-foreground">Agreement Ref:</span> <span className="font-mono">{selectedCounsel.agreementRef}</span></p>
                <p><span className="text-muted-foreground">Conflict Check:</span> <StatusPill status={selectedCounsel.conflict} /></p>
                <p><span className="text-muted-foreground">Appointment Status:</span> <StatusPill status={selectedCounsel.status} /></p>
              </div>
            </>
          )}
        </SheetContent>
      </Sheet>

      {/* Dialogs */}
      <Dialog open={instOpen} onOpenChange={setInstOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader><DialogTitle>{legalAuthorised ? 'Create Legal Instruction' : 'Request Legal Authority'}</DialogTitle></DialogHeader>
          <div className="space-y-3">
            <Select value={inCounsel} onValueChange={setInCounsel}><SelectTrigger className="h-9 text-xs"><SelectValue /></SelectTrigger><SelectContent>{COUNSEL_DIR.map(c => <SelectItem key={c.id} value={c.firm} className="text-xs">{c.firm}</SelectItem>)}</SelectContent></Select>
            <Textarea value={inObj} onChange={e => setInObj(e.target.value)} placeholder="Legal objective & facts…" rows={3} className="text-xs" />
          </div>
          <DialogFooter><Button variant="outline" size="sm" onClick={() => setInstOpen(false)}>Cancel</Button><Button size="sm" onClick={() => {
            const id = `INS-${Math.floor(510 + Math.random() * 489)}`;
            setInstructions(prev => [{ id, caseId: selectedCaseId, counsel: inCounsel, objective: inObj.trim() || 'Legal feasibility review', status: legalAuthorised ? 'Submitted' : 'Authority Pending', created: new Date().toISOString().slice(0, 10) }, ...prev]);
            setInObj(''); setInstOpen(false);
            toast.success(legalAuthorised ? `Instruction ${id} submitted.` : `Authority request ${id} sent.`);
          }}>Submit</Button></DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={noticeOpen} onOpenChange={setNoticeOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader><DialogTitle>Prepare Legal Notice — {caseItem.id}</DialogTitle></DialogHeader>
          <div className="space-y-3">
            <Select value={ntCat} onValueChange={setNtCat}><SelectTrigger className="h-9 text-xs"><SelectValue /></SelectTrigger><SelectContent>{NOTICE_CATEGORIES.map(c => <SelectItem key={c} value={c} className="text-xs">{c}</SelectItem>)}</SelectContent></Select>
            <Input type="date" value={ntDue} onChange={e => setNtDue(e.target.value)} className="h-9 text-xs" />
          </div>
          <DialogFooter><Button variant="outline" size="sm" onClick={() => setNoticeOpen(false)}>Cancel</Button><Button size="sm" onClick={() => {
            const id = `NTC-${Math.floor(210 + Math.random() * 789)}`;
            setNotices(prev => [{ id, caseId: selectedCaseId, category: ntCat, jurisdiction: caseItem.jurisdiction, responseDue: ntDue, method: 'Registered Courier + Email', status: 'Pending Approval' }, ...prev]);
            setNoticeOpen(false);
            toast.success(`Notice ${id} queued for review.`);
          }}>Submit</Button></DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={hearingOpen} onOpenChange={setHearingOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader><DialogTitle>Register Court Proceeding / Hearing</DialogTitle></DialogHeader>
          <div className="space-y-3">
            <Input value={hrCourt} onChange={e => setHrCourt(e.target.value)} placeholder="Court / tribunal" className="h-9 text-xs" />
            <Input value={hrRef} onChange={e => setHrRef(e.target.value)} placeholder="Court case reference" className="h-9 font-mono text-xs" />
            <Input type="date" value={hrDate} onChange={e => setHrDate(e.target.value)} className="h-9 text-xs" />
          </div>
          <DialogFooter><Button variant="outline" size="sm" onClick={() => setHearingOpen(false)}>Cancel</Button><Button size="sm" onClick={() => {
            setProceedings(prev => [{ id: `LIT-${Math.floor(710 + Math.random() * 289)}`, caseId: selectedCaseId, court: hrCourt, ref: hrRef || 'PENDING', nextHearing: hrDate, counsel: 'Panel Counsel', status: 'Scheduled' }, ...prev]);
            setHrRef(''); setHearingOpen(false);
            toast.success('Proceeding / hearing added to calendar.');
          }}>Save</Button></DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={judgmentOpen} onOpenChange={setJudgmentOpen}>
        <DialogContent className="max-w-sm">
          <DialogHeader><DialogTitle>Register Judgment / Court Order</DialogTitle></DialogHeader>
          <Input type="number" value={jgAmt} onChange={e => setJgAmt(e.target.value)} placeholder="Awarded amount USD" className="h-9 text-xs tabular-nums" />
          <DialogFooter><Button variant="outline" size="sm" onClick={() => setJudgmentOpen(false)}>Cancel</Button><Button size="sm" onClick={() => {
            setJudgments(prev => [{ id: `JDG-${Math.floor(100 + Math.random() * 899)}`, caseId: selectedCaseId, court: hrCourt, amount: Number(jgAmt) || 0, appealDeadline: '2027-03-31', status: 'Pending Counsel Validation' }, ...prev]);
            setJudgmentOpen(false);
            toast.success('Judgment registered pending counsel validation.');
          }}>Register</Button></DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={expenseOpen} onOpenChange={setExpenseOpen}>
        <DialogContent className="max-w-sm">
          <DialogHeader><DialogTitle>Add Legal Expense</DialogTitle></DialogHeader>
          <div className="space-y-3">
            <Input value={exCat} onChange={e => setExCat(e.target.value)} className="h-9 text-xs" />
            <Input type="number" value={exAmt} onChange={e => setExAmt(e.target.value)} className="h-9 text-xs tabular-nums" />
          </div>
          <DialogFooter><Button variant="outline" size="sm" onClick={() => setExpenseOpen(false)}>Cancel</Button><Button size="sm" onClick={() => {
            setLegalExpenses(prev => [...prev, { id: `LEX-${Date.now()}`, caseId: selectedCaseId, category: exCat, budget: Number(exAmt) || 0, actual: 0, status: 'Pending Review' }]);
            setExpenseOpen(false);
            toast.success('Legal expense added.');
          }}>Save</Button></DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
