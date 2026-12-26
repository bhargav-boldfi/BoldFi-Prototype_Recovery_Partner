import { useMemo, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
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
  ArrowRight,
  ArrowRightLeft,
  BriefcaseBusiness,
  CheckCircle2,
  ClipboardList,
  Download,
  ExternalLink,
  History,
  LayoutDashboard,
  Lock,
  PauseCircle,
  Plus,
  RotateCcw,
  Search,
  ShieldAlert,
  ShieldCheck,
  UserPlus,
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { cn } from '@/lib/utils';
import type { RoleId } from '../../governance';
import { ModuleHero, ModuleScopeStrip, ModuleTabBar, OVERVIEW_UI } from '../kit';
import {
  CORE_CASES,
  formatUsd,
  isReadOnlyRole,
  makeAuditEvent,
  MANDATE_REFS,
  PARTNER_STAFF,
  PRIORITY_TONE,
  SLA_TONE,
  STAGE_TONE,
  type AuditEventRecord,
  type CoreCaseRef,
} from './group-c-data';

type CaseTabId = 'overview' | 'cases' | 'tasks' | 'lifecycle' | 'audit';

type TaskStatus =
  | 'Open'
  | 'Assigned'
  | 'In Progress'
  | 'Awaiting Evidence'
  | 'Awaiting Approval'
  | 'Completed'
  | 'Overdue'
  | 'Cancelled';

interface CaseTask {
  id: string;
  caseId: string;
  title: string;
  category: string;
  team: string;
  owner: string;
  due: string;
  priority: 'Critical' | 'High' | 'Medium' | 'Low';
  dependency?: string;
  mandatory: boolean;
  evidenceRequired: boolean;
  status: TaskStatus;
}

interface CaseNote {
  id: string;
  caseId: string;
  author: string;
  role: string;
  timestamp: string;
  visibility: 'Internal Team' | 'Restricted — Management & Legal';
  category: 'Observation' | 'Investigation Finding' | 'Debtor Contact' | 'Instruction';
  body: string;
}

interface EscalationItem {
  id: string;
  caseId: string;
  type: 'SLA Breach' | 'Legal' | 'Compliance' | 'Risk' | 'Management';
  severity: 'High' | 'Critical' | 'Medium';
  reason: string;
  raisedBy: string;
  owner: string;
  date: string;
  status: 'Open' | 'Under Review' | 'Resolved';
}

interface MilestoneItem {
  name: string;
  targetDate: string;
  completedDate?: string;
  status: 'Completed' | 'In Progress' | 'Pending' | 'At Risk';
  owner: string;
}

const CASE_TABS: { id: CaseTabId; label: string; icon: typeof BriefcaseBusiness }[] = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'cases', label: 'Cases & Intake', icon: BriefcaseBusiness },
  { id: 'tasks', label: 'Tasks & Milestones', icon: ClipboardList },
  { id: 'lifecycle', label: 'Escalations & Closure', icon: AlertTriangle },
  { id: 'audit', label: 'Audit & Timeline', icon: History },
];

const WORK_QUEUES = [
  'New Intake',
  'Unassigned',
  'Investigation Pending',
  'Assessment Pending',
  'Strategy Pending',
  'Action Pending',
  'Overdue Tasks',
  'Escalated',
  'Awaiting BoldFi Instructions',
  'Awaiting Closure',
];

const TASK_STATUS_TONE: Record<TaskStatus, string> = {
  Open: 'bg-muted text-muted-foreground',
  Assigned: 'bg-primary/10 text-primary',
  'In Progress': 'bg-sky-500/10 text-sky-700 dark:text-sky-300',
  'Awaiting Evidence': 'bg-warning/10 text-warning',
  'Awaiting Approval': 'bg-indigo-500/10 text-indigo-700 dark:text-indigo-300',
  Completed: 'bg-success/10 text-success',
  Overdue: 'bg-destructive/10 text-destructive',
  Cancelled: 'bg-muted text-muted-foreground',
};

const INITIAL_TASKS: CaseTask[] = [
  {
    id: 'TSK-401',
    caseId: 'RC-2026-0124',
    title: 'Confirm statutory demand letter draft with panel counsel',
    category: 'Legal Enforcement',
    team: 'East Africa Legal & Enforcement',
    owner: 'L. Njoroge',
    due: '2026-12-27',
    priority: 'Critical',
    dependency: 'DRR enforceability verification',
    mandatory: true,
    evidenceRequired: true,
    status: 'Awaiting Approval',
  },
  {
    id: 'TSK-402',
    caseId: 'RC-2026-0129',
    title: 'Verify instalment #2 bank confirmation reference',
    category: 'Payment Follow-up',
    team: 'West Africa Commercial Desk',
    owner: 'T. Balogun',
    due: '2026-12-28',
    priority: 'High',
    mandatory: true,
    evidenceRequired: true,
    status: 'In Progress',
  },
  {
    id: 'TSK-403',
    caseId: 'RC-2026-0134',
    title: 'Complete DRR evidence completeness review',
    category: 'Evidence Review',
    team: 'Special Situations & Liquidation',
    owner: 'K. Mensah',
    due: '2026-12-26',
    priority: 'High',
    mandatory: true,
    evidenceRequired: false,
    status: 'Completed',
  },
  {
    id: 'TSK-404',
    caseId: 'RC-2026-0141',
    title: 'Finish corporate registry & director verification',
    category: 'Investigation',
    team: 'Investigation & Tracing Unit',
    owner: 'M. Phiri',
    due: '2026-12-30',
    priority: 'Medium',
    mandatory: true,
    evidenceRequired: true,
    status: 'In Progress',
  },
  {
    id: 'TSK-405',
    caseId: 'RC-2026-0148',
    title: 'Submit signed warehouse inspection report & legal handover pack',
    category: 'Field Recovery',
    team: 'East Africa Field Operations',
    owner: 'D. Ochieng',
    due: '2026-12-24',
    priority: 'Critical',
    mandatory: true,
    evidenceRequired: true,
    status: 'Overdue',
  },
  {
    id: 'TSK-406',
    caseId: 'RC-2026-0152',
    title: 'Assign primary manager and confirm initial strategy plan',
    category: 'Intake & Allocation',
    team: 'New Intake Queue',
    owner: 'S. Wanjiku',
    due: '2026-12-29',
    priority: 'Medium',
    mandatory: true,
    evidenceRequired: false,
    status: 'Open',
  },
];

const INITIAL_NOTES: CaseNote[] = [
  {
    id: 'NTE-101',
    caseId: 'RC-2026-0124',
    author: 'L. Njoroge',
    role: 'Legal Officer',
    timestamp: '2026-12-25 14:22 UTC',
    visibility: 'Restricted — Management & Legal',
    category: 'Instruction',
    body: 'Panel counsel confirmed floating charge MPSR registration remains valid. Statutory demand draft ready for partner sign-off prior to BoldFi issuance instruction.',
  },
  {
    id: 'NTE-102',
    caseId: 'RC-2026-0129',
    author: 'T. Balogun',
    role: 'Case Manager',
    timestamp: '2026-12-24 16:10 UTC',
    visibility: 'Internal Team',
    category: 'Debtor Contact',
    body: 'Debtor CFO emailed Zenith transfer advice for $45,000 instalment #2. Logged as reported-unverified until settlement ledger reconciles receipt.',
  },
  {
    id: 'NTE-103',
    caseId: 'RC-2026-0148',
    author: 'D. Ochieng',
    role: 'Field Agent',
    timestamp: '2026-12-23 11:05 UTC',
    visibility: 'Internal Team',
    category: 'Investigation Finding',
    body: 'Shimanzi silo bay 3 approximately 40% stocked; warehouse supervisor declined to confirm ownership split. Escalated for legal handover review.',
  },
];

const INITIAL_ESCALATIONS: EscalationItem[] = [
  {
    id: 'ESC-901',
    caseId: 'RC-2026-0148',
    type: 'SLA Breach',
    severity: 'Critical',
    reason: 'Field inspection handover missed SLA deadline by 2 days; directors unresponsive.',
    raisedBy: 'S. Wanjiku',
    owner: 'Recovery Ops Manager',
    date: '2026-12-25',
    status: 'Open',
  },
  {
    id: 'ESC-902',
    caseId: 'RC-2026-0134',
    type: 'Risk',
    severity: 'High',
    reason: 'Open $48K demurrage offset claim holding liquidation referral readiness.',
    raisedBy: 'K. Mensah',
    owner: 'Legal & BoldFi Review',
    date: '2026-12-24',
    status: 'Under Review',
  },
];

const DEFAULT_MILESTONES: MilestoneItem[] = [
  { name: 'Mandate intake validation', targetDate: '2026-10-14', completedDate: '2026-10-13', status: 'Completed', owner: 'S. Wanjiku' },
  { name: 'DRR & balance verification', targetDate: '2026-10-18', completedDate: '2026-10-17', status: 'Completed', owner: 'S. Wanjiku' },
  { name: 'Evidence completeness check', targetDate: '2026-10-22', completedDate: '2026-10-21', status: 'Completed', owner: 'K. Mensah' },
  { name: 'Debtor investigation completed', targetDate: '2026-11-02', completedDate: '2026-11-01', status: 'Completed', owner: 'M. Phiri' },
  { name: 'Recovery assessment approved', targetDate: '2026-11-08', completedDate: '2026-11-07', status: 'Completed', owner: 'S. Wanjiku' },
  { name: 'Strategy plan authorised', targetDate: '2026-11-12', completedDate: '2026-11-12', status: 'Completed', owner: 'Ops Manager' },
  { name: 'Initial debtor contact logged', targetDate: '2026-11-15', completedDate: '2026-11-14', status: 'Completed', owner: 'A. Kamara' },
  { name: 'Payment commitment / enforcement', targetDate: '2026-12-28', status: 'In Progress', owner: 'L. Njoroge' },
  { name: 'Verified proceeds reconciliation', targetDate: '2027-01-20', status: 'Pending', owner: 'R. Adebayo' },
  { name: 'Final report & case closure', targetDate: '2027-02-05', status: 'Pending', owner: 'S. Wanjiku' },
];

const INITIAL_AUDIT: AuditEventRecord[] = [
  makeAuditEvent({
    actor: 'System Intake',
    module: 'Case Management',
    action: 'Case Registered',
    reference: 'RC-2026-0152',
    newValue: 'Strategy Pending',
    detail: 'Created from accepted mandate MND-TZ-015 and linked DRR-88715.',
  }),
  makeAuditEvent({
    actor: 'S. Wanjiku',
    module: 'Case Management',
    action: 'Escalation Raised',
    reference: 'RC-2026-0148',
    previousValue: 'Field Recovery',
    newValue: 'Escalated',
    detail: 'SLA breached by 2 days on Shimanzi silo inspection handover.',
  }),
  makeAuditEvent({
    actor: 'K. Mensah',
    module: 'Case Management',
    action: 'Task Completed',
    reference: 'RC-2026-0134',
    previousValue: 'In Progress',
    newValue: 'Completed',
    detail: 'Completed DRR evidence completeness review (TSK-403).',
  }),
];

