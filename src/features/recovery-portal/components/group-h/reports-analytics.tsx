import { useState } from 'react';
import {
  BarChart3,
  CalendarClock,
  ChartNoAxesCombined,
  CheckCircle2,
  Download,
  FileSpreadsheet,
  Lock,
  Plus,
  RefreshCw,
  Search,
  Sparkles,
  Trash2,
  TrendingUp,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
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
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import type { RoleId } from '../../governance';
import {
  KpiTile,
  ModuleHero,
  ModuleTabBar,
  OVERVIEW_UI,
  PanelCard,
  StatusPill,
} from '../kit';
import { AdminControlBanner, downloadCsv } from './group-h-data';

type TabId = 'overview' | 'domains' | 'kpis' | 'builder' | 'schedules' | 'exports';
type DomainId = 'workforce' | 'cases' | 'collections' | 'liquidation' | 'financial' | 'sla';

const TABS = [
  { id: 'overview', label: 'Analytics Overview', icon: ChartNoAxesCombined },
  { id: 'domains', label: 'Domain Reports', icon: BarChart3 },
  { id: 'kpis', label: 'KPI Definitions', icon: Lock },
  { id: 'builder', label: 'Report Builder', icon: FileSpreadsheet },
  { id: 'schedules', label: 'Scheduled Reports', icon: CalendarClock },
  { id: 'exports', label: 'Exports & Insights', icon: Sparkles },
] as const;

const RECOVERY_TREND = [
  { month: 'Jul', recoveredK: 195, targetK: 210, collectionsK: 224 },
  { month: 'Aug', recoveredK: 218, targetK: 215, collectionsK: 245 },
  { month: 'Sep', recoveredK: 234, targetK: 225, collectionsK: 268 },
  { month: 'Oct', recoveredK: 242, targetK: 235, collectionsK: 274 },
  { month: 'Nov', recoveredK: 261, targetK: 245, collectionsK: 292 },
  { month: 'Dec', recoveredK: 284, targetK: 260, collectionsK: 318 },
];

const GEO_PERFORMANCE = [
  { jurisdiction: 'Kenya', recoveredK: 112, activeCases: 92, slaPct: 96, collectionEff: 72 },
  { jurisdiction: 'Nigeria', recoveredK: 86, activeCases: 74, slaPct: 94, collectionEff: 68 },
  { jurisdiction: 'Ghana', recoveredK: 48, activeCases: 46, slaPct: 92, collectionEff: 64 },
  { jurisdiction: 'Tanzania', recoveredK: 38, activeCases: 36, slaPct: 95, collectionEff: 70 },
];

const DOMAIN_CHARTS: Record<DomainId, { title: string; labelA: string; labelB: string; data: { name: string; a: number; b: number }[] }> = {
  workforce: {
    title: 'Workforce Productivity Comparison',
    labelA: 'Recovered ($K)',
    labelB: 'SLA %',
    data: [
      { name: 'L. Njoroge', a: 68, b: 97 },
      { name: 'T. Balogun', a: 61, b: 95 },
      { name: 'K. Mensah', a: 54, b: 94 },
      { name: 'D. Ochieng', a: 47, b: 92 },
      { name: 'A. Kamara', a: 32, b: 98 },
    ],
  },
  cases: {
    title: 'Case Portfolio Ageing Buckets',
    labelA: 'Open Cases',
    labelB: 'Overdue Cases',
    data: [
      { name: '0–30d', a: 72, b: 4 },
      { name: '31–60d', a: 68, b: 8 },
      { name: '61–90d', a: 56, b: 9 },
      { name: '90d+', a: 52, b: 11 },
    ],
  },
  collections: {
    title: 'Collection Efficiency by Jurisdiction',
    labelA: 'Efficiency %',
    labelB: 'PTP Fulfilment %',
    data: [
      { name: 'Kenya', a: 72, b: 81 },
      { name: 'Nigeria', a: 68, b: 77 },
      { name: 'Ghana', a: 64, b: 73 },
      { name: 'Tanzania', a: 70, b: 79 },
    ],
  },
  liquidation: {
    title: 'Liquidation & Auction Outcomes ($K)',
    labelA: 'Reserve ($K)',
    labelB: 'Awarded ($K)',
    data: [
      { name: 'Q1', a: 84, b: 81 },
      { name: 'Q2', a: 102, b: 99 },
      { name: 'Q3', a: 116, b: 108 },
      { name: 'Q4', a: 132, b: 124 },
    ],
  },
  financial: {
    title: 'Verified Receipts vs Declared Proceeds ($K)',
    labelA: 'Declared ($K)',
    labelB: 'Verified ($K)',
    data: [
      { name: 'Sep', a: 268, b: 256 },
      { name: 'Oct', a: 274, b: 265 },
      { name: 'Nov', a: 292, b: 281 },
      { name: 'Dec', a: 318, b: 306 },
    ],
  },
  sla: {
    title: 'SLA Attainment vs Target (%)',
    labelA: 'Attainment %',
    labelB: 'Target %',
    data: [
      { name: 'Intake', a: 98, b: 95 },
      { name: 'Contact', a: 95, b: 95 },
      { name: 'Field', a: 92, b: 95 },
      { name: 'Legal', a: 91, b: 95 },
    ],
  },
};

const KPI_DEFINITIONS = [
  { name: 'Recovery Rate', domain: 'Recovery', formula: 'Verified Recovered Principal ÷ Assigned Eligible Principal', refresh: 'Daily (02:00 UTC)', owner: 'BoldFi Governance', version: 'v2.4' },
  { name: 'SLA Compliance Rate', domain: 'SLA', formula: 'Activities Completed Within SLA ÷ Total SLA-Measured Activities', refresh: 'Hourly', owner: 'BoldFi Governance', version: 'v3.0' },
  { name: 'Collection Efficiency', domain: 'Collections', formula: 'Actual Verified Collections ÷ Monthly Target Collections', refresh: 'Daily', owner: 'BoldFi Finance', version: 'v1.9' },
  { name: 'Promise-to-Pay Fulfilment', domain: 'Collections', formula: 'Fulfilled Commitments ÷ Due Commitments', refresh: 'Daily', owner: 'BoldFi Risk', version: 'v2.1' },
  { name: 'Net Recovery Yield', domain: 'Financial', formula: '(Verified Proceeds − Approved Expenses − Commission) ÷ Gross Debt', refresh: 'Monthly Close', owner: 'BoldFi Finance', version: 'v2.0' },
];

const INITIAL_SCHEDULES = [
  { id: 'SCH-01', name: 'Executive Recovery Pack', cadence: 'Weekly · Mon 08:00', recipients: 'S. Wanjiku, T. Balogun', format: 'PDF + CSV', validated: 'Verified Today', status: 'Active' },
  { id: 'SCH-02', name: 'SLA & Breach Summary', cadence: 'Daily · 07:30', recipients: 'L. Njoroge, A. Kamara', format: 'CSV', validated: 'Verified Today', status: 'Active' },
  { id: 'SCH-03', name: 'Financial Proceeds Ledger', cadence: 'Monthly · 1st', recipients: 'R. Adebayo', format: 'CSV', validated: 'Verified 24 Dec', status: 'Active' },
];

const INITIAL_EXPORTS = [
  { id: 'EXP-412', report: 'December Recovery Cohort Export', createdAt: '26 Dec 2026 · 08:15', rows: '248 rows', expires: '02 Jan 2027', status: 'Ready' },
  { id: 'EXP-411', report: 'Jurisdiction SLA Variance Pack', createdAt: '24 Dec 2026 · 14:40', rows: '1,120 rows', expires: '31 Dec 2026', status: 'Ready' },
  { id: 'EXP-410', report: 'Q4 Liquidation Outcomes', createdAt: '18 Dec 2026 · 11:05', rows: '64 rows', expires: 'Expired', status: 'Expired' },
];

const INITIAL_INSIGHTS = [
  {
    id: 'INS-01',
    title: 'Promise-to-pay conversion dipped 4.2% in Ghana trade receivables',
    detail: 'Analytical signal: Instalment plans exceeding 90 days recorded higher overdue rates over the past 60 days.',
    severity: 'Observation',
    path: '/collections-follow-up',
  },
  {
    id: 'INS-02',
    title: 'Kenya legal notice turnaround improved by 2.3 days',
    detail: 'Analytical signal: Automated evidence packaging reduced pre-legal escalation delays on MND-KE-041.',
    severity: 'Positive Trend',
    path: '/legal-enforcement',
  },
  {
    id: 'INS-03',
    title: 'Liquidation referrals recovered 19% faster than prolonged enforcement',
    detail: 'Analytical signal: For stalled cases > 120 DPD, marketplace execution outperformed extended court wait times.',
    severity: 'Opportunity',
    path: '/liquidation-requests',
  },
];

export function ReportsAnalyticsModule({
  activeRole,
  navigate,
}: {
  activeRole?: RoleId;
  navigate?: (path: string) => void;
}) {
  const [tab, setTab] = useState<TabId>('overview');
  const [activeDomain, setActiveDomain] = useState<DomainId>('workforce');
  const [kpiQuery, setKpiQuery] = useState('');

  // Report Builder
  const [dataset, setDataset] = useState('Recovery Case Portfolio');
  const [jurisdiction, setJurisdiction] = useState('All Jurisdictions');
  const [groupBy, setGroupBy] = useState('Jurisdiction');
  const [dateWindow, setDateWindow] = useState('Last 90 days');
  const [reportName, setReportName] = useState('');
  const [savedReports, setSavedReports] = useState([
    { id: 'RPT-12', name: 'East Africa Overdue Cohort', dataset: 'Recovery Case Portfolio', jurisdiction: 'Kenya', groupBy: 'Mandate', window: 'Last 90 days' },
    { id: 'RPT-11', name: 'Collections vs Target Monthly', dataset: 'Verified Collections', jurisdiction: 'All Jurisdictions', groupBy: 'Month', window: 'Last 6 months' },
  ]);

  const [schedules, setSchedules] = useState(INITIAL_SCHEDULES);
  const [exportsList, setExportsList] = useState(INITIAL_EXPORTS);
  const [expStatus, setExpStatus] = useState('All');
  const [insights, setInsights] = useState(INITIAL_INSIGHTS);

  const [schOpen, setSchOpen] = useState(false);
  const [schName, setSchName] = useState('');
  const [schCadence, setSchCadence] = useState('Weekly · Mon 08:00');
  const [schRecip, setSchRecip] = useState('s.wanjiku@apexrecovery.example');
  const [notice, setNotice] = useState<string | null>(null);

  const flash = (msg: string) => {
    setNotice(msg);
    setTimeout(() => setNotice(null), 4000);
  };

  // Compute live preview rows for the Report Builder
  const getBuilderRows = (ds: string, jur: string) => {
    if (ds === 'Verified Collections' && jur === 'All Jurisdictions') {
      return {
        headers: ['Month', 'Recovered ($K)', 'Target ($K)', 'Collections ($K)'],
        rows: RECOVERY_TREND.map(r => [r.month, r.recoveredK, r.targetK, r.collectionsK]),
      };
    }
    const filtered = GEO_PERFORMANCE.filter(g => jur === 'All Jurisdictions' || g.jurisdiction === jur);
    if (ds === 'SLA & Turnaround') {
      return {
        headers: ['Jurisdiction', 'SLA %', 'Active Cases'],
        rows: filtered.map(g => [g.jurisdiction, `${g.slaPct}%`, g.activeCases]),
      };
    }
    return {
      headers: ['Jurisdiction', 'Recovered ($K)', 'Active Cases', 'Collection Eff. %'],
      rows: filtered.map(g => [g.jurisdiction, g.recoveredK, g.activeCases, `${g.collectionEff}%`]),
    };
  };

  const previewData = getBuilderRows(dataset, jurisdiction);

  const handleGenerateReport = () => {
    const name = reportName.trim() || `${dataset} (${jurisdiction})`;
    setSavedReports(prev => [
      { id: `RPT-${13 + prev.length}`, name, dataset, jurisdiction, groupBy, window: dateWindow },
      ...prev,
    ]);
    setExportsList(prev => [
      {
        id: `EXP-${413 + prev.length}`,
        report: name,
        createdAt: 'Just now',
        rows: `${previewData.rows.length} rows`,
        expires: '02 Jan 2027',
        status: 'Ready',
      },
      ...prev,
    ]);
    downloadCsv(`${name.toLowerCase().replace(/\s+/g, '-')}.csv`, previewData.headers, previewData.rows);
    setReportName('');
    flash(`Generated "${name}" (${previewData.rows.length} rows) and logged in Export Centre.`);
  };

  const handleRunSavedReport = (r: (typeof savedReports)[number]) => {
    const d = getBuilderRows(r.dataset, r.jurisdiction);
    downloadCsv(`${r.name.toLowerCase().replace(/\s+/g, '-')}.csv`, d.headers, d.rows);
    flash(`Exported saved report "${r.name}".`);
  };

  const visibleKpis = KPI_DEFINITIONS.filter(k => {
    const q = kpiQuery.trim().toLowerCase();
    return !q || k.name.toLowerCase().includes(q) || k.domain.toLowerCase().includes(q);
  });

  const visibleExports = exportsList.filter(ex => expStatus === 'All' || ex.status === expStatus);
  const domChart = DOMAIN_CHARTS[activeDomain];

  return (
    <div className={OVERVIEW_UI.shell}>
      <ModuleHero
        title="Reports, Analytics & Intelligence"
        description="Executive recovery trends, interactive domain analytics, centrally governed KPI definitions, filtered report builder, scheduled digests, and operational insights."
        actions={
          <Button
            size="sm"
            className="h-8 gap-1.5 text-xs shadow-sm"
            onClick={() => {
              downloadCsv('boldfi-executive-analytics.csv', ['Month', 'Recovered ($K)', 'Target ($K)', 'Collections ($K)'], RECOVERY_TREND.map(r => [r.month, r.recoveredK, r.targetK, r.collectionsK]));
              flash('Executive analytics CSV exported.');
            }}
          >
            <Download className="size-3.5" /> Export Snapshot
          </Button>
        }
        notice={
          notice ? (
            <div className="flex w-full items-center gap-2 text-xs text-primary">
              <CheckCircle2 className="size-4 shrink-0" />
              <span>{notice}</span>
            </div>
          ) : (
            <div className="flex w-full flex-wrap items-center justify-between gap-2 text-xs">
              <span className="text-muted-foreground">
                Role scope: <strong className="text-foreground">{activeRole ?? 'partner-admin'}</strong> — official KPI definitions remain read-only and centrally governed by BoldFi.
              </span>
              <StatusPill status="Governed Metrics" tone="info" />
            </div>
          )
        }
      />

      <AdminControlBanner label="Analytics & BI · Centrally Governed Definitions" navigate={navigate} />

      <div className={OVERVIEW_UI.tabsShell}>
        <ModuleTabBar tabs={TABS} activeId={tab} onChange={setTab} layoutId="reports-tabs" />

        <div className={OVERVIEW_UI.tabBody}>
          {tab === 'overview' && (
            <>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                <KpiTile icon={TrendingUp} label="MTD Recovered" value="$284K" note="+9.2% above $260K target" tone="success" />
                <KpiTile icon={FileSpreadsheet} label="Saved Reports" value={savedReports.length + 16} note={`${schedules.filter(s => s.status === 'Active').length} scheduled digests`} tone="info" onClick={() => setTab('schedules')} />
                <KpiTile icon={Download} label="Exports (30d)" value={exportsList.length + 44} note="CSV & PDF packs" tone="success" onClick={() => setTab('exports')} />
                <KpiTile icon={Sparkles} label="Analytical Signals" value={insights.length} note="Advisory only" tone="violet" onClick={() => setTab('exports')} />
              </div>

              <div className="grid gap-5 xl:grid-cols-2">
                <PanelCard icon={TrendingUp} title="Recovery & Collections Trend ($K)" description="Monthly verified recoveries vs target benchmark">
                  <div className="h-60">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={RECOVERY_TREND} margin={{ top: 8, right: 12, left: -10, bottom: 4 }}>
                        <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.25} />
                        <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                        <YAxis tick={{ fontSize: 11 }} />
                        <Tooltip formatter={v => `$${v ?? 0}K`} />
                        <Legend wrapperStyle={{ fontSize: 11 }} />
                        <Area type="monotone" dataKey="recoveredK" name="Verified Recovered" stroke="#0052ff" fill="#0052ff" fillOpacity={0.14} strokeWidth={2.2} />
                        <Area type="monotone" dataKey="targetK" name="Target" stroke="#10b981" fill="#10b981" fillOpacity={0.1} strokeDasharray="4 4" strokeWidth={2} />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </PanelCard>

                <PanelCard icon={BarChart3} title="Geographic Performance ($K)" description="Verified recovery proceeds by operating jurisdiction">
                  <div className="h-60">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={GEO_PERFORMANCE} margin={{ top: 8, right: 12, left: -10, bottom: 4 }}>
                        <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.25} />
                        <XAxis dataKey="jurisdiction" tick={{ fontSize: 11 }} />
                        <YAxis tick={{ fontSize: 11 }} />
                        <Tooltip formatter={v => `$${v ?? 0}K`} />
                        <Legend wrapperStyle={{ fontSize: 11 }} />
                        <Bar dataKey="recoveredK" name="Recovered ($K)" fill="#0052ff" radius={[4, 4, 0, 0]} />
                        <Bar dataKey="activeCases" name="Active Cases" fill="#10b981" radius={[4, 4, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </PanelCard>
              </div>
            </>
          )}

          {tab === 'domains' && (
            <div className="space-y-5">
              <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
                {[
                  { id: 'cases' as DomainId, title: 'Case Portfolio Analytics', metric: '248 Active', note: 'Avg ageing 64 days · 32 overdue' },
                  { id: 'collections' as DomainId, title: 'Collection Analytics', metric: '69.1% Eff.', note: 'Promise-to-pay fulfilment 78.4%' },
                  { id: 'workforce' as DomainId, title: 'Workforce Productivity', metric: '64 Staff', note: 'Avg SLA attainment 95.2%' },
                  { id: 'liquidation' as DomainId, title: 'Liquidation Analytics', metric: '$412K Vol.', note: '3 active bids · 94% reserve match' },
                  { id: 'financial' as DomainId, title: 'Financial Analytics', metric: '$1.36M MTD', note: 'Verified receipts 96.2% matched' },
                  { id: 'sla' as DomainId, title: 'SLA Analytics', metric: '94.2%', note: '4 active breaches under remediation' },
                ].map(d => (
                  <button
                    key={d.id}
                    type="button"
                    onClick={() => setActiveDomain(d.id)}
                    className={`rounded-2xl border p-4 text-left text-xs transition-colors ${
                      activeDomain === d.id ? 'border-primary bg-primary/[0.06]' : 'glass-card border-border/70 hover:border-primary/40'
                    }`}
                  >
                    <p className="text-[11px] font-medium text-muted-foreground">{d.title}</p>
                    <p className="mt-1.5 text-xl font-semibold tabular-nums">{d.metric}</p>
                    <p className="mt-1 text-[11px] text-muted-foreground">{d.note}</p>
                  </button>
                ))}
              </div>

              <PanelCard icon={BarChart3} title={domChart.title} description="Select any domain card above to switch breakdown view">
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={domChart.data} margin={{ top: 8, right: 12, left: -10, bottom: 4 }}>
                      <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.25} />
                      <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                      <YAxis tick={{ fontSize: 11 }} />
                      <Tooltip />
                      <Legend wrapperStyle={{ fontSize: 11 }} />
                      <Bar dataKey="a" name={domChart.labelA} fill="#0052ff" radius={[4, 4, 0, 0]} />
                      <Bar dataKey="b" name={domChart.labelB} fill="#10b981" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </PanelCard>
            </div>
          )}

          {tab === 'kpis' && (
            <PanelCard
              icon={Lock}
              title="Centrally Governed KPI Definitions"
              description="Official formulas are locked by BoldFi to ensure consistent scorecard reporting across all partners."
              action={
                <div className="flex flex-wrap items-center gap-2">
                  <div className="relative">
                    <Search className="pointer-events-none absolute top-2 left-2.5 size-3.5 text-muted-foreground" />
                    <Input className="h-8 w-44 pl-8 text-xs" placeholder="Search KPI..." value={kpiQuery} onChange={e => setKpiQuery(e.target.value)} />
                  </div>
                  <Button
                    size="sm"
                    variant="outline"
                    className="h-8 gap-1.5 text-xs"
                    onClick={() => downloadCsv('governed-kpi-definitions.csv', ['Metric', 'Domain', 'Formula', 'Refresh', 'Owner', 'Version'], visibleKpis.map(k => [k.name, k.domain, k.formula, k.refresh, k.owner, k.version]))}
                  >
                    <Download className="size-3.5" /> CSV
                  </Button>
                </div>
              }
            >
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Metric</TableHead>
                      <TableHead>Domain</TableHead>
                      <TableHead>Official Calculation Formula</TableHead>
                      <TableHead>Refresh Cadence</TableHead>
                      <TableHead>Owner</TableHead>
                      <TableHead>Version</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {visibleKpis.map(k => (
                      <TableRow key={k.name}>
                        <TableCell className="text-xs font-semibold">{k.name}</TableCell>
                        <TableCell className="text-xs">{k.domain}</TableCell>
                        <TableCell className="text-xs text-muted-foreground">{k.formula}</TableCell>
                        <TableCell className="text-xs">{k.refresh}</TableCell>
                        <TableCell className="text-xs">{k.owner}</TableCell>
                        <TableCell><StatusPill status={`${k.version} · Locked`} tone="info" /></TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </PanelCard>
          )}

          {tab === 'builder' && (
            <div className="grid gap-5 xl:grid-cols-3">
              <PanelCard icon={FileSpreadsheet} title="Interactive Report Builder" description="Live preview updates dynamically from your dataset and jurisdiction filters" className="xl:col-span-2">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-1.5 sm:col-span-2">
                    <Label className="text-xs">Report Name</Label>
                    <Input className="h-9 text-xs" value={reportName} onChange={e => setReportName(e.target.value)} placeholder="e.g. Q4 West Africa Collections Cohort" />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs">Dataset</Label>
                    <Select value={dataset} onValueChange={setDataset}>
                      <SelectTrigger className="h-9 text-xs"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Recovery Case Portfolio">Recovery Case Portfolio</SelectItem>
                        <SelectItem value="Verified Collections">Verified Collections</SelectItem>
                        <SelectItem value="SLA & Turnaround">SLA & Turnaround</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs">Jurisdiction Filter</Label>
                    <Select value={jurisdiction} onValueChange={setJurisdiction}>
                      <SelectTrigger className="h-9 text-xs"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="All Jurisdictions">All Jurisdictions</SelectItem>
                        <SelectItem value="Kenya">Kenya</SelectItem>
                        <SelectItem value="Nigeria">Nigeria</SelectItem>
                        <SelectItem value="Ghana">Ghana</SelectItem>
                        <SelectItem value="Tanzania">Tanzania</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs">Group By</Label>
                    <Select value={groupBy} onValueChange={setGroupBy}>
                      <SelectTrigger className="h-9 text-xs"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Jurisdiction">Jurisdiction</SelectItem>
                        <SelectItem value="Mandate">Mandate</SelectItem>
                        <SelectItem value="Officer">Officer</SelectItem>
                        <SelectItem value="Month">Month</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs">Date Window</Label>
                    <Select value={dateWindow} onValueChange={setDateWindow}>
                      <SelectTrigger className="h-9 text-xs"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Last 30 days">Last 30 days</SelectItem>
                        <SelectItem value="Last 90 days">Last 90 days</SelectItem>
                        <SelectItem value="Last 6 months">Last 6 months</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="mt-4 overflow-x-auto rounded-xl border border-border/60 bg-background/60">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        {previewData.headers.map(h => <TableHead key={h}>{h}</TableHead>)}
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {previewData.rows.map((row, idx) => (
                        <TableRow key={idx}>
                          {row.map((cell, ci) => <TableCell key={ci} className="text-xs tabular-nums">{cell}</TableCell>)}
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>

                <div className="mt-4 flex justify-end">
                  <Button size="sm" className="gap-1.5 text-xs" onClick={handleGenerateReport}>
                    <Download className="size-3.5" /> Save & Export Filtered CSV
                  </Button>
                </div>
              </PanelCard>

              <PanelCard icon={BarChart3} title="Saved Report Definitions" description="Re-run or remove custom reports">
                <div className="space-y-2.5 text-xs">
                  {savedReports.map(r => (
                    <div key={r.id} className="rounded-xl border border-border/60 bg-background/60 p-3">
                      <p className="font-semibold">{r.name}</p>
                      <p className="mt-0.5 text-[11px] text-muted-foreground">{r.dataset} · {r.jurisdiction} · {r.window}</p>
                      <div className="mt-2 flex items-center gap-2">
                        <Button size="xs" variant="outline" onClick={() => handleRunSavedReport(r)}>Run & Export</Button>
                        <Button size="xs" variant="ghost" className="text-destructive" onClick={() => setSavedReports(prev => prev.filter(x => x.id !== r.id))}>
                          <Trash2 className="size-3" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </PanelCard>
            </div>
          )}

          {tab === 'schedules' && (
            <PanelCard
              icon={CalendarClock}
              title="Scheduled Reports"
              description="Recipient permissions are automatically revalidated immediately before each scheduled dispatch."
              action={
                <div className="flex flex-wrap items-center gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    className="h-8 gap-1.5 text-xs"
                    onClick={() => {
                      setSchedules(prev => prev.map(s => ({ ...s, validated: 'Verified Just Now' })));
                      flash('All scheduled report recipients passed active access validation.');
                    }}
                  >
                    <RefreshCw className="size-3.5" /> Revalidate Recipients
                  </Button>
                  <Button size="sm" className="h-8 gap-1.5 text-xs" onClick={() => setSchOpen(true)}>
                    <Plus className="size-3.5" /> New Schedule
                  </Button>
                </div>
              }
            >
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>ID</TableHead>
                      <TableHead>Report Pack</TableHead>
                      <TableHead>Cadence</TableHead>
                      <TableHead>Recipients</TableHead>
                      <TableHead>Access Check</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="text-right">Action</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {schedules.map(s => (
                      <TableRow key={s.id}>
                        <TableCell className="font-mono text-[11px]">{s.id}</TableCell>
                        <TableCell className="text-xs font-semibold">{s.name}</TableCell>
                        <TableCell className="text-xs">{s.cadence}</TableCell>
                        <TableCell className="text-xs text-muted-foreground">{s.recipients}</TableCell>
                        <TableCell className="text-[11px] text-success">{s.validated}</TableCell>
                        <TableCell><StatusPill status={s.status} tone={s.status === 'Active' ? 'success' : 'neutral'} /></TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end gap-1.5">
                            <Button size="xs" variant="outline" onClick={() => setSchedules(prev => prev.map(x => (x.id === s.id ? { ...x, status: x.status === 'Active' ? 'Paused' : 'Active' } : x)))}>
                              {s.status === 'Active' ? 'Pause' : 'Resume'}
                            </Button>
                            <Button size="xs" variant="ghost" className="text-destructive" onClick={() => setSchedules(prev => prev.filter(x => x.id !== s.id))}>
                              <Trash2 className="size-3" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </PanelCard>
          )}

          {tab === 'exports' && (
            <div className="space-y-5">
              <PanelCard
                icon={Download}
                title="Export Centre"
                description="Generated export files expire after 7 days in accordance with data retention policy."
                action={
                  <Select value={expStatus} onValueChange={setExpStatus}>
                    <SelectTrigger className="h-8 w-28 text-xs"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="All">All</SelectItem>
                      <SelectItem value="Ready">Ready</SelectItem>
                      <SelectItem value="Expired">Expired</SelectItem>
                    </SelectContent>
                  </Select>
                }
              >
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Job</TableHead>
                        <TableHead>Report</TableHead>
                        <TableHead>Created</TableHead>
                        <TableHead>Size</TableHead>
                        <TableHead>Expires</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead className="text-right">Action</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {visibleExports.map(ex => (
                        <TableRow key={ex.id}>
                          <TableCell className="font-mono text-[11px]">{ex.id}</TableCell>
                          <TableCell className="text-xs font-medium">{ex.report}</TableCell>
                          <TableCell className="text-xs tabular-nums">{ex.createdAt}</TableCell>
                          <TableCell className="text-xs">{ex.rows}</TableCell>
                          <TableCell className="text-xs">{ex.expires}</TableCell>
                          <TableCell><StatusPill status={ex.status} tone={ex.status === 'Ready' ? 'success' : 'neutral'} /></TableCell>
                          <TableCell className="text-right">
                            {ex.status === 'Ready' ? (
                              <Button size="xs" variant="outline" onClick={() => downloadCsv(`${ex.id.toLowerCase()}.csv`, ['Month', 'Recovered ($K)', 'Target ($K)'], RECOVERY_TREND.map(r => [r.month, r.recoveredK, r.targetK]))}>
                                CSV
                              </Button>
                            ) : (
                              <Button
                                size="xs"
                                variant="outline"
                                onClick={() => {
                                  setExportsList(prev => prev.map(x => (x.id === ex.id ? { ...x, createdAt: 'Just now', expires: '02 Jan 2027', status: 'Ready' } : x)));
                                  flash(`Regenerated export ${ex.id}.`);
                                }}
                              >
                                Regenerate
                              </Button>
                            )}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </PanelCard>

              <PanelCard
                icon={Sparkles}
                title="Operational Insights"
                description="Advisory analytical signals — not authoritative decisions or score adjustments"
                action={
                  insights.length < INITIAL_INSIGHTS.length && (
                    <Button size="xs" variant="outline" onClick={() => setInsights(INITIAL_INSIGHTS)}>
                      Restore Dismissed
                    </Button>
                  )
                }
              >
                {insights.length === 0 ? (
                  <p className="rounded-xl border border-border/60 bg-background/60 p-5 text-center text-xs text-muted-foreground">
                    All analytical signals dismissed. Click Restore Dismissed above to reload.
                  </p>
                ) : (
                  <div className="space-y-2.5">
                    {insights.map(ins => (
                      <div key={ins.id} className="flex flex-wrap items-start justify-between gap-3 rounded-xl border border-border/60 bg-background/60 p-3.5 text-xs">
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <p className="font-semibold">{ins.title}</p>
                            <StatusPill status={`Analytical Signal · ${ins.severity}`} tone="violet" />
                          </div>
                          <p className="mt-1 text-[11px] text-muted-foreground">{ins.detail}</p>
                        </div>
                        <div className="flex gap-1.5">
                          {navigate && (
                            <Button size="xs" variant="outline" onClick={() => navigate(ins.path)}>
                              Inspect
                            </Button>
                          )}
                          <Button size="xs" variant="ghost" onClick={() => setInsights(prev => prev.filter(x => x.id !== ins.id))}>
                            Dismiss
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </PanelCard>
            </div>
          )}
        </div>
      </div>

      {/* New Schedule Modal */}
      <Dialog open={schOpen} onOpenChange={setSchOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-base">Create Scheduled Report</DialogTitle>
            <DialogDescription className="text-xs">Recipients must retain valid portal access at execution time.</DialogDescription>
          </DialogHeader>
          <div className="space-y-3 py-1">
            <div className="space-y-1.5"><Label className="text-xs">Schedule Name</Label><Input className="h-9 text-xs" value={schName} onChange={e => setSchName(e.target.value)} placeholder="e.g. Monthly Finance Digest" /></div>
            <div className="space-y-1.5">
              <Label className="text-xs">Cadence</Label>
              <Select value={schCadence} onValueChange={setSchCadence}>
                <SelectTrigger className="h-9 text-xs"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="Daily · 07:30">Daily · 07:30</SelectItem>
                  <SelectItem value="Weekly · Mon 08:00">Weekly · Mon 08:00</SelectItem>
                  <SelectItem value="Monthly · 1st">Monthly · 1st</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5"><Label className="text-xs">Recipients</Label><Input className="h-9 text-xs" value={schRecip} onChange={e => setSchRecip(e.target.value)} /></div>
          </div>
          <DialogFooter>
            <Button size="sm" variant="outline" onClick={() => setSchOpen(false)}>Cancel</Button>
            <Button
              size="sm"
              onClick={() => {
                if (!schName.trim()) return;
                setSchedules(prev => [...prev, { id: `SCH-0${prev.length + 1}`, name: schName.trim(), cadence: schCadence, recipients: schRecip, format: 'CSV', validated: 'Verified Today', status: 'Active' }]);
                setSchOpen(false);
                setSchName('');
                flash('Report schedule created. Recipient permissions will be revalidated prior to dispatch.');
              }}
            >
              Save Schedule
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
