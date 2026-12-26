import { useState } from 'react';
import {
  Building2,
  CheckCircle2,
  Clock,
  Download,
  FileCheck2,
  Globe2,
  History,
  Landmark,
  MapPin,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  Settings2,
  ShieldCheck,
  SlidersHorizontal,
  Trash2,
  Users,
} from 'lucide-react';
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
import {
  KpiTile,
  ModuleHero,
  ModuleTabBar,
  OVERVIEW_UI,
  PanelCard,
  StatusPill,
} from '../kit';
import { AdminControlBanner, canAdminOrg, downloadCsv, PARTNER_ORG } from './group-h-data';

type TabId = 'overview' | 'entity' | 'structure' | 'licences' | 'preferences' | 'changes';

interface ShareholderRow {
  id: string;
  name: string;
  role: 'Shareholder' | 'Director' | 'UBO';
  ownershipPct: number;
  nationality: string;
  verified: string;
}

interface BranchRow {
  id: string;
  name: string;
  city: string;
  country: string;
  type: 'Registered Office' | 'Operational Branch' | 'Field Office';
  lead: string;
  phone: string;
  status: 'Active' | 'Inactive';
}

interface ContactRow {
  id: string;
  name: string;
  designation: 'Primary' | 'Operational' | 'Finance' | 'Compliance' | 'Escalation';
  title: string;
  email: string;
  phone: string;
  primary: boolean;
}

interface LicenceRow {
  id: string;
  name: string;
  authority: string;
  jurisdiction: string;
  licenceNo: string;
  expiry: string;
  document: string;
  status: 'Verified' | 'Expiring Soon' | 'Pending Review';
}

interface BankRow {
  id: string;
  bank: string;
  beneficiary: string;
  maskedAccount: string;
  swift: string;
  currency: string;
  purpose: string;
  status: 'Verified' | 'Pending Verification';
}

interface ChangeRequestRow {
  id: string;
  field: string;
  previousValue: string;
  requestedValue: string;
  submittedBy: string;
  submittedAt: string;
  evidence: string;
  status: 'Pending Review' | 'Approved' | 'Rejected' | 'Withdrawn';
  note: string;
  reviewerComment?: string;
}

interface AuditRow {
  id: string;
  timestamp: string;
  actor: string;
  field: string;
  before: string;
  after: string;
  approval: string;
}

const TABS = [
  { id: 'overview', label: 'Overview', icon: Building2 },
  { id: 'entity', label: 'Entity & Ownership', icon: Users },
  { id: 'structure', label: 'Branches & Contacts', icon: MapPin },
  { id: 'licences', label: 'Licences & Banking', icon: Landmark },
  { id: 'preferences', label: 'Preferences', icon: SlidersHorizontal },
  { id: 'changes', label: 'Changes & Audit', icon: History },
] as const;

const INITIAL_OWNERSHIP: ShareholderRow[] = [
  { id: 'OWN-01', name: 'Apex Holdings Africa Ltd', role: 'Shareholder', ownershipPct: 62.0, nationality: 'Kenya', verified: 'Verified' },
  { id: 'OWN-02', name: 'S. Wanjiku', role: 'UBO', ownershipPct: 18.0, nationality: 'Kenya', verified: 'Verified' },
  { id: 'OWN-03', name: 'T. Balogun', role: 'Director', ownershipPct: 10.0, nationality: 'Nigeria', verified: 'Verified' },
  { id: 'OWN-04', name: 'M. Okonkwo', role: 'Director', ownershipPct: 0.0, nationality: 'Nigeria', verified: 'Verified' },
  { id: 'OWN-05', name: 'K. Mensah', role: 'UBO', ownershipPct: 10.0, nationality: 'Ghana', verified: 'Verified' },
];

const INITIAL_BRANCHES: BranchRow[] = [
  { id: 'BRN-01', name: 'Nairobi Headquarters', city: 'Nairobi', country: 'Kenya', type: 'Registered Office', lead: 'S. Wanjiku', phone: '+254 20 555 0140', status: 'Active' },
  { id: 'BRN-02', name: 'Lagos Commercial Desk', city: 'Lagos', country: 'Nigeria', type: 'Operational Branch', lead: 'T. Balogun', phone: '+234 1 555 0288', status: 'Active' },
  { id: 'BRN-03', name: 'Accra Regional Office', city: 'Accra', country: 'Ghana', type: 'Operational Branch', lead: 'K. Mensah', phone: '+233 30 555 0194', status: 'Active' },
  { id: 'BRN-04', name: 'Dar es Salaam Field Hub', city: 'Dar es Salaam', country: 'Tanzania', type: 'Field Office', lead: 'D. Ochieng', phone: '+255 22 555 0162', status: 'Active' },
];

const INITIAL_CONTACTS: ContactRow[] = [
  { id: 'CNT-01', name: 'S. Wanjiku', designation: 'Primary', title: 'Managing Partner', email: 's.wanjiku@apexrecovery.example', phone: '+254 722 000 101', primary: true },
  { id: 'CNT-02', name: 'L. Njoroge', designation: 'Operational', title: 'Head of Recovery Ops', email: 'l.njoroge@apexrecovery.example', phone: '+254 722 000 112', primary: false },
  { id: 'CNT-03', name: 'R. Adebayo', designation: 'Finance', title: 'Finance Director', email: 'r.adebayo@apexrecovery.example', phone: '+234 803 000 204', primary: false },
  { id: 'CNT-04', name: 'A. Kamara', designation: 'Compliance', title: 'Chief Compliance Officer', email: 'a.kamara@apexrecovery.example', phone: '+233 24 000 318', primary: false },
  { id: 'CNT-05', name: 'T. Balogun', designation: 'Escalation', title: 'Regional Escalation Lead', email: 't.balogun@apexrecovery.example', phone: '+234 803 000 209', primary: false },
];

const INITIAL_LICENCES: LicenceRow[] = [
  { id: 'LIC-KE-01', name: 'Debt Collection Agency Licence', authority: 'Central Bank / Registrar', jurisdiction: 'Kenya', licenceNo: 'DCA-KE-2024-882', expiry: '31 Dec 2027', document: 'dca-kenya-2024.pdf', status: 'Verified' },
  { id: 'LIC-NG-02', name: 'Commercial Recovery Permit', authority: 'CAC / Financial Registry', jurisdiction: 'Nigeria', licenceNo: 'CRP-NG-2025-441', expiry: '30 Jun 2027', document: 'crp-nigeria-2025.pdf', status: 'Verified' },
  { id: 'LIC-GH-03', name: 'Licensed Recovery Operator', authority: 'Bank of Ghana Registry', jurisdiction: 'Ghana', licenceNo: 'LRO-GH-2024-119', expiry: '28 Feb 2027', document: 'lro-ghana-2024.pdf', status: 'Expiring Soon' },
  { id: 'LIC-TZ-04', name: 'Field Enforcement Accreditation', authority: 'BRELA / Legal Board', jurisdiction: 'Tanzania', licenceNo: 'FEA-TZ-2025-074', expiry: '15 Nov 2027', document: 'fea-tanzania-2025.pdf', status: 'Verified' },
  { id: 'LIC-ISO-05', name: 'ISO/IEC 27001 Information Security', authority: 'TÜV Africa Certifier', jurisdiction: 'Multi-region', licenceNo: 'ISO-27001-99021', expiry: '30 Sep 2027', document: 'iso-27001-cert.pdf', status: 'Verified' },
];

const INITIAL_BANKS: BankRow[] = [
  { id: 'BNK-01', bank: 'Standard Chartered Kenya', beneficiary: 'Apex Recovery Partners Ltd', maskedAccount: '•••• •••• 1842', swift: 'SCBLKENX', currency: 'USD', purpose: 'Commission Payouts', status: 'Verified' },
  { id: 'BNK-02', bank: 'Equity Bank Kenya', beneficiary: 'Apex Recovery Partners Ltd', maskedAccount: '•••• •••• 7731', swift: 'EQBLKENA', currency: 'KES', purpose: 'Local Expenses', status: 'Verified' },
  { id: 'BNK-03', bank: 'Stanbic Bank Nigeria', beneficiary: 'Apex Recovery Partners Ltd', maskedAccount: '•••• •••• 4490', swift: 'SBICNGLX', currency: 'USD', purpose: 'Regional Settlement', status: 'Pending Verification' },
];

