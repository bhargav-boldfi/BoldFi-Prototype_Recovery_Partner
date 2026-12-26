import { useMemo, useState } from 'react';
import { toast } from 'sonner';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  AlertTriangle,
  CalendarClock,
  CheckCircle2,
  FileText,
  LayoutDashboard,
  Mail,
  MessageSquare,
  Phone,
  Plus,
  Send,
  ShieldAlert,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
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
  isReadOnlyRole,
  makeAuditEvent,
  type AuditEventRecord,
} from '../group-c/group-c-data';
import {
  KpiTile,
  ModuleHero,
  ModuleTabBar,
  OVERVIEW_UI,
  PanelCard,
  StatusPill,
} from '../kit';
import { CaseContextStrip, getCaseAndMandate } from './group-d-data';

type DecTabId = 'overview' | 'contacts' | 'workspace' | 'composer' | 'responses' | 'compliance';

const DEC_TABS = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'contacts', label: 'Contacts', icon: Users },
  { id: 'workspace', label: 'Timeline & Follow-ups', icon: MessageSquare },
  { id: 'composer', label: 'Composer & Templates', icon: Mail },
  { id: 'responses', label: 'Responses & Approvals', icon: CheckCircle2 },
  { id: 'compliance', label: 'Compliance & Audit', icon: ShieldCheck },
] as const;

const RESPONSE_TYPES = [
  'Debtor acknowledgement',
  'Payment intention',
  'Payment dispute',
  'Liability dispute',
  'Request for supporting documents',
  'Request for additional time',
  'Settlement interest',
  'Refusal to pay',
  'Insolvency or financial distress declaration',
];

const CHANNELS = [
  { name: 'Email', permitted: true, hours: '08:00–18:00 local', note: 'Tracked delivery & reply log' },
  { name: 'Telephone', permitted: true, hours: '08:30–17:00 local', note: 'Recording notice required where applicable' },
  { name: 'Approved Messaging', permitted: true, hours: '09:00–17:00 local', note: 'Pre-approved templates only' },
  { name: 'Physical Correspondence', permitted: true, hours: 'Business days', note: 'Courier POD & scan required' },
  { name: 'In-person Meetings', permitted: true, hours: 'Scheduled window', note: 'Minutes & attendees logged' },
  { name: 'Legal Correspondence', permitted: false, hours: 'Counsel controlled', note: 'Requires separate legal authority' },
];

const ENGAGEMENT_FUNNEL = [
  { stage: 'Assigned', count: 48 },
  { stage: 'Attempted', count: 42 },
  { stage: 'Contacted', count: 31 },
  { stage: 'Responded', count: 22 },
  { stage: 'Committed', count: 14 },
  { stage: 'Escalated', count: 6 },
];

const CHANNEL_MIX = [
  { name: 'Email', value: 46, color: 'var(--chart-1)' },
  { name: 'Telephone', value: 28, color: 'var(--chart-2)' },
  { name: 'Messaging', value: 14, color: 'var(--chart-3)' },
  { name: 'Physical', value: 8, color: 'var(--chart-4)' },
  { name: 'Meetings', value: 4, color: 'var(--chart-5)' },
];

interface ContactPerson {
  id: string;
  caseId: string;
  name: string;
  designation: string;
  department: string;
  email: string;
  phone: string;
  altPhone: string;
  address: string;
  preferredChannel: string;
  verificationStatus: 'Verified' | 'Unverified' | 'Pending Review';
  verificationMethod: string;
  verifiedBy: string;
  lastVerified: string;
  restriction: string;
  remarks: string;
}

interface CommTemplate {
  id: string;
  name: string;
  category: string;
  version: string;
  jurisdiction: string;
  language: string;
  owner: string;
  effectiveDate: string;
  expiryDate: string;
  requiresApproval: boolean;
  usageRestrictions: string;
  subject: string;
  body: string;
  status: 'Approved' | 'Draft';
}

interface CommRecord {
  id: string;
  caseId: string;
  channel: string;
  category: string;
  recipient: string;
  subject: string;
  templateVersion: string;
  date: string;
  outcome: string;
  deliveryStatus: 'Delivered' | 'Pending Approval' | 'Scheduled' | 'No Response' | 'Dispute Raised' | 'Bounced';
  actor: string;
  notes: string;
}

interface ResponseRecord {
  id: string;
  caseId: string;
  contact: string;
  channel: string;
  date: string;
  classification: string;
  summary: string;
  nextAction: string;
  evidenceRef: string;
  status: 'Action Required' | 'Routed to Collections' | 'Routed to Disputes' | 'Closed';
}

interface FollowUpTask {
  id: string;
  caseId: string;
  contact: string;
  channel: string;
  dueDate: string;
  priority: 'Critical' | 'High' | 'Medium';
  owner: string;
  purpose: string;
  status: 'Scheduled' | 'Overdue' | 'Completed';
}

interface ComplaintItem {
  id: string;
  caseId: string;
  category: string;
  raisedBy: string;
  date: string;
  detail: string;
  status: 'Open — Compliance Review' | 'Resolved';
}