const CLOSURE_ITEMS = [
  'All mandatory operational tasks completed or formally waived',
  'All verified payments reconciled with BoldFi settlement ledger',
  'Partner commission and approved recoverable expenses documented',
  'Final supporting evidence package archived with audit trail',
  'No unresolved open disputes, complaints, or compliance holds',
  'Final recovery outcome report prepared and signed off',
];

const PRIORITY_COLORS: Record<string, string> = {
  Critical: '#ef4444',
  High: '#f59e0b',
  Medium: '#0052ff',
  Low: '#64748b',
};

export function RecoveryCasesModule({
  activeRole,
  navigate,
}: {
  activeRole?: RoleId;
  navigate?: (path: string) => void;
}) {
  const reduced = useReducedMotion();
  const readOnly = isReadOnlyRole(activeRole);

  const [activeTab, setActiveTab] = useState<CaseTabId>('overview');
  const [cases, setCases] = useState<CoreCaseRef[]>(CORE_CASES);
  const [tasks, setTasks] = useState<CaseTask[]>(INITIAL_TASKS);
  const [notes, setNotes] = useState<CaseNote[]>(INITIAL_NOTES);
  const [escalations, setEscalations] = useState<EscalationItem[]>(INITIAL_ESCALATIONS);
  const [auditLog, setAuditLog] = useState<AuditEventRecord[]>(INITIAL_AUDIT);

  // Filters
  const [search, setSearch] = useState('');
  const [queueFilter, setQueueFilter] = useState('All');
  const [jurisdictionFilter, setJurisdictionFilter] = useState('All');
  const [priorityFilter, setPriorityFilter] = useState('All');
  const [slaFilter, setSlaFilter] = useState('All');

  // Dialogs
  const [selectedCase, setSelectedCase] = useState<CoreCaseRef | null>(null);
  const [detailTab, setDetailTab] = useState('overview');
  const [intakeOpen, setIntakeOpen] = useState(false);
  const [assignCase, setAssignCase] = useState<CoreCaseRef | null>(null);
  const [taskModalOpen, setTaskModalOpen] = useState(false);
  const [escModalOpen, setEscModalOpen] = useState(false);
  const [holdCase, setHoldCase] = useState<CoreCaseRef | null>(null);
  const [transferCase, setTransferCase] = useState<CoreCaseRef | null>(null);
  const [reopenCase, setReopenCase] = useState<CoreCaseRef | null>(null);

  // Intake form
  const [inMandate, setInMandate] = useState('MND-KE-041');
  const [inDrr, setInDrr] = useState('DRR-88920');
  const [inInvoice, setInInvoice] = useState('INV-2026-9041');
  const [inDebtor, setInDebtor] = useState('');
  const [inOriginator, setInOriginator] = useState('Acme Exports Ltd');
  const [inCountry, setInCountry] = useState('Kenya');
  const [inAmount, setInAmount] = useState('125000');
  const [inDueDate, setInDueDate] = useState('2026-10-15');
  const [inCaseType, setInCaseType] = useState<CoreCaseRef['caseType']>('Commercial Collection');
  const [inManager, setInManager] = useState('S. Wanjiku');
  const [inPriority, setInPriority] = useState<CoreCaseRef['priority']>('High');
  const [inObjective, setInObjective] = useState('Complete amicable outreach and verify debtor payment capacity.');
  const [inTargetDate, setInTargetDate] = useState('2027-02-28');

  // Assignment form
  const [asPrimary, setAsPrimary] = useState('S. Wanjiku');
  const [asRecovery, setAsRecovery] = useState('A. Kamara');
  const [asLegal, setAsLegal] = useState('L. Njoroge');
  const [asField, setAsField] = useState('D. Ochieng');
  const [asConflictClear, setAsConflictClear] = useState(true);

  // Task form
  const [tkCaseId, setTkCaseId] = useState(CORE_CASES[0].id);
  const [tkTitle, setTkTitle] = useState('');
  const [tkCategory, setTkCategory] = useState('Investigation');
  const [tkOwner, setTkOwner] = useState('M. Phiri');
  const [tkDue, setTkDue] = useState('2027-01-04');
  const [tkPriority, setTkPriority] = useState<CaseTask['priority']>('High');
  const [tkDependency, setTkDependency] = useState('');
  const [tkMandatory, setTkMandatory] = useState(true);
  const [tkEvidence, setTkEvidence] = useState(true);

  // Note form
  const [noteBody, setNoteBody] = useState('');
  const [noteVis, setNoteVis] = useState<CaseNote['visibility']>('Internal Team');
  const [noteCat, setNoteCat] = useState<CaseNote['category']>('Observation');

  // Escalation / Hold / Transfer / Reopen / Closure
  const [escCaseId, setEscCaseId] = useState(CORE_CASES[0].id);
  const [escType, setEscType] = useState<EscalationItem['type']>('Legal');
  const [escSeverity, setEscSeverity] = useState<EscalationItem['severity']>('High');
  const [escReason, setEscReason] = useState('');
  const [holdReason, setHoldReason] = useState('');
  const [holdResumption, setHoldResumption] = useState('');
  const [transferTeam, setTransferTeam] = useState('Special Situations & Liquidation');
  const [transferOwner, setTransferOwner] = useState('K. Mensah');
  const [transferNote, setTransferNote] = useState('');
  const [reopenReason, setReopenReason] = useState('');
  const [closureCaseId, setClosureCaseId] = useState(CORE_CASES[1].id);
  const [closureChecks, setClosureChecks] = useState<boolean[]>(CLOSURE_ITEMS.map((_, i) => i < 4));
  const [closureOutcome, setClosureOutcome] = useState('Partially Recovered');
  const [selectedTaskCase, setSelectedTaskCase] = useState(CORE_CASES[0].id);

  const pushAudit = (
    action: string,
    reference: string,
    detail: string,
    previousValue?: string,
    newValue?: string,
  ) => {
    setAuditLog(prev => [
      makeAuditEvent({
        role: activeRole,
        module: 'Case Management',
        action,
        reference,
        previousValue,
        newValue,
        detail,
      }),
      ...prev,
    ]);
  };

  // Live intake validation
  const selectedIntakeMandate = MANDATE_REFS.find(m => m.id === inMandate);
  const intakeValidations = useMemo(() => {
    const duplicate = cases.some(
      c => c.mandateId === inMandate && c.drrId.toLowerCase() === inDrr.trim().toLowerCase() && c.stage !== 'Closed',
    );
    const geoMatch = selectedIntakeMandate ? selectedIntakeMandate.jurisdiction === inCountry : false;
    const legalOk =
      inCaseType !== 'Legal Recovery' || Boolean(selectedIntakeMandate?.authorisedScopes.legalEnforcement);
    return [
      { label: 'Mandate exists & is accepted', ok: Boolean(selectedIntakeMandate && selectedIntakeMandate.status !== 'Pending') },
      { label: 'Mandate active & not suspended', ok: Boolean(selectedIntakeMandate && (selectedIntakeMandate.status === 'Active' || selectedIntakeMandate.status === 'Expiring')) },
      { label: 'DRR reference format valid', ok: /^DRR-\d{5,}$/i.test(inDrr.trim()) },
      { label: 'Jurisdiction within mandate scope', ok: geoMatch },
      { label: 'Recovery track authorised by mandate', ok: legalOk },
      { label: 'No duplicate active case for mandate + DRR', ok: !duplicate },
    ];
  }, [cases, inMandate, inDrr, inCountry, inCaseType, selectedIntakeMandate]);
  const intakeAllValid = intakeValidations.every(v => v.ok);

  // Filtered cases
  const filteredCases = useMemo(() => {
    return cases.filter(c => {
      if (queueFilter !== 'All' && !c.workQueueTags.includes(queueFilter)) return false;
      if (jurisdictionFilter !== 'All' && c.jurisdiction !== jurisdictionFilter) return false;
      if (priorityFilter !== 'All' && c.priority !== priorityFilter) return false;
      if (slaFilter !== 'All' && c.sla !== slaFilter) return false;
      if (
        search.trim() &&
        !`${c.id} ${c.mandateId} ${c.drrId} ${c.debtor} ${c.originator} ${c.primaryManager} ${c.invoiceRef}`
          .toLowerCase()
          .includes(search.toLowerCase())
      ) {
        return false;
      }
      return true;
    });
  }, [cases, queueFilter, jurisdictionFilter, priorityFilter, slaFilter, search]);

  // Dashboard metrics (all 12 KPIs)
  const totalExposure = cases.reduce((s, c) => s + c.principalUsd + c.accruedUsd - c.recoveredUsd, 0);
  const kpis = [
    { label: 'Total Assigned', value: cases.length, tone: 'text-foreground', queue: 'All' },
    { label: 'Active Cases', value: cases.filter(c => c.stage !== 'Closed' && c.stage !== 'On Hold').length, tone: 'text-primary', queue: 'All' },
    { label: 'New Cases', value: cases.filter(c => c.workQueueTags.includes('New Intake')).length, tone: 'text-primary', queue: 'New Intake' },
    { label: 'Unassigned', value: cases.filter(c => c.primaryManager === 'Unassigned').length, tone: 'text-warning', queue: 'Unassigned' },
    { label: 'Investigation Pending', value: cases.filter(c => c.stage === 'Under Investigation').length, tone: 'text-primary', queue: 'Investigation Pending' },
    { label: 'Assessment Pending', value: cases.filter(c => c.stage === 'Assessment Pending').length, tone: 'text-warning', queue: 'Assessment Pending' },
    { label: 'Strategy Pending', value: cases.filter(c => c.stage === 'Strategy Pending').length, tone: 'text-indigo-600 dark:text-indigo-400', queue: 'Strategy Pending' },
    { label: 'Overdue / Breached', value: cases.filter(c => c.sla === 'Breached').length, tone: 'text-destructive', queue: 'Overdue Tasks' },
    { label: 'Escalated', value: cases.filter(c => c.stage === 'Escalated').length, tone: 'text-destructive', queue: 'Escalated' },
    { label: 'On Hold', value: cases.filter(c => c.stage === 'On Hold').length, tone: 'text-muted-foreground', queue: 'All' },
    { label: 'Awaiting Closure', value: cases.filter(c => c.stage === 'Awaiting Closure' || c.stage === 'Closed').length, tone: 'text-success', queue: 'Awaiting Closure' },
    { label: 'Outstanding Exposure', value: formatUsd(totalExposure), tone: 'text-foreground', queue: 'All' },
  ];

  // Chart datasets
  const stageChart = useMemo(() => {
    const map = new Map<string, number>();
    cases.forEach(c => map.set(c.stage, (map.get(c.stage) ?? 0) + 1));
    return Array.from(map.entries()).map(([stage, count]) => ({ stage: stage.replace(' Pending', '').replace('Under ', ''), count }));
  }, [cases]);

  const priorityChart = useMemo(() => {
    return (['Critical', 'High', 'Medium', 'Low'] as const).map(p => ({
      name: p,
      value: cases.filter(c => c.priority === p).length,
      color: PRIORITY_COLORS[p],
    })).filter(x => x.value > 0);
  }, [cases]);

  const jurisdictionChart = useMemo(() => {
    const map = new Map<string, number>();
    cases.forEach(c => map.set(c.jurisdiction, (map.get(c.jurisdiction) ?? 0) + Math.round(c.principalUsd / 1000)));
    return Array.from(map.entries()).map(([name, exposureK]) => ({ name, exposureK }));
  }, [cases]);

  const ageingChart = useMemo(() => [
    { bucket: '30–60d', count: cases.filter(c => c.daysPastDue <= 60).length },
    { bucket: '61–90d', count: cases.filter(c => c.daysPastDue > 60 && c.daysPastDue <= 90).length },
    { bucket: '91–120d', count: cases.filter(c => c.daysPastDue > 90 && c.daysPastDue <= 120).length },
    { bucket: '120d+', count: cases.filter(c => c.daysPastDue > 120).length },
  ], [cases]);

  // Handlers
  const handleRegisterCase = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inDebtor.trim()) {
      toast.error('Enter the registered debtor legal entity name.');
      return;
    }
    const id = `RC-2026-${Math.floor(160 + Math.random() * 800)}`;
    const parsedAmt = Math.max(0, Number(inAmount.replace(/[^0-9.]/g, '')) || 0);
    const created: CoreCaseRef = {
      id,
      mandateId: inMandate,
      drrId: inDrr.trim().toUpperCase(),
      debtorId: `DBT-${inCountry.slice(0, 2).toUpperCase()}-${Math.floor(100 + Math.random() * 899)}`,
      debtor: inDebtor.trim(),
      originator: inOriginator.trim() || 'Originator Entity',
      invoiceRef: inInvoice.trim() || 'INV-PENDING',
      jurisdiction: inCountry,
      currency: 'USD',
      principalUsd: parsedAmt,
      accruedUsd: 0,
      recoveredUsd: 0,
      disputedUsd: 0,
      dueDate: inDueDate,
      assignedDate: new Date().toISOString().slice(0, 10),
      daysPastDue: 45,
      caseType: inCaseType,
      debtCategory: 'Trade Receivable',
      secured: 'Unsecured',
      crossBorder: 'Domestic',
      complexity: 'Standard',
      priority: inPriority,
      stage: intakeAllValid ? 'Under Investigation' : 'Pending Acceptance',
      sla: 'On track',
      slaDeadline: `${inTargetDate} 17:00`,
      primaryManager: inManager,
      secondaryManager: 'S. Wanjiku',
      recoveryOfficer: inManager,
      investigator: 'M. Phiri',
      fieldAgent: 'Unassigned',
      legalOfficer: 'Unassigned',
      financeOfficer: 'R. Adebayo',
      complianceOfficer: 'E. Owusu',
      team: 'Regional Recovery Desk',
      recoveryObjective: inObjective,
      nextAction: intakeAllValid ? 'Begin debtor investigation and verify DRR evidence' : 'Resolve intake validation exception',
      lastUpdated: 'Just now',
      workQueueTags: intakeAllValid ? ['New Intake', 'Investigation Pending'] : ['New Intake', 'Awaiting BoldFi Instructions'],
    };
    setCases(prev => [created, ...prev]);
    pushAudit(
      intakeAllValid ? 'Case Registered' : 'Intake Exception Logged',
      id,
      intakeAllValid
        ? `Registered ${inDebtor} (${formatUsd(parsedAmt)}) under ${inMandate}.`
        : `Registered with validation exception requiring BoldFi review (${inMandate} / ${inDrr}).`,
      undefined,
      created.stage,
    );
    setIntakeOpen(false);
    setInDebtor('');
    toast.success(
      intakeAllValid
        ? `Case ${id} registered and routed to investigation.`
        : `Case ${id} logged in Intake Exception queue for BoldFi confirmation.`,
    );
  };

  const handleSaveAssignment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!assignCase) return;
    if (!asConflictClear) {
      toast.error('Confirm conflict-of-interest check before assigning.');
      return;
    }
    const prevOwner = assignCase.primaryManager;
    setCases(prev =>
      prev.map(c =>
        c.id === assignCase.id
          ? {
              ...c,
              primaryManager: asPrimary,
              recoveryOfficer: asRecovery,
              legalOfficer: asLegal,
              fieldAgent: asField,
              lastUpdated: 'Just now',
              workQueueTags: c.workQueueTags.filter(t => t !== 'Unassigned'),
            }
          : c,
      ),
    );
    pushAudit(
      'Resources Assigned',
      assignCase.id,
      `Primary: ${asPrimary}, Recovery: ${asRecovery}, Legal: ${asLegal}, Field: ${asField}.`,
      prevOwner,
      asPrimary,
    );
    setAssignCase(null);
    toast.success(`Ownership updated for ${assignCase.id}.`);
  };

  const handleUpdatePriority = (caseId: string, nextPriority: CoreCaseRef['priority']) => {
    const current = cases.find(c => c.id === caseId);
    if (!current || current.priority === nextPriority) return;
    setCases(prev => prev.map(c => (c.id === caseId ? { ...c, priority: nextPriority, lastUpdated: 'Just now' } : c)));
    if (selectedCase?.id === caseId) setSelectedCase({ ...selectedCase, priority: nextPriority });
    pushAudit('Priority Updated', caseId, `Changed priority from ${current.priority} to ${nextPriority}.`, current.priority, nextPriority);
    toast.success(`${caseId} priority set to ${nextPriority}.`);
  };

  const handleAddNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCase || !noteBody.trim()) return;
    const item: CaseNote = {
      id: `NTE-${Math.floor(200 + Math.random() * 799)}`,
      caseId: selectedCase.id,
      author: 'S. Wanjiku',
      role: activeRole ?? 'Case Manager',
      timestamp: new Date().toISOString().replace('T', ' ').slice(0, 16) + ' UTC',
      visibility: noteVis,
      category: noteCat,
      body: noteBody.trim(),
    };
    setNotes(prev => [item, ...prev]);
    pushAudit('Case Note Added', selectedCase.id, `[${noteVis}] ${noteCat} recorded.`);
    setNoteBody('');
    toast.success('Note recorded in case timeline.');
  };

  const handleCreateTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!tkTitle.trim()) return;
    const newTask: CaseTask = {
      id: `TSK-${Math.floor(500 + Math.random() * 499)}`,
      caseId: tkCaseId,
      title: tkTitle.trim(),
      category: tkCategory,
      team: 'Assigned Recovery Desk',
      owner: tkOwner,
      due: tkDue,
      priority: tkPriority,
      dependency: tkDependency.trim() || undefined,
      mandatory: tkMandatory,
      evidenceRequired: tkEvidence,
      status: 'Assigned',
    };
    setTasks(prev => [newTask, ...prev]);
    pushAudit('Task Created', tkCaseId, `${newTask.title} assigned to ${tkOwner} (due ${tkDue}).`);
    setTkTitle('');
    setTkDependency('');
    setTaskModalOpen(false);
    toast.success(`Task ${newTask.id} created.`);
  };

  const handleRaiseEscalation = (e: React.FormEvent) => {
    e.preventDefault();
    if (!escReason.trim()) return;
    const item: EscalationItem = {
      id: `ESC-${Math.floor(910 + Math.random() * 89)}`,
      caseId: escCaseId,
      type: escType,
      severity: escSeverity,
      reason: escReason.trim(),
      raisedBy: 'S. Wanjiku',
      owner: escType === 'Compliance' ? 'Compliance Officer' : 'Recovery Ops Manager',
      date: new Date().toISOString().slice(0, 10),
      status: 'Open',
    };
    setEscalations(prev => [item, ...prev]);
    setCases(prev =>
      prev.map(c =>
        c.id === escCaseId
          ? {
              ...c,
              stage: 'Escalated',
              workQueueTags: Array.from(new Set([...c.workQueueTags, 'Escalated'])),
              lastUpdated: 'Just now',
            }
          : c,
      ),
    );
    pushAudit('Case Escalated', escCaseId, `${escType} (${escSeverity}): ${escReason.trim()}`, undefined, 'Escalated');
    setEscReason('');
    setEscModalOpen(false);
    toast.success(`Escalation ${item.id} logged.`);
  };

  const handleHoldCase = (e: React.FormEvent) => {
    e.preventDefault();
    if (!holdCase || !holdReason.trim()) return;
    const prevStage = holdCase.stage;
    setCases(prev => prev.map(c => (c.id === holdCase.id ? { ...c, stage: 'On Hold', lastUpdated: 'Just now' } : c)));
    pushAudit('Case Suspended', holdCase.id, `Reason: ${holdReason.trim()}. Resume when: ${holdResumption || 'Review complete'}.`, prevStage, 'On Hold');
    setHoldCase(null);
    setHoldReason('');
    setHoldResumption('');
    toast.success(`${holdCase.id} placed on hold.`);
  };

  const handleTransferCase = (e: React.FormEvent) => {
    e.preventDefault();
    if (!transferCase) return;
    const prevMgr = transferCase.primaryManager;
    setCases(prev =>
      prev.map(c =>
        c.id === transferCase.id ? { ...c, primaryManager: transferOwner, team: transferTeam, lastUpdated: 'Just now' } : c,
      ),
    );
    pushAudit('Case Transferred', transferCase.id, `Handover to ${transferTeam} (${transferOwner}). ${transferNote}`, prevMgr, transferOwner);
    setTransferCase(null);
    setTransferNote('');
    toast.success(`Transfer handover sent to ${transferOwner}.`);
  };

  const handleReopenCase = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reopenCase || !reopenReason.trim()) return;
    setCases(prev =>
      prev.map(c => (c.id === reopenCase.id ? { ...c, stage: 'Active Recovery', lastUpdated: 'Just now' } : c)),
    );
    pushAudit('Case Reopened', reopenCase.id, `Reopen reason: ${reopenReason.trim()}`, 'Closed', 'Active Recovery');
    setReopenCase(null);
    setReopenReason('');
    toast.success(`Reopening request approved for ${reopenCase.id}.`);
  };

  const handleSubmitClosure = () => {
    if (!closureChecks.every(Boolean)) {
      toast.error('Complete all 6 closure checks before submitting.');
      return;
    }
    setCases(prev =>
      prev.map(c =>
        c.id === closureCaseId ? { ...c, stage: 'Closed', workQueueTags: ['Awaiting Closure'], lastUpdated: 'Just now' } : c,
      ),
    );
    pushAudit('Case Closed', closureCaseId, `Final outcome: ${closureOutcome}. All mandatory checks confirmed.`, undefined, 'Closed');
    toast.success(`Case ${closureCaseId} closed (${closureOutcome}).`);
  };

  const selectedMandateObj = selectedCase ? MANDATE_REFS.find(m => m.id === selectedCase.mandateId) : undefined;
  const selectedCaseTasks = selectedCase ? tasks.filter(t => t.caseId === selectedCase.id) : [];
  const selectedCaseNotes = selectedCase ? notes.filter(n => n.caseId === selectedCase.id) : [];
  const selectedCaseAudit = selectedCase ? auditLog.filter(a => a.reference === selectedCase.id) : [];

  return (
    <div className={OVERVIEW_UI.shell}>
      <ModuleHero
        title="Recovery Case Management & Lifecycle Control"
        description="Operational container for assigned cases — mandate-validated intake, team ownership, work queues, tasks, milestones, escalations, closure controls, and immutable audit trail."
        actions={
          <>
            {readOnly && (
              <Badge variant="outline" className="gap-1 border-warning/30 bg-warning/10 text-warning">
                <Lock className="size-3" /> Read-only view
              </Badge>
            )}
            <Button
              size="sm"
              variant="outline"
              className="h-8 gap-1.5 bg-background/80 text-xs"
              onClick={() => toast.success('Case portfolio snapshot exported (sample CSV).')}
            >
              <Download className="size-3.5" /> Export
            </Button>
            <Button
              size="sm"
              className="h-8 gap-1.5 text-xs shadow-sm"
              disabled={readOnly}
              onClick={() => setIntakeOpen(true)}
            >
              <Plus className="size-3.5" /> New Case Intake
            </Button>
          </>
        }
        notice={
          <div className="flex items-start gap-2.5 text-xs text-muted-foreground">
            <ShieldCheck className="mt-0.5 size-4 shrink-0 text-primary" />
            <p className="leading-relaxed">
              <span className="font-semibold text-foreground">Operational Case Container:</span> Every case originates from an accepted mandate and links to a read-only Digital Receivable Record (DRR). Actions stay strictly inside mandate authority and are logged with user attribution.
            </p>
          </div>
        }
      />

      <div className={OVERVIEW_UI.tabsShell}>
        <ModuleTabBar
          tabs={CASE_TABS}
          activeId={activeTab}
          onChange={setActiveTab}
          layoutId="rcm-tab-pill"
        />
        <div className={OVERVIEW_UI.tabBody}>

      {/* ============ OVERVIEW TAB ============ */}
      {activeTab === 'overview' && (
        <div className="flex flex-col gap-5">
          {/* 12 KPI Cards */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
            {kpis.map(k => (
              <button
                key={k.label}
                type="button"
                onClick={() => {
                  setQueueFilter(k.queue);
                  setActiveTab('cases');
                }}
                className="glass-card rounded-2xl border p-3.5 text-left transition hover:border-primary/40"
              >
                <p className="truncate text-[10.5px] font-medium text-muted-foreground">{k.label}</p>
                <p className={cn('mt-1 text-xl font-bold tabular-nums', k.tone)}>{k.value}</p>
              </button>
            ))}
          </div>

          {/* 10 Work Queues */}
          <Card className="gap-0 rounded-2xl border border-border/70 p-4">
            <div className="mb-3 flex items-center justify-between">
              <div>
                <h3 className="text-sm font-semibold">Operational Work Queues</h3>
                <p className="text-xs text-muted-foreground">Select any queue to open filtered case actions</p>
              </div>
              <Button size="xs" variant="ghost" className="gap-1" onClick={() => setActiveTab('cases')}>
                Open portfolio <ArrowRight className="size-3" />
              </Button>
            </div>
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-5">
              {WORK_QUEUES.map(q => {
                const count = cases.filter(c => c.workQueueTags.includes(q)).length;
                return (
                  <button
                    key={q}
                    type="button"
                    onClick={() => {
                      setQueueFilter(q);
                      setActiveTab('cases');
                    }}
                    className="flex items-center justify-between rounded-xl border border-border/60 bg-background/60 px-3 py-2.5 text-left transition hover:border-primary/40 hover:bg-primary/[0.03]"
                  >
                    <span className="truncate pr-2 text-xs font-medium">{q}</span>
                    <Badge
                      variant="secondary"
                      className={cn(
                        'shrink-0 tabular-nums',
                        count > 0 && (q === 'Escalated' || q === 'Overdue Tasks')
                          ? 'bg-destructive/10 text-destructive'
                          : count > 0
                            ? 'bg-primary/10 text-primary'
                            : '',
                      )}
                    >
                      {count}
                    </Badge>
                  </button>
                );
              })}
            </div>
          </Card>

          {/* 4 Distribution Charts */}
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <Card className="gap-3 rounded-2xl border border-border/70 p-4">
              <div>
                <h3 className="text-sm font-semibold">Cases by Lifecycle Stage</h3>
                <p className="text-xs text-muted-foreground">Active distribution across case workflow</p>
              </div>
              <div className="h-56 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={stageChart} margin={{ top: 8, right: 12, left: -16, bottom: 20 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
                    <XAxis dataKey="stage" tick={{ fontSize: 10 }} angle={-15} textAnchor="end" interval={0} />
                    <YAxis allowDecimals={false} tick={{ fontSize: 10 }} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: 'rgba(255,255,255,0.92)',
                        borderRadius: '12px',
                        border: '1px solid rgba(148,163,184,0.3)',
                        fontSize: '12px',
                      }}
                    />
                    <Bar dataKey="count" name="Cases" fill="#0052ff" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </Card>

            <Card className="gap-3 rounded-2xl border border-border/70 p-4">
              <div>
                <h3 className="text-sm font-semibold">Priority Mix & Exposure by Jurisdiction</h3>
                <p className="text-xs text-muted-foreground">Priority counts (left) and principal in $K (right)</p>
              </div>
              <div className="grid h-56 grid-cols-1 gap-2 sm:grid-cols-2">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={priorityChart} dataKey="value" nameKey="name" innerRadius={42} outerRadius={68} paddingAngle={3}>
                      {priorityChart.map(entry => (
                        <Cell key={entry.name} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={jurisdictionChart} layout="vertical" margin={{ top: 8, right: 12, left: 10, bottom: 4 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" horizontal={false} />
                    <XAxis type="number" tick={{ fontSize: 10 }} />
                    <YAxis dataKey="name" type="category" tick={{ fontSize: 10 }} width={60} />
                    <Tooltip formatter={v => [`$${v}K`, 'Principal']} />
                    <Bar dataKey="exposureK" fill="#0ea5e9" radius={[0, 6, 6, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </Card>

            <Card className="gap-3 rounded-2xl border border-border/70 p-4 lg:col-span-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-sm font-semibold">Ageing Buckets (Days Past Due)</h3>
                  <p className="text-xs text-muted-foreground">Portfolio ageing profile across assigned mandates</p>
                </div>
                <div className="flex flex-wrap gap-2">
                  {priorityChart.map(p => (
                    <Badge key={p.name} variant="outline" className="gap-1.5 text-[10.5px]">
                      <span className="size-2 rounded-full" style={{ backgroundColor: p.color }} />
                      {p.name}: {p.value}
                    </Badge>
                  ))}
                </div>
              </div>
              <div className="h-44 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={ageingChart} margin={{ top: 8, right: 16, left: -16, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
                    <XAxis dataKey="bucket" tick={{ fontSize: 11 }} />
                    <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                    <Tooltip />
                    <Bar dataKey="count" name="Cases" fill="#7c3aed" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </Card>
          </div>
        </div>
      )}

      {/* ============ CASES & INTAKE TAB ============ */}
      {activeTab === 'cases' && (
        <div className="flex flex-col gap-4">
          {/* Filters */}
          <Card className="gap-3 rounded-2xl border border-border/70 p-4">
            <div className="flex flex-wrap items-center gap-2.5">
              <div className="relative min-w-56 flex-1">
                <Search className="absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-muted-foreground" />
                <Input
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                  placeholder="Search case, mandate, DRR, invoice, debtor, manager…"
                  className="pl-8 text-xs"
                />
              </div>
              <Select value={jurisdictionFilter} onValueChange={setJurisdictionFilter}>
                <SelectTrigger className="w-36 text-xs"><SelectValue placeholder="Jurisdiction" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="All">All Countries</SelectItem>
                  {['Kenya', 'Nigeria', 'Ghana', 'Zambia', 'Tanzania'].map(j => (
                    <SelectItem key={j} value={j}>{j}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Select value={priorityFilter} onValueChange={setPriorityFilter}>
                <SelectTrigger className="w-32 text-xs"><SelectValue placeholder="Priority" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="All">All Priorities</SelectItem>
                  {['Critical', 'High', 'Medium', 'Low'].map(p => (
                    <SelectItem key={p} value={p}>{p}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Select value={slaFilter} onValueChange={setSlaFilter}>
                <SelectTrigger className="w-32 text-xs"><SelectValue placeholder="SLA" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="All">All SLA</SelectItem>
                  {['On track', 'Due soon', 'Breached'].map(s => (
                    <SelectItem key={s} value={s}>{s}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {(queueFilter !== 'All' || jurisdictionFilter !== 'All' || priorityFilter !== 'All' || slaFilter !== 'All' || search) && (
                <Button
                  size="xs"
                  variant="ghost"
                  onClick={() => {
                    setQueueFilter('All');
                    setJurisdictionFilter('All');
                    setPriorityFilter('All');
                    setSlaFilter('All');
                    setSearch('');
                  }}
                >
                  Reset
                </Button>
              )}
            </div>
            <div className="flex flex-wrap gap-1.5">
              {['All', ...WORK_QUEUES].map(q => (
                <button
                  key={q}
                  type="button"
                  onClick={() => setQueueFilter(q)}
                  className={cn(
                    'rounded-full border px-2.5 py-1 text-[11px] font-medium transition',
                    queueFilter === q
                      ? 'border-primary bg-primary text-primary-foreground'
                      : 'border-border/70 bg-background/60 text-muted-foreground hover:text-foreground',
                  )}
                >
                  {q}
                </button>
              ))}
            </div>
          </Card>

          {/* Portfolio Table */}
          <Card className="gap-0 overflow-hidden rounded-2xl border border-border/70 py-0">
            <div className="flex items-center justify-between border-b border-border/60 px-5 py-3.5">
              <div>
                <h3 className="text-sm font-semibold">Assigned Case Portfolio</h3>
                <p className="text-xs text-muted-foreground">Showing {filteredCases.length} of {cases.length} recovery cases</p>
              </div>
              <Button size="xs" disabled={readOnly} onClick={() => setIntakeOpen(true)} className="gap-1">
                <Plus className="size-3" /> Register Case
              </Button>
            </div>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Case / Links</TableHead>
                    <TableHead>Debtor / Originator</TableHead>
                    <TableHead className="text-right">Outstanding</TableHead>
                    <TableHead>Classification</TableHead>
                    <TableHead>Owner</TableHead>
                    <TableHead>Priority</TableHead>
                    <TableHead>Stage</TableHead>
                    <TableHead>SLA</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredCases.map(c => (
                    <TableRow key={c.id} className="group">
                      <TableCell>
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedCase(c);
                            setDetailTab('overview');
                          }}
                          className="font-mono text-xs font-semibold text-primary hover:underline"
                        >
                          {c.id}
                        </button>
                        <p className="text-[10.5px] text-muted-foreground">
                          {c.mandateId} · {c.drrId}
                        </p>
                      </TableCell>
                      <TableCell>
                        <p className="text-xs font-medium">{c.debtor}</p>
                        <p className="text-[10.5px] text-muted-foreground">
                          {c.originator} · {c.jurisdiction}
                        </p>
                      </TableCell>
                      <TableCell className="text-right">
                        <p className="text-xs font-semibold tabular-nums">
                          {formatUsd(c.principalUsd + c.accruedUsd - c.recoveredUsd)}
                        </p>
                        <p className="text-[10.5px] text-muted-foreground">{c.daysPastDue}d past due</p>
                      </TableCell>
                      <TableCell>
                        <p className="text-xs">{c.caseType}</p>
                        <p className="text-[10.5px] text-muted-foreground">
                          {c.secured} · {c.crossBorder}
                        </p>
                      </TableCell>
                      <TableCell>
                        <p className={cn('text-xs', c.primaryManager === 'Unassigned' && 'font-medium text-warning')}>
                          {c.primaryManager}
                        </p>
                        <p className="text-[10.5px] text-muted-foreground">{c.lastUpdated}</p>
                      </TableCell>
                      <TableCell>
                        <Badge className={cn('border-0 text-[10.5px]', PRIORITY_TONE[c.priority])}>
                          {c.priority}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge className={cn('border-0 text-[10.5px]', STAGE_TONE[c.stage] ?? 'bg-muted')}>
                          {c.stage}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge className={cn('border-0 text-[10.5px]', SLA_TONE[c.sla])}>{c.sla}</Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="inline-flex items-center gap-1">
                          <Button
                            size="xs"
                            variant="outline"
                            onClick={() => {
                              setSelectedCase(c);
                              setDetailTab('overview');
                            }}
                          >
                            Open
                          </Button>
                          <Button
                            size="xs"
                            variant="ghost"
                            disabled={readOnly}
                            title="Assign resources"
                            onClick={() => {
                              setAssignCase(c);
                              setAsPrimary(c.primaryManager === 'Unassigned' ? 'S. Wanjiku' : c.primaryManager);
                              setAsRecovery(c.recoveryOfficer === 'Unassigned' ? 'A. Kamara' : c.recoveryOfficer);
                              setAsLegal(c.legalOfficer === 'Unassigned' ? 'L. Njoroge' : c.legalOfficer);
                              setAsField(c.fieldAgent === 'Unassigned' ? 'D. Ochieng' : c.fieldAgent);
                            }}
                          >
                            <UserPlus className="size-3.5" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                  {filteredCases.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={9} className="py-10 text-center text-xs text-muted-foreground">
                        No recovery cases match the current filters.
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
          </Card>
        </div>
      )}

      {/* ============ TASKS & MILESTONES TAB ============ */}
      {activeTab === 'tasks' && (
        <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">
          <Card className="gap-0 overflow-hidden rounded-2xl border border-border/70 py-0 xl:col-span-2">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/60 px-5 py-3.5">
              <div>
                <h3 className="text-sm font-semibold">Case Tasks & Operational Actions</h3>
                <p className="text-xs text-muted-foreground">
                  {tasks.filter(t => t.status === 'Completed').length} of {tasks.length} completed ·{' '}
                  {tasks.filter(t => t.status === 'Overdue').length} overdue
                </p>
              </div>
              <Button size="xs" disabled={readOnly} onClick={() => setTaskModalOpen(true)} className="gap-1">
                <Plus className="size-3" /> Add Task
              </Button>
            </div>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Task</TableHead>
                    <TableHead>Case</TableHead>
                    <TableHead>Owner</TableHead>
                    <TableHead>Due</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {tasks.map(t => (
                    <TableRow key={t.id}>
                      <TableCell>
                        <div className="flex items-start gap-2">
                          <Checkbox
                            checked={t.status === 'Completed'}
                            disabled={readOnly}
                            onCheckedChange={checked => {
                              const next: TaskStatus = checked ? 'Completed' : 'In Progress';
                              setTasks(prev => prev.map(x => (x.id === t.id ? { ...x, status: next } : x)));
                              pushAudit('Task Status Changed', t.caseId, `${t.id}: ${t.title}`, t.status, next);
                            }}
                          />
                          <div>
                            <p className={cn('text-xs font-medium', t.status === 'Completed' && 'line-through text-muted-foreground')}>
                              {t.title}
                            </p>
                            <p className="text-[10.5px] text-muted-foreground">
                              {t.category}
                              {t.mandatory ? ' · Mandatory' : ''}
                              {t.evidenceRequired ? ' · Evidence req.' : ''}
                              {t.dependency ? ` · Dep: ${t.dependency}` : ''}
                            </p>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="font-mono text-xs">{t.caseId}</TableCell>
                      <TableCell className="text-xs">{t.owner}</TableCell>
                      <TableCell className="text-xs tabular-nums">{t.due}</TableCell>
                      <TableCell>
                        <Select
                          value={t.status}
                          disabled={readOnly}
                          onValueChange={val => {
                            const next = val as TaskStatus;
                            setTasks(prev => prev.map(x => (x.id === t.id ? { ...x, status: next } : x)));
                            pushAudit('Task Status Changed', t.caseId, `${t.id} updated.`, t.status, next);
                          }}
                        >
                          <SelectTrigger className={cn('h-7 w-36 border-0 text-[10.5px] font-medium', TASK_STATUS_TONE[t.status])}>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {(['Open', 'Assigned', 'In Progress', 'Awaiting Evidence', 'Awaiting Approval', 'Completed', 'Overdue', 'Cancelled'] as TaskStatus[]).map(s => (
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

          <Card className="gap-3 rounded-2xl border border-border/70 p-4">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h3 className="text-sm font-semibold">Case Milestones</h3>
                <p className="text-xs text-muted-foreground">10-step recovery lifecycle tracker</p>
              </div>
              <Select value={selectedTaskCase} onValueChange={setSelectedTaskCase}>
                <SelectTrigger className="h-8 w-36 text-xs"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {cases.map(c => (
                    <SelectItem key={c.id} value={c.id} className="text-xs">{c.id}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <div className="flex items-center justify-between text-[11px]">
                <span className="text-muted-foreground">Completion progress</span>
                <span className="font-semibold tabular-nums">70% (7 / 10)</span>
              </div>
              <Progress value={70} className="h-1.5" />
            </div>
            <div className="max-h-96 space-y-2 overflow-y-auto pr-1">
              {DEFAULT_MILESTONES.map((m, i) => (
                <div key={m.name} className="flex items-start justify-between gap-2 rounded-xl border border-border/60 bg-background/60 p-2.5">
                  <div className="flex items-start gap-2">
                    <span
                      className={cn(
                        'mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full text-[10px] font-bold',
                        m.status === 'Completed'
                          ? 'bg-success/15 text-success'
                          : m.status === 'In Progress'
                            ? 'bg-primary/15 text-primary'
                            : 'bg-muted text-muted-foreground',
                      )}
                    >
                      {i + 1}
                    </span>
                    <div>
                      <p className="text-xs font-medium">{m.name}</p>
                      <p className="text-[10.5px] text-muted-foreground">
                        {m.owner} · Target {m.targetDate}
                      </p>
                    </div>
                  </div>
                  <Badge variant="outline" className="shrink-0 text-[10px]">
                    {m.status}
                  </Badge>
                </div>
              ))}
            </div>
          </Card>
        </div>
      )}

      {/* ============ ESCALATIONS & CLOSURE TAB ============ */}
      {activeTab === 'lifecycle' && (
        <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
          {/* Escalations */}
          <Card className="gap-0 overflow-hidden rounded-2xl border border-border/70 py-0">
            <div className="flex items-center justify-between border-b border-border/60 px-5 py-3.5">
              <div>
                <h3 className="text-sm font-semibold">Active Escalations</h3>
                <p className="text-xs text-muted-foreground">SLA breaches, legal, compliance, risk & management flags</p>
              </div>
              <Button size="xs" variant="destructive" disabled={readOnly} onClick={() => setEscModalOpen(true)} className="gap-1">
                <AlertTriangle className="size-3" /> Escalate
              </Button>
            </div>
            <div className="divide-y divide-border/60">
              {escalations.map(esc => (
                <div key={esc.id} className="flex flex-col gap-2 px-5 py-3.5">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-semibold text-primary">{esc.caseId}</span>
                      <Badge className={cn('border-0 text-[10.5px]', PRIORITY_TONE[esc.severity])}>
                        {esc.type} · {esc.severity}
                      </Badge>
                    </div>
                    <Badge variant="outline" className="text-[10.5px]">{esc.status}</Badge>
                  </div>
                  <p className="text-xs leading-relaxed text-muted-foreground">{esc.reason}</p>
                  <div className="flex items-center justify-between text-[10.5px] text-muted-foreground">
                    <span>Raised by {esc.raisedBy} → {esc.owner} ({esc.date})</span>
                    {esc.status !== 'Resolved' && !readOnly && (
                      <Button
                        size="xs"
                        variant="ghost"
                        onClick={() => {
                          setEscalations(prev => prev.map(x => (x.id === esc.id ? { ...x, status: 'Resolved' } : x)));
                          pushAudit('Escalation Resolved', esc.caseId, `${esc.id} resolved.`, esc.status, 'Resolved');
                          toast.success(`Escalation ${esc.id} marked resolved.`);
                        }}
                      >
                        Resolve
                      </Button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </Card>

          {/* Closure Checklist */}
          <Card className="gap-4 rounded-2xl border border-border/70 p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-sm font-semibold">Case Closure Control</h3>
                <p className="text-xs text-muted-foreground">Mandatory verification before closing a recovery case</p>
              </div>
              <Select value={closureCaseId} onValueChange={setClosureCaseId}>
                <SelectTrigger className="h-8 w-36 text-xs"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {cases.map(c => (
                    <SelectItem key={c.id} value={c.id} className="text-xs">{c.id}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2.5">
              {CLOSURE_ITEMS.map((item, idx) => (
                <label key={item} className="flex cursor-pointer items-start gap-2.5 rounded-xl border border-border/60 bg-background/60 p-2.5 text-xs">
                  <Checkbox
                    checked={closureChecks[idx]}
                    disabled={readOnly}
                    onCheckedChange={checked =>
                      setClosureChecks(prev => prev.map((v, i) => (i === idx ? Boolean(checked) : v)))
                    }
                  />
                  <span className="leading-snug">{item}</span>
                </label>
              ))}
            </div>
            <div className="flex flex-wrap items-end justify-between gap-3 pt-1">
              <div className="min-w-48 flex-1 space-y-1">
                <Label className="text-xs">Final Recovery Outcome</Label>
                <Select value={closureOutcome} onValueChange={setClosureOutcome} disabled={readOnly}>
                  <SelectTrigger className="h-9 text-xs"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {['Fully Recovered', 'Partially Recovered', 'Settled via Agreement', 'Liquidated', 'Unsuccessful — Written Off', 'Transferred to BoldFi'].map(o => (
                      <SelectItem key={o} value={o} className="text-xs">{o}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <Button size="sm" disabled={readOnly} onClick={handleSubmitClosure}>
                Submit Case Closure
              </Button>
            </div>
          </Card>

          {/* Transfer / Hold / Reopen Quick Actions */}
          <Card className="gap-3 rounded-2xl border border-border/70 p-5 xl:col-span-2">
            <div>
              <h3 className="text-sm font-semibold">Transfer, Suspension & Reopening Controls</h3>
              <p className="text-xs text-muted-foreground">Authorised lifecycle interventions with mandatory handover & reason logging</p>
            </div>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Case</TableHead>
                    <TableHead>Debtor</TableHead>
                    <TableHead>Stage</TableHead>
                    <TableHead>Primary Manager / Team</TableHead>
                    <TableHead className="text-right">Lifecycle Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {cases.map(c => (
                    <TableRow key={c.id}>
                      <TableCell className="font-mono text-xs font-semibold text-primary">{c.id}</TableCell>
                      <TableCell className="text-xs">{c.debtor}</TableCell>
                      <TableCell>
                        <Badge className={cn('border-0 text-[10.5px]', STAGE_TONE[c.stage] ?? 'bg-muted')}>{c.stage}</Badge>
                      </TableCell>
                      <TableCell className="text-xs text-muted-foreground">{c.primaryManager} · {c.team}</TableCell>
                      <TableCell className="text-right">
                        <div className="inline-flex gap-1.5">
                          <Button
                            size="xs"
                            variant="outline"
                            disabled={readOnly}
                            className="gap-1"
                            onClick={() => {
                              setTransferCase(c);
                              setTransferOwner(c.secondaryManager);
                            }}
                          >
                            <ArrowRightLeft className="size-3" /> Transfer
                          </Button>
                          {c.stage === 'Closed' ? (
                            <Button
                              size="xs"
                              variant="outline"
                              disabled={readOnly}
                              className="gap-1"
                              onClick={() => setReopenCase(c)}
                            >
                              <RotateCcw className="size-3" /> Reopen
                            </Button>
                          ) : (
                            <Button
                              size="xs"
                              variant="outline"
                              disabled={readOnly || c.stage === 'On Hold'}
                              className="gap-1"
                              onClick={() => setHoldCase(c)}
                            >
                              <PauseCircle className="size-3" /> Hold
                            </Button>
                          )}
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </Card>
        </div>
      )}

      {/* ============ AUDIT & TIMELINE TAB ============ */}
      {activeTab === 'audit' && (
        <Card className="gap-0 overflow-hidden rounded-2xl border border-border/70 py-0">
          <div className="flex items-center justify-between border-b border-border/60 px-5 py-3.5">
            <div>
              <h3 className="text-sm font-semibold">Immutable Case Audit Trail</h3>
              <p className="text-xs text-muted-foreground">Every intake, assignment, priority change, note, task, escalation, and closure event</p>
            </div>
            <Badge variant="outline" className="tabular-nums">{auditLog.length} events</Badge>
          </div>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Timestamp</TableHead>
                  <TableHead>Actor / Role</TableHead>
                  <TableHead>Case</TableHead>
                  <TableHead>Action</TableHead>
                  <TableHead>Change Summary</TableHead>
                  <TableHead>Correlation</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {auditLog.map(a => (
                  <TableRow key={a.id}>
                    <TableCell className="whitespace-nowrap font-mono text-[11px] text-muted-foreground">{a.timestamp}</TableCell>
                    <TableCell className="text-xs">
                      <span className="font-medium">{a.actor}</span>
                      <span className="block text-[10.5px] text-muted-foreground">{a.role}</span>
                    </TableCell>
                    <TableCell className="font-mono text-xs text-primary">{a.reference}</TableCell>
                    <TableCell><Badge variant="secondary" className="text-[10.5px]">{a.action}</Badge></TableCell>
                    <TableCell className="max-w-xs text-xs text-muted-foreground">
                      {a.previousValue && a.newValue ? (
                        <span className="mr-1.5 font-medium text-foreground">
                          {a.previousValue} → {a.newValue}.
                        </span>
                      ) : null}
                      {a.detail}
                    </TableCell>
                    <TableCell className="font-mono text-[10.5px] text-muted-foreground">{a.correlationId}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </Card>
      )}

      {/* ============ CASE DETAILS WORKSPACE DIALOG ============ */}
      <Dialog open={Boolean(selectedCase)} onOpenChange={open => !open && setSelectedCase(null)}>
        <DialogContent className="max-h-[90vh] max-w-4xl overflow-y-auto">
          {selectedCase && (
            <>
              <DialogHeader>
                <div className="flex flex-wrap items-center justify-between gap-2 pr-6">
                  <div>
                    <DialogTitle className="flex items-center gap-2 text-base">
                      <span className="font-mono text-primary">{selectedCase.id}</span>
                      <span>· {selectedCase.debtor}</span>
                    </DialogTitle>
                    <DialogDescription>
                      {selectedCase.originator} · Mandate {selectedCase.mandateId} · DRR {selectedCase.drrId} · {selectedCase.jurisdiction}
                    </DialogDescription>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge className={cn('border-0', STAGE_TONE[selectedCase.stage] ?? 'bg-muted')}>{selectedCase.stage}</Badge>
                    <Badge className={cn('border-0', SLA_TONE[selectedCase.sla])}>{selectedCase.sla}</Badge>
                  </div>
                </div>
              </DialogHeader>

              <Tabs value={detailTab} onValueChange={setDetailTab} className="mt-2">
                <TabsList className="flex h-auto w-full flex-wrap justify-start gap-1 bg-muted/60 p-1">
                  <TabsTrigger value="overview" className="text-xs">Overview</TabsTrigger>
                  <TabsTrigger value="mandate" className="text-xs">Mandate Scope</TabsTrigger>
                  <TabsTrigger value="team" className="text-xs">Ownership</TabsTrigger>
                  <TabsTrigger value="notes" className="text-xs">Notes ({selectedCaseNotes.length})</TabsTrigger>
                  <TabsTrigger value="tasks" className="text-xs">Tasks ({selectedCaseTasks.length})</TabsTrigger>
                  <TabsTrigger value="financials" className="text-xs">Financials</TabsTrigger>
                  <TabsTrigger value="audit" className="text-xs">Audit ({selectedCaseAudit.length})</TabsTrigger>
                </TabsList>

                <TabsContent value="overview" className="mt-3 space-y-4">
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                    <div className="rounded-xl border p-3">
                      <p className="text-[10.5px] text-muted-foreground">Principal</p>
                      <p className="text-sm font-bold tabular-nums">{formatUsd(selectedCase.principalUsd)}</p>
                    </div>
                    <div className="rounded-xl border p-3">
                      <p className="text-[10.5px] text-muted-foreground">Accrued</p>
                      <p className="text-sm font-bold tabular-nums">{formatUsd(selectedCase.accruedUsd)}</p>
                    </div>
                    <div className="rounded-xl border p-3">
                      <p className="text-[10.5px] text-muted-foreground">Verified Recovery</p>
                      <p className="text-sm font-bold tabular-nums text-success">{formatUsd(selectedCase.recoveredUsd)}</p>
                    </div>
                    <div className="rounded-xl border p-3">
                      <p className="text-[10.5px] text-muted-foreground">Disputed</p>
                      <p className="text-sm font-bold tabular-nums text-warning">{formatUsd(selectedCase.disputedUsd)}</p>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div className="space-y-1.5 rounded-xl border p-3 text-xs">
                      <p className="font-semibold">Classification & Identifiers</p>
                      <p className="text-muted-foreground">Invoice: <span className="font-mono text-foreground">{selectedCase.invoiceRef}</span></p>
                      <p className="text-muted-foreground">Debt Category: <span className="text-foreground">{selectedCase.debtCategory}</span></p>
                      <p className="text-muted-foreground">Security: <span className="text-foreground">{selectedCase.secured}</span> · {selectedCase.crossBorder}</p>
                      <p className="text-muted-foreground">Complexity: <span className="text-foreground">{selectedCase.complexity}</span></p>
                    </div>
                    <div className="space-y-2 rounded-xl border p-3 text-xs">
                      <p className="font-semibold">Priority & Objective</p>
                      <Select
                        value={selectedCase.priority}
                        disabled={readOnly}
                        onValueChange={v => handleUpdatePriority(selectedCase.id, v as CoreCaseRef['priority'])}
                      >
                        <SelectTrigger className="h-8 text-xs"><SelectValue /></SelectTrigger>
                        <SelectContent>
                          {(['Critical', 'High', 'Medium', 'Low'] as const).map(p => (
                            <SelectItem key={p} value={p} className="text-xs">{p}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <p className="text-muted-foreground">{selectedCase.recoveryObjective}</p>
                    </div>
                  </div>
                  {navigate && (
                    <div className="flex flex-wrap gap-2">
                      <Button size="xs" variant="outline" className="gap-1" onClick={() => navigate('/receivable-drr')}>
                        Open DRR Workspace <ExternalLink className="size-3" />
                      </Button>
                      <Button size="xs" variant="outline" className="gap-1" onClick={() => navigate('/documents-evidence')}>
                        Documents & Evidence <ExternalLink className="size-3" />
                      </Button>
                      <Button size="xs" variant="outline" className="gap-1" onClick={() => navigate('/debtor-investigation')}>
                        Debtor Investigation <ExternalLink className="size-3" />
                      </Button>
                      <Button size="xs" variant="outline" className="gap-1" onClick={() => navigate('/recovery-assessment')}>
                        Assessment <ExternalLink className="size-3" />
                      </Button>
                      <Button size="xs" variant="outline" className="gap-1" onClick={() => navigate('/recovery-strategy')}>
                        Strategy <ExternalLink className="size-3" />
                      </Button>
                    </div>
                  )}
                </TabsContent>

                <TabsContent value="mandate" className="mt-3 space-y-3">
                  {selectedMandateObj ? (
                    <>
                      <div className="rounded-xl border p-3 text-xs">
                        <p className="font-semibold">{selectedMandateObj.id} — {selectedMandateObj.title}</p>
                        <p className="mt-1 text-muted-foreground">
                          {selectedMandateObj.issuingEntity} · Expires {selectedMandateObj.expiryDate} · {selectedMandateObj.commissionTerms}
                        </p>
                      </div>
                      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                        {Object.entries(selectedMandateObj.authorisedScopes).map(([k, ok]) => (
                          <div
                            key={k}
                            className={cn(
                              'flex items-center justify-between rounded-xl border px-3 py-2 text-xs',
                              ok ? 'border-success/25 bg-success/5' : 'border-border/60 bg-muted/30 text-muted-foreground',
                            )}
                          >
                            <span className="capitalize">{k.replace(/([A-Z])/g, ' $1')}</span>
                            <Badge variant="outline" className="text-[10px]">{ok ? 'Allowed' : 'Restricted'}</Badge>
                          </div>
                        ))}
                      </div>
                    </>
                  ) : null}
                </TabsContent>

                <TabsContent value="team" className="mt-3">
                  <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 text-xs">
                    {[
                      ['Primary Manager', selectedCase.primaryManager],
                      ['Secondary Manager', selectedCase.secondaryManager],
                      ['Recovery Officer', selectedCase.recoveryOfficer],
                      ['Investigator', selectedCase.investigator],
                      ['Field Agent', selectedCase.fieldAgent],
                      ['Legal Officer', selectedCase.legalOfficer],
                      ['Finance Officer', selectedCase.financeOfficer],
                      ['Compliance Officer', selectedCase.complianceOfficer],
                    ].map(([label, val]) => (
                      <div key={label} className="rounded-xl border p-3">
                        <p className="text-[10.5px] text-muted-foreground">{label}</p>
                        <p className="mt-0.5 font-medium">{val}</p>
                      </div>
                    ))}
                  </div>
                </TabsContent>

                <TabsContent value="notes" className="mt-3 space-y-3">
                  {!readOnly && (
                    <form onSubmit={handleAddNote} className="space-y-2 rounded-xl border p-3">
                      <div className="flex flex-wrap gap-2">
                        <Select value={noteCat} onValueChange={v => setNoteCat(v as CaseNote['category'])}>
                          <SelectTrigger className="h-8 w-44 text-xs"><SelectValue /></SelectTrigger>
                          <SelectContent>
                            {(['Observation', 'Investigation Finding', 'Debtor Contact', 'Instruction'] as const).map(c => (
                              <SelectItem key={c} value={c} className="text-xs">{c}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <Select value={noteVis} onValueChange={v => setNoteVis(v as CaseNote['visibility'])}>
                          <SelectTrigger className="h-8 w-56 text-xs"><SelectValue /></SelectTrigger>
                          <SelectContent>
                            <SelectItem value="Internal Team" className="text-xs">Internal Team</SelectItem>
                            <SelectItem value="Restricted — Management & Legal" className="text-xs">Restricted — Management & Legal</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <Textarea
                        value={noteBody}
                        onChange={e => setNoteBody(e.target.value)}
                        placeholder="Record attributable observation or debtor update…"
                        rows={2}
                        className="text-xs"
                      />
                      <Button size="xs" type="submit">Add Note</Button>
                    </form>
                  )}
                  <div className="space-y-2">
                    {selectedCaseNotes.map(n => (
                      <div key={n.id} className="rounded-xl border p-3 text-xs">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-semibold">{n.author} · {n.category}</span>
                          <Badge variant="outline" className="text-[10px]">{n.visibility}</Badge>
                        </div>
                        <p className="mt-1 text-muted-foreground">{n.body}</p>
                        <p className="mt-1 text-[10px] text-muted-foreground">{n.timestamp}</p>
                      </div>
                    ))}
                  </div>
                </TabsContent>

                <TabsContent value="tasks" className="mt-3 space-y-2">
                  {selectedCaseTasks.map(t => (
                    <div key={t.id} className="flex items-center justify-between rounded-xl border p-3 text-xs">
                      <div>
                        <p className="font-medium">{t.title}</p>
                        <p className="text-[10.5px] text-muted-foreground">{t.owner} · Due {t.due}</p>
                      </div>
                      <Badge className={cn('border-0 text-[10.5px]', TASK_STATUS_TONE[t.status])}>{t.status}</Badge>
                    </div>
                  ))}
                  {selectedCaseTasks.length === 0 && (
                    <p className="py-4 text-center text-xs text-muted-foreground">No tasks logged for this case yet.</p>
                  )}
                </TabsContent>

                <TabsContent value="financials" className="mt-3 space-y-2 text-xs">
                  <div className="rounded-xl border border-warning/25 bg-warning/[0.06] p-3 text-warning">
                    Financial figures are synchronized read-only from the Digital Receivable Record and BoldFi settlement ledger.
                  </div>
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                    <div className="rounded-xl border p-3"><p className="text-muted-foreground">Referred Balance</p><p className="font-bold tabular-nums">{formatUsd(selectedCase.principalUsd + selectedCase.accruedUsd)}</p></div>
                    <div className="rounded-xl border p-3"><p className="text-muted-foreground">Verified Recovery</p><p className="font-bold tabular-nums text-success">{formatUsd(selectedCase.recoveredUsd)}</p></div>
                    <div className="rounded-xl border p-3"><p className="text-muted-foreground">Net Outstanding</p><p className="font-bold tabular-nums">{formatUsd(selectedCase.principalUsd + selectedCase.accruedUsd - selectedCase.recoveredUsd)}</p></div>
                  </div>
                </TabsContent>

                <TabsContent value="audit" className="mt-3 space-y-2">
                  {selectedCaseAudit.map(a => (
                    <div key={a.id} className="rounded-xl border p-3 text-xs">
                      <div className="flex items-center justify-between">
                        <span className="font-semibold">{a.action}</span>
                        <span className="font-mono text-[10.5px] text-muted-foreground">{a.timestamp}</span>
                      </div>
                      <p className="mt-1 text-muted-foreground">{a.actor} ({a.role}): {a.detail}</p>
                    </div>
                  ))}
                  {selectedCaseAudit.length === 0 && (
                    <p className="py-4 text-center text-xs text-muted-foreground">No recent audit entries for this case in session.</p>
                  )}
                </TabsContent>
              </Tabs>
            </>
          )}
        </DialogContent>
      </Dialog>

      {/* ============ NEW CASE INTAKE DIALOG ============ */}
      <Dialog open={intakeOpen} onOpenChange={setIntakeOpen}>
        <DialogContent className="max-h-[90vh] max-w-2xl overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Register New Recovery Case</DialogTitle>
            <DialogDescription>
              Cases must originate from an accepted mandate. Validation rules check scope, jurisdiction, DRR format, and duplicates.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleRegisterCase} className="space-y-4">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="space-y-1">
                <Label className="text-xs">Accepted Mandate</Label>
                <Select value={inMandate} onValueChange={setInMandate}>
                  <SelectTrigger className="h-9 text-xs"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {MANDATE_REFS.map(m => (
                      <SelectItem key={m.id} value={m.id} className="text-xs">
                        {m.id} · {m.jurisdiction} ({m.status})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1">
                <Label className="text-xs">Linked DRR Reference</Label>
                <Input value={inDrr} onChange={e => setInDrr(e.target.value)} className="h-9 font-mono text-xs" />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">Debtor Legal Entity</Label>
                <Input value={inDebtor} onChange={e => setInDebtor(e.target.value)} placeholder="e.g. Rift Valley Packaging Ltd" className="h-9 text-xs" />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">Originator Name</Label>
                <Input value={inOriginator} onChange={e => setInOriginator(e.target.value)} className="h-9 text-xs" />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">Invoice Reference</Label>
                <Input value={inInvoice} onChange={e => setInInvoice(e.target.value)} className="h-9 font-mono text-xs" />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">Referred Amount (USD)</Label>
                <Input value={inAmount} onChange={e => setInAmount(e.target.value)} className="h-9 text-xs tabular-nums" />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">Jurisdiction</Label>
                <Select value={inCountry} onValueChange={setInCountry}>
                  <SelectTrigger className="h-9 text-xs"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {['Kenya', 'Nigeria', 'Ghana', 'Zambia', 'Tanzania'].map(c => (
                      <SelectItem key={c} value={c} className="text-xs">{c}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1">
                <Label className="text-xs">Case Type</Label>
                <Select value={inCaseType} onValueChange={v => setInCaseType(v as CoreCaseRef['caseType'])}>
                  <SelectTrigger className="h-9 text-xs"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {(['Commercial Collection', 'Investigation', 'Structured Recovery', 'Field Recovery', 'Legal Recovery', 'Liquidation Referral'] as const).map(t => (
                      <SelectItem key={t} value={t} className="text-xs">{t}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1">
                <Label className="text-xs">Primary Case Manager</Label>
                <Select value={inManager} onValueChange={setInManager}>
                  <SelectTrigger className="h-9 text-xs"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {PARTNER_STAFF.map(s => (
                      <SelectItem key={s.name} value={s.name} className="text-xs">
                        {s.name} ({s.activeCases}/{s.maxCases})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1">
                <Label className="text-xs">Priority</Label>
                <Select value={inPriority} onValueChange={v => setInPriority(v as CoreCaseRef['priority'])}>
                  <SelectTrigger className="h-9 text-xs"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {(['Critical', 'High', 'Medium', 'Low'] as const).map(p => (
                      <SelectItem key={p} value={p} className="text-xs">{p}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1">
                <Label className="text-xs">Invoice Due Date</Label>
                <Input type="date" value={inDueDate} onChange={e => setInDueDate(e.target.value)} className="h-9 text-xs" />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">Target Completion Date</Label>
                <Input type="date" value={inTargetDate} onChange={e => setInTargetDate(e.target.value)} className="h-9 text-xs" />
              </div>
            </div>
            <div className="space-y-1">
              <Label className="text-xs">Recovery Objective</Label>
              <Textarea value={inObjective} onChange={e => setInObjective(e.target.value)} rows={2} className="text-xs" />
            </div>

            {/* Live Validation Checklist */}
            <div className={cn('rounded-xl border p-3 text-xs', intakeAllValid ? 'border-success/30 bg-success/5' : 'border-warning/30 bg-warning/5')}>
              <p className="mb-2 flex items-center gap-1.5 font-semibold">
                {intakeAllValid ? (
                  <><ShieldCheck className="size-4 text-success" /> All intake validation checks passed</>
                ) : (
                  <><ShieldAlert className="size-4 text-warning" /> Validation exception detected — case will route to BoldFi review</>
                )}
              </p>
              <div className="grid grid-cols-1 gap-1 sm:grid-cols-2">
                {intakeValidations.map(v => (
                  <div key={v.label} className="flex items-center gap-1.5 text-[11px]">
                    <span className={cn('size-2 rounded-full', v.ok ? 'bg-success' : 'bg-warning')} />
                    <span className={v.ok ? 'text-foreground' : 'font-medium text-warning'}>{v.label}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" size="sm" onClick={() => setIntakeOpen(false)}>Cancel</Button>
              <Button type="submit" size="sm">
                {intakeAllValid ? 'Register Case' : 'Log Intake Exception'}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* ============ ASSIGN RESOURCES DIALOG ============ */}
      <Dialog open={Boolean(assignCase)} onOpenChange={open => !open && setAssignCase(null)}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Assign Recovery Team — {assignCase?.id}</DialogTitle>
            <DialogDescription>Verify workload capacity, jurisdictional eligibility, and conflict clearance.</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSaveAssignment} className="space-y-3">
            {[
              ['Primary Case Manager', asPrimary, setAsPrimary],
              ['Recovery Officer', asRecovery, setAsRecovery],
              ['Legal Recovery Officer', asLegal, setAsLegal],
              ['Field Recovery Agent', asField, setAsField],
            ].map(([label, val, setter]) => (
              <div key={label as string} className="space-y-1">
                <Label className="text-xs">{label as string}</Label>
                <Select value={val as string} onValueChange={setter as (v: string) => void}>
                  <SelectTrigger className="h-9 text-xs"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {PARTNER_STAFF.map(s => (
                      <SelectItem key={s.name} value={s.name} className="text-xs">
                        {s.name} · {s.jurisdiction} ({s.activeCases}/{s.maxCases} cases)
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            ))}
            <label className="flex items-center gap-2 rounded-xl border p-2.5 text-xs">
              <Checkbox checked={asConflictClear} onCheckedChange={v => setAsConflictClear(Boolean(v))} />
              <span>Conflict-of-interest check cleared for all assigned personnel</span>
            </label>
            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" size="sm" onClick={() => setAssignCase(null)}>Cancel</Button>
              <Button type="submit" size="sm">Save Assignment</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* ============ CREATE TASK DIALOG ============ */}
      <Dialog open={taskModalOpen} onOpenChange={setTaskModalOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Create Operational Task</DialogTitle>
            <DialogDescription>Assign accountable follow-up work linked to a recovery case.</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleCreateTask} className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label className="text-xs">Case</Label>
                <Select value={tkCaseId} onValueChange={setTkCaseId}>
                  <SelectTrigger className="h-9 text-xs"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {cases.map(c => <SelectItem key={c.id} value={c.id} className="text-xs">{c.id}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1">
                <Label className="text-xs">Category</Label>
                <Select value={tkCategory} onValueChange={setTkCategory}>
                  <SelectTrigger className="h-9 text-xs"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {['Investigation', 'Evidence Review', 'Debtor Engagement', 'Payment Follow-up', 'Field Recovery', 'Legal Enforcement'].map(cat => (
                      <SelectItem key={cat} value={cat} className="text-xs">{cat}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-1">
              <Label className="text-xs">Task Description</Label>
              <Input value={tkTitle} onChange={e => setTkTitle(e.target.value)} placeholder="Actionable task summary…" className="h-9 text-xs" />
            </div>
            <div className="grid grid-cols-3 gap-2">
              <div className="space-y-1">
                <Label className="text-xs">Owner</Label>
                <Select value={tkOwner} onValueChange={setTkOwner}>
                  <SelectTrigger className="h-9 text-xs"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {PARTNER_STAFF.map(s => <SelectItem key={s.name} value={s.name} className="text-xs">{s.name}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1">
                <Label className="text-xs">Due Date</Label>
                <Input type="date" value={tkDue} onChange={e => setTkDue(e.target.value)} className="h-9 text-xs" />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">Priority</Label>
                <Select value={tkPriority} onValueChange={v => setTkPriority(v as CaseTask['priority'])}>
                  <SelectTrigger className="h-9 text-xs"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {(['Critical', 'High', 'Medium', 'Low'] as const).map(p => <SelectItem key={p} value={p} className="text-xs">{p}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-1">
              <Label className="text-xs">Dependency (optional)</Label>
              <Input value={tkDependency} onChange={e => setTkDependency(e.target.value)} placeholder="e.g. Prior DRR verification" className="h-9 text-xs" />
            </div>
            <div className="flex flex-wrap gap-4 text-xs">
              <label className="flex items-center gap-2">
                <Checkbox checked={tkMandatory} onCheckedChange={v => setTkMandatory(Boolean(v))} /> Mandatory for closure
              </label>
              <label className="flex items-center gap-2">
                <Checkbox checked={tkEvidence} onCheckedChange={v => setTkEvidence(Boolean(v))} /> Completion evidence required
              </label>
            </div>
            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" size="sm" onClick={() => setTaskModalOpen(false)}>Cancel</Button>
              <Button type="submit" size="sm">Create Task</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* ============ ESCALATION DIALOG ============ */}
      <Dialog open={escModalOpen} onOpenChange={setEscModalOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Raise Case Escalation</DialogTitle>
            <DialogDescription>Route an operational, legal, risk, or compliance exception for management intervention.</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleRaiseEscalation} className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label className="text-xs">Case</Label>
                <Select value={escCaseId} onValueChange={setEscCaseId}>
                  <SelectTrigger className="h-9 text-xs"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {cases.map(c => <SelectItem key={c.id} value={c.id} className="text-xs">{c.id}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1">
                <Label className="text-xs">Escalation Type</Label>
                <Select value={escType} onValueChange={v => setEscType(v as EscalationItem['type'])}>
                  <SelectTrigger className="h-9 text-xs"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {(['SLA Breach', 'Legal', 'Compliance', 'Risk', 'Management'] as const).map(t => (
                      <SelectItem key={t} value={t} className="text-xs">{t}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-1">
              <Label className="text-xs">Severity</Label>
              <Select value={escSeverity} onValueChange={v => setEscSeverity(v as EscalationItem['severity'])}>
                <SelectTrigger className="h-9 text-xs"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {(['Critical', 'High', 'Medium'] as const).map(s => <SelectItem key={s} value={s} className="text-xs">{s}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1">
              <Label className="text-xs">Reason & Recommended Action</Label>
              <Textarea value={escReason} onChange={e => setEscReason(e.target.value)} rows={3} className="text-xs" />
            </div>
            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" size="sm" onClick={() => setEscModalOpen(false)}>Cancel</Button>
              <Button type="submit" size="sm" variant="destructive">Submit Escalation</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* ============ HOLD / TRANSFER / REOPEN DIALOGS ============ */}
      <Dialog open={Boolean(holdCase)} onOpenChange={open => !open && setHoldCase(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Suspend / Hold Case — {holdCase?.id}</DialogTitle>
            <DialogDescription>Specify suspension reason and resumption condition.</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleHoldCase} className="space-y-3">
            <Textarea value={holdReason} onChange={e => setHoldReason(e.target.value)} placeholder="Suspension reason (e.g. open dispute review, court stay)…" rows={2} className="text-xs" />
            <Input value={holdResumption} onChange={e => setHoldResumption(e.target.value)} placeholder="Resumption condition" className="h-9 text-xs" />
            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" size="sm" onClick={() => setHoldCase(null)}>Cancel</Button>
              <Button type="submit" size="sm">Place on Hold</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={Boolean(transferCase)} onOpenChange={open => !open && setTransferCase(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Transfer & Handover — {transferCase?.id}</DialogTitle>
            <DialogDescription>Receiving team acknowledgement will be recorded in the audit log.</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleTransferCase} className="space-y-3">
            <Select value={transferTeam} onValueChange={setTransferTeam}>
              <SelectTrigger className="h-9 text-xs"><SelectValue /></SelectTrigger>
              <SelectContent>
                {['East Africa Legal & Enforcement', 'West Africa Commercial Desk', 'Special Situations & Liquidation', 'Investigation & Tracing Unit'].map(t => (
                  <SelectItem key={t} value={t} className="text-xs">{t}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={transferOwner} onValueChange={setTransferOwner}>
              <SelectTrigger className="h-9 text-xs"><SelectValue /></SelectTrigger>
              <SelectContent>
                {PARTNER_STAFF.map(s => <SelectItem key={s.name} value={s.name} className="text-xs">{s.name}</SelectItem>)}
              </SelectContent>
            </Select>
            <Textarea value={transferNote} onChange={e => setTransferNote(e.target.value)} placeholder="Handover notes & pending commitments…" rows={2} className="text-xs" />
            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" size="sm" onClick={() => setTransferCase(null)}>Cancel</Button>
              <Button type="submit" size="sm">Confirm Transfer</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={Boolean(reopenCase)} onOpenChange={open => !open && setReopenCase(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Request Case Reopening — {reopenCase?.id}</DialogTitle>
            <DialogDescription>Provide justification for additional recovery activity on a closed case.</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleReopenCase} className="space-y-3">
            <Textarea value={reopenReason} onChange={e => setReopenReason(e.target.value)} placeholder="Reason (e.g. new debtor assets identified, bounced settlement)…" rows={3} className="text-xs" />
            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" size="sm" onClick={() => setReopenCase(null)}>Cancel</Button>
              <Button type="submit" size="sm">Reopen Case</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
        </div>
      </div>
    </div>
  );
}
