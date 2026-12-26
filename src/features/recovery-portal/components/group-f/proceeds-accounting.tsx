import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  BarChart3,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Download,
  Eye,
  FileCheck2,
  FilePlus2,
  HandCoins,
  MessageSquare,
  RotateCcw,
  Scale,
  Search,
  ShieldAlert,
  ShieldCheck,
  Upload,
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
import {
  KpiTile,
  LifecycleStepper,
  ModuleHero,
  ModuleTabBar,
  OVERVIEW_UI,
  PanelCard,
  StatusPill,
} from '../kit';
import {
  FIN_CASE_REFS,
  FIN_TREND_DATA,
  FinanceControlBanner,
  canDeclareCollection,
  formatMoney,
} from './group-f-data';

type TabId =
  | 'overview'
  | 'register'
  | 'declare'
  | 'evidence'
  | 'allocations'
  | 'balances';

const TABS = [
  { id: 'overview', label: 'Overview', icon: BarChart3 },
  { id: 'register', label: 'Collection Register', icon: Search },
  { id: 'declare', label: 'Declare Payment', icon: FilePlus2 },
  { id: 'evidence', label: 'Evidence & Verify', icon: FileCheck2 },
  { id: 'allocations', label: 'Allocations & Ledger', icon: Scale },
  { id: 'balances', label: 'Balances & Reversals', icon: RotateCcw },
] as const;

const COLLECTION_STEPS = [
  'Draft',
  'Submitted',
  'Validation Pending',
  'Verification Pending',
  'Verified',
  'Allocated',
  'Closed',
];

const ADJUSTMENT_TYPES = [
  'Incorrect collection declaration',
  'Duplicate declaration',
  'Partial payment correction',
  'Returned payment',
  'Bank charge adjustment',
  'Approved recovery cost deduction',
  'Settlement correction',
  'Currency conversion adjustment',
] as const;

const ALLOCATION_CATEGORIES = [
  'Principal outstanding',
  'Contractual interest',
  'Late payment charges',
  'Approved recovery costs',
  'Approved legal costs',
  'Other authorised charges',
] as const;

const VERIFICATION_CHECKS = [
  'Payment reference validity',
  'Duplicate reference detection',
  'Amount & currency consistency',
  'Beneficiary account validation',
  'Receiving bank confirmation',
  'Payment date & value date consistency',
  'Evidence completeness',
  'Recovery case & debtor match',
  'Duplicate declaration screening',
  'Returned or reversed payment check',
];

interface CollectionRecord {
  collectionId: string;
  declarationId: string;
  caseId: string;
  drrId: string;
  mandateId: string;
  debtor: string;
  paymentDate: string;
  valueDate: string;
  declarationDate: string;
  declaredAmount: number;
  verifiedAmount: number;
  currency: 'USD' | 'EUR';
  channel: 'Bank Transfer' | 'Escrow Account' | 'Payment Gateway' | 'Approved Wallet Rail';
  paymentRef: string;
  remitter: string;
  remittingBank: string;
  beneficiaryAccount: string;
  paymentPurpose: string;
  collectionType: 'Full' | 'Partial' | 'Instalment' | 'Settlement' | 'Liquidation';
  allocationStatus: 'Unallocated' | 'Partially Allocated' | 'Fully Allocated';
  verificationStatus:
    | 'Draft'
    | 'Submitted'
    | 'Validation Pending'
    | 'Verification Pending'
    | 'Verified'
    | 'Partially Verified'
    | 'Rejected'
    | 'Clarification Required'
    | 'Reversed'
    | 'Closed';
  reconciliationStatus: 'Pending' | 'Matched' | 'Exception Raised' | 'Reconciled';
  submittedBy: string;
  lastUpdated: string;
  clarificationNote?: string;
  clarificationReply?: string;
}

interface EvidenceRecord {
  evidenceId: string;
  collectionId: string;
  docType: string;
  fileName: string;
  size: string;
  version: string;
  uploadedBy: string;
  uploadedAt: string;
  sha256: string;
  status: 'Pending' | 'Accepted' | 'Rejected' | 'Clarification Required';
}

interface AllocationRecord {
  allocationId: string;
  collectionId: string;
  caseId: string;
  drrId: string;
  category: (typeof ALLOCATION_CATEGORIES)[number];
  amount: number;
  currency: string;
  date: string;
  status: 'Pending' | 'Approved' | 'Posted' | 'Reversed';
  txRef: string;
  note?: string;
}

interface ReversalRecord {
  revId: string;
  collectionId: string;
  caseId: string;
  origRef: string;
  date: string;
  amount: number;
  currency: string;
  reasonCode: string;
  bankRef: string;
  allocImpact: string;
  status: 'Pending Review' | 'Reconciled';
}

interface AdjustmentRequest {
  id: string;
  collectionId: string;
  caseId: string;
  type: (typeof ADJUSTMENT_TYPES)[number];
  originalAmount: number;
  proposedAmount: number;
  currency: string;
  reason: string;
  status: 'Pending Review' | 'Approved' | 'Rejected';
  requestedBy: string;
}

const INITIAL_COLLECTIONS: CollectionRecord[] = [
  {
    collectionId: 'COL-1001', declarationId: 'DEC-401', caseId: 'RC-2026-0129', drrId: 'DRR-88342', mandateId: 'MND-NG-019',
    debtor: 'Savannah Freight Services', paymentDate: '2026-12-10', valueDate: '2026-12-11', declarationDate: '2026-12-11',
    declaredAmount: 95000, verifiedAmount: 95000, currency: 'USD', channel: 'Bank Transfer',
    paymentRef: 'SWIFT-NG-2026-44102', remitter: 'Savannah Freight Ops Ltd', remittingBank: 'Access Bank NG',
    beneficiaryAccount: 'Apex Escrow ····4821', paymentPurpose: 'Instalment payment', collectionType: 'Instalment',
    allocationStatus: 'Fully Allocated', verificationStatus: 'Verified', reconciliationStatus: 'Reconciled',
    submittedBy: 'T. Balogun', lastUpdated: '2026-12-14 09:40 UTC',
  },
  {
    collectionId: 'COL-1002', declarationId: 'DEC-402', caseId: 'RC-2026-0134', drrId: 'DRR-88409', mandateId: 'MND-GH-012',
    debtor: 'Accra Port Logistics Ltd', paymentDate: '2026-12-18', valueDate: '2026-12-19', declarationDate: '2026-12-19',
    declaredAmount: 164500, verifiedAmount: 164500, currency: 'USD', channel: 'Escrow Account',
    paymentRef: 'ESC-GH-2026-88120', remitter: 'BoldFi Escrow SPV', remittingBank: 'Standard Chartered GH',
    beneficiaryAccount: 'Apex Escrow ····4821', paymentPurpose: 'Liquidation proceeds', collectionType: 'Liquidation',
    allocationStatus: 'Partially Allocated', verificationStatus: 'Verified', reconciliationStatus: 'Matched',
    submittedBy: 'K. Mensah', lastUpdated: '2026-12-21 15:10 UTC',
  },
  {
    collectionId: 'COL-1003', declarationId: 'DEC-403', caseId: 'RC-2026-0124', drrId: 'DRR-88210', mandateId: 'MND-KE-041',
    debtor: 'Rift Valley Agro Ltd', paymentDate: '2026-12-24', valueDate: '2026-12-26', declarationDate: '2026-12-25',
    declaredAmount: 45000, verifiedAmount: 0, currency: 'USD', channel: 'Bank Transfer',
    paymentRef: 'SWIFT-KE-2026-99412', remitter: 'Rift Valley Agro Treasury', remittingBank: 'Equity Bank KE',
    beneficiaryAccount: 'Apex Escrow ····4821', paymentPurpose: 'Recovery payment', collectionType: 'Partial',
    allocationStatus: 'Unallocated', verificationStatus: 'Verification Pending', reconciliationStatus: 'Pending',
    submittedBy: 'S. Wanjiku', lastUpdated: '2026-12-25 16:05 UTC',
  },
  {
    collectionId: 'COL-1004', declarationId: 'DEC-404', caseId: 'RC-2026-0148', drrId: 'DRR-88601', mandateId: 'MND-TZ-015',
    debtor: 'Mombasa Grain Exports', paymentDate: '2026-12-20', valueDate: '2026-12-21', declarationDate: '2026-12-21',
    declaredAmount: 31500, verifiedAmount: 31500, currency: 'USD', channel: 'Bank Transfer',
    paymentRef: 'SWIFT-TZ-2026-55210', remitter: 'Mombasa Grain Ltd', remittingBank: 'CRDB Bank TZ',
    beneficiaryAccount: 'Apex Escrow ····4821', paymentPurpose: 'Recovery payment', collectionType: 'Partial',
    allocationStatus: 'Partially Allocated', verificationStatus: 'Clarification Required', reconciliationStatus: 'Exception Raised',
    submittedBy: 'A. Kamara', lastUpdated: '2026-12-24 11:30 UTC',
    clarificationNote: 'Please upload stamped bank statement extract matching value date 20 Dec 2026.',
  },
];

