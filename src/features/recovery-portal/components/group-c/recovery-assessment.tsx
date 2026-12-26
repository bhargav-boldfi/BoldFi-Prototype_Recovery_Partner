import { useMemo, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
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
  Calculator,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  FileBarChart2,
  Plus,
  Scale,
  ShieldAlert,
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
import { Progress } from '@/components/ui/progress';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Slider } from '@/components/ui/slider';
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
  type AuditEventRecord,
} from './group-c-data';

type AsmTabId = 'capacity' | 'quality' | 'probability' | 'costs' | 'viability';

const ASM_TABS: { id: AsmTabId; label: string; icon: typeof Calculator }[] = [
  { id: 'capacity', label: 'Claim & Capacity', icon: Calculator },
  { id: 'quality', label: 'Quality & Risk', icon: Scale },
  { id: 'probability', label: 'Probability & EV', icon: FileBarChart2 },
  { id: 'costs', label: 'Costs & Timeline', icon: Clock },
  { id: 'viability', label: 'Viability & Approval', icon: ClipboardCheck },
];

const WILLINGNESS_OUTCOMES = [
  'Cooperative — Voluntary Repayment',
  'Willing — Needs Restructuring',
  'Conditionally Willing — Dispute Pending',
  'Slow / Evasive Communication',
  'Unresponsive',
  'Refusal to Pay',
  'Hostile / Litigious Posture',
];

const LEGAL_OUTCOMES = [
  'Enforceable — Clear Title & Documentation',
  'Enforceable — Minor Evidence Gaps',
  'Conditional — Partial Dispute Pending',
  'Requires Counsel Legal Opinion',
  'Enforcement Restricted by Stay / Moratorium',
  'Weak / Unenforceable — Escalate to BoldFi',
];

const VIABILITY_RECOMMENDATIONS = [
  'Proceed — Amicable Collection',
  'Proceed — Structured Repayment Plan',
  'Proceed — Negotiated Discount Settlement',
  'Proceed — Field Recovery Intervention',
  'Proceed — Pre-Legal Demand Notice',
  'Escalate — Legal Enforcement (Authorisation Req.)',
  'Refer — Liquidation Assessment',
  'Hold — Resolve Dispute / Evidence Gap',
  'Recommend — Write-off / Non-Viable',
];

const QUALITY_DIMENSIONS = [
  { dim: 'Executed commercial contract on file', status: 'Strong', note: 'Verified signature' },
  { dim: 'Purchase order / amendment match', status: 'Strong', note: 'Values reconciled' },
  { dim: 'Proof of shipment & dispatch', status: 'Strong', note: 'Waybill logged' },
  { dim: 'Signed Delivery Note / GRN', status: 'Strong', note: 'Zero short-weight' },
  { dim: 'Debtor balance acknowledgement', status: 'Moderate', note: 'ERP log confirmed' },
  { dim: 'Invoice validity & tax compliance', status: 'Strong', note: 'E-invoice matched' },
  { dim: 'Absence of unresolved disputes', status: 'Strong', note: 'No formal offset' },
  { dim: 'Assignment / DRR title chain', status: 'Strong', note: 'Verified on ledger' },
  { dim: 'Limitation period headroom', status: 'Strong', note: '> 4 years remaining' },
  { dim: 'Collateral perfection validity', status: 'Moderate', note: 'Registry refresh due' },
];

const TIMELINE_MILESTONES = [
  { phase: 'Finalise evidence pack & registry refresh', days: 5 },
  { phase: 'Formal pre-legal / demand notice issuance', days: 10 },
  { phase: 'Debtor cure / negotiation window', days: 21 },
  { phase: 'Settlement agreement or restructuring approval', days: 30 },
  { phase: 'Field collateral verification (if required)', days: 38 },
  { phase: 'Legal enforcement filing (if authorised)', days: 55 },
  { phase: 'Court / mediation hearing milestone', days: 95 },
  { phase: 'First verified tranche collection', days: 110 },
  { phase: 'Full proceeds reconciliation & commission', days: 130 },
  { phase: 'Final outcome report & case closure', days: 145 },
];

