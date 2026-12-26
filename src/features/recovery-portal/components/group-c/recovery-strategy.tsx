import { useMemo, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { toast } from 'sonner';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  AlertTriangle,
  CheckCircle2,
  Compass,
  GitCompareArrows,
  ListChecks,
  Plus,
  RefreshCcw,
  ShieldAlert,
  ShieldCheck,
  TrendingUp,
  Users,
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
  CORE_CASES,
  formatUsd,
  isReadOnlyRole,
  makeAuditEvent,
  MANDATE_REFS,
  PARTNER_STAFF,
  type AuditEventRecord,
} from './group-c-data';

type StrTabId = 'portfolio' | 'compare' | 'actions' | 'resources' | 'forecast';

type StrategyTrack =
  | 'Voluntary Repayment'
  | 'Negotiated Settlement'
  | 'Structured Repayment'
  | 'Pre-Legal Notice'
  | 'Legal Enforcement'
  | 'Field Recovery'
  | 'Asset Recovery'
  | 'Liquidation Referral';

type ExecutionStatus =
  | 'Draft'
  | 'Awaiting Mandate Check'
  | 'Pending Approval'
  | 'Approved'
  | 'Active Execution'
  | 'On Track'
  | 'Behind Schedule'
  | 'Paused / Hold'
  | 'Reassessment Required'
  | 'Completed'
  | 'Superseded';

const STR_TABS: { id: StrTabId; label: string; icon: typeof Compass }[] = [
  { id: 'portfolio', label: 'Plans & Playbooks', icon: Compass },
  { id: 'compare', label: 'Compare Tracks', icon: GitCompareArrows },
  { id: 'actions', label: 'Action Plan', icon: ListChecks },
  { id: 'resources', label: 'Resources & Rules', icon: Users },
  { id: 'forecast', label: 'Forecast & Revisions', icon: TrendingUp },
];

const STRATEGY_PLAYBOOKS: { track: StrategyTrack; scopeKey: keyof (typeof MANDATE_REFS)[0]['authorisedScopes']; summary: string; typicalDays: string; steps: string[] }[] = [
  { track: 'Voluntary Repayment', scopeKey: 'softCollection', summary: 'Polite reminders & direct payment coordination', typicalDays: '15–30d', steps: ['Send balance confirmation statement', 'Agree payment date', 'Verify bank credit'] },
  { track: 'Negotiated Settlement', scopeKey: 'negotiation', summary: 'Discounted lump-sum or phased settlement', typicalDays: '20–45d', steps: ['Validate debtor counter-offer', 'Obtain BoldFi settlement approval', 'Execute settlement deed'] },
  { track: 'Structured Repayment', scopeKey: 'structuredRepayment', summary: 'Formal instalment schedule with triggers', typicalDays: '60–180d', steps: ['Assess monthly cash flow', 'Draft default-acceleration clause', 'Monitor each tranche'] },
  { track: 'Pre-Legal Notice', scopeKey: 'preLegalNotice', summary: 'Formal cure / statutory warning notice', typicalDays: '14–30d', steps: ['Audit evidence completeness', 'Confirm counsel wording', 'Issue tracked notice'] },
  { track: 'Legal Enforcement', scopeKey: 'legalEnforcement', summary: 'Litigation, winding-up or enforcement order', typicalDays: '90–240d', steps: ['Confirm mandate legal authority', 'Instruct approved panel counsel', 'Track filings & hearing'] },
  { track: 'Field Recovery', scopeKey: 'fieldRecovery', summary: 'On-site debtor contact & inspection visits', typicalDays: '10–30d', steps: ['Conduct safety & conduct brief', 'Log geotagged visit evidence', 'Submit inspection report'] },
  { track: 'Asset Recovery', scopeKey: 'assetRecovery', summary: 'Collateral verification & recovery coordination', typicalDays: '45–120d', steps: ['Confirm registered charge', 'Commission valuation', 'Coordinate lawful recovery'] },
  { track: 'Liquidation Referral', scopeKey: 'liquidationReferral', summary: 'Distressed referral for marketplace liquidation', typicalDays: '30–90d', steps: ['Verify referral eligibility', 'Build liquidation pack', 'Submit for BoldFi approval'] },
];