const INITIAL_EVIDENCE: EvidenceRecord[] = [
  { evidenceId: 'EVD-901', collectionId: 'COL-1001', docType: 'Bank Confirmation', fileName: 'SWIFT-44102-Conf.pdf', size: '420 KB', version: 'v1.0', uploadedBy: 'T. Balogun', uploadedAt: '2026-12-11', sha256: 'sha256:9f21…a83c', status: 'Accepted' },
  { evidenceId: 'EVD-902', collectionId: 'COL-1002', docType: 'Escrow Receipt', fileName: 'ESC-88120-Receipt.pdf', size: '310 KB', version: 'v1.0', uploadedBy: 'K. Mensah', uploadedAt: '2026-12-19', sha256: 'sha256:4d11…f09e', status: 'Accepted' },
  { evidenceId: 'EVD-903', collectionId: 'COL-1003', docType: 'MT103 Advice', fileName: 'MT103-KE-99412.pdf', size: '285 KB', version: 'v1.0', uploadedBy: 'S. Wanjiku', uploadedAt: '2026-12-25', sha256: 'sha256:7b34…c512', status: 'Pending' },
  { evidenceId: 'EVD-904', collectionId: 'COL-1004', docType: 'Payment Receipt', fileName: 'TZ-55210-Slip.png', size: '640 KB', version: 'v1.0', uploadedBy: 'A. Kamara', uploadedAt: '2026-12-21', sha256: 'sha256:1c88…e22b', status: 'Clarification Required' },
];

const INITIAL_ALLOCATIONS: AllocationRecord[] = [
  { allocationId: 'ALL-201', collectionId: 'COL-1001', caseId: 'RC-2026-0129', drrId: 'DRR-88342', category: 'Principal outstanding', amount: 87100, currency: 'USD', date: '2026-12-14', status: 'Posted', txRef: 'LED-88101' },
  { allocationId: 'ALL-202', collectionId: 'COL-1001', caseId: 'RC-2026-0129', drrId: 'DRR-88342', category: 'Contractual interest', amount: 7900, currency: 'USD', date: '2026-12-14', status: 'Posted', txRef: 'LED-88102' },
  { allocationId: 'ALL-203', collectionId: 'COL-1002', caseId: 'RC-2026-0134', drrId: 'DRR-88409', category: 'Principal outstanding', amount: 152100, currency: 'USD', date: '2026-12-21', status: 'Posted', txRef: 'LED-88240' },
  { allocationId: 'ALL-204', collectionId: 'COL-1004', caseId: 'RC-2026-0148', drrId: 'DRR-88601', category: 'Approved recovery costs', amount: 4200, currency: 'USD', date: '2026-12-22', status: 'Approved', txRef: 'LED-88305' },
];

const INITIAL_REVERSALS: ReversalRecord[] = [
  { revId: 'REV-01', collectionId: 'COL-0988', caseId: 'RC-2026-0129', origRef: 'SWIFT-NG-2026-31009', date: '2026-11-18', amount: 12000, currency: 'USD', reasonCode: 'R01 — Insufficient Funds', bankRef: 'RET-88412', allocImpact: 'ALL-188 reversed', status: 'Reconciled' },
];

const LEDGER_EVENTS = [
  { txId: 'LED-88240', colId: 'COL-1002', caseId: 'RC-2026-0134', type: 'Allocation', date: '2026-12-21', dc: 'CR', amount: 152100, status: 'Posted', source: 'Accounting Ledger' },
  { txId: 'LED-88102', colId: 'COL-1001', caseId: 'RC-2026-0129', type: 'Allocation', date: '2026-12-14', dc: 'CR', amount: 7900, status: 'Posted', source: 'Accounting Ledger' },
  { txId: 'LED-88101', colId: 'COL-1001', caseId: 'RC-2026-0129', type: 'Receipt', date: '2026-12-14', dc: 'CR', amount: 87100, status: 'Posted', source: 'Accounting Ledger' },
  { txId: 'LED-87990', colId: 'COL-0988', caseId: 'RC-2026-0129', type: 'Reversal', date: '2026-11-18', dc: 'DR', amount: 12000, status: 'Posted', source: 'Bank Return Feed' },
];

const PIPE_COLORS = ['#0052ff', '#10b981', '#f59e0b', '#ef4444'];

