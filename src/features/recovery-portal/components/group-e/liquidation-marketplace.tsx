import { useMemo, useState } from 'react';
import {
  ArrowUpRight,
  BarChart3,
  Bookmark,
  BookmarkCheck,
  Calculator,
  Clock,
  Eye,
  FileLock2,
  FolderLock,
  MessageSquare,
  Save,
  Search,
  ShieldAlert,
  ShieldCheck,
  Store,
  Trash2,
  Upload,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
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
import { Slider } from '@/components/ui/slider';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import type { RoleId } from '../../governance';
import { formatUsd } from '../group-c/group-c-data';
import {
  KpiTile,
  ModuleHero,
  ModuleScopeStrip,
  ModuleTabBar,
  OVERVIEW_UI,
  PanelCard,
  StatusPill,
} from '../kit';
import { LIQUIDATION_STATUSES, type OpportunityStatus } from './group-e-data';

type TabId =
  | 'overview'
  | 'discover'
  | 'detail'
  | 'dataroom'
  | 'valuation'
  | 'watchlist';

const TABS = [
  { id: 'overview', label: 'Overview', icon: BarChart3 },
  { id: 'discover', label: 'Discover & Register', icon: Search },
  { id: 'detail', label: 'Opportunity Detail', icon: Eye },
  { id: 'dataroom', label: 'Diligence & Data Room', icon: FolderLock },
  { id: 'valuation', label: 'Private Valuation', icon: Calculator },
  { id: 'watchlist', label: 'Watchlist & Intent', icon: Bookmark },
] as const;

interface OpportunityRecord {
  id: string;
  drrId: string;
  drrVersion: string;
  snapshotDate: string;
  title: string;
  debtorAlias: string;
  debtorRegTier: string;
  jurisdiction: string;
  sector: string;
  assetType: 'Trade Receivable' | 'Export Invoice' | 'Freight Finance' | 'Collateral Pool';
  principalUsd: number;
  accruedUsd: number;
  verifiedPaidUsd: number;
  claimUsd: number;
  indicativePriceUsd: number;
  reserveUsd: number;
  enforceability: 'Enforceable — Verified' | 'Under Legal Review' | 'Conditional';
  governingLaw: string;
  liensSummary: string;
  collateralSummary: string;
  status: OpportunityStatus;
  closingWindow: string;
  eligible: boolean;
  restrictionReason?: string;
  priorRecoveryNote: string;
  legalNote: string;
  commercialTerms: string;
  settlementCycle: string;
  bidValidityDays: number;
}

const OPPORTUNITIES: OpportunityRecord[] = [
  {
    id: 'OPP-401',
    drrId: 'DRR-88409',
    drrVersion: 'v4.2',
    snapshotDate: '2026-12-22',
    title: 'Port Logistics Export Receivable — Single Obligor',
    debtorAlias: 'Accra Port Logistics Ltd',
    debtorRegTier: 'Mid-Cap Corporate · 11 yrs operating',
    jurisdiction: 'Ghana',
    sector: 'Logistics & Ports',
    assetType: 'Export Invoice',
    principalUsd: 590000,
    accruedUsd: 42000,
    verifiedPaidUsd: 22000,
    claimUsd: 610000,
    indicativePriceUsd: 402600,
    reserveUsd: 378000,
    enforceability: 'Enforceable — Verified',
    governingLaw: 'Laws of the Republic of Ghana',
    liensSummary: 'No prior statutory lien noted in registry search (18 Dec 2026).',
    collateralSummary: 'Assignment of harbour service receipts + parent guarantee',
    status: 'Auction Live',
    closingWindow: '18h remaining',
    eligible: true,
    priorRecoveryNote: '148 days past due; 2 formal demands served; $22K verified partial payment; no litigation initiated.',
    legalNote: 'Governing law Ghana; no active injunction or counter-suit registered.',
    commercialTerms: 'Non-recourse assignment; closing contingent on legal deed perfection and BoldFi settlement verification.',
    settlementCycle: 'T+10 business days post award',
    bidValidityDays: 30,
  },
  {
    id: 'OPP-402',
    drrId: 'DRR-88210',
    drrVersion: 'v6.1',
    snapshotDate: '2026-12-20',
    title: 'East Africa Agri-Trade Secured Invoice',
    debtorAlias: 'Rift Valley Agro Ltd',
    debtorRegTier: 'Regional Exporter · Seasonal liquidity stress',
    jurisdiction: 'Kenya',
    sector: 'Agribusiness',
    assetType: 'Trade Receivable',
    principalUsd: 420000,
    accruedUsd: 63400,
    verifiedPaidUsd: 45000,
    claimUsd: 438400,
    indicativePriceUsd: 332000,
    reserveUsd: 298000,
    enforceability: 'Under Legal Review',
    governingLaw: 'Laws of Kenya',
    liensSummary: 'First-ranking warehouse receipt charge registered; transfer addendum under review.',
    collateralSummary: 'Registered warehouse receipts (Shimanzi silos)',
    status: 'Buyback Eligible',
    closingWindow: '5 days',
    eligible: true,
    priorRecoveryNote: 'Statutory demand queued; debtor submitted discounted restructuring proposal.',
    legalNote: 'Security perfection confirmation pending external counsel addendum.',
    commercialTerms: 'Buyback buffer or direct sale subject to legal clearance.',
    settlementCycle: 'T+12 business days post approval',
    bidValidityDays: 45,
  },
  {
    id: 'OPP-403',
    drrId: 'DRR-88601',
    drrVersion: 'v2.4',
    snapshotDate: '2026-12-24',
    title: 'Dar Corridor Grain Export Claim',
    debtorAlias: 'Mombasa Grain Exports',
    debtorRegTier: 'Trading Company · Cooperative posture',
    jurisdiction: 'Tanzania',
    sector: 'Commodities',
    assetType: 'Freight Finance',
    principalUsd: 215000,
    accruedUsd: 8200,
    verifiedPaidUsd: 0,
    claimUsd: 223200,
    indicativePriceUsd: 162900,
    reserveUsd: 148000,
    enforceability: 'Enforceable — Verified',
    governingLaw: 'Laws of Tanzania',
    liensSummary: 'Clean title — unsecured commercial claim.',
    collateralSummary: 'Unsecured — commercial invoice & confirmed bill of lading',
    status: 'Diligence Open',
    closingWindow: '9 days',
    eligible: true,
    priorRecoveryNote: 'Debtor cooperative but liquidity constrained across Q4 shipments.',
    legalNote: 'Clean title; tax clearance filing submitted for cross-border transfer.',
    commercialTerms: 'Sealed-bid submission; standard anti-collusion declarations required.',
    settlementCycle: 'T+10 business days post award',
    bidValidityDays: 30,
  },
  {
    id: 'OPP-404',
    drrId: 'DRR-88740',
    drrVersion: 'v1.5',
    snapshotDate: '2026-12-21',
    title: 'Industrial Supply Chain Distressed Tranche',
    debtorAlias: 'Masked — Eligible Tier A Only',
    debtorRegTier: 'Restricted until qualification approved',
    jurisdiction: 'South Africa',
    sector: 'Manufacturing',
    assetType: 'Collateral Pool',
    principalUsd: 860000,
    accruedUsd: 30000,
    verifiedPaidUsd: 0,
    claimUsd: 890000,
    indicativePriceUsd: 542900,
    reserveUsd: 510000,
    enforceability: 'Conditional',
    governingLaw: 'Laws of South Africa',
    liensSummary: 'Redacted pending Tier A licence clearance.',
    collateralSummary: 'Debenture over plant inventory (Tier A licence required)',
    status: 'Eligible Only',
    closingWindow: '14 days',
    eligible: false,
    restrictionReason: 'Partner lacks active South Africa distressed acquisition licence.',
    priorRecoveryNote: 'Redacted until jurisdiction clearance approved.',
    legalNote: 'Restricted — viewable post eligibility upgrade.',
    commercialTerms: 'Qualification required prior to full data room access.',
    settlementCycle: 'T+15 business days post award',
    bidValidityDays: 60,
  },
];

interface DataRoomDoc {
  docId: string;
  oppId: string;
  name: string;
  category: string;
  classification: 'Confidential' | 'Restricted';
  format: string;
  lastAccess: string;
  previewSummary: string;
}

const DATA_ROOM_DOCS: DataRoomDoc[] = [
  { docId: 'DR-01', oppId: 'OPP-401', name: 'DRR Authoritative Claim Snapshot (v4.2)', category: 'DRR Snapshot', classification: 'Confidential', format: 'PDF · Watermarked', lastAccess: 'Today 11:20', previewSummary: 'Locked authoritative balance snapshot confirming $590,000 principal, $42,000 accrued contractual interest, and $22,000 verified partial payment. Net claim: $610,000.' },
  { docId: 'DR-02', oppId: 'OPP-401', name: 'Commercial Invoice & Bill of Lading Pack', category: 'Trade Evidence', classification: 'Confidential', format: 'PDF · Watermarked', lastAccess: 'Today 09:42', previewSummary: 'Signed commercial invoices, port customs release receipts, and stamped bill of lading confirming goods delivery without quality discrepancy.' },
  { docId: 'DR-03', oppId: 'OPP-401', name: 'External Counsel Enforceability Opinion', category: 'Legal Opinion', classification: 'Restricted', format: 'PDF · Watermarked', lastAccess: 'Yesterday 16:10', previewSummary: 'Ghanaian counsel confirms valid assignability under clause 14.2 of the master trade agreement; no pending injunctions found in High Court registry.' },
  { docId: 'DR-04', oppId: 'OPP-401', name: 'Redacted Prior Collection & Demand Log', category: 'Recovery Log', classification: 'Confidential', format: 'PDF · Watermarked', lastAccess: '2026-12-24', previewSummary: 'Summary of 11 collection calls, 2 statutory demand notices, and field visit inspection notes dated 04 Nov 2026.' },
];

interface SavedValuation {
  id: string;
  oppId: string;
  timestamp: string;
  haircutPct: number;
  costUsd: number;
  months: number;
  netUsd: number;
  roiPct: string;
}

const CHART_COLORS = ['#0052ff', '#10b981', '#8b5cf6', '#f59e0b'];

export function LiquidationMarketplaceModule({
  activeRole: _activeRole,
  navigate,
}: {
  activeRole?: RoleId;
  navigate: (path: string) => void;
}) {
  const [tab, setTab] = useState<TabId>('overview');
  const [selectedId, setSelectedId] = useState<string>('OPP-401');
  const [watchlist, setWatchlist] = useState<string[]>(['OPP-401', 'OPP-403']);
  const [search, setSearch] = useState('');
  const [countryFilter, setCountryFilter] = useState('all');
  const [assetFilter, setAssetFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [eligibleOnly, setEligibleOnly] = useState(false);

  // Private valuation calculator & saved snapshots
  const [haircutPct, setHaircutPct] = useState<number[]>([34]);
  const [costUsd, setCostUsd] = useState('18000');
  const [targetMonths, setTargetMonths] = useState('9');
  const [privateNote, setPrivateNote] = useState('Strong harbour receipts coverage — monitor FX transfer timing.');
  const [savedValuations, setSavedValuations] = useState<SavedValuation[]>([
    { id: 'VAL-01', oppId: 'OPP-401', timestamp: '2026-12-24 14:10', haircutPct: 32, costUsd: 16500, months: 8, netUsd: 398300, roiPct: '-1.1' },
  ]);

  // Data room
  const [docCategoryFilter, setDocCategoryFilter] = useState('all');
  const [previewDoc, setPreviewDoc] = useState<DataRoomDoc | null>(null);
  const [docRequestOpen, setDocRequestOpen] = useState(false);
  const [docRequestText, setDocRequestText] = useState('');
  const [auditLog, setAuditLog] = useState([
    { time: 'Today 11:20', user: 'K. Mensah', doc: 'DR-01', action: 'Viewed watermarked preview (WM-9941)' },
    { time: 'Today 09:42', user: 'K. Mensah', doc: 'DR-02', action: 'Downloaded watermarked copy (WM-9921)' },
  ]);

  // Intent & Clarification modals
  const [intentOpen, setIntentOpen] = useState(false);
  const [intentAck, setIntentAck] = useState(false);
  const [submittedIntents, setSubmittedIntents] = useState<string[]>(['OPP-401']);
  const [qaOpen, setQaOpen] = useState(false);
  const [qaQuestion, setQaQuestion] = useState('');
  const [qaItems, setQaItems] = useState([
    { oppId: 'OPP-401', q: 'Confirm whether harbour service receipts carry any prior lien.', a: 'No prior statutory lien noted per local registry search dated 18 Dec.', status: 'Answered' },
  ]);

  const selectedOpp = OPPORTUNITIES.find(o => o.id === selectedId) ?? OPPORTUNITIES[0];

  const filteredOpps = useMemo(() => {
    return OPPORTUNITIES.filter(o => {
      if (countryFilter !== 'all' && o.jurisdiction !== countryFilter) return false;
      if (assetFilter !== 'all' && o.assetType !== assetFilter) return false;
      if (statusFilter !== 'all' && o.status !== statusFilter) return false;
      if (eligibleOnly && !o.eligible) return false;
      if (
        search &&
        !o.title.toLowerCase().includes(search.toLowerCase()) &&
        !o.id.toLowerCase().includes(search.toLowerCase()) &&
        !o.drrId.toLowerCase().includes(search.toLowerCase())
      ) {
        return false;
      }
      return true;
    });
  }, [countryFilter, assetFilter, statusFilter, eligibleOnly, search]);

  const filteredDocs = useMemo(
    () => DATA_ROOM_DOCS.filter(d => docCategoryFilter === 'all' || d.category === docCategoryFilter),
    [docCategoryFilter],
  );

  const countryChart = useMemo(() => OPPORTUNITIES.map(o => ({
    name: o.jurisdiction,
    claimK: Math.round(o.claimUsd / 1000),
    indicativeK: Math.round(o.indicativePriceUsd / 1000),
  })), []);

  const sectorChart = useMemo(() => OPPORTUNITIES.map(o => ({
    name: o.sector,
    value: Math.round(o.claimUsd / 1000),
  })), []);

  const toggleWatch = (id: string) => {
    setWatchlist(prev => (prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]));
  };

  const handleOpenPreview = (doc: DataRoomDoc) => {
    setPreviewDoc(doc);
    const trace = `WM-${Math.floor(1000 + Math.random() * 9000)}`;
    setAuditLog(prev => [
      { time: 'Just now', user: 'Current User', doc: doc.docId, action: `Viewed watermarked preview (${trace})` },
      ...prev,
    ]);
  };

  const parsedCost = Number(costUsd) || 0;
  const parsedMonths = Math.max(1, Number(targetMonths) || 9);
  const projectedRecovery = Math.round(selectedOpp.claimUsd * (1 - haircutPct[0] / 100));
  const netRecovery = Math.max(0, projectedRecovery - parsedCost);
  const indicativeRoi =
    selectedOpp.indicativePriceUsd > 0
      ? (((netRecovery - selectedOpp.indicativePriceUsd) / selectedOpp.indicativePriceUsd) * 100).toFixed(1)
      : '0.0';

  const scenarios = useMemo(() => {
    const base = haircutPct[0];
    return [
      { label: 'Upside', haircut: Math.max(5, base - 8), months: Math.max(3, parsedMonths - 3) },
      { label: 'Base', haircut: base, months: parsedMonths },
      { label: 'Downside', haircut: Math.min(80, base + 12), months: parsedMonths + 6 },
    ].map(s => {
      const net = Math.max(0, Math.round(selectedOpp.claimUsd * (1 - s.haircut / 100)) - parsedCost);
      const roi = selectedOpp.indicativePriceUsd > 0 ? (((net - selectedOpp.indicativePriceUsd) / selectedOpp.indicativePriceUsd) * 100).toFixed(1) : '0.0';
      return { ...s, net, roi };
    });
  }, [haircutPct, parsedCost, parsedMonths, selectedOpp]);

  const handleSaveValuation = () => {
    setSavedValuations(prev => [
      {
        id: `VAL-0${prev.length + 1}`,
        oppId: selectedOpp.id,
        timestamp: '2026-12-26 Just now',
        haircutPct: haircutPct[0],
        costUsd: parsedCost,
        months: parsedMonths,
        netUsd: netRecovery,
        roiPct: indicativeRoi,
      },
      ...prev,
    ]);
  };

  return (
    <div className={OVERVIEW_UI.shell}>
      <ModuleHero
        title="Liquidation Marketplace & Opportunities"
        description="Discover eligible distressed receivables, inspect full 6-section dossiers, access watermarked audited diligence rooms, model private multi-scenario valuations, and register participation intent."
        actions={
          <>
            <Button size="sm" variant="outline" className="h-8 gap-1.5 bg-background/70 text-xs" onClick={() => navigate('/bidding-auctions')}>
              Go to Bidding <ArrowUpRight className="size-3.5" />
            </Button>
            <Button size="sm" className="h-8 gap-1.5 text-xs shadow-sm" disabled={!selectedOpp.eligible} onClick={() => setIntentOpen(true)}>
              Register Intent
            </Button>
          </>
        }
        notice={
          <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
            <ShieldAlert className="size-4 shrink-0 text-primary" />
            <span>
              <strong className="text-foreground">Confidentiality & Privacy:</strong>{' '}
              Competing bids and other participants’ private diligence notes are never disclosed. Participation intent does not guarantee allocation or award.
            </span>
          </div>
        }
      />

      <ModuleScopeStrip>
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex flex-wrap items-center gap-2">
            <Store className="size-4 text-primary" />
            <span className="font-semibold text-foreground">Selected Opportunity:</span>
            <Select value={selectedId} onValueChange={setSelectedId}>
              <SelectTrigger className="h-8 w-72 bg-background/85 text-xs"><SelectValue /></SelectTrigger>
              <SelectContent>
                {OPPORTUNITIES.map(o => (
                  <SelectItem key={o.id} value={o.id} className="text-xs">
                    {o.id} · {o.jurisdiction} ({formatUsd(o.claimUsd)})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <StatusPill status={selectedOpp.status} />
          </div>
          <Badge variant="outline" className="text-[10.5px]">
            Snapshot {selectedOpp.drrVersion} · {selectedOpp.snapshotDate}
          </Badge>
        </div>
      </ModuleScopeStrip>

      <div className={OVERVIEW_UI.tabsShell}>
        <ModuleTabBar tabs={TABS} activeId={tab} onChange={setTab} layoutId="group-e-m20-tabs" />

        <div className={OVERVIEW_UI.tabBody}>
          {/* ── OVERVIEW ───────────────────────────────────────────────── */}
          {tab === 'overview' && (
            <>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                <KpiTile icon={Store} label="Total Listings" value={OPPORTUNITIES.length} note={`${formatUsd(OPPORTUNITIES.reduce((s, o) => s + o.claimUsd, 0))} nominal`} tone="info" onClick={() => setTab('discover')} />
                <KpiTile icon={ShieldCheck} label="Partner Eligible" value={OPPORTUNITIES.filter(o => o.eligible).length} note="1 licence-restricted" tone="success" />
                <KpiTile icon={Clock} label="Closing Soon" value="1" note="OPP-401 (18h left)" tone="warning" onClick={() => navigate('/bidding-auctions')} />
                <KpiTile icon={BookmarkCheck} label="Watchlisted" value={watchlist.length} note="Tracked opportunities" tone="info" onClick={() => setTab('watchlist')} />
                <KpiTile icon={Eye} label="Intent Registered" value={submittedIntents.length} note="Confidentiality signed" tone="success" />
                <KpiTile icon={FolderLock} label="Data Room Docs" value={DATA_ROOM_DOCS.length} note="Watermarked & audited" tone="neutral" onClick={() => setTab('dataroom')} />
                <KpiTile icon={Calculator} label="Saved Models" value={savedValuations.length} note="Private partner-only" tone="neutral" onClick={() => setTab('valuation')} />
                <KpiTile icon={MessageSquare} label="Q&A Items" value={qaItems.length} note="Tracked clarifications" tone="info" />
              </div>

              <div className="grid gap-4 lg:grid-cols-2">
                <PanelCard icon={BarChart3} title="Claim vs Indicative Price ($K)" description="Marketplace pricing overview by jurisdiction">
                  <div className="h-60">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={countryChart} margin={{ top: 8, right: 12, left: -12, bottom: 4 }}>
                        <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.25} />
                        <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                        <YAxis tick={{ fontSize: 11 }} />
                        <Tooltip formatter={v => `$${v ?? 0}K`} />
                        <Legend wrapperStyle={{ fontSize: 11 }} />
                        <Bar dataKey="claimK" name="Claim Value" fill="#94a3b8" radius={[6, 6, 0, 0]} />
                        <Bar dataKey="indicativeK" name="Indicative Price" fill="#0052ff" radius={[6, 6, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </PanelCard>

                <PanelCard icon={Store} title="Exposure by Debtor Sector" description="Share of nominal value ($K) currently listed">
                  <div className="h-60">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie data={sectorChart} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={52} outerRadius={86} paddingAngle={3}>
                          {sectorChart.map((_, idx) => <Cell key={idx} fill={CHART_COLORS[idx % CHART_COLORS.length]} />)}
                        </Pie>
                        <Tooltip formatter={v => `$${v ?? 0}K`} />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                </PanelCard>
              </div>
            </>
          )}

          {/* ── DISCOVER & REGISTER ────────────────────────────────────── */}
          {tab === 'discover' && (
            <PanelCard
              icon={Search}
              title="Opportunity Discovery & Eligibility Register"
              description={`Supports all ${LIQUIDATION_STATUSES.length} official marketplace lifecycle statuses with licensing checks`}
              action={
                <div className="flex flex-wrap items-center gap-2">
                  <Input placeholder="Search ID, DRR, title..." value={search} onChange={e => setSearch(e.target.value)} className="h-8 w-44 text-xs" />
                  <Select value={countryFilter} onValueChange={setCountryFilter}>
                    <SelectTrigger className="h-8 w-32 text-xs"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Countries</SelectItem>
                      <SelectItem value="Ghana">Ghana</SelectItem>
                      <SelectItem value="Kenya">Kenya</SelectItem>
                      <SelectItem value="Tanzania">Tanzania</SelectItem>
                      <SelectItem value="South Africa">South Africa</SelectItem>
                    </SelectContent>
                  </Select>
                  <Select value={assetFilter} onValueChange={setAssetFilter}>
                    <SelectTrigger className="h-8 w-36 text-xs"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Assets</SelectItem>
                      <SelectItem value="Trade Receivable">Trade Receivable</SelectItem>
                      <SelectItem value="Export Invoice">Export Invoice</SelectItem>
                      <SelectItem value="Freight Finance">Freight Finance</SelectItem>
                      <SelectItem value="Collateral Pool">Collateral Pool</SelectItem>
                    </SelectContent>
                  </Select>
                  <Select value={statusFilter} onValueChange={setStatusFilter}>
                    <SelectTrigger className="h-8 w-36 text-xs"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All 16 Statuses</SelectItem>
                      {LIQUIDATION_STATUSES.map(st => <SelectItem key={st} value={st}>{st}</SelectItem>)}
                    </SelectContent>
                  </Select>
                  <label className="flex items-center gap-1.5 text-xs text-muted-foreground">
                    <Checkbox checked={eligibleOnly} onCheckedChange={v => setEligibleOnly(Boolean(v))} />
                    Eligible
                  </label>
                </div>
              }
            >
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Opportunity</TableHead>
                      <TableHead>Jurisdiction / Type</TableHead>
                      <TableHead>Claim vs Indicative</TableHead>
                      <TableHead>Enforceability</TableHead>
                      <TableHead>Status / Window</TableHead>
                      <TableHead>Eligibility</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredOpps.map(o => (
                      <TableRow key={o.id}>
                        <TableCell className="text-xs">
                          <div className="font-mono font-semibold text-primary">{o.id} · {o.drrId}</div>
                          <div className="font-medium">{o.title}</div>
                        </TableCell>
                        <TableCell className="text-xs">
                          <div>{o.jurisdiction}</div>
                          <div className="text-[11px] text-muted-foreground">{o.assetType}</div>
                        </TableCell>
                        <TableCell className="text-xs tabular-nums">
                          <div className="font-semibold">{formatUsd(o.indicativePriceUsd)}</div>
                          <div className="text-[11px] text-muted-foreground">of {formatUsd(o.claimUsd)}</div>
                        </TableCell>
                        <TableCell><StatusPill status={o.enforceability} /></TableCell>
                        <TableCell className="text-xs">
                          <StatusPill status={o.status} />
                          <div className="mt-0.5 text-[10.5px] text-muted-foreground">{o.closingWindow}</div>
                        </TableCell>
                        <TableCell className="max-w-[180px] text-xs">
                          {o.eligible ? (
                            <StatusPill status="Eligible" tone="success" />
                          ) : (
                            <div className="space-y-0.5">
                              <StatusPill status="Restricted" tone="danger" />
                              <p className="text-[10px] leading-tight text-muted-foreground">{o.restrictionReason}</p>
                            </div>
                          )}
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end gap-1">
                            <Button size="icon" variant="ghost" className="size-7" onClick={() => toggleWatch(o.id)}>
                              {watchlist.includes(o.id) ? <BookmarkCheck className="size-3.5 text-primary" /> : <Bookmark className="size-3.5" />}
                            </Button>
                            <Button size="xs" variant="outline" onClick={() => { setSelectedId(o.id); setTab('detail'); }}>Inspect</Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </PanelCard>
          )}

          {/* ── OPPORTUNITY DETAIL (6 SUB-TABS) ────────────────────────── */}
          {tab === 'detail' && (
            <PanelCard
              icon={Eye}
              title={`${selectedOpp.id} — ${selectedOpp.title}`}
              description={`Read-only claim snapshot (${selectedOpp.drrVersion} dated ${selectedOpp.snapshotDate}) · Competing bids are never shown`}
            >
              <Tabs defaultValue="summary">
                <TabsList className="mb-4 flex flex-wrap gap-1">
                  <TabsTrigger value="summary">Overview</TabsTrigger>
                  <TabsTrigger value="drr">Receivable & DRR</TabsTrigger>
                  <TabsTrigger value="debtor">Debtor</TabsTrigger>
                  <TabsTrigger value="legal">Legal & Enforceability</TabsTrigger>
                  <TabsTrigger value="recovery">Recovery</TabsTrigger>
                  <TabsTrigger value="commercial">Commercial</TabsTrigger>
                </TabsList>
                <TabsContent value="summary" className="grid gap-3 text-xs sm:grid-cols-3">
                  <div className="rounded-xl border border-border/60 bg-background/55 p-3.5">
                    <p className="text-[10.5px] text-muted-foreground uppercase">Claim Value</p>
                    <p className="mt-1 text-lg font-semibold tabular-nums">{formatUsd(selectedOpp.claimUsd)}</p>
                  </div>
                  <div className="rounded-xl border border-border/60 bg-background/55 p-3.5">
                    <p className="text-[10.5px] text-muted-foreground uppercase">Indicative Guide</p>
                    <p className="mt-1 text-lg font-semibold text-primary tabular-nums">{formatUsd(selectedOpp.indicativePriceUsd)}</p>
                  </div>
                  <div className="rounded-xl border border-border/60 bg-background/55 p-3.5">
                    <p className="text-[10.5px] text-muted-foreground uppercase">Closing Window</p>
                    <p className="mt-1 text-lg font-semibold">{selectedOpp.closingWindow}</p>
                  </div>
                </TabsContent>
                <TabsContent value="drr" className="text-xs">
                  <div className="rounded-xl border border-border/60 bg-background/55 p-4 space-y-3">
                    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                      <div><p className="text-[10px] text-muted-foreground">Principal</p><p className="font-semibold tabular-nums">{formatUsd(selectedOpp.principalUsd)}</p></div>
                      <div><p className="text-[10px] text-muted-foreground">Accrued</p><p className="font-semibold tabular-nums">{formatUsd(selectedOpp.accruedUsd)}</p></div>
                      <div><p className="text-[10px] text-muted-foreground">Verified Paid</p><p className="font-semibold text-success tabular-nums">{formatUsd(selectedOpp.verifiedPaidUsd)}</p></div>
                      <div><p className="text-[10px] text-muted-foreground">Net Claim</p><p className="font-semibold text-primary tabular-nums">{formatUsd(selectedOpp.claimUsd)}</p></div>
                    </div>
                    <Button size="xs" variant="outline" onClick={() => navigate('/receivable-drr')}>Open Authoritative DRR Workspace</Button>
                  </div>
                </TabsContent>
                <TabsContent value="debtor" className="text-xs">
                  <div className="rounded-xl border border-border/60 bg-background/55 p-4 space-y-1.5">
                    <p className="font-semibold">{selectedOpp.debtorAlias}</p>
                    <p className="text-muted-foreground">{selectedOpp.debtorRegTier}</p>
                    <p className="text-muted-foreground">Jurisdiction: {selectedOpp.jurisdiction} · Sector: {selectedOpp.sector}</p>
                  </div>
                </TabsContent>
                <TabsContent value="legal" className="text-xs">
                  <div className="rounded-xl border border-border/60 bg-background/55 p-4 space-y-2">
                    <StatusPill status={selectedOpp.enforceability} />
                    <p><strong className="text-foreground">Governing Law:</strong> {selectedOpp.governingLaw}</p>
                    <p><strong className="text-foreground">Collateral:</strong> {selectedOpp.collateralSummary}</p>
                    <p><strong className="text-foreground">Liens Check:</strong> {selectedOpp.liensSummary}</p>
                    <p className="text-muted-foreground">{selectedOpp.legalNote}</p>
                  </div>
                </TabsContent>
                <TabsContent value="recovery" className="text-xs">
                  <div className="rounded-xl border border-border/60 bg-background/55 p-4">
                    <p className="font-semibold">Prior Recovery Summary</p>
                    <p className="mt-1 text-muted-foreground">{selectedOpp.priorRecoveryNote}</p>
                  </div>
                </TabsContent>
                <TabsContent value="commercial" className="text-xs">
                  <div className="rounded-xl border border-border/60 bg-background/55 p-4 space-y-1.5">
                    <p><strong>Reserve Floor:</strong> {formatUsd(selectedOpp.reserveUsd)}</p>
                    <p><strong>Settlement Cycle:</strong> {selectedOpp.settlementCycle}</p>
                    <p><strong>Bid Validity Required:</strong> {selectedOpp.bidValidityDays} days</p>
                    <p className="text-muted-foreground">{selectedOpp.commercialTerms}</p>
                  </div>
                </TabsContent>
              </Tabs>
            </PanelCard>
          )}

          {/* ── DILIGENCE & DATA ROOM ──────────────────────────────────── */}
          {tab === 'dataroom' && (
            <div className="grid gap-4 lg:grid-cols-5">
              <PanelCard
                icon={FolderLock}
                title="Watermarked Diligence Data Room"
                description="Previews display dynamic partner watermarks and record every access event"
                className="lg:col-span-3"
                action={
                  <div className="flex flex-wrap items-center gap-1.5">
                    <Select value={docCategoryFilter} onValueChange={setDocCategoryFilter}>
                      <SelectTrigger className="h-7 w-32 text-[11px]"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Categories</SelectItem>
                        <SelectItem value="DRR Snapshot">DRR Snapshot</SelectItem>
                        <SelectItem value="Trade Evidence">Trade Evidence</SelectItem>
                        <SelectItem value="Legal Opinion">Legal Opinion</SelectItem>
                        <SelectItem value="Recovery Log">Recovery Log</SelectItem>
                      </SelectContent>
                    </Select>
                    <Button size="xs" variant="outline" className="gap-1" onClick={() => setDocRequestOpen(true)}>
                      <Upload className="size-3" /> Request Doc
                    </Button>
                    <Button size="xs" variant="outline" className="gap-1" onClick={() => setQaOpen(true)}>
                      <MessageSquare className="size-3" /> Ask Q&A
                    </Button>
                  </div>
                }
              >
                <div className="space-y-2.5">
                  {filteredDocs.map(doc => (
                    <div key={doc.docId} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border/60 bg-background/55 p-3 text-xs">
                      <div className="min-w-0">
                        <p className="flex items-center gap-1.5 font-medium">
                          <FileLock2 className="size-3.5 text-primary" />
                          {doc.name}
                        </p>
                        <p className="mt-0.5 text-[10.5px] text-muted-foreground">
                          {doc.category} · {doc.classification} · {doc.format} · {doc.lastAccess}
                        </p>
                      </div>
                      <Button size="xs" variant="outline" onClick={() => handleOpenPreview(doc)}>
                        Watermarked Preview
                      </Button>
                    </div>
                  ))}
                </div>
              </PanelCard>

              <PanelCard icon={ShieldCheck} title="Access Audit Log" description="Immutable trace of data room views" className="lg:col-span-2">
                <ul className="space-y-2 text-xs">
                  {auditLog.map((entry, idx) => (
                    <li key={idx} className="rounded-lg border border-border/50 bg-background/50 p-2.5">
                      <div className="flex items-center justify-between text-[10.5px] text-muted-foreground">
                        <span className="font-mono font-semibold text-primary">{entry.doc}</span>
                        <span>{entry.time}</span>
                      </div>
                      <p className="mt-0.5 font-medium">{entry.user} — {entry.action}</p>
                    </li>
                  ))}
                </ul>
              </PanelCard>
            </div>
          )}

          {/* ── PRIVATE VALUATION ──────────────────────────────────────── */}
          {tab === 'valuation' && (
            <div className="space-y-4">
              <PanelCard
                icon={Calculator}
                title="Private Partner Valuation & 3-Scenario Sensitivity"
                description="Strictly private to your organisation — never exposed to BoldFi or competing bidders"
                action={
                  <Button size="xs" className="gap-1" onClick={handleSaveValuation}>
                    <Save className="size-3" /> Save Snapshot
                  </Button>
                }
              >
                <div className="grid gap-5 lg:grid-cols-2">
                  <div className="space-y-4 rounded-xl border border-border/60 bg-background/55 p-4 text-xs">
                    <div className="flex items-center justify-between">
                      <Label className="text-xs font-semibold">Base Recovery Haircut</Label>
                      <Badge variant="outline" className="tabular-nums">{haircutPct[0]}%</Badge>
                    </div>
                    <Slider value={haircutPct} onValueChange={setHaircutPct} min={5} max={75} step={1} />
                    <div className="grid gap-3 sm:grid-cols-2">
                      <div className="space-y-1">
                        <Label className="text-xs">Est. Legal / Servicing Cost (USD)</Label>
                        <Input type="number" value={costUsd} onChange={e => setCostUsd(e.target.value)} className="h-9 text-xs" />
                      </div>
                      <div className="space-y-1">
                        <Label className="text-xs">Base Horizon (Months)</Label>
                        <Input type="number" value={targetMonths} onChange={e => setTargetMonths(e.target.value)} className="h-9 text-xs" />
                      </div>
                    </div>
                  </div>

                  <div className="grid gap-2.5">
                    {scenarios.map(sc => (
                      <div key={sc.label} className="flex items-center justify-between rounded-xl border border-border/60 bg-background/55 px-3.5 py-2.5 text-xs">
                        <div>
                          <p className="font-semibold">{sc.label} Case</p>
                          <p className="text-[11px] text-muted-foreground">{sc.haircut}% haircut · {sc.months} months</p>
                        </div>
                        <div className="text-right tabular-nums">
                          <p className="font-semibold text-primary">{formatUsd(sc.net)} net</p>
                          <p className="text-[11px] text-muted-foreground">{sc.roi}% vs guide</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </PanelCard>

              <PanelCard icon={Save} title="Saved Valuation Snapshots" description="Compare internal models prior to auction bidding">
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>ID</TableHead>
                        <TableHead>Opportunity</TableHead>
                        <TableHead>Haircut / Horizon</TableHead>
                        <TableHead>Net Recovery</TableHead>
                        <TableHead>vs Guide</TableHead>
                        <TableHead>Saved</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {savedValuations.map(sv => (
                        <TableRow key={sv.id}>
                          <TableCell className="font-mono text-xs font-semibold text-primary">{sv.id}</TableCell>
                          <TableCell className="text-xs">{sv.oppId}</TableCell>
                          <TableCell className="text-xs">{sv.haircutPct}% · {sv.months}m</TableCell>
                          <TableCell className="text-xs font-semibold tabular-nums">{formatUsd(sv.netUsd)}</TableCell>
                          <TableCell className="text-xs tabular-nums">{sv.roiPct}%</TableCell>
                          <TableCell className="text-[11px] text-muted-foreground">{sv.timestamp}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </PanelCard>
            </div>
          )}

          {/* ── WATCHLIST & INTENT ─────────────────────────────────────── */}
          {tab === 'watchlist' && (
            <div className="grid gap-4 lg:grid-cols-2">
              <div className="space-y-4">
                <PanelCard icon={BookmarkCheck} title="Tracked Watchlist" description="Opportunities saved by your team">
                  <div className="space-y-2.5">
                    {OPPORTUNITIES.filter(o => watchlist.includes(o.id)).map(o => (
                      <div key={o.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border/60 bg-background/55 p-3 text-xs">
                        <div>
                          <p className="font-semibold">{o.id} · {o.title}</p>
                          <p className="text-[11px] text-muted-foreground">{o.jurisdiction} · {formatUsd(o.indicativePriceUsd)} guide · {o.closingWindow}</p>
                        </div>
                        <div className="flex items-center gap-1.5">
                          {submittedIntents.includes(o.id) ? (
                            <Button size="xs" variant="outline" onClick={() => setSubmittedIntents(prev => prev.filter(x => x !== o.id))}>Withdraw Intent</Button>
                          ) : (
                            <Button size="xs" onClick={() => { setSelectedId(o.id); setIntentOpen(true); }}>Declare Intent</Button>
                          )}
                          {o.status === 'Auction Live' && (
                            <Button size="xs" className="gap-1" onClick={() => navigate('/bidding-auctions')}>Bid <ArrowUpRight className="size-3" /></Button>
                          )}
                          <Button size="icon" variant="ghost" className="size-7 text-muted-foreground" onClick={() => toggleWatch(o.id)}>
                            <Trash2 className="size-3.5" />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                </PanelCard>

                <PanelCard icon={ShieldCheck} title="Private Diligence Notes" description="Partner-internal only — never shared externally">
                  <Textarea rows={3} value={privateNote} onChange={e => setPrivateNote(e.target.value)} className="text-xs" />
                </PanelCard>
              </div>

              <PanelCard icon={MessageSquare} title="Clarification Q&A Register" description="Logged anonymised questions and official responses">
                <div className="space-y-2.5">
                  {qaItems.map((item, idx) => (
                    <div key={idx} className="rounded-xl border border-border/60 bg-background/55 p-3 text-xs">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono font-semibold text-primary">{item.oppId}</span>
                        <StatusPill status={item.status} />
                      </div>
                      <p className="mt-1 font-medium">Q: {item.q}</p>
                      <p className="mt-1 text-muted-foreground">A: {item.a}</p>
                    </div>
                  ))}
                </div>
              </PanelCard>
            </div>
          )}
        </div>
      </div>

      {/* Watermarked Document Preview Modal */}
      <Dialog open={Boolean(previewDoc)} onOpenChange={open => !open && setPreviewDoc(null)}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>{previewDoc?.name}</DialogTitle>
            <DialogDescription>{previewDoc?.category} · {previewDoc?.classification} · Watermarked View</DialogDescription>
          </DialogHeader>
          <div className="relative overflow-hidden rounded-xl border border-border/70 bg-muted/40 p-5 text-xs">
            <div className="pointer-events-none select-none absolute inset-0 flex items-center justify-center -rotate-12 text-lg font-bold tracking-widest text-foreground/[0.06] uppercase">
              APEX RECOVERY · CONFIDENTIAL
            </div>
            <p className="relative leading-relaxed text-foreground">{previewDoc?.previewSummary}</p>
            <p className="relative mt-4 border-t border-border/50 pt-2 text-[10.5px] font-mono text-muted-foreground">
              Watermarked for Apex Recovery Partners · Access logged in immutable audit trail.
            </p>
          </div>
          <DialogFooter>
            <Button size="sm" onClick={() => setPreviewDoc(null)}>Close Preview</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Register Intent Modal */}
      <Dialog open={intentOpen} onOpenChange={setIntentOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Register Participation Intent ({selectedOpp.id})</DialogTitle>
            <DialogDescription>Intent registration does not constitute a binding bid or guarantee allocation.</DialogDescription>
          </DialogHeader>
          <label className="flex items-start gap-2 rounded-xl border border-border/60 bg-muted/30 p-3 text-xs">
            <Checkbox checked={intentAck} onCheckedChange={v => setIntentAck(Boolean(v))} className="mt-0.5" />
            <span className="text-[11px] leading-relaxed text-muted-foreground">
              I confirm Apex Recovery Partners will maintain confidentiality, comply with anti-collusion rules, and has no undisclosed conflict regarding {selectedOpp.debtorAlias}.
            </span>
          </label>
          <DialogFooter>
            <Button variant="outline" size="sm" onClick={() => setIntentOpen(false)}>Cancel</Button>
            <Button size="sm" disabled={!intentAck} onClick={() => { setSubmittedIntents(prev => (prev.includes(selectedOpp.id) ? prev : [...prev, selectedOpp.id])); setIntentOpen(false); setIntentAck(false); setTab('watchlist'); }}>Confirm Intent</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Request Missing Doc Modal */}
      <Dialog open={docRequestOpen} onOpenChange={setDocRequestOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Request Additional Diligence Document</DialogTitle>
            <DialogDescription>Requests are routed to the BoldFi marketplace desk.</DialogDescription>
          </DialogHeader>
          <Textarea rows={3} value={docRequestText} onChange={e => setDocRequestText(e.target.value)} placeholder="Specify missing certificate, registry search, or addendum..." className="text-xs" />
          <DialogFooter>
            <Button variant="outline" size="sm" onClick={() => setDocRequestOpen(false)}>Cancel</Button>
            <Button size="sm" disabled={!docRequestText.trim()} onClick={() => { setQaItems(prev => [{ oppId: selectedOpp.id, q: `[Document Request] ${docRequestText.trim()}`, a: 'Logged with BoldFi data room desk.', status: 'Pending' }, ...prev]); setDocRequestOpen(false); setDocRequestText(''); }}>Submit Request</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Ask Clarification Dialog */}
      <Dialog open={qaOpen} onOpenChange={setQaOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Submit Marketplace Clarification ({selectedOpp.id})</DialogTitle>
            <DialogDescription>Questions are anonymised before sharing official answers with qualified participants.</DialogDescription>
          </DialogHeader>
          <Textarea rows={3} value={qaQuestion} onChange={e => setQaQuestion(e.target.value)} placeholder="Ask regarding documentation, tax treatment, or collateral perfection..." className="text-xs" />
          <DialogFooter>
            <Button variant="outline" size="sm" onClick={() => setQaOpen(false)}>Cancel</Button>
            <Button size="sm" disabled={!qaQuestion.trim()} onClick={() => { setQaItems(prev => [{ oppId: selectedOpp.id, q: qaQuestion.trim(), a: 'Pending BoldFi marketplace desk response.', status: 'Pending' }, ...prev]); setQaOpen(false); setQaQuestion(''); }}>Submit Question</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