const INITIAL_CHANGES: ChangeRequestRow[] = [
  {
    id: 'CHG-104',
    field: 'Payout Bank Account (Regional)',
    previousValue: 'Standard Chartered •••• 1842',
    requestedValue: 'Stanbic Nigeria •••• 4490',
    submittedBy: 'R. Adebayo',
    submittedAt: '22 Dec 2026',
    evidence: 'bank-confirmation-stanbic.pdf',
    status: 'Pending Review',
    note: 'Awaiting BoldFi treasury micro-deposit verification. Previous account remains active for payouts.',
    reviewerComment: 'Micro-deposit dispatched 24 Dec; awaiting partner confirmation code.',
  },
  {
    id: 'CHG-103',
    field: 'Trading Name',
    previousValue: 'Apex Recovery Ltd',
    requestedValue: 'Apex Recovery East & West Africa',
    submittedBy: 'S. Wanjiku',
    submittedAt: '18 Dec 2026',
    evidence: 'board-resolution-2026-11.pdf',
    status: 'Pending Review',
    note: 'Under KYB reviewer inspection. Existing trading name remains visible on external documents.',
    reviewerComment: 'Pending registrar filing certificate cross-check.',
  },
  {
    id: 'CHG-101',
    field: 'Registered Office Address',
    previousValue: '12 Riverside Lane, Westlands, Nairobi',
    requestedValue: '18 Waiyaki Way, Tower B, Fl 9, Nairobi',
    submittedBy: 'S. Wanjiku',
    submittedAt: '02 Nov 2026',
    evidence: 'lease-agreement-nairobi.pdf',
    status: 'Approved',
    note: 'Verified against updated CR12 corporate registry extract.',
    reviewerComment: 'Approved and effective 04 Nov 2026.',
  },
];

const INITIAL_AUDIT: AuditRow[] = [
  { id: 'AUD-501', timestamp: '22 Dec 2026 · 14:18', actor: 'R. Adebayo', field: 'Bank Account Added', before: '2 verified accounts', after: 'Stanbic •••• 4490 (Pending)', approval: 'Pending BoldFi' },
  { id: 'AUD-500', timestamp: '18 Dec 2026 · 10:05', actor: 'S. Wanjiku', field: 'Trading Name Request', before: 'Apex Recovery Ltd', after: 'Apex Recovery East & West Africa', approval: 'Pending KYB' },
  { id: 'AUD-499', timestamp: '04 Nov 2026 · 16:40', actor: 'BoldFi KYB Reviewer', field: 'Registered Address', before: '12 Riverside Lane', after: '18 Waiyaki Way, Tower B, Fl 9', approval: 'Approved' },
  { id: 'AUD-498', timestamp: '15 Oct 2026 · 09:22', actor: 'L. Njoroge', field: 'Default Time Zone', before: 'UTC+00:00', after: 'Africa/Nairobi (UTC+03:00)', approval: 'Self-service' },
];

const JURISDICTIONS = [
  { country: 'Kenya', regions: 'Nairobi, Mombasa, Kisumu, Nakuru', licence: 'LIC-KE-01', status: 'Authorised' },
  { country: 'Nigeria', regions: 'Lagos, Abuja, Port Harcourt', licence: 'LIC-NG-02', status: 'Authorised' },
  { country: 'Ghana', regions: 'Greater Accra, Ashanti', licence: 'LIC-GH-03', status: 'Renewal Due' },
  { country: 'Tanzania', regions: 'Dar es Salaam, Arusha', licence: 'LIC-TZ-04', status: 'Authorised' },
];

const BRAND_ACCENTS = [
  { id: 'bg-primary', label: 'BoldFi Blue' },
  { id: 'bg-emerald-600', label: 'Emerald' },
  { id: 'bg-indigo-600', label: 'Indigo' },
  { id: 'bg-slate-800', label: 'Slate' },
] as const;