export function ProceedsAccountingModule({
  activeRole,
  navigate,
}: {
  activeRole?: RoleId;
  navigate: (path: string) => void;
}) {
  const [tab, setTab] = useState<TabId>('overview');
  const [collections, setCollections] = useState<CollectionRecord[]>(INITIAL_COLLECTIONS);
  const [evidence, setEvidence] = useState<EvidenceRecord[]>(INITIAL_EVIDENCE);
  const [allocations, setAllocations] = useState<AllocationRecord[]>(INITIAL_ALLOCATIONS);
  const [reversals, setReversals] = useState<ReversalRecord[]>(INITIAL_REVERSALS);
  const [adjustments, setAdjustments] = useState<AdjustmentRequest[]>([
    { id: 'ADJ-01', collectionId: 'COL-1004', caseId: 'RC-2026-0148', type: 'Bank charge adjustment', originalAmount: 31500, proposedAmount: 31450, currency: 'USD', reason: 'Correspondent bank deducted $50 wire fee.', status: 'Pending Review', requestedBy: 'A. Kamara' },
  ]);

  // Search & filters
  const [search, setSearch] = useState('');
  const [verFilter, setVerFilter] = useState('all');
  const [channelFilter, setChannelFilter] = useState('all');
  const [allocFilter, setAllocFilter] = useState('all');
  const [detailCol, setDetailCol] = useState<CollectionRecord | null>(null);

  // Payment Declaration form
  const [decCaseId, setDecCaseId] = useState(FIN_CASE_REFS[0].caseId);
  const [decType, setDecType] = useState<CollectionRecord['collectionType']>('Partial');
  const [decAmount, setDecAmount] = useState('25000');
  const [decCurrency, setDecCurrency] = useState<'USD' | 'EUR'>('USD');
  const [decDate, setDecDate] = useState('2026-12-26');
  const [decValDate, setDecValDate] = useState('2026-12-27');
  const [decChannel, setDecChannel] = useState<CollectionRecord['channel']>('Bank Transfer');
  const [decRef, setDecRef] = useState('');
  const [decRemitter, setDecRemitter] = useState('');
  const [decBank, setDecBank] = useState('');
  const [decBenAcct, setDecBenAcct] = useState('Apex Escrow ····4821');
  const [decPurpose, setDecPurpose] = useState('Recovery payment');
  const [decAllocCat, setDecAllocCat] = useState<(typeof ALLOCATION_CATEGORIES)[number]>('Principal outstanding');
  const [decAllocNote, setDecAllocNote] = useState('');
  const [decEvFile, setDecEvFile] = useState('');
  const [decAck1, setDecAck1] = useState(false);
  const [decAck2, setDecAck2] = useState(false);

  // Modals
  const [replyTarget, setReplyTarget] = useState<CollectionRecord | null>(null);
  const [replyText, setReplyText] = useState('');
  const [evUploadOpen, setEvUploadOpen] = useState(false);
  const [evColId, setEvColId] = useState('COL-1004');
  const [evType, setEvType] = useState('Bank Statement Extract');
  const [evFileName, setEvFileName] = useState('');
  const [adjOpen, setAdjOpen] = useState(false);
  const [adjColId, setAdjColId] = useState('COL-1002');
  const [adjType, setAdjType] = useState<(typeof ADJUSTMENT_TYPES)[number]>('Bank charge adjustment');
  const [adjAmount, setAdjAmount] = useState('');
  const [adjReason, setAdjReason] = useState('');
  const [allocOpen, setAllocOpen] = useState(false);
  const [allocColId, setAllocColId] = useState('COL-1002');
  const [allocCat, setAllocCat] = useState<(typeof ALLOCATION_CATEGORIES)[number]>('Principal outstanding');
  const [allocAmt, setAllocAmt] = useState('12400');
  const [revOpen, setRevOpen] = useState(false);
  const [revColId, setRevColId] = useState('COL-1001');
  const [revAmount, setRevAmount] = useState('5000');
  const [revCode, setRevCode] = useState('R01 — Insufficient Funds');

  const canDeclare = canDeclareCollection(activeRole);
  const decCase = FIN_CASE_REFS.find(c => c.caseId === decCaseId) ?? FIN_CASE_REFS[0];
  const isDuplicateRef = Boolean(decRef.trim() && collections.some(c => c.paymentRef.toLowerCase() === decRef.trim().toLowerCase()));

  const totalDeclared = collections.reduce((s, c) => s + c.declaredAmount, 0);
  const totalVerified = collections.reduce((s, c) => s + c.verifiedAmount, 0);
  const totalPendingVer = collections.filter(c => c.verificationStatus === 'Verification Pending' || c.verificationStatus === 'Submitted').reduce((s, c) => s + c.declaredAmount, 0);
  const totalAllocated = allocations.filter(a => a.status !== 'Reversed').reduce((s, a) => s + a.amount, 0);
  const totalReversed = reversals.reduce((s, r) => s + r.amount, 0);
  const unallocated = Math.max(0, totalVerified - totalAllocated);

  const filteredCols = useMemo(() => {
    return collections.filter(c => {
      if (verFilter !== 'all' && c.verificationStatus !== verFilter) return false;
      if (channelFilter !== 'all' && c.channel !== channelFilter) return false;
      if (allocFilter !== 'all' && c.allocationStatus !== allocFilter) return false;
      if (search && !c.collectionId.toLowerCase().includes(search.toLowerCase()) && !c.debtor.toLowerCase().includes(search.toLowerCase()) && !c.paymentRef.toLowerCase().includes(search.toLowerCase()) && !c.caseId.toLowerCase().includes(search.toLowerCase())) return false;
      return true;
    });
  }, [collections, verFilter, channelFilter, allocFilter, search]);

  const pipelineData = useMemo(() => [
    { status: 'Declared', count: collections.length },
    { status: 'Verified', count: collections.filter(c => c.verificationStatus === 'Verified').length },
    { status: 'Pending / Clarif.', count: collections.filter(c => c.verificationStatus === 'Verification Pending' || c.verificationStatus === 'Clarification Required' || c.verificationStatus === 'Submitted').length },
    { status: 'Reversed', count: reversals.length },
  ], [collections, reversals]);

  const allocTargetCol = collections.find(c => c.collectionId === allocColId) ?? collections[0];
  const alreadyAllocatedForCol = allocations.filter(a => a.collectionId === allocColId && a.status !== 'Reversed').reduce((s, a) => s + a.amount, 0);
  const remainingAllocCap = Math.max(0, allocTargetCol.verifiedAmount - alreadyAllocatedForCol);

  const handleDownloadReceipt = (c: CollectionRecord) => {
    const csv = `Field,Value\nCollection ID,${c.collectionId}\nCase ID,${c.caseId}\nDRR ID,${c.drrId}\nDebtor,"${c.debtor}"\nDeclared Amount,${c.declaredAmount} ${c.currency}\nVerified Amount,${c.verifiedAmount} ${c.currency}\nChannel,${c.channel}\nReference,${c.paymentRef}\nStatus,${c.verificationStatus}`;
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${c.collectionId}-receipt.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleCreateDeclaration = (mode: 'Draft' | 'Submitted') => {
    const amt = Number(decAmount) || 0;
    if (amt <= 0) return;
    if (mode === 'Submitted' && (!decAck1 || !decAck2 || isDuplicateRef)) return;
    const nextIdx = 1001 + collections.length;
    const newCol: CollectionRecord = {
      collectionId: `COL-${nextIdx}`, declarationId: `DEC-${401 + collections.length}`,
      caseId: decCase.caseId, drrId: decCase.drrId, mandateId: decCase.mandateId, debtor: decCase.debtor,
      paymentDate: decDate, valueDate: decValDate, declarationDate: '2026-12-26',
      declaredAmount: amt, verifiedAmount: 0, currency: decCurrency, channel: decChannel,
      paymentRef: decRef.trim() || `REF-${nextIdx}`, remitter: decRemitter.trim() || decCase.debtor,
      remittingBank: decBank.trim() || 'Not specified', beneficiaryAccount: decBenAcct, paymentPurpose: decPurpose,
      collectionType: decType, allocationStatus: 'Unallocated', verificationStatus: mode,
      reconciliationStatus: 'Pending', submittedBy: 'Current User', lastUpdated: '2026-12-26 Just now',
    };
    setCollections(prev => [newCol, ...prev]);
    if (decEvFile.trim()) {
      setEvidence(prev => [{
        evidenceId: `EVD-${901 + prev.length}`, collectionId: newCol.collectionId, docType: 'Payment Receipt',
        fileName: decEvFile.trim(), size: '—', version: 'v1.0', uploadedBy: 'Current User', uploadedAt: '2026-12-26',
        sha256: `sha256:${Math.random().toString(16).slice(2, 6)}…${Math.random().toString(16).slice(2, 6)}`, status: 'Pending',
      }, ...prev]);
    }
    setDecRef(''); setDecRemitter(''); setDecBank(''); setDecAllocNote(''); setDecEvFile(''); setDecAck1(false); setDecAck2(false);
    setTab('register');
  };

  return (
    <div className={OVERVIEW_UI.shell}>
      <ModuleHero
        title="Recovery Proceeds & Collections Accounting"
        description="Declare recovered payments with duplicate-reference detection, attach SHA-256 hashed receipts, monitor 10-point verification outcomes, allocate verified funds within caps, and track reversals and remaining balances."
        actions={
          <>
            <Button size="sm" variant="outline" className="h-8 gap-1.5 bg-background/70 text-xs" onClick={() => setAdjOpen(true)}>Request Adjustment</Button>
            <Button size="sm" className="h-8 gap-1.5 text-xs shadow-sm" disabled={!canDeclare} onClick={() => setTab('declare')}>
              <FilePlus2 className="size-3.5" /> Declare Payment
            </Button>
          </>
        }
        notice={
          <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
            <ShieldAlert className="size-4 shrink-0 text-warning" />
            <span>
              <strong className="text-foreground">Declaration ≠ Verified Funds:</strong>{' '}
              Uploading a payment receipt never confirms funds received. Verified amounts remain separate and authoritative.
            </span>
          </div>
        }
      />

      <FinanceControlBanner navigate={navigate} />

      <div className={OVERVIEW_UI.tabsShell}>
        <ModuleTabBar tabs={TABS} activeId={tab} onChange={setTab} layoutId="group-f-m24-tabs" />

        <div className={OVERVIEW_UI.tabBody}>
          {tab === 'overview' && (
            <>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                <KpiTile icon={HandCoins} label="Total Declared" value={formatMoney(totalDeclared)} note={`${collections.length} declarations`} tone="info" onClick={() => setTab('register')} />
                <KpiTile icon={CheckCircle2} label="Total Verified" value={formatMoney(totalVerified)} note="Independently cleared" tone="success" />
                <KpiTile icon={Clock} label="Pending Verification" value={formatMoney(totalPendingVer)} note="Awaiting bank match" tone="warning" onClick={() => setTab('evidence')} />
                <KpiTile icon={Scale} label="Allocated Proceeds" value={formatMoney(totalAllocated)} note="Applied to obligations" tone="success" onClick={() => setTab('allocations')} />
                <KpiTile icon={AlertTriangle} label="Unallocated Receipts" value={formatMoney(unallocated)} note="Awaiting allocation" tone="warning" onClick={() => setTab('allocations')} />
                <KpiTile icon={MessageSquare} label="Clarifications" value={collections.filter(c => c.verificationStatus === 'Clarification Required').length} note="Action required" tone="warning" onClick={() => setTab('evidence')} />
                <KpiTile icon={RotateCcw} label="Returned / Reversed" value={formatMoney(totalReversed)} note={`${reversals.length} reversal(s)`} tone="danger" onClick={() => setTab('balances')} />
                <KpiTile icon={ClipboardCheck} label="Adjustments" value={adjustments.length} note="Non-destructive trail" tone="neutral" onClick={() => setTab('balances')} />
              </div>

              <div className="grid gap-4 lg:grid-cols-2">
                <PanelCard icon={BarChart3} title="Declared vs Verified Collections ($K)" description="Monthly progression">
                  <div className="h-60">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={FIN_TREND_DATA} margin={{ top: 8, right: 12, left: -12, bottom: 4 }}>
                        <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.25} />
                        <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                        <YAxis tick={{ fontSize: 11 }} />
                        <Tooltip formatter={v => `$${v ?? 0}K`} />
                        <Legend wrapperStyle={{ fontSize: 11 }} />
                        <Bar dataKey="declaredK" name="Declared" fill="#94a3b8" radius={[6, 6, 0, 0]} />
                        <Bar dataKey="verifiedK" name="Verified" fill="#0052ff" radius={[6, 6, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </PanelCard>
                <PanelCard icon={ShieldCheck} title="Verification Pipeline" description="Declarations by current status">
                  <div className="h-60">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={pipelineData} margin={{ top: 8, right: 12, left: -16, bottom: 4 }}>
                        <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.25} />
                        <XAxis dataKey="status" tick={{ fontSize: 11 }} />
                        <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                        <Tooltip />
                        <Bar dataKey="count" radius={[8, 8, 0, 0]}>
                          {pipelineData.map((_, i) => <Cell key={i} fill={PIPE_COLORS[i % PIPE_COLORS.length]} />)}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </PanelCard>
              </div>
            </>
          )}

          {tab === 'register' && (
            <PanelCard
              icon={Search}
              title="Collection Register"
              description="Verified records are read-only — use Adjustment Requests for corrections"
              action={
                <div className="flex flex-wrap items-center gap-2">
                  <Input placeholder="Search ID, debtor, ref..." value={search} onChange={e => setSearch(e.target.value)} className="h-8 w-44 text-xs" />
                  <Select value={channelFilter} onValueChange={setChannelFilter}>
                    <SelectTrigger className="h-8 w-36 text-xs"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Channels</SelectItem>
                      <SelectItem value="Bank Transfer">Bank Transfer</SelectItem>
                      <SelectItem value="Escrow Account">Escrow Account</SelectItem>
                    </SelectContent>
                  </Select>
                  <Select value={allocFilter} onValueChange={setAllocFilter}>
                    <SelectTrigger className="h-8 w-36 text-xs"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Allocations</SelectItem>
                      <SelectItem value="Unallocated">Unallocated</SelectItem>
                      <SelectItem value="Partially Allocated">Partially Allocated</SelectItem>
                      <SelectItem value="Fully Allocated">Fully Allocated</SelectItem>
                    </SelectContent>
                  </Select>
                  <Select value={verFilter} onValueChange={setVerFilter}>
                    <SelectTrigger className="h-8 w-40 text-xs"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Verification</SelectItem>
                      <SelectItem value="Verified">Verified</SelectItem>
                      <SelectItem value="Verification Pending">Pending</SelectItem>
                      <SelectItem value="Clarification Required">Clarification</SelectItem>
                      <SelectItem value="Submitted">Submitted</SelectItem>
                      <SelectItem value="Draft">Draft</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              }
            >
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Collection / Dec</TableHead>
                      <TableHead>Case / Debtor</TableHead>
                      <TableHead>Declared</TableHead>
                      <TableHead>Verified</TableHead>
                      <TableHead>Channel / Ref</TableHead>
                      <TableHead>Verification</TableHead>
                      <TableHead>Allocation</TableHead>
                      <TableHead className="text-right">Action</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredCols.map(c => (
                      <TableRow key={c.collectionId}>
                        <TableCell className="text-xs"><div className="font-mono font-semibold text-primary">{c.collectionId}</div><div className="text-[11px] text-muted-foreground">{c.declarationId} · {c.paymentDate}</div></TableCell>
                        <TableCell className="text-xs"><div className="font-medium">{c.debtor}</div><div className="text-[11px] text-muted-foreground">{c.caseId} · {c.drrId}</div></TableCell>
                        <TableCell className="text-xs font-semibold tabular-nums">{formatMoney(c.declaredAmount, c.currency)}</TableCell>
                        <TableCell className="text-xs font-semibold text-success tabular-nums">{c.verifiedAmount > 0 ? formatMoney(c.verifiedAmount, c.currency) : '—'}</TableCell>
                        <TableCell className="text-xs"><div>{c.channel}</div><div className="font-mono text-[10.5px] text-muted-foreground">{c.paymentRef}</div></TableCell>
                        <TableCell><StatusPill status={c.verificationStatus} /></TableCell>
                        <TableCell><StatusPill status={c.allocationStatus} /></TableCell>
                        <TableCell className="text-right"><Button size="xs" variant="outline" className="gap-1" onClick={() => setDetailCol(c)}><Eye className="size-3" /> View</Button></TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </PanelCard>
          )}

          {tab === 'declare' && (
            <PanelCard icon={FilePlus2} title="Recovery Payment Declaration" description="Complete recovery reference, payment details, proposed allocation, evidence, and attestation">
              <div className="grid gap-5 lg:grid-cols-5 text-xs">
                <div className="space-y-4 lg:col-span-3">
                  <div className="rounded-xl border border-border/60 bg-background/55 p-4 space-y-3">
                    <p className="text-[11px] font-semibold tracking-wide text-muted-foreground uppercase">A. Recovery Reference</p>
                    <div className="grid gap-3 sm:grid-cols-2">
                      <div className="space-y-1"><Label className="text-xs">Assigned Recovery Case</Label><Select value={decCaseId} onValueChange={setDecCaseId}><SelectTrigger className="h-9 text-xs"><SelectValue /></SelectTrigger><SelectContent>{FIN_CASE_REFS.map(c => <SelectItem key={c.caseId} value={c.caseId} className="text-xs">{c.caseId} · {c.debtor}</SelectItem>)}</SelectContent></Select></div>
                      <div className="space-y-1"><Label className="text-xs">Collection Type</Label><Select value={decType} onValueChange={v => setDecType(v as CollectionRecord['collectionType'])}><SelectTrigger className="h-9 text-xs"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="Full">Full Payment</SelectItem><SelectItem value="Partial">Partial Payment</SelectItem><SelectItem value="Instalment">Instalment</SelectItem><SelectItem value="Settlement">Settlement</SelectItem><SelectItem value="Liquidation">Liquidation</SelectItem></SelectContent></Select></div>
                    </div>
                    <div className="grid grid-cols-3 gap-2 rounded-lg border border-border/50 bg-muted/25 p-2.5 text-[11px]">
                      <div><span className="text-muted-foreground">DRR:</span> <span className="font-mono font-semibold">{decCase.drrId}</span></div>
                      <div><span className="text-muted-foreground">Mandate:</span> <span className="font-mono font-semibold">{decCase.mandateId}</span></div>
                      <div><span className="text-muted-foreground">Originator:</span> <span className="font-medium">{decCase.originator}</span></div>
                    </div>
                  </div>
                  <div className="rounded-xl border border-border/60 bg-background/55 p-4 space-y-3">
                    <p className="text-[11px] font-semibold tracking-wide text-muted-foreground uppercase">B. Payment Information</p>
                    <div className="grid gap-3 sm:grid-cols-4">
                      <div className="space-y-1"><Label className="text-xs">Amount</Label><Input type="number" value={decAmount} onChange={e => setDecAmount(e.target.value)} className="h-9 text-xs" /></div>
                      <div className="space-y-1"><Label className="text-xs">Currency</Label><Select value={decCurrency} onValueChange={v => setDecCurrency(v as 'USD' | 'EUR')}><SelectTrigger className="h-9 text-xs"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="USD">USD</SelectItem><SelectItem value="EUR">EUR</SelectItem></SelectContent></Select></div>
                      <div className="space-y-1"><Label className="text-xs">Payment Date</Label><Input type="date" value={decDate} onChange={e => setDecDate(e.target.value)} className="h-9 text-xs" /></div>
                      <div className="space-y-1"><Label className="text-xs">Value Date</Label><Input type="date" value={decValDate} onChange={e => setDecValDate(e.target.value)} className="h-9 text-xs" /></div>
                    </div>
                    <div className="grid gap-3 sm:grid-cols-2">
                      <div className="space-y-1"><Label className="text-xs">Payment Channel</Label><Select value={decChannel} onValueChange={v => setDecChannel(v as CollectionRecord['channel'])}><SelectTrigger className="h-9 text-xs"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="Bank Transfer">Bank Transfer</SelectItem><SelectItem value="Escrow Account">Escrow Account</SelectItem><SelectItem value="Payment Gateway">Payment Gateway</SelectItem><SelectItem value="Approved Wallet Rail">Approved Wallet Rail</SelectItem></SelectContent></Select></div>
                      <div className="space-y-1"><Label className="text-xs">Payment Reference</Label><Input value={decRef} onChange={e => setDecRef(e.target.value)} placeholder="SWIFT / Network Ref" className="h-9 text-xs font-mono" /></div>
                    </div>
                    {isDuplicateRef && <div className="flex items-center gap-2 rounded-lg border border-destructive/30 bg-destructive/5 p-2.5 text-[11px] text-destructive"><AlertTriangle className="size-3.5 shrink-0" />Duplicate payment reference detected in Collection Register.</div>}
                    <div className="grid gap-3 sm:grid-cols-2">
                      <div className="space-y-1"><Label className="text-xs">Remitting Account Name</Label><Input value={decRemitter} onChange={e => setDecRemitter(e.target.value)} placeholder={decCase.debtor} className="h-9 text-xs" /></div>
                      <div className="space-y-1"><Label className="text-xs">Remitting Bank</Label><Input value={decBank} onChange={e => setDecBank(e.target.value)} placeholder="e.g., Equity Bank KE" className="h-9 text-xs" /></div>
                    </div>
                    <div className="grid gap-3 sm:grid-cols-2">
                      <div className="space-y-1"><Label className="text-xs">Beneficiary Account</Label><Input value={decBenAcct} onChange={e => setDecBenAcct(e.target.value)} className="h-9 text-xs font-mono" /></div>
                      <div className="space-y-1"><Label className="text-xs">Payment Purpose</Label><Input value={decPurpose} onChange={e => setDecPurpose(e.target.value)} className="h-9 text-xs" /></div>
                    </div>
                  </div>
                </div>
                <div className="space-y-4 lg:col-span-2">
                  <div className="rounded-xl border border-border/60 bg-background/55 p-4 space-y-3">
                    <p className="text-[11px] font-semibold tracking-wide text-muted-foreground uppercase">C. Proposed Allocation</p>
                    <Select value={decAllocCat} onValueChange={v => setDecAllocCat(v as (typeof ALLOCATION_CATEGORIES)[number])}><SelectTrigger className="h-9 text-xs"><SelectValue /></SelectTrigger><SelectContent>{ALLOCATION_CATEGORIES.map(cat => <SelectItem key={cat} value={cat} className="text-xs">{cat}</SelectItem>)}</SelectContent></Select>
                    <Textarea rows={2} value={decAllocNote} onChange={e => setDecAllocNote(e.target.value)} placeholder="Allocation notes (authoritative split confirmed by finance)..." className="text-xs" />
                  </div>
                  <div className="rounded-xl border border-border/60 bg-background/55 p-4 space-y-3">
                    <p className="text-[11px] font-semibold tracking-wide text-muted-foreground uppercase">D. Supporting Evidence</p>
                    <Input value={decEvFile} onChange={e => setDecEvFile(e.target.value)} placeholder="Receipt file name (e.g., MT103-Dec26.pdf)" className="h-9 text-xs" />
                    <p className="text-[11px] text-muted-foreground">Receipts receive a SHA-256 hash. Upload alone does not verify payment.</p>
                  </div>
                  <div className="rounded-xl border border-border/60 bg-background/55 p-4 space-y-3">
                    <p className="text-[11px] font-semibold tracking-wide text-muted-foreground uppercase">E. Attestation</p>
                    <label className="flex items-start gap-2"><Checkbox checked={decAck1} onCheckedChange={v => setDecAck1(Boolean(v))} className="mt-0.5" /><span className="text-[11px] text-muted-foreground">Payment relates to {decCase.caseId} and has not been declared before.</span></label>
                    <label className="flex items-start gap-2"><Checkbox checked={decAck2} onCheckedChange={v => setDecAck2(Boolean(v))} className="mt-0.5" /><span className="text-[11px] text-muted-foreground">Evidence is genuine, complete, and unaltered.</span></label>
                    <div className="flex flex-col gap-2 pt-1">
                      <Button size="sm" variant="outline" disabled={!canDeclare} onClick={() => handleCreateDeclaration('Draft')}>Save Draft</Button>
                      <Button size="sm" disabled={!canDeclare || !decAck1 || !decAck2 || isDuplicateRef} onClick={() => handleCreateDeclaration('Submitted')}>Submit for Verification</Button>
                    </div>
                  </div>
                </div>
              </div>
            </PanelCard>
          )}

          {tab === 'evidence' && (
            <div className="space-y-4">
              <PanelCard
                icon={FileCheck2}
                title="Payment Evidence & Integrity Register"
                description="Versioned receipts with SHA-256 integrity hashes"
                action={<Button size="xs" className="gap-1" onClick={() => setEvUploadOpen(true)}><Upload className="size-3" /> Upload Evidence</Button>}
              >
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader><TableRow><TableHead>Evidence / Col</TableHead><TableHead>Document</TableHead><TableHead>SHA-256 Hash</TableHead><TableHead>Uploaded</TableHead><TableHead>Status</TableHead></TableRow></TableHeader>
                    <TableBody>
                      {evidence.map(ev => (
                        <TableRow key={ev.evidenceId}>
                          <TableCell className="font-mono text-xs font-semibold text-primary">{ev.evidenceId} · {ev.collectionId}</TableCell>
                          <TableCell className="text-xs"><div className="font-medium">{ev.fileName} <Badge variant="outline" className="ml-1 text-[9.5px]">{ev.version}</Badge></div><div className="text-[10.5px] text-muted-foreground">{ev.docType} · {ev.size}</div></TableCell>
                          <TableCell className="font-mono text-[11px] text-muted-foreground">{ev.sha256}</TableCell>
                          <TableCell className="text-xs">{ev.uploadedBy} · {ev.uploadedAt}</TableCell>
                          <TableCell><StatusPill status={ev.status} /></TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </PanelCard>

              <div className="grid gap-4 lg:grid-cols-2">
                <PanelCard icon={ShieldCheck} title="10-Point Verification Checks" description="Independent controls evaluated by BoldFi payment verification">
                  <div className="grid gap-1.5 sm:grid-cols-2 text-xs">
                    {VERIFICATION_CHECKS.map(chk => (
                      <div key={chk} className="flex items-center gap-2 rounded-lg border border-border/50 bg-background/55 px-2.5 py-2">
                        <CheckCircle2 className="size-3.5 shrink-0 text-primary" />
                        <span>{chk}</span>
                      </div>
                    ))}
                  </div>
                </PanelCard>

                <PanelCard icon={MessageSquare} title="Clarifications & Verification Queue" description="Respond to queries without editing verified records">
                  <div className="space-y-2.5 text-xs">
                    {collections.filter(c => c.clarificationNote || c.verificationStatus === 'Verification Pending').map(c => (
                      <div key={c.collectionId} className="flex flex-wrap items-start justify-between gap-2 rounded-xl border border-warning/30 bg-warning/5 p-3">
                        <div>
                          <div className="flex items-center gap-2"><span className="font-mono font-semibold text-primary">{c.collectionId}</span><StatusPill status={c.verificationStatus} /></div>
                          <p className="mt-1 text-muted-foreground">{c.clarificationNote ?? `Awaiting receiving bank confirmation (${c.paymentRef})`}</p>
                          {c.clarificationReply && <p className="mt-1 text-foreground"><strong>Reply:</strong> {c.clarificationReply}</p>}
                        </div>
                        <div className="flex gap-1.5">
                          {c.clarificationNote && <Button size="xs" variant="outline" onClick={() => { setReplyTarget(c); setReplyText(''); }}>Respond</Button>}
                          {c.verificationStatus === 'Verification Pending' && (
                            <Button size="xs" onClick={() => setCollections(prev => prev.map(x => (x.collectionId === c.collectionId ? { ...x, verifiedAmount: x.declaredAmount, verificationStatus: 'Verified', reconciliationStatus: 'Matched' } : x)))}>
                              Record Verified (BoldFi)
                            </Button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </PanelCard>
              </div>
            </div>
          )}

          {tab === 'allocations' && (
            <div className="space-y-4">
              <PanelCard icon={Scale} title="Proceeds Allocation Register" description="Allocations cannot exceed verified receipt amounts — reversals preserve original entries" action={<Button size="xs" onClick={() => setAllocOpen(true)}>Request Allocation</Button>}>
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader><TableRow><TableHead>Allocation</TableHead><TableHead>Collection / Case</TableHead><TableHead>Category</TableHead><TableHead>Amount</TableHead><TableHead>Ledger Ref</TableHead><TableHead>Status</TableHead><TableHead className="text-right">Action</TableHead></TableRow></TableHeader>
                    <TableBody>
                      {allocations.map(a => (
                        <TableRow key={a.allocationId}>
                          <TableCell className="font-mono text-xs font-semibold text-primary">{a.allocationId}</TableCell>
                          <TableCell className="text-xs">{a.collectionId} · {a.caseId}</TableCell>
                          <TableCell className="text-xs">{a.category}</TableCell>
                          <TableCell className="text-xs font-semibold tabular-nums">{formatMoney(a.amount, a.currency)}</TableCell>
                          <TableCell className="font-mono text-[11px] text-muted-foreground">{a.txRef}</TableCell>
                          <TableCell><StatusPill status={a.status} /></TableCell>
                          <TableCell className="text-right">
                            {a.status !== 'Reversed' && (
                              <Button size="xs" variant="ghost" className="text-destructive" onClick={() => setAllocations(prev => prev.map(x => (x.allocationId === a.allocationId ? { ...x, status: 'Reversed' } : x)))}>
                                Reverse
                              </Button>
                            )}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </PanelCard>

              <PanelCard icon={ShieldCheck} title="Collections Accounting Ledger (Read-Only)" description="Authoritative financial events mirrored from BoldFi accounting ledger">
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader><TableRow><TableHead>Tx ID</TableHead><TableHead>Collection / Case</TableHead><TableHead>Type</TableHead><TableHead>Dr / Cr</TableHead><TableHead>Amount</TableHead><TableHead>Status</TableHead></TableRow></TableHeader>
                    <TableBody>
                      {LEDGER_EVENTS.map(ev => (
                        <TableRow key={ev.txId}>
                          <TableCell className="font-mono text-xs font-semibold">{ev.txId}</TableCell>
                          <TableCell className="text-xs">{ev.colId} · {ev.caseId}</TableCell>
                          <TableCell className="text-xs">{ev.type}</TableCell>
                          <TableCell><Badge variant="outline" className="text-[10.5px]">{ev.dc}</Badge></TableCell>
                          <TableCell className="text-xs font-semibold tabular-nums">{formatMoney(ev.amount)}</TableCell>
                          <TableCell><StatusPill status={ev.status} /></TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </PanelCard>
            </div>
          )}

          {tab === 'balances' && (
            <div className="space-y-4">
              <PanelCard icon={Scale} title="Outstanding Recoverable Balance by Case" description="Formula: Opening Recoverable + Authorised Additions − Verified Allocations + Authorised Reversals">
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader><TableRow><TableHead>Case / DRR</TableHead><TableHead>Opening</TableHead><TableHead>Additions</TableHead><TableHead>Verified Allocations</TableHead><TableHead>Reversals</TableHead><TableHead>Remaining Balance</TableHead></TableRow></TableHeader>
                    <TableBody>
                      {FIN_CASE_REFS.map(cs => {
                        const verifiedAll = allocations.filter(a => a.caseId === cs.caseId && a.status !== 'Reversed').reduce((s, a) => s + a.amount, 0);
                        const rev = reversals.filter(r => r.caseId === cs.caseId).reduce((s, r) => s + r.amount, 0);
                        const remaining = cs.openingRecoverable + cs.authorisedAdditions - verifiedAll + rev;
                        return (
                          <TableRow key={cs.caseId}>
                            <TableCell className="text-xs"><div className="font-mono font-semibold text-primary">{cs.caseId}</div><div className="text-[11px] text-muted-foreground">{cs.debtor}</div></TableCell>
                            <TableCell className="text-xs tabular-nums">{formatMoney(cs.openingRecoverable)}</TableCell>
                            <TableCell className="text-xs tabular-nums">+{formatMoney(cs.authorisedAdditions)}</TableCell>
                            <TableCell className="text-xs text-success tabular-nums">-{formatMoney(verifiedAll)}</TableCell>
                            <TableCell className="text-xs text-destructive tabular-nums">+{formatMoney(rev)}</TableCell>
                            <TableCell className="text-xs font-semibold text-primary tabular-nums">{formatMoney(remaining)}</TableCell>
                          </TableRow>
                        );
                      })}
                    </TableBody>
                  </Table>
                </div>
              </PanelCard>

              <div className="grid gap-4 lg:grid-cols-2">
                <PanelCard icon={ClipboardCheck} title="Deductions & Adjustments Requests" description="Preserves original verified records" action={<Button size="xs" variant="outline" onClick={() => setAdjOpen(true)}>New Request</Button>}>
                  <div className="space-y-2.5 text-xs">
                    {adjustments.map(ad => (
                      <div key={ad.id} className="rounded-xl border border-border/60 bg-background/55 p-3">
                        <div className="flex items-center justify-between gap-2"><span className="font-mono font-semibold text-primary">{ad.id} · {ad.collectionId}</span><StatusPill status={ad.status} /></div>
                        <p className="mt-1 font-medium">{ad.type}: {formatMoney(ad.originalAmount)} → {formatMoney(ad.proposedAmount)}</p>
                        <p className="text-[11px] text-muted-foreground">{ad.reason}</p>
                      </div>
                    ))}
                  </div>
                </PanelCard>

                <PanelCard icon={RotateCcw} title="Collection Reversals & Returns" description="Returned payments update balances & trigger commission review" action={<Button size="xs" variant="outline" onClick={() => setRevOpen(true)}>Log Reversal</Button>}>
                  <div className="space-y-2.5 text-xs">
                    {reversals.map(rev => (
                      <div key={rev.revId} className="rounded-xl border border-destructive/25 bg-destructive/5 p-3">
                        <div className="flex items-center justify-between gap-2"><span className="font-mono font-semibold text-destructive">{rev.revId} · {rev.collectionId}</span><StatusPill status={rev.status} /></div>
                        <p className="mt-1 font-semibold tabular-nums">{formatMoney(rev.amount)} — {rev.reasonCode}</p>
                        <p className="text-[11px] text-muted-foreground">{rev.caseId} · Bank ref {rev.bankRef} · {rev.allocImpact}</p>
                      </div>
                    ))}
                  </div>
                </PanelCard>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Collection Detail Sheet */}
      <Sheet open={Boolean(detailCol)} onOpenChange={open => !open && setDetailCol(null)}>
        <SheetContent className="sm:max-w-lg overflow-y-auto">
          {detailCol && (
            <>
              <SheetHeader>
                <SheetTitle>{detailCol.collectionId} — {detailCol.debtor}</SheetTitle>
                <SheetDescription>{detailCol.caseId} · {detailCol.drrId} · {detailCol.mandateId}</SheetDescription>
              </SheetHeader>
              <div className="mt-5 space-y-4 text-xs">
                <LifecycleStepper sequence={COLLECTION_STEPS} current={detailCol.verificationStatus} />
                <div className="grid grid-cols-2 gap-2.5 rounded-xl border border-border/60 bg-muted/25 p-3">
                  <div><p className="text-[10px] text-muted-foreground">Declared</p><p className="font-semibold tabular-nums">{formatMoney(detailCol.declaredAmount, detailCol.currency)}</p></div>
                  <div><p className="text-[10px] text-muted-foreground">Verified</p><p className="font-semibold text-success tabular-nums">{formatMoney(detailCol.verifiedAmount, detailCol.currency)}</p></div>
                  <div><p className="text-[10px] text-muted-foreground">Remitting Bank</p><p className="font-medium">{detailCol.remittingBank}</p></div>
                  <div><p className="text-[10px] text-muted-foreground">Beneficiary</p><p className="font-mono">{detailCol.beneficiaryAccount}</p></div>
                  <div><p className="text-[10px] text-muted-foreground">Value Date</p><p>{detailCol.valueDate}</p></div>
                  <div><p className="text-[10px] text-muted-foreground">Reference</p><p className="font-mono">{detailCol.paymentRef}</p></div>
                </div>
                <div className="flex gap-2">
                  <Button size="sm" variant="outline" className="flex-1 gap-1" onClick={() => handleDownloadReceipt(detailCol)}><Download className="size-3.5" /> Receipt CSV</Button>
                  <Button size="sm" variant="outline" className="flex-1" onClick={() => { setAdjColId(detailCol.collectionId); setDetailCol(null); setAdjOpen(true); }}>Request Adjustment</Button>
                </div>
              </div>
            </>
          )}
        </SheetContent>
      </Sheet>

      {/* Upload Additional Evidence Modal */}
      <Dialog open={evUploadOpen} onOpenChange={setEvUploadOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader><DialogTitle>Upload Payment Evidence</DialogTitle><DialogDescription>Generates SHA-256 hash and links version to collection record.</DialogDescription></DialogHeader>
          <div className="space-y-3 text-xs">
            <Select value={evColId} onValueChange={setEvColId}><SelectTrigger className="h-9 text-xs"><SelectValue /></SelectTrigger><SelectContent>{collections.map(c => <SelectItem key={c.collectionId} value={c.collectionId} className="text-xs">{c.collectionId} · {c.debtor}</SelectItem>)}</SelectContent></Select>
            <Input value={evType} onChange={e => setEvType(e.target.value)} placeholder="Document Type" className="h-9 text-xs" />
            <Input value={evFileName} onChange={e => setEvFileName(e.target.value)} placeholder="File name (e.g., Bank-Extract-Dec26.pdf)" className="h-9 text-xs" />
          </div>
          <DialogFooter>
            <Button variant="outline" size="sm" onClick={() => setEvUploadOpen(false)}>Cancel</Button>
            <Button size="sm" disabled={!evFileName.trim()} onClick={() => {
              setEvidence(prev => [{ evidenceId: `EVD-${901 + prev.length}`, collectionId: evColId, docType: evType, fileName: evFileName.trim(), size: '340 KB', version: 'v1.1', uploadedBy: 'Current User', uploadedAt: '2026-12-26', sha256: `sha256:${Math.random().toString(16).slice(2, 6)}…${Math.random().toString(16).slice(2, 6)}`, status: 'Pending' }, ...prev]);
              setEvUploadOpen(false); setEvFileName('');
            }}>Upload & Hash</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Log Reversal Modal */}
      <Dialog open={revOpen} onOpenChange={setRevOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader><DialogTitle>Log Returned / Reversed Payment</DialogTitle><DialogDescription>Recalculates case outstanding balance immediately.</DialogDescription></DialogHeader>
          <div className="space-y-3 text-xs">
            <Select value={revColId} onValueChange={setRevColId}><SelectTrigger className="h-9 text-xs"><SelectValue /></SelectTrigger><SelectContent>{collections.map(c => <SelectItem key={c.collectionId} value={c.collectionId} className="text-xs">{c.collectionId} · {c.debtor}</SelectItem>)}</SelectContent></Select>
            <Input type="number" value={revAmount} onChange={e => setRevAmount(e.target.value)} placeholder="Reversed Amount" className="h-9 text-xs" />
            <Input value={revCode} onChange={e => setRevCode(e.target.value)} placeholder="Return Reason Code" className="h-9 text-xs" />
          </div>
          <DialogFooter>
            <Button variant="outline" size="sm" onClick={() => setRevOpen(false)}>Cancel</Button>
            <Button size="sm" variant="destructive" onClick={() => {
              const col = collections.find(c => c.collectionId === revColId) ?? collections[0];
              setReversals(prev => [{ revId: `REV-0${prev.length + 1}`, collectionId: col.collectionId, caseId: col.caseId, origRef: col.paymentRef, date: '2026-12-26', amount: Number(revAmount) || 0, currency: col.currency, reasonCode: revCode, bankRef: `RET-${Math.floor(10000 + Math.random() * 89999)}`, allocImpact: 'Pending allocation review', status: 'Pending Review' }, ...prev]);
              setRevOpen(false);
            }}>Record Reversal</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Allocation Request Modal */}
      <Dialog open={allocOpen} onOpenChange={setAllocOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader><DialogTitle>Request Proceeds Allocation</DialogTitle><DialogDescription>Cannot exceed remaining verified unallocated cap.</DialogDescription></DialogHeader>
          <div className="space-y-3 text-xs">
            <Select value={allocColId} onValueChange={setAllocColId}><SelectTrigger className="h-9 text-xs"><SelectValue /></SelectTrigger><SelectContent>{collections.filter(c => c.verifiedAmount > 0).map(c => <SelectItem key={c.collectionId} value={c.collectionId} className="text-xs">{c.collectionId} · {formatMoney(c.verifiedAmount)} verified</SelectItem>)}</SelectContent></Select>
            <p className="text-[11px] text-muted-foreground">Remaining cap: <strong className="text-foreground tabular-nums">{formatMoney(remainingAllocCap)}</strong></p>
            <Select value={allocCat} onValueChange={v => setAllocCat(v as (typeof ALLOCATION_CATEGORIES)[number])}><SelectTrigger className="h-9 text-xs"><SelectValue /></SelectTrigger><SelectContent>{ALLOCATION_CATEGORIES.map(c => <SelectItem key={c} value={c} className="text-xs">{c}</SelectItem>)}</SelectContent></Select>
            <Input type="number" value={allocAmt} onChange={e => setAllocAmt(e.target.value)} className="h-9 text-xs" />
          </div>
          <DialogFooter>
            <Button variant="outline" size="sm" onClick={() => setAllocOpen(false)}>Cancel</Button>
            <Button size="sm" disabled={(Number(allocAmt) || 0) <= 0 || Number(allocAmt) > remainingAllocCap} onClick={() => {
              const amt = Number(allocAmt) || 0;
              setAllocations(prev => [{ allocationId: `ALL-${201 + prev.length}`, collectionId: allocTargetCol.collectionId, caseId: allocTargetCol.caseId, drrId: allocTargetCol.drrId, category: allocCat, amount: amt, currency: allocTargetCol.currency, date: '2026-12-26', status: 'Pending', txRef: `REQ-ALL-${Math.floor(100 + Math.random() * 899)}` }, ...prev]);
              setAllocOpen(false);
            }}>Submit Allocation</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Adjustment Request Modal */}
      <Dialog open={adjOpen} onOpenChange={setAdjOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader><DialogTitle>Request Collection Adjustment</DialogTitle></DialogHeader>
          <div className="space-y-3 text-xs">
            <Select value={adjColId} onValueChange={setAdjColId}><SelectTrigger className="h-9 text-xs"><SelectValue /></SelectTrigger><SelectContent>{collections.map(c => <SelectItem key={c.collectionId} value={c.collectionId} className="text-xs">{c.collectionId} · {formatMoney(c.declaredAmount)}</SelectItem>)}</SelectContent></Select>
            <Select value={adjType} onValueChange={v => setAdjType(v as (typeof ADJUSTMENT_TYPES)[number])}><SelectTrigger className="h-9 text-xs"><SelectValue /></SelectTrigger><SelectContent>{ADJUSTMENT_TYPES.map(t => <SelectItem key={t} value={t} className="text-xs">{t}</SelectItem>)}</SelectContent></Select>
            <Input type="number" placeholder="Proposed revised amount" value={adjAmount} onChange={e => setAdjAmount(e.target.value)} className="h-9 text-xs" />
            <Textarea rows={3} placeholder="Explain variance..." value={adjReason} onChange={e => setAdjReason(e.target.value)} className="text-xs" />
          </div>
          <DialogFooter>
            <Button variant="outline" size="sm" onClick={() => setAdjOpen(false)}>Cancel</Button>
            <Button size="sm" disabled={!adjReason.trim()} onClick={() => {
              const col = collections.find(c => c.collectionId === adjColId);
              if (!col) return;
              setAdjustments(prev => [{ id: `ADJ-0${prev.length + 1}`, collectionId: col.collectionId, caseId: col.caseId, type: adjType, originalAmount: col.declaredAmount, proposedAmount: Number(adjAmount) || col.declaredAmount, currency: col.currency, reason: adjReason.trim(), status: 'Pending Review', requestedBy: 'Current User' }, ...prev]);
              setAdjOpen(false); setAdjReason('');
            }}>Submit Request</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Clarification Reply Modal */}
      <Dialog open={Boolean(replyTarget)} onOpenChange={open => !open && setReplyTarget(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader><DialogTitle>Reply to Query ({replyTarget?.collectionId})</DialogTitle><DialogDescription>{replyTarget?.clarificationNote}</DialogDescription></DialogHeader>
          <Textarea rows={3} value={replyText} onChange={e => setReplyText(e.target.value)} className="text-xs" />
          <DialogFooter>
            <Button variant="outline" size="sm" onClick={() => setReplyTarget(null)}>Cancel</Button>
            <Button size="sm" disabled={!replyText.trim()} onClick={() => {
              if (!replyTarget) return;
              setCollections(prev => prev.map(c => (c.collectionId === replyTarget.collectionId ? { ...c, clarificationReply: replyText.trim(), verificationStatus: 'Verification Pending' } : c)));
              setReplyTarget(null);
            }}>Send Clarification</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