const COMPARE_MATRIX = [
  { dim: 'Expected Gross Recovery', voluntary: '$280K', negotiated: '$265K', structured: '$310K', legal: '$340K', liquidation: '$210K' },
  { dim: 'Indicative Duration', voluntary: '30 days', negotiated: '40 days', structured: '150 days', legal: '190 days', liquidation: '75 days' },
  { dim: 'Est. Partner & Legal Cost', voluntary: '$1.8K', negotiated: '$3.2K', structured: '$4.5K', legal: '$24.0K', liquidation: '$8.5K' },
  { dim: 'Net Expected Proceeds', voluntary: '$258K', negotiated: '$243K', structured: '$284K', legal: '$292K', liquidation: '$187K' },
  { dim: 'Mandate Auth. Required', voluntary: 'Standard', negotiated: 'Discount Approval', structured: 'Schedule Approval', legal: 'Separate Legal', liquidation: 'Separate Referral' },
  { dim: 'Debtor Relationship Impact', voluntary: 'Low', negotiated: 'Low–Moderate', structured: 'Low', legal: 'High / Adverse', liquidation: 'Terminal' },
  { dim: 'Key Execution Risk', voluntary: 'Stalling', negotiated: 'Walk-away', structured: 'Tranche default', legal: 'Court delay', liquidation: 'Haircut depth' },
];

const ESCALATION_RULES = [
  { level: 'Level 1 — Team Lead', triggers: ['No debtor response after 3 attempts', 'Minor missing commercial document', 'Task approaching due date (24h)'] },
  { level: 'Level 2 — Recovery Ops Manager', triggers: ['Missed instalment or broken promise-to-pay', 'SLA deadline breached', 'Unauthorised debtor contact complaint'] },
  { level: 'Level 3 — Legal & Compliance', triggers: ['Formal debtor balance dispute / offset', 'Suspected fraud or misrepresentation', 'Insolvency / winding-up filing detected'] },
  { level: 'Level 4 — BoldFi Authority', triggers: ['Discount settlement exceeding tolerance', 'Legal enforcement authorisation request', 'Liquidation referral / write-off recommendation'] },
];

const REASSESSMENT_TRIGGERS = [
  'Debtor missed payment commitment',
  'New financial distress signal detected',
  'Material asset or collateral update',
  'Dispute or counter-claim raised',
  'Mandate scope or authority changed',
  'Regulatory or court stay imposed',
  'Actual recovery below forecast (>20%)',
  'Cost budget exceeded (>15%)',
  'Timeline slipped past milestone threshold',
  'BoldFi instruction update',
];

const FORECAST_SERIES = [
  { month: 'M1', expected: 45, actual: 45, netForecast: 41 },
  { month: 'M2', expected: 110, actual: 95, netForecast: 98 },
  { month: 'M3', expected: 185, actual: 140, netForecast: 168 },
  { month: 'M4', expected: 255, actual: 0, netForecast: 230 },
  { month: 'M5', expected: 315, actual: 0, netForecast: 282 },
  { month: 'M6', expected: 340, actual: 0, netForecast: 298 },
];

interface StrategyPlan {
  id: string;
  version: string;
  caseId: string;
  mandateId: string;
  track: StrategyTrack;
  targetAmount: number;
  targetDate: string;
  manager: string;
  rationale: string;
  withinMandate: boolean;
  status: ExecutionStatus;
}

interface ActionItem {
  id: string;
  strategyId: string;
  category: string;
  title: string;
  owner: string;
  startDate: string;
  dueDate: string;
  priority: 'Critical' | 'High' | 'Medium';
  evidenceRequired: string;
  done: boolean;
}

interface ResourceAlloc {
  id: string;
  type: string;
  name: string;
  workload: string;
  jurisdiction: string;
  costEstimate: string;
  authorised: boolean;
}

const INITIAL_STRATEGIES: StrategyPlan[] = [
  { id: 'STR-2026-01', version: 'v1.2', caseId: 'RC-2026-0124', mandateId: 'MND-KE-041', track: 'Pre-Legal Notice', targetAmount: 360000, targetDate: '2027-02-28', manager: 'S. Wanjiku', rationale: 'Issue tracked statutory demand with settlement fallback based on MPSR charge.', withinMandate: true, status: 'Active Execution' },
  { id: 'STR-2026-02', version: 'v1.0', caseId: 'RC-2026-0129', mandateId: 'MND-NG-019', track: 'Structured Repayment', targetAmount: 285000, targetDate: '2027-03-15', manager: 'T. Balogun', rationale: '3-tranche instalment plan matched to haulage cash flows.', withinMandate: true, status: 'On Track' },
  { id: 'STR-2026-03', version: 'v1.0', caseId: 'RC-2026-0134', mandateId: 'MND-GH-012', track: 'Liquidation Referral', targetAmount: 420000, targetDate: '2027-04-01', manager: 'K. Mensah', rationale: 'Distressed exposure with unresolved demurrage counter-claim.', withinMandate: true, status: 'Pending Approval' },
];