interface CostItem {
  id: string;
  category: string;
  estimated: number;
  approved: number;
  actual: number;
  recoverable: boolean;
}

const INITIAL_COSTS: CostItem[] = [
  { id: 'CST-1', category: 'Investigation & Registry Searches', estimated: 1200, approved: 1200, actual: 980, recoverable: true },
  { id: 'CST-2', category: 'Credit Bureau & Asset Tracing', estimated: 850, approved: 850, actual: 850, recoverable: true },
  { id: 'CST-3', category: 'Field Visits & Site Inspection', estimated: 1600, approved: 1400, actual: 720, recoverable: true },
  { id: 'CST-4', category: 'Pre-Legal Notice & Counsel Review', estimated: 3500, approved: 3500, actual: 0, recoverable: true },
  { id: 'CST-5', category: 'Court Filing & Enforcement Fees', estimated: 9500, approved: 0, actual: 0, recoverable: true },
  { id: 'CST-6', category: 'External Counsel Retainer', estimated: 12000, approved: 0, actual: 0, recoverable: false },
  { id: 'CST-7', category: 'Collateral Valuation / Assay', estimated: 2200, approved: 0, actual: 0, recoverable: true },
  { id: 'CST-8', category: 'Translation & Notarisation', estimated: 400, approved: 400, actual: 0, recoverable: true },
  { id: 'CST-9', category: 'Courier & Statutory Service', estimated: 350, approved: 350, actual: 140, recoverable: true },
  { id: 'CST-10', category: 'Contingency / Misc. Approved', estimated: 1000, approved: 0, actual: 0, recoverable: false },
];

const INITIAL_FACTORS = [
  { id: 'fac-1', label: 'Debtor Financial Capacity', weight: 25, score: 62 },
  { id: 'fac-2', label: 'Debtor Willingness to Pay', weight: 20, score: 54 },
  { id: 'fac-3', label: 'Receivable & Evidence Quality', weight: 20, score: 86 },
  { id: 'fac-4', label: 'Legal Enforceability & Title', weight: 15, score: 78 },
  { id: 'fac-5', label: 'Collateral Coverage', weight: 10, score: 52 },
  { id: 'fac-6', label: 'Jurisdiction & Timeline Friction', weight: 10, score: 60 },
];