export function OrganizationSettingsModule({
  activeRole,
  navigate,
}: {
  activeRole?: RoleId;
  navigate?: (path: string) => void;
}) {
  const canEdit = canAdminOrg(activeRole);
  const [tab, setTab] = useState<TabId>('overview');

  const [verifiedLegalName] = useState<string>(PARTNER_ORG.legalName);
  const [verifiedAddress] = useState('18 Waiyaki Way, Tower B, Fl 9, Nairobi, Kenya');
  const [verifiedTradingName] = useState('Apex Recovery Ltd');

  const [ownership, setOwnership] = useState(INITIAL_OWNERSHIP);
  const [branches, setBranches] = useState(INITIAL_BRANCHES);
  const [branchSearch, setBranchSearch] = useState('');
  const [contacts, setContacts] = useState(INITIAL_CONTACTS);
  const [licences, setLicences] = useState(INITIAL_LICENCES);
  const [banks, setBanks] = useState(INITIAL_BANKS);
  const [changes, setChanges] = useState(INITIAL_CHANGES);
  const [audit, setAudit] = useState(INITIAL_AUDIT);
  const [changeFilter, setChangeFilter] = useState('All');
  const [auditSearch, setAuditSearch] = useState('');
  const [selectedChange, setSelectedChange] = useState<ChangeRequestRow | null>(null);

  // Operational & workspace preferences
  const [tz, setTz] = useState('Africa/Nairobi');
  const [dateFormat, setDateFormat] = useState('DD MMM YYYY');
  const [language, setLanguage] = useState('English (UK)');
  const [currency, setCurrency] = useState('USD');
  const [hours, setHours] = useState('08:00 – 18:00 Mon–Fri');
  const [landingPage, setLandingPage] = useState('Dashboard & Overview');
  const [density, setDensity] = useState('Comfortable');
  const [compactKpis, setCompactKpis] = useState(false);
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [displayBrandName, setDisplayBrandName] = useState('Apex Recovery');
  const [brandAccent, setBrandAccent] = useState<string>('bg-primary');
  const [brandMonogram, setBrandMonogram] = useState('AR');
  const [savedNotice, setSavedNotice] = useState<string | null>(null);

  // Modals
  const [entityModalOpen, setEntityModalOpen] = useState(false);
  const [editField, setEditField] = useState('Trading Name');
  const [editValue, setEditValue] = useState('');
  const [editEvidence, setEditEvidence] = useState('corporate-extract-2026.pdf');
  const [editReason, setEditReason] = useState('');

  const [ownerModalOpen, setOwnerModalOpen] = useState(false);
  const [ownerName, setOwnerName] = useState('');
  const [ownerRole, setOwnerRole] = useState<'Shareholder' | 'Director' | 'UBO'>('Director');
  const [ownerPct, setOwnerPct] = useState('');
  const [ownerNat, setOwnerNat] = useState('Kenya');

  const [branchModalOpen, setBranchModalOpen] = useState(false);
  const [editingBranchId, setEditingBranchId] = useState<string | null>(null);
  const [branchName, setBranchName] = useState('');
  const [branchCity, setBranchCity] = useState('');
  const [branchCountry, setBranchCountry] = useState('Kenya');
  const [branchType, setBranchType] = useState<'Registered Office' | 'Operational Branch' | 'Field Office'>('Operational Branch');
  const [branchLead, setBranchLead] = useState('L. Njoroge');
  const [branchPhone, setBranchPhone] = useState('+254 20 555 0199');

  const [contactModalOpen, setContactModalOpen] = useState(false);
  const [editingContactId, setEditingContactId] = useState<string | null>(null);
  const [contactName, setContactName] = useState('');
  const [contactRole, setContactRole] = useState<ContactRow['designation']>('Operational');
  const [contactTitle, setContactTitle] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactPhone, setContactPhone] = useState('+254 700 000 000');

  const [licenceModalOpen, setLicenceModalOpen] = useState(false);
  const [renewingLicId, setRenewingLicId] = useState<string | null>(null);
  const [licName, setLicName] = useState('');
  const [licAuthority, setLicAuthority] = useState('');
  const [licCountry, setLicCountry] = useState('Kenya');
  const [licNo, setLicNo] = useState('');
  const [licExpiry, setLicExpiry] = useState('31 Dec 2028');
  const [licDoc, setLicDoc] = useState('renewal-certificate-2027.pdf');

  const [bankModalOpen, setBankModalOpen] = useState(false);
  const [bankName, setBankName] = useState('');
  const [bankLast4, setBankLast4] = useState('');
  const [bankSwift, setBankSwift] = useState('');
  const [bankCurrency, setBankCurrency] = useState('USD');
  const [bankPurpose, setBankPurpose] = useState('Commission Payouts');

  const [coverageModalOpen, setCoverageModalOpen] = useState(false);
  const [covCountry, setCovCountry] = useState('Uganda');
  const [covReason, setCovReason] = useState('');

  const pendingCount = changes.filter(c => c.status === 'Pending Review').length;
  const hasPendingFor = (field: string) =>
    changes.some(c => c.status === 'Pending Review' && c.field.toLowerCase().includes(field.toLowerCase()));
  const totalShareholdingPct = ownership.reduce((sum, o) => sum + o.ownershipPct, 0);

  const flashNotice = (msg: string) => {
    setSavedNotice(msg);
    setTimeout(() => setSavedNotice(null), 4000);
  };

  const pushAudit = (field: string, before: string, after: string, approval: string) => {
    setAudit(prev => [
      {
        id: `AUD-${502 + prev.length}`,
        timestamp: 'Just now',
        actor: activeRole === 'partner-admin' ? 'S. Wanjiku' : 'Operations User',
        field,
        before,
        after,
        approval,
      },
      ...prev,
    ]);
  };

  const handleSubmitEntityChange = () => {
    if (!editValue.trim()) return;
    const prevVal =
      editField === 'Legal Entity Name'
        ? verifiedLegalName
        : editField === 'Registered Address'
          ? verifiedAddress
          : verifiedTradingName;
    const id = `CHG-${105 + changes.length}`;
    setChanges(prev => [
      {
        id,
        field: editField,
        previousValue: prevVal,
        requestedValue: editValue.trim(),
        submittedBy: 'S. Wanjiku',
        submittedAt: '26 Dec 2026',
        evidence: editEvidence || 'supporting-document.pdf',
        status: 'Pending Review',
        note: editReason.trim() || 'Submitted for BoldFi KYB review. Previous verified value remains active.',
        reviewerComment: 'Queued for compliance validation.',
      },
      ...prev,
    ]);
    pushAudit(`${editField} Change Request`, prevVal, `${editValue.trim()} (Pending)`, 'Pending BoldFi');
    setEntityModalOpen(false);
    setEditValue('');
    setEditReason('');
    flashNotice(`Change request ${id} submitted. Verified value remains unchanged until approved.`);
  };

  const handleWithdrawChange = (id: string) => {
    setChanges(prev => prev.map(c => (c.id === id ? { ...c, status: 'Withdrawn' } : c)));
    if (selectedChange?.id === id) setSelectedChange({ ...selectedChange, status: 'Withdrawn' });
    pushAudit('Change Request Withdrawn', id, 'Withdrawn by partner', 'Self-service');
    flashNotice(`Change request ${id} withdrawn.`);
  };

  const handleAddOwner = () => {
    if (!ownerName.trim()) return;
    const pct = Number.parseFloat(ownerPct) || 0;
    setOwnership(prev => [
      ...prev,
      {
        id: `OWN-0${prev.length + 1}`,
        name: ownerName.trim(),
        role: ownerRole,
        ownershipPct: pct,
        nationality: ownerNat,
        verified: 'Pending Review',
      },
    ]);
    pushAudit('Ownership / Director Entry', '—', `${ownerName.trim()} (${ownerRole}, ${pct}%)`, 'Pending KYB');
    setOwnerModalOpen(false);
    setOwnerName('');
    setOwnerPct('');
    flashNotice('Ownership entry queued for KYB verification.');
  };

  const openEditBranch = (b: BranchRow) => {
    setEditingBranchId(b.id);
    setBranchName(b.name);
    setBranchCity(b.city);
    setBranchCountry(b.country);
    setBranchType(b.type);
    setBranchLead(b.lead);
    setBranchPhone(b.phone);
    setBranchModalOpen(true);
  };

  const handleSaveBranch = () => {
    if (!branchName.trim() || !branchCity.trim()) return;
    if (editingBranchId) {
      setBranches(prev =>
        prev.map(b =>
          b.id === editingBranchId
            ? { ...b, name: branchName.trim(), city: branchCity.trim(), country: branchCountry, type: branchType, lead: branchLead, phone: branchPhone }
            : b,
        ),
      );
      pushAudit('Branch Updated', editingBranchId, `${branchName.trim()} (${branchLead})`, 'Self-service');
      flashNotice(`Branch ${branchName.trim()} updated.`);
    } else {
      setBranches(prev => [
        ...prev,
        {
          id: `BRN-0${prev.length + 1}`,
          name: branchName.trim(),
          city: branchCity.trim(),
          country: branchCountry,
          type: branchType,
          lead: branchLead,
          phone: branchPhone,
          status: 'Active',
        },
      ]);
      pushAudit('Branch Added', '—', `${branchName.trim()}, ${branchCity.trim()}`, 'Self-service');
      flashNotice(`Branch ${branchName.trim()} added.`);
    }
    setBranchModalOpen(false);
    setEditingBranchId(null);
    setBranchName('');
    setBranchCity('');
  };

  const openEditContact = (c: ContactRow) => {
    setEditingContactId(c.id);
    setContactName(c.name);
    setContactRole(c.designation);
    setContactTitle(c.title);
    setContactEmail(c.email);
    setContactPhone(c.phone);
    setContactModalOpen(true);
  };

  const handleSaveContact = () => {
    if (!contactName.trim() || !contactEmail.trim()) return;
    if (editingContactId) {
      setContacts(prev =>
        prev.map(c =>
          c.id === editingContactId
            ? { ...c, name: contactName.trim(), designation: contactRole, title: contactTitle.trim() || c.title, email: contactEmail.trim(), phone: contactPhone }
            : c,
        ),
      );
      pushAudit('Contact Updated', editingContactId, contactName.trim(), 'Self-service');
      flashNotice(`Contact ${contactName.trim()} updated.`);
    } else {
      setContacts(prev => [
        ...prev,
        {
          id: `CNT-0${prev.length + 1}`,
          name: contactName.trim(),
          designation: contactRole,
          title: contactTitle.trim() || 'Representative',
          email: contactEmail.trim(),
          phone: contactPhone,
          primary: false,
        },
      ]);
      pushAudit('Contact Added', '—', `${contactName.trim()} (${contactRole})`, 'Self-service');
      flashNotice(`Contact ${contactName.trim()} added.`);
    }
    setContactModalOpen(false);
    setEditingContactId(null);
    setContactName('');
    setContactTitle('');
    setContactEmail('');
  };

  const handleRemoveContact = (id: string) => {
    const target = contacts.find(c => c.id === id);
    if (!target || target.primary) return;
    setContacts(prev => prev.filter(c => c.id !== id));
    pushAudit('Contact Removed', target.name, 'Removed', 'Self-service');
    flashNotice(`Removed contact ${target.name}.`);
  };

  const openRenewLicence = (l: LicenceRow) => {
    setRenewingLicId(l.id);
    setLicName(l.name);
    setLicAuthority(l.authority);
    setLicCountry(l.jurisdiction);
    setLicNo(`${l.licenceNo}-R`);
    setLicExpiry('28 Feb 2029');
    setLicDoc(`${l.id.toLowerCase()}-renewal.pdf`);
    setLicenceModalOpen(true);
  };

  const handleSaveLicence = () => {
    if (!licName.trim() || !licNo.trim()) return;
    if (renewingLicId) {
      setLicences(prev =>
        prev.map(l =>
          l.id === renewingLicId
            ? { ...l, licenceNo: licNo.trim(), expiry: licExpiry, document: licDoc, status: 'Pending Review' }
            : l,
        ),
      );
      pushAudit('Licence Renewal Submitted', renewingLicId, `${licNo.trim()} (exp ${licExpiry})`, 'Pending Review');
      flashNotice(`Renewal for ${licName.trim()} submitted for compliance validation.`);
    } else {
      setLicences(prev => [
        ...prev,
        {
          id: `LIC-${licCountry.slice(0, 2).toUpperCase()}-0${prev.length + 1}`,
          name: licName.trim(),
          authority: licAuthority.trim() || 'National Authority',
          jurisdiction: licCountry,
          licenceNo: licNo.trim(),
          expiry: licExpiry,
          document: licDoc,
          status: 'Pending Review',
        },
      ]);
      pushAudit('Licence Uploaded', '—', `${licName.trim()} (${licNo.trim()})`, 'Pending Review');
      flashNotice('New licence uploaded and submitted for compliance review.');
    }
    setLicenceModalOpen(false);
    setRenewingLicId(null);
    setLicName('');
    setLicAuthority('');
    setLicNo('');
  };

  const handleAddBank = () => {
    if (!bankName.trim() || bankLast4.trim().length < 4) return;
    const masked = `•••• •••• ${bankLast4.trim().slice(-4)}`;
    setBanks(prev => [
      ...prev,
      {
        id: `BNK-0${prev.length + 1}`,
        bank: bankName.trim(),
        beneficiary: verifiedLegalName,
        maskedAccount: masked,
        swift: bankSwift.trim().toUpperCase() || 'PENDING',
        currency: bankCurrency,
        purpose: bankPurpose,
        status: 'Pending Verification',
      },
    ]);
    setChanges(prev => [
      {
        id: `CHG-${105 + prev.length}`,
        field: 'New Payout Bank Account',
        previousValue: 'None',
        requestedValue: `${bankName.trim()} ${masked} (${bankCurrency})`,
        submittedBy: 'R. Adebayo',
        submittedAt: '26 Dec 2026',
        evidence: 'bank-letter-signed.pdf',
        status: 'Pending Review',
        note: 'Account remains ineligible for payouts until independent bank verification succeeds.',
        reviewerComment: 'Queued for treasury verification.',
      },
      ...prev,
    ]);
    pushAudit('Bank Account Added', '—', `${bankName.trim()} ${masked} (Pending)`, 'Pending BoldFi');
    setBankModalOpen(false);
    setBankName('');
    setBankLast4('');
    setBankSwift('');
    flashNotice('Bank account added. Payout eligibility stays blocked until verified.');
  };

  const handleRemovePendingBank = (id: string) => {
    const b = banks.find(x => x.id === id);
    if (!b || b.status === 'Verified') return;
    setBanks(prev => prev.filter(x => x.id !== id));
    pushAudit('Pending Bank Removed', `${b.bank} ${b.maskedAccount}`, 'Removed', 'Self-service');
    flashNotice('Removed unverified bank account submission.');
  };

  const visibleBranches = branches.filter(b => {
    const q = branchSearch.trim().toLowerCase();
    return !q || b.name.toLowerCase().includes(q) || b.city.toLowerCase().includes(q) || b.country.toLowerCase().includes(q);
  });

  const visibleChanges = changes.filter(c => changeFilter === 'All' || c.status === changeFilter);
  const visibleAudit = audit.filter(a => {
    const q = auditSearch.trim().toLowerCase();
    return !q || a.field.toLowerCase().includes(q) || a.actor.toLowerCase().includes(q) || a.after.toLowerCase().includes(q);
  });

  return (
    <div className={OVERVIEW_UI.shell}>
      <ModuleHero
        title="Organisation Profile & Settings"
        description="Maintain legal entity information, ownership & directors, branches, contacts, licences, verified bank accounts, jurisdictions, and operational workspace preferences."
        actions={
          <Button size="sm" className="h-8 gap-1.5 text-xs shadow-sm" disabled={!canEdit} onClick={() => setEntityModalOpen(true)}>
            <Pencil className="size-3.5" /> Submit Profile Update
          </Button>
        }
        notice={
          savedNotice ? (
            <div className="flex w-full items-center gap-2 text-xs text-success">
              <CheckCircle2 className="size-4 shrink-0" />
              <span>{savedNotice}</span>
            </div>
          ) : (
            <div className="flex w-full flex-wrap items-center justify-between gap-2 text-xs">
              <span className="text-muted-foreground">
                Material legal, ownership, and banking edits enter a verification queue and preserve previously verified values until approved.
              </span>
              <StatusPill status={`Partner ID: ${PARTNER_ORG.partnerId}`} tone="info" />
            </div>
          )
        }
      />

      <AdminControlBanner
        label="Organisation Settings · Self-Service & KYB Verification Controls"
        extraNotice={pendingCount > 0 ? `${pendingCount} pending review` : undefined}
        navigate={navigate}
      />

      <div className={OVERVIEW_UI.tabsShell}>
        <ModuleTabBar tabs={TABS} activeId={tab} onChange={setTab} layoutId="org-settings-tabs" />

        <div className={OVERVIEW_UI.tabBody}>
          {tab === 'overview' && (
            <>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                <KpiTile icon={ShieldCheck} label="Verification Status" value="Verified" note="KYB valid to Dec 2027" tone="success" />
                <KpiTile icon={MapPin} label="Active Branches" value={branches.filter(b => b.status === 'Active').length} note="Across 4 jurisdictions" tone="info" onClick={() => setTab('structure')} />
                <KpiTile icon={FileCheck2} label="Licences Tracked" value={licences.length} note={`${licences.filter(l => l.status === 'Expiring Soon').length} expiring soon`} tone="warning" onClick={() => setTab('licences')} />
                <KpiTile icon={Clock} label="Pending Changes" value={pendingCount} note="Verified values preserved" tone={pendingCount > 0 ? 'warning' : 'success'} onClick={() => setTab('changes')} />
              </div>

              <div className="grid gap-5 xl:grid-cols-3">
                <PanelCard icon={Building2} title="Verified Corporate Identity" description="Immutable partner identifier and currently verified legal record" className="xl:col-span-2">
                  <div className="grid gap-4 sm:grid-cols-2">
                    {[
                      { label: 'Partner ID (Immutable)', value: PARTNER_ORG.partnerId },
                      { label: 'Legal Entity Name', value: verifiedLegalName },
                      { label: 'Verified Trading Name', value: verifiedTradingName },
                      { label: 'Registration Number', value: PARTNER_ORG.regNumber },
                      { label: 'Entity Type', value: PARTNER_ORG.entityType },
                      { label: 'Incorporation Date', value: PARTNER_ORG.incorporationDate },
                      { label: 'Primary Jurisdiction', value: PARTNER_ORG.primaryJurisdiction },
                      { label: 'Registered Address', value: verifiedAddress },
                    ].map(item => (
                      <div key={item.label} className="rounded-xl border border-border/60 bg-background/60 p-3">
                        <p className="text-[10.5px] font-medium text-muted-foreground">{item.label}</p>
                        <p className="mt-0.5 text-xs font-semibold text-foreground">{item.value}</p>
                      </div>
                    ))}
                  </div>
                </PanelCard>

                <PanelCard icon={Settings2} title="Profile Completeness & Identity" description="Readiness across required verification pillars">
                  <div className="space-y-4">
                    {[
                      { label: 'Legal Entity & Registration', pct: 100 },
                      { label: 'Ownership & UBO Disclosures', pct: Math.min(100, Math.round(totalShareholdingPct)) },
                      { label: 'Licences & Renewals', pct: 86 },
                      { label: 'Banking & Payout Verification', pct: Math.round((banks.filter(b => b.status === 'Verified').length / banks.length) * 100) },
                    ].map(row => (
                      <div key={row.label} className="space-y-1.5">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-medium">{row.label}</span>
                          <span className="tabular-nums text-muted-foreground">{row.pct}%</span>
                        </div>
                        <Progress value={row.pct} className="h-2" />
                      </div>
                    ))}
                    <div className="mt-3 rounded-xl border border-border/60 bg-muted/40 p-3 text-xs">
                      <p className="text-[10.5px] font-medium text-muted-foreground">Approved Display Identity</p>
                      <div className="mt-2 flex items-center gap-2.5">
                        <div className={`grid size-9 place-items-center rounded-xl text-xs font-bold text-white ${brandAccent}`}>
                          {brandMonogram.slice(0, 2).toUpperCase()}
                        </div>
                        <div>
                          <p className="font-semibold">{displayBrandName}</p>
                          <p className="text-[11px] text-muted-foreground">Visible on partner notices & portal header</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </PanelCard>
              </div>
            </>
          )}

          {tab === 'entity' && (
            <div className="space-y-5">
              <PanelCard
                icon={Building2}
                title="Legal Entity Details"
                description="Regulated fields cannot be overwritten directly — edits create a reviewable change request."
                action={
                  <Button size="sm" variant="outline" className="h-8 gap-1.5 text-xs" disabled={!canEdit} onClick={() => setEntityModalOpen(true)}>
                    <Pencil className="size-3.5" /> Request Entity Update
                  </Button>
                }
              >
                <div className="grid gap-3 md:grid-cols-3">
                  {[
                    { k: 'Legal Entity Name', v: verifiedLegalName, pending: hasPendingFor('Legal Entity') },
                    { k: 'Trading Name (Active)', v: verifiedTradingName, pending: hasPendingFor('Trading Name') },
                    { k: 'Registered Office', v: verifiedAddress, pending: hasPendingFor('Registered Address') },
                  ].map(item => (
                    <div key={item.k} className="rounded-xl border border-border/60 bg-background/60 p-3.5">
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-[10.5px] text-muted-foreground">{item.k}</p>
                        <StatusPill status={item.pending ? 'Update Pending' : 'Verified'} tone={item.pending ? 'warning' : 'success'} />
                      </div>
                      <p className="mt-1.5 text-xs font-semibold">{item.v}</p>
                    </div>
                  ))}
                </div>
              </PanelCard>

              <div className="grid gap-5 xl:grid-cols-3">
                <PanelCard
                  icon={Users}
                  title="Ownership, Directors & UBO Register"
                  description="Shareholding structure, beneficial owners, and statutory directors"
                  className="xl:col-span-2"
                  action={
                    <Button size="sm" className="h-8 gap-1.5 text-xs" disabled={!canEdit} onClick={() => setOwnerModalOpen(true)}>
                      <Plus className="size-3.5" /> Add Stakeholder
                    </Button>
                  }
                >
                  <div className="overflow-x-auto">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Name</TableHead>
                          <TableHead>Capacity</TableHead>
                          <TableHead>Ownership %</TableHead>
                          <TableHead>Nationality</TableHead>
                          <TableHead>Verification</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {ownership.map(o => (
                          <TableRow key={o.id}>
                            <TableCell className="text-xs font-medium">{o.name}</TableCell>
                            <TableCell className="text-xs">{o.role}</TableCell>
                            <TableCell className="text-xs tabular-nums">{o.ownershipPct.toFixed(1)}%</TableCell>
                            <TableCell className="text-xs">{o.nationality}</TableCell>
                            <TableCell><StatusPill status={o.verified} /></TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                </PanelCard>

                <PanelCard icon={Building2} title="Control & Equity Structure" description={`Total declared shareholding: ${totalShareholdingPct.toFixed(1)}%`}>
                  <div className="space-y-3">
                    {ownership.filter(o => o.ownershipPct > 0).map(o => (
                      <div key={o.id} className="space-y-1 text-xs">
                        <div className="flex justify-between">
                          <span className="font-medium">{o.name}</span>
                          <span className="tabular-nums text-muted-foreground">{o.ownershipPct.toFixed(1)}%</span>
                        </div>
                        <Progress value={Math.min(100, o.ownershipPct)} className="h-2" />
                      </div>
                    ))}
                    <div className="pt-2">
                      <StatusPill
                        status={Math.abs(totalShareholdingPct - 100) < 0.1 ? '100% Equity Reconciled' : `Variance: ${(totalShareholdingPct - 100).toFixed(1)}%`}
                        tone={Math.abs(totalShareholdingPct - 100) < 0.1 ? 'success' : 'warning'}
                      />
                    </div>
                  </div>
                </PanelCard>
              </div>
            </div>
          )}

          {tab === 'structure' && (
            <div className="space-y-5">
              <PanelCard
                icon={MapPin}
                title="Branches & Offices"
                description="Registered headquarters, operational desks, and field hubs"
                action={
                  <div className="flex flex-wrap items-center gap-2">
                    <div className="relative">
                      <Search className="pointer-events-none absolute top-2 left-2.5 size-3.5 text-muted-foreground" />
                      <Input className="h-8 w-44 pl-8 text-xs" placeholder="Filter branches..." value={branchSearch} onChange={e => setBranchSearch(e.target.value)} />
                    </div>
                    <Button
                      size="sm"
                      className="h-8 gap-1.5 text-xs"
                      disabled={!canEdit}
                      onClick={() => {
                        setEditingBranchId(null);
                        setBranchName('');
                        setBranchCity('');
                        setBranchModalOpen(true);
                      }}
                    >
                      <Plus className="size-3.5" /> Add Branch
                    </Button>
                  </div>
                }
              >
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Branch</TableHead>
                        <TableHead>Location</TableHead>
                        <TableHead>Type</TableHead>
                        <TableHead>Branch Lead</TableHead>
                        <TableHead>Phone</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {visibleBranches.map(b => (
                        <TableRow key={b.id}>
                          <TableCell className="text-xs font-medium">{b.name}</TableCell>
                          <TableCell className="text-xs">{b.city}, {b.country}</TableCell>
                          <TableCell className="text-xs">{b.type}</TableCell>
                          <TableCell className="text-xs">{b.lead}</TableCell>
                          <TableCell className="text-xs tabular-nums">{b.phone}</TableCell>
                          <TableCell><StatusPill status={b.status} tone={b.status === 'Active' ? 'success' : 'neutral'} /></TableCell>
                          <TableCell className="text-right">
                            <div className="flex justify-end gap-1.5">
                              <Button size="xs" variant="ghost" disabled={!canEdit} onClick={() => openEditBranch(b)}>Edit</Button>
                              <Button
                                size="xs"
                                variant="outline"
                                disabled={!canEdit || b.type === 'Registered Office'}
                                onClick={() =>
                                  setBranches(prev =>
                                    prev.map(x => (x.id === b.id ? { ...x, status: x.status === 'Active' ? 'Inactive' : 'Active' } : x)),
                                  )
                                }
                              >
                                {b.status === 'Active' ? 'Deactivate' : 'Reactivate'}
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </PanelCard>

              <PanelCard
                icon={Users}
                title="Organisation Contact Directory"
                description="Designated operational, finance, compliance, and escalation contacts"
                action={
                  <Button
                    size="sm"
                    variant="outline"
                    className="h-8 gap-1.5 text-xs"
                    disabled={!canEdit}
                    onClick={() => {
                      setEditingContactId(null);
                      setContactName('');
                      setContactTitle('');
                      setContactEmail('');
                      setContactModalOpen(true);
                    }}
                  >
                    <Plus className="size-3.5" /> Add Contact
                  </Button>
                }
              >
                <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
                  {contacts.map(c => (
                    <Card key={c.id} className="glass-card rounded-xl border border-border/70 p-4 text-xs">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="font-semibold text-foreground">{c.name}</p>
                          <p className="text-[11px] text-muted-foreground">{c.title}</p>
                        </div>
                        <StatusPill status={c.primary ? 'Primary' : c.designation} tone={c.primary ? 'info' : 'neutral'} />
                      </div>
                      <p className="mt-3 text-[11px] text-muted-foreground">{c.email}</p>
                      <p className="mt-0.5 text-[11px] tabular-nums text-muted-foreground">{c.phone}</p>
                      {canEdit && (
                        <div className="mt-3 flex flex-wrap items-center gap-2">
                          <Button size="xs" variant="outline" onClick={() => openEditContact(c)}>Edit</Button>
                          {!c.primary && (
                            <>
                              <Button size="xs" variant="ghost" className="text-primary" onClick={() => setContacts(prev => prev.map(x => ({ ...x, primary: x.id === c.id })))}>
                                Set primary
                              </Button>
                              <Button size="xs" variant="ghost" className="text-destructive" onClick={() => handleRemoveContact(c.id)}>
                                <Trash2 className="size-3" />
                              </Button>
                            </>
                          )}
                        </div>
                      )}
                    </Card>
                  ))}
                </div>
              </PanelCard>
            </div>
          )}

          {tab === 'licences' && (
            <div className="space-y-5">
              <PanelCard
                icon={FileCheck2}
                title="Licences & Certifications"
                description="Regulatory collection permits, ISO certifications, and renewal timelines"
                action={
                  <Button
                    size="sm"
                    className="h-8 gap-1.5 text-xs"
                    disabled={!canEdit}
                    onClick={() => {
                      setRenewingLicId(null);
                      setLicName('');
                      setLicAuthority('');
                      setLicNo('');
                      setLicenceModalOpen(true);
                    }}
                  >
                    <Plus className="size-3.5" /> Upload New Licence
                  </Button>
                }
              >
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Licence / Certification</TableHead>
                        <TableHead>Issuing Authority</TableHead>
                        <TableHead>Jurisdiction</TableHead>
                        <TableHead>Number</TableHead>
                        <TableHead>Expiry</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead className="text-right">Action</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {licences.map(l => (
                        <TableRow key={l.id}>
                          <TableCell className="text-xs font-medium">
                            <p>{l.name}</p>
                            <p className="font-mono text-[10px] text-primary">{l.document}</p>
                          </TableCell>
                          <TableCell className="text-xs">{l.authority}</TableCell>
                          <TableCell className="text-xs">{l.jurisdiction}</TableCell>
                          <TableCell className="font-mono text-[11px]">{l.licenceNo}</TableCell>
                          <TableCell className="text-xs tabular-nums">{l.expiry}</TableCell>
                          <TableCell><StatusPill status={l.status} /></TableCell>
                          <TableCell className="text-right">
                            <Button size="xs" variant="outline" className="gap-1" disabled={!canEdit} onClick={() => openRenewLicence(l)}>
                              <RefreshCw className="size-3" /> Renew
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </PanelCard>

              <div className="grid gap-5 xl:grid-cols-2">
                <PanelCard
                  icon={Landmark}
                  title="Banking & Payout Profile"
                  description="Account numbers are masked. Newly added accounts cannot receive payouts until verified."
                  action={
                    <Button size="sm" variant="outline" className="h-8 gap-1.5 text-xs" disabled={!canEdit} onClick={() => setBankModalOpen(true)}>
                      <Plus className="size-3.5" /> Add Bank Account
                    </Button>
                  }
                >
                  <div className="space-y-2.5">
                    {banks.map(b => (
                      <div key={b.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border/60 bg-background/60 p-3.5 text-xs">
                        <div>
                          <p className="font-semibold">{b.bank} · {b.currency}</p>
                          <p className="font-mono text-[11px] text-muted-foreground">{b.maskedAccount} · SWIFT {b.swift} · {b.purpose}</p>
                          <p className="text-[10.5px] text-muted-foreground">Beneficiary: {b.beneficiary}</p>
                        </div>
                        <div className="flex flex-col items-end gap-1">
                          <StatusPill status={b.status} />
                          {b.status !== 'Verified' && (
                            <div className="flex items-center gap-2">
                              <span className="text-[10px] text-warning">Ineligible for payouts</span>
                              {canEdit && (
                                <Button size="xs" variant="ghost" className="h-6 px-1.5 text-destructive" onClick={() => handleRemovePendingBank(b.id)}>
                                  Cancel
                                </Button>
                              )}
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </PanelCard>

                <PanelCard
                  icon={Globe2}
                  title="Operating Jurisdictions"
                  description="Approved countries and regions linked to active licences"
                  action={
                    <Button size="sm" variant="outline" className="h-8 gap-1.5 text-xs" disabled={!canEdit} onClick={() => setCoverageModalOpen(true)}>
                      Request Coverage Change
                    </Button>
                  }
                >
                  <div className="space-y-2.5">
                    {JURISDICTIONS.map(j => (
                      <div key={j.country} className="flex flex-wrap items-start justify-between gap-2 rounded-xl border border-border/60 bg-background/60 p-3.5 text-xs">
                        <div>
                          <p className="font-semibold">{j.country}</p>
                          <p className="text-[11px] text-muted-foreground">{j.regions}</p>
                          <p className="mt-0.5 text-[10px] text-primary">Linked licence: {j.licence}</p>
                        </div>
                        <StatusPill status={j.status} tone={j.status === 'Authorised' ? 'success' : 'warning'} />
                      </div>
                    ))}
                  </div>
                </PanelCard>
              </div>
            </div>
          )}

          {tab === 'preferences' && (
            <div className="grid gap-5 xl:grid-cols-2">
              <PanelCard icon={Globe2} title="Operational Preferences" description="Defaults applied across partner workflows, notices, and reporting schedules">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <Label className="text-xs">Default Time Zone</Label>
                    <Select value={tz} onValueChange={setTz}>
                      <SelectTrigger className="h-9 text-xs"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Africa/Nairobi">Africa/Nairobi (UTC+03:00)</SelectItem>
                        <SelectItem value="Africa/Lagos">Africa/Lagos (UTC+01:00)</SelectItem>
                        <SelectItem value="Africa/Accra">Africa/Accra (UTC+00:00)</SelectItem>
                        <SelectItem value="UTC">UTC (Coordinated Universal)</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs">Date Format</Label>
                    <Select value={dateFormat} onValueChange={setDateFormat}>
                      <SelectTrigger className="h-9 text-xs"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="DD MMM YYYY">DD MMM YYYY (26 Dec 2026)</SelectItem>
                        <SelectItem value="YYYY-MM-DD">YYYY-MM-DD (2026-12-26)</SelectItem>
                        <SelectItem value="MM/DD/YYYY">MM/DD/YYYY (12/26/2026)</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs">Language / Locale</Label>
                    <Select value={language} onValueChange={setLanguage}>
                      <SelectTrigger className="h-9 text-xs"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="English (UK)">English (UK)</SelectItem>
                        <SelectItem value="English (US)">English (US)</SelectItem>
                        <SelectItem value="French">French</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs">Reporting Currency</Label>
                    <Select value={currency} onValueChange={setCurrency}>
                      <SelectTrigger className="h-9 text-xs"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="USD">USD ($)</SelectItem>
                        <SelectItem value="KES">KES (KSh)</SelectItem>
                        <SelectItem value="NGN">NGN (₦)</SelectItem>
                        <SelectItem value="GHS">GHS (GH₵)</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-1.5 sm:col-span-2">
                    <Label className="text-xs">Business Hours & Working Calendar</Label>
                    <Input className="h-9 text-xs" value={hours} onChange={e => setHours(e.target.value)} />
                  </div>
                </div>
                <div className="mt-4 flex justify-end">
                  <Button size="sm" className="h-8 text-xs" onClick={() => { pushAudit('Operational Preferences', 'Previous locale', `${tz} · ${currency}`, 'Self-service'); flashNotice('Operational preferences saved.'); }}>
                    Save Preferences
                  </Button>
                </div>
              </PanelCard>

              <PanelCard icon={SlidersHorizontal} title="Workspace Personalisation & Branding" description="Control default view density, landing route, and partner-facing identity">
                <div className="space-y-4">
                  <div className="grid gap-3 sm:grid-cols-3">
                    <div className="space-y-1.5 sm:col-span-2">
                      <Label className="text-xs">Partner Display Name</Label>
                      <Input className="h-9 text-xs" value={displayBrandName} onChange={e => setDisplayBrandName(e.target.value)} />
                    </div>
                    <div className="space-y-1.5">
                      <Label className="text-xs">Logo Monogram</Label>
                      <Input className="h-9 text-xs uppercase" maxLength={2} value={brandMonogram} onChange={e => setBrandMonogram(e.target.value)} />
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs text-muted-foreground">Brand Accent:</span>
                    {BRAND_ACCENTS.map(a => (
                      <button
                        key={a.id}
                        type="button"
                        onClick={() => setBrandAccent(a.id)}
                        className={`flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] ${brandAccent === a.id ? 'border-primary font-semibold' : 'border-border/70'}`}
                      >
                        <span className={`size-2.5 rounded-full ${a.id}`} />
                        {a.label}
                      </button>
                    ))}
                  </div>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-1.5">
                      <Label className="text-xs">Default Landing Page</Label>
                      <Select value={landingPage} onValueChange={setLandingPage}>
                        <SelectTrigger className="h-9 text-xs"><SelectValue /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Dashboard & Overview">Dashboard & Overview</SelectItem>
                          <SelectItem value="Recovery Case Management">Recovery Case Management</SelectItem>
                          <SelectItem value="Notifications Centre">Notifications Centre</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-1.5">
                      <Label className="text-xs">Table Density</Label>
                      <Select value={density} onValueChange={setDensity}>
                        <SelectTrigger className="h-9 text-xs"><SelectValue /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Comfortable">Comfortable</SelectItem>
                          <SelectItem value="Compact">Compact</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <div className="flex items-center justify-between rounded-xl border border-border/60 bg-background/60 p-3">
                    <div>
                      <p className="text-xs font-medium">Compact KPI Strip</p>
                      <p className="text-[11px] text-muted-foreground">Display condensed metric headers across operational pages</p>
                    </div>
                    <Switch checked={compactKpis} onCheckedChange={setCompactKpis} />
                  </div>
                  <div className="flex items-center justify-between rounded-xl border border-border/60 bg-background/60 p-3">
                    <div>
                      <p className="text-xs font-medium">Auto-refresh operational feeds</p>
                      <p className="text-[11px] text-muted-foreground">Refresh queue counts every 60 seconds</p>
                    </div>
                    <Switch checked={autoRefresh} onCheckedChange={setAutoRefresh} />
                  </div>
                  <div className="flex justify-end gap-2">
                    <Button size="sm" variant="outline" className="h-8 text-xs" onClick={() => { setLandingPage('Dashboard & Overview'); setDensity('Comfortable'); setCompactKpis(false); setAutoRefresh(true); setBrandAccent('bg-primary'); flashNotice('Workspace personalisation reset to defaults.'); }}>
                      Reset Defaults
                    </Button>
                    <Button size="sm" className="h-8 text-xs" onClick={() => flashNotice('Workspace personalisation applied.')}>
                      Save Personalisation
                    </Button>
                  </div>
                </div>
              </PanelCard>
            </div>
          )}

          {tab === 'changes' && (
            <div className="space-y-5">
              <PanelCard
                icon={Clock}
                title="Profile Change Requests"
                description="Click any request to inspect reviewer comments, evidence, and full before/after diff."
                action={
                  <Select value={changeFilter} onValueChange={setChangeFilter}>
                    <SelectTrigger className="h-8 w-36 text-xs"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="All">All Status</SelectItem>
                      <SelectItem value="Pending Review">Pending Review</SelectItem>
                      <SelectItem value="Approved">Approved</SelectItem>
                      <SelectItem value="Withdrawn">Withdrawn</SelectItem>
                    </SelectContent>
                  </Select>
                }
              >
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Request</TableHead>
                        <TableHead>Field</TableHead>
                        <TableHead>Current Verified</TableHead>
                        <TableHead>Requested Value</TableHead>
                        <TableHead>Evidence</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead className="text-right">Action</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {visibleChanges.map(c => (
                        <TableRow key={c.id} className="cursor-pointer hover:bg-muted/40" onClick={() => setSelectedChange(c)}>
                          <TableCell className="font-mono text-[11px] font-medium">{c.id}</TableCell>
                          <TableCell className="text-xs font-medium">{c.field}</TableCell>
                          <TableCell className="text-xs text-muted-foreground">{c.previousValue}</TableCell>
                          <TableCell className="text-xs font-medium">{c.requestedValue}</TableCell>
                          <TableCell className="text-[11px] text-primary">{c.evidence}</TableCell>
                          <TableCell><StatusPill status={c.status} /></TableCell>
                          <TableCell className="text-right">
                            {c.status === 'Pending Review' && canEdit ? (
                              <Button size="xs" variant="outline" onClick={e => { e.stopPropagation(); handleWithdrawChange(c.id); }}>
                                Withdraw
                              </Button>
                            ) : (
                              <span className="text-[11px] text-muted-foreground">{c.submittedAt}</span>
                            )}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </PanelCard>

              <PanelCard
                icon={History}
                title="Profile Audit History"
                description="Before/after change ledger with actor and approval attribution"
                action={
                  <div className="flex flex-wrap items-center gap-2">
                    <div className="relative">
                      <Search className="pointer-events-none absolute top-2 left-2.5 size-3.5 text-muted-foreground" />
                      <Input className="h-8 w-44 pl-8 text-xs" placeholder="Search audit log..." value={auditSearch} onChange={e => setAuditSearch(e.target.value)} />
                    </div>
                    <Button
                      size="sm"
                      variant="outline"
                      className="h-8 gap-1.5 text-xs"
                      onClick={() =>
                        downloadCsv(
                          'organisation-audit-history.csv',
                          ['Audit ID', 'Timestamp', 'Actor', 'Field', 'Before', 'After', 'Approval'],
                          visibleAudit.map(a => [a.id, a.timestamp, a.actor, a.field, a.before, a.after, a.approval]),
                        )
                      }
                    >
                      <Download className="size-3.5" /> Export CSV
                    </Button>
                  </div>
                }
              >
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>ID</TableHead>
                        <TableHead>Timestamp</TableHead>
                        <TableHead>Actor</TableHead>
                        <TableHead>Field</TableHead>
                        <TableHead>Before</TableHead>
                        <TableHead>After</TableHead>
                        <TableHead>Approval</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {visibleAudit.map(a => (
                        <TableRow key={a.id}>
                          <TableCell className="font-mono text-[11px]">{a.id}</TableCell>
                          <TableCell className="text-xs tabular-nums">{a.timestamp}</TableCell>
                          <TableCell className="text-xs font-medium">{a.actor}</TableCell>
                          <TableCell className="text-xs">{a.field}</TableCell>
                          <TableCell className="text-xs text-muted-foreground">{a.before}</TableCell>
                          <TableCell className="text-xs">{a.after}</TableCell>
                          <TableCell><StatusPill status={a.approval} /></TableCell>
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

      {/* Change Request Detail Sheet */}
      <Sheet open={!!selectedChange} onOpenChange={open => !open && setSelectedChange(null)}>
        <SheetContent className="w-full sm:max-w-md">
          {selectedChange && (
            <>
              <SheetHeader>
                <SheetTitle className="text-base">{selectedChange.id} — {selectedChange.field}</SheetTitle>
                <SheetDescription>Submitted by {selectedChange.submittedBy} on {selectedChange.submittedAt}</SheetDescription>
              </SheetHeader>
              <div className="mt-5 space-y-3 text-xs">
                <StatusPill status={selectedChange.status} />
                <div className="rounded-xl border border-border/60 bg-background/60 p-3">
                  <p className="text-[10.5px] text-muted-foreground">Active Verified Value (Preserved)</p>
                  <p className="mt-0.5 font-medium">{selectedChange.previousValue}</p>
                </div>
                <div className="rounded-xl border border-primary/30 bg-primary/[0.04] p-3">
                  <p className="text-[10.5px] text-primary">Requested New Value</p>
                  <p className="mt-0.5 font-semibold">{selectedChange.requestedValue}</p>
                </div>
                <div className="rounded-xl border border-border/60 bg-muted/40 p-3 space-y-1">
                  <p><span className="font-semibold">Evidence:</span> {selectedChange.evidence}</p>
                  <p><span className="font-semibold">Submission Note:</span> {selectedChange.note}</p>
                  {selectedChange.reviewerComment && (
                    <p><span className="font-semibold">Reviewer Comment:</span> {selectedChange.reviewerComment}</p>
                  )}
                </div>
                {selectedChange.status === 'Pending Review' && canEdit && (
                  <Button size="sm" variant="outline" onClick={() => handleWithdrawChange(selectedChange.id)}>
                    Withdraw Request
                  </Button>
                )}
              </div>
            </>
          )}
        </SheetContent>
      </Sheet>

      {/* Submit Entity Change Request Modal */}
      <Dialog open={entityModalOpen} onOpenChange={setEntityModalOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-base">Submit Profile Change Request</DialogTitle>
            <DialogDescription className="text-xs">Existing verified values remain active until BoldFi approves your submission.</DialogDescription>
          </DialogHeader>
          <div className="space-y-3 py-1">
            <div className="space-y-1.5">
              <Label className="text-xs">Field to Update</Label>
              <Select value={editField} onValueChange={setEditField}>
                <SelectTrigger className="h-9 text-xs"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="Legal Entity Name">Legal Entity Name</SelectItem>
                  <SelectItem value="Trading Name">Trading Name</SelectItem>
                  <SelectItem value="Registered Address">Registered Address</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5"><Label className="text-xs">Requested New Value</Label><Input className="h-9 text-xs" value={editValue} onChange={e => setEditValue(e.target.value)} placeholder="Enter proposed value" /></div>
            <div className="space-y-1.5"><Label className="text-xs">Supporting Evidence Reference</Label><Input className="h-9 text-xs" value={editEvidence} onChange={e => setEditEvidence(e.target.value)} /></div>
            <div className="space-y-1.5"><Label className="text-xs">Rationale</Label><Textarea rows={3} className="text-xs" value={editReason} onChange={e => setEditReason(e.target.value)} placeholder="Briefly explain the change for reviewers" /></div>
          </div>
          <DialogFooter>
            <Button size="sm" variant="outline" onClick={() => setEntityModalOpen(false)}>Cancel</Button>
            <Button size="sm" onClick={handleSubmitEntityChange}>Submit for Verification</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Add Owner / Director */}
      <Dialog open={ownerModalOpen} onOpenChange={setOwnerModalOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-base">Add Stakeholder / Director</DialogTitle>
            <DialogDescription className="text-xs">New ownership and director records require KYB verification.</DialogDescription>
          </DialogHeader>
          <div className="space-y-3 py-1">
            <div className="space-y-1.5"><Label className="text-xs">Full Name / Entity</Label><Input className="h-9 text-xs" value={ownerName} onChange={e => setOwnerName(e.target.value)} /></div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label className="text-xs">Capacity</Label>
                <Select value={ownerRole} onValueChange={v => setOwnerRole(v as ShareholderRow['role'])}>
                  <SelectTrigger className="h-9 text-xs"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Shareholder">Shareholder</SelectItem>
                    <SelectItem value="Director">Director</SelectItem>
                    <SelectItem value="UBO">UBO</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5"><Label className="text-xs">Ownership %</Label><Input className="h-9 text-xs" type="number" step="0.5" placeholder="e.g. 5.0" value={ownerPct} onChange={e => setOwnerPct(e.target.value)} /></div>
            </div>
            <div className="space-y-1.5"><Label className="text-xs">Nationality / Jurisdiction</Label><Input className="h-9 text-xs" value={ownerNat} onChange={e => setOwnerNat(e.target.value)} /></div>
          </div>
          <DialogFooter>
            <Button size="sm" variant="outline" onClick={() => setOwnerModalOpen(false)}>Cancel</Button>
            <Button size="sm" onClick={handleAddOwner}>Submit Entry</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Add / Edit Branch */}
      <Dialog open={branchModalOpen} onOpenChange={setBranchModalOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-base">{editingBranchId ? 'Edit Branch / Office' : 'Add Branch / Office'}</DialogTitle>
            <DialogDescription className="text-xs">Maintain operational branch details and local leads.</DialogDescription>
          </DialogHeader>
          <div className="space-y-3 py-1">
            <div className="space-y-1.5"><Label className="text-xs">Branch Name</Label><Input className="h-9 text-xs" value={branchName} onChange={e => setBranchName(e.target.value)} /></div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5"><Label className="text-xs">City</Label><Input className="h-9 text-xs" value={branchCity} onChange={e => setBranchCity(e.target.value)} /></div>
              <div className="space-y-1.5"><Label className="text-xs">Country</Label><Input className="h-9 text-xs" value={branchCountry} onChange={e => setBranchCountry(e.target.value)} /></div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label className="text-xs">Office Type</Label>
                <Select value={branchType} onValueChange={v => setBranchType(v as BranchRow['type'])}>
                  <SelectTrigger className="h-9 text-xs"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Registered Office">Registered Office</SelectItem>
                    <SelectItem value="Operational Branch">Operational Branch</SelectItem>
                    <SelectItem value="Field Office">Field Office</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5"><Label className="text-xs">Branch Lead</Label><Input className="h-9 text-xs" value={branchLead} onChange={e => setBranchLead(e.target.value)} /></div>
            </div>
            <div className="space-y-1.5"><Label className="text-xs">Phone</Label><Input className="h-9 text-xs" value={branchPhone} onChange={e => setBranchPhone(e.target.value)} /></div>
          </div>
          <DialogFooter>
            <Button size="sm" variant="outline" onClick={() => setBranchModalOpen(false)}>Cancel</Button>
            <Button size="sm" onClick={handleSaveBranch}>{editingBranchId ? 'Save Changes' : 'Add Branch'}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Add / Edit Contact */}
      <Dialog open={contactModalOpen} onOpenChange={setContactModalOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-base">{editingContactId ? 'Edit Organisation Contact' : 'Add Organisation Contact'}</DialogTitle>
            <DialogDescription className="text-xs">Designate a contact for operational, finance, or compliance coordination.</DialogDescription>
          </DialogHeader>
          <div className="space-y-3 py-1">
            <div className="space-y-1.5"><Label className="text-xs">Full Name</Label><Input className="h-9 text-xs" value={contactName} onChange={e => setContactName(e.target.value)} /></div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label className="text-xs">Responsibility</Label>
                <Select value={contactRole} onValueChange={v => setContactRole(v as ContactRow['designation'])}>
                  <SelectTrigger className="h-9 text-xs"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Operational">Operational</SelectItem>
                    <SelectItem value="Finance">Finance</SelectItem>
                    <SelectItem value="Compliance">Compliance</SelectItem>
                    <SelectItem value="Escalation">Escalation</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5"><Label className="text-xs">Title</Label><Input className="h-9 text-xs" value={contactTitle} onChange={e => setContactTitle(e.target.value)} /></div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5"><Label className="text-xs">Corporate Email</Label><Input className="h-9 text-xs" type="email" value={contactEmail} onChange={e => setContactEmail(e.target.value)} /></div>
              <div className="space-y-1.5"><Label className="text-xs">Phone</Label><Input className="h-9 text-xs" value={contactPhone} onChange={e => setContactPhone(e.target.value)} /></div>
            </div>
          </div>
          <DialogFooter>
            <Button size="sm" variant="outline" onClick={() => setContactModalOpen(false)}>Cancel</Button>
            <Button size="sm" onClick={handleSaveContact}>Save Contact</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Upload / Renew Licence */}
      <Dialog open={licenceModalOpen} onOpenChange={setLicenceModalOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-base">{renewingLicId ? `Renew Licence (${renewingLicId})` : 'Upload New Licence'}</DialogTitle>
            <DialogDescription className="text-xs">Submitted permits are routed to compliance for validation.</DialogDescription>
          </DialogHeader>
          <div className="space-y-3 py-1">
            <div className="space-y-1.5"><Label className="text-xs">Licence / Certification Name</Label><Input className="h-9 text-xs" value={licName} onChange={e => setLicName(e.target.value)} /></div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5"><Label className="text-xs">Issuing Authority</Label><Input className="h-9 text-xs" value={licAuthority} onChange={e => setLicAuthority(e.target.value)} /></div>
              <div className="space-y-1.5"><Label className="text-xs">Jurisdiction</Label><Input className="h-9 text-xs" value={licCountry} onChange={e => setLicCountry(e.target.value)} /></div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5"><Label className="text-xs">Licence Number</Label><Input className="h-9 text-xs" value={licNo} onChange={e => setLicNo(e.target.value)} /></div>
              <div className="space-y-1.5"><Label className="text-xs">Expiry Date</Label><Input className="h-9 text-xs" value={licExpiry} onChange={e => setLicExpiry(e.target.value)} /></div>
            </div>
            <div className="space-y-1.5"><Label className="text-xs">Certificate File Reference</Label><Input className="h-9 text-xs" value={licDoc} onChange={e => setLicDoc(e.target.value)} /></div>
          </div>
          <DialogFooter>
            <Button size="sm" variant="outline" onClick={() => setLicenceModalOpen(false)}>Cancel</Button>
            <Button size="sm" onClick={handleSaveLicence}>Submit for Review</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Add Bank Account */}
      <Dialog open={bankModalOpen} onOpenChange={setBankModalOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-base">Add Payout Bank Account</DialogTitle>
            <DialogDescription className="text-xs">New accounts remain inactive for payouts until BoldFi completes verification.</DialogDescription>
          </DialogHeader>
          <div className="space-y-3 py-1">
            <div className="space-y-1.5"><Label className="text-xs">Bank Name</Label><Input className="h-9 text-xs" value={bankName} onChange={e => setBankName(e.target.value)} placeholder="e.g. Absa Bank Kenya" /></div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5"><Label className="text-xs">Last 4 Digits</Label><Input className="h-9 text-xs" maxLength={4} value={bankLast4} onChange={e => setBankLast4(e.target.value.replace(/\D/g, ''))} placeholder="4821" /></div>
              <div className="space-y-1.5"><Label className="text-xs">SWIFT / BIC</Label><Input className="h-9 text-xs uppercase" value={bankSwift} onChange={e => setBankSwift(e.target.value)} placeholder="BARCKENX" /></div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label className="text-xs">Currency</Label>
                <Select value={bankCurrency} onValueChange={setBankCurrency}>
                  <SelectTrigger className="h-9 text-xs"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="USD">USD</SelectItem>
                    <SelectItem value="KES">KES</SelectItem>
                    <SelectItem value="NGN">NGN</SelectItem>
                    <SelectItem value="GHS">GHS</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5"><Label className="text-xs">Purpose</Label><Input className="h-9 text-xs" value={bankPurpose} onChange={e => setBankPurpose(e.target.value)} /></div>
            </div>
          </div>
          <DialogFooter>
            <Button size="sm" variant="outline" onClick={() => setBankModalOpen(false)}>Cancel</Button>
            <Button size="sm" onClick={handleAddBank}>Submit Account</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Coverage Expansion Request */}
      <Dialog open={coverageModalOpen} onOpenChange={setCoverageModalOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-base">Request Jurisdiction Coverage Change</DialogTitle>
            <DialogDescription className="text-xs">Coverage expansion requires licence evidence and BoldFi approval.</DialogDescription>
          </DialogHeader>
          <div className="space-y-3 py-1">
            <div className="space-y-1.5"><Label className="text-xs">Target Country / Jurisdiction</Label><Input className="h-9 text-xs" value={covCountry} onChange={e => setCovCountry(e.target.value)} /></div>
            <div className="space-y-1.5"><Label className="text-xs">Operational Readiness & Licence Notes</Label><Textarea rows={3} className="text-xs" value={covReason} onChange={e => setCovReason(e.target.value)} /></div>
          </div>
          <DialogFooter>
            <Button size="sm" variant="outline" onClick={() => setCoverageModalOpen(false)}>Cancel</Button>
            <Button
              size="sm"
              onClick={() => {
                if (!covCountry.trim()) return;
                setChanges(prev => [
                  {
                    id: `CHG-${105 + prev.length}`,
                    field: 'Jurisdiction Coverage Expansion',
                    previousValue: 'KE, NG, GH, TZ',
                    requestedValue: `Add ${covCountry.trim()}`,
                    submittedBy: 'S. Wanjiku',
                    submittedAt: '26 Dec 2026',
                    evidence: 'jurisdiction-readiness-pack.pdf',
                    status: 'Pending Review',
                    note: covReason.trim() || 'Expansion request submitted for licensing review.',
                    reviewerComment: 'Queued for regional compliance check.',
                  },
                  ...prev,
                ]);
                setCoverageModalOpen(false);
                setCovReason('');
                flashNotice(`Coverage change request submitted for ${covCountry.trim()}.`);
              }}
            >
              Submit Request
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
