import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Award,
  BarChart3,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Download,
  Eye,
  FileText,
  PauseCircle,
  Scale,
  ShieldAlert,
  ShieldCheck,
  Target,
  Users,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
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
import { Progress } from '@/components/ui/progress';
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
  ModuleHero,
  ModuleTabBar,
  OVERVIEW_UI,
  PanelCard,
  StatusPill,
} from '../kit';
import { GROUP_G_TREND, GovernanceBanner } from './group-g-data';

type TabId = 'overview' | 'kpis' | 'slas' | 'ageing' | 'teams' | 'scorecard';

const TABS = [
  { id: 'overview', label: 'Overview', icon: BarChart3 },
  { id: 'kpis', label: 'KPIs & Targets', icon: Target },
  { id: 'slas', label: 'SLAs & Breaches', icon: Clock },
  { id: 'ageing', label: 'Ageing & Strategy', icon: Scale },
  { id: 'teams', label: 'Teams & Quality', icon: Users },
  { id: 'scorecard', label: 'Scorecard & PIPs', icon: Award },
] as const;

const KPI_CATALOG = [
  { id: 'KPI-01', category: 'Recovery', name: 'Verified Recovery Rate', formula: 'Verified recovered ÷ recovery exposure', version: 'v2.1', freq: 'Monthly', source: 'Settlement Ledger', value: '28.2%', target: '26.0%', warn: '22.0%', critical: '18.0%', status: 'On Target' },
  { id: 'KPI-02', category: 'SLA', name: 'SLA Compliance Rate', formula: 'SLAs met ÷ SLAs due', version: 'v1.4', freq: 'Weekly', source: 'SLA Engine', value: '94.2%', target: '95.0%', warn: '90.0%', critical: '85.0%', status: 'Watch' },
  { id: 'KPI-03', category: 'Speed', name: 'Avg Time to First Action', formula: 'Assignment → first logged contact', version: 'v1.2', freq: 'Weekly', source: 'Case Activity', value: '18.4h', target: '≤ 24h', warn: '30h', critical: '48h', status: 'On Target' },
  { id: 'KPI-04', category: 'Collections', name: 'Collection Conversion Rate', formula: 'Cases w/ verified receipt ÷ attempts', version: 'v1.5', freq: 'Monthly', source: 'Proceeds Accounting', value: '62.5%', target: '60.0%', warn: '50.0%', critical: '40.0%', status: 'On Target' },
  { id: 'KPI-05', category: 'Quality', name: 'Evidence Acceptance Rate', formula: 'Accepted evidence ÷ submitted', version: 'v1.1', freq: 'Monthly', source: 'Evidence Service', value: '91.4%', target: '90.0%', warn: '82.0%', critical: '75.0%', status: 'On Target' },
  { id: 'KPI-06', category: 'Liquidation', name: 'Award-to-Execution Rate', formula: 'Completed transfers ÷ awarded due', version: 'v1.0', freq: 'Quarterly', source: 'Execution Desk', value: '88.0%', target: '90.0%', warn: '80.0%', critical: '70.0%', status: 'Watch' },
  { id: 'KPI-07', category: 'Conduct', name: 'Complaint Incidence', formula: 'Valid complaints ÷ active cases', version: 'v1.3', freq: 'Monthly', source: 'Complaints Register', value: '0.8%', target: '≤ 1.5%', warn: '2.5%', critical: '4.0%', status: 'On Target' },
];

const INITIAL_SLAS = [
  { id: 'SLA-401', caseId: 'RC-2026-0129', drrId: 'DRR-88342', category: 'Case Update', trigger: 'Weekly update cycle', start: '2026-12-20 17:00 UTC', due: '2026-12-27 17:00 UTC', calendar: 'Business days · EAT', remaining: '22h', officer: 'T. Balogun', status: 'Approaching Deadline', escalation: 'L1', breachReason: '', pauseNote: '' },
  { id: 'SLA-402', caseId: 'RC-2026-0124', drrId: 'DRR-88210', category: 'Legal Escalation', trigger: 'Pre-legal trigger approved', start: '2026-12-23 17:00 UTC', due: '2026-12-25 17:00 UTC', calendar: 'Business days · EAT', remaining: '-14h', officer: 'L. Njoroge', status: 'Breached', escalation: 'L3', breachReason: 'Pending local counsel conflict check before notice issuance.', pauseNote: '' },
  { id: 'SLA-403', caseId: 'RC-2026-0148', drrId: 'DRR-88601', category: 'Collection Reporting', trigger: 'Payment notice received', start: '2026-12-26 12:00 UTC', due: '2026-12-28 12:00 UTC', calendar: 'Calendar hours · UTC', remaining: '40h', officer: 'A. Kamara', status: 'Active', escalation: '—', breachReason: '', pauseNote: '' },
  { id: 'SLA-404', caseId: 'RC-2026-0134', drrId: 'DRR-88409', category: 'Evidence Submission', trigger: 'Liquidation referral opened', start: '2026-12-16 09:00 UTC', due: '2026-12-20 17:00 UTC', calendar: 'Business days · GMT', remaining: 'Met', officer: 'K. Mensah', status: 'Completed Within SLA', escalation: '—', breachReason: '', pauseNote: '' },
];