const INITIAL_CONTACTS: ContactPerson[] = [
  { id: 'CNT-101', caseId: 'RC-2026-0124', name: 'M. Chebet', designation: 'Chief Financial Officer', department: 'Finance', email: 'm.chebet@riftvalleyagro.co.ke', phone: '+254 722 418 900', altPhone: '+254 20 551 200', address: 'Naivasha Industrial Corridor, Depot 4', preferredChannel: 'Email', verificationStatus: 'Verified', verificationMethod: 'Corporate CR12 + Callback', verifiedBy: 'M. Phiri', lastVerified: '2026-12-22', restriction: 'Business hours 08:30–17:00 EAT', remarks: 'Responsive to email statements.' },
  { id: 'CNT-102', caseId: 'RC-2026-0124', name: 'J. Kariuki', designation: 'Managing Director', department: 'Management', email: 'j.kariuki@riftvalleyagro.co.ke', phone: '+254 720 311 408', altPhone: '—', address: 'Plot 14, Kenyatta Ave, Nakuru', preferredChannel: 'Telephone', verificationStatus: 'Verified', verificationMethod: 'Registry Match + Signed PO', verifiedBy: 'M. Phiri', lastVerified: '2026-12-18', restriction: 'Formal legal notices copy counsel', remarks: 'Final signatory on restructuring.' },
  { id: 'CNT-103', caseId: 'RC-2026-0129', name: 'O. Adewale', designation: 'Accounts Payable Lead', department: 'Accounts Payable', email: 'ap@savannahfreight.ng', phone: '+234 803 551 0912', altPhone: '+234 1 882 9104', address: 'Apapa Industrial Layout, Lagos', preferredChannel: 'Email', verificationStatus: 'Verified', verificationMethod: 'Bank Transfer Advice', verifiedBy: 'T. Balogun', lastVerified: '2026-12-20', restriction: 'None', remarks: 'Sends instalment proof copies.' },
  { id: 'CNT-104', caseId: 'RC-2026-0134', name: 'K. Boateng', designation: 'Managing Director', department: 'Management', email: 'cfo@accraportlogistics.gh', phone: '+233 24 881 0294', altPhone: '—', address: 'Tema Port Berth 4 Annex', preferredChannel: 'Email', verificationStatus: 'Unverified', verificationMethod: 'Pending callback', verifiedBy: '—', lastVerified: 'Pending', restriction: 'Legal counsel must be copied', remarks: 'Disputed demurrage offset.' },
  { id: 'CNT-105', caseId: 'RC-2026-0141', name: 'B. Mwamba', designation: 'Director', department: 'Management', email: 'accounts@zambezicement.zm', phone: '+260 97 441 8820', altPhone: '—', address: 'Lumumba Road, Lusaka', preferredChannel: 'Telephone', verificationStatus: 'Pending Review', verificationMethod: 'PACRA pending', verifiedBy: '—', lastVerified: 'Pending', restriction: 'Verify ownership before call', remarks: 'Partial payment acknowledged.' },
];

const INITIAL_TEMPLATES: CommTemplate[] = [
  { id: 'TPL-01', name: 'Initial Engagement Notice', category: 'Initial engagement', version: 'v2.4', jurisdiction: 'Multi-jurisdiction', language: 'English', owner: 'Compliance Desk', effectiveDate: '2026-06-01', expiryDate: '2027-06-01', requiresApproval: false, usageRestrictions: 'Standard collections only', subject: 'Recovery Notice — {{Case_Reference}} / {{DRR_Reference}}', body: 'Dear {{Debtor_Legal_Name}},\n\n{{Recovery_Partner_Name}} has been authorised to engage regarding overdue receivable {{DRR_Reference}} in the amount of {{Currency}} {{Outstanding_Amount}} (originally due {{Due_Date}}).\n\nPlease quote reference {{Payment_Reference}} and confirm settlement timing within 5 business days.', status: 'Approved' },
  { id: 'TPL-02', name: 'Payment Reminder (Overdue)', category: 'Payment reminder', version: 'v1.8', jurisdiction: 'Kenya / Nigeria / Ghana', language: 'English', owner: 'Collections Lead', effectiveDate: '2026-07-15', expiryDate: '2027-07-15', requiresApproval: false, usageRestrictions: 'Max 2 reminders per 7 days', subject: 'Payment Reminder — Outstanding Balance {{Currency}} {{Outstanding_Amount}}', body: 'Dear {{Debtor_Legal_Name}},\n\nThis is a courtesy reminder that {{Currency}} {{Outstanding_Amount}} remains outstanding under case {{Case_Reference}} ({{DRR_Reference}}). Kindly confirm transfer status or contact our collections desk.', status: 'Approved' },
  { id: 'TPL-03', name: 'Pre-Legal Formal Demand Warning', category: 'Formal demand communication', version: 'v3.1', jurisdiction: 'Kenya', language: 'English', owner: 'Legal Ops', effectiveDate: '2026-09-01', expiryDate: '2027-09-01', requiresApproval: true, usageRestrictions: 'Requires manager approval & counsel copy', subject: 'Formal Pre-Legal Demand — {{Case_Reference}} ({{DRR_Reference}})', body: 'Dear {{Debtor_Legal_Name}},\n\nUnless full verified payment of {{Currency}} {{Outstanding_Amount}} or an approved restructuring proposal is received within 7 business days, this matter may be escalated for authorised legal review under mandate {{Case_Reference}}.', status: 'Approved' },
  { id: 'TPL-04', name: 'Settlement Proposal Cover Note', category: 'Settlement proposal communication', version: 'v1.2', jurisdiction: 'Multi-jurisdiction', language: 'English', owner: 'Settlements & Legal', effectiveDate: '2026-08-01', expiryDate: '2027-08-01', requiresApproval: true, usageRestrictions: 'Attach approved proposal terms only', subject: 'Authorised Settlement Proposal — {{Case_Reference}}', body: 'Dear {{Debtor_Legal_Name}},\n\nWithout prejudice, please find enclosed the approved settlement terms for {{DRR_Reference}} issued by {{Recovery_Partner_Name}}. This offer remains valid subject to timely acceptance and execution.', status: 'Approved' },
];

const INITIAL_COMMS: CommRecord[] = [
  { id: 'COM-901', caseId: 'RC-2026-0124', channel: 'Email', category: 'Payment reminder', recipient: 'M. Chebet', subject: 'Payment Reminder — Outstanding Balance USD 393,400', templateVersion: 'v1.8', date: '2026-12-23 10:15 UTC', outcome: 'Debtor responded requesting 30-day review', deliveryStatus: 'Delivered', actor: 'A. Kamara', notes: 'Follow-up scheduled with CFO office.' },
  { id: 'COM-902', caseId: 'RC-2026-0124', channel: 'Email', category: 'Formal demand communication', recipient: 'J. Kariuki', subject: 'Formal Pre-Legal Demand — RC-2026-0124 (DRR-88210)', templateVersion: 'v3.1', date: '2026-12-25 14:40 UTC', outcome: 'Awaiting partner sign-off', deliveryStatus: 'Pending Approval', actor: 'L. Njoroge', notes: 'Copy counsel upon release.' },
  { id: 'COM-903', caseId: 'RC-2026-0129', channel: 'Telephone', category: 'Payment commitment confirmation', recipient: 'O. Adewale', subject: 'Outbound Call — Tranche #2 Transfer Confirmation', templateVersion: 'Manual Log', date: '2026-12-24 09:20 UTC', outcome: 'Confirmed tranche #2 bank slip dispatched', deliveryStatus: 'Delivered', actor: 'T. Balogun', notes: 'Logged 6-minute call; requested MT103 copy.' },
  { id: 'COM-904', caseId: 'RC-2026-0134', channel: 'Email', category: 'Outstanding payment notification', recipient: 'K. Boateng', subject: 'Recovery Notice — RC-2026-0134 / DRR-88409', templateVersion: 'v2.4', date: '2026-12-20 11:00 UTC', outcome: 'Debtor raised $48K demurrage offset', deliveryStatus: 'Dispute Raised', actor: 'K. Mensah', notes: 'Routed to dispute review.' },
];