const INITIAL_ACTIONS: ActionItem[] = [
  { id: 'ACT-1', strategyId: 'STR-2026-01', category: 'Evidence Check', title: 'Refresh Kenya MPSR registry extract', owner: 'L. Njoroge', startDate: '2026-12-26', dueDate: '2026-12-28', priority: 'High', evidenceRequired: 'Updated PDF extract', done: true },
  { id: 'ACT-2', strategyId: 'STR-2026-01', category: 'Legal Coordination', title: 'Approve statutory demand draft with panel counsel', owner: 'L. Njoroge', startDate: '2026-12-27', dueDate: '2026-12-29', priority: 'Critical', evidenceRequired: 'Signed approval memo', done: false },
  { id: 'ACT-3', strategyId: 'STR-2026-01', category: 'Debtor Engagement', title: 'Deliver tracked statutory demand & cure window notice', owner: 'S. Wanjiku', startDate: '2026-12-30', dueDate: '2027-01-02', priority: 'Critical', evidenceRequired: 'Courier POD receipt', done: false },
  { id: 'ACT-4', strategyId: 'STR-2026-01', category: 'Settlement Prep', title: 'Prepare fallback 4-month restructuring term sheet', owner: 'A. Kamara', startDate: '2027-01-03', dueDate: '2027-01-10', priority: 'Medium', evidenceRequired: 'Draft term sheet', done: false },
  { id: 'ACT-5', strategyId: 'STR-2026-01', category: 'Escalation Review', title: 'Evaluate debtor response & recommend enforcement if uncured', owner: 'S. Wanjiku', startDate: '2027-01-15', dueDate: '2027-01-18', priority: 'High', evidenceRequired: 'Decision brief', done: false },
];

const INITIAL_RESOURCES: ResourceAlloc[] = [
  { id: 'RES-1', type: 'Case Manager', name: 'S. Wanjiku', workload: '14 / 20 cases', jurisdiction: 'Kenya', costEstimate: 'Included', authorised: true },
  { id: 'RES-2', type: 'Legal Recovery Officer', name: 'L. Njoroge', workload: '10 / 14 cases', jurisdiction: 'Kenya', costEstimate: 'Included', authorised: true },
  { id: 'RES-3', type: 'External Panel Counsel', name: 'Nairobi Commercial Chambers', workload: 'Approved Panel', jurisdiction: 'Kenya', costEstimate: '$3,500 est.', authorised: true },
  { id: 'RES-4', type: 'Field Recovery Agent', name: 'D. Ochieng', workload: '13 / 16 cases', jurisdiction: 'Kenya', costEstimate: '$800 / visit', authorised: true },
];