const AGEING_BUCKETS = [
  { bucket: '0–30d', cases: 42 }, { bucket: '31–60d', cases: 58 }, { bucket: '61–90d', cases: 64 },
  { bucket: '91–180d', cases: 51 }, { bucket: '181–365d', cases: 24 }, { bucket: '>365d', cases: 9 },
];

const AGEING_EXCEPTIONS = [
  { indicator: 'No substantive action > 14 days', count: 6, severity: 'High' },
  { indicator: 'Repeated unsuccessful debtor contact (≥ 5)', count: 11, severity: 'Medium' },
  { indicator: 'Evidence submission overdue', count: 3, severity: 'High' },
  { indicator: 'Debtor dispute unresolved > 30d', count: 2, severity: 'Medium' },
];

const LIQUIDATION_PERF = [
  { label: 'Requests Submitted', value: '11' }, { label: 'Requests Approved', value: '7' },
  { label: 'Auctions Won / Lost', value: '10 / 9' }, { label: 'Award → Execution %', value: '88%' },
  { label: 'CP Completion Rate', value: '91%' }, { label: 'Proceeds Verified', value: '$567K' },
];

const STRATEGIES = [
  { strategy: 'Voluntary Debtor Engagement', cases: 84, verifiedK: 420, costK: 14, successPct: 71, avgDays: 28 },
  { strategy: 'Instalment Arrangement', cases: 52, verifiedK: 390, costK: 12, successPct: 81, avgDays: 64 },
  { strategy: 'Formal Demand & Pre-Legal', cases: 38, verifiedK: 280, costK: 26, successPct: 58, avgDays: 52 },
  { strategy: 'Liquidation & Auction Sale', cases: 14, verifiedK: 567, costK: 18, successPct: 79, avgDays: 39 },
];

const TEAM_METRICS = [
  { team: 'East Africa Commercial', lead: 'S. Wanjiku', jurisdiction: 'Kenya', active: 68, slaPct: 95.8, acceptPct: 94.0, complaints: 1 },
  { team: 'West Africa Recovery', lead: 'T. Balogun', jurisdiction: 'Nigeria', active: 54, slaPct: 93.4, acceptPct: 90.2, complaints: 0 },
  { team: 'Accra & Liquidation Desk', lead: 'K. Mensah', jurisdiction: 'Ghana', active: 42, slaPct: 92.1, acceptPct: 89.5, complaints: 1 },
  { team: 'Legal Enforcement Unit', lead: 'L. Njoroge', jurisdiction: 'Multi', active: 27, slaPct: 91.5, acceptPct: 96.4, complaints: 0 },
];

const OFFICER_METRICS = [
  { id: 'OFC-01', name: 'S. Wanjiku', active: 14, firstActionH: 15.2, updatePct: 98, verifiedK: 182, breaches: 0, training: 'Current' },
  { id: 'OFC-02', name: 'T. Balogun', active: 11, firstActionH: 17.8, updatePct: 96, verifiedK: 145, breaches: 1, training: 'Current' },
  { id: 'OFC-03', name: 'K. Mensah', active: 16, firstActionH: 21.4, updatePct: 92, verifiedK: 164, breaches: 2, training: 'Current' },
  { id: 'OFC-04', name: 'L. Njoroge', active: 10, firstActionH: 19.0, updatePct: 95, verifiedK: 92, breaches: 1, training: 'Renewal Due' },
];

const INITIAL_QUALITY = [
  { id: 'QR-101', caseId: 'RC-2026-0124', category: 'Legal escalation documentation', finding: 'Minor Deficiency', note: 'Attach counsel engagement confirmation ref.', status: 'Action Assigned', remediation: '' },
  { id: 'QR-102', caseId: 'RC-2026-0129', category: 'Evidence integrity & chain', finding: 'Compliant', note: 'All receipts hashed and matched.', status: 'Closed', remediation: 'Verified' },
  { id: 'QR-103', caseId: 'RC-2026-0148', category: 'Communication quality review', finding: 'Compliant', note: 'Tone and notice headers meet conduct standard.', status: 'Closed', remediation: 'Verified' },
];

