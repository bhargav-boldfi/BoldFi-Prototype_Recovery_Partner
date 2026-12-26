import { useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { toast } from 'sonner';
import {
  AlertTriangle,
  Building2,
  ClipboardCheck,
  FileSearch,
  Landmark,
  Network,
  Plus,
  Search,
  ShieldAlert,
  TrendingDown,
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
import { Progress } from '@/components/ui/progress';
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
  formatUsd,
  isReadOnlyRole,
  makeAuditEvent,
  type AuditEventRecord,
} from './group-c-data';

type InvTabId = 'identity' | 'financial' | 'assets' | 'findings' | 'report';

type VerificationOutcome =
  | 'Verified'
  | 'Partially Verified'
  | 'Pending Verification'
  | 'Unreachable'
  | 'Disputed'
  | 'Unable to Verify'
  | 'Restricted / Lawful Hold';

const INV_TABS: { id: InvTabId; label: string; icon: typeof Building2 }[] = [
  { id: 'identity', label: 'Identity & Contacts', icon: Building2 },
  { id: 'financial', label: 'Financial & Distress', icon: TrendingDown },
  { id: 'assets', label: 'Assets & Network', icon: Network },
  { id: 'findings', label: 'Tasks & Findings', icon: FileSearch },
  { id: 'report', label: 'Report & History', icon: ClipboardCheck },
];

const CONTACT_CATEGORIES = [
  'Registered Finance Contact',
  'Accounts Payable Desk',
  'Executive Director',
  'Treasury / CFO Office',
  'Legal Counsel / Representative',
  'Warehouse / Operations Lead',
  'Alternative Verified Email',
  'Authorised Agent',
];

const DISTRESS_CATEGORIES = [
  'Delayed Supplier Payments',
  'Partial / Missed Instalments',
  'Unresponsive Management',
  'Key Customer Concentration Loss',
  'Working Capital Squeeze',
  'Bank Facility Covenant Stress',
  'Tax / Statutory Arrears Notice',
  'Litigation Filing Detected',
  'Director / Auditor Resignation',
  'Premises Downsizing / Closure',
  'Negative Trade References',
  'Public Insolvency Filing',
];

const ASSET_TYPES = [
  'Real Estate / Land',
  'Warehouse / Inventory Stock',
  'Machinery & Equipment',
  'Commercial Vehicles / Fleet',
  'Bank Deposits (Lawful Info)',
  'Receivables / Trade Book',
  'Shares / Subsidiary Equity',
  'Intellectual Property / Licences',
];

const SEARCH_TYPES = [
  'Corporate Registry Search',
  'UBO & Shareholder Trace',
  'Director Cross-Directorship Check',
  'Registered & Operating Address Check',
  'Contactability Verification',
  'Financial Statement Review',
  'Credit Bureau / Rating Check',
  'Trade Reference Enquiries',
  'Collateral & Lien Registry Search',
  'Physical Premises Verification',
  'Litigation & Judgment Check',
  'Insolvency / Winding-up Check',
  'Sanctions & PEP Refresh',
];

const REPORT_SECTIONS = [
  'Executive Investigation Summary',
  'Case & Mandate Authority Scope',
  'Debtor Legal Identity & Registration',
  'Addresses & Operating Footprint',
  'Ownership Structure & UBOs',
  'Directors & Key Management',
  'Contactability Assessment',
  'Business Continuity & Status',
  'Financial & Liquidity Summary',
  'Credit & External Rating Signals',
  'Payment Behaviour Analysis',
  'Distress Indicators (Non-Conclusive)',
  'Asset & Collateral Findings',
  'Related Entity Network',
  'Litigation & Insolvency Checks',
  'Information Gaps & Limitations',
  'Source Provenance & Evidence Index',
  'Risk Implications for Recovery',
  'Investigator Conclusion & Recommendations',
];

interface DebtorDossier {
  debtorId: string;
  caseId: string;
  legalName: string;
  tradingName: string;
  regNo: string;
  taxId: string;
  incorporationDate: string;
  jurisdiction: string;
  registeredAddress: string;
  businessAddress: string;
  retrievalDate: string;
  registrySource: string;
  verificationStatus: VerificationOutcome;
  ubos: { name: string; role: string; share: string; verified: boolean }[];
  financials: {
    metric: string;
    value: string;
    period: string;
    source: string;
    confidence: 'High' | 'Medium' | 'Low';
    type: 'Published' | 'Estimated' | 'Third-Party';
  }[];
  paymentBehaviour: { metric: string; value: string; note: string }[];
  litigationChecks: { check: string; jurisdiction: string; date: string; source: string; result: string }[];
}

interface ContactRecord {
  id: string;
  debtorId: string;
  category: string;
  name: string;
  department: string;
  phone: string;
  email: string;
  language: string;
  restriction: string;
  lastVerified: string;
  status: VerificationOutcome;
}

interface DistressRecord {
  id: string;
  debtorId: string;
  category: string;
  severity: 'High' | 'Medium' | 'Low';
  source: string;
  observedDate: string;
  confirmedInsolvency: boolean;
  detail: string;
}

interface AssetRecord {
  id: string;
  debtorId: string;
  type: string;
  description: string;
  location: string;
  ownership: string;
  estimatedValueUsd: number;
  valuationSource: string;
  encumbrance: string;
  evidenceRef: string;
  status: VerificationOutcome;
}

interface RelatedEntity {
  id: string;
  debtorId: string;
  entityName: string;
  relationship: 'Parent' | 'Subsidiary' | 'Affiliate' | 'Common Shareholder' | 'Common Director' | 'Guarantor';
  effectiveDate: string;
  source: string;
  evidenceRef: string;
  status: VerificationOutcome;
}

interface FindingRecord {
  id: string;
  debtorId: string;
  category: string;
  source: string;
  sourceRef: string;
  dateObserved: string;
  confidence: 'High' | 'Medium' | 'Low';
  status: VerificationOutcome;
  evidenceRef: string;
  riskImplication: string;
  followUp: string;
  summary: string;
}

const DEBTOR_DOSSIERS: DebtorDossier[] = [
  {
    debtorId: 'DBT-KE-904',
    caseId: 'RC-2026-0124',
    legalName: 'Rift Valley Agro Ltd',
    tradingName: 'Rift Valley Grain & Feed',
    regNo: 'PVT-92834-KE',
    taxId: 'P051492811K',
    incorporationDate: '2014-05-19',
    jurisdiction: 'Kenya',
    registeredAddress: 'Plot 14, Kenyatta Ave, Nakuru',
    businessAddress: 'Naivasha Industrial Corridor, Depot 4',
    retrievalDate: '2026-12-20',
    registrySource: 'Kenya eCitizen Business Registry (CR12)',
    verificationStatus: 'Verified',
    ubos: [
      { name: 'J. Kariuki', role: 'Executive Director / UBO', share: '55%', verified: true },
      { name: 'M. Chebet', role: 'Finance Director / UBO', share: '30%', verified: true },
      { name: 'Rift Holdings Trust', role: 'Minority Shareholder', share: '15%', verified: false },
    ],
    financials: [
      { metric: 'Annual Revenue', value: '$14.2M', period: 'FY2025', source: 'Filed Statutory Accounts', confidence: 'High', type: 'Published' },
      { metric: 'Operating Margin', value: '6.8%', period: 'FY2025', source: 'Filed Statutory Accounts', confidence: 'High', type: 'Published' },
      { metric: 'Current Ratio (Liquidity)', value: '1.12x', period: 'FY2025', source: 'Analyst Computation', confidence: 'Medium', type: 'Estimated' },
      { metric: 'Total Debt Obligations', value: '$4.8M', period: 'Q3 2026', source: 'Credit Bureau Summary', confidence: 'Medium', type: 'Third-Party' },
      { metric: 'Estimated Working Capital', value: '$620K', period: 'Q4 2026', source: 'Partner Estimate', confidence: 'Low', type: 'Estimated' },
      { metric: 'External Credit Band', value: 'B / Watch', period: 'Dec 2026', source: 'Regional Credit Bureau', confidence: 'Medium', type: 'Third-Party' },
    ],
    paymentBehaviour: [
      { metric: 'Avg Days to Pay (12m)', value: '78 days', note: 'Up from 54 days in H1 2026' },
      { metric: 'Promise-to-Pay Fulfilment', value: '50% (2/4)', note: 'Two recent instalments delayed' },
      { metric: 'Returned / Bounced Items', value: '1 Cheque', note: 'Sept 2026 — subsequently cleared via RTGS' },
    ],
    litigationChecks: [
      { check: 'High Court Commercial Cause Index', jurisdiction: 'Kenya (Nairobi/Nakuru)', date: '2026-12-21', source: 'Judiciary e-Filing', result: '1 unrelated supplier suit ($68K)' },
      { check: 'Insolvency / Winding-up Gazette', jurisdiction: 'Kenya', date: '2026-12-21', source: 'Official Receiver Notice', result: 'No winding-up petition found' },
    ],
  },
  {
    debtorId: 'DBT-GH-528',
    caseId: 'RC-2026-0134',
    legalName: 'Accra Port Logistics Ltd',
    tradingName: 'APL Terminal Services',
    regNo: 'CS-GH-0156789',
    taxId: 'C0019284412',
    incorporationDate: '2012-11-03',
    jurisdiction: 'Ghana',
    registeredAddress: '18 Harbour Road, Tema',
    businessAddress: 'Tema Port Berth 4 Annex',
    retrievalDate: '2026-12-18',
    registrySource: 'Ghana Registrar-General Dept.',
    verificationStatus: 'Partially Verified',
    ubos: [
      { name: 'K. Boateng', role: 'Managing Director / UBO', share: '62%', verified: true },
      { name: 'Tema Maritime Ventures', role: 'Corporate Shareholder', share: '38%', verified: false },
    ],
    financials: [
      { metric: 'Annual Revenue', value: '$19.5M', period: 'FY2025', source: 'Credit Report Extract', confidence: 'Medium', type: 'Third-Party' },
      { metric: 'Operating Margin', value: '4.1%', period: 'FY2025', source: 'Estimated Peer Benchmark', confidence: 'Low', type: 'Estimated' },
      { metric: 'External Credit Band', value: 'CCC+ / Elevated Risk', period: 'Dec 2026', source: 'Credit Bureau', confidence: 'Medium', type: 'Third-Party' },
    ],
    paymentBehaviour: [
      { metric: 'Avg Days to Pay (12m)', value: '112 days', note: 'Dispute-related withholding trend' },
      { metric: 'Promise-to-Pay Fulfilment', value: '0% (0/2)', note: 'Declined commitment pending offset' },
    ],
    litigationChecks: [
      { check: 'Commercial Division Docket', jurisdiction: 'Ghana (Accra)', date: '2026-12-19', source: 'Court Registry Agent', result: 'No active enforcement action against debtor' },
      { check: 'Insolvency Registry Check', jurisdiction: 'Ghana', date: '2026-12-19', source: 'RGD Filing', result: 'Active — No receivership filed' },
    ],
  },
  {
    debtorId: 'DBT-ZM-209',
    caseId: 'RC-2026-0141',
    legalName: 'Zambezi Cement Distributors',
    tradingName: 'ZCD Wholesale',
    regNo: 'PACRA-12020118',
    taxId: 'TPIN-100992841',
    incorporationDate: '2018-02-11',
    jurisdiction: 'Zambia',
    registeredAddress: 'Lumumba Road, Industrial Area, Lusaka',
    businessAddress: 'Lusaka South Logistics Park',
    retrievalDate: '2026-11-28',
    registrySource: 'PACRA Online (Certified Copy Pending)',
    verificationStatus: 'Pending Verification',
    ubos: [
      { name: 'B. Mwamba', role: 'Director', share: '50%', verified: false },
      { name: 'C. Banda', role: 'Director', share: '50%', verified: false },
    ],
    financials: [
      { metric: 'Annual Revenue', value: '$5.1M', period: 'FY2025', source: 'Trade Interview Estimate', confidence: 'Low', type: 'Estimated' },
    ],
    paymentBehaviour: [
      { metric: 'Avg Days to Pay (12m)', value: '68 days', note: 'Partial payment of $15K received Dec 2026' },
    ],
    litigationChecks: [
      { check: 'High Court Commercial List', jurisdiction: 'Zambia', date: '2026-12-15', source: 'Pending Counsel Return', result: 'Search in progress' },
    ],
  },
];

const INITIAL_CONTACTS: ContactRecord[] = [
  { id: 'CNT-1', debtorId: 'DBT-KE-904', category: 'Treasury / CFO Office', name: 'M. Chebet', department: 'Finance', phone: '+254 722 418 900', email: 'm.chebet@riftvalleyagro.co.ke', language: 'English / Swahili', restriction: 'Business hours 08:30–17:00 EAT', lastVerified: '2026-12-22', status: 'Verified' },
  { id: 'CNT-2', debtorId: 'DBT-KE-904', category: 'Legal Counsel / Representative', name: 'Nairobi Commercial Chambers', department: 'External Legal', phone: '+254 20 881 4020', email: 'disputes@ncc-law.co.ke', language: 'English', restriction: 'Formal legal notices only', lastVerified: '2026-12-18', status: 'Verified' },
  { id: 'CNT-3', debtorId: 'DBT-GH-528', category: 'Executive Director', name: 'K. Boateng', department: 'Executive', phone: '+233 24 881 0294', email: 'cfo@accraportlogistics.gh', language: 'English', restriction: 'Requires legal counsel copied', lastVerified: '2026-12-15', status: 'Partially Verified' },
];

const INITIAL_DISTRESS: DistressRecord[] = [
  { id: 'DST-1', debtorId: 'DBT-KE-904', category: 'Delayed Supplier Payments', severity: 'High', source: 'Trade Credit Reference', observedDate: '2026-12-10', confirmedInsolvency: false, detail: 'Two grain suppliers reported 60–90 day payment stretching.' },
  { id: 'DST-2', debtorId: 'DBT-KE-904', category: 'Working Capital Squeeze', severity: 'Medium', source: 'Field Interview', observedDate: '2026-12-14', confirmedInsolvency: false, detail: 'Seasonal harvest procurement delayed cash conversion cycle.' },
  { id: 'DST-3', debtorId: 'DBT-GH-528', category: 'Litigation Filing Detected', severity: 'High', source: 'Court Registry Note', observedDate: '2026-12-19', confirmedInsolvency: false, detail: 'Port contractor fee dispute pending mediation.' },
];

const INITIAL_ASSETS: AssetRecord[] = [
  { id: 'AST-1', debtorId: 'DBT-KE-904', type: 'Warehouse / Inventory Stock', description: 'Naivasha dry-grain silo stock (~850 MT)', location: 'Naivasha, Kenya', ownership: 'Debtor Owned', estimatedValueUsd: 185000, valuationSource: 'Field Estimate (Unverified Assay)', encumbrance: 'Floating Charge (MPSR)', evidenceRef: 'DOC-0170', status: 'Partially Verified' },
  { id: 'AST-2', debtorId: 'DBT-KE-904', type: 'Commercial Vehicles / Fleet', description: '6 heavy haulage trucks (active)', location: 'Nakuru / Naivasha', ownership: 'Leased / Financed', estimatedValueUsd: 210000, valuationSource: 'Registry Visual Check', encumbrance: 'Bank Asset Finance Lien', evidenceRef: 'N/A', status: 'Pending Verification' },
  { id: 'AST-3', debtorId: 'DBT-GH-528', type: 'Machinery & Equipment', description: 'Gantry crane sub-assemblies', location: 'Tema Port Berth 4', ownership: 'Debtor Owned', estimatedValueUsd: 410000, valuationSource: 'Collateral Registry Filing', encumbrance: 'First-Ranking Charge', evidenceRef: 'DOC-0121', status: 'Verified' },
];

const INITIAL_RELATED: RelatedEntity[] = [
  { id: 'REL-1', debtorId: 'DBT-KE-904', entityName: 'Rift Holdings Trust', relationship: 'Common Shareholder', effectiveDate: '2019-04-01', source: 'CR12 Filing', evidenceRef: 'Pending Trust Deed', status: 'Partially Verified' },
  { id: 'REL-2', debtorId: 'DBT-KE-904', entityName: 'Highland Milling Co. Ltd', relationship: 'Affiliate', effectiveDate: '2021-08-12', source: 'Director Cross-Search', evidenceRef: 'CR12 Extract', status: 'Verified' },
  { id: 'REL-3', debtorId: 'DBT-GH-528', entityName: 'Tema Maritime Ventures', relationship: 'Parent', effectiveDate: '2016-01-10', source: 'RGD Extract', evidenceRef: 'DOC-0121', status: 'Partially Verified' },
];

const INITIAL_FINDINGS: FindingRecord[] = [
  { id: 'FND-1', debtorId: 'DBT-KE-904', category: 'Asset Tracing', source: 'Kenya MPSR Registry', sourceRef: 'MPSR-99210', dateObserved: '2026-12-20', confidence: 'High', status: 'Verified', evidenceRef: 'DOC-0170', riskImplication: 'Existing charge covers ~44% of net claim; fleet leased to lender.', followUp: 'Refresh registry extract prior to statutory demand.', summary: 'Confirmed active floating charge over Naivasha inventory; haulage fleet subject to third-party bank lien.' },
];

const VERIF_TONE: Record<VerificationOutcome, string> = {
  Verified: 'bg-success/10 text-success',
  'Partially Verified': 'bg-primary/10 text-primary',
  'Pending Verification': 'bg-warning/10 text-warning',
  Unreachable: 'bg-destructive/10 text-destructive',
  Disputed: 'bg-destructive/10 text-destructive',
  'Unable to Verify': 'bg-muted text-muted-foreground',
  'Restricted / Lawful Hold': 'bg-violet-500/10 text-violet-700 dark:text-violet-300',
};

export function DebtorInvestigationModule({
  activeRole,
}: {
  activeRole?: RoleId;
}) {
  const reduced = useReducedMotion();
  const readOnly = isReadOnlyRole(activeRole);

  const [activeTab, setActiveTab] = useState<InvTabId>('identity');
  const [selectedDebtorId, setSelectedDebtorId] = useState(DEBTOR_DOSSIERS[0].debtorId);

  const [contacts, setContacts] = useState<ContactRecord[]>(INITIAL_CONTACTS);
  const [distress, setDistress] = useState<DistressRecord[]>(INITIAL_DISTRESS);
  const [assets, setAssets] = useState<AssetRecord[]>(INITIAL_ASSETS);
  const [findings, setFindings] = useState<FindingRecord[]>(INITIAL_FINDINGS);
  const [searchChecklist, setSearchChecklist] = useState<Record<string, boolean>>({
    'Corporate Registry Search': true,
    'UBO & Shareholder Trace': true,
    'Director Cross-Directorship Check': true,
    'Registered & Operating Address Check': true,
    'Contactability Verification': true,
    'Financial Statement Review': true,
    'Collateral & Lien Registry Search': true,
    'Insolvency / Winding-up Check': true,
  });
  const [reportChecks, setReportChecks] = useState<boolean[]>(REPORT_SECTIONS.map((_, i) => i < 12));
  const [reportDeclared, setReportDeclared] = useState(false);
  const [auditLog, setAuditLog] = useState<AuditEventRecord[]>([
    makeAuditEvent({
      actor: 'M. Phiri',
      module: 'Debtor Investigation',
      action: 'Finding Logged',
      reference: 'DBT-KE-904',
      detail: 'Verified MPSR floating charge over Naivasha dry-grain stock.',
    }),
  ]);

  // Dialogs
  const [contactOpen, setContactOpen] = useState(false);
  const [distressOpen, setDistressOpen] = useState(false);
  const [assetOpen, setAssetOpen] = useState(false);
  const [findingOpen, setFindingOpen] = useState(false);

  // Forms
  const [cName, setCName] = useState('');
  const [cCat, setCCat] = useState(CONTACT_CATEGORIES[0]);
  const [cPhone, setCPhone] = useState('');
  const [cEmail, setCEmail] = useState('');
  const [cRestr, setCRestr] = useState('Business hours only');

  const [dCat, setDCat] = useState(DISTRESS_CATEGORIES[0]);
  const [dSev, setDSev] = useState<DistressRecord['severity']>('Medium');
  const [dSrc, setDSrc] = useState('');
  const [dDetail, setDDetail] = useState('');

  const [aType, setAType] = useState(ASSET_TYPES[0]);
  const [aDesc, setADesc] = useState('');
  const [aLoc, setALoc] = useState('');
  const [aVal, setAVal] = useState('100000');
  const [aEnc, setAEnc] = useState('Unverified — check registry');

  const [fCat, setFCat] = useState('Asset Tracing');
  const [fSrc, setFSrc] = useState('');
  const [fRef, setFRef] = useState('');
  const [fRisk, setFRisk] = useState('');
  const [fSummary, setFSummary] = useState('');
  const [fConf, setFConf] = useState<FindingRecord['confidence']>('Medium');

  const dossier = DEBTOR_DOSSIERS.find(d => d.debtorId === selectedDebtorId) ?? DEBTOR_DOSSIERS[0];
  const dContacts = contacts.filter(c => c.debtorId === dossier.debtorId);
  const dDistress = distress.filter(d => d.debtorId === dossier.debtorId);
  const dAssets = assets.filter(a => a.debtorId === dossier.debtorId);
  const dRelated = INITIAL_RELATED.filter(r => r.debtorId === dossier.debtorId);
  const dFindings = findings.filter(f => f.debtorId === dossier.debtorId);

  const pushAudit = (action: string, detail: string) => {
    setAuditLog(prev => [
      makeAuditEvent({ role: activeRole, module: 'Debtor Investigation', action, reference: dossier.debtorId, detail }),
      ...prev,
    ]);
  };

  const completedSearches = Object.values(searchChecklist).filter(Boolean).length;
  const reportPct = Math.round((reportChecks.filter(Boolean).length / REPORT_SECTIONS.length) * 100);

  return (
    <div className={OVERVIEW_UI.shell}>
      <ModuleHero
        title="Debtor Investigation & Intelligence"
        description="Corporate identity verification, UBO mapping, contact intelligence, financial and credit signals, distress indicators, asset tracing, related entities, and 19-section investigation reporting."
        actions={
          <>
            <Select value={selectedDebtorId} onValueChange={setSelectedDebtorId}>
              <SelectTrigger className="h-8 w-72 bg-background/80 text-xs font-medium"><SelectValue /></SelectTrigger>
              <SelectContent>
                {DEBTOR_DOSSIERS.map(d => (
                  <SelectItem key={d.debtorId} value={d.debtorId} className="text-xs">
                    {d.legalName} ({d.caseId})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Button size="sm" disabled={readOnly} className="h-8 gap-1.5 text-xs shadow-sm" onClick={() => setFindingOpen(true)}>
              <Plus className="size-3.5" /> Log Finding
            </Button>
          </>
        }
        notice={
          <div className="flex items-start gap-2.5 text-xs text-warning">
            <ShieldAlert className="mt-0.5 size-4 shrink-0" />
            <p className="leading-relaxed">
              Distinguish verified facts, third-party sources, and partner estimates. Distress indicators are not confirmed insolvency, and identified assets do not confer enforceable recovery rights without legal verification.
            </p>
          </div>
        }
      />

      <ModuleScopeStrip>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5 xl:grid-cols-9">
          {[
            { label: 'Debtors Tracked', value: DEBTOR_DOSSIERS.length },
            { label: 'Entity Status', value: dossier.verificationStatus.split(' ')[0] },
            { label: 'Searches Done', value: `${completedSearches}/${SEARCH_TYPES.length}` },
            { label: 'Contacts', value: dContacts.length },
            { label: 'Distress Flags', value: dDistress.length },
            { label: 'Assets Identified', value: dAssets.length },
            { label: 'Related Entities', value: dRelated.length },
            { label: 'Findings Logged', value: dFindings.length },
            { label: 'Report Draft', value: `${reportPct}%` },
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
          tabs={INV_TABS}
          activeId={activeTab}
          onChange={setActiveTab}
          layoutId="dii-tab-pill"
        />
        <div className={OVERVIEW_UI.tabBody}>

      {/* ============ IDENTITY & CONTACTS TAB ============ */}
      {activeTab === 'identity' && (
        <div className="flex flex-col gap-5">
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <Card className="gap-3 rounded-2xl border border-border/70 p-5">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold">Corporate Registration & Identity</h3>
                <Badge className={cn('border-0 text-[10.5px]', VERIF_TONE[dossier.verificationStatus])}>
                  {dossier.verificationStatus}
                </Badge>
              </div>
              <div className="space-y-1.5 text-xs">
                {[
                  ['Legal Name', dossier.legalName],
                  ['Trading Name', dossier.tradingName],
                  ['Registration No.', dossier.regNo],
                  ['Tax ID (Lawful Access)', dossier.taxId],
                  ['Incorporation Date', dossier.incorporationDate],
                  ['Jurisdiction', dossier.jurisdiction],
                  ['Registered Office', dossier.registeredAddress],
                  ['Operating Address', dossier.businessAddress],
                  ['Source / Retrieval Date', `${dossier.registrySource} (${dossier.retrievalDate})`],
                ].map(([k, v]) => (
                  <div key={k} className="flex items-start justify-between gap-3 border-b border-border/40 pb-1 last:border-0">
                    <span className="text-muted-foreground">{k}</span>
                    <span className="text-right font-medium">{v}</span>
                  </div>
                ))}
              </div>
            </Card>

            <Card className="gap-3 rounded-2xl border border-border/70 p-5">
              <h3 className="text-sm font-semibold">Ownership, UBOs & Directors</h3>
              <div className="space-y-2">
                {dossier.ubos.map(u => (
                  <div key={u.name} className="flex items-center justify-between rounded-xl border border-border/60 p-3 text-xs">
                    <div>
                      <p className="font-semibold">{u.name}</p>
                      <p className="text-[10.5px] text-muted-foreground">{u.role} · Shareholding {u.share}</p>
                    </div>
                    <Badge variant="outline" className={u.verified ? 'border-success/30 text-success' : 'border-warning/30 text-warning'}>
                      {u.verified ? 'Verified' : 'Pending'}
                    </Badge>
                  </div>
                ))}
              </div>
            </Card>
          </div>

          <Card className="gap-0 overflow-hidden rounded-2xl border border-border/70 py-0">
            <div className="flex items-center justify-between border-b border-border/60 px-5 py-3.5">
              <div>
                <h3 className="text-sm font-semibold">Contact Intelligence ({dContacts.length})</h3>
                <p className="text-xs text-muted-foreground">Authorised channels, preferred languages, and contact restrictions</p>
              </div>
              <Button size="xs" disabled={readOnly} onClick={() => setContactOpen(true)} className="gap-1">
                <Plus className="size-3" /> Add Contact
              </Button>
            </div>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Contact / Category</TableHead>
                    <TableHead>Phone / Email</TableHead>
                    <TableHead>Language / Restriction</TableHead>
                    <TableHead>Last Verified</TableHead>
                    <TableHead>Outcome</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {dContacts.map(c => (
                    <TableRow key={c.id}>
                      <TableCell>
                        <p className="text-xs font-semibold">{c.name}</p>
                        <p className="text-[10.5px] text-muted-foreground">{c.category} · {c.department}</p>
                      </TableCell>
                      <TableCell className="text-xs">
                        <p>{c.phone}</p>
                        <p className="text-[10.5px] text-muted-foreground">{c.email}</p>
                      </TableCell>
                      <TableCell className="text-xs">
                        <p>{c.language}</p>
                        <p className="text-[10.5px] text-muted-foreground">{c.restriction}</p>
                      </TableCell>
                      <TableCell className="text-xs tabular-nums">{c.lastVerified}</TableCell>
                      <TableCell><Badge className={cn('border-0 text-[10.5px]', VERIF_TONE[c.status])}>{c.status}</Badge></TableCell>
                    </TableRow>
                  ))}
                  {dContacts.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={5} className="py-6 text-center text-xs text-muted-foreground">
                        No verified contacts logged for {dossier.legalName}.
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
          </Card>
        </div>
      )}

      {/* ============ FINANCIAL & DISTRESS TAB ============ */}
      {activeTab === 'financial' && (
        <div className="flex flex-col gap-5">
          <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
            <Card className="gap-3 rounded-2xl border border-border/70 p-5">
              <div className="flex items-center gap-2">
                <Landmark className="size-4 text-primary" />
                <h3 className="text-sm font-semibold">Financial & Credit Intelligence</h3>
              </div>
              <div className="space-y-2">
                {dossier.financials.map(f => (
                  <div key={f.metric} className="flex items-center justify-between gap-3 rounded-xl border border-border/60 p-3 text-xs">
                    <div>
                      <p className="font-medium">{f.metric}</p>
                      <p className="text-[10.5px] text-muted-foreground">{f.period} · {f.source}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-bold tabular-nums">{f.value}</p>
                      <div className="mt-0.5 flex justify-end gap-1">
                        <Badge variant="outline" className="text-[9.5px]">{f.type}</Badge>
                        <Badge variant="secondary" className="text-[9.5px]">{f.confidence} conf.</Badge>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </Card>

            <div className="flex flex-col gap-5">
              <Card className="gap-3 rounded-2xl border border-border/70 p-5">
                <h3 className="text-sm font-semibold">Payment Behaviour History</h3>
                <div className="space-y-2">
                  {dossier.paymentBehaviour.map(b => (
                    <div key={b.metric} className="rounded-xl border border-border/60 p-3 text-xs">
                      <div className="flex justify-between">
                        <span className="font-medium">{b.metric}</span>
                        <span className="font-bold tabular-nums">{b.value}</span>
                      </div>
                      <p className="mt-0.5 text-[11px] text-muted-foreground">{b.note}</p>
                    </div>
                  ))}
                </div>
              </Card>

              <Card className="gap-3 rounded-2xl border border-border/70 p-5">
                <h3 className="text-sm font-semibold">Litigation & Insolvency Checks</h3>
                <div className="space-y-2">
                  {dossier.litigationChecks.map(l => (
                    <div key={l.check} className="rounded-xl border border-border/60 p-3 text-xs">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold">{l.check}</span>
                        <span className="text-[10.5px] text-muted-foreground">{l.date}</span>
                      </div>
                      <p className="mt-0.5 text-muted-foreground">{l.result}</p>
                      <p className="mt-0.5 text-[10.5px] text-muted-foreground">{l.jurisdiction} · {l.source}</p>
                    </div>
                  ))}
                </div>
              </Card>
            </div>
          </div>

          <Card className="gap-0 overflow-hidden rounded-2xl border border-border/70 py-0">
            <div className="flex items-center justify-between border-b border-border/60 px-5 py-3.5">
              <div>
                <h3 className="text-sm font-semibold">Distress Indicators ({dDistress.length})</h3>
                <p className="text-xs text-muted-foreground">Early warning signals — distinct from confirmed insolvency</p>
              </div>
              <Button size="xs" disabled={readOnly} onClick={() => setDistressOpen(true)} className="gap-1">
                <Plus className="size-3" /> Add Indicator
              </Button>
            </div>
            <div className="divide-y divide-border/60">
              {dDistress.map(d => (
                <div key={d.id} className="flex flex-wrap items-start justify-between gap-2 px-5 py-3 text-xs">
                  <div>
                    <p className="flex items-center gap-1.5 font-semibold">
                      <AlertTriangle className="size-3.5 text-warning" /> {d.category}
                    </p>
                    <p className="mt-0.5 text-muted-foreground">{d.detail}</p>
                    <p className="mt-0.5 text-[10.5px] text-muted-foreground">{d.source} · {d.observedDate}</p>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Badge variant="outline" className="text-[10px]">{d.severity} severity</Badge>
                    <Badge variant="secondary" className="text-[10px]">
                      {d.confirmedInsolvency ? 'Confirmed Insolvency' : 'Signal Only'}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>
      )}

      {/* ============ ASSETS & NETWORK TAB ============ */}
      {activeTab === 'assets' && (
        <div className="flex flex-col gap-5">
          <Card className="gap-0 overflow-hidden rounded-2xl border border-border/70 py-0">
            <div className="flex items-center justify-between border-b border-border/60 px-5 py-3.5">
              <div>
                <h3 className="text-sm font-semibold">Asset & Collateral Investigation</h3>
                <p className="text-xs text-muted-foreground">Encumbrances, valuation sources, and verification outcomes</p>
              </div>
              <Button size="xs" disabled={readOnly} onClick={() => setAssetOpen(true)} className="gap-1">
                <Plus className="size-3" /> Add Asset
              </Button>
            </div>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Asset / Type</TableHead>
                    <TableHead>Location / Ownership</TableHead>
                    <TableHead className="text-right">Est. Value</TableHead>
                    <TableHead>Encumbrance / Source</TableHead>
                    <TableHead>Evidence</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {dAssets.map(a => (
                    <TableRow key={a.id}>
                      <TableCell>
                        <p className="text-xs font-semibold">{a.type}</p>
                        <p className="text-[10.5px] text-muted-foreground">{a.description}</p>
                      </TableCell>
                      <TableCell className="text-xs">
                        <p>{a.location}</p>
                        <p className="text-[10.5px] text-muted-foreground">{a.ownership}</p>
                      </TableCell>
                      <TableCell className="text-right text-xs font-bold tabular-nums">{formatUsd(a.estimatedValueUsd)}</TableCell>
                      <TableCell className="text-xs">
                        <p>{a.encumbrance}</p>
                        <p className="text-[10.5px] text-muted-foreground">{a.valuationSource}</p>
                      </TableCell>
                      <TableCell className="font-mono text-xs text-primary">{a.evidenceRef}</TableCell>
                      <TableCell><Badge className={cn('border-0 text-[10.5px]', VERIF_TONE[a.status])}>{a.status}</Badge></TableCell>
                    </TableRow>
                  ))}
                  {dAssets.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={6} className="py-6 text-center text-xs text-muted-foreground">
                        No assets logged yet for {dossier.legalName}.
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
          </Card>

          <Card className="gap-0 overflow-hidden rounded-2xl border border-border/70 py-0">
            <div className="border-b border-border/60 px-5 py-3.5">
              <h3 className="text-sm font-semibold">Related Entity Network</h3>
              <p className="text-xs text-muted-foreground">Parent, subsidiary, affiliate, shareholder, director & guarantor links</p>
            </div>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Entity</TableHead>
                    <TableHead>Relationship</TableHead>
                    <TableHead>Effective Date</TableHead>
                    <TableHead>Source / Evidence</TableHead>
                    <TableHead>Verification</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {dRelated.map(r => (
                    <TableRow key={r.id}>
                      <TableCell className="text-xs font-semibold">{r.entityName}</TableCell>
                      <TableCell><Badge variant="outline" className="text-[10.5px]">{r.relationship}</Badge></TableCell>
                      <TableCell className="text-xs tabular-nums">{r.effectiveDate}</TableCell>
                      <TableCell className="text-xs text-muted-foreground">{r.source} · {r.evidenceRef}</TableCell>
                      <TableCell><Badge className={cn('border-0 text-[10.5px]', VERIF_TONE[r.status])}>{r.status}</Badge></TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </Card>
        </div>
      )}

      {/* ============ TASKS & FINDINGS TAB ============ */}
      {activeTab === 'findings' && (
        <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">
          <Card className="gap-3 rounded-2xl border border-border/70 p-5">
            <div className="flex items-center gap-2">
              <Search className="size-4 text-primary" />
              <h3 className="text-sm font-semibold">13-Point Investigation Checklist</h3>
            </div>
            <Progress value={Math.round((completedSearches / SEARCH_TYPES.length) * 100)} className="h-1.5" />
            <div className="max-h-96 space-y-2 overflow-y-auto pr-1">
              {SEARCH_TYPES.map(st => (
                <label key={st} className="flex cursor-pointer items-center gap-2 rounded-xl border border-border/60 p-2 text-xs">
                  <Checkbox
                    checked={Boolean(searchChecklist[st])}
                    disabled={readOnly}
                    onCheckedChange={v =>
                      setSearchChecklist(prev => ({ ...prev, [st]: Boolean(v) }))
                    }
                  />
                  <span>{st}</span>
                </label>
              ))}
            </div>
          </Card>

          <Card className="gap-0 overflow-hidden rounded-2xl border border-border/70 py-0 xl:col-span-2">
            <div className="flex items-center justify-between border-b border-border/60 px-5 py-3.5">
              <div>
                <h3 className="text-sm font-semibold">Investigation Findings Log ({dFindings.length})</h3>
                <p className="text-xs text-muted-foreground">Attributable source citations, confidence levels, and risk implications</p>
              </div>
              <Button size="xs" disabled={readOnly} onClick={() => setFindingOpen(true)} className="gap-1">
                <Plus className="size-3" /> Add Finding
              </Button>
            </div>
            <div className="divide-y divide-border/60">
              {dFindings.map(f => (
                <div key={f.id} className="space-y-1.5 px-5 py-3.5 text-xs">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-semibold">{f.id} · {f.category}</span>
                    <div className="flex gap-1.5">
                      <Badge variant="outline" className="text-[10px]">{f.confidence} confidence</Badge>
                      <Badge className={cn('border-0 text-[10px]', VERIF_TONE[f.status])}>{f.status}</Badge>
                    </div>
                  </div>
                  <p className="text-muted-foreground">{f.summary}</p>
                  <p className="text-[11px]"><span className="font-medium">Risk implication:</span> {f.riskImplication}</p>
                  <p className="text-[11px]"><span className="font-medium">Follow-up:</span> {f.followUp}</p>
                  <p className="text-[10.5px] text-muted-foreground">Source: {f.source} ({f.sourceRef}) · Evidence: {f.evidenceRef} · {f.dateObserved}</p>
                </div>
              ))}
              {dFindings.length === 0 && (
                <p className="px-5 py-8 text-center text-xs text-muted-foreground">No findings logged for {dossier.legalName} yet.</p>
              )}
            </div>
          </Card>
        </div>
      )}

      {/* ============ REPORT & HISTORY TAB ============ */}
      {activeTab === 'report' && (
        <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">
          <Card className="gap-4 rounded-2xl border border-border/70 p-5 xl:col-span-2">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-semibold">19-Section Investigation Report Builder</h3>
                <p className="text-xs text-muted-foreground">{dossier.legalName} ({dossier.caseId})</p>
              </div>
              <Badge variant="outline" className="tabular-nums">{reportPct}% ready</Badge>
            </div>
            <Progress value={reportPct} className="h-1.5" />
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {REPORT_SECTIONS.map((sec, i) => (
                <label key={sec} className="flex cursor-pointer items-center gap-2 rounded-xl border border-border/60 p-2 text-xs">
                  <Checkbox
                    checked={reportChecks[i]}
                    disabled={readOnly}
                    onCheckedChange={v => setReportChecks(prev => prev.map((x, idx) => (idx === i ? Boolean(v) : x)))}
                  />
                  <span>{sec}</span>
                </label>
              ))}
            </div>
            <label className="flex items-start gap-2 rounded-xl border border-primary/20 bg-primary/[0.04] p-3 text-xs">
              <Checkbox checked={reportDeclared} disabled={readOnly} onCheckedChange={v => setReportDeclared(Boolean(v))} />
              <span>Investigator Declaration: Sources, limitations, and estimates are accurately distinguished from verified facts.</span>
            </label>
            <div className="flex justify-end">
              <Button
                size="sm"
                disabled={readOnly}
                onClick={() => {
                  if (!reportDeclared) {
                    toast.error('Confirm the investigator declaration before submitting.');
                    return;
                  }
                  pushAudit('Report Submitted', `Submitted investigation report (${reportPct}% sections checked).`);
                  toast.success(`Investigation report submitted for ${dossier.caseId}.`);
                }}
              >
                Submit Investigation Report
              </Button>
            </div>
          </Card>

          <Card className="gap-3 rounded-2xl border border-border/70 p-5">
            <h3 className="text-sm font-semibold">Investigation History</h3>
            <div className="space-y-2">
              {auditLog.map(a => (
                <div key={a.id} className="rounded-xl border border-border/60 p-2.5 text-xs">
                  <p className="font-semibold">{a.action} · {a.reference}</p>
                  <p className="mt-0.5 text-[11px] text-muted-foreground">{a.actor}: {a.detail}</p>
                  <p className="mt-0.5 font-mono text-[10px] text-muted-foreground">{a.timestamp}</p>
                </div>
              ))}
            </div>
          </Card>
        </div>
      )}

      {/* ============ DIALOGS ============ */}
      <Dialog open={contactOpen} onOpenChange={setContactOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader><DialogTitle>Add Contact Intelligence</DialogTitle></DialogHeader>
          <form
            className="space-y-3"
            onSubmit={e => {
              e.preventDefault();
              if (!cName.trim()) return;
              setContacts(prev => [
                { id: `CNT-${Date.now()}`, debtorId: dossier.debtorId, category: cCat, name: cName.trim(), department: 'Verified Unit', phone: cPhone || 'Pending', email: cEmail || 'Pending', language: 'English', restriction: cRestr, lastVerified: new Date().toISOString().slice(0, 10), status: 'Pending Verification' },
                ...prev,
              ]);
              pushAudit('Contact Added', `Added ${cName.trim()} (${cCat}).`);
              setCName(''); setCPhone(''); setCEmail(''); setContactOpen(false);
              toast.success('Contact added to intelligence register.');
            }}
          >
            <Select value={cCat} onValueChange={setCCat}>
              <SelectTrigger className="h-9 text-xs"><SelectValue /></SelectTrigger>
              <SelectContent>{CONTACT_CATEGORIES.map(c => <SelectItem key={c} value={c} className="text-xs">{c}</SelectItem>)}</SelectContent>
            </Select>
            <Input value={cName} onChange={e => setCName(e.target.value)} placeholder="Contact full name / office" className="h-9 text-xs" />
            <div className="grid grid-cols-2 gap-2">
              <Input value={cPhone} onChange={e => setCPhone(e.target.value)} placeholder="Phone" className="h-9 text-xs" />
              <Input value={cEmail} onChange={e => setCEmail(e.target.value)} placeholder="Email" className="h-9 text-xs" />
            </div>
            <Input value={cRestr} onChange={e => setCRestr(e.target.value)} placeholder="Contact restriction / hours" className="h-9 text-xs" />
            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" size="sm" onClick={() => setContactOpen(false)}>Cancel</Button>
              <Button type="submit" size="sm">Save Contact</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={distressOpen} onOpenChange={setDistressOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader><DialogTitle>Log Distress Indicator</DialogTitle></DialogHeader>
          <form
            className="space-y-3"
            onSubmit={e => {
              e.preventDefault();
              if (!dDetail.trim()) return;
              setDistress(prev => [
                { id: `DST-${Date.now()}`, debtorId: dossier.debtorId, category: dCat, severity: dSev, source: dSrc || 'Partner Observation', observedDate: new Date().toISOString().slice(0, 10), confirmedInsolvency: dCat === 'Public Insolvency Filing', detail: dDetail.trim() },
                ...prev,
              ]);
              pushAudit('Distress Indicator Logged', `${dCat} (${dSev}).`);
              setDDetail(''); setDSrc(''); setDistressOpen(false);
              toast.success('Distress signal recorded.');
            }}
          >
            <Select value={dCat} onValueChange={setDCat}>
              <SelectTrigger className="h-9 text-xs"><SelectValue /></SelectTrigger>
              <SelectContent>{DISTRESS_CATEGORIES.map(c => <SelectItem key={c} value={c} className="text-xs">{c}</SelectItem>)}</SelectContent>
            </Select>
            <div className="grid grid-cols-2 gap-2">
              <Select value={dSev} onValueChange={v => setDSev(v as DistressRecord['severity'])}>
                <SelectTrigger className="h-9 text-xs"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="High" className="text-xs">High</SelectItem>
                  <SelectItem value="Medium" className="text-xs">Medium</SelectItem>
                  <SelectItem value="Low" className="text-xs">Low</SelectItem>
                </SelectContent>
              </Select>
              <Input value={dSrc} onChange={e => setDSrc(e.target.value)} placeholder="Source" className="h-9 text-xs" />
            </div>
            <Textarea value={dDetail} onChange={e => setDDetail(e.target.value)} placeholder="Observed signal detail…" rows={3} className="text-xs" />
            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" size="sm" onClick={() => setDistressOpen(false)}>Cancel</Button>
              <Button type="submit" size="sm">Record Signal</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={assetOpen} onOpenChange={setAssetOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader><DialogTitle>Record Identified Asset</DialogTitle></DialogHeader>
          <form
            className="space-y-3"
            onSubmit={e => {
              e.preventDefault();
              if (!aDesc.trim()) return;
              setAssets(prev => [
                { id: `AST-${Date.now()}`, debtorId: dossier.debtorId, type: aType, description: aDesc.trim(), location: aLoc || dossier.jurisdiction, ownership: 'Unverified — Subject to Search', estimatedValueUsd: Number(aVal) || 0, valuationSource: 'Preliminary Estimate', encumbrance: aEnc, evidenceRef: 'Pending', status: 'Pending Verification' },
                ...prev,
              ]);
              pushAudit('Asset Logged', `${aType}: ${aDesc.trim()} (${formatUsd(Number(aVal) || 0)}).`);
              setADesc(''); setALoc(''); setAssetOpen(false);
              toast.success('Asset logged for verification.');
            }}
          >
            <Select value={aType} onValueChange={setAType}>
              <SelectTrigger className="h-9 text-xs"><SelectValue /></SelectTrigger>
              <SelectContent>{ASSET_TYPES.map(t => <SelectItem key={t} value={t} className="text-xs">{t}</SelectItem>)}</SelectContent>
            </Select>
            <Input value={aDesc} onChange={e => setADesc(e.target.value)} placeholder="Asset description" className="h-9 text-xs" />
            <div className="grid grid-cols-2 gap-2">
              <Input value={aLoc} onChange={e => setALoc(e.target.value)} placeholder="Location" className="h-9 text-xs" />
              <Input value={aVal} onChange={e => setAVal(e.target.value)} placeholder="Est. Value USD" className="h-9 text-xs tabular-nums" />
            </div>
            <Input value={aEnc} onChange={e => setAEnc(e.target.value)} placeholder="Encumbrance status" className="h-9 text-xs" />
            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" size="sm" onClick={() => setAssetOpen(false)}>Cancel</Button>
              <Button type="submit" size="sm">Add Asset</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={findingOpen} onOpenChange={setFindingOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader><DialogTitle>Log Investigation Finding</DialogTitle></DialogHeader>
          <form
            className="space-y-3"
            onSubmit={e => {
              e.preventDefault();
              if (!fSummary.trim()) return;
              const rec: FindingRecord = {
                id: `FND-${Math.floor(10 + Math.random() * 89)}`,
                debtorId: dossier.debtorId,
                category: fCat,
                source: fSrc || 'Registry / Field Check',
                sourceRef: fRef || 'SRC-REF',
                dateObserved: new Date().toISOString().slice(0, 10),
                confidence: fConf,
                status: 'Pending Verification',
                evidenceRef: 'Pending Upload',
                riskImplication: fRisk || 'Under evaluation',
                followUp: 'Include in report draft',
                summary: fSummary.trim(),
              };
              setFindings(prev => [rec, ...prev]);
              pushAudit('Finding Logged', `${rec.id}: ${rec.category}.`);
              setFSummary(''); setFRisk(''); setFSrc(''); setFRef(''); setFindingOpen(false);
              toast.success(`Finding ${rec.id} recorded.`);
            }}
          >
            <div className="grid grid-cols-2 gap-2">
              <Input value={fCat} onChange={e => setFCat(e.target.value)} placeholder="Category" className="h-9 text-xs" />
              <Select value={fConf} onValueChange={v => setFConf(v as FindingRecord['confidence'])}>
                <SelectTrigger className="h-9 text-xs"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="High" className="text-xs">High Confidence</SelectItem>
                  <SelectItem value="Medium" className="text-xs">Medium Confidence</SelectItem>
                  <SelectItem value="Low" className="text-xs">Low Confidence</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <Input value={fSrc} onChange={e => setFSrc(e.target.value)} placeholder="Source name" className="h-9 text-xs" />
              <Input value={fRef} onChange={e => setFRef(e.target.value)} placeholder="Source reference" className="h-9 font-mono text-xs" />
            </div>
            <Textarea value={fSummary} onChange={e => setFSummary(e.target.value)} placeholder="Investigation finding summary…" rows={3} className="text-xs" />
            <Input value={fRisk} onChange={e => setFRisk(e.target.value)} placeholder="Risk implication for recovery" className="h-9 text-xs" />
            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" size="sm" onClick={() => setFindingOpen(false)}>Cancel</Button>
              <Button type="submit" size="sm">Log Finding</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
        </div>
      </div>
    </div>
  );
}
