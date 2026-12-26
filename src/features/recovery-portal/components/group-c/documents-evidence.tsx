import { useMemo, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { toast } from 'sonner';
import {
  AlertTriangle,
  CheckCircle2,
  ClipboardCheck,
  FileArchive,
  FileCheck2,
  FolderOpen,
  History,
  Lock,
  Plus,
  Search,
  ShieldCheck,
  Upload,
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
  CORE_CASES,
  isReadOnlyRole,
  makeAuditEvent,
  MANDATE_REFS,
  type AuditEventRecord,
} from './group-c-data';

type DocTabId = 'repository' | 'verification' | 'requests' | 'packages' | 'audit';

type VerificationStatus =
  | 'Uploaded'
  | 'Pending Validation'
  | 'Validation Failed'
  | 'Pending Review'
  | 'Under Review'
  | 'Verified'
  | 'Verified with Conditions'
  | 'Rejected'
  | 'Superseded'
  | 'Expired';

type RequestStatus =
  | 'Draft'
  | 'Sent'
  | 'Acknowledged'
  | 'In Progress'
  | 'Partially Submitted'
  | 'Submitted'
  | 'Under Review'
  | 'Accepted'
  | 'Rejected'
  | 'Closed';

const DOC_TABS: { id: DocTabId; label: string; icon: typeof FolderOpen }[] = [
  { id: 'repository', label: 'Repository', icon: FolderOpen },
  { id: 'verification', label: 'Completeness & Review', icon: FileCheck2 },
  { id: 'requests', label: 'Evidence Requests', icon: ClipboardCheck },
  { id: 'packages', label: 'Package Builder', icon: FileArchive },
  { id: 'audit', label: 'Expiring & Audit', icon: History },
];

const TAXONOMY_CATEGORIES = [
  'Contract & Agreement',
  'Purchase Order',
  'Invoice & Receivable',
  'Shipment Document',
  'Delivery & GRN',
  'Debtor Confirmation',
  'Payment Evidence',
  'Investigation & Tracing',
  'Field Recovery Evidence',
  'Legal & Enforcement',
  'Negotiation & Settlement',
  'Dispute Documentation',
  'Collateral & Security',
  'Liquidation Referral',
  'Mandate & Authority',
];

const PACKAGE_TYPES = [
  'Mandate Acceptance Pack',
  'Initial Case Intake Pack',
  'Investigation Submission Pack',
  'Pre-Legal / Demand Pack',
  'Legal Enforcement Instruction Pack',
  'Field Inspection Evidence Pack',
  'Liquidation Referral Pack',
  'Proceeds & Closure Pack',
];

interface DocVersion {
  version: string;
  date: string;
  uploader: string;
  fileName: string;
  size: string;
  hash: string;
  note: string;
}

interface EvidenceDocument {
  id: string;
  ref: string;
  name: string;
  category: string;
  group: 'Commercial' | 'Legal' | 'Recovery';
  caseId: string;
  drrId: string;
  mandateId: string;
  source: 'BoldFi' | 'Recovery Partner' | 'Originator' | 'Debtor' | 'Third Party';
  issuer: string;
  issueDate: string;
  expiryDate?: string;
  language: string;
  format: string;
  size: string;
  confidentiality: 'Standard' | 'Confidential' | 'Restricted';
  accessCategory: 'All Case Staff' | 'Management & Legal' | 'Compliance & BoldFi';
  verificationRequired: boolean;
  status: VerificationStatus;
  hash: string;
  reviewerNote?: string;
  versions: DocVersion[];
}

interface EvidenceRequest {
  id: string;
  caseId: string;
  title: string;
  category: string;
  requestedFrom: string;
  priority: 'Critical' | 'High' | 'Medium' | 'Low';
  mandatory: boolean;
  deadline: string;
  evidenceRef?: string;
  status: RequestStatus;
}

interface EvidencePackage {
  id: string;
  caseId: string;
  type: string;
  title: string;
  docIds: string[];
  createdBy: string;
  submittedAt: string;
  status: 'Draft' | 'Submitted to BoldFi' | 'Accepted';
}

const INITIAL_DOCS: EvidenceDocument[] = [
  {
    id: 'DOC-0011',
    ref: 'CNT-2026-0091',
    name: 'Executed Commercial Supply Contract',
    category: 'Contract & Agreement',
    group: 'Commercial',
    caseId: 'RC-2026-0124',
    drrId: 'DRR-88210',
    mandateId: 'MND-KE-041',
    source: 'Originator',
    issuer: 'Acme Exports Ltd',
    issueDate: '2026-06-04',
    language: 'English',
    format: 'PDF',
    size: '2.4 MB',
    confidentiality: 'Confidential',
    accessCategory: 'All Case Staff',
    verificationRequired: true,
    status: 'Verified',
    hash: 'sha256:9f2c…4a1b',
    reviewerNote: 'Signatures matched corporate resolution.',
    versions: [{ version: 'v1.0', date: '2026-07-18', uploader: 'BoldFi Intake', fileName: 'supply-contract-signed.pdf', size: '2.4 MB', hash: '9f2c…4a1b', note: 'Original executed copy' }],
  },
  {
    id: 'DOC-0014',
    ref: 'GRN-RV-884',
    name: 'Signed Goods Receipt Note (GRN-RV-884)',
    category: 'Delivery & GRN',
    group: 'Commercial',
    caseId: 'RC-2026-0124',
    drrId: 'DRR-88210',
    mandateId: 'MND-KE-041',
    source: 'Originator',
    issuer: 'Rift Valley Agro Ltd',
    issueDate: '2026-07-15',
    language: 'English',
    format: 'PDF',
    size: '1.1 MB',
    confidentiality: 'Standard',
    accessCategory: 'All Case Staff',
    verificationRequired: true,
    status: 'Verified',
    hash: 'sha256:31de…880a',
    versions: [{ version: 'v1.0', date: '2026-07-19', uploader: 'BoldFi Intake', fileName: 'grn-rv-884.pdf', size: '1.1 MB', hash: '31de…880a', note: 'Stamped intake receipt' }],
  },
  {
    id: 'DOC-0084',
    ref: 'SBK-KE-992014',
    name: 'SWIFT Credit Advice ($25,000)',
    category: 'Payment Evidence',
    group: 'Recovery',
    caseId: 'RC-2026-0124',
    drrId: 'DRR-88210',
    mandateId: 'MND-KE-041',
    source: 'BoldFi',
    issuer: 'Stanbic Bank Kenya',
    issueDate: '2026-09-18',
    language: 'English',
    format: 'PDF',
    size: '420 KB',
    confidentiality: 'Confidential',
    accessCategory: 'All Case Staff',
    verificationRequired: true,
    status: 'Verified',
    hash: 'sha256:77ab…0e14',
    versions: [{ version: 'v1.0', date: '2026-09-19', uploader: 'Settlement Sync', fileName: 'swift-992014.pdf', size: '420 KB', hash: '77ab…0e14', note: 'Bank-issued MT103' }],
  },
  {
    id: 'DOC-0118',
    ref: 'ZEN-NG-PENDING',
    name: 'Instalment #2 Transfer Slip ($45,000)',
    category: 'Payment Evidence',
    group: 'Recovery',
    caseId: 'RC-2026-0129',
    drrId: 'DRR-88342',
    mandateId: 'MND-NG-019',
    source: 'Debtor',
    issuer: 'Savannah Freight Services',
    issueDate: '2026-12-24',
    language: 'English',
    format: 'PNG',
    size: '680 KB',
    confidentiality: 'Confidential',
    accessCategory: 'All Case Staff',
    verificationRequired: true,
    status: 'Pending Review',
    hash: 'sha256:a201…c49e',
    versions: [{ version: 'v1.0', date: '2026-12-24', uploader: 'T. Balogun', fileName: 'zenith-slip-tr2.png', size: '680 KB', hash: 'a201…c49e', note: 'Unverified debtor email attachment' }],
  },
  {
    id: 'DOC-0130',
    ref: 'DSP-GH-088-NTC',
    name: 'Debtor Demurrage Counter-Claim Notice',
    category: 'Dispute Documentation',
    group: 'Legal',
    caseId: 'RC-2026-0134',
    drrId: 'DRR-88409',
    mandateId: 'MND-GH-012',
    source: 'Debtor',
    issuer: 'Accra Port Logistics Ltd',
    issueDate: '2026-08-14',
    language: 'English',
    format: 'PDF',
    size: '1.8 MB',
    confidentiality: 'Restricted',
    accessCategory: 'Management & Legal',
    verificationRequired: true,
    status: 'Under Review',
    hash: 'sha256:e49b…10fa',
    versions: [{ version: 'v1.0', date: '2026-08-15', uploader: 'K. Mensah', fileName: 'demurrage-claim.pdf', size: '1.8 MB', hash: 'e49b…10fa', note: 'Claims $48K offset' }],
  },
  {
    id: 'DOC-0162',
    ref: 'FLD-KE-2026-12',
    name: 'Shimanzi Silo Field Inspection Photo Pack',
    category: 'Field Recovery Evidence',
    group: 'Recovery',
    caseId: 'RC-2026-0148',
    drrId: 'DRR-88601',
    mandateId: 'MND-KE-041',
    source: 'Recovery Partner',
    issuer: 'Field Recovery Team',
    issueDate: '2026-12-10',
    expiryDate: '2027-01-10',
    language: 'English',
    format: 'ZIP',
    size: '14.2 MB',
    confidentiality: 'Confidential',
    accessCategory: 'Management & Legal',
    verificationRequired: true,
    status: 'Verified with Conditions',
    hash: 'sha256:58dc…991e',
    reviewerNote: 'Geotag present; stock volume requires independent weighbridge tally.',
    versions: [{ version: 'v1.0', date: '2026-12-10', uploader: 'D. Ochieng', fileName: 'shimanzi-photos.zip', size: '14.2 MB', hash: '58dc…991e', note: '18 timestamped site images' }],
  },
  {
    id: 'DOC-0170',
    ref: 'LGL-KE-MPSR',
    name: 'MPSR Floating Charge Search Extract',
    category: 'Collateral & Security',
    group: 'Legal',
    caseId: 'RC-2026-0124',
    drrId: 'DRR-88210',
    mandateId: 'MND-KE-041',
    source: 'Third Party',
    issuer: 'Kenya MPSR Registry',
    issueDate: '2026-10-02',
    expiryDate: '2027-01-02',
    language: 'English',
    format: 'PDF',
    size: '540 KB',
    confidentiality: 'Restricted',
    accessCategory: 'Management & Legal',
    verificationRequired: true,
    status: 'Verified',
    hash: 'sha256:1b40…f3d7',
    versions: [{ version: 'v1.0', date: '2026-10-02', uploader: 'L. Njoroge', fileName: 'mpsr-extract-oct26.pdf', size: '540 KB', hash: '1b40…f3d7', note: 'Expiring within 7 days — refresh recommended' }],
  },
  {
    id: 'DOC-0175',
    ref: 'ID-ZCD-OLD',
    name: 'Zambezi Cement Registry Printout (Unstamped)',
    category: 'Investigation & Tracing',
    group: 'Recovery',
    caseId: 'RC-2026-0141',
    drrId: 'DRR-88512',
    mandateId: 'MND-ZM-007',
    source: 'Third Party',
    issuer: 'PACRA Unofficial Extract',
    issueDate: '2026-11-28',
    language: 'English',
    format: 'PDF',
    size: '310 KB',
    confidentiality: 'Standard',
    accessCategory: 'All Case Staff',
    verificationRequired: true,
    status: 'Rejected',
    hash: 'sha256:22aa…b0c8',
    reviewerNote: 'Official certified extract with director IDs required.',
    versions: [{ version: 'v1.0', date: '2026-11-28', uploader: 'M. Phiri', fileName: 'pacra-draft.pdf', size: '310 KB', hash: '22aa…b0c8', note: 'Draft printout rejected' }],
  },
];

const INITIAL_REQUESTS: EvidenceRequest[] = [
  { id: 'REQ-401', caseId: 'RC-2026-0134', title: 'Official Tema Port demurrage log & berth timestamps', category: 'Dispute Documentation', requestedFrom: 'GoldCoast Trade (Originator)', priority: 'Critical', mandatory: true, deadline: '2026-12-29', status: 'Sent' },
  { id: 'REQ-402', caseId: 'RC-2026-0141', title: 'Certified PACRA corporate & director extract', category: 'Investigation & Tracing', requestedFrom: 'Investigation Unit', priority: 'High', mandatory: true, deadline: '2026-12-30', evidenceRef: 'DOC-0175', status: 'In Progress' },
  { id: 'REQ-403', caseId: 'RC-2026-0129', title: 'Bank statement clearing confirmation for $45K instalment', category: 'Payment Evidence', requestedFrom: 'BoldFi Settlement Desk', priority: 'High', mandatory: true, deadline: '2026-12-28', evidenceRef: 'DOC-0118', status: 'Under Review' },
];

const INITIAL_PACKAGES: EvidencePackage[] = [
  {
    id: 'PKG-2026-11',
    caseId: 'RC-2026-0124',
    type: 'Pre-Legal / Demand Pack',
    title: 'Statutory Demand Evidence Pack — Rift Valley Agro',
    docIds: ['DOC-0011', 'DOC-0014', 'DOC-0084', 'DOC-0170'],
    createdBy: 'L. Njoroge',
    submittedAt: '2026-12-22 15:40 UTC',
    status: 'Submitted to BoldFi',
  },
  {
    id: 'PKG-2026-14',
    caseId: 'RC-2026-0148',
    type: 'Field Inspection Evidence Pack',
    title: 'Shimanzi Silo Inspection Handover Pack',
    docIds: ['DOC-0162'],
    createdBy: 'D. Ochieng',
    submittedAt: '2026-12-12 09:15 UTC',
    status: 'Accepted',
  },
];

const STATUS_TONE: Record<VerificationStatus, string> = {
  Uploaded: 'bg-muted text-muted-foreground',
  'Pending Validation': 'bg-muted text-muted-foreground',
  'Validation Failed': 'bg-destructive/10 text-destructive',
  'Pending Review': 'bg-warning/10 text-warning',
  'Under Review': 'bg-primary/10 text-primary',
  Verified: 'bg-success/10 text-success',
  'Verified with Conditions': 'bg-sky-500/10 text-sky-700 dark:text-sky-300',
  Rejected: 'bg-destructive/10 text-destructive',
  Superseded: 'bg-muted text-muted-foreground',
  Expired: 'bg-destructive/10 text-destructive',
};

const COMPLETENESS_BY_CASE = [
  { caseId: 'RC-2026-0124', debtor: 'Rift Valley Agro Ltd', present: 7, required: 7, missing: [] },
  { caseId: 'RC-2026-0129', debtor: 'Savannah Freight Services', present: 5, required: 6, missing: ['Clearing Confirmation'] },
  { caseId: 'RC-2026-0134', debtor: 'Accra Port Logistics Ltd', present: 4, required: 7, missing: ['Port Demurrage Log', 'Final Commissioning Sign-off', 'Lab/Inspection'] },
  { caseId: 'RC-2026-0141', debtor: 'Zambezi Cement Distributors', present: 3, required: 6, missing: ['Certified Registry', 'Debtor Confirmation', 'AP Ledger Extract'] },
];

export function DocumentsEvidenceModule({
  activeRole,
}: {
  activeRole?: RoleId;
}) {
  const reduced = useReducedMotion();
  const readOnly = isReadOnlyRole(activeRole);

  const [activeTab, setActiveTab] = useState<DocTabId>('repository');
  const [docs, setDocs] = useState<EvidenceDocument[]>(INITIAL_DOCS);
  const [requests, setRequests] = useState<EvidenceRequest[]>(INITIAL_REQUESTS);
  const [packages, setPackages] = useState<EvidencePackage[]>(INITIAL_PACKAGES);
  const [auditLog, setAuditLog] = useState<AuditEventRecord[]>([
    makeAuditEvent({
      actor: 'L. Njoroge',
      module: 'Documents & Evidence',
      action: 'Package Submitted',
      reference: 'PKG-2026-11',
      detail: 'Submitted 4 verified records for RC-2026-0124 Pre-Legal / Demand Pack.',
    }),
    makeAuditEvent({
      actor: 'Compliance Review',
      module: 'Documents & Evidence',
      action: 'Document Rejected',
      reference: 'DOC-0175',
      previousValue: 'Pending Review',
      newValue: 'Rejected',
      detail: 'Unofficial PACRA printout rejected; certified extract requested.',
    }),
  ]);

  // Filters
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');

  // Dialogs
  const [uploadOpen, setUploadOpen] = useState(false);
  const [selectedDoc, setSelectedDoc] = useState<EvidenceDocument | null>(null);
  const [reqOpen, setReqOpen] = useState(false);
  const [reviewNote, setReviewNote] = useState('');
  const [newVersionNote, setNewVersionNote] = useState('');

  // Upload form
  const [upName, setUpName] = useState('');
  const [upRef, setUpRef] = useState('');
  const [upCat, setUpCat] = useState(TAXONOMY_CATEGORIES[0]);
  const [upCase, setUpCase] = useState(CORE_CASES[0].id);
  const [upDrr, setUpDrr] = useState(CORE_CASES[0].drrId);
  const [upMandate, setUpMandate] = useState(MANDATE_REFS[0].id);
  const [upSource, setUpSource] = useState<EvidenceDocument['source']>('Recovery Partner');
  const [upIssuer, setUpIssuer] = useState('');
  const [upIssueDate, setUpIssueDate] = useState('2026-12-26');
  const [upExpiryDate, setUpExpiryDate] = useState('');
  const [upLang, setUpLang] = useState('English');
  const [upConf, setUpConf] = useState<EvidenceDocument['confidentiality']>('Confidential');
  const [upAccess, setUpAccess] = useState<EvidenceDocument['accessCategory']>('All Case Staff');
  const [upVerifyReq, setUpVerifyReq] = useState(true);
  const [upNotes, setUpNotes] = useState('');
  const [upDeclared, setUpDeclared] = useState(false);

  // Request form
  const [rqCase, setRqCase] = useState(CORE_CASES[0].id);
  const [rqTitle, setRqTitle] = useState('');
  const [rqCat, setRqCat] = useState(TAXONOMY_CATEGORIES[6]);
  const [rqFrom, setRqFrom] = useState('Originator');
  const [rqPriority, setRqPriority] = useState<EvidenceRequest['priority']>('High');
  const [rqMandatory, setRqMandatory] = useState(true);
  const [rqDeadline, setRqDeadline] = useState('2027-01-05');

  // Package builder state
  const [pkgCase, setPkgCase] = useState(CORE_CASES[0].id);
  const [pkgType, setPkgType] = useState(PACKAGE_TYPES[4]);
  const [pkgTitle, setPkgTitle] = useState('');
  const [pkgDocIds, setPkgDocIds] = useState<string[]>(['DOC-0011', 'DOC-0014']);

  const duplicateRef = Boolean(upRef.trim() && docs.some(d => d.ref.toLowerCase() === upRef.trim().toLowerCase()));

  const expiringDocs = useMemo(() => {
    const today = new Date('2026-12-26');
    return docs.filter(d => {
      if (!d.expiryDate) return false;
      const diff = (new Date(d.expiryDate).getTime() - today.getTime()) / (1000 * 60 * 60 * 24);
      return diff <= 30;
    });
  }, [docs]);

  const filteredDocs = useMemo(() => {
    return docs.filter(d => {
      if (categoryFilter !== 'All' && d.category !== categoryFilter) return false;
      if (statusFilter !== 'All' && d.status !== statusFilter) return false;
      if (search.trim() && !`${d.id} ${d.ref} ${d.name} ${d.caseId} ${d.drrId} ${d.issuer}`.toLowerCase().includes(search.toLowerCase())) {
        return false;
      }
      return true;
    });
  }, [docs, categoryFilter, statusFilter, search]);

  const pushAudit = (action: string, reference: string, detail: string, previousValue?: string, newValue?: string) => {
    setAuditLog(prev => [
      makeAuditEvent({ role: activeRole, module: 'Documents & Evidence', action, reference, previousValue, newValue, detail }),
      ...prev,
    ]);
  };

  const handleUpload = (e: React.FormEvent) => {
    e.preventDefault();
    if (!upName.trim() || !upDeclared) {
      toast.error('Provide a document title and confirm the uploader declaration.');
      return;
    }
    const id = `DOC-${Math.floor(200 + Math.random() * 799)}`;
    const hashShort = `${Math.random().toString(16).slice(2, 6)}…${Math.random().toString(16).slice(2, 6)}`;
    const group: EvidenceDocument['group'] =
      upCat.includes('Legal') || upCat.includes('Dispute') || upCat.includes('Collateral') || upCat.includes('Mandate')
        ? 'Legal'
        : upCat.includes('Payment') || upCat.includes('Field') || upCat.includes('Investigation') || upCat.includes('Liquidation')
          ? 'Recovery'
          : 'Commercial';
    const doc: EvidenceDocument = {
      id,
      ref: upRef.trim() || `REF-${id}`,
      name: upName.trim(),
      category: upCat,
      group,
      caseId: upCase,
      drrId: upDrr,
      mandateId: upMandate,
      source: upSource,
      issuer: upIssuer.trim() || upSource,
      issueDate: upIssueDate,
      expiryDate: upExpiryDate || undefined,
      language: upLang,
      format: 'PDF',
      size: '1.2 MB',
      confidentiality: upConf,
      accessCategory: upAccess,
      verificationRequired: upVerifyReq,
      status: upVerifyReq ? 'Pending Review' : 'Uploaded',
      hash: `sha256:${hashShort}`,
      reviewerNote: upNotes.trim() || undefined,
      versions: [
        {
          version: 'v1.0',
          date: new Date().toISOString().slice(0, 10),
          uploader: 'S. Wanjiku',
          fileName: `${upName.trim().toLowerCase().replace(/\s+/g, '-')}.pdf`,
          size: '1.2 MB',
          hash: hashShort,
          note: upNotes.trim() || 'Initial upload',
        },
      ],
    };
    setDocs(prev => [doc, ...prev]);
    pushAudit('Document Uploaded', id, `${doc.name} (${doc.category}) linked to ${doc.caseId}.`, undefined, doc.status);
    setUploadOpen(false);
    setUpName('');
    setUpRef('');
    setUpIssuer('');
    setUpNotes('');
    setUpDeclared(false);
    toast.success(`Document ${id} uploaded with integrity hash.`);
  };

  const handleSetDocStatus = (doc: EvidenceDocument, next: VerificationStatus) => {
    setDocs(prev =>
      prev.map(d => (d.id === doc.id ? { ...d, status: next, reviewerNote: reviewNote.trim() || d.reviewerNote } : d)),
    );
    if (selectedDoc?.id === doc.id) {
      setSelectedDoc({ ...doc, status: next, reviewerNote: reviewNote.trim() || doc.reviewerNote });
    }
    pushAudit('Verification Updated', doc.id, `${doc.name}. ${reviewNote.trim()}`, doc.status, next);
    setReviewNote('');
    toast.success(`${doc.id} marked ${next}.`);
  };

  const handleAddVersion = () => {
    if (!selectedDoc) return;
    const nextNum = selectedDoc.versions.length + 1;
    const hashShort = `${Math.random().toString(16).slice(2, 6)}…${Math.random().toString(16).slice(2, 6)}`;
    const nextVer: DocVersion = {
      version: `v${nextNum}.0`,
      date: new Date().toISOString().slice(0, 10),
      uploader: 'S. Wanjiku',
      fileName: `updated-v${nextNum}.pdf`,
      size: '1.4 MB',
      hash: hashShort,
      note: newVersionNote.trim() || 'Replacement version uploaded; prior version preserved',
    };
    const updated: EvidenceDocument = {
      ...selectedDoc,
      hash: `sha256:${hashShort}`,
      status: 'Pending Review',
      versions: [nextVer, ...selectedDoc.versions],
    };
    setDocs(prev => prev.map(d => (d.id === selectedDoc.id ? updated : d)));
    setSelectedDoc(updated);
    setNewVersionNote('');
    pushAudit('New Version Uploaded', updated.id, `Added ${nextVer.version}; prior version preserved in history.`, selectedDoc.status, 'Pending Review');
    toast.success(`Uploaded ${nextVer.version} for ${updated.id}.`);
  };

  const handleCreateRequest = (e: React.FormEvent) => {
    e.preventDefault();
    if (!rqTitle.trim()) return;
    const item: EvidenceRequest = {
      id: `REQ-${Math.floor(410 + Math.random() * 589)}`,
      caseId: rqCase,
      title: rqTitle.trim(),
      category: rqCat,
      requestedFrom: rqFrom,
      priority: rqPriority,
      mandatory: rqMandatory,
      deadline: rqDeadline,
      status: 'Sent',
    };
    setRequests(prev => [item, ...prev]);
    pushAudit('Evidence Request Sent', item.id, `${item.title} → ${item.requestedFrom} (due ${item.deadline}).`);
    setRqTitle('');
    setReqOpen(false);
    toast.success(`Evidence request ${item.id} sent.`);
  };

  const handleSubmitPackage = () => {
    if (!pkgTitle.trim() || pkgDocIds.length === 0) {
      toast.error('Enter a package title and select at least one document.');
      return;
    }
    const pkg: EvidencePackage = {
      id: `PKG-2026-${Math.floor(20 + Math.random() * 79)}`,
      caseId: pkgCase,
      type: pkgType,
      title: pkgTitle.trim(),
      docIds: pkgDocIds,
      createdBy: 'S. Wanjiku',
      submittedAt: new Date().toISOString().replace('T', ' ').slice(0, 16) + ' UTC',
      status: 'Submitted to BoldFi',
    };
    setPackages(prev => [pkg, ...prev]);
    pushAudit('Package Submitted', pkg.id, `${pkg.type} containing ${pkg.docIds.length} documents sent to BoldFi.`);
    setPkgTitle('');
    setPkgDocIds([]);
    toast.success(`Evidence package ${pkg.id} submitted to BoldFi.`);
  };

  const missingTotal = COMPLETENESS_BY_CASE.reduce((s, c) => s + c.missing.length, 0);

  return (
    <div className={OVERVIEW_UI.shell}>
      <ModuleHero
        title="Documents & Evidence Management"
        description="Controlled 15-category repository, case completeness reviews, verification workflow, expiring credential alerts, evidence requests, and version-locked package builder."
        actions={
          <Button size="sm" disabled={readOnly} className="h-8 gap-1.5 text-xs shadow-sm" onClick={() => setUploadOpen(true)}>
            <Upload className="size-3.5" /> Upload Evidence
          </Button>
        }
        notice={
          <div className="flex items-start gap-2.5 text-xs text-muted-foreground">
            <ShieldCheck className="mt-0.5 size-4 shrink-0 text-primary" />
            <p className="leading-relaxed">
              <span className="font-semibold text-foreground">Integrity & Provenance Notice:</span> Cryptographic hashes confirm a file has not changed after upload; they do not by themselves establish original document authenticity or legal enforceability.
            </p>
          </div>
        }
      />

      <ModuleScopeStrip>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
          {[
            { label: 'Total Documents', value: docs.length, tone: '' },
            { label: 'Commercial', value: docs.filter(d => d.group === 'Commercial').length, tone: 'text-primary' },
            { label: 'Legal', value: docs.filter(d => d.group === 'Legal').length, tone: 'text-violet-600 dark:text-violet-400' },
            { label: 'Recovery', value: docs.filter(d => d.group === 'Recovery').length, tone: 'text-sky-600 dark:text-sky-400' },
            { label: 'Pending Review', value: docs.filter(d => d.status === 'Pending Review' || d.status === 'Under Review').length, tone: 'text-warning' },
            { label: 'Missing Mandatory', value: missingTotal, tone: 'text-warning' },
            { label: 'Rejected', value: docs.filter(d => d.status === 'Rejected').length, tone: 'text-destructive' },
            { label: 'Expiring ≤30d', value: expiringDocs.length, tone: 'text-destructive' },
            { label: 'Evidence Requests', value: requests.length, tone: 'text-primary' },
            { label: 'Submitted Packages', value: packages.length, tone: 'text-success' },
          ].map(k => (
            <div key={k.label} className="glass-card rounded-2xl border p-3">
              <p className="truncate text-[10px] font-semibold tracking-[0.06em] text-muted-foreground uppercase">{k.label}</p>
              <p className={cn('mt-1 text-xl font-semibold tabular-nums', k.tone)}>{k.value}</p>
            </div>
          ))}
        </div>
      </ModuleScopeStrip>

      <div className={OVERVIEW_UI.tabsShell}>
        <ModuleTabBar
          tabs={DOC_TABS}
          activeId={activeTab}
          onChange={setActiveTab}
          layoutId="dem-tab-pill"
        />
        <div className={OVERVIEW_UI.tabBody}>

      {/* ============ REPOSITORY TAB ============ */}
      {activeTab === 'repository' && (
        <div className="flex flex-col gap-4">
          <Card className="gap-3 rounded-2xl border border-border/70 p-4">
            <div className="flex flex-wrap items-center gap-2.5">
              <div className="relative min-w-56 flex-1">
                <Search className="absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-muted-foreground" />
                <Input
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                  placeholder="Search document, reference, case, DRR, issuer…"
                  className="h-9 pl-8 text-xs"
                />
              </div>
              <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                <SelectTrigger className="h-9 w-52 text-xs"><SelectValue placeholder="Category" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="All" className="text-xs">All 15 Categories</SelectItem>
                  {TAXONOMY_CATEGORIES.map(c => (
                    <SelectItem key={c} value={c} className="text-xs">{c}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="h-9 w-44 text-xs"><SelectValue placeholder="Status" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="All" className="text-xs">All Statuses</SelectItem>
                  {(['Uploaded', 'Pending Review', 'Under Review', 'Verified', 'Verified with Conditions', 'Rejected', 'Expired', 'Superseded'] as VerificationStatus[]).map(s => (
                    <SelectItem key={s} value={s} className="text-xs">{s}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </Card>

          <Card className="gap-0 overflow-hidden rounded-2xl border border-border/70 py-0">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Document</TableHead>
                    <TableHead>Taxonomy / Source</TableHead>
                    <TableHead>Linked Case / DRR</TableHead>
                    <TableHead>Confidentiality</TableHead>
                    <TableHead>Version / Hash</TableHead>
                    <TableHead>Verification Status</TableHead>
                    <TableHead className="text-right">Action</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredDocs.map(doc => (
                    <TableRow key={doc.id}>
                      <TableCell>
                        <button
                          type="button"
                          onClick={() => setSelectedDoc(doc)}
                          className="text-left hover:underline"
                        >
                          <p className="text-xs font-semibold text-primary">{doc.name}</p>
                          <p className="font-mono text-[10.5px] text-muted-foreground">
                            {doc.id} · {doc.ref}
                          </p>
                        </button>
                      </TableCell>
                      <TableCell>
                        <p className="text-xs">{doc.category}</p>
                        <p className="text-[10.5px] text-muted-foreground">{doc.source} · {doc.issuer}</p>
                      </TableCell>
                      <TableCell className="font-mono text-[11px]">
                        {doc.caseId}<br />
                        <span className="text-muted-foreground">{doc.drrId}</span>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline" className="gap-1 text-[10px]">
                          {doc.confidentiality === 'Restricted' && <Lock className="size-2.5" />}
                          {doc.confidentiality}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <p className="font-mono text-[11px]">{doc.versions[0].version} · {doc.format} ({doc.size})</p>
                        <p className="font-mono text-[10px] text-muted-foreground">{doc.hash}</p>
                      </TableCell>
                      <TableCell>
                        <Badge className={cn('border-0 text-[10.5px]', STATUS_TONE[doc.status])}>{doc.status}</Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <Button size="xs" variant="outline" onClick={() => setSelectedDoc(doc)}>Inspect</Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </Card>
        </div>
      )}

      {/* ============ COMPLETENESS & REVIEW TAB ============ */}
      {activeTab === 'verification' && (
        <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
          <Card className="gap-4 rounded-2xl border border-border/70 p-5">
            <div>
              <h3 className="text-sm font-semibold">Case Evidence Completeness</h3>
              <p className="text-xs text-muted-foreground">Mandatory documents required before legal or liquidation escalation</p>
            </div>
            <div className="space-y-3.5">
              {COMPLETENESS_BY_CASE.map(c => {
                const pct = Math.round((c.present / c.required) * 100);
                return (
                  <div key={c.caseId} className="space-y-1.5 rounded-xl border border-border/60 p-3">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold">
                        <span className="font-mono text-primary">{c.caseId}</span> · {c.debtor}
                      </span>
                      <span className="font-bold tabular-nums">{pct}% ({c.present}/{c.required})</span>
                    </div>
                    <Progress value={pct} className="h-1.5" />
                    {c.missing.length > 0 ? (
                      <p className="text-[11px] text-warning">Missing: {c.missing.join(', ')}</p>
                    ) : (
                      <p className="flex items-center gap-1 text-[11px] text-success">
                        <CheckCircle2 className="size-3.5" /> All mandatory records verified on file
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </Card>

          <Card className="gap-4 rounded-2xl border border-border/70 p-5">
            <div>
              <h3 className="text-sm font-semibold">Pending Verification Queue</h3>
              <p className="text-xs text-muted-foreground">Review metadata, authenticity evidence, and assign verification outcomes</p>
            </div>
            <div className="space-y-2.5">
              {docs.filter(d => d.status === 'Pending Review' || d.status === 'Under Review' || d.status === 'Uploaded').map(d => (
                <div key={d.id} className="flex items-center justify-between gap-3 rounded-xl border border-border/60 p-3">
                  <div className="min-w-0">
                    <p className="truncate text-xs font-semibold">{d.name}</p>
                    <p className="text-[10.5px] text-muted-foreground">{d.id} · {d.caseId} · {d.source}</p>
                  </div>
                  <div className="flex shrink-0 items-center gap-1.5">
                    <Button size="xs" variant="outline" onClick={() => setSelectedDoc(d)}>Review</Button>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>
      )}

      {/* ============ EVIDENCE REQUESTS TAB ============ */}
      {activeTab === 'requests' && (
        <Card className="gap-0 overflow-hidden rounded-2xl border border-border/70 py-0">
          <div className="flex items-center justify-between border-b border-border/60 px-5 py-3.5">
            <div>
              <h3 className="text-sm font-semibold">Evidence Requests & Follow-up</h3>
              <p className="text-xs text-muted-foreground">Track mandatory submissions from originators, debtors, and specialist teams</p>
            </div>
            <Button size="xs" disabled={readOnly} onClick={() => setReqOpen(true)} className="gap-1">
              <Plus className="size-3" /> New Request
            </Button>
          </div>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Request</TableHead>
                  <TableHead>Case</TableHead>
                  <TableHead>Requested From</TableHead>
                  <TableHead>Priority</TableHead>
                  <TableHead>Deadline</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {requests.map(r => (
                  <TableRow key={r.id}>
                    <TableCell>
                      <p className="text-xs font-semibold">{r.title}</p>
                      <p className="text-[10.5px] text-muted-foreground">
                        {r.id} · {r.category}{r.mandatory ? ' · Mandatory' : ''}{r.evidenceRef ? ` · Ref ${r.evidenceRef}` : ''}
                      </p>
                    </TableCell>
                    <TableCell className="font-mono text-xs">{r.caseId}</TableCell>
                    <TableCell className="text-xs">{r.requestedFrom}</TableCell>
                    <TableCell><Badge variant="outline" className="text-[10.5px]">{r.priority}</Badge></TableCell>
                    <TableCell className="text-xs tabular-nums">{r.deadline}</TableCell>
                    <TableCell>
                      <Select
                        value={r.status}
                        disabled={readOnly}
                        onValueChange={val => {
                          const next = val as RequestStatus;
                          setRequests(prev => prev.map(x => (x.id === r.id ? { ...x, status: next } : x)));
                          pushAudit('Request Status Updated', r.id, r.title, r.status, next);
                        }}
                      >
                        <SelectTrigger className="h-7 w-40 text-[11px]"><SelectValue /></SelectTrigger>
                        <SelectContent>
                          {(['Draft', 'Sent', 'Acknowledged', 'In Progress', 'Partially Submitted', 'Submitted', 'Under Review', 'Accepted', 'Rejected', 'Closed'] as RequestStatus[]).map(s => (
                            <SelectItem key={s} value={s} className="text-xs">{s}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </Card>
      )}

      {/* ============ PACKAGE BUILDER TAB ============ */}
      {activeTab === 'packages' && (
        <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
          <Card className="gap-4 rounded-2xl border border-border/70 p-5">
            <div>
              <h3 className="text-sm font-semibold">Build Evidence Package</h3>
              <p className="text-xs text-muted-foreground">Assemble version-locked documents for BoldFi or legal instruction</p>
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="space-y-1">
                <Label className="text-xs">Case</Label>
                <Select value={pkgCase} onValueChange={setPkgCase}>
                  <SelectTrigger className="h-9 text-xs"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {CORE_CASES.map(c => <SelectItem key={c.id} value={c.id} className="text-xs">{c.id}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1">
                <Label className="text-xs">Package Type</Label>
                <Select value={pkgType} onValueChange={setPkgType}>
                  <SelectTrigger className="h-9 text-xs"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {PACKAGE_TYPES.map(t => <SelectItem key={t} value={t} className="text-xs">{t}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-1">
              <Label className="text-xs">Package Title</Label>
              <Input value={pkgTitle} onChange={e => setPkgTitle(e.target.value)} placeholder="e.g. Q4 Enforcement Instruction Pack" className="h-9 text-xs" />
            </div>
            <div className="max-h-56 space-y-1.5 overflow-y-auto rounded-xl border border-border/60 p-2.5">
              {docs.map(d => {
                const checked = pkgDocIds.includes(d.id);
                return (
                  <label key={d.id} className="flex cursor-pointer items-center justify-between gap-2 rounded-lg p-1.5 text-xs hover:bg-muted/50">
                    <div className="flex items-center gap-2">
                      <Checkbox
                        checked={checked}
                        disabled={readOnly}
                        onCheckedChange={v =>
                          setPkgDocIds(prev => (v ? [...prev, d.id] : prev.filter(x => x !== d.id)))
                        }
                      />
                      <span>
                        <span className="font-mono text-primary">{d.id}</span> · {d.name} ({d.versions[0].version})
                      </span>
                    </div>
                    <Badge className={cn('border-0 text-[9.5px]', STATUS_TONE[d.status])}>{d.status}</Badge>
                  </label>
                );
              })}
            </div>
            <div className="flex items-center justify-between">
              <span className="text-xs text-muted-foreground">{pkgDocIds.length} document(s) selected</span>
              <Button size="sm" disabled={readOnly} onClick={handleSubmitPackage}>Submit Package to BoldFi</Button>
            </div>
          </Card>

          <Card className="gap-3 rounded-2xl border border-border/70 p-5">
            <h3 className="text-sm font-semibold">Submitted Packages ({packages.length})</h3>
            <div className="space-y-2.5">
              {packages.map(pkg => (
                <div key={pkg.id} className="rounded-xl border border-border/60 p-3 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono font-semibold text-primary">{pkg.id}</span>
                    <Badge variant="outline" className="text-[10.5px]">{pkg.status}</Badge>
                  </div>
                  <p className="mt-1 font-semibold">{pkg.title}</p>
                  <p className="text-[11px] text-muted-foreground">{pkg.type} · {pkg.caseId} · {pkg.docIds.length} records</p>
                  <p className="mt-1 text-[10.5px] text-muted-foreground">Submitted by {pkg.createdBy} · {pkg.submittedAt}</p>
                </div>
              ))}
            </div>
          </Card>
        </div>
      )}

      {/* ============ EXPIRING & AUDIT TAB ============ */}
      {activeTab === 'audit' && (
        <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
          <Card className="gap-3 rounded-2xl border border-border/70 p-5">
            <div className="flex items-center gap-2">
              <AlertTriangle className="size-4 text-warning" />
              <h3 className="text-sm font-semibold">Expiring & Expired Credentials / Evidence</h3>
            </div>
            <div className="space-y-2.5">
              {expiringDocs.map(d => (
                <div key={d.id} className="flex items-center justify-between rounded-xl border border-warning/30 bg-warning/[0.06] p-3 text-xs">
                  <div>
                    <p className="font-semibold">{d.name}</p>
                    <p className="text-[10.5px] text-muted-foreground">{d.id} · {d.caseId} · Expires {d.expiryDate}</p>
                  </div>
                  <Button size="xs" variant="outline" onClick={() => setSelectedDoc(d)}>Inspect</Button>
                </div>
              ))}
            </div>
          </Card>

          <Card className="gap-3 rounded-2xl border border-border/70 p-5">
            <h3 className="text-sm font-semibold">Evidence Audit Trail</h3>
            <div className="max-h-72 space-y-2 overflow-y-auto pr-1">
              {auditLog.map(a => (
                <div key={a.id} className="rounded-xl border border-border/60 p-2.5 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold">{a.action} · {a.reference}</span>
                    <span className="font-mono text-[10px] text-muted-foreground">{a.timestamp}</span>
                  </div>
                  <p className="mt-0.5 text-[11px] text-muted-foreground">{a.actor}: {a.detail}</p>
                </div>
              ))}
            </div>
          </Card>
        </div>
      )}

      {/* ============ UPLOAD DOCUMENT DIALOG ============ */}
      <Dialog open={uploadOpen} onOpenChange={setUploadOpen}>
        <DialogContent className="max-h-[90vh] max-w-2xl overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Upload Evidence Record</DialogTitle>
            <DialogDescription>Tag every submission with complete provenance, confidentiality, and linkage metadata.</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleUpload} className="space-y-3">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="space-y-1 sm:col-span-2">
                <Label className="text-xs">Document Title</Label>
                <Input value={upName} onChange={e => setUpName(e.target.value)} placeholder="e.g. Certified Director Registry Extract" className="h-9 text-xs" />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">Document Reference</Label>
                <Input value={upRef} onChange={e => setUpRef(e.target.value)} placeholder="e.g. PACRA-2026-881" className="h-9 font-mono text-xs" />
                {duplicateRef && <p className="text-[10.5px] text-warning">Duplicate reference detected in repository.</p>}
              </div>
              <div className="space-y-1">
                <Label className="text-xs">Controlled Category</Label>
                <Select value={upCat} onValueChange={setUpCat}>
                  <SelectTrigger className="h-9 text-xs"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {TAXONOMY_CATEGORIES.map(c => <SelectItem key={c} value={c} className="text-xs">{c}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1">
                <Label className="text-xs">Case ID</Label>
                <Select value={upCase} onValueChange={v => {
                  setUpCase(v);
                  const found = CORE_CASES.find(c => c.id === v);
                  if (found) { setUpDrr(found.drrId); setUpMandate(found.mandateId); }
                }}>
                  <SelectTrigger className="h-9 text-xs"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {CORE_CASES.map(c => <SelectItem key={c.id} value={c.id} className="text-xs">{c.id}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1">
                <Label className="text-xs">Source</Label>
                <Select value={upSource} onValueChange={v => setUpSource(v as EvidenceDocument['source'])}>
                  <SelectTrigger className="h-9 text-xs"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {(['BoldFi', 'Recovery Partner', 'Originator', 'Debtor', 'Third Party'] as const).map(s => (
                      <SelectItem key={s} value={s} className="text-xs">{s}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1">
                <Label className="text-xs">Issuing Entity</Label>
                <Input value={upIssuer} onChange={e => setUpIssuer(e.target.value)} placeholder="e.g. Corporate Registry / Bank" className="h-9 text-xs" />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">Language</Label>
                <Input value={upLang} onChange={e => setUpLang(e.target.value)} className="h-9 text-xs" />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">Issue Date</Label>
                <Input type="date" value={upIssueDate} onChange={e => setUpIssueDate(e.target.value)} className="h-9 text-xs" />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">Expiry Date (optional)</Label>
                <Input type="date" value={upExpiryDate} onChange={e => setUpExpiryDate(e.target.value)} className="h-9 text-xs" />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">Confidentiality</Label>
                <Select value={upConf} onValueChange={v => setUpConf(v as EvidenceDocument['confidentiality'])}>
                  <SelectTrigger className="h-9 text-xs"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Standard" className="text-xs">Standard</SelectItem>
                    <SelectItem value="Confidential" className="text-xs">Confidential</SelectItem>
                    <SelectItem value="Restricted" className="text-xs">Restricted</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1">
                <Label className="text-xs">Access Category</Label>
                <Select value={upAccess} onValueChange={v => setUpAccess(v as EvidenceDocument['accessCategory'])}>
                  <SelectTrigger className="h-9 text-xs"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="All Case Staff" className="text-xs">All Case Staff</SelectItem>
                    <SelectItem value="Management & Legal" className="text-xs">Management & Legal</SelectItem>
                    <SelectItem value="Compliance & BoldFi" className="text-xs">Compliance & BoldFi</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <Textarea value={upNotes} onChange={e => setUpNotes(e.target.value)} placeholder="Notes / provenance description…" rows={2} className="text-xs" />
            <div className="space-y-2 text-xs">
              <label className="flex items-center gap-2">
                <Checkbox checked={upVerifyReq} onCheckedChange={v => setUpVerifyReq(Boolean(v))} />
                Verification review required before operational reliance
              </label>
              <label className="flex items-center gap-2 font-medium">
                <Checkbox checked={upDeclared} onCheckedChange={v => setUpDeclared(Boolean(v))} />
                I declare this submission accurately reflects the received source record.
              </label>
            </div>
            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" size="sm" onClick={() => setUploadOpen(false)}>Cancel</Button>
              <Button type="submit" size="sm">Upload & Hash</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* ============ DOCUMENT DETAILS / REVIEW DIALOG ============ */}
      <Dialog open={Boolean(selectedDoc)} onOpenChange={open => !open && setSelectedDoc(null)}>
        <DialogContent className="max-h-[90vh] max-w-2xl overflow-y-auto">
          {selectedDoc && (
            <>
              <DialogHeader>
                <DialogTitle className="flex items-center justify-between gap-2 pr-6 text-base">
                  <span>{selectedDoc.name}</span>
                  <Badge className={cn('border-0', STATUS_TONE[selectedDoc.status])}>{selectedDoc.status}</Badge>
                </DialogTitle>
                <DialogDescription>
                  {selectedDoc.id} · Ref {selectedDoc.ref} · {selectedDoc.caseId} / {selectedDoc.drrId} / {selectedDoc.mandateId}
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4 text-xs">
                <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                  {[
                    ['Category', selectedDoc.category],
                    ['Source', selectedDoc.source],
                    ['Issuer', selectedDoc.issuer],
                    ['Issue Date', selectedDoc.issueDate],
                    ['Expiry Date', selectedDoc.expiryDate ?? 'None'],
                    ['Confidentiality', selectedDoc.confidentiality],
                  ].map(([k, v]) => (
                    <div key={k} className="rounded-xl border p-2.5">
                      <p className="text-[10px] text-muted-foreground">{k}</p>
                      <p className="font-medium">{v}</p>
                    </div>
                  ))}
                </div>
                <div className="rounded-xl border border-primary/20 bg-primary/[0.04] p-3">
                  <p className="font-mono text-[11px] font-semibold">Integrity Hash: {selectedDoc.hash}</p>
                  <p className="mt-1 text-[11px] text-muted-foreground">
                    Post-upload hash confirms file immutability only — it does not independently prove original authenticity.
                  </p>
                </div>

                {/* Reviewer Controls */}
                {!readOnly && (
                  <div className="space-y-2 rounded-xl border p-3">
                    <p className="font-semibold">Verification Action</p>
                    <Input value={reviewNote} onChange={e => setReviewNote(e.target.value)} placeholder="Reviewer notes or rejection reason…" className="h-8 text-xs" />
                    <div className="flex flex-wrap gap-1.5">
                      {(['Under Review', 'Verified', 'Verified with Conditions', 'Rejected', 'Expired'] as VerificationStatus[]).map(s => (
                        <Button key={s} size="xs" variant={s === 'Rejected' ? 'destructive' : 'outline'} onClick={() => handleSetDocStatus(selectedDoc, s)}>
                          {s}
                        </Button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Version History */}
                <div className="space-y-2">
                  <p className="font-semibold">Version History ({selectedDoc.versions.length})</p>
                  {selectedDoc.versions.map(v => (
                    <div key={v.version} className="rounded-xl border p-2.5">
                      <div className="flex justify-between">
                        <span className="font-mono font-semibold">{v.version} · {v.fileName}</span>
                        <span className="text-muted-foreground">{v.date} ({v.size})</span>
                      </div>
                      <p className="mt-0.5 text-muted-foreground">{v.uploader}: {v.note} · Hash {v.hash}</p>
                    </div>
                  ))}
                  {!readOnly && (
                    <div className="flex gap-2">
                      <Input value={newVersionNote} onChange={e => setNewVersionNote(e.target.value)} placeholder="New version note…" className="h-8 text-xs" />
                      <Button size="xs" onClick={handleAddVersion}>Upload New Version</Button>
                    </div>
                  )}
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>

      {/* ============ NEW REQUEST DIALOG ============ */}
      <Dialog open={reqOpen} onOpenChange={setReqOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Create Evidence Request</DialogTitle>
            <DialogDescription>Request missing commercial, payment, or legal records.</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleCreateRequest} className="space-y-3">
            <Select value={rqCase} onValueChange={setRqCase}>
              <SelectTrigger className="h-9 text-xs"><SelectValue /></SelectTrigger>
              <SelectContent>
                {CORE_CASES.map(c => <SelectItem key={c.id} value={c.id} className="text-xs">{c.id}</SelectItem>)}
              </SelectContent>
            </Select>
            <Input value={rqTitle} onChange={e => setRqTitle(e.target.value)} placeholder="Required document / evidence description…" className="h-9 text-xs" />
            <Select value={rqCat} onValueChange={setRqCat}>
              <SelectTrigger className="h-9 text-xs"><SelectValue /></SelectTrigger>
              <SelectContent>
                {TAXONOMY_CATEGORIES.map(c => <SelectItem key={c} value={c} className="text-xs">{c}</SelectItem>)}
              </SelectContent>
            </Select>
            <div className="grid grid-cols-2 gap-2">
              <Input value={rqFrom} onChange={e => setRqFrom(e.target.value)} placeholder="Requested from" className="h-9 text-xs" />
              <Input type="date" value={rqDeadline} onChange={e => setRqDeadline(e.target.value)} className="h-9 text-xs" />
            </div>
            <div className="flex items-center justify-between text-xs">
              <label className="flex items-center gap-2">
                <Checkbox checked={rqMandatory} onCheckedChange={v => setRqMandatory(Boolean(v))} /> Mandatory
              </label>
              <Select value={rqPriority} onValueChange={v => setRqPriority(v as EvidenceRequest['priority'])}>
                <SelectTrigger className="h-8 w-28 text-xs"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {(['Critical', 'High', 'Medium', 'Low'] as const).map(p => <SelectItem key={p} value={p} className="text-xs">{p}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" size="sm" onClick={() => setReqOpen(false)}>Cancel</Button>
              <Button type="submit" size="sm">Send Request</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
        </div>
      </div>
    </div>
  );
}