const INITIAL_RESPONSES: ResponseRecord[] = [
  { id: 'RSP-301', caseId: 'RC-2026-0124', contact: 'M. Chebet', channel: 'Email', date: '2026-12-23', classification: 'Settlement interest', summary: 'Requested instalment flexibility over 4 monthly tranches.', nextAction: 'Create settlement request in Negotiations & Settlements', evidenceRef: 'DOC-0174', status: 'Action Required' },
  { id: 'RSP-302', caseId: 'RC-2026-0134', contact: 'K. Boateng', channel: 'Email', date: '2026-12-21', classification: 'Payment dispute', summary: 'Disputed $48,000 demurrage portion pending Tema Port logs.', nextAction: 'Log dispute evidence and pause demand step', evidenceRef: 'DOC-0130', status: 'Routed to Disputes' },
];

const INITIAL_FOLLOWUPS: FollowUpTask[] = [
  { id: 'FUP-101', caseId: 'RC-2026-0124', contact: 'M. Chebet', channel: 'Telephone', dueDate: '2026-12-27', priority: 'Critical', owner: 'A. Kamara', purpose: 'Confirm response to draft instalment schedule', status: 'Scheduled' },
  { id: 'FUP-102', caseId: 'RC-2026-0148', contact: 'Warehouse Lead', channel: 'Physical Correspondence', dueDate: '2026-12-24', priority: 'Critical', owner: 'D. Ochieng', purpose: 'Repeat outreach after missed call attempts', status: 'Overdue' },
  { id: 'FUP-103', caseId: 'RC-2026-0129', contact: 'O. Adewale', channel: 'Email', dueDate: '2026-12-29', priority: 'High', owner: 'T. Balogun', purpose: 'Request SWIFT MT103 for instalment #2', status: 'Scheduled' },
];

