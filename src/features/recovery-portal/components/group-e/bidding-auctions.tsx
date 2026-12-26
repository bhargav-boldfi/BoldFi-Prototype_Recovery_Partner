import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowUpRight,
  Award,
  BarChart3,
  Bell,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  FileCheck2,
  Gavel,
  History,
  Lock,
  RotateCcw,
  ShieldAlert,
  TrendingUp,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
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
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet';
import { Switch } from '@/components/ui/switch';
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
import { canApproveBid } from './group-e-data';

type TabId =
  | 'overview'
  | 'auctions'
  | 'prep'
  | 'approvals'
  | 'monitoring'
  | 'awards';

const TABS = [
  { id: 'overview', label: 'Overview', icon: BarChart3 },
  { id: 'auctions', label: 'Auctions & Registration', icon: Gavel },
  { id: 'prep', label: 'Bid Prep & Limits', icon: TrendingUp },
  { id: 'approvals', label: 'Approvals & Submit', icon: ClipboardCheck },
  { id: 'monitoring', label: 'Live Monitoring', icon: Clock },
  { id: 'awards', label: 'Awards & Analytics', icon: Award },
] as const;

interface AuctionRecord {
  id: string;
  opportunityId: string;
  title: string;
  format: 'Sealed-Bid' | 'English Dynamic' | 'Dutch Reverse';
  jurisdiction: string;
  claimUsd: number;
  reserveUsd: number;
  minIncrementUsd: number;
  closingText: string;
  settlementTerms: string;
  extensionRule: string;
  eligibilityReq: string;
  deadlineClosed: boolean;
  registered: boolean;
  status: 'Live' | 'Closing Soon' | 'Awarded' | 'Closed';
  rulesNote: string;
}

interface BidVersion {
  version: number;
  timestamp: string;
  amountUsd: number;
  status: 'Superseded' | 'Pending Approval' | 'Returned for Revision' | 'Submitted' | 'Withdrawn' | 'Awarded';
  preparedBy: string;
  approvedBy?: string;
  note: string;
}

interface PartnerBid {
  bidId: string;
  auctionId: string;
  title: string;
  amountUsd: number;
  internalMaxLimitUsd: number;
  estFeesUsd: number;
  validityDays: number;
  paymentTerms: string;
  execTimeline: string;
  fundingReady: boolean;
  fundingRef: string;
  preparedBy: string;
  approvedBy?: string;
  receiptRef?: string;
  receiptHash?: string;
  returnNote?: string;
  status: 'Draft' | 'Pending Approval' | 'Returned for Revision' | 'Submitted' | 'Withdrawn' | 'Awarded';
  versions: BidVersion[];
}

interface OutcomeRow {
  auctionId: string;
  bidId: string;
  title: string;
  ourBidUsd: number;
  reserveUsd: number;
  outcome: 'Awarded' | 'Not Selected' | 'Reserve Not Met' | 'Under Evaluation' | 'Cancelled';
  settlementRef?: string;
  date: string;
}

const INITIAL_AUCTIONS: AuctionRecord[] = [
  {
    id: 'AUC-201',
    opportunityId: 'OPP-401',
    title: 'Accra Port Logistics Export Receivable',
    format: 'Sealed-Bid',
    jurisdiction: 'Ghana',
    claimUsd: 610000,
    reserveUsd: 378000,
    minIncrementUsd: 5000,
    closingText: '18h remaining',
    settlementTerms: 'T+10 business days via USD escrow wire',
    extensionRule: 'BoldFi may extend up to 24h for material addendum notices.',
    eligibilityReq: 'Active Ghana recovery licence + separate auction authorisation',
    deadlineClosed: false,
    registered: true,
    status: 'Closing Soon',
    rulesNote: 'Single revision permitted up to 2 hours prior to close. Strictly confidential.',
  },
  {
    id: 'AUC-202',
    opportunityId: 'OPP-403',
    title: 'Mombasa Grain Export Freight Claim',
    format: 'Sealed-Bid',
    jurisdiction: 'Tanzania',
    claimUsd: 223200,
    reserveUsd: 148000,
    minIncrementUsd: 2500,
    closingText: '9 days remaining',
    settlementTerms: 'T+10 business days post formal award notice',
    extensionRule: 'No automatic soft-close extension for sealed-bid round.',
    eligibilityReq: 'Tanzania cross-border licence + signed NDA',
    deadlineClosed: false,
    registered: false,
    status: 'Live',
    rulesNote: '30-day binding validity; T+10 wire settlement on award.',
  },
  {
    id: 'AUC-203',
    opportunityId: 'OPP-392',
    title: 'Savannah Freight Services Receivable',
    format: 'English Dynamic',
    jurisdiction: 'Nigeria',
    claimUsd: 285000,
    reserveUsd: 155000,
    minIncrementUsd: 5000,
    closingText: 'Closed 29 Nov',
    settlementTerms: 'T+10 wire — completed',
    extensionRule: '5-minute anti-sniping extension applied.',
    eligibilityReq: 'Nigeria Tier 1 recovery licence',
    deadlineClosed: true,
    registered: true,
    status: 'Awarded',
    rulesNote: 'Completed; execution tracked under EXE-503.',
  },
];