export function RecoveryStrategyModule({
  activeRole,
}: {
  activeRole?: RoleId;
}) {
  const reduced = useReducedMotion();
  const readOnly = isReadOnlyRole(activeRole);

  const [activeTab, setActiveTab] = useState<StrTabId>('portfolio');
  const [strategies, setStrategies] = useState<StrategyPlan[]>(INITIAL_STRATEGIES);
  const [selectedId, setSelectedId] = useState(INITIAL_STRATEGIES[0].id);
  const [actions, setActions] = useState<ActionItem[]>(INITIAL_ACTIONS);
  const [resources, setResources] = useState<ResourceAlloc[]>(INITIAL_RESOURCES);
  const [compareNote, setCompareNote] = useState(
    'Recommended: Pre-Legal Notice with structured repayment fallback — balances speed, cost discipline, and strong evidence position.',
  );

  // History
  const [history, setHistory] = useState([
    { version: 'v1.2', date: '2026-12-26', actor: 'S. Wanjiku', summary: 'Aligned demand notice target with refreshed MPSR charge.', status: 'Active' },
    { version: 'v1.1', date: '2026-12-01', actor: 'Ops Manager', summary: 'Approved pre-legal cost ceiling ($3,500).', status: 'Superseded' },
    { version: 'v1.0', date: '2026-11-12', actor: 'S. Wanjiku', summary: 'Initial strategy draft following recovery assessment.', status: 'Superseded' },
  ]);

  const [auditLog, setAuditLog] = useState<AuditEventRecord[]>([
    makeAuditEvent({
      actor: 'S. Wanjiku',
      module: 'Recovery Strategy',
      action: 'Strategy Active',
      reference: 'STR-2026-01',
      detail: 'Pre-Legal Notice plan active for RC-2026-0124 within MND-KE-041 scope.',
    }),
  ]);

  // Dialogs
  const [createOpen, setCreateOpen] = useState(false);
  const [actionOpen, setActionOpen] = useState(false);
  const [resourceOpen, setResourceOpen] = useState(false);
  const [reassessOpen, setReassessOpen] = useState(false);

  // Create Strategy form
  const [newCaseId, setNewCaseId] = useState(CORE_CASES[1].id);
  const [newTrack, setNewTrack] = useState<StrategyTrack>('Legal Enforcement');
  const [newTargetAmt, setNewTargetAmt] = useState('250000');
  const [newTargetDate, setNewTargetDate] = useState('2027-04-30');
  const [newRationale, setNewRationale] = useState('');

  // Add Action form
  const [actCat, setActCat] = useState('Debtor Engagement');
  const [actTitle, setActTitle] = useState('');
  const [actOwner, setActOwner] = useState('A. Kamara');
  const [actDue, setActDue] = useState('2027-01-12');
  const [actPriority, setActPriority] = useState<ActionItem['priority']>('High');

  // Assign Resource form
  const [resType, setResType] = useState('Recovery Officer');
  const [resName, setResName] = useState(PARTNER_STAFF[0].name);
  const [resCost, setResCost] = useState('Included');

  // Reassessment form
  const [reTrigger, setReTrigger] = useState(REASSESSMENT_TRIGGERS[0]);
  const [reNote, setReNote] = useState('');
  const [reTargetAmt, setReTargetAmt] = useState('320000');

  const selectedStrategy = strategies.find(s => s.id === selectedId) ?? strategies[0];
  const selectedCaseForNew = CORE_CASES.find(c => c.id === newCaseId) ?? CORE_CASES[0];
  const mandateForNew = MANDATE_REFS.find(m => m.id === selectedCaseForNew.mandateId);
  const playbookForNew = STRATEGY_PLAYBOOKS.find(p => p.track === newTrack)!;
  const newWithinMandate = Boolean(mandateForNew?.authorisedScopes[playbookForNew.scopeKey]);

  const completedActions = actions.filter(a => a.done).length;

  const pushAudit = (action: string, ref: string, detail: string) => {
    setAuditLog(prev => [
      makeAuditEvent({ role: activeRole, module: 'Recovery Strategy', action, reference: ref, detail }),
      ...prev,
    ]);
  };

  const handleCreateStrategy = (e: React.FormEvent) => {
    e.preventDefault();
    const id = `STR-2026-${Math.floor(10 + Math.random() * 89)}`;
    const plan: StrategyPlan = {
      id,
      version: 'v1.0',
      caseId: newCaseId,
      mandateId: selectedCaseForNew.mandateId,
      track: newTrack,
      targetAmount: Number(newTargetAmt) || 0,
      targetDate: newTargetDate,
      manager: 'S. Wanjiku',
      rationale: newRationale.trim() || playbookForNew.summary,
      withinMandate: newWithinMandate,
      status: newWithinMandate ? 'Pending Approval' : 'Awaiting Mandate Check',
    };
    setStrategies(prev => [plan, ...prev]);
    setSelectedId(id);
    pushAudit(
      newWithinMandate ? 'Strategy Initiated' : 'Authority Request Triggered',
      id,
      newWithinMandate
        ? `${newTrack} created for ${newCaseId} (within ${plan.mandateId} scope).`
        : `${newTrack} exceeds ${plan.mandateId} scope — routed for BoldFi authority approval.`,
    );
    setCreateOpen(false);
    setNewRationale('');
    toast.success(
      newWithinMandate
        ? `Strategy ${id} created for approval.`
        : `Out-of-scope track flagged: ${id} routed as an Authority Request.`,
    );
  };

  const handleReassess = (e: React.FormEvent) => {
    e.preventDefault();
    const nextVer = `v1.${history.length}`;
    setHistory(prev => [
      { version: nextVer, date: new Date().toISOString().slice(0, 10), actor: 'S. Wanjiku', summary: `${reTrigger} — target adjusted to ${formatUsd(Number(reTargetAmt) || 0)}. ${reNote}`, status: 'Active' },
      ...prev.map(h => ({ ...h, status: 'Superseded' })),
    ]);
    setStrategies(prev =>
      prev.map(s => (s.id === selectedStrategy.id ? { ...s, version: nextVer, targetAmount: Number(reTargetAmt) || s.targetAmount } : s)),
    );
    pushAudit('Strategy Reassessed', selectedStrategy.id, `New version ${nextVer} (${reTrigger}). Previous version preserved.`);
    setReassessOpen(false);
    setReNote('');
    toast.success(`Strategy updated to ${nextVer}; prior version preserved.`);
  };

  return (
    <div className={OVERVIEW_UI.shell}>
      <ModuleHero
        title="Recovery Strategy & Execution Planning"
        description="Mandate-validated strategy tracks, 8 operational playbooks, 7-dimension comparison matrix, action plan builder, resource allocation, escalation rules, and forecast tracking."
        actions={
          <>
            <Select value={selectedId} onValueChange={setSelectedId}>
              <SelectTrigger className="h-8 w-64 bg-background/80 text-xs font-medium"><SelectValue /></SelectTrigger>
              <SelectContent>
                {strategies.map(s => (
                  <SelectItem key={s.id} value={s.id} className="text-xs">
                    {s.id} · {s.caseId} ({s.version})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Button size="sm" variant="outline" disabled={readOnly} className="h-8 gap-1 bg-background/80 text-xs" onClick={() => setReassessOpen(true)}>
              <RefreshCcw className="size-3.5" /> Reassess
            </Button>
            <Button size="sm" disabled={readOnly} className="h-8 gap-1 text-xs shadow-sm" onClick={() => setCreateOpen(true)}>
              <Plus className="size-3.5" /> Initiate Strategy
            </Button>
          </>
        }
        notice={
          <div className="flex items-start gap-2.5 text-xs text-muted-foreground">
            <ShieldCheck className="mt-0.5 size-4 shrink-0 text-primary" />
            <p className="leading-relaxed">
              <span className="font-semibold text-foreground">Mandate Boundary Enforcement:</span> Strategies cannot grant new legal, settlement, or liquidation authority. Out-of-scope tracks automatically route as Authority Requests to BoldFi.
            </p>
          </div>
        }
      />

      <ModuleScopeStrip>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5 xl:grid-cols-9">
          {[
            { label: 'Active Plans', value: strategies.length },
            { label: 'Selected Track', value: selectedStrategy.track.split(' ')[0] },
            { label: 'Version', value: selectedStrategy.version },
            { label: 'Target Amount', value: formatUsd(selectedStrategy.targetAmount) },
            { label: 'Mandate Check', value: selectedStrategy.withinMandate ? 'Pass' : 'Auth Req.' },
            { label: 'Actions Done', value: `${completedActions}/${actions.length}` },
            { label: 'Resources', value: resources.length },
            { label: 'Target Date', value: selectedStrategy.targetDate.slice(5) },
            { label: 'Status', value: selectedStrategy.status.split(' ')[0] },
          ].map(k => (
            <div key={k.label} className="glass-card rounded-2xl border p-3">
              <p className="truncate text-[10px] font-semibold tracking-[0.06em] text-muted-foreground uppercase">{k.label}</p>
              <p className="mt-1 truncate text-base font-semibold tabular-nums">{k.value}</p>
            </div>
          ))}
        </div>
      </ModuleScopeStrip>

      <div className={OVERVIEW_UI.tabsShell}>
        <ModuleTabBar
          tabs={STR_TABS}
          activeId={activeTab}
          onChange={setActiveTab}
          layoutId="rsp-tab-pill"
        />
        <div className={OVERVIEW_UI.tabBody}>

      {/* ============ PLANS & PLAYBOOKS TAB ============ */}
      {activeTab === 'portfolio' && (
        <div className="flex flex-col gap-5">
          <Card className="gap-0 overflow-hidden rounded-2xl border border-border/70 py-0">
            <div className="border-b border-border/60 px-5 py-3.5">
              <h3 className="text-sm font-semibold">Strategy Portfolio</h3>
              <p className="text-xs text-muted-foreground">Authorised execution plans linked to cases and mandates</p>
            </div>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Strategy / Version</TableHead>
                    <TableHead>Case / Mandate</TableHead>
                    <TableHead>Track</TableHead>
                    <TableHead className="text-right">Target</TableHead>
                    <TableHead>Mandate Check</TableHead>
                    <TableHead>Execution Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {strategies.map(s => (
                    <TableRow key={s.id} onClick={() => setSelectedId(s.id)} className={cn('cursor-pointer', s.id === selectedId && 'bg-primary/[0.04]')}>
                      <TableCell className="font-mono text-xs font-semibold text-primary">{s.id} ({s.version})</TableCell>
                      <TableCell className="font-mono text-[11px]">{s.caseId} · {s.mandateId}</TableCell>
                      <TableCell className="text-xs font-medium">{s.track}</TableCell>
                      <TableCell className="text-right text-xs font-bold tabular-nums">{formatUsd(s.targetAmount)}</TableCell>
                      <TableCell>
                        <Badge variant="outline" className={s.withinMandate ? 'border-success/30 text-success' : 'border-warning/30 text-warning'}>
                          {s.withinMandate ? 'Within Mandate' : 'Auth. Request'}
                        </Badge>
                      </TableCell>
                      <TableCell><Badge variant="secondary" className="text-[10.5px]">{s.status}</Badge></TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </Card>

          <div>
            <h3 className="mb-3 text-sm font-semibold">8 Standard Recovery Strategy Playbooks</h3>
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-4">
              {STRATEGY_PLAYBOOKS.map(pb => (
                <Card key={pb.track} className="gap-2 rounded-2xl border border-border/70 p-4">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-semibold">{pb.track}</p>
                    <Badge variant="outline" className="text-[10px]">{pb.typicalDays}</Badge>
                  </div>
                  <p className="text-[11px] text-muted-foreground">{pb.summary}</p>
                  <ul className="space-y-1 pt-1 text-[11px]">
                    {pb.steps.map(st => (
                      <li key={st} className="flex items-start gap-1.5">
                        <CheckCircle2 className="mt-0.5 size-3 shrink-0 text-primary" />
                        <span>{st}</span>
                      </li>
                    ))}
                  </ul>
                </Card>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ============ COMPARE TRACKS TAB ============ */}
      {activeTab === 'compare' && (
        <Card className="gap-4 rounded-2xl border border-border/70 p-5">
          <div>
            <h3 className="text-sm font-semibold">7-Dimension Strategy Comparison</h3>
            <p className="text-xs text-muted-foreground">Structured trade-off matrix for {selectedStrategy.caseId}</p>
          </div>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Dimension</TableHead>
                  <TableHead>Voluntary</TableHead>
                  <TableHead>Negotiated</TableHead>
                  <TableHead>Structured</TableHead>
                  <TableHead>Legal</TableHead>
                  <TableHead>Liquidation</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {COMPARE_MATRIX.map(r => (
                  <TableRow key={r.dim}>
                    <TableCell className="text-xs font-semibold">{r.dim}</TableCell>
                    <TableCell className="text-xs">{r.voluntary}</TableCell>
                    <TableCell className="text-xs">{r.negotiated}</TableCell>
                    <TableCell className="text-xs">{r.structured}</TableCell>
                    <TableCell className="text-xs">{r.legal}</TableCell>
                    <TableCell className="text-xs">{r.liquidation}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs">Reasoned Recommendation Note</Label>
            <Textarea value={compareNote} onChange={e => setCompareNote(e.target.value)} disabled={readOnly} rows={2} className="text-xs" />
          </div>
        </Card>
      )}

      {/* ============ ACTION PLAN TAB ============ */}
      {activeTab === 'actions' && (
        <Card className="gap-0 overflow-hidden rounded-2xl border border-border/70 py-0">
          <div className="flex items-center justify-between border-b border-border/60 px-5 py-3.5">
            <div>
              <h3 className="text-sm font-semibold">Execution Action Plan — {selectedStrategy.id}</h3>
              <p className="text-xs text-muted-foreground">{completedActions} of {actions.length} steps completed</p>
            </div>
            <Button size="xs" disabled={readOnly} onClick={() => setActionOpen(true)} className="gap-1">
              <Plus className="size-3" /> Add Action
            </Button>
          </div>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Action Step</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead>Owner</TableHead>
                  <TableHead>Window</TableHead>
                  <TableHead>Required Evidence</TableHead>
                  <TableHead>Priority</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {actions.map(a => (
                  <TableRow key={a.id}>
                    <TableCell>
                      <label className="flex cursor-pointer items-center gap-2 text-xs">
                        <Checkbox
                          checked={a.done}
                          disabled={readOnly}
                          onCheckedChange={v => setActions(prev => prev.map(x => (x.id === a.id ? { ...x, done: Boolean(v) } : x)))}
                        />
                        <span className={cn(a.done && 'line-through text-muted-foreground')}>{a.title}</span>
                      </label>
                    </TableCell>
                    <TableCell className="text-xs">{a.category}</TableCell>
                    <TableCell className="text-xs">{a.owner}</TableCell>
                    <TableCell className="whitespace-nowrap text-[11px] tabular-nums text-muted-foreground">{a.startDate} → {a.dueDate}</TableCell>
                    <TableCell className="text-xs text-muted-foreground">{a.evidenceRequired}</TableCell>
                    <TableCell><Badge variant="outline" className="text-[10.5px]">{a.priority}</Badge></TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </Card>
      )}

      {/* ============ RESOURCES & RULES TAB ============ */}
      {activeTab === 'resources' && (
        <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
          <Card className="gap-0 overflow-hidden rounded-2xl border border-border/70 py-0">
            <div className="flex items-center justify-between border-b border-border/60 px-5 py-3.5">
              <div>
                <h3 className="text-sm font-semibold">Allocated Resources</h3>
                <p className="text-xs text-muted-foreground">Workload, jurisdiction, cost & mandate checks</p>
              </div>
              <Button size="xs" disabled={readOnly} onClick={() => setResourceOpen(true)} className="gap-1">
                <Plus className="size-3" /> Assign Resource
              </Button>
            </div>
            <div className="divide-y divide-border/60">
              {resources.map(r => (
                <div key={r.id} className="flex items-center justify-between gap-3 px-5 py-3 text-xs">
                  <div>
                    <p className="font-semibold">{r.name}</p>
                    <p className="text-[10.5px] text-muted-foreground">{r.type} · {r.jurisdiction} · {r.workload}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-medium">{r.costEstimate}</p>
                    <Badge variant="outline" className="mt-0.5 border-success/30 text-[9.5px] text-success">Authorised</Badge>
                  </div>
                </div>
              ))}
            </div>
          </Card>

          <Card className="gap-3 rounded-2xl border border-border/70 p-5">
            <div className="flex items-center gap-2">
              <AlertTriangle className="size-4 text-warning" />
              <h3 className="text-sm font-semibold">4-Level Escalation Rules (12 Triggers)</h3>
            </div>
            <div className="space-y-2.5">
              {ESCALATION_RULES.map(rule => (
                <div key={rule.level} className="rounded-xl border border-border/60 p-3 text-xs">
                  <p className="font-semibold">{rule.level}</p>
                  <ul className="mt-1 space-y-0.5 text-[11px] text-muted-foreground">
                    {rule.triggers.map(t => <li key={t}>• {t}</li>)}
                  </ul>
                </div>
              ))}
            </div>
          </Card>
        </div>
      )}

      {/* ============ FORECAST & REVISIONS TAB ============ */}
      {activeTab === 'forecast' && (
        <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">
          <Card className="gap-3 rounded-2xl border border-border/70 p-5 xl:col-span-2">
            <div>
              <h3 className="text-sm font-semibold">Expected vs Actual Recovery Forecast ($K)</h3>
              <p className="text-xs text-muted-foreground">Cumulative gross target, net after cost/commission, and verified actuals</p>
            </div>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={FORECAST_SERIES} margin={{ top: 10, right: 12, left: -12, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
                  <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                  <YAxis tickFormatter={v => `$${v}K`} tick={{ fontSize: 10 }} />
                  <Tooltip formatter={v => `$${v}K`} />
                  <Area type="monotone" dataKey="expected" name="Gross Target" stroke="#0052ff" fill="#0052ff" fillOpacity={0.12} strokeWidth={2} />
                  <Area type="monotone" dataKey="netForecast" name="Net Forecast" stroke="#10b981" fill="#10b981" fillOpacity={0.1} strokeWidth={2} />
                  <Area type="monotone" dataKey="actual" name="Verified Actual" stroke="#7c3aed" fill="#7c3aed" fillOpacity={0.15} strokeWidth={2} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </Card>

          <Card className="gap-3 rounded-2xl border border-border/70 p-5">
            <h3 className="text-sm font-semibold">Strategy Version History</h3>
            <div className="space-y-2">
              {history.map(h => (
                <div key={h.version} className="rounded-xl border border-border/60 p-3 text-xs">
                  <div className="flex justify-between">
                    <span className="font-mono font-semibold text-primary">{h.version}</span>
                    <Badge variant="outline" className="text-[10px]">{h.status}</Badge>
                  </div>
                  <p className="mt-1">{h.summary}</p>
                  <p className="mt-0.5 text-[10.5px] text-muted-foreground">{h.actor} · {h.date}</p>
                </div>
              ))}
            </div>
            <div className="space-y-1.5 pt-2">
              <p className="text-xs font-semibold">Recent Strategy Audit</p>
              {auditLog.slice(0, 3).map(a => (
                <p key={a.id} className="text-[11px] text-muted-foreground">
                  <span className="font-medium text-foreground">{a.action}:</span> {a.detail}
                </p>
              ))}
            </div>
          </Card>
        </div>
      )}

      {/* ============ DIALOGS ============ */}
      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Initiate Recovery Strategy</DialogTitle>
            <DialogDescription>Real-time mandate scope validation runs automatically before creation.</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleCreateStrategy} className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label className="text-xs">Case</Label>
                <Select value={newCaseId} onValueChange={setNewCaseId}>
                  <SelectTrigger className="h-9 text-xs"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {CORE_CASES.map(c => <SelectItem key={c.id} value={c.id} className="text-xs">{c.id} ({c.mandateId})</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1">
                <Label className="text-xs">Strategy Track</Label>
                <Select value={newTrack} onValueChange={v => setNewTrack(v as StrategyTrack)}>
                  <SelectTrigger className="h-9 text-xs"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {STRATEGY_PLAYBOOKS.map(p => <SelectItem key={p.track} value={p.track} className="text-xs">{p.track}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className={cn('rounded-xl border p-3 text-xs', newWithinMandate ? 'border-success/30 bg-success/5 text-success' : 'border-warning/30 bg-warning/5 text-warning')}>
              <p className="flex items-center gap-1.5 font-semibold">
                {newWithinMandate ? <ShieldCheck className="size-4" /> : <ShieldAlert className="size-4" />}
                {newWithinMandate
                  ? `${newTrack} is authorised under ${selectedCaseForNew.mandateId}.`
                  : `${newTrack} is NOT authorised under ${selectedCaseForNew.mandateId} — will route as an Authority Request.`}
              </p>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label className="text-xs">Target Recovery (USD)</Label>
                <Input type="number" value={newTargetAmt} onChange={e => setNewTargetAmt(e.target.value)} className="h-9 text-xs tabular-nums" />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">Target Date</Label>
                <Input type="date" value={newTargetDate} onChange={e => setNewTargetDate(e.target.value)} className="h-9 text-xs" />
              </div>
            </div>
            <Textarea value={newRationale} onChange={e => setNewRationale(e.target.value)} placeholder="Strategy rationale…" rows={2} className="text-xs" />
            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" size="sm" onClick={() => setCreateOpen(false)}>Cancel</Button>
              <Button type="submit" size="sm">{newWithinMandate ? 'Create Strategy' : 'Submit Authority Request'}</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={actionOpen} onOpenChange={setActionOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader><DialogTitle>Add Action Step</DialogTitle></DialogHeader>
          <form
            className="space-y-3"
            onSubmit={e => {
              e.preventDefault();
              if (!actTitle.trim()) return;
              setActions(prev => [
                ...prev,
                { id: `ACT-${Date.now()}`, strategyId: selectedStrategy.id, category: actCat, title: actTitle.trim(), owner: actOwner, startDate: '2026-12-27', dueDate: actDue, priority: actPriority, evidenceRequired: 'Completion note', done: false },
              ]);
              setActTitle(''); setActionOpen(false);
              toast.success('Action step added.');
            }}
          >
            <Input value={actCat} onChange={e => setActCat(e.target.value)} placeholder="Category" className="h-9 text-xs" />
            <Input value={actTitle} onChange={e => setActTitle(e.target.value)} placeholder="Action description…" className="h-9 text-xs" />
            <div className="grid grid-cols-3 gap-2">
              <Select value={actOwner} onValueChange={setActOwner}>
                <SelectTrigger className="h-9 text-xs"><SelectValue /></SelectTrigger>
                <SelectContent>{PARTNER_STAFF.map(s => <SelectItem key={s.name} value={s.name} className="text-xs">{s.name}</SelectItem>)}</SelectContent>
              </Select>
              <Input type="date" value={actDue} onChange={e => setActDue(e.target.value)} className="h-9 text-xs" />
              <Select value={actPriority} onValueChange={v => setActPriority(v as ActionItem['priority'])}>
                <SelectTrigger className="h-9 text-xs"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="Critical" className="text-xs">Critical</SelectItem>
                  <SelectItem value="High" className="text-xs">High</SelectItem>
                  <SelectItem value="Medium" className="text-xs">Medium</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" size="sm" onClick={() => setActionOpen(false)}>Cancel</Button>
              <Button type="submit" size="sm">Add Action</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={resourceOpen} onOpenChange={setResourceOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader><DialogTitle>Assign Strategy Resource</DialogTitle></DialogHeader>
          <form
            className="space-y-3"
            onSubmit={e => {
              e.preventDefault();
              setResources(prev => [...prev, { id: `RES-${Date.now()}`, type: resType, name: resName, workload: 'Checked — Available', jurisdiction: 'Kenya', costEstimate: resCost, authorised: true }]);
              setResourceOpen(false);
              toast.success('Resource assigned.');
            }}
          >
            <Select value={resType} onValueChange={setResType}>
              <SelectTrigger className="h-9 text-xs"><SelectValue /></SelectTrigger>
              <SelectContent>
                {['Case Manager', 'Recovery Officer', 'Investigation Specialist', 'Field Recovery Agent', 'Legal Recovery Officer', 'External Panel Counsel', 'Valuation Specialist', 'Liquidation Specialist'].map(t => (
                  <SelectItem key={t} value={t} className="text-xs">{t}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={resName} onValueChange={setResName}>
              <SelectTrigger className="h-9 text-xs"><SelectValue /></SelectTrigger>
              <SelectContent>{PARTNER_STAFF.map(s => <SelectItem key={s.name} value={s.name} className="text-xs">{s.name} ({s.jurisdiction})</SelectItem>)}</SelectContent>
            </Select>
            <Input value={resCost} onChange={e => setResCost(e.target.value)} placeholder="Cost estimate" className="h-9 text-xs" />
            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" size="sm" onClick={() => setResourceOpen(false)}>Cancel</Button>
              <Button type="submit" size="sm">Assign</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={reassessOpen} onOpenChange={setReassessOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Reassess Strategy — {selectedStrategy.id}</DialogTitle>
            <DialogDescription>Creates a new strategy version while preserving the prior version in history.</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleReassess} className="space-y-3">
            <Select value={reTrigger} onValueChange={setReTrigger}>
              <SelectTrigger className="h-9 text-xs"><SelectValue /></SelectTrigger>
              <SelectContent>{REASSESSMENT_TRIGGERS.map(t => <SelectItem key={t} value={t} className="text-xs">{t}</SelectItem>)}</SelectContent>
            </Select>
            <Input type="number" value={reTargetAmt} onChange={e => setReTargetAmt(e.target.value)} placeholder="Revised target USD" className="h-9 text-xs tabular-nums" />
            <Textarea value={reNote} onChange={e => setReNote(e.target.value)} placeholder="Reason for revision…" rows={3} className="text-xs" />
            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" size="sm" onClick={() => setReassessOpen(false)}>Cancel</Button>
              <Button type="submit" size="sm">Publish Revised Version</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
        </div>
      </div>
    </div>
  );
}