export function DebtorEngagementModule({
  activeRole,
  navigate,
}: {
  activeRole?: RoleId;
  navigate?: (path: string) => void;
}) {
  const readOnly = isReadOnlyRole(activeRole);
  const [activeTab, setActiveTab] = useState<DecTabId>('overview');
  const [selectedCaseId, setSelectedCaseId] = useState('RC-2026-0124');
  const [contacts, setContacts] = useState(INITIAL_CONTACTS);
  const [comms, setComms] = useState(INITIAL_COMMS);
  const [responses, setResponses] = useState(INITIAL_RESPONSES);
  const [followups, setFollowups] = useState(INITIAL_FOLLOWUPS);
  const [complaints, setComplaints] = useState<ComplaintItem[]>([
    { id: 'CMP-101', caseId: 'RC-2026-0148', category: 'Contact Hours Query', raisedBy: 'Mombasa Grain Traders', date: '2026-12-19', detail: 'Debtor requested outreach restricted to mornings EAT.', status: 'Open — Compliance Review' },
  ]);
  const [auditLog, setAuditLog] = useState<AuditEventRecord[]>([
    makeAuditEvent({ actor: 'L. Njoroge', module: 'Debtor Engagement', action: 'Communication Submitted for Approval', reference: 'COM-902', newValue: 'Pending Approval', detail: 'Formal pre-legal demand draft queued for manager sign-off.' }),
    makeAuditEvent({ actor: 'M. Phiri', module: 'Debtor Engagement', action: 'Contact Verified', reference: 'CNT-101', previousValue: 'Unverified', newValue: 'Verified', detail: 'Confirmed CFO phone & email via CR12 + callback.' }),
  ]);

  // Drawers & Dialogs
  const [selectedContact, setSelectedContact] = useState<ContactPerson | null>(null);
  const [logOpen, setLogOpen] = useState(false);
  const [responseOpen, setResponseOpen] = useState(false);
  const [contactOpen, setContactOpen] = useState(false);
  const [followupOpen, setFollowupOpen] = useState(false);
  const [complaintOpen, setComplaintOpen] = useState(false);

  // Composer state
  const [tplId, setTplId] = useState(INITIAL_TEMPLATES[0].id);
  const [compChannel, setCompChannel] = useState('Email');
  const [compRecipient, setCompRecipient] = useState('M. Chebet');
  const [compExtraNote, setCompExtraNote] = useState('');

  // Modal forms
  const [lgChannel, setLgChannel] = useState('Telephone');
  const [lgOutcome, setLgOutcome] = useState('Successfully contacted');
  const [lgNotes, setLgNotes] = useState('');
  const [rsClass, setRsClass] = useState(RESPONSE_TYPES[1]);
  const [rsSummary, setRsSummary] = useState('');
  const [rsAction, setRsAction] = useState('');
  const [ctName, setCtName] = useState('');
  const [ctRole, setCtRole] = useState('Accounts Payable Lead');
  const [ctEmail, setCtEmail] = useState('');
  const [ctPhone, setCtPhone] = useState('');
  const [fuPurpose, setFuPurpose] = useState('');
  const [fuDue, setFuDue] = useState('2027-01-03');
  const [cmpDetail, setCmpDetail] = useState('');

  const { caseItem, mandate } = getCaseAndMandate(selectedCaseId);
  const caseContacts = useMemo(() => contacts.filter(c => c.caseId === selectedCaseId), [contacts, selectedCaseId]);
  const caseComms = useMemo(() => comms.filter(c => c.caseId === selectedCaseId), [comms, selectedCaseId]);
  const caseResponses = useMemo(() => responses.filter(r => r.caseId === selectedCaseId), [responses, selectedCaseId]);
  const activeTemplate = INITIAL_TEMPLATES.find(t => t.id === tplId) ?? INITIAL_TEMPLATES[0];

  const fillPlaceholders = (text: string) =>
    text
      .replaceAll('{{Debtor_Legal_Name}}', caseItem.debtor)
      .replaceAll('{{Case_Reference}}', caseItem.id)
      .replaceAll('{{DRR_Reference}}', caseItem.drrId)
      .replaceAll('{{Outstanding_Amount}}', (caseItem.principalUsd + caseItem.accruedUsd - caseItem.recoveredUsd).toLocaleString())
      .replaceAll('{{Currency}}', caseItem.currency)
      .replaceAll('{{Due_Date}}', caseItem.dueDate)
      .replaceAll('{{Payment_Reference}}', `${caseItem.id}-PAY`)
      .replaceAll('{{Recovery_Partner_Name}}', 'Apex Recovery Partners Ltd');

  const pushAudit = (action: string, ref: string, detail: string, prev?: string, next?: string) => {
    setAuditLog(prevLog => [
      makeAuditEvent({ role: activeRole, module: 'Debtor Engagement', action, reference: ref, previousValue: prev, newValue: next, detail }),
      ...prevLog,
    ]);
  };

  const handleDispatchCommunication = () => {
    const channelRule = CHANNELS.find(c => c.name === compChannel);
    if (channelRule && !channelRule.permitted) {
      toast.error(`${compChannel} requires separate legal authority under ${mandate.id}.`);
      return;
    }
    const id = `COM-${Math.floor(910 + Math.random() * 89)}`;
    const status: CommRecord['deliveryStatus'] = activeTemplate.requiresApproval ? 'Pending Approval' : 'Delivered';
    setComms(prev => [
      { id, caseId: selectedCaseId, channel: compChannel, category: activeTemplate.category, recipient: compRecipient, subject: fillPlaceholders(activeTemplate.subject), templateVersion: activeTemplate.version, date: new Date().toISOString().replace('T', ' ').slice(0, 16) + ' UTC', outcome: activeTemplate.requiresApproval ? 'Routed to approval queue' : 'Dispatched via approved template', deliveryStatus: status, actor: 'S. Wanjiku', notes: compExtraNote.trim() || 'Generated from approved template library.' },
      ...prev,
    ]);
    pushAudit(activeTemplate.requiresApproval ? 'Communication Queued' : 'Communication Dispatched', id, `${activeTemplate.name} (${activeTemplate.version}) via ${compChannel}.`, undefined, status);
    setCompExtraNote('');
    toast.success(activeTemplate.requiresApproval ? `${id} submitted for approval.` : `${id} dispatched and logged.`);
  };

  const pendingApprovals = comms.filter(c => c.deliveryStatus === 'Pending Approval');
  const unverifiedCount = contacts.filter(c => c.verificationStatus !== 'Verified').length;
  const overdueFollowups = followups.filter(f => f.status === 'Overdue').length;

  return (
    <div className={OVERVIEW_UI.shell}>
      <ModuleHero
        title="Debtor Engagement & Communication"
        description="Engagement command dashboard, debtor contact directory, approved template composer, multi-channel outreach timeline, follow-up scheduler, response routing, and conduct compliance."
        actions={
          <>
            <Button size="sm" variant="outline" className="h-8 gap-1.5 bg-background/80 text-xs" disabled={readOnly} onClick={() => setFollowupOpen(true)}>
              <CalendarClock className="size-3.5" /> Schedule Follow-up
            </Button>
            <Button size="sm" className="h-8 gap-1.5 text-xs shadow-sm" disabled={readOnly} onClick={() => setLogOpen(true)}>
              <Phone className="size-3.5" /> Log Attempt
            </Button>
          </>
        }
        notice={
          <div className="flex items-start gap-2.5 text-xs text-muted-foreground">
            <ShieldCheck className="mt-0.5 size-4 shrink-0 text-primary" />
            <p className="leading-relaxed">
              <span className="font-semibold text-foreground">Mandate-Bound Communication:</span> Every message checks contact verification, permitted hours, jurisdictional channel rules, and preserves template version history.
            </p>
          </div>
        }
      />

      <CaseContextStrip selectedCaseId={selectedCaseId} onCaseChange={setSelectedCaseId} navigate={navigate} />

      <div className={OVERVIEW_UI.tabsShell}>
        <ModuleTabBar tabs={DEC_TABS} activeId={activeTab} onChange={setActiveTab} layoutId="dec-tab-pill" />

        <div className={OVERVIEW_UI.tabBody}>
          {/* ============ OVERVIEW TAB ============ */}
          {activeTab === 'overview' && (
            <div className="flex flex-col gap-5">
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-8">
                <KpiTile icon={Users} label="Assigned Debtors" value="48" note="42 contacted MTD" tone="info" />
                <KpiTile icon={MessageSquare} label="Communications" value={comms.length} note={`${caseComms.length} on ${caseItem.id}`} tone="info" />
                <KpiTile icon={CheckCircle2} label="Contact Rate" value="65%" note="31 of 48 reached" tone="success" />
                <KpiTile icon={Mail} label="Pending Approvals" value={pendingApprovals.length} note="Demand / notice queue" tone={pendingApprovals.length ? 'warning' : 'success'} />
                <KpiTile icon={CalendarClock} label="Overdue Follow-ups" value={overdueFollowups} note="SLA intervention req." tone={overdueFollowups ? 'danger' : 'success'} />
                <KpiTile icon={AlertTriangle} label="Unverified Contacts" value={unverifiedCount} note="Flagged before send" tone={unverifiedCount ? 'warning' : 'success'} />
                <KpiTile icon={Send} label="Responses Logged" value={responses.length} note="Routed to queues" tone="success" />
                <KpiTile icon={ShieldAlert} label="Open Complaints" value={complaints.filter(c => c.status.includes('Open')).length} note="Compliance review" tone="warning" />
              </div>

              <div className="grid gap-5 lg:grid-cols-2">
                <PanelCard icon={MessageSquare} title="Engagement Funnel" description="Portfolio progression from assignment to commitment or escalation">
                  <div className="h-60 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={ENGAGEMENT_FUNNEL} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
                        <XAxis dataKey="stage" tick={{ fontSize: 11 }} />
                        <YAxis allowDecimals={false} tick={{ fontSize: 10 }} />
                        <Tooltip />
                        <Bar dataKey="count" name="Cases" fill="var(--chart-1)" radius={[6, 6, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </PanelCard>

                <PanelCard icon={Mail} title="Channel Mix (%)" description="Share of logged communications across permitted channels">
                  <div className="grid h-60 grid-cols-1 items-center gap-3 sm:grid-cols-2">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie data={CHANNEL_MIX} dataKey="value" nameKey="name" innerRadius={46} outerRadius={74} paddingAngle={3}>
                          {CHANNEL_MIX.map(e => <Cell key={e.name} fill={e.color} />)}
                        </Pie>
                        <Tooltip formatter={v => `${v}%`} />
                      </PieChart>
                    </ResponsiveContainer>
                    <div className="space-y-2 text-xs">
                      {CHANNEL_MIX.map(e => (
                        <div key={e.name} className="space-y-1">
                          <div className="flex justify-between">
                            <span className="flex items-center gap-2"><span className="size-2 rounded-full" style={{ backgroundColor: e.color }} />{e.name}</span>
                            <span className="font-semibold tabular-nums">{e.value}%</span>
                          </div>
                          <Progress value={e.value} className="h-1" />
                        </div>
                      ))}
                    </div>
                  </div>
                </PanelCard>
              </div>

              <div className="grid gap-5 lg:grid-cols-2">
                <PanelCard icon={CalendarClock} title="Action Queue — Overdue & Pending Follow-ups" description="Immediate outreach tasks requiring officer action">
                  <div className="space-y-2">
                    {followups.slice(0, 3).map(f => (
                      <div key={f.id} className="flex items-center justify-between gap-2 rounded-xl border border-border/60 bg-background/60 p-3 text-xs">
                        <div>
                          <p className="font-semibold"><span className="font-mono text-primary">{f.caseId}</span> · {f.purpose}</p>
                          <p className="text-[10.5px] text-muted-foreground">{f.contact} · {f.channel} · Due {f.dueDate} ({f.owner})</p>
                        </div>
                        <StatusPill status={f.status} />
                      </div>
                    ))}
                  </div>
                </PanelCard>

                <PanelCard icon={Send} title="Quick Operational Actions" description="Jump directly to key engagement workflows">
                  <div className="grid grid-cols-2 gap-2.5">
                    <Button variant="outline" size="sm" className="h-11 justify-start gap-2 text-xs" onClick={() => setActiveTab('composer')}>
                      <Mail className="size-4 text-primary" /> Compose from Template
                    </Button>
                    <Button variant="outline" size="sm" className="h-11 justify-start gap-2 text-xs" onClick={() => setResponseOpen(true)}>
                      <CheckCircle2 className="size-4 text-success" /> Register Response
                    </Button>
                    <Button variant="outline" size="sm" className="h-11 justify-start gap-2 text-xs" onClick={() => setActiveTab('contacts')}>
                      <Users className="size-4 text-primary" /> Verify Contacts ({unverifiedCount})
                    </Button>
                    <Button variant="outline" size="sm" className="h-11 justify-start gap-2 text-xs" onClick={() => setActiveTab('responses')}>
                      <AlertTriangle className="size-4 text-warning" /> Approval Queue ({pendingApprovals.length})
                    </Button>
                  </div>
                </PanelCard>
              </div>
            </div>
          )}

          {/* ============ CONTACTS TAB ============ */}
          {activeTab === 'contacts' && (
            <PanelCard
              icon={Users}
              title="Debtor Contact Directory"
              description="Click any contact to inspect verification details, alternate numbers, restrictions, and history"
              action={
                <Button size="xs" disabled={readOnly} onClick={() => setContactOpen(true)} className="gap-1">
                  <Plus className="size-3" /> Add Contact
                </Button>
              }
              bodyClassName="p-0"
            >
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Contact Person</TableHead>
                      <TableHead>Department</TableHead>
                      <TableHead>Email / Telephone</TableHead>
                      <TableHead>Preferred</TableHead>
                      <TableHead>Restrictions</TableHead>
                      <TableHead>Verification</TableHead>
                      <TableHead className="text-right">Action</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {caseContacts.map(ct => (
                      <TableRow key={ct.id}>
                        <TableCell>
                          <button type="button" onClick={() => setSelectedContact(ct)} className="text-left hover:underline">
                            <p className="text-xs font-semibold text-primary">{ct.name}</p>
                            <p className="text-[10.5px] text-muted-foreground">{ct.designation}</p>
                          </button>
                        </TableCell>
                        <TableCell className="text-xs">{ct.department}</TableCell>
                        <TableCell className="text-xs"><p>{ct.email}</p><p className="text-[10.5px] text-muted-foreground">{ct.phone}</p></TableCell>
                        <TableCell className="text-xs">{ct.preferredChannel}</TableCell>
                        <TableCell className="text-xs text-muted-foreground">{ct.restriction}</TableCell>
                        <TableCell><StatusPill status={ct.verificationStatus} /></TableCell>
                        <TableCell className="text-right"><Button size="xs" variant="outline" onClick={() => setSelectedContact(ct)}>Details</Button></TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </PanelCard>
          )}

          {/* ============ TIMELINE & FOLLOW-UPS TAB ============ */}
          {activeTab === 'workspace' && (
            <div className="grid gap-5 xl:grid-cols-3">
              <PanelCard icon={MessageSquare} title={`Engagement Timeline — ${caseItem.id}`} description="Unified history across all permitted channels" className="xl:col-span-2" bodyClassName="p-0">
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Ref / Date</TableHead>
                        <TableHead>Channel / Category</TableHead>
                        <TableHead>Recipient</TableHead>
                        <TableHead>Outcome</TableHead>
                        <TableHead>Status</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {caseComms.map(c => (
                        <TableRow key={c.id}>
                          <TableCell><p className="font-mono text-xs font-semibold text-primary">{c.id}</p><p className="text-[10.5px] text-muted-foreground">{c.date}</p></TableCell>
                          <TableCell><p className="text-xs font-medium">{c.channel}</p><p className="text-[10.5px] text-muted-foreground">{c.category} · {c.templateVersion}</p></TableCell>
                          <TableCell className="text-xs">{c.recipient}</TableCell>
                          <TableCell className="max-w-xs text-xs text-muted-foreground">{c.outcome}</TableCell>
                          <TableCell><StatusPill status={c.deliveryStatus} /></TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </PanelCard>

              <PanelCard
                icon={CalendarClock}
                title="Follow-up Scheduler"
                description="Scheduled outreach & overdue tasks"
                action={<Button size="xs" disabled={readOnly} onClick={() => setFollowupOpen(true)}><Plus className="size-3" /></Button>}
              >
                <div className="space-y-2.5">
                  {followups.map(f => (
                    <div key={f.id} className="space-y-1.5 rounded-xl border border-border/60 bg-background/60 p-3 text-xs">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono font-semibold text-primary">{f.caseId}</span>
                        <StatusPill status={f.status} />
                      </div>
                      <p className="font-medium">{f.purpose}</p>
                      <p className="text-[10.5px] text-muted-foreground">{f.contact} · Due {f.dueDate} · {f.owner}</p>
                      {f.status !== 'Completed' && !readOnly && (
                        <Button size="xs" variant="ghost" onClick={() => {
                          setFollowups(prev => prev.map(x => (x.id === f.id ? { ...x, status: 'Completed' } : x)));
                          toast.success(`Follow-up ${f.id} marked completed.`);
                        }}>Mark done</Button>
                      )}
                    </div>
                  ))}
                </div>
              </PanelCard>
            </div>
          )}

          {/* ============ COMPOSER & TEMPLATES TAB ============ */}
          {activeTab === 'composer' && (
            <div className="flex flex-col gap-5">
              <div className="grid gap-5 xl:grid-cols-3">
                <PanelCard icon={Mail} title="Communication Composer" description="Auto-populates approved template placeholders" className="xl:col-span-2">
                  <div className="space-y-4">
                    <div className="grid gap-3 sm:grid-cols-3">
                      <div className="space-y-1"><Label className="text-xs">Approved Template</Label><Select value={tplId} onValueChange={setTplId}><SelectTrigger className="h-9 text-xs"><SelectValue /></SelectTrigger><SelectContent>{INITIAL_TEMPLATES.map(t => <SelectItem key={t.id} value={t.id} className="text-xs">{t.name} ({t.version})</SelectItem>)}</SelectContent></Select></div>
                      <div className="space-y-1"><Label className="text-xs">Channel</Label><Select value={compChannel} onValueChange={setCompChannel}><SelectTrigger className="h-9 text-xs"><SelectValue /></SelectTrigger><SelectContent>{CHANNELS.map(c => <SelectItem key={c.name} value={c.name} className="text-xs">{c.name}{c.permitted ? '' : ' (Restricted)'}</SelectItem>)}</SelectContent></Select></div>
                      <div className="space-y-1"><Label className="text-xs">Recipient</Label><Select value={compRecipient} onValueChange={setCompRecipient}><SelectTrigger className="h-9 text-xs"><SelectValue /></SelectTrigger><SelectContent>{(caseContacts.length ? caseContacts : contacts.slice(0, 2)).map(c => <SelectItem key={c.id} value={c.name} className="text-xs">{c.name} ({c.verificationStatus})</SelectItem>)}</SelectContent></Select></div>
                    </div>
                    <div className="rounded-xl border border-border/70 bg-background/70 p-4 text-xs">
                      <p className="font-semibold">Subject: {fillPlaceholders(activeTemplate.subject)}</p>
                      <p className="mt-2 whitespace-pre-line leading-relaxed text-muted-foreground">{fillPlaceholders(activeTemplate.body)}</p>
                    </div>
                    <Textarea value={compExtraNote} onChange={e => setCompExtraNote(e.target.value)} rows={2} placeholder="Optional dispatch remarks…" className="text-xs" />
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-[11px] text-muted-foreground">Owner: {activeTemplate.owner} · {activeTemplate.usageRestrictions}</span>
                      <Button size="sm" disabled={readOnly} className="gap-1.5" onClick={handleDispatchCommunication}>
                        <Send className="size-3.5" /> {activeTemplate.requiresApproval ? 'Submit for Approval' : 'Dispatch'}
                      </Button>
                    </div>
                  </div>
                </PanelCard>

                <PanelCard icon={FileText} title="Channel Policy" description={`Rules active for ${caseItem.jurisdiction}`}>
                  <div className="space-y-2 text-xs">
                    {CHANNELS.map(ch => (
                      <div key={ch.name} className="flex items-start justify-between gap-2 rounded-xl border border-border/60 bg-background/60 p-2.5">
                        <div><p className="font-medium">{ch.name}</p><p className="text-[10.5px] text-muted-foreground">{ch.hours} · {ch.note}</p></div>
                        <StatusPill status={ch.permitted ? 'Permitted' : 'Restricted'} tone={ch.permitted ? 'success' : 'violet'} />
                      </div>
                    ))}
                  </div>
                </PanelCard>
              </div>

              <PanelCard icon={FileText} title="Approved Template Library" description="Versioned templates with effective dates, jurisdiction coverage, and usage restrictions" bodyClassName="p-0">
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Template / Version</TableHead>
                        <TableHead>Category</TableHead>
                        <TableHead>Jurisdiction / Language</TableHead>
                        <TableHead>Validity</TableHead>
                        <TableHead>Restrictions</TableHead>
                        <TableHead>Status</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {INITIAL_TEMPLATES.map(t => (
                        <TableRow key={t.id} className="cursor-pointer" onClick={() => setTplId(t.id)}>
                          <TableCell><p className="text-xs font-semibold text-primary">{t.name}</p><p className="font-mono text-[10.5px] text-muted-foreground">{t.id} · {t.version}</p></TableCell>
                          <TableCell className="text-xs">{t.category}</TableCell>
                          <TableCell className="text-xs">{t.jurisdiction} · {t.language}</TableCell>
                          <TableCell className="text-[11px] tabular-nums">{t.effectiveDate} → {t.expiryDate}</TableCell>
                          <TableCell className="text-xs text-muted-foreground">{t.usageRestrictions}</TableCell>
                          <TableCell><StatusPill status={t.status} /></TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </PanelCard>
            </div>
          )}

          {/* ============ RESPONSES & APPROVALS TAB ============ */}
          {activeTab === 'responses' && (
            <div className="grid gap-5 xl:grid-cols-2">
              <PanelCard icon={CheckCircle2} title="Communication Approval Queue" description="Maker-checker release review for demand & settlement notices">
                <div className="space-y-2.5">
                  {pendingApprovals.map(p => (
                    <div key={p.id} className="space-y-2 rounded-xl border border-warning/25 bg-warning/[0.05] p-3.5 text-xs">
                      <div className="flex items-center justify-between"><span className="font-mono font-semibold text-primary">{p.id} · {p.caseId}</span><StatusPill status={p.deliveryStatus} /></div>
                      <p className="font-medium">{p.subject}</p>
                      <p className="text-[11px] text-muted-foreground">To {p.recipient} · Prepared by {p.actor} ({p.templateVersion})</p>
                      {!readOnly && (
                        <div className="flex gap-2">
                          <Button size="xs" onClick={() => { setComms(prev => prev.map(x => (x.id === p.id ? { ...x, deliveryStatus: 'Delivered', outcome: 'Approved and dispatched' } : x))); pushAudit('Communication Approved', p.id, `Released ${p.subject}.`, 'Pending Approval', 'Delivered'); toast.success(`${p.id} approved and dispatched.`); }}>Approve &amp; Dispatch</Button>
                          <Button size="xs" variant="outline" onClick={() => { setComms(prev => prev.map(x => (x.id === p.id ? { ...x, deliveryStatus: 'No Response', outcome: 'Returned for revision' } : x))); toast.info(`${p.id} returned.`); }}>Return</Button>
                        </div>
                      )}
                    </div>
                  ))}
                  {pendingApprovals.length === 0 && <p className="py-6 text-center text-xs text-muted-foreground">Approval queue clear.</p>}
                </div>
              </PanelCard>

              <PanelCard icon={MessageSquare} title="Debtor Responses" description="Classified statements with evidence links & next actions" action={<Button size="xs" disabled={readOnly} onClick={() => setResponseOpen(true)}><Plus className="size-3" /> Register</Button>}>
                <div className="space-y-2.5">
                  {caseResponses.map(r => (
                    <div key={r.id} className="space-y-1.5 rounded-xl border border-border/60 bg-background/60 p-3.5 text-xs">
                      <div className="flex items-center justify-between gap-2"><span className="font-semibold">{r.classification}</span><StatusPill status={r.status} /></div>
                      <p className="text-muted-foreground">{r.summary}</p>
                      <p className="text-[11px] font-medium text-primary">Next: {r.nextAction}</p>
                      <p className="text-[10.5px] text-muted-foreground">{r.contact} · Evidence {r.evidenceRef} · {r.date}</p>
                    </div>
                  ))}
                </div>
              </PanelCard>
            </div>
          )}

          {/* ============ COMPLIANCE & AUDIT TAB ============ */}
          {activeTab === 'compliance' && (
            <div className="grid gap-5 xl:grid-cols-2">
              <PanelCard icon={ShieldAlert} title="Conduct Complaints & Restrictions" description="Log debtor communication complaints and honour restricted-contact windows" action={<Button size="xs" variant="outline" disabled={readOnly} onClick={() => setComplaintOpen(true)}><Plus className="size-3" /> Log Complaint</Button>}>
                <div className="space-y-2.5">
                  {complaints.map(c => (
                    <div key={c.id} className="space-y-1 rounded-xl border border-warning/25 bg-warning/[0.05] p-3 text-xs">
                      <div className="flex justify-between"><span className="font-semibold">{c.id} · {c.category}</span><StatusPill status={c.status} /></div>
                      <p className="text-muted-foreground">{c.detail}</p>
                      <p className="text-[10.5px] text-muted-foreground">{c.raisedBy} ({c.caseId}) · {c.date}</p>
                    </div>
                  ))}
                </div>
              </PanelCard>

              <PanelCard icon={ShieldCheck} title="Communication Audit Trail" description="Retains template version, authority checks, and user attribution">
                <div className="space-y-2">
                  {auditLog.map(a => (
                    <div key={a.id} className="rounded-xl border border-border/60 bg-background/60 p-3 text-xs">
                      <div className="flex justify-between gap-2"><span className="font-semibold">{a.action} · <span className="font-mono text-primary">{a.reference}</span></span><span className="font-mono text-[10px] text-muted-foreground">{a.timestamp}</span></div>
                      <p className="mt-1 text-muted-foreground">{a.actor} ({a.role}): {a.detail}</p>
                    </div>
                  ))}
                </div>
              </PanelCard>
            </div>
          )}
        </div>
      </div>

      {/* Contact Person Detail Sheet */}
      <Sheet open={Boolean(selectedContact)} onOpenChange={open => !open && setSelectedContact(null)}>
        <SheetContent className="w-full sm:max-w-md overflow-y-auto">
          {selectedContact && (
            <>
              <SheetHeader>
                <SheetTitle>{selectedContact.name}</SheetTitle>
                <SheetDescription>{selectedContact.designation} · {selectedContact.department}</SheetDescription>
              </SheetHeader>
              <div className="mt-4 space-y-3 text-xs">
                <StatusPill status={selectedContact.verificationStatus} />
                <div className="space-y-2 rounded-xl border border-border/60 bg-background/60 p-3.5">
                  {[
                    ['Contact ID', selectedContact.id],
                    ['Case ID', selectedContact.caseId],
                    ['Business Email', selectedContact.email],
                    ['Telephone', selectedContact.phone],
                    ['Alternate Phone', selectedContact.altPhone],
                    ['Address', selectedContact.address],
                    ['Preferred Channel', selectedContact.preferredChannel],
                    ['Verification Method', selectedContact.verificationMethod],
                    ['Verified By', `${selectedContact.verifiedBy} (${selectedContact.lastVerified})`],
                    ['Restrictions', selectedContact.restriction],
                    ['Remarks', selectedContact.remarks],
                  ].map(([k, v]) => (
                    <div key={k} className="flex justify-between gap-2 border-b border-border/40 pb-1 last:border-0">
                      <span className="text-muted-foreground">{k}</span>
                      <span className="text-right font-medium">{v}</span>
                    </div>
                  ))}
                </div>
                {!readOnly && selectedContact.verificationStatus !== 'Verified' && (
                  <Button size="sm" className="w-full" onClick={() => {
                    toast.success(`Verification request routed to Investigation for ${selectedContact.name}.`);
                    setSelectedContact(null);
                  }}>Request Contact Verification</Button>
                )}
              </div>
            </>
          )}
        </SheetContent>
      </Sheet>

      {/* Dialogs */}
      <Dialog open={logOpen} onOpenChange={setLogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader><DialogTitle>Log Contact Attempt — {caseItem.id}</DialogTitle></DialogHeader>
          <div className="space-y-3">
            <Select value={lgChannel} onValueChange={setLgChannel}><SelectTrigger className="h-9 text-xs"><SelectValue /></SelectTrigger><SelectContent>{['Telephone', 'Email', 'Approved Messaging', 'Physical Correspondence', 'In-person Meetings'].map(c => <SelectItem key={c} value={c} className="text-xs">{c}</SelectItem>)}</SelectContent></Select>
            <Select value={lgOutcome} onValueChange={setLgOutcome}><SelectTrigger className="h-9 text-xs"><SelectValue /></SelectTrigger><SelectContent>{['Successfully contacted', 'No response', 'Unreachable', 'Wrong contact', 'Refusal to cooperate'].map(o => <SelectItem key={o} value={o} className="text-xs">{o}</SelectItem>)}</SelectContent></Select>
            <Textarea value={lgNotes} onChange={e => setLgNotes(e.target.value)} placeholder="Call summary and agreed next steps…" rows={3} className="text-xs" />
          </div>
          <DialogFooter>
            <Button variant="outline" size="sm" onClick={() => setLogOpen(false)}>Cancel</Button>
            <Button size="sm" onClick={() => {
              const id = `COM-${Math.floor(920 + Math.random() * 79)}`;
              setComms(prev => [{ id, caseId: selectedCaseId, channel: lgChannel, category: 'Payment reminder', recipient: caseContacts[0]?.name ?? 'Primary Contact', subject: `${lgChannel} Attempt — ${lgOutcome}`, templateVersion: 'Manual Log', date: new Date().toISOString().replace('T', ' ').slice(0, 16) + ' UTC', outcome: `${lgOutcome}${lgNotes ? ` — ${lgNotes}` : ''}`, deliveryStatus: lgOutcome === 'No response' ? 'No Response' : 'Delivered', actor: 'S. Wanjiku', notes: lgNotes }, ...prev]);
              pushAudit('Contact Attempt Logged', id, `${lgChannel}: ${lgOutcome}.`);
              setLgNotes(''); setLogOpen(false);
              toast.success(`Contact attempt ${id} logged.`);
            }}>Save Attempt</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={followupOpen} onOpenChange={setFollowupOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader><DialogTitle>Schedule Follow-up — {caseItem.id}</DialogTitle></DialogHeader>
          <div className="space-y-3">
            <Input value={fuPurpose} onChange={e => setFuPurpose(e.target.value)} placeholder="Follow-up purpose…" className="h-9 text-xs" />
            <Input type="date" value={fuDue} onChange={e => setFuDue(e.target.value)} className="h-9 text-xs" />
          </div>
          <DialogFooter>
            <Button variant="outline" size="sm" onClick={() => setFollowupOpen(false)}>Cancel</Button>
            <Button size="sm" onClick={() => {
              if (!fuPurpose.trim()) return;
              setFollowups(prev => [{ id: `FUP-${Date.now()}`, caseId: selectedCaseId, contact: caseContacts[0]?.name ?? 'Primary Contact', channel: 'Telephone', dueDate: fuDue, priority: 'High', owner: 'S. Wanjiku', purpose: fuPurpose.trim(), status: 'Scheduled' }, ...prev]);
              setFuPurpose(''); setFollowupOpen(false);
              toast.success('Follow-up scheduled.');
            }}>Save Schedule</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={responseOpen} onOpenChange={setResponseOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader><DialogTitle>Register Debtor Response</DialogTitle></DialogHeader>
          <div className="space-y-3">
            <Select value={rsClass} onValueChange={setRsClass}><SelectTrigger className="h-9 text-xs"><SelectValue /></SelectTrigger><SelectContent>{RESPONSE_TYPES.map(t => <SelectItem key={t} value={t} className="text-xs">{t}</SelectItem>)}</SelectContent></Select>
            <Textarea value={rsSummary} onChange={e => setRsSummary(e.target.value)} placeholder="Statement summary…" rows={3} className="text-xs" />
            <Input value={rsAction} onChange={e => setRsAction(e.target.value)} placeholder="Next action" className="h-9 text-xs" />
          </div>
          <DialogFooter>
            <Button variant="outline" size="sm" onClick={() => setResponseOpen(false)}>Cancel</Button>
            <Button size="sm" onClick={() => {
              if (!rsSummary.trim()) return;
              const id = `RSP-${Math.floor(310 + Math.random() * 89)}`;
              setResponses(prev => [{ id, caseId: selectedCaseId, contact: caseContacts[0]?.name ?? 'Debtor Rep', channel: 'Email', date: new Date().toISOString().slice(0, 10), classification: rsClass, summary: rsSummary.trim(), nextAction: rsAction.trim() || 'Follow up within 48h', evidenceRef: 'Pending', status: rsClass.toLowerCase().includes('dispute') ? 'Routed to Disputes' : 'Action Required' }, ...prev]);
              setRsSummary(''); setRsAction(''); setResponseOpen(false);
              toast.success(`Response ${id} recorded.`);
            }}>Save Response</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={contactOpen} onOpenChange={setContactOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader><DialogTitle>Add Contact Person</DialogTitle></DialogHeader>
          <div className="space-y-3">
            <Input value={ctName} onChange={e => setCtName(e.target.value)} placeholder="Full name" className="h-9 text-xs" />
            <Input value={ctRole} onChange={e => setCtRole(e.target.value)} placeholder="Designation" className="h-9 text-xs" />
            <Input value={ctEmail} onChange={e => setCtEmail(e.target.value)} placeholder="Business email" className="h-9 text-xs" />
            <Input value={ctPhone} onChange={e => setCtPhone(e.target.value)} placeholder="Telephone" className="h-9 text-xs" />
          </div>
          <DialogFooter>
            <Button variant="outline" size="sm" onClick={() => setContactOpen(false)}>Cancel</Button>
            <Button size="sm" onClick={() => {
              if (!ctName.trim()) return;
              setContacts(prev => [{ id: `CNT-${Date.now()}`, caseId: selectedCaseId, name: ctName.trim(), designation: ctRole, department: 'Operations', email: ctEmail || 'Pending', phone: ctPhone || 'Pending', altPhone: '—', address: caseItem.jurisdiction, preferredChannel: 'Email', verificationStatus: 'Unverified', verificationMethod: 'Pending review', verifiedBy: '—', lastVerified: 'Pending', restriction: 'Verify before formal notice', remarks: 'Submitted for verification.' }, ...prev]);
              setCtName(''); setCtEmail(''); setCtPhone(''); setContactOpen(false);
              toast.success('Contact added (unverified).');
            }}>Save Contact</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={complaintOpen} onOpenChange={setComplaintOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader><DialogTitle>Register Conduct Complaint</DialogTitle></DialogHeader>
          <Textarea value={cmpDetail} onChange={e => setCmpDetail(e.target.value)} placeholder="Complaint details & requested communication restriction…" rows={3} className="text-xs" />
          <DialogFooter>
            <Button variant="outline" size="sm" onClick={() => setComplaintOpen(false)}>Cancel</Button>
            <Button size="sm" onClick={() => {
              if (!cmpDetail.trim()) return;
              setComplaints(prev => [{ id: `CMP-${Math.floor(110 + Math.random() * 89)}`, caseId: selectedCaseId, category: 'Conduct / Outreach', raisedBy: caseItem.debtor, date: new Date().toISOString().slice(0, 10), detail: cmpDetail.trim(), status: 'Open — Compliance Review' }, ...prev]);
              setCmpDetail(''); setComplaintOpen(false);
              toast.success('Complaint logged for Compliance Officer review.');
            }}>Submit Complaint</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
