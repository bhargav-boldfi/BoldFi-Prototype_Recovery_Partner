import { useState } from 'react';
import {
  CheckCircle2,
  ClipboardCheck,
  Download,
  History,
  KeyRound,
  Lock,
  Plus,
  Search,
  ShieldAlert,
  ShieldCheck,
  UserCheck,
  UserPlus,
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
import { AdminControlBanner, canAdminOrg, canApprovePrivileged, downloadCsv } from './group-h-data';

type TabId = 'directory' | 'roles' | 'teams' | 'security' | 'reviews' | 'requests';

interface UserRow {
  id: string;
  name: string;
  email: string;
  role: string;
  team: string;
  jurisdictions: string;
  mfa: 'Enrolled' | 'Pending';
  lastLogin: string;
  status: 'Active' | 'Invited' | 'Suspended' | 'Offboarded';
}

interface TeamRow {
  id: string;
  name: string;
  lead: string;
  members: number;
  mandates: string;
  jurisdictions: string;
}

interface SessionRow {
  id: string;
  user: string;
  device: string;
  ip: string;
  location: string;
  started: string;
  status: 'Active' | 'Revoked';
}

interface ReviewRow {
  id: string;
  user: string;
  role: string;
  scope: string;
  reviewer: string;
  due: string;
  status: 'Pending Review' | 'Certified' | 'Removed';
}

interface PrivilegedRequest {
  id: string;
  requester: string;
  targetUser: string;
  scopeRequested: string;
  justification: string;
  submittedAt: string;
  status: 'Pending Approval' | 'Approved' | 'Rejected';
}

const TABS = [
  { id: 'directory', label: 'Users & Directory', icon: Users },
  { id: 'roles', label: 'Roles & Permissions', icon: ShieldCheck },
  { id: 'teams', label: 'Teams & Scope', icon: UserCheck },
  { id: 'security', label: 'MFA & Sessions', icon: Lock },
  { id: 'reviews', label: 'Access Reviews', icon: ClipboardCheck },
  { id: 'requests', label: 'Privileged & Audit', icon: KeyRound },
] as const;

const INITIAL_USERS: UserRow[] = [
  { id: 'USR-01', name: 'S. Wanjiku', email: 's.wanjiku@apexrecovery.example', role: 'Partner Administrator', team: 'Executive', jurisdictions: 'KE, NG, GH, TZ', mfa: 'Enrolled', lastLogin: 'Today, 09:42', status: 'Active' },
  { id: 'USR-02', name: 'T. Balogun', email: 't.balogun@apexrecovery.example', role: 'Operations Manager', team: 'West Africa Desk', jurisdictions: 'NG, GH', mfa: 'Enrolled', lastLogin: 'Today, 08:15', status: 'Active' },
  { id: 'USR-03', name: 'K. Mensah', email: 'k.mensah@apexrecovery.example', role: 'Legal Recovery Officer', team: 'Legal Enforcement', jurisdictions: 'GH, NG', mfa: 'Enrolled', lastLogin: 'Yesterday, 17:30', status: 'Active' },
  { id: 'USR-04', name: 'L. Njoroge', email: 'l.njoroge@apexrecovery.example', role: 'Case Manager', team: 'East Africa Desk', jurisdictions: 'KE, TZ', mfa: 'Enrolled', lastLogin: 'Today, 10:02', status: 'Active' },
  { id: 'USR-05', name: 'D. Ochieng', email: 'd.ochieng@apexrecovery.example', role: 'Field Recovery Agent', team: 'Field Ops KE/TZ', jurisdictions: 'KE, TZ', mfa: 'Enrolled', lastLogin: 'Yesterday, 14:22', status: 'Active' },
  { id: 'USR-06', name: 'A. Kamara', email: 'a.kamara@apexrecovery.example', role: 'Compliance Officer', team: 'Risk & Compliance', jurisdictions: 'KE, NG, GH, TZ', mfa: 'Enrolled', lastLogin: 'Today, 09:11', status: 'Active' },
  { id: 'USR-07', name: 'R. Adebayo', email: 'r.adebayo@apexrecovery.example', role: 'Finance Officer', team: 'Finance & Billing', jurisdictions: 'KE, NG, GH, TZ', mfa: 'Enrolled', lastLogin: 'Today, 11:04', status: 'Active' },
  { id: 'USR-08', name: 'E. Owusu', email: 'e.owusu@apexrecovery.example', role: 'Reporting Analyst', team: 'BI & Analytics', jurisdictions: 'KE, NG, GH, TZ', mfa: 'Pending', lastLogin: 'Never', status: 'Invited' },
];

const ROLE_CATALOGUE = [
  { name: 'Partner Administrator', users: 2, level: 'Privileged', perms: { mandates: 'Approve', cases: 'Full', documents: 'Full', legal: 'View', liquidation: 'Approve', proceeds: 'Approve', billing: 'Full', compliance: 'View', reports: 'Full', users: 'Full', api: 'Full' } },
  { name: 'Operations Manager', users: 3, level: 'Elevated', perms: { mandates: 'Approve', cases: 'Full', documents: 'Full', legal: 'View', liquidation: 'Submit', proceeds: 'View', billing: 'View', compliance: 'View', reports: 'Full', users: 'View', api: 'View' } },
  { name: 'Case Manager', users: 11, level: 'Standard', perms: { mandates: 'View', cases: 'Full', documents: 'Write', legal: 'Submit', liquidation: 'Submit', proceeds: 'View', billing: 'None', compliance: 'Submit', reports: 'View', users: 'None', api: 'None' } },
  { name: 'Recovery Officer', users: 18, level: 'Standard', perms: { mandates: 'View', cases: 'Execute', documents: 'Write', legal: 'None', liquidation: 'None', proceeds: 'Submit', billing: 'None', compliance: 'Submit', reports: 'None', users: 'None', api: 'None' } },
  { name: 'Field Recovery Agent', users: 12, level: 'Restricted', perms: { mandates: 'None', cases: 'Assigned', documents: 'Upload', legal: 'None', liquidation: 'None', proceeds: 'None', billing: 'None', compliance: 'Submit', reports: 'None', users: 'None', api: 'None' } },
  { name: 'Legal Recovery Officer', users: 4, level: 'Elevated', perms: { mandates: 'View', cases: 'Execute', documents: 'Full', legal: 'Full', liquidation: 'Review', proceeds: 'View', billing: 'None', compliance: 'View', reports: 'View', users: 'None', api: 'None' } },
  { name: 'Settlement Officer', users: 3, level: 'Standard', perms: { mandates: 'View', cases: 'Execute', documents: 'Write', legal: 'View', liquidation: 'None', proceeds: 'Submit', billing: 'None', compliance: 'View', reports: 'View', users: 'None', api: 'None' } },
  { name: 'Liquidation Specialist', users: 2, level: 'Elevated', perms: { mandates: 'View', cases: 'View', documents: 'Write', legal: 'View', liquidation: 'Full', proceeds: 'View', billing: 'None', compliance: 'View', reports: 'View', users: 'None', api: 'None' } },
  { name: 'Finance Officer', users: 3, level: 'Privileged', perms: { mandates: 'View', cases: 'View', documents: 'View', legal: 'None', liquidation: 'View', proceeds: 'Full', billing: 'Full', compliance: 'View', reports: 'Full', users: 'None', api: 'None' } },
  { name: 'Compliance Officer', users: 2, level: 'Privileged', perms: { mandates: 'Audit', cases: 'Audit', documents: 'Audit', legal: 'Audit', liquidation: 'Audit', proceeds: 'Audit', billing: 'Audit', compliance: 'Full', reports: 'Audit', users: 'Approve', api: 'Audit' } },
  { name: 'Reporting Analyst', users: 2, level: 'Read-only', perms: { mandates: 'View', cases: 'View', documents: 'None', legal: 'None', liquidation: 'View', proceeds: 'View', billing: 'View', compliance: 'View', reports: 'Full', users: 'None', api: 'None' } },
  { name: 'API / Integration Admin', users: 2, level: 'Privileged', perms: { mandates: 'None', cases: 'None', documents: 'None', legal: 'None', liquidation: 'None', proceeds: 'None', billing: 'None', compliance: 'View', reports: 'None', users: 'None', api: 'Full' } },
];

const INITIAL_TEAMS: TeamRow[] = [
  { id: 'TM-01', name: 'East Africa Desk', lead: 'L. Njoroge', members: 18, mandates: 'MND-KE-041, MND-TZ-015', jurisdictions: 'Kenya, Tanzania' },
  { id: 'TM-02', name: 'West Africa Desk', lead: 'T. Balogun', members: 16, mandates: 'MND-NG-019, MND-GH-012', jurisdictions: 'Nigeria, Ghana' },
  { id: 'TM-03', name: 'Legal Enforcement', lead: 'K. Mensah', members: 6, mandates: 'All Active Mandates', jurisdictions: 'KE, NG, GH, TZ' },
  { id: 'TM-04', name: 'Field Ops KE/TZ', lead: 'D. Ochieng', members: 12, mandates: 'MND-KE-041, MND-TZ-015', jurisdictions: 'Kenya, Tanzania' },
  { id: 'TM-05', name: 'Finance & Billing', lead: 'R. Adebayo', members: 4, mandates: 'Tenant Wide', jurisdictions: 'KE, NG, GH, TZ' },
];

const INITIAL_SESSIONS: SessionRow[] = [
  { id: 'SES-91', user: 'S. Wanjiku', device: 'Chrome 132 · Windows 11', ip: '197.232.14.88', location: 'Nairobi, KE', started: '09:42 EAT', status: 'Active' },
  { id: 'SES-92', user: 'T. Balogun', device: 'Edge 131 · macOS', ip: '102.89.32.114', location: 'Lagos, NG', started: '08:15 WAT', status: 'Active' },
  { id: 'SES-93', user: 'R. Adebayo', device: 'Chrome 132 · Windows 11', ip: '102.89.32.119', location: 'Lagos, NG', started: '11:04 WAT', status: 'Active' },
  { id: 'SES-94', user: 'D. Ochieng', device: 'BoldFi Field App · Android 15', ip: '41.90.118.20', location: 'Mombasa, KE', started: '07:50 EAT', status: 'Active' },
];

const INITIAL_REVIEWS: ReviewRow[] = [
  { id: 'REV-301', user: 'R. Adebayo', role: 'Finance Officer', scope: 'All Mandates · Payout Requests', reviewer: 'A. Kamara', due: '31 Dec 2026', status: 'Pending Review' },
  { id: 'REV-302', user: 'K. Mensah', role: 'Legal Recovery Officer', scope: 'GH, NG · Legal Enforcement', reviewer: 'S. Wanjiku', due: '31 Dec 2026', status: 'Pending Review' },
  { id: 'REV-303', user: 'E. Owusu', role: 'Reporting Analyst', scope: 'Read-only BI Exports', reviewer: 'S. Wanjiku', due: '05 Jan 2027', status: 'Pending Review' },
  { id: 'REV-298', user: 'L. Njoroge', role: 'Case Manager', scope: 'KE, TZ · Active Portfolio', reviewer: 'S. Wanjiku', due: '15 Dec 2026', status: 'Certified' },
];

const INITIAL_REQUESTS: PrivilegedRequest[] = [
  {
    id: 'PRV-209',
    requester: 'S. Wanjiku',
    targetUser: 'R. Adebayo',
    scopeRequested: 'Billing Admin + API Key Manager',
    justification: 'Interim cover for Q1 ERP integration rollout and subscription renewal.',
    submittedAt: '24 Dec 2026',
    status: 'Pending Approval',
  },
  {
    id: 'PRV-204',
    requester: 'T. Balogun',
    targetUser: 'K. Mensah',
    scopeRequested: 'Cross-border Legal Hold Read',
    justification: 'Support MND-TZ-015 dispute discovery pack.',
    submittedAt: '12 Dec 2026',
    status: 'Approved',
  },
];

const LIFECYCLE_EVENTS = [
  { type: 'Joiner', user: 'E. Owusu', detail: 'Invited as Reporting Analyst · MFA setup pending', date: '24 Dec 2026' },
  { type: 'Mover', user: 'L. Njoroge', detail: 'Added MND-TZ-015 scope after Tanzania licence approval', date: '18 Dec 2026' },
  { type: 'Leaver', user: 'P. Otieno', detail: 'Access revoked immediately · 4 active cases reassigned to D. Ochieng', date: '05 Dec 2026' },
];

export function UserAccessManagementModule({
  activeRole,
  navigate,
}: {
  activeRole?: RoleId;
  navigate?: (path: string) => void;
}) {
  const canEdit = canAdminOrg(activeRole);
  const currentActorName = activeRole === 'compliance-officer' ? 'A. Kamara' : 'S. Wanjiku';
  const [tab, setTab] = useState<TabId>('directory');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [sessionFilter, setSessionFilter] = useState('');

  const [users, setUsers] = useState(INITIAL_USERS);
  const [selectedUser, setSelectedUser] = useState<UserRow | null>(null);
  const [editUserRole, setEditUserRole] = useState('');
  const [editUserTeam, setEditUserTeam] = useState('');
  const [editUserJuris, setEditUserJuris] = useState('');
  const [selectedRoleName, setSelectedRoleName] = useState(ROLE_CATALOGUE[0].name);
  const [teams, setTeams] = useState(INITIAL_TEAMS);
  const [sessions, setSessions] = useState(INITIAL_SESSIONS);
  const [reviews, setReviews] = useState(INITIAL_REVIEWS);
  const [requests, setRequests] = useState(INITIAL_REQUESTS);
  const [auditLog, setAuditLog] = useState([
    { id: 'IAM-882', at: '24 Dec 2026 · 14:10', actor: 'S. Wanjiku', action: 'Privileged request PRV-209 submitted', target: 'R. Adebayo' },
    { id: 'IAM-881', at: '24 Dec 2026 · 09:30', actor: 'S. Wanjiku', action: 'Invited Reporting Analyst', target: 'E. Owusu' },
    { id: 'IAM-880', at: '05 Dec 2026 · 16:02', actor: 'A. Kamara', action: 'Offboarded user & revoked tokens', target: 'P. Otieno' },
  ]);

  // Policies
  const [requireMfa, setRequireMfa] = useState(true);
  const [ssoEnabled, setSsoEnabled] = useState(true);
  const [idleTimeout, setIdleTimeout] = useState('30 min');

  // Modals
  const [inviteOpen, setInviteOpen] = useState(false);
  const [invName, setInvName] = useState('');
  const [invEmail, setInvEmail] = useState('');
  const [invRole, setInvRole] = useState('Case Manager');
  const [invTeam, setInvTeam] = useState('East Africa Desk');
  const [invScope, setInvScope] = useState('KE, TZ');
  const [invError, setInvError] = useState<string | null>(null);

  const [teamModalOpen, setTeamModalOpen] = useState(false);
  const [editingTeamId, setEditingTeamId] = useState<string | null>(null);
  const [newTeamName, setNewTeamName] = useState('');
  const [newTeamLead, setNewTeamLead] = useState('L. Njoroge');
  const [newTeamMandates, setNewTeamMandates] = useState('MND-KE-041');
  const [newTeamJuris, setNewTeamJuris] = useState('Kenya');

  const [prvModalOpen, setPrvModalOpen] = useState(false);
  const [prvTarget, setPrvTarget] = useState('L. Njoroge');
  const [prvScope, setPrvScope] = useState('');
  const [prvReason, setPrvReason] = useState('');

  const [bannerMsg, setBannerMsg] = useState<string | null>(null);

  const notify = (msg: string) => {
    setBannerMsg(msg);
    setTimeout(() => setBannerMsg(null), 4000);
  };

  const logAction = (action: string, target: string) => {
    setAuditLog(prev => [
      { id: `IAM-${883 + prev.length}`, at: 'Just now', actor: currentActorName, action, target },
      ...prev,
    ]);
  };

  const filteredUsers = users.filter(u => {
    const q = search.trim().toLowerCase();
    const matchQ = !q || u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q) || u.role.toLowerCase().includes(q);
    const matchS = statusFilter === 'All' || u.status === statusFilter;
    return matchQ && matchS;
  });

  const openUserSheet = (u: UserRow) => {
    setSelectedUser(u);
    setEditUserRole(u.role);
    setEditUserTeam(u.team);
    setEditUserJuris(u.jurisdictions);
  };

  const handleSaveUserScope = () => {
    if (!selectedUser) return;
    const updated: UserRow = { ...selectedUser, role: editUserRole, team: editUserTeam, jurisdictions: editUserJuris };
    setUsers(prev => prev.map(u => (u.id === updated.id ? updated : u)));
    setSelectedUser(updated);
    logAction(`Updated scope (${editUserRole} · ${editUserJuris})`, updated.name);
    notify(`Updated role & jurisdiction scope for ${updated.name}.`);
  };

  const handleInvite = () => {
    if (!invName.trim() || !invEmail.includes('@') || !invScope.trim()) {
      setInvError('Provide full name, valid corporate email, and jurisdiction scope.');
      return;
    }
    const newUser: UserRow = {
      id: `USR-0${users.length + 1}`,
      name: invName.trim(),
      email: invEmail.trim(),
      role: invRole,
      team: invTeam,
      jurisdictions: invScope.trim(),
      mfa: 'Pending',
      lastLogin: 'Never',
      status: 'Invited',
    };
    setUsers(prev => [newUser, ...prev]);
    logAction(`Invited user (${invRole})`, newUser.name);
    setInviteOpen(false);
    setInvName('');
    setInvEmail('');
    setInvError(null);
    notify(`Invitation dispatched to ${newUser.email}. MFA enrolment required on first login.`);
  };

  const handleUserStatus = (id: string, next: UserRow['status']) => {
    setUsers(prev => prev.map(u => (u.id === id ? { ...u, status: next } : u)));
    const target = users.find(u => u.id === id);
    if (target) {
      logAction(`User status changed to ${next}`, target.name);
      if (selectedUser?.id === id) setSelectedUser({ ...target, status: next });
      if (next === 'Suspended' || next === 'Offboarded') {
        setSessions(prev => prev.map(s => (s.user === target.name ? { ...s, status: 'Revoked' } : s)));
      }
    }
  };

  const handleRevokeSession = (id: string) => {
    const s = sessions.find(x => x.id === id);
    setSessions(prev => prev.map(x => (x.id === id ? { ...x, status: 'Revoked' } : x)));
    if (s) logAction(`Session ${id} revoked`, s.user);
    notify(`Session ${id} terminated.`);
  };

  const handleRevokeAllSessions = () => {
    setSessions(prev => prev.map(x => ({ ...x, status: 'Revoked' })));
    logAction('Emergency revoke all active sessions', 'Tenant Wide');
    notify('All active sessions revoked across tenant devices.');
  };

  const handleReviewAction = (id: string, status: 'Certified' | 'Removed') => {
    const r = reviews.find(x => x.id === id);
    setReviews(prev => prev.map(x => (x.id === id ? { ...x, status } : x)));
    if (r) logAction(`Access review marked ${status}`, r.user);
  };

  const handlePrvDecision = (id: string, decision: 'Approved' | 'Rejected') => {
    const req = requests.find(r => r.id === id);
    if (!req) return;
    if (req.requester === currentActorName) {
      notify('Self-approval blocked: switch role perspective to Compliance Officer (A. Kamara) or another administrator to review.');
      return;
    }
    setRequests(prev => prev.map(r => (r.id === id ? { ...r, status: decision } : r)));
    logAction(`Privileged request ${id} ${decision}`, req.targetUser);
    notify(`Request ${id} ${decision.toLowerCase()}.`);
  };

  const handleCreatePrv = () => {
    if (!prvScope.trim()) return;
    const id = `PRV-${210 + requests.length}`;
    setRequests(prev => [
      {
        id,
        requester: currentActorName,
        targetUser: prvTarget,
        scopeRequested: prvScope.trim(),
        justification: prvReason.trim() || 'Operational requirement',
        submittedAt: '26 Dec 2026',
        status: 'Pending Approval',
      },
      ...prev,
    ]);
    logAction(`Submitted privileged request ${id}`, prvTarget);
    setPrvModalOpen(false);
    setPrvScope('');
    setPrvReason('');
    notify(`Request ${id} submitted. Second-approver sign-off required.`);
  };

  const openEditTeam = (t: TeamRow) => {
    setEditingTeamId(t.id);
    setNewTeamName(t.name);
    setNewTeamLead(t.lead);
    setNewTeamMandates(t.mandates);
    setNewTeamJuris(t.jurisdictions);
    setTeamModalOpen(true);
  };

  const handleSaveTeam = () => {
    if (!newTeamName.trim()) return;
    if (editingTeamId) {
      setTeams(prev =>
        prev.map(t =>
          t.id === editingTeamId
            ? { ...t, name: newTeamName.trim(), lead: newTeamLead, mandates: newTeamMandates, jurisdictions: newTeamJuris }
            : t,
        ),
      );
      logAction(`Updated team ${newTeamName.trim()}`, newTeamLead);
      notify(`Team ${newTeamName.trim()} updated.`);
    } else {
      setTeams(prev => [
        ...prev,
        { id: `TM-0${prev.length + 1}`, name: newTeamName.trim(), lead: newTeamLead, members: 1, mandates: newTeamMandates, jurisdictions: newTeamJuris },
      ]);
      logAction(`Created team ${newTeamName.trim()}`, newTeamLead);
      notify(`Team ${newTeamName.trim()} created.`);
    }
    setTeamModalOpen(false);
    setEditingTeamId(null);
    setNewTeamName('');
  };

  const selectedRole = ROLE_CATALOGUE.find(r => r.name === selectedRoleName) ?? ROLE_CATALOGUE[0];
  const visibleSessions = sessions.filter(s => {
    const q = sessionFilter.trim().toLowerCase();
    return !q || s.user.toLowerCase().includes(q) || s.device.toLowerCase().includes(q) || s.location.toLowerCase().includes(q);
  });

  return (
    <div className={OVERVIEW_UI.shell}>
      <ModuleHero
        title="User, Roles & Access Management"
        description="Administer workforce directory, invitations, 12 standard roles, team and jurisdiction access matrices, MFA enforcement, active sessions, quarterly access reviews, and maker-checker privileged access."
        actions={
          <Button size="sm" className="h-8 gap-1.5 text-xs shadow-sm" disabled={!canEdit} onClick={() => setInviteOpen(true)}>
            <UserPlus className="size-3.5" /> Invite User
          </Button>
        }
        notice={
          bannerMsg ? (
            <div className="flex w-full items-center gap-2 text-xs text-primary">
              <CheckCircle2 className="size-4 shrink-0" />
              <span>{bannerMsg}</span>
            </div>
          ) : (
            <div className="flex w-full flex-wrap items-center justify-between gap-2 text-xs">
              <span className="text-muted-foreground">
                Acting as <strong className="text-foreground">{currentActorName}</strong> — creator self-approval is strictly blocked on privileged requests.
              </span>
              <StatusPill status={`MFA: ${requireMfa ? 'Mandatory' : 'Optional'}`} tone={requireMfa ? 'success' : 'warning'} />
            </div>
          )
        }
      />

      <AdminControlBanner label="Identity & Access · Least-Privilege Tenant Controls" navigate={navigate} />

      <div className={OVERVIEW_UI.tabsShell}>
        <ModuleTabBar tabs={TABS} activeId={tab} onChange={setTab} layoutId="iam-tabs" />

        <div className={OVERVIEW_UI.tabBody}>
          {tab === 'directory' && (
            <>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                <KpiTile icon={Users} label="Workforce Directory" value={`${users.length} / 64`} note="Key leads shown · 64 tenant seats" tone="info" />
                <KpiTile icon={Lock} label="MFA Enrolment" value={`${Math.round((users.filter(u => u.mfa === 'Enrolled').length / users.length) * 100)}%`} note="Hardware & TOTP allowed" tone="success" />
                <KpiTile icon={ClipboardCheck} label="Reviews Due" value={reviews.filter(r => r.status === 'Pending Review').length} note="Q4 certification window" tone="warning" onClick={() => setTab('reviews')} />
                <KpiTile icon={ShieldAlert} label="Privileged Pending" value={requests.filter(r => r.status === 'Pending Approval').length} note="Second approver required" tone="warning" onClick={() => setTab('requests')} />
              </div>

              <PanelCard
                icon={Users}
                title="Workforce Directory"
                description="Click any user to edit role, team, jurisdictions, MFA reset, session state, and lifecycle actions"
                action={
                  <div className="flex flex-wrap items-center gap-2">
                    <div className="relative">
                      <Search className="pointer-events-none absolute top-2 left-2.5 size-3.5 text-muted-foreground" />
                      <Input className="h-8 w-48 pl-8 text-xs" placeholder="Search name, email, role..." value={search} onChange={e => setSearch(e.target.value)} />
                    </div>
                    <Select value={statusFilter} onValueChange={setStatusFilter}>
                      <SelectTrigger className="h-8 w-32 text-xs"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="All">All Status</SelectItem>
                        <SelectItem value="Active">Active</SelectItem>
                        <SelectItem value="Invited">Invited</SelectItem>
                        <SelectItem value="Suspended">Suspended</SelectItem>
                        <SelectItem value="Offboarded">Offboarded</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                }
              >
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>User</TableHead>
                        <TableHead>Role</TableHead>
                        <TableHead>Team</TableHead>
                        <TableHead>Jurisdictions</TableHead>
                        <TableHead>MFA</TableHead>
                        <TableHead>Last Login</TableHead>
                        <TableHead>Status</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredUsers.map(u => (
                        <TableRow key={u.id} className="cursor-pointer hover:bg-muted/40" onClick={() => openUserSheet(u)}>
                          <TableCell>
                            <p className="text-xs font-semibold">{u.name}</p>
                            <p className="text-[11px] text-muted-foreground">{u.email}</p>
                          </TableCell>
                          <TableCell className="text-xs">{u.role}</TableCell>
                          <TableCell className="text-xs">{u.team}</TableCell>
                          <TableCell className="text-xs font-medium">{u.jurisdictions}</TableCell>
                          <TableCell><StatusPill status={u.mfa} tone={u.mfa === 'Enrolled' ? 'success' : 'warning'} /></TableCell>
                          <TableCell className="text-xs tabular-nums text-muted-foreground">{u.lastLogin}</TableCell>
                          <TableCell><StatusPill status={u.status} /></TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </PanelCard>
            </>
          )}

          {tab === 'roles' && (
            <div className="grid gap-5 xl:grid-cols-3">
              <PanelCard icon={ShieldCheck} title="Role Catalogue (12 Standard Roles)" description="Select a role to inspect granular domain permissions" className="xl:col-span-2">
                <div className="grid gap-2.5 sm:grid-cols-2">
                  {ROLE_CATALOGUE.map(r => (
                    <button
                      key={r.name}
                      type="button"
                      onClick={() => setSelectedRoleName(r.name)}
                      className={`rounded-xl border p-3.5 text-left transition-colors ${
                        selectedRoleName === r.name ? 'border-primary bg-primary/[0.06]' : 'border-border/60 bg-background/60 hover:border-primary/40'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <p className="text-xs font-semibold text-foreground">{r.name}</p>
                        <StatusPill status={r.level} tone={r.level === 'Privileged' ? 'violet' : r.level === 'Elevated' ? 'info' : 'neutral'} />
                      </div>
                      <p className="mt-1 text-[11px] text-muted-foreground">{r.users} assigned users</p>
                    </button>
                  ))}
                </div>
              </PanelCard>

              <PanelCard icon={KeyRound} title={selectedRole.name} description={`${selectedRole.level} permission profile (11 domains)`}>
                <div className="space-y-1.5 text-xs">
                  {Object.entries(selectedRole.perms).map(([domain, access]) => (
                    <div key={domain} className="flex items-center justify-between rounded-lg border border-border/60 bg-background/60 px-3 py-2">
                      <span className="capitalize font-medium">{domain}</span>
                      <StatusPill status={access} tone={access === 'Full' || access === 'Approve' ? 'info' : access === 'None' ? 'neutral' : 'success'} />
                    </div>
                  ))}
                </div>
                <p className="mt-3 text-[11px] text-muted-foreground">
                  Core role definitions are centrally governed. Partner administrators assign approved roles within tenant boundaries.
                </p>
              </PanelCard>
            </div>
          )}

          {tab === 'teams' && (
            <div className="space-y-5">
              <PanelCard
                icon={Users}
                title="Team Management & Scope"
                description="Operational desks, mandate bindings, and regional coverage"
                action={
                  <Button
                    size="sm"
                    className="h-8 gap-1.5 text-xs"
                    disabled={!canEdit}
                    onClick={() => {
                      setEditingTeamId(null);
                      setNewTeamName('');
                      setNewTeamMandates('Pending Assignment');
                      setTeamModalOpen(true);
                    }}
                  >
                    <Plus className="size-3.5" /> Create Team
                  </Button>
                }
              >
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Team</TableHead>
                        <TableHead>Lead</TableHead>
                        <TableHead>Members</TableHead>
                        <TableHead>Mandate Scope</TableHead>
                        <TableHead>Jurisdictions</TableHead>
                        <TableHead className="text-right">Action</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {teams.map(t => (
                        <TableRow key={t.id}>
                          <TableCell className="text-xs font-semibold">{t.name}</TableCell>
                          <TableCell className="text-xs">{t.lead}</TableCell>
                          <TableCell className="text-xs tabular-nums">{t.members}</TableCell>
                          <TableCell className="text-xs">{t.mandates}</TableCell>
                          <TableCell className="text-xs">{t.jurisdictions}</TableCell>
                          <TableCell className="text-right">
                            <Button size="xs" variant="outline" disabled={!canEdit} onClick={() => openEditTeam(t)}>Edit Scope</Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </PanelCard>

              <PanelCard icon={UserCheck} title="Case & Jurisdiction Access Matrix" description="Summary of enforced tenant isolation across active mandates">
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Team</TableHead>
                        <TableHead>Kenya</TableHead>
                        <TableHead>Nigeria</TableHead>
                        <TableHead>Ghana</TableHead>
                        <TableHead>Tanzania</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {[
                        { team: 'East Africa Desk', ke: 'Write', ng: 'None', gh: 'None', tz: 'Write' },
                        { team: 'West Africa Desk', ke: 'None', ng: 'Write', gh: 'Write', tz: 'None' },
                        { team: 'Legal Enforcement', ke: 'Execute', ng: 'Execute', gh: 'Execute', tz: 'Execute' },
                        { team: 'Risk & Compliance', ke: 'Audit', ng: 'Audit', gh: 'Audit', tz: 'Audit' },
                      ].map(row => (
                        <TableRow key={row.team}>
                          <TableCell className="text-xs font-medium">{row.team}</TableCell>
                          {[row.ke, row.ng, row.gh, row.tz].map((v, i) => (
                            <TableCell key={i}><StatusPill status={v} tone={v === 'None' ? 'neutral' : v === 'Audit' ? 'info' : 'success'} /></TableCell>
                          ))}
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </PanelCard>
            </div>
          )}

          {tab === 'security' && (
            <div className="space-y-5">
              <PanelCard icon={Lock} title="Authentication & Access Policies" description="Tenant-wide MFA, SSO, and idle session enforcement">
                <div className="grid gap-3 md:grid-cols-3">
                  <div className="flex items-center justify-between rounded-xl border border-border/60 bg-background/60 p-3.5">
                    <div>
                      <p className="text-xs font-semibold">Enforce MFA for all users</p>
                      <p className="text-[11px] text-muted-foreground">Required for financial & API actions</p>
                    </div>
                    <Switch
                      checked={requireMfa}
                      onCheckedChange={v => {
                        setRequireMfa(v);
                        logAction(`MFA policy set to ${v ? 'Mandatory' : 'Optional'}`, 'Tenant Policy');
                        notify(`MFA enforcement ${v ? 'enabled' : 'disabled'}.`);
                      }}
                    />
                  </div>
                  <div className="flex items-center justify-between rounded-xl border border-border/60 bg-background/60 p-3.5">
                    <div>
                      <p className="text-xs font-semibold">Enterprise SAML SSO</p>
                      <p className="text-[11px] text-muted-foreground">Azure AD federated sign-in</p>
                    </div>
                    <Switch
                      checked={ssoEnabled}
                      onCheckedChange={v => {
                        setSsoEnabled(v);
                        logAction(`SAML SSO set to ${v ? 'Enabled' : 'Disabled'}`, 'Tenant Policy');
                        notify(`Enterprise SSO ${v ? 'enabled' : 'disabled'}.`);
                      }}
                    />
                  </div>
                  <div className="flex items-center justify-between rounded-xl border border-border/60 bg-background/60 p-3.5">
                    <div>
                      <p className="text-xs font-semibold">Idle Session Timeout</p>
                      <p className="text-[11px] text-muted-foreground">Auto-lock inactive browsers</p>
                    </div>
                    <Select
                      value={idleTimeout}
                      onValueChange={v => {
                        setIdleTimeout(v);
                        logAction(`Idle session timeout set to ${v}`, 'Tenant Policy');
                        notify(`Idle timeout updated to ${v}.`);
                      }}
                    >
                      <SelectTrigger className="h-8 w-24 text-xs"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="15 min">15 min</SelectItem>
                        <SelectItem value="30 min">30 min</SelectItem>
                        <SelectItem value="60 min">60 min</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </PanelCard>

              <PanelCard
                icon={ShieldCheck}
                title="Active User Sessions"
                description="Inspect live device tokens and terminate suspicious sessions immediately"
                action={
                  <div className="flex flex-wrap items-center gap-2">
                    <div className="relative">
                      <Search className="pointer-events-none absolute top-2 left-2.5 size-3.5 text-muted-foreground" />
                      <Input className="h-8 w-44 pl-8 text-xs" placeholder="Filter user or device..." value={sessionFilter} onChange={e => setSessionFilter(e.target.value)} />
                    </div>
                    <Button
                      size="sm"
                      variant="outline"
                      className="h-8 text-xs text-destructive"
                      disabled={!canEdit || sessions.every(s => s.status === 'Revoked')}
                      onClick={handleRevokeAllSessions}
                    >
                      Revoke All Active
                    </Button>
                  </div>
                }
              >
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>User</TableHead>
                        <TableHead>Device / Browser</TableHead>
                        <TableHead>IP Address</TableHead>
                        <TableHead>Location</TableHead>
                        <TableHead>Started</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead className="text-right">Action</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {visibleSessions.map(s => (
                        <TableRow key={s.id}>
                          <TableCell className="text-xs font-medium">{s.user}</TableCell>
                          <TableCell className="text-xs">{s.device}</TableCell>
                          <TableCell className="font-mono text-[11px]">{s.ip}</TableCell>
                          <TableCell className="text-xs">{s.location}</TableCell>
                          <TableCell className="text-xs tabular-nums">{s.started}</TableCell>
                          <TableCell><StatusPill status={s.status} tone={s.status === 'Active' ? 'success' : 'neutral'} /></TableCell>
                          <TableCell className="text-right">
                            {s.status === 'Active' && (
                              <Button size="xs" variant="outline" disabled={!canEdit} onClick={() => handleRevokeSession(s.id)}>
                                Revoke
                              </Button>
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

          {tab === 'reviews' && (
            <div className="space-y-5">
              <PanelCard icon={ClipboardCheck} title="Quarterly Access Review Centre" description="Certify or remove active permissions for privileged and operational users">
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>User</TableHead>
                        <TableHead>Role</TableHead>
                        <TableHead>Current Scope</TableHead>
                        <TableHead>Reviewer</TableHead>
                        <TableHead>Due</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead className="text-right">Decision</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {reviews.map(r => (
                        <TableRow key={r.id}>
                          <TableCell className="text-xs font-semibold">{r.user}</TableCell>
                          <TableCell className="text-xs">{r.role}</TableCell>
                          <TableCell className="text-xs">{r.scope}</TableCell>
                          <TableCell className="text-xs">{r.reviewer}</TableCell>
                          <TableCell className="text-xs tabular-nums">{r.due}</TableCell>
                          <TableCell><StatusPill status={r.status} /></TableCell>
                          <TableCell className="text-right">
                            {r.status === 'Pending Review' ? (
                              <div className="flex justify-end gap-1.5">
                                <Button size="xs" variant="outline" onClick={() => handleReviewAction(r.id, 'Certified')}>Certify</Button>
                                <Button size="xs" variant="outline" className="text-destructive" onClick={() => handleReviewAction(r.id, 'Removed')}>Remove</Button>
                              </div>
                            ) : (
                              <span className="text-[11px] text-muted-foreground">Recorded</span>
                            )}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </PanelCard>

              <PanelCard icon={Users} title="Joiner / Mover / Leaver Activity" description="Recent workforce lifecycle transitions affecting portal access">
                <div className="grid gap-3 md:grid-cols-3">
                  {LIFECYCLE_EVENTS.map(ev => (
                    <Card key={ev.user} className="glass-card rounded-xl border border-border/70 p-4 text-xs">
                      <div className="flex items-center justify-between gap-2">
                        <StatusPill status={ev.type} tone={ev.type === 'Leaver' ? 'warning' : ev.type === 'Joiner' ? 'info' : 'success'} />
                        <span className="text-[10.5px] text-muted-foreground">{ev.date}</span>
                      </div>
                      <p className="mt-2 font-semibold">{ev.user}</p>
                      <p className="mt-0.5 text-[11px] text-muted-foreground">{ev.detail}</p>
                    </Card>
                  ))}
                </div>
              </PanelCard>
            </div>
          )}

          {tab === 'requests' && (
            <div className="space-y-5">
              <PanelCard
                icon={KeyRound}
                title="Privileged Access Requests"
                description="Maker-checker enforcement: requesters cannot approve their own privileged elevation. Switch role perspective to Compliance Officer to review S. Wanjiku's request."
                action={
                  <Button size="sm" className="h-8 gap-1.5 text-xs" disabled={!canEdit} onClick={() => setPrvModalOpen(true)}>
                    <Plus className="size-3.5" /> New Request
                  </Button>
                }
              >
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>ID</TableHead>
                        <TableHead>Target User</TableHead>
                        <TableHead>Requested Scope</TableHead>
                        <TableHead>Requester</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead className="text-right">Action</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {requests.map(req => {
                        const isSelf = req.requester === currentActorName;
                        const canAct = req.status === 'Pending Approval' && canApprovePrivileged(activeRole);
                        return (
                          <TableRow key={req.id}>
                            <TableCell className="font-mono text-[11px]">{req.id}</TableCell>
                            <TableCell className="text-xs font-semibold">{req.targetUser}</TableCell>
                            <TableCell className="text-xs">
                              <p className="font-medium">{req.scopeRequested}</p>
                              <p className="text-[11px] text-muted-foreground">{req.justification}</p>
                            </TableCell>
                            <TableCell className="text-xs">{req.requester}</TableCell>
                            <TableCell><StatusPill status={req.status} /></TableCell>
                            <TableCell className="text-right">
                              {req.status === 'Pending Approval' ? (
                                isSelf ? (
                                  <span className="text-[11px] text-warning">Self-approval locked</span>
                                ) : (
                                  <div className="flex justify-end gap-1.5">
                                    <Button size="xs" variant="outline" disabled={!canAct} onClick={() => handlePrvDecision(req.id, 'Approved')}>Approve</Button>
                                    <Button size="xs" variant="outline" className="text-destructive" disabled={!canAct} onClick={() => handlePrvDecision(req.id, 'Rejected')}>Reject</Button>
                                  </div>
                                )
                              ) : (
                                <span className="text-[11px] text-muted-foreground">{req.submittedAt}</span>
                              )}
                            </TableCell>
                          </TableRow>
                        );
                      })}
                    </TableBody>
                  </Table>
                </div>
              </PanelCard>

              <PanelCard
                icon={History}
                title="User Activity & Access Audit"
                description="Immutable log of invitations, role changes, policy toggles, revocations, and reviews"
                action={
                  <Button
                    size="sm"
                    variant="outline"
                    className="h-8 gap-1.5 text-xs"
                    onClick={() =>
                      downloadCsv(
                        'access-audit-log.csv',
                        ['Audit ID', 'Timestamp', 'Actor', 'Action', 'Target'],
                        auditLog.map(a => [a.id, a.at, a.actor, a.action, a.target]),
                      )
                    }
                  >
                    <Download className="size-3.5" /> Export CSV
                  </Button>
                }
              >
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>ID</TableHead>
                        <TableHead>Timestamp</TableHead>
                        <TableHead>Actor</TableHead>
                        <TableHead>Action</TableHead>
                        <TableHead>Target</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {auditLog.map(a => (
                        <TableRow key={a.id}>
                          <TableCell className="font-mono text-[11px]">{a.id}</TableCell>
                          <TableCell className="text-xs tabular-nums">{a.at}</TableCell>
                          <TableCell className="text-xs font-medium">{a.actor}</TableCell>
                          <TableCell className="text-xs">{a.action}</TableCell>
                          <TableCell className="text-xs">{a.target}</TableCell>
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

      {/* User Profile & Mover Scope Sheet */}
      <Sheet open={!!selectedUser} onOpenChange={open => !open && setSelectedUser(null)}>
        <SheetContent className="w-full sm:max-w-md">
          {selectedUser && (
            <>
              <SheetHeader>
                <SheetTitle>{selectedUser.name}</SheetTitle>
                <SheetDescription>{selectedUser.email}</SheetDescription>
              </SheetHeader>
              <div className="mt-5 space-y-4 text-xs">
                <div className="flex flex-wrap gap-2">
                  <StatusPill status={selectedUser.status} />
                  <StatusPill status={`MFA: ${selectedUser.mfa}`} tone={selectedUser.mfa === 'Enrolled' ? 'success' : 'warning'} />
                </div>
                <div className="space-y-2.5 rounded-xl border border-border/60 bg-background/60 p-3.5">
                  <p className="font-semibold">Role & Scope Assignment (Mover Workflow)</p>
                  <div className="space-y-1">
                    <Label className="text-[11px]">Role</Label>
                    <Select value={editUserRole} onValueChange={setEditUserRole} disabled={!canEdit}>
                      <SelectTrigger className="h-8 text-xs"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        {ROLE_CATALOGUE.map(r => <SelectItem key={r.name} value={r.name}>{r.name}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-1">
                    <Label className="text-[11px]">Team</Label>
                    <Select value={editUserTeam} onValueChange={setEditUserTeam} disabled={!canEdit}>
                      <SelectTrigger className="h-8 text-xs"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        {teams.map(t => <SelectItem key={t.id} value={t.name}>{t.name}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-1">
                    <Label className="text-[11px]">Jurisdictions</Label>
                    <Input className="h-8 text-xs" value={editUserJuris} onChange={e => setEditUserJuris(e.target.value)} disabled={!canEdit} />
                  </div>
                  <Button size="xs" disabled={!canEdit} onClick={handleSaveUserScope}>Save Role & Scope</Button>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Button size="sm" variant="outline" disabled={!canEdit} onClick={() => { logAction('MFA reset issued', selectedUser.name); notify(`MFA reset link sent to ${selectedUser.email}.`); }}>
                    Reset MFA
                  </Button>
                  {selectedUser.status === 'Invited' && (
                    <Button size="sm" variant="outline" disabled={!canEdit} onClick={() => notify(`Invitation resent to ${selectedUser.email}.`)}>
                      Resend Invite
                    </Button>
                  )}
                  {selectedUser.status === 'Active' && (
                    <>
                      <Button size="sm" variant="outline" disabled={!canEdit} onClick={() => handleUserStatus(selectedUser.id, 'Suspended')}>Suspend</Button>
                      <Button size="sm" variant="destructive" disabled={!canEdit} onClick={() => handleUserStatus(selectedUser.id, 'Offboarded')}>Offboard</Button>
                    </>
                  )}
                  {(selectedUser.status === 'Suspended' || selectedUser.status === 'Invited') && (
                    <Button size="sm" disabled={!canEdit} onClick={() => handleUserStatus(selectedUser.id, 'Active')}>Activate</Button>
                  )}
                </div>
              </div>
            </>
          )}
        </SheetContent>
      </Sheet>

      {/* Invite User Modal */}
      <Dialog open={inviteOpen} onOpenChange={setInviteOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-base">Invite Workforce User</DialogTitle>
            <DialogDescription className="text-xs">Assign least-privilege role, team, and jurisdiction scope before sending invite.</DialogDescription>
          </DialogHeader>
          <div className="space-y-3 py-1">
            {invError && <p className="rounded-lg bg-destructive/10 px-3 py-2 text-xs text-destructive">{invError}</p>}
            <div className="space-y-1.5"><Label className="text-xs">Full Name</Label><Input className="h-9 text-xs" value={invName} onChange={e => setInvName(e.target.value)} /></div>
            <div className="space-y-1.5"><Label className="text-xs">Corporate Email</Label><Input className="h-9 text-xs" type="email" value={invEmail} onChange={e => setInvEmail(e.target.value)} /></div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label className="text-xs">Role</Label>
                <Select value={invRole} onValueChange={setInvRole}>
                  <SelectTrigger className="h-9 text-xs"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {ROLE_CATALOGUE.map(r => <SelectItem key={r.name} value={r.name}>{r.name}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs">Team</Label>
                <Select value={invTeam} onValueChange={setInvTeam}>
                  <SelectTrigger className="h-9 text-xs"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {teams.map(t => <SelectItem key={t.id} value={t.name}>{t.name}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-1.5"><Label className="text-xs">Jurisdiction Scope</Label><Input className="h-9 text-xs" value={invScope} onChange={e => setInvScope(e.target.value)} placeholder="e.g. KE, TZ" /></div>
          </div>
          <DialogFooter>
            <Button size="sm" variant="outline" onClick={() => setInviteOpen(false)}>Cancel</Button>
            <Button size="sm" onClick={handleInvite}>Send Invitation</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Create / Edit Team Modal */}
      <Dialog open={teamModalOpen} onOpenChange={setTeamModalOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-base">{editingTeamId ? 'Edit Team Scope' : 'Create Operational Team'}</DialogTitle>
            <DialogDescription className="text-xs">Group users under a regional or functional scope.</DialogDescription>
          </DialogHeader>
          <div className="space-y-3 py-1">
            <div className="space-y-1.5"><Label className="text-xs">Team Name</Label><Input className="h-9 text-xs" value={newTeamName} onChange={e => setNewTeamName(e.target.value)} /></div>
            <div className="space-y-1.5"><Label className="text-xs">Team Lead</Label><Input className="h-9 text-xs" value={newTeamLead} onChange={e => setNewTeamLead(e.target.value)} /></div>
            <div className="space-y-1.5"><Label className="text-xs">Mandate Scope</Label><Input className="h-9 text-xs" value={newTeamMandates} onChange={e => setNewTeamMandates(e.target.value)} /></div>
            <div className="space-y-1.5"><Label className="text-xs">Jurisdictions</Label><Input className="h-9 text-xs" value={newTeamJuris} onChange={e => setNewTeamJuris(e.target.value)} /></div>
          </div>
          <DialogFooter>
            <Button size="sm" variant="outline" onClick={() => setTeamModalOpen(false)}>Cancel</Button>
            <Button size="sm" onClick={handleSaveTeam}>{editingTeamId ? 'Save Team' : 'Create Team'}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Privileged Access Request Modal */}
      <Dialog open={prvModalOpen} onOpenChange={setPrvModalOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-base">Request Privileged Access</DialogTitle>
            <DialogDescription className="text-xs">Submitted requests require approval from a different authorised reviewer.</DialogDescription>
          </DialogHeader>
          <div className="space-y-3 py-1">
            <div className="space-y-1.5">
              <Label className="text-xs">Target User</Label>
              <Select value={prvTarget} onValueChange={setPrvTarget}>
                <SelectTrigger className="h-9 text-xs"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {users.map(u => <SelectItem key={u.id} value={u.name}>{u.name}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5"><Label className="text-xs">Scope Requested</Label><Input className="h-9 text-xs" value={prvScope} onChange={e => setPrvScope(e.target.value)} placeholder="e.g. API Key Manager (30d)" /></div>
            <div className="space-y-1.5"><Label className="text-xs">Business Justification</Label><Textarea rows={3} className="text-xs" value={prvReason} onChange={e => setPrvReason(e.target.value)} /></div>
          </div>
          <DialogFooter>
            <Button size="sm" variant="outline" onClick={() => setPrvModalOpen(false)}>Cancel</Button>
            <Button size="sm" onClick={handleCreatePrv}>Submit Request</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