const INITIAL_BIDS: PartnerBid[] = [
  {
    bidId: 'BID-701',
    auctionId: 'AUC-201',
    title: 'Accra Port Logistics Export Receivable',
    amountUsd: 402600,
    internalMaxLimitUsd: 420000,
    estFeesUsd: 4500,
    validityDays: 30,
    paymentTerms: 'T+10 USD wire post award',
    execTimeline: '21 calendar days to closing',
    fundingReady: true,
    fundingRef: 'FAC-USD-2026-09 ($1.5M undrawn)',
    preparedBy: 'K. Mensah',
    status: 'Pending Approval',
    versions: [
      {
        version: 1,
        timestamp: '2026-12-23 14:15',
        amountUsd: 390000,
        status: 'Superseded',
        preparedBy: 'K. Mensah',
        approvedBy: 'R. Adebayo',
        note: 'Initial indicative sealed bid submitted prior to harbour receipt verification.',
      },
      {
        version: 2,
        timestamp: '2026-12-26 09:30',
        amountUsd: 402600,
        status: 'Pending Approval',
        preparedBy: 'K. Mensah',
        note: 'Revised bid within $420K internal ceiling; awaiting maker-checker approval.',
      },
    ],
  },
  {
    bidId: 'BID-688',
    auctionId: 'AUC-203',
    title: 'Savannah Freight Services Receivable',
    amountUsd: 164500,
    internalMaxLimitUsd: 180000,
    estFeesUsd: 3200,
    validityDays: 30,
    paymentTerms: 'T+10 USD wire',
    execTimeline: '20 calendar days',
    fundingReady: true,
    fundingRef: 'FAC-USD-2026-04',
    preparedBy: 'T. Balogun',
    approvedBy: 'R. Adebayo',
    receiptRef: 'RCPT-88412',
    receiptHash: 'sha256:41f8…9b2d',
    status: 'Awarded',
    versions: [
      {
        version: 1,
        timestamp: '2026-11-28 16:40',
        amountUsd: 164500,
        status: 'Awarded',
        preparedBy: 'T. Balogun',
        approvedBy: 'R. Adebayo',
        note: 'Winning bid — handed off to execution transaction EXE-503.',
      },
    ],
  },
];

const OUTCOME_REGISTER: OutcomeRow[] = [
  { auctionId: 'AUC-203', bidId: 'BID-688', title: 'Savannah Freight Services', ourBidUsd: 164500, reserveUsd: 155000, outcome: 'Awarded', settlementRef: 'EXE-503', date: '2026-11-29' },
  { auctionId: 'AUC-198', bidId: 'BID-672', title: 'Kumasi Cold Storage Pool', ourBidUsd: 192000, reserveUsd: 210000, outcome: 'Reserve Not Met', date: '2026-11-12' },
  { auctionId: 'AUC-194', bidId: 'BID-660', title: 'Kisumu Millers Receivable', ourBidUsd: 128000, reserveUsd: 120000, outcome: 'Not Selected', date: '2026-10-25' },
  { auctionId: 'AUC-201', bidId: 'BID-701', title: 'Accra Port Logistics', ourBidUsd: 402600, reserveUsd: 378000, outcome: 'Under Evaluation', date: 'Pending close' },
];

const INITIAL_NOTICES = [
  { id: 'NT-01', auctionId: 'AUC-201', time: '2026-12-26 08:00', text: 'Reminder: Final sealed-bid revision cutoff closes 2 hours before auction close.', ack: false },
  { id: 'NT-02', auctionId: 'AUC-202', time: '2026-12-24 14:30', text: 'Standard closing schedule active — no deadline extensions issued.', ack: true },
];

const BID_ANALYTICS = [
  { quarter: 'Q1', bids: 4, won: 2 },
  { quarter: 'Q2', bids: 6, won: 3 },
  { quarter: 'Q3', bids: 5, won: 3 },
  { quarter: 'Q4', bids: 4, won: 2 },
];