export function RecoveryAssessmentModule({
  activeRole,
}: {
  activeRole?: RoleId;
}) {
  const reduced = useReducedMotion();
  const readOnly = isReadOnlyRole(activeRole);

  const [activeTab, setActiveTab] = useState<AsmTabId>('capacity');
  const [selectedCaseId, setSelectedCaseId] = useState(CORE_CASES[0].id);
  const [asmVersion, setAsmVersion] = useState('v2.1');
  const [asmStatus, setAsmStatus] = useState<'Draft' | 'Submitted for Review' | 'Approved'>('Draft');

  // Capacity calculator inputs
  const [availCash, setAvailCash] = useState(140000);
  const [monthlyRev, setMonthlyRev] = useState(1180000);
  const [opCashFlow, setOpCashFlow] = useState(82000);
  const [debtService, setDebtService] = useState(46000);
  const [otherCommit, setOtherCommit] = useState(14000);
  const [proposedInstalment, setProposedInstalment] = useState(25000);
  const [willingness, setWillingness] = useState(WILLINGNESS_OUTCOMES[1]);
  const [legalOutcome, setLegalOutcome] = useState(LEGAL_OUTCOMES[0]);
  const [recommendation, setRecommendation] = useState(VIABILITY_RECOMMENDATIONS[4]);
  const [rationale, setRationale] = useState(
    'Strong documentation and verified MPSR charge support formal pre-legal demand with negotiated instalment fallback.',
  );

  // Probability & Scenario EV inputs
  const [factors, setFactors] = useState(INITIAL_FACTORS);
  const [optAmt, setOptAmt] = useState(390000);
  const [optProb, setOptProb] = useState(25);
  const [baseAmt, setBaseAmt] = useState(295000);
  const [baseProb, setBaseProb] = useState(55);
  const [downAmt, setDownAmt] = useState(140000);
  const [downProb, setDownProb] = useState(20);
  const [commissionPct, setCommissionPct] = useState(7);

  // Costs
  const [costs, setCosts] = useState<CostItem[]>(INITIAL_COSTS);
  const [costOpen, setCostOpen] = useState(false);
  const [newCostCat, setNewCostCat] = useState('Specialist Mediation Fee');
  const [newCostAmt, setNewCostAmt] = useState('2500');

  const [versions, setVersions] = useState([
    { version: 'v2.1', date: '2026-12-26', actor: 'S. Wanjiku', summary: 'Updated MPSR charge coverage and demand cost estimate.', status: 'Current Draft' },
    { version: 'v2.0', date: '2026-11-28', actor: 'S. Wanjiku', summary: 'Incorporated FY2025 statutory accounts and credit bureau score.', status: 'Superseded' },
    { version: 'v1.0', date: '2026-10-20', actor: 'M. Phiri', summary: 'Initial intake desk assessment.', status: 'Superseded' },
  ]);

  const [auditLog, setAuditLog] = useState<AuditEventRecord[]>([
    makeAuditEvent({
      actor: 'S. Wanjiku',
      module: 'Recovery Assessment',
      action: 'Assessment Updated',
      reference: 'RC-2026-0124',
      detail: 'Adjusted base-case scenario and updated pre-legal cost estimate.',
    }),
  ]);

  const selectedCase = CORE_CASES.find(c => c.id === selectedCaseId) ?? CORE_CASES[0];
  const claimTotal = selectedCase.principalUsd + selectedCase.accruedUsd - selectedCase.recoveredUsd;

  const disposableCashFlow = opCashFlow - debtService - otherCommit;
  const instalmentFeasible = disposableCashFlow >= proposedInstalment;
  const probSum = optProb + baseProb + downProb;

  const weightedFactorScore = useMemo(() => {
    const totalW = factors.reduce((s, f) => s + f.weight, 0) || 1;
    return Math.round(factors.reduce((s, f) => s + f.score * f.weight, 0) / totalW);
  }, [factors]);

  const expectedGross = useMemo(() => {
    const denom = probSum || 100;
    return Math.round((optAmt * optProb + baseAmt * baseProb + downAmt * downProb) / denom);
  }, [optAmt, optProb, baseAmt, baseProb, downAmt, downProb, probSum]);

  const totalEstCost = costs.reduce((s, c) => s + c.estimated, 0);
  const totalApprovedCost = costs.reduce((s, c) => s + c.approved, 0);
  const totalActualCost = costs.reduce((s, c) => s + c.actual, 0);
  const estCommission = Math.round((expectedGross * commissionPct) / 100);
  const netExpectedRecovery = Math.max(0, expectedGross - totalEstCost - estCommission);

  const scenarioChart = [
    { name: 'Optimistic', gross: optAmt, net: Math.max(0, optAmt - totalEstCost - Math.round((optAmt * commissionPct) / 100)) },
    { name: 'Base Case', gross: baseAmt, net: Math.max(0, baseAmt - totalEstCost - Math.round((baseAmt * commissionPct) / 100)) },
    { name: 'Downside', gross: downAmt, net: Math.max(0, downAmt - totalEstCost - Math.round((downAmt * commissionPct) / 100)) },
    { name: 'Weighted EV', gross: expectedGross, net: netExpectedRecovery },
  ];

  const handleSubmitAssessment = () => {
    if (probSum !== 100) {
      toast.error(`Scenario probabilities must sum to 100% (currently ${probSum}%).`);
      return;
    }
    setAsmStatus('Submitted for Review');
    const nextVer = `v2.${versions.length}`;
    setAsmVersion(nextVer);
    setVersions(prev => [
      { version: nextVer, date: new Date().toISOString().slice(0, 10), actor: 'S. Wanjiku', summary: `Submitted: ${recommendation}`, status: 'Pending Review' },
      ...prev,
    ]);
    setAuditLog(prev => [
      makeAuditEvent({
        role: activeRole,
        module: 'Recovery Assessment',
        action: 'Assessment Submitted',
        reference: selectedCase.id,
        newValue: 'Submitted for Review',
        detail: `EV ${formatUsd(expectedGross)} · Net ${formatUsd(netExpectedRecovery)} · ${recommendation}`,
      }),
      ...prev,
    ]);
    toast.success(`Assessment ${nextVer} submitted for manager approval.`);
  };

  return (
    <div className={OVERVIEW_UI.shell}>
      <ModuleHero
        title="Recovery Assessment & Case Evaluation"
        description="Debt verification, interactive cash-flow capacity modelling, receivable quality matrix, weighted probability sliders, scenario EV model, cost budgets, and viability sign-off."
        actions={
          <>
            <Select value={selectedCaseId} onValueChange={setSelectedCaseId}>
              <SelectTrigger className="h-8 w-64 bg-background/80 text-xs font-medium"><SelectValue /></SelectTrigger>
              <SelectContent>
                {CORE_CASES.map(c => (
                  <SelectItem key={c.id} value={c.id} className="text-xs">
                    {c.id} · {c.debtor}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Badge variant="outline" className="h-8 rounded-lg bg-background/70 px-2.5 font-mono text-xs">{asmVersion} · {asmStatus}</Badge>
          </>
        }
        notice={
          <div className="flex items-start gap-2.5 text-xs text-warning">
            <ShieldAlert className="mt-0.5 size-4 shrink-0" />
            <p className="leading-relaxed">
              Recovery scores, probabilities, and Expected Recovery Values (EV) are structured indicative estimates for operational planning — not guaranteed outcomes, calibrated statistical predictions, or legal conclusions.
            </p>
          </div>
        }
      />

      <ModuleScopeStrip>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 xl:grid-cols-8">
          {[
            { label: 'Net Claim Base', value: formatUsd(claimTotal), tone: '' },
            { label: 'Factor Score', value: `${weightedFactorScore} / 100`, tone: 'text-primary' },
            { label: 'Weighted EV', value: formatUsd(expectedGross), tone: 'text-primary' },
            { label: 'Est. Costs', value: formatUsd(totalEstCost), tone: 'text-warning' },
            { label: 'Est. Commission', value: formatUsd(estCommission), tone: 'text-muted-foreground' },
            { label: 'Net Expected', value: formatUsd(netExpectedRecovery), tone: 'text-success' },
            { label: 'Disposable CF/mo', value: formatUsd(disposableCashFlow), tone: disposableCashFlow >= 0 ? 'text-success' : 'text-destructive' },
            { label: 'Est. Duration', value: '145 days', tone: '' },
          ].map(k => (
            <div key={k.label} className="glass-card rounded-2xl border p-3">
              <p className="truncate text-[10px] font-semibold tracking-[0.06em] text-muted-foreground uppercase">{k.label}</p>
              <p className={cn('mt-1 truncate text-base font-semibold tabular-nums', k.tone)}>{k.value}</p>
            </div>
          ))}
        </div>
      </ModuleScopeStrip>

      <div className={OVERVIEW_UI.tabsShell}>
        <ModuleTabBar
          tabs={ASM_TABS}
          activeId={activeTab}
          onChange={setActiveTab}
          layoutId="rae-tab-pill"
        />
        <div className={OVERVIEW_UI.tabBody}>

      {/* ============ CLAIM & CAPACITY TAB ============ */}
      {activeTab === 'capacity' && (
        <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
          <Card className="gap-4 rounded-2xl border border-border/70 p-5">
            <div>
              <h3 className="text-sm font-semibold">Debtor Financial & Payment Capacity Calculator</h3>
              <p className="text-xs text-muted-foreground">Interactive monthly cash flow feasibility check (USD)</p>
            </div>
            <div className="grid grid-cols-2 gap-3">
              {[
                ['Available Cash Reserve', availCash, setAvailCash],
                ['Monthly Revenue', monthlyRev, setMonthlyRev],
                ['Operating Cash Flow / mo', opCashFlow, setOpCashFlow],
                ['Existing Debt Service / mo', debtService, setDebtService],
                ['Other Commitments / mo', otherCommit, setOtherCommit],
                ['Proposed Instalment / mo', proposedInstalment, setProposedInstalment],
              ].map(([label, val, setter]) => (
                <div key={label as string} className="space-y-1">
                  <Label className="text-xs">{label as string}</Label>
                  <Input
                    type="number"
                    disabled={readOnly}
                    value={val as number}
                    onChange={e => (setter as (n: number) => void)(Number(e.target.value) || 0)}
                    className="h-9 text-xs tabular-nums"
                  />
                </div>
              ))}
            </div>
            <div className={cn('rounded-xl border p-3.5 text-xs', instalmentFeasible ? 'border-success/30 bg-success/5' : 'border-destructive/30 bg-destructive/5')}>
              <div className="flex items-center justify-between">
                <span className="font-semibold">Estimated Disposable Cash Flow</span>
                <span className="text-base font-bold tabular-nums">{formatUsd(disposableCashFlow)} / mo</span>
              </div>
              <p className="mt-1 text-muted-foreground">
                {instalmentFeasible
                  ? `Proposed ${formatUsd(proposedInstalment)}/mo instalment appears feasible (${Math.round((claimTotal / Math.max(1, proposedInstalment)))} months payoff).`
                  : `Proposed ${formatUsd(proposedInstalment)}/mo exceeds estimated disposable cash flow — restructuring or lump-sum discount required.`}
              </p>
            </div>
          </Card>

          <div className="flex flex-col gap-5">
            <Card className="gap-3 rounded-2xl border border-border/70 p-5">
              <h3 className="text-sm font-semibold">Outstanding Debt Assessment — {selectedCase.id}</h3>
              <div className="space-y-1.5 text-xs">
                {[
                  ['Principal Outstanding', formatUsd(selectedCase.principalUsd)],
                  ['Contractual / Accrued Interest', formatUsd(selectedCase.accruedUsd)],
                  ['Verified Payments (−)', formatUsd(selectedCase.recoveredUsd)],
                  ['Disputed Amount (Flagged)', formatUsd(selectedCase.disputedUsd)],
                  ['Approved Adjustments', '$0'],
                  ['Net Assessed Claim Base', formatUsd(claimTotal)],
                ].map(([k, v]) => (
                  <div key={k} className="flex justify-between border-b border-border/40 pb-1 last:border-0">
                    <span className="text-muted-foreground">{k}</span>
                    <span className="font-semibold tabular-nums">{v}</span>
                  </div>
                ))}
              </div>
            </Card>

            <Card className="gap-3 rounded-2xl border border-border/70 p-5">
              <h3 className="text-sm font-semibold">Debtor Willingness Assessment</h3>
              <div className="space-y-1.5">
                <Label className="text-xs">Observed Willingness Outcome</Label>
                <Select value={willingness} onValueChange={setWillingness} disabled={readOnly}>
                  <SelectTrigger className="h-9 text-xs"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {WILLINGNESS_OUTCOMES.map(o => <SelectItem key={o} value={o} className="text-xs">{o}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <p className="text-[11px] text-muted-foreground">
                Basis: recent communication responsiveness, acknowledgement of balance, and promise-to-pay history.
              </p>
            </Card>
          </div>
        </div>
      )}

      {/* ============ QUALITY & RISK TAB ============ */}
      {activeTab === 'quality' && (
        <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
          <Card className="gap-0 overflow-hidden rounded-2xl border border-border/70 py-0">
            <div className="border-b border-border/60 px-5 py-3.5">
              <h3 className="text-sm font-semibold">10-Dimension Receivable & Evidence Quality</h3>
              <p className="text-xs text-muted-foreground">Supports enforceability and dispute-risk screening</p>
            </div>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Dimension</TableHead>
                  <TableHead>Classification</TableHead>
                  <TableHead>Note</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {QUALITY_DIMENSIONS.map(q => (
                  <TableRow key={q.dim}>
                    <TableCell className="text-xs font-medium">{q.dim}</TableCell>
                    <TableCell>
                      <Badge variant="outline" className={q.status === 'Strong' ? 'border-success/30 text-success' : 'border-warning/30 text-warning'}>
                        {q.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-xs text-muted-foreground">{q.note}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Card>

          <div className="flex flex-col gap-5">
            <Card className="gap-3 rounded-2xl border border-border/70 p-5">
              <h3 className="text-sm font-semibold">Ownership & Legal Enforceability Outcome</h3>
              <Select value={legalOutcome} onValueChange={setLegalOutcome} disabled={readOnly}>
                <SelectTrigger className="h-9 text-xs"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {LEGAL_OUTCOMES.map(o => <SelectItem key={o} value={o} className="text-xs">{o}</SelectItem>)}
                </SelectContent>
              </Select>
              <p className="text-[11px] text-muted-foreground">
                Formal legal opinions remain subject to panel counsel and BoldFi legal authority approval.
              </p>
            </Card>

            <Card className="gap-3 rounded-2xl border border-border/70 p-5">
              <h3 className="text-sm font-semibold">Collateral, Jurisdiction & Fraud Risk Indicators</h3>
              <div className="space-y-2 text-xs">
                {[
                  ['Collateral Coverage', 'Moderate — Floating charge registered (~44% of claim)'],
                  ['Jurisdiction Friction', 'Elevated — Commercial court average 90–140 days'],
                  ['Dispute Risk', selectedCase.disputedUsd > 0 ? `Active dispute: ${formatUsd(selectedCase.disputedUsd)}` : 'Low — Zero open formal disputes'],
                  ['Fraud / Misrepresentation Check', 'Clear — No invoice duplication or shell-party flags'],
                ].map(([k, v]) => (
                  <div key={k} className="rounded-xl border border-border/60 p-3">
                    <p className="font-semibold">{k}</p>
                    <p className="mt-0.5 text-muted-foreground">{v}</p>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        </div>
      )}

      {/* ============ PROBABILITY & EV TAB ============ */}
      {activeTab === 'probability' && (
        <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
          <Card className="gap-4 rounded-2xl border border-border/70 p-5">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-semibold">Interactive Weighted Factor Matrix</h3>
                <p className="text-xs text-muted-foreground">Adjust scores (0–100) to reflect current evidence</p>
              </div>
              <Badge className="border-0 bg-primary/10 text-primary text-sm font-bold tabular-nums">{weightedFactorScore}/100</Badge>
            </div>
            <div className="space-y-4">
              {factors.map(f => (
                <div key={f.id} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium">{f.label} <span className="text-muted-foreground">({f.weight}% wt)</span></span>
                    <span className="font-bold tabular-nums">{f.score}</span>
                  </div>
                  <Slider
                    value={[f.score]}
                    disabled={readOnly}
                    max={100}
                    step={1}
                    onValueChange={([v]) => setFactors(prev => prev.map(x => (x.id === f.id ? { ...x, score: v } : x)))}
                  />
                </div>
              ))}
            </div>
          </Card>

          <Card className="gap-4 rounded-2xl border border-border/70 p-5">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-semibold">Scenario Expected Value (EV) Model</h3>
                <p className="text-xs text-muted-foreground">Probabilities must total 100%</p>
              </div>
              <Badge variant="outline" className={probSum === 100 ? 'border-success/30 text-success' : 'border-destructive/30 text-destructive'}>
                Sum: {probSum}%
              </Badge>
            </div>
            <div className="grid grid-cols-3 gap-2.5 text-xs">
              {[
                ['Optimistic', optAmt, setOptAmt, optProb, setOptProb],
                ['Base Case', baseAmt, setBaseAmt, baseProb, setBaseProb],
                ['Downside', downAmt, setDownAmt, downProb, setDownProb],
              ].map(([lbl, amt, setAmt, prb, setPrb]) => (
                <div key={lbl as string} className="space-y-1.5 rounded-xl border p-2.5">
                  <p className="font-semibold">{lbl as string}</p>
                  <Input
                    type="number"
                    disabled={readOnly}
                    value={amt as number}
                    onChange={e => (setAmt as (n: number) => void)(Number(e.target.value) || 0)}
                    className="h-8 text-xs tabular-nums"
                  />
                  <div className="flex items-center gap-1">
                    <Input
                      type="number"
                      disabled={readOnly}
                      value={prb as number}
                      onChange={e => (setPrb as (n: number) => void)(Number(e.target.value) || 0)}
                      className="h-8 text-xs tabular-nums"
                    />
                    <span className="text-muted-foreground">%</span>
                  </div>
                </div>
              ))}
            </div>
            <div className="flex items-center justify-between rounded-xl border bg-muted/30 px-3 py-2 text-xs">
              <span>Applicable Success Commission (%)</span>
              <Input
                type="number"
                disabled={readOnly}
                value={commissionPct}
                onChange={e => setCommissionPct(Number(e.target.value) || 0)}
                className="h-7 w-20 text-right text-xs tabular-nums"
              />
            </div>
            <div className="h-52 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={scenarioChart} margin={{ top: 8, right: 8, left: -10, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
                  <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                  <YAxis tickFormatter={v => `$${Math.round(v / 1000)}K`} tick={{ fontSize: 10 }} />
                  <Tooltip formatter={v => formatUsd(Number(v))} />
                  <Bar dataKey="gross" name="Gross Recovery" fill="#0052ff" radius={[5, 5, 0, 0]} />
                  <Bar dataKey="net" name="Net After Cost & Comm." fill="#10b981" radius={[5, 5, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Card>
        </div>
      )}

      {/* ============ COSTS & TIMELINE TAB ============ */}
      {activeTab === 'costs' && (
        <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">
          <Card className="gap-0 overflow-hidden rounded-2xl border border-border/70 py-0 xl:col-span-2">
            <div className="flex items-center justify-between border-b border-border/60 px-5 py-3.5">
              <div>
                <h3 className="text-sm font-semibold">10-Category Recovery Cost Assessment</h3>
                <p className="text-xs text-muted-foreground">
                  Est {formatUsd(totalEstCost)} · Approved {formatUsd(totalApprovedCost)} · Actual {formatUsd(totalActualCost)}
                </p>
              </div>
              <Button size="xs" disabled={readOnly} onClick={() => setCostOpen(true)} className="gap-1">
                <Plus className="size-3" /> Add Estimate
              </Button>
            </div>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Cost Category</TableHead>
                    <TableHead className="text-right">Estimated</TableHead>
                    <TableHead className="text-right">Approved</TableHead>
                    <TableHead className="text-right">Actual</TableHead>
                    <TableHead>Recoverable</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {costs.map(c => (
                    <TableRow key={c.id}>
                      <TableCell className="text-xs font-medium">{c.category}</TableCell>
                      <TableCell className="text-right text-xs tabular-nums">{formatUsd(c.estimated)}</TableCell>
                      <TableCell className="text-right text-xs tabular-nums text-primary">{formatUsd(c.approved)}</TableCell>
                      <TableCell className="text-right text-xs tabular-nums">{formatUsd(c.actual)}</TableCell>
                      <TableCell><Badge variant="outline" className="text-[10px]">{c.recoverable ? 'Yes' : 'Partner'}</Badge></TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </Card>

          <Card className="gap-3 rounded-2xl border border-border/70 p-5">
            <h3 className="text-sm font-semibold">Expected Recovery Timeline</h3>
            <div className="space-y-2.5">
              {TIMELINE_MILESTONES.map((m, i) => (
                <div key={m.phase} className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="truncate pr-2">{i + 1}. {m.phase}</span>
                    <span className="shrink-0 font-mono font-semibold text-primary">Day {m.days}</span>
                  </div>
                  <Progress value={Math.min(100, Math.round((m.days / 145) * 100))} className="h-1" />
                </div>
              ))}
            </div>
          </Card>
        </div>
      )}

      {/* ============ VIABILITY & APPROVAL TAB ============ */}
      {activeTab === 'viability' && (
        <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
          <Card className="gap-4 rounded-2xl border border-border/70 p-5">
            <div>
              <h3 className="text-sm font-semibold">Case Viability Recommendation & Submission</h3>
              <p className="text-xs text-muted-foreground">Priority scoring never overrides statutory deadlines or BoldFi mandates</p>
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">Recommended Recovery Pathway</Label>
              <Select value={recommendation} onValueChange={setRecommendation} disabled={readOnly}>
                <SelectTrigger className="h-9 text-xs"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {VIABILITY_RECOMMENDATIONS.map(r => <SelectItem key={r} value={r} className="text-xs">{r}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">Executive Rationale & Key Limitations</Label>
              <Textarea value={rationale} onChange={e => setRationale(e.target.value)} disabled={readOnly} rows={4} className="text-xs" />
            </div>
            <div className="flex items-center justify-between rounded-xl border bg-muted/30 p-3 text-xs">
              <span>Net EV / Claim Coverage</span>
              <span className="font-bold tabular-nums text-success">
                {Math.round((netExpectedRecovery / Math.max(1, claimTotal)) * 100)}% ({formatUsd(netExpectedRecovery)})
              </span>
            </div>
            <div className="flex justify-end gap-2">
              <Button size="sm" disabled={readOnly} onClick={handleSubmitAssessment} className="gap-1.5">
                <CheckCircle2 className="size-3.5" /> Submit Assessment for Review
              </Button>
            </div>
          </Card>

          <Card className="gap-4 rounded-2xl border border-border/70 p-5">
            <h3 className="text-sm font-semibold">Assessment Versioning History</h3>
            <div className="space-y-2.5">
              {versions.map(v => (
                <div key={v.version} className="rounded-xl border border-border/60 p-3 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-mono font-semibold text-primary">{v.version}</span>
                    <Badge variant="outline" className="text-[10px]">{v.status}</Badge>
                  </div>
                  <p className="mt-1">{v.summary}</p>
                  <p className="mt-0.5 text-[10.5px] text-muted-foreground">{v.actor} · {v.date}</p>
                </div>
              ))}
            </div>
            <div className="space-y-2 pt-2">
              <p className="text-xs font-semibold">Recent Activity</p>
              {auditLog.slice(0, 3).map(a => (
                <div key={a.id} className="rounded-xl border p-2 text-[11px] text-muted-foreground">
                  <span className="font-semibold text-foreground">{a.action}:</span> {a.detail}
                </div>
              ))}
            </div>
          </Card>
        </div>
      )}

      {/* Add Cost Dialog */}
      <Dialog open={costOpen} onOpenChange={setCostOpen}>
        <DialogContent className="max-w-sm">
          <DialogHeader><DialogTitle>Add Cost Estimate</DialogTitle></DialogHeader>
          <form
            className="space-y-3"
            onSubmit={e => {
              e.preventDefault();
              setCosts(prev => [...prev, { id: `CST-${Date.now()}`, category: newCostCat, estimated: Number(newCostAmt) || 0, approved: 0, actual: 0, recoverable: true }]);
              setCostOpen(false);
              toast.success('Cost estimate added.');
            }}
          >
            <Input value={newCostCat} onChange={e => setNewCostCat(e.target.value)} className="h-9 text-xs" />
            <Input type="number" value={newCostAmt} onChange={e => setNewCostAmt(e.target.value)} className="h-9 text-xs tabular-nums" />
            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" size="sm" onClick={() => setCostOpen(false)}>Cancel</Button>
              <Button type="submit" size="sm">Add Cost</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
        </div>
      </div>
    </div>
  );
}