const SCORECARD_DIMENSIONS = [
  { dimension: 'Recovery outcomes', weight: 25, score: 89, prior: 85 },
  { dimension: 'SLA compliance', weight: 20, score: 86, prior: 88 },
  { dimension: 'Recovery quality', weight: 15, score: 91, prior: 89 },
  { dimension: 'Case efficiency', weight: 10, score: 84, prior: 82 },
  { dimension: 'Compliance & conduct', weight: 20, score: 94, prior: 92 },
  { dimension: 'Reporting discipline', weight: 10, score: 82, prior: 80 },
];

const EXPORT_REPORTS = [
  'Recovery Partner Performance Report', 'Case Ageing Report', 'SLA Compliance Report', 'SLA Breach Report',
  'Recovery Collection Report', 'Recovery Effectiveness Report', 'Liquidation Performance Report',
  'Team Productivity Report', 'Recovery Quality Report', 'PIP Status Report', 'Partner Scorecard Report',
];

const BAR_COLORS = ['#0052ff', '#3b82f6', '#6366f1', '#f59e0b', '#f97316', '#ef4444'];

export function CasePerformanceModule({ activeRole: _activeRole, navigate }: { activeRole?: RoleId; navigate: (path: string) => void }) {
  const [tab, setTab] = useState<TabId>('overview');
  const [kpiCat, setKpiCat] = useState('all');
  const [kpiSheet, setKpiSheet] = useState<(typeof KPI_CATALOG)[number] | null>(null);
  const [clarifyTarget, setClarifyTarget] = useState<(typeof KPI_CATALOG)[number] | null>(null);
  const [clarifyText, setClarifyText] = useState('');

  const [slas, setSlas] = useState(INITIAL_SLAS);
  const [slaFilter, setSlaFilter] = useState('all');
  const [slaSheet, setSlaSheet] = useState<(typeof INITIAL_SLAS)[number] | null>(null);
  const [waiverTarget, setWaiverTarget] = useState<(typeof INITIAL_SLAS)[number] | null>(null);
  const [waiverNote, setWaiverNote] = useState('');
  const [pauseTarget, setPauseTarget] = useState<(typeof INITIAL_SLAS)[number] | null>(null);
  const [pauseNote, setPauseNote] = useState('');

  const [quality, setQuality] = useState(INITIAL_QUALITY);
  const [remTarget, setRemTarget] = useState<(typeof INITIAL_QUALITY)[number] | null>(null);
  const [remText, setRemText] = useState('');

  const [pipOpen, setPipOpen] = useState(false);
  const [pipResponse, setPipResponse] = useState('');
  const [pips, setPips] = useState([
    { id: 'PIP-2026-03', team: 'Accra & Liquidation Desk', issue: 'SLA compliance dipped to 92.1% vs 95% target', baseline: '92.1%', target: '95.0%', due: '2027-01-31', status: 'Response Submitted', response: 'Added backup case officer to clear intake queue within 12h.' },
  ]);

  const weightedScore = useMemo(() => SCORECARD_DIMENSIONS.reduce((sum, d) => sum + (d.score * d.weight) / 100, 0).toFixed(1), []);
  const filteredKpis = KPI_CATALOG.filter(k => kpiCat === 'all' || k.category === kpiCat);
  const filteredSlas = slas.filter(s => slaFilter === 'all' || s.status === slaFilter);
  const activeSlaSheet = slaSheet ? slas.find(s => s.id === slaSheet.id) ?? slaSheet : null;

  const exportCsv = (name: string) => {
    const csv = ['Dimension,Weight %,Current,Prior', ...SCORECARD_DIMENSIONS.map(d => `"${d.dimension}",${d.weight},${d.score},${d.prior}`), `"Weighted Overall",100,${weightedScore},87.1`].join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = `${name.toLowerCase().replace(/\s+/g, '-')}.csv`; a.click(); URL.revokeObjectURL(url);
  };

  return (
    <div className={OVERVIEW_UI.shell}>
      <ModuleHero
        title="Case Performance & SLA Management"
        description="Monitor versioned recovery KPIs, contractual SLA timers, pause/waiver workflows, ageing exceptions, liquidation execution metrics, team & officer productivity, quality reviews, official scorecard, and PIPs."
        actions={<Button size="sm" variant="outline" className="h-8 gap-1.5 bg-background/70 text-xs" onClick={() => exportCsv('partner-scorecard-2026-Q4')}><Download className="size-3.5" /> Export Scorecard</Button>}
        notice={<div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground"><ShieldAlert className="size-4 shrink-0 text-primary" /><span><strong className="text-foreground">BoldFi Governance Authority:</strong> Partners cannot self-waive SLAs, edit KPI formulas, modify scorecard weights, or close their own PIPs.</span></div>}
      />

      <GovernanceBanner navigate={navigate} />

      <div className={OVERVIEW_UI.tabsShell}>
        <ModuleTabBar tabs={TABS} activeId={tab} onChange={setTab} layoutId="group-g-m27-tabs" />

        <div className={OVERVIEW_UI.tabBody}>
          {tab === 'overview' && (
            <>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                <KpiTile icon={ShieldCheck} label="SLA Compliance" value="94.2%" note="Target 95.0%" tone="warning" onClick={() => setTab('slas')} />
                <KpiTile icon={AlertTriangle} label="Open Breaches" value={slas.filter(s => s.status === 'Breached').length} note="Historical retained" tone="danger" onClick={() => setTab('slas')} />
                <KpiTile icon={Award} label="Overall Scorecard" value={weightedScore} note="Prior Q: 87.1" tone="success" onClick={() => setTab('scorecard')} />
                <KpiTile icon={Target} label="Recovery Rate" value="28.2%" note="vs 26.0% target" tone="success" onClick={() => setTab('kpis')} />
                <KpiTile icon={Clock} label="Avg First Action" value="18.4h" note="Target ≤ 24h" tone="success" />
                <KpiTile icon={CheckCircle2} label="Evidence Accept" value="91.4%" note="Quality audit" tone="success" onClick={() => setTab('teams')} />
                <KpiTile icon={ClipboardCheck} label="Active PIPs" value={pips.length} note="Accra desk review" tone="warning" onClick={() => setTab('scorecard')} />
                <KpiTile icon={FileText} label="Aged > 180d" value="33" note="Monitor backlog" tone="warning" onClick={() => setTab('ageing')} />
              </div>

              <div className="grid gap-4 lg:grid-cols-2">
                <PanelCard icon={BarChart3} title="Case Ageing Distribution" description="Active cases across contractual ageing buckets">
                  <div className="h-60"><ResponsiveContainer width="100%" height="100%"><BarChart data={AGEING_BUCKETS} margin={{ top: 8, right: 12, left: -16, bottom: 4 }}><CartesianGrid strokeDasharray="3 3" strokeOpacity={0.25} /><XAxis dataKey="bucket" tick={{ fontSize: 11 }} /><YAxis tick={{ fontSize: 11 }} /><Tooltip /><Bar dataKey="cases" radius={[8, 8, 0, 0]}>{AGEING_BUCKETS.map((_, i) => <Cell key={i} fill={BAR_COLORS[i % BAR_COLORS.length]} />)}</Bar></BarChart></ResponsiveContainer></div>
                </PanelCard>
                <PanelCard icon={Target} title="SLA Compliance Trajectory (%)" description="Rolling 6-month attainment">
                  <div className="h-60"><ResponsiveContainer width="100%" height="100%"><BarChart data={GROUP_G_TREND} margin={{ top: 8, right: 12, left: -16, bottom: 4 }}><CartesianGrid strokeDasharray="3 3" strokeOpacity={0.25} /><XAxis dataKey="month" tick={{ fontSize: 11 }} /><YAxis domain={[85, 100]} tick={{ fontSize: 11 }} /><Tooltip /><Legend wrapperStyle={{ fontSize: 11 }} /><Bar dataKey="slaPct" name="SLA Compliance %" fill="#0052ff" radius={[8, 8, 0, 0]} /></BarChart></ResponsiveContainer></div>
                </PanelCard>
              </div>
            </>
          )}

          {tab === 'kpis' && (
            <PanelCard
              icon={Target}
              title="Versioned Recovery KPI Catalog"
              description="Click Inspect for formula details or request target clarification"
              action={
                <Select value={kpiCat} onValueChange={setKpiCat}>
                  <SelectTrigger className="h-8 w-36 text-xs"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Categories</SelectItem>
                    {['Recovery', 'SLA', 'Speed', 'Collections', 'Quality', 'Liquidation', 'Conduct'].map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                  </SelectContent>
                </Select>
              }
            >
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader><TableRow><TableHead>KPI</TableHead><TableHead>Category</TableHead><TableHead>Formula & Ver</TableHead><TableHead>Actual</TableHead><TableHead>Target / Warn</TableHead><TableHead>Status</TableHead><TableHead className="text-right">Action</TableHead></TableRow></TableHeader>
                  <TableBody>
                    {filteredKpis.map(k => (
                      <TableRow key={k.id}>
                        <TableCell className="text-xs"><div className="font-mono font-semibold text-primary">{k.id}</div><div className="font-medium">{k.name}</div></TableCell>
                        <TableCell className="text-xs"><Badge variant="secondary" className="text-[10.5px]">{k.category}</Badge></TableCell>
                        <TableCell className="text-xs text-muted-foreground">{k.formula} ({k.version})</TableCell>
                        <TableCell className="text-xs font-semibold tabular-nums">{k.value}</TableCell>
                        <TableCell className="text-xs tabular-nums">{k.target} <span className="text-muted-foreground">/ {k.warn}</span></TableCell>
                        <TableCell><StatusPill status={k.status} /></TableCell>
                        <TableCell className="text-right"><Button size="xs" variant="outline" onClick={() => setKpiSheet(k)}>Inspect</Button></TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </PanelCard>
          )}

          {tab === 'slas' && (
            <PanelCard
              icon={Clock}
              title="Contractual SLA & Breach Register"
              description="Breaches remain in historical record even after remediation; pauses and waivers require BoldFi approval"
              action={
                <Select value={slaFilter} onValueChange={setSlaFilter}>
                  <SelectTrigger className="h-8 w-44 text-xs"><SelectValue /></SelectTrigger>
                  <SelectContent><SelectItem value="all">All SLA States</SelectItem><SelectItem value="Breached">Breached</SelectItem><SelectItem value="Approaching Deadline">Approaching</SelectItem><SelectItem value="Active">Active</SelectItem><SelectItem value="Waiver Requested">Waiver Requested</SelectItem><SelectItem value="Completed Within SLA">Completed</SelectItem></SelectContent>
                </Select>
              }
            >
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader><TableRow><TableHead>SLA / Case</TableHead><TableHead>Category</TableHead><TableHead>Due / Remaining</TableHead><TableHead>Officer</TableHead><TableHead>Esc.</TableHead><TableHead>Status</TableHead><TableHead className="text-right">Action</TableHead></TableRow></TableHeader>
                  <TableBody>
                    {filteredSlas.map(s => (
                      <TableRow key={s.id}>
                        <TableCell className="text-xs"><div className="font-mono font-semibold text-primary">{s.id}</div><div className="text-[11px] text-muted-foreground">{s.caseId} · {s.drrId}</div></TableCell>
                        <TableCell className="text-xs font-medium">{s.category}</TableCell>
                        <TableCell className="text-xs tabular-nums"><div>{s.due}</div><div className="text-[10.5px] text-muted-foreground">{s.remaining}</div></TableCell>
                        <TableCell className="text-xs">{s.officer}</TableCell>
                        <TableCell className="font-mono text-xs">{s.escalation}</TableCell>
                        <TableCell><StatusPill status={s.status} /></TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end gap-1">
                            <Button size="xs" variant="ghost" onClick={() => setSlaSheet(s)}><Eye className="size-3.5" /></Button>
                            {s.status === 'Active' || s.status === 'Approaching Deadline' ? (
                              <Button size="xs" variant="outline" onClick={() => { setPauseTarget(s); setPauseNote(''); }}><PauseCircle className="mr-1 size-3" /> Pause</Button>
                            ) : null}
                            {s.status === 'Breached' && (
                              <Button size="xs" variant="outline" onClick={() => { setWaiverTarget(s); setWaiverNote(''); }}>Waiver</Button>
                            )}
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </PanelCard>
          )}

          {tab === 'ageing' && (
            <div className="space-y-4">
              <div className="grid gap-4 lg:grid-cols-2">
                <PanelCard icon={AlertTriangle} title="Ageing Exception Indicators" description="Cases showing stalled activity or overdue obligations">
                  <div className="space-y-2 text-xs">
                    {AGEING_EXCEPTIONS.map(ex => (
                      <div key={ex.indicator} className="flex items-center justify-between rounded-lg border border-border/60 bg-background/55 px-3 py-2.5">
                        <span className="font-medium">{ex.indicator}</span>
                        <div className="flex items-center gap-2"><span className="font-semibold tabular-nums">{ex.count}</span><StatusPill status={ex.severity} /></div>
                      </div>
                    ))}
                  </div>
                </PanelCard>
                <PanelCard icon={Scale} title="Liquidation Execution Performance" description="Conversion & execution KPIs across Group E">
                  <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 text-xs">
                    {LIQUIDATION_PERF.map(m => (
                      <div key={m.label} className="rounded-xl border border-border/60 bg-background/55 p-3">
                        <p className="text-base font-semibold text-primary tabular-nums">{m.value}</p>
                        <p className="text-[10.5px] text-muted-foreground">{m.label}</p>
                      </div>
                    ))}
                  </div>
                </PanelCard>
              </div>

              <PanelCard icon={Target} title="Strategy Effectiveness Comparison" description="Decision-support only — verified outcomes vs cost">
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader><TableRow><TableHead>Strategy</TableHead><TableHead>Cases</TableHead><TableHead>Verified Recovery</TableHead><TableHead>Cost</TableHead><TableHead>Success %</TableHead><TableHead>Avg Days</TableHead></TableRow></TableHeader>
                    <TableBody>
                      {STRATEGIES.map(st => (
                        <TableRow key={st.strategy}>
                          <TableCell className="text-xs font-medium">{st.strategy}</TableCell><TableCell className="text-xs tabular-nums">{st.cases}</TableCell>
                          <TableCell className="text-xs font-semibold text-success tabular-nums">${st.verifiedK}K</TableCell><TableCell className="text-xs tabular-nums">${st.costK}K</TableCell>
                          <TableCell className="text-xs font-semibold tabular-nums">{st.successPct}%</TableCell><TableCell className="text-xs tabular-nums">{st.avgDays}d</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </PanelCard>
            </div>
          )}

          {tab === 'teams' && (
            <div className="space-y-4">
              <PanelCard icon={Users} title="Team Productivity Metrics" description="Operational workload and SLA compliance by recovery desk">
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader><TableRow><TableHead>Team / Lead</TableHead><TableHead>Jurisdiction</TableHead><TableHead>Active</TableHead><TableHead>SLA %</TableHead><TableHead>Evidence Accept</TableHead><TableHead>Complaints</TableHead></TableRow></TableHeader>
                    <TableBody>
                      {TEAM_METRICS.map(t => (
                        <TableRow key={t.team}>
                          <TableCell className="text-xs"><div className="font-semibold">{t.team}</div><div className="text-[11px] text-muted-foreground">Lead: {t.lead}</div></TableCell>
                          <TableCell className="text-xs">{t.jurisdiction}</TableCell><TableCell className="text-xs tabular-nums">{t.active}</TableCell>
                          <TableCell className="text-xs font-semibold tabular-nums">{t.slaPct}%</TableCell><TableCell className="text-xs tabular-nums">{t.acceptPct}%</TableCell><TableCell className="text-xs tabular-nums">{t.complaints}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </PanelCard>

              <PanelCard icon={Users} title="Individual Officer Performance (Role-Restricted)" description="Aligned with employment & data protection controls">
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader><TableRow><TableHead>Officer</TableHead><TableHead>Active</TableHead><TableHead>First Action</TableHead><TableHead>Update %</TableHead><TableHead>Verified ($K)</TableHead><TableHead>Breaches</TableHead><TableHead>Training</TableHead></TableRow></TableHeader>
                    <TableBody>
                      {OFFICER_METRICS.map(o => (
                        <TableRow key={o.id}>
                          <TableCell className="text-xs font-medium">{o.name}</TableCell><TableCell className="text-xs tabular-nums">{o.active}</TableCell>
                          <TableCell className="text-xs tabular-nums">{o.firstActionH}h</TableCell><TableCell className="text-xs tabular-nums">{o.updatePct}%</TableCell>
                          <TableCell className="text-xs font-semibold text-success tabular-nums">${o.verifiedK}K</TableCell><TableCell className="text-xs tabular-nums">{o.breaches}</TableCell>
                          <TableCell><StatusPill status={o.training} /></TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </PanelCard>

              <PanelCard icon={ClipboardCheck} title="Recovery Quality Reviews" description="Submit remediation evidence for assigned deficiencies">
                <div className="space-y-2.5 text-xs">
                  {quality.map(q => (
                    <div key={q.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border/60 bg-background/55 p-3">
                      <div>
                        <span className="font-mono font-semibold text-primary">{q.id}</span> · <strong>{q.caseId}</strong> — {q.category}
                        <p className="text-[11px] text-muted-foreground">{q.note}</p>
                        {q.remediation && <p className="text-[11px] text-foreground"><strong>Remediation:</strong> {q.remediation}</p>}
                      </div>
                      <div className="flex items-center gap-2">
                        <StatusPill status={q.finding} /><StatusPill status={q.status} />
                        {q.status === 'Action Assigned' && (
                          <Button size="xs" variant="outline" onClick={() => { setRemTarget(q); setRemText(''); }}>Submit Remediation</Button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </PanelCard>
            </div>
          )}

          {tab === 'scorecard' && (
            <div className="space-y-4">
              <div className="grid gap-4 lg:grid-cols-2">
                <PanelCard icon={Award} title={`Official Partner Scorecard — ${weightedScore} / 100`} description="Current vs prior quarter comparison (BoldFi-versioned weights)">
                  <div className="space-y-3 text-xs">
                    {SCORECARD_DIMENSIONS.map(d => (
                      <div key={d.dimension} className="space-y-1">
                        <div className="flex justify-between"><span className="font-medium">{d.dimension} <span className="text-muted-foreground">({d.weight}%)</span></span><span className="tabular-nums"><strong>{d.score}</strong> <span className="text-[10.5px] text-muted-foreground">vs {d.prior}</span></span></div>
                        <Progress value={d.score} className="h-2" />
                      </div>
                    ))}
                  </div>
                </PanelCard>
                <PanelCard icon={ClipboardCheck} title="Performance Improvement Plans (PIPs)" description="Partners submit remediation updates — closure requires BoldFi approval">
                  <div className="space-y-3 text-xs">
                    {pips.map(p => (
                      <Card key={p.id} className="glass-card rounded-xl border border-warning/30 bg-warning/5 p-3.5 space-y-2">
                        <div className="flex items-center justify-between gap-2"><span className="font-mono font-semibold text-primary">{p.id}</span><StatusPill status={p.status} /></div>
                        <p className="font-semibold">{p.team} — {p.issue}</p>
                        <p className="text-[11px] text-muted-foreground">Baseline {p.baseline} → Target {p.target} · Due {p.due}</p>
                        <p className="rounded-lg border border-border/50 bg-background/60 p-2"><strong>Action Plan:</strong> {p.response}</p>
                        <Button size="xs" variant="outline" onClick={() => { setPipResponse(p.response); setPipOpen(true); }}>Update Response</Button>
                      </Card>
                    ))}
                  </div>
                </PanelCard>
              </div>

              <PanelCard icon={Download} title="Performance Report Library" description="Exportable CSV reports aligned to approved data scopes">
                <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3 text-xs">
                  {EXPORT_REPORTS.map(r => (
                    <button key={r} type="button" onClick={() => exportCsv(r)} className="flex items-center justify-between rounded-lg border border-border/60 bg-background/55 px-3 py-2 text-left transition-colors hover:border-primary/40 hover:text-primary">
                      <span className="truncate font-medium">{r}</span><Download className="ml-2 size-3.5 shrink-0" />
                    </button>
                  ))}
                </div>
              </PanelCard>
            </div>
          )}
        </div>
      </div>

      {/* KPI Detail Sheet */}
      <Sheet open={Boolean(kpiSheet)} onOpenChange={open => !open && setKpiSheet(null)}>
        <SheetContent className="sm:max-w-md"><SheetHeader><SheetTitle>{kpiSheet?.id} — {kpiSheet?.name}</SheetTitle><SheetDescription>Formula version {kpiSheet?.version} · {kpiSheet?.freq}</SheetDescription></SheetHeader>
          {kpiSheet && (
            <div className="mt-5 space-y-3 text-xs">
              <div className="rounded-xl border border-border/60 bg-muted/25 p-3 space-y-1.5">
                <p><strong>Formula:</strong> {kpiSheet.formula}</p><p><strong>Source:</strong> {kpiSheet.source}</p>
                <p><strong>Target:</strong> {kpiSheet.target} · <strong>Warning:</strong> {kpiSheet.warn} · <strong>Critical:</strong> {kpiSheet.critical}</p>
                <p><strong>Current Reading:</strong> <strong className="text-primary">{kpiSheet.value}</strong></p>
              </div>
              <Button size="sm" variant="outline" className="w-full" onClick={() => { setClarifyTarget(kpiSheet); setKpiSheet(null); setClarifyText(''); }}>Request Target Clarification</Button>
            </div>
          )}
        </SheetContent>
      </Sheet>

      {/* SLA Detail Sheet */}
      <Sheet open={Boolean(activeSlaSheet)} onOpenChange={open => !open && setSlaSheet(null)}>
        <SheetContent className="sm:max-w-md"><SheetHeader><SheetTitle>{activeSlaSheet?.id} — {activeSlaSheet?.category}</SheetTitle><SheetDescription>{activeSlaSheet?.caseId} · {activeSlaSheet?.drrId}</SheetDescription></SheetHeader>
          {activeSlaSheet && (
            <div className="mt-5 space-y-2.5 rounded-xl border border-border/60 bg-muted/25 p-3.5 text-xs">
              <p><strong>Trigger:</strong> {activeSlaSheet.trigger}</p><p><strong>Start:</strong> {activeSlaSheet.start}</p>
              <p><strong>Due:</strong> {activeSlaSheet.due}</p><p><strong>Calendar:</strong> {activeSlaSheet.calendar}</p>
              <p><strong>Officer:</strong> {activeSlaSheet.officer} · <strong>Escalation:</strong> {activeSlaSheet.escalation}</p>
              {activeSlaSheet.breachReason && <p className="text-warning"><strong>Breach / Waiver Note:</strong> {activeSlaSheet.breachReason}</p>}
              {activeSlaSheet.pauseNote && <p className="text-primary"><strong>Pause Request:</strong> {activeSlaSheet.pauseNote}</p>}
            </div>
          )}
        </SheetContent>
      </Sheet>

      {/* Modals */}
      <Dialog open={Boolean(clarifyTarget)} onOpenChange={open => !open && setClarifyTarget(null)}>
        <DialogContent className="sm:max-w-md"><DialogHeader><DialogTitle>Target Clarification ({clarifyTarget?.id})</DialogTitle></DialogHeader>
          <Textarea rows={3} value={clarifyText} onChange={e => setClarifyText(e.target.value)} placeholder="Describe target or denominator question..." className="text-xs" />
          <DialogFooter><Button variant="outline" size="sm" onClick={() => setClarifyTarget(null)}>Cancel</Button><Button size="sm" disabled={!clarifyText.trim()} onClick={() => setClarifyTarget(null)}>Submit Query</Button></DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={Boolean(pauseTarget)} onOpenChange={open => !open && setPauseTarget(null)}>
        <DialogContent className="sm:max-w-md"><DialogHeader><DialogTitle>Request SLA Pause ({pauseTarget?.id})</DialogTitle><DialogDescription>Approved pause reason required by BoldFi governance.</DialogDescription></DialogHeader>
          <Textarea rows={3} value={pauseNote} onChange={e => setPauseNote(e.target.value)} placeholder="Provide pause reason and supporting dependency..." className="text-xs" />
          <DialogFooter><Button variant="outline" size="sm" onClick={() => setPauseTarget(null)}>Cancel</Button><Button size="sm" disabled={!pauseNote.trim()} onClick={() => { if (!pauseTarget) return; setSlas(prev => prev.map(s => (s.id === pauseTarget.id ? { ...s, pauseNote: pauseNote.trim() } : s))); setPauseTarget(null); }}>Request Pause</Button></DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={Boolean(waiverTarget)} onOpenChange={open => !open && setWaiverTarget(null)}>
        <DialogContent className="sm:max-w-md"><DialogHeader><DialogTitle>Request SLA Waiver ({waiverTarget?.id})</DialogTitle><DialogDescription>Breaches remain in historical performance records.</DialogDescription></DialogHeader>
          <Textarea rows={3} value={waiverNote} onChange={e => setWaiverNote(e.target.value)} placeholder="Provide root cause and remediation evidence..." className="text-xs" />
          <DialogFooter><Button variant="outline" size="sm" onClick={() => setWaiverTarget(null)}>Cancel</Button><Button size="sm" disabled={!waiverNote.trim()} onClick={() => { if (!waiverTarget) return; setSlas(prev => prev.map(s => (s.id === waiverTarget.id ? { ...s, status: 'Waiver Requested', breachReason: waiverNote.trim() } : s))); setWaiverTarget(null); }}>Submit Waiver</Button></DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={Boolean(remTarget)} onOpenChange={open => !open && setRemTarget(null)}>
        <DialogContent className="sm:max-w-md"><DialogHeader><DialogTitle>Submit Quality Remediation ({remTarget?.id})</DialogTitle></DialogHeader>
          <Textarea rows={3} value={remText} onChange={e => setRemText(e.target.value)} placeholder="Attach document ref and corrective note..." className="text-xs" />
          <DialogFooter><Button variant="outline" size="sm" onClick={() => setRemTarget(null)}>Cancel</Button><Button size="sm" disabled={!remText.trim()} onClick={() => { if (!remTarget) return; setQuality(prev => prev.map(q => (q.id === remTarget.id ? { ...q, status: 'Remediation Submitted', remediation: remText.trim() } : q))); setRemTarget(null); }}>Submit</Button></DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={pipOpen} onOpenChange={setPipOpen}>
        <DialogContent className="sm:max-w-md"><DialogHeader><DialogTitle>Update PIP Action Plan</DialogTitle></DialogHeader>
          <Input value={pipResponse} onChange={e => setPipResponse(e.target.value)} className="h-9 text-xs" />
          <DialogFooter><Button variant="outline" size="sm" onClick={() => setPipOpen(false)}>Cancel</Button><Button size="sm" disabled={!pipResponse.trim()} onClick={() => { setPips(prev => prev.map((p, i) => (i === 0 ? { ...p, response: pipResponse.trim(), status: 'Response Submitted' } : p))); setPipOpen(false); }}>Submit</Button></DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