export function BiddingAuctionsModule({
  activeRole,
  navigate,
}: {
  activeRole?: RoleId;
  navigate: (path: string) => void;
}) {
  const [tab, setTab] = useState<TabId>('overview');
  const [auctions, setAuctions] = useState<AuctionRecord[]>(INITIAL_AUCTIONS);
  const [bids, setBids] = useState<PartnerBid[]>(INITIAL_BIDS);
  const [notices, setNotices] = useState(INITIAL_NOTICES);

  const [selectedAuctionId, setSelectedAuctionId] = useState('AUC-201');
  const [auctionSheet, setAuctionSheet] = useState<AuctionRecord | null>(null);
  const [receiptBid, setReceiptBid] = useState<PartnerBid | null>(null);

  // Prep form state
  const [bidAmount, setBidAmount] = useState('405000');
  const [internalMax, setInternalMax] = useState('420000');
  const [estFees, setEstFees] = useState('4500');
  const [validityDays, setValidityDays] = useState('30');
  const [paymentTerms, setPaymentTerms] = useState('T+10 USD wire post award');
  const [execTimeline, setExecTimeline] = useState('21 calendar days to closing');
  const [fundingReady, setFundingReady] = useState(true);
  const [fundingRef, setFundingRef] = useState('FAC-USD-2026-09');

  // Modals
  const [regTarget, setRegTarget] = useState<AuctionRecord | null>(null);
  const [regAck, setRegAck] = useState(false);
  const [returnTarget, setReturnTarget] = useState<PartnerBid | null>(null);
  const [returnNote, setReturnNote] = useState('');

  const canApprove = canApproveBid(activeRole);
  const selectedAuction = auctions.find(a => a.id === selectedAuctionId) ?? auctions[0];
  const parsedBid = Number(bidAmount) || 0;
  const parsedMax = Number(internalMax) || 0;
  const parsedFees = Number(estFees) || 0;
  const exceedsMax = parsedBid > parsedMax && parsedMax > 0;
  const belowReserve = parsedBid > 0 && parsedBid < selectedAuction.reserveUsd;
  const allInCost = parsedBid + parsedFees;
  const pctOfClaim = selectedAuction.claimUsd > 0 ? ((parsedBid / selectedAuction.claimUsd) * 100).toFixed(1) : '0.0';

  const totalActiveValue = useMemo(
    () => bids.filter(b => b.status === 'Pending Approval' || b.status === 'Submitted').reduce((s, b) => s + b.amountUsd, 0),
    [bids],
  );

  const handleRegister = () => {
    if (!regTarget || !regAck) return;
    setAuctions(prev => prev.map(a => (a.id === regTarget.id ? { ...a, registered: true } : a)));
    setRegTarget(null);
    setRegAck(false);
  };

  const handleReviseJump = (bid: PartnerBid) => {
    setSelectedAuctionId(bid.auctionId);
    setBidAmount(String(bid.amountUsd + 2500));
    setInternalMax(String(bid.internalMaxLimitUsd));
    setEstFees(String(bid.estFeesUsd));
    setValidityDays(String(bid.validityDays));
    setPaymentTerms(bid.paymentTerms);
    setExecTimeline(bid.execTimeline);
    setFundingReady(bid.fundingReady);
    setFundingRef(bid.fundingRef);
    setTab('prep');
  };

  const handlePrepareBid = () => {
    if (selectedAuction.deadlineClosed || !selectedAuction.registered || exceedsMax || parsedBid <= 0) return;
    const existing = bids.find(b => b.auctionId === selectedAuction.id);
    if (existing) {
      const nextVersion = existing.versions.length + 1;
      setBids(prev =>
        prev.map(b =>
          b.bidId === existing.bidId
            ? {
                ...b,
                amountUsd: parsedBid,
                internalMaxLimitUsd: parsedMax,
                estFeesUsd: parsedFees,
                validityDays: Number(validityDays) || 30,
                paymentTerms,
                execTimeline,
                fundingReady,
                fundingRef,
                preparedBy: 'Current User',
                approvedBy: undefined,
                returnNote: undefined,
                status: 'Pending Approval',
                versions: [
                  ...b.versions.map(v =>
                    v.status === 'Pending Approval' || v.status === 'Submitted' || v.status === 'Returned for Revision'
                      ? { ...v, status: 'Superseded' as const }
                      : v,
                  ),
                  {
                    version: nextVersion,
                    timestamp: '2026-12-26 Just now',
                    amountUsd: parsedBid,
                    status: 'Pending Approval',
                    preparedBy: 'Current User',
                    note: `Revision v${nextVersion} queued — prior version preserved.`,
                  },
                ],
              }
            : b,
        ),
      );
    } else {
      const newBid: PartnerBid = {
        bidId: `BID-${702 + bids.length}`,
        auctionId: selectedAuction.id,
        title: selectedAuction.title,
        amountUsd: parsedBid,
        internalMaxLimitUsd: parsedMax,
        estFeesUsd: parsedFees,
        validityDays: Number(validityDays) || 30,
        paymentTerms,
        execTimeline,
        fundingReady,
        fundingRef,
        preparedBy: 'Current User',
        status: 'Pending Approval',
        versions: [
          {
            version: 1,
            timestamp: '2026-12-26 Just now',
            amountUsd: parsedBid,
            status: 'Pending Approval',
            preparedBy: 'Current User',
            note: 'Initial bid queued for internal maker-checker sign-off.',
          },
        ],
      };
      setBids(prev => [newBid, ...prev]);
    }
    setTab('approvals');
  };

  const handleApproveAndSubmit = (bidId: string) => {
    setBids(prev =>
      prev.map(b => {
        if (b.bidId !== bidId || b.preparedBy === 'Current User') return b;
        const receiptRef = `RCPT-${Math.floor(10000 + Math.random() * 89999)}`;
        const receiptHash = `sha256:${Math.random().toString(16).slice(2, 6)}…${Math.random().toString(16).slice(2, 6)}`;
        return {
          ...b,
          approvedBy: 'Partner Approver',
          receiptRef,
          receiptHash,
          status: 'Submitted',
          versions: b.versions.map((v, idx) =>
            idx === b.versions.length - 1 ? { ...v, approvedBy: 'Partner Approver', status: 'Submitted' } : v,
          ),
        };
      }),
    );
  };

  const handleConfirmReturn = () => {
    if (!returnTarget || !returnNote.trim()) return;
    setBids(prev =>
      prev.map(b =>
        b.bidId === returnTarget.bidId
          ? {
              ...b,
              status: 'Returned for Revision',
              returnNote: returnNote.trim(),
              versions: b.versions.map((v, idx) =>
                idx === b.versions.length - 1 ? { ...v, status: 'Returned for Revision' } : v,
              ),
            }
          : b,
      ),
    );
    setReturnTarget(null);
    setReturnNote('');
  };

  const handleWithdraw = (bidId: string) => {
    setBids(prev =>
      prev.map(b =>
        b.bidId === bidId
          ? {
              ...b,
              status: 'Withdrawn',
              versions: b.versions.map((v, idx) =>
                idx === b.versions.length - 1 ? { ...v, status: 'Withdrawn' } : v,
              ),
            }
          : b,
      ),
    );
  };

  return (
    <div className={OVERVIEW_UI.shell}>
      <ModuleHero
        title="Recovery Bidding & Auction Participation"
        description="Inspect auction rules, register participation, price bids with funding & ceiling checks, enforce creator ≠ approver maker-checker sign-off, retain full bid version history, and hand off awarded obligations to execution."
        actions={
          <Button size="sm" variant="outline" className="h-8 gap-1.5 bg-background/70 text-xs" onClick={() => navigate('/execution-transfer')}>
            Execution Desk <ArrowUpRight className="size-3.5" />
          </Button>
        }
        notice={
          <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
            <ShieldAlert className="size-4 shrink-0 text-warning" />
            <span>
              <strong className="text-foreground">Auction award ≠ transaction completion:</strong>{' '}
              A winning bid creates an obligation to proceed under auction rules. Verified cash settlement and signed transfer agreements remain required before ownership changes.
            </span>
          </div>
        }
      />

      <ModuleScopeStrip>
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex flex-wrap items-center gap-2">
            <Lock className="size-4 text-primary" />
            <span className="font-semibold">Sealed Bid Privacy Active</span>
            <Badge variant="outline" className="text-[10.5px]">No Competing Bids Disclosed</Badge>
            <Badge variant="outline" className="text-[10.5px]">Creator ≠ Approver Gate</Badge>
          </div>
          <span className="text-muted-foreground">Authorised bidding ceiling: $3.0M</span>
        </div>
      </ModuleScopeStrip>

      <div className={OVERVIEW_UI.tabsShell}>
        <ModuleTabBar tabs={TABS} activeId={tab} onChange={setTab} layoutId="group-e-m21-tabs" />

        <div className={OVERVIEW_UI.tabBody}>
          {/* ── OVERVIEW ───────────────────────────────────────────────── */}
          {tab === 'overview' && (
            <>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                <KpiTile icon={Gavel} label="Live Auctions" value={auctions.filter(a => !a.deadlineClosed).length} note="1 closing in 18h" tone="warning" onClick={() => setTab('auctions')} />
                <KpiTile icon={CheckCircle2} label="Registered" value={auctions.filter(a => a.registered).length} note="Terms & NDA accepted" tone="success" />
                <KpiTile icon={TrendingUp} label="Active Bid Value" value={formatUsd(totalActiveValue)} note="Pending / submitted" tone="info" />
                <KpiTile icon={ClipboardCheck} label="Awaiting Approval" value={bids.filter(b => b.status === 'Pending Approval').length} note="Maker-checker queue" tone="warning" onClick={() => setTab('approvals')} />
                <KpiTile icon={Award} label="Win Rate (YTD)" value="52.6%" note="10 / 19 auctions" tone="success" onClick={() => setTab('awards')} />
                <KpiTile icon={History} label="Preserved Versions" value={bids.reduce((s, b) => s + b.versions.length, 0)} note="Full revision trail" tone="neutral" />
                <KpiTile icon={Bell} label="Unread Notices" value={notices.filter(n => !n.ack).length} note="Live auction feed" tone="warning" onClick={() => setTab('monitoring')} />
                <KpiTile icon={Clock} label="Next Cutoff" value="18h" note="AUC-201 sealed bid" tone="warning" />
              </div>

              <PanelCard icon={BarChart3} title="Quarterly Bid-to-Award History" description="Bids submitted vs awards won across recent quarters">
                <div className="h-60">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={BID_ANALYTICS} margin={{ top: 8, right: 12, left: -16, bottom: 4 }}>
                      <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.25} />
                      <XAxis dataKey="quarter" tick={{ fontSize: 11 }} />
                      <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                      <Tooltip />
                      <Legend wrapperStyle={{ fontSize: 11 }} />
                      <Bar dataKey="bids" name="Bids Submitted" fill="#94a3b8" radius={[6, 6, 0, 0]} />
                      <Bar dataKey="won" name="Awards Won" fill="#0052ff" radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </PanelCard>
            </>
          )}

          {/* ── AUCTIONS & REGISTRATION ────────────────────────────────── */}
          {tab === 'auctions' && (
            <PanelCard icon={Gavel} title="Auction Register & Rules" description="Review full auction terms and register prior to bid preparation">
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Auction</TableHead>
                      <TableHead>Format / Rules</TableHead>
                      <TableHead>Reserve / Increment</TableHead>
                      <TableHead>Closing</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="text-right">Action</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {auctions.map(a => (
                      <TableRow key={a.id}>
                        <TableCell className="text-xs">
                          <div className="font-mono font-semibold text-primary">{a.id} · {a.opportunityId}</div>
                          <div className="font-medium">{a.title}</div>
                          <div className="text-[11px] text-muted-foreground">{a.jurisdiction} · Claim {formatUsd(a.claimUsd)}</div>
                        </TableCell>
                        <TableCell className="max-w-[230px] text-xs">
                          <Badge variant="secondary" className="mb-1 text-[10.5px]">{a.format}</Badge>
                          <p className="text-[11px] text-muted-foreground">{a.rulesNote}</p>
                        </TableCell>
                        <TableCell className="text-xs tabular-nums">
                          <div>Floor: {formatUsd(a.reserveUsd)}</div>
                          <div className="text-[11px] text-muted-foreground">+{formatUsd(a.minIncrementUsd)} step</div>
                        </TableCell>
                        <TableCell className="text-xs">{a.closingText}</TableCell>
                        <TableCell><StatusPill status={a.status} /></TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end gap-1.5">
                            <Button size="xs" variant="ghost" onClick={() => setAuctionSheet(a)}>Rules</Button>
                            {a.deadlineClosed ? (
                              <Badge variant="outline" className="text-[10.5px]">Closed</Badge>
                            ) : !a.registered ? (
                              <Button size="xs" onClick={() => { setRegTarget(a); setRegAck(false); }}>Register</Button>
                            ) : (
                              <Button size="xs" variant="outline" onClick={() => { setSelectedAuctionId(a.id); setTab('prep'); }}>Prepare Bid</Button>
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

          {/* ── BID PREP & LIMITS ──────────────────────────────────────── */}
          {tab === 'prep' && (
            <PanelCard icon={TrendingUp} title="Bid Preparation, Pricing & Internal Limit Check" description="Blocks submissions after close, unregistered auctions, or exceeding internal approval ceiling">
              <div className="grid gap-5 lg:grid-cols-2">
                <div className="space-y-3 text-xs">
                  <div className="space-y-1">
                    <Label className="text-xs">Select Auction</Label>
                    <Select value={selectedAuctionId} onValueChange={setSelectedAuctionId}>
                      <SelectTrigger className="h-9 text-xs"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        {auctions.map(a => <SelectItem key={a.id} value={a.id} className="text-xs">{a.id} · {a.title} ({a.status})</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="grid gap-3 sm:grid-cols-3">
                    <div className="space-y-1">
                      <Label className="text-xs">Bid Amount ($)</Label>
                      <Input type="number" value={bidAmount} onChange={e => setBidAmount(e.target.value)} className="h-9 text-xs" />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-xs">Internal Ceiling ($)</Label>
                      <Input type="number" value={internalMax} onChange={e => setInternalMax(e.target.value)} className="h-9 text-xs" />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-xs">Est. Closing Fees ($)</Label>
                      <Input type="number" value={estFees} onChange={e => setEstFees(e.target.value)} className="h-9 text-xs" />
                    </div>
                  </div>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div className="space-y-1">
                      <Label className="text-xs">Payment Terms</Label>
                      <Input value={paymentTerms} onChange={e => setPaymentTerms(e.target.value)} className="h-9 text-xs" />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-xs">Execution Timeline</Label>
                      <Input value={execTimeline} onChange={e => setExecTimeline(e.target.value)} className="h-9 text-xs" />
                    </div>
                  </div>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div className="space-y-1">
                      <Label className="text-xs">Validity (Days)</Label>
                      <Input type="number" value={validityDays} onChange={e => setValidityDays(e.target.value)} className="h-9 text-xs" />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-xs">Funding Source Ref</Label>
                      <Input value={fundingRef} onChange={e => setFundingRef(e.target.value)} className="h-9 text-xs font-mono" />
                    </div>
                  </div>
                  <div className="flex items-center justify-between rounded-lg border border-border/60 bg-muted/25 px-3 py-2">
                    <span>Funding readiness verified</span>
                    <Switch checked={fundingReady} onCheckedChange={setFundingReady} />
                  </div>
                  {exceedsMax && (
                    <div className="flex items-center gap-2 rounded-lg border border-destructive/30 bg-destructive/5 p-2.5 text-[11px] text-destructive">
                      <AlertTriangle className="size-3.5 shrink-0" />
                      Bid exceeds internal maximum approval ceiling ({formatUsd(parsedMax)}).
                    </div>
                  )}
                  {belowReserve && (
                    <div className="flex items-center gap-2 rounded-lg border border-warning/30 bg-warning/5 p-2.5 text-[11px] text-warning">
                      <AlertTriangle className="size-3.5 shrink-0" />
                      Bid sits below published reserve floor ({formatUsd(selectedAuction.reserveUsd)}).
                    </div>
                  )}
                  {selectedAuction.deadlineClosed && (
                    <div className="flex items-center gap-2 rounded-lg border border-warning/30 bg-warning/5 p-2.5 text-[11px] text-warning">
                      <Clock className="size-3.5 shrink-0" />
                      Auction deadline has passed — submissions are locked.
                    </div>
                  )}
                  {!selectedAuction.registered && !selectedAuction.deadlineClosed && (
                    <div className="flex items-center gap-2 rounded-lg border border-warning/30 bg-warning/5 p-2.5 text-[11px] text-warning">
                      <Lock className="size-3.5 shrink-0" />
                      Register for this auction before queuing a bid.
                    </div>
                  )}
                  <Button
                    size="sm"
                    disabled={exceedsMax || selectedAuction.deadlineClosed || !selectedAuction.registered || parsedBid <= 0 || !fundingReady}
                    onClick={handlePrepareBid}
                  >
                    Queue Bid for Maker-Checker Approval
                  </Button>
                </div>

                <div className="space-y-3 rounded-xl border border-border/60 bg-background/55 p-4 text-xs">
                  <p className="font-semibold text-foreground">Live Bid Economics — {selectedAuction.id}</p>
                  <div className="grid grid-cols-2 gap-2.5">
                    <div className="rounded-lg border border-border/50 bg-muted/30 p-3">
                      <p className="text-[10px] text-muted-foreground">Bid % of Claim</p>
                      <p className="text-lg font-semibold text-primary tabular-nums">{pctOfClaim}%</p>
                    </div>
                    <div className="rounded-lg border border-border/50 bg-muted/30 p-3">
                      <p className="text-[10px] text-muted-foreground">All-In Cost (incl. fees)</p>
                      <p className="text-lg font-semibold tabular-nums">{formatUsd(allInCost)}</p>
                    </div>
                    <div className="rounded-lg border border-border/50 bg-muted/30 p-3">
                      <p className="text-[10px] text-muted-foreground">Reserve Floor</p>
                      <p className="font-semibold tabular-nums">{formatUsd(selectedAuction.reserveUsd)}</p>
                    </div>
                    <div className="rounded-lg border border-border/50 bg-muted/30 p-3">
                      <p className="text-[10px] text-muted-foreground">Spread vs Reserve</p>
                      <p className={`font-semibold tabular-nums ${parsedBid >= selectedAuction.reserveUsd ? 'text-success' : 'text-warning'}`}>
                        {parsedBid >= selectedAuction.reserveUsd ? '+' : ''}{formatUsd(parsedBid - selectedAuction.reserveUsd)}
                      </p>
                    </div>
                  </div>
                  <p className="text-[11px] text-muted-foreground">{selectedAuction.rulesNote}</p>
                </div>
              </div>
            </PanelCard>
          )}

          {/* ── APPROVALS & SUBMIT ─────────────────────────────────────── */}
          {tab === 'approvals' && (
            <div className="grid gap-4">
              {bids.map(b => {
                const isSelfCreated = b.preparedBy === 'Current User';
                return (
                  <Card key={b.bidId} className="glass-card rounded-2xl border border-border/70 p-4">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono text-xs font-semibold text-primary">{b.bidId}</span>
                          <span className="text-sm font-semibold">{b.title}</span>
                          <StatusPill status={b.status} />
                        </div>
                        <p className="text-xs text-muted-foreground">
                          {b.auctionId} · Bid {formatUsd(b.amountUsd)} (+{formatUsd(b.estFeesUsd)} fees) · Ceiling {formatUsd(b.internalMaxLimitUsd)} · Prepared by {b.preparedBy}
                        </p>
                        {b.returnNote && (
                          <p className="text-[11px] text-destructive"><strong>Return note:</strong> {b.returnNote}</p>
                        )}
                      </div>
                      <div className="flex flex-wrap items-center gap-1.5">
                        {b.status === 'Pending Approval' && (
                          <>
                            <Button size="xs" variant="outline" disabled={!canApprove || isSelfCreated} onClick={() => { setReturnTarget(b); setReturnNote(''); }}>
                              Return
                            </Button>
                            <Button size="xs" disabled={!canApprove || isSelfCreated} title={isSelfCreated ? 'Creator cannot self-approve' : undefined} onClick={() => handleApproveAndSubmit(b.bidId)}>
                              {isSelfCreated ? 'Self-Approval Blocked' : 'Approve & Submit'}
                            </Button>
                          </>
                        )}
                        {b.receiptRef && (
                          <Button size="xs" variant="outline" className="gap-1" onClick={() => setReceiptBid(b)}>
                            <FileCheck2 className="size-3" /> Receipt
                          </Button>
                        )}
                        {(b.status === 'Submitted' || b.status === 'Returned for Revision') && (
                          <Button size="xs" variant="outline" className="gap-1" onClick={() => handleReviseJump(b)}>
                            <RotateCcw className="size-3" /> Revise Bid
                          </Button>
                        )}
                        {(b.status === 'Pending Approval' || b.status === 'Submitted') && (
                          <Button size="xs" variant="ghost" className="text-destructive" onClick={() => handleWithdraw(b.bidId)}>
                            Withdraw
                          </Button>
                        )}
                      </div>
                    </div>

                    <div className="mt-3 border-t border-border/50 pt-3">
                      <p className="mb-2 text-[10.5px] font-semibold tracking-wide text-muted-foreground uppercase">Preserved Bid Version History</p>
                      <div className="space-y-1.5 text-xs">
                        {b.versions.map(v => (
                          <div key={v.version} className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border/50 bg-background/50 px-3 py-1.5">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="font-mono font-semibold">v{v.version}</span>
                              <span className="font-semibold tabular-nums">{formatUsd(v.amountUsd)}</span>
                              <span className="text-[11px] text-muted-foreground">{v.note}</span>
                            </div>
                            <div className="flex items-center gap-2">
                              <span className="text-[10.5px] text-muted-foreground">{v.timestamp}</span>
                              <StatusPill status={v.status} />
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </Card>
                );
              })}
            </div>
          )}

          {/* ── LIVE MONITORING ────────────────────────────────────────── */}
          {tab === 'monitoring' && (
            <div className="grid gap-4 lg:grid-cols-2">
              <PanelCard icon={Clock} title="Live Auction Countdowns" description="Competing bid values remain strictly confidential">
                <div className="space-y-3">
                  {auctions.filter(a => !a.deadlineClosed).map(a => (
                    <Card key={a.id} className="glass-card rounded-xl border border-border/60 p-4 text-xs">
                      <div className="flex items-center justify-between">
                        <span className="font-mono font-semibold text-primary">{a.id}</span>
                        <StatusPill status={a.status} />
                      </div>
                      <p className="mt-1 text-sm font-semibold">{a.title}</p>
                      <p className="mt-1 text-muted-foreground">Cutoff: <strong className="text-foreground">{a.closingText}</strong> · {a.format}</p>
                    </Card>
                  ))}
                </div>
              </PanelCard>

              <PanelCard icon={Bell} title="Official Auction Notices Feed" description="Acknowledge rule addenda or cutoff notices">
                <div className="space-y-2.5 text-xs">
                  {notices.map(n => (
                    <div key={n.id} className="flex flex-wrap items-start justify-between gap-2 rounded-xl border border-border/60 bg-background/55 p-3">
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <span className="font-mono font-semibold text-primary">{n.auctionId}</span>
                          <span className="text-[10.5px] text-muted-foreground">{n.time}</span>
                        </div>
                        <p className="mt-0.5">{n.text}</p>
                      </div>
                      <Button size="xs" variant={n.ack ? 'outline' : 'default'} onClick={() => setNotices(prev => prev.map(x => (x.id === n.id ? { ...x, ack: true } : x)))}>
                        {n.ack ? 'Acknowledged' : 'Acknowledge'}
                      </Button>
                    </div>
                  ))}
                </div>
              </PanelCard>
            </div>
          )}

          {/* ── AWARDS & ANALYTICS ─────────────────────────────────────── */}
          {tab === 'awards' && (
            <div className="space-y-4">
              <div className="grid gap-3 sm:grid-cols-3">
                <KpiTile icon={Award} label="Win Rate" value="52.6%" note="10 wins of 19 closed" tone="success" />
                <KpiTile icon={TrendingUp} label="Avg Discount to Claim" value="35.8%" note="Across bids submitted" tone="info" />
                <KpiTile icon={ClipboardCheck} label="Avg Spread vs Reserve" value="+$11.4K" note="Positive clearing margin" tone="success" />
              </div>

              <PanelCard icon={Award} title="Award & Outcome Register" description="Winning bids hand off directly to Execution & Transfer Operations (award ≠ ownership)">
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Auction / Bid</TableHead>
                        <TableHead>Receivable</TableHead>
                        <TableHead>Our Bid / Reserve</TableHead>
                        <TableHead>Outcome</TableHead>
                        <TableHead className="text-right">Next Step</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {OUTCOME_REGISTER.map(row => (
                        <TableRow key={row.bidId}>
                          <TableCell className="font-mono text-xs font-semibold text-primary">{row.auctionId} · {row.bidId}</TableCell>
                          <TableCell className="text-xs font-medium">{row.title}</TableCell>
                          <TableCell className="text-xs tabular-nums">{formatUsd(row.ourBidUsd)} / {formatUsd(row.reserveUsd)}</TableCell>
                          <TableCell><StatusPill status={row.outcome} /></TableCell>
                          <TableCell className="text-right">
                            {row.settlementRef ? (
                              <Button size="xs" className="gap-1" onClick={() => navigate('/execution-transfer')}>
                                Open {row.settlementRef} <ArrowUpRight className="size-3" />
                              </Button>
                            ) : (
                              <span className="text-[11px] text-muted-foreground">{row.date}</span>
                            )}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </PanelCard>
            </div>
          )}
        </div>
      </div>

      {/* Auction Rules Sheet */}
      <Sheet open={Boolean(auctionSheet)} onOpenChange={open => !open && setAuctionSheet(null)}>
        <SheetContent className="sm:max-w-md overflow-y-auto">
          {auctionSheet && (
            <>
              <SheetHeader>
                <SheetTitle>{auctionSheet.id} — Auction Rules & Eligibility</SheetTitle>
                <SheetDescription>{auctionSheet.title}</SheetDescription>
              </SheetHeader>
              <div className="mt-5 space-y-3 text-xs">
                <div className="rounded-xl border border-border/60 bg-muted/25 p-3 space-y-1.5">
                  <p><strong>Format:</strong> {auctionSheet.format}</p>
                  <p><strong>Eligibility:</strong> {auctionSheet.eligibilityReq}</p>
                  <p><strong>Settlement:</strong> {auctionSheet.settlementTerms}</p>
                  <p><strong>Extension Rule:</strong> {auctionSheet.extensionRule}</p>
                  <p><strong>Minimum Step:</strong> {formatUsd(auctionSheet.minIncrementUsd)}</p>
                  <p><strong>Rule Summary:</strong> {auctionSheet.rulesNote}</p>
                </div>
                <p className="text-[11px] text-muted-foreground">Anti-collusion, strict confidentiality, and independent bidding authority are enforced for every auction round.</p>
              </div>
            </>
          )}
        </SheetContent>
      </Sheet>

      {/* Receipt Modal */}
      <Dialog open={Boolean(receiptBid)} onOpenChange={open => !open && setReceiptBid(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Authenticated Bid Receipt ({receiptBid?.receiptRef})</DialogTitle>
            <DialogDescription>Tamper-sealed confirmation of bid submission.</DialogDescription>
          </DialogHeader>
          {receiptBid && (
            <div className="space-y-2 rounded-xl border border-border/60 bg-muted/30 p-3.5 text-xs">
              <p><strong>Bid ID:</strong> {receiptBid.bidId} ({receiptBid.auctionId})</p>
              <p><strong>Submitted Amount:</strong> {formatUsd(receiptBid.amountUsd)}</p>
              <p><strong>Approved By:</strong> {receiptBid.approvedBy}</p>
              <p><strong>Integrity Hash:</strong> <span className="font-mono">{receiptBid.receiptHash}</span></p>
              <p className="text-[11px] text-muted-foreground">An auction award does not transfer legal rights or settle funds.</p>
            </div>
          )}
          <DialogFooter><Button size="sm" onClick={() => setReceiptBid(null)}>Close</Button></DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Registration Modal */}
      <Dialog open={Boolean(regTarget)} onOpenChange={open => !open && setRegTarget(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Register for Auction {regTarget?.id}</DialogTitle>
            <DialogDescription>{regTarget?.title}</DialogDescription>
          </DialogHeader>
          <label className="flex items-start gap-2 rounded-xl border border-border/60 bg-muted/30 p-3 text-xs">
            <Checkbox checked={regAck} onCheckedChange={v => setRegAck(Boolean(v))} className="mt-0.5" />
            <span className="text-[11px] leading-relaxed text-muted-foreground">
              I accept the auction rules, confirm confidentiality and anti-collusion compliance, and verify Apex Recovery Partners is authorised to submit binding bids.
            </span>
          </label>
          <DialogFooter>
            <Button variant="outline" size="sm" onClick={() => setRegTarget(null)}>Cancel</Button>
            <Button size="sm" disabled={!regAck} onClick={handleRegister}>Confirm Registration</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Return Modal */}
      <Dialog open={Boolean(returnTarget)} onOpenChange={open => !open && setReturnTarget(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Return Bid for Revision ({returnTarget?.bidId})</DialogTitle>
            <DialogDescription>Provide pricing or funding feedback before resubmission.</DialogDescription>
          </DialogHeader>
          <Textarea rows={3} value={returnNote} onChange={e => setReturnNote(e.target.value)} placeholder="Reason for returning bid..." className="text-xs" />
          <DialogFooter>
            <Button variant="outline" size="sm" onClick={() => setReturnTarget(null)}>Cancel</Button>
            <Button size="sm" disabled={!returnNote.trim()} onClick={handleConfirmReturn}>Return Bid</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
