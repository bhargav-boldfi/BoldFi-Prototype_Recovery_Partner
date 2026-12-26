import { useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { toast } from 'sonner';
import {
  Activity,
  KeyRound,
  Lock,
  LogOut,
  Plus,
  ShieldCheck,
  UserPlus,
  Users,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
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
import { cn } from '@/lib/utils';
import { PARTNER_ROLES } from '../../governance';
import { KpiTile, ModuleHero, ModuleScopeStrip, ModuleTabBar, OVERVIEW_UI } from '../kit';

type WorkforceTabId =
  | 'directory-roles'
  | 'invitations-profiles'
  | 'roles-permissions'
  | 'security-sessions'
  | 'workload-performance';

const WORKFORCE_TABS: { id: WorkforceTabId; label: string; icon: typeof Users }[] = [
  { id: 'directory-roles', label: 'Directory & Teams', icon: Users },
  { id: 'invitations-profiles', label: 'Registration & Invites', icon: UserPlus },
  { id: 'roles-permissions', label: 'Roles & Access Policies', icon: ShieldCheck },
  { id: 'security-sessions', label: 'MFA & Active Sessions', icon: KeyRound },
  { id: 'workload-performance', label: 'Lifecycle & Performance', icon: Activity },
];

interface StaffMember {
  id: string;
  name: string;
  email: string;
  team: 'Recovery Officers' | 'Case Managers' | 'Field Agents' | 'Legal Officers' | 'Finance Personnel' | 'Compliance Personnel';
  role: string;
  branch: string;
  mfa: boolean;
  caseload: number;
  capacity: number;
  slaPct: number;
  status: 'Active' | 'Suspended' | 'Offboarding';
}

const INITIAL_STAFF: StaffMember[] = [
  { id: 'EMP-101', name: 'David Ochieng', email: 'd.ochieng@apexrecovery.co.ke', team: 'Case Managers', role: 'Recovery Operations Manager', branch: 'Nairobi', mfa: true, caseload: 18, capacity: 25, slaPct: 96.4, status: 'Active' },
  { id: 'EMP-102', name: 'S. Wanjiku', email: 's.wanjiku@apexrecovery.co.ke', team: 'Legal Officers', role: 'Legal Recovery Officer', branch: 'Nairobi', mfa: true, caseload: 38, capacity: 42, slaPct: 96.8, status: 'Active' },
  { id: 'EMP-103', name: 'Tunde Balogun', email: 't.balogun@apexrecovery.co.ke', team: 'Recovery Officers', role: 'Recovery Officer', branch: 'Lagos', mfa: true, caseload: 34, capacity: 40, slaPct: 95.1, status: 'Active' },
  { id: 'EMP-104', name: 'Kwame Mensah', email: 'k.mensah@apexrecovery.co.ke', team: 'Field Agents', role: 'Field Recovery Agent', branch: 'Accra', mfa: true, caseload: 30, capacity: 35, slaPct: 93.4, status: 'Active' },
  { id: 'EMP-105', name: 'Fatima Njoroge', email: 'f.njoroge@apexrecovery.co.ke', team: 'Finance Personnel', role: 'Finance Officer', branch: 'Nairobi', mfa: true, caseload: 22, capacity: 30, slaPct: 97.2, status: 'Active' },
  { id: 'EMP-106', name: 'Grace Kamau', email: 'g.kamau@apexrecovery.co.ke', team: 'Compliance Personnel', role: 'Compliance Officer', branch: 'Nairobi', mfa: true, caseload: 14, capacity: 20, slaPct: 98.5, status: 'Active' },
  { id: 'EMP-107', name: 'Mutale Phiri', email: 'm.phiri@apexrecovery.co.ke', team: 'Field Agents', role: 'Field Recovery Agent', branch: 'Lusaka', mfa: true, caseload: 26, capacity: 30, slaPct: 91.9, status: 'Offboarding' },
];

const TEAM_FILTER_LIST = [
  'All',
  'Recovery Officers',
  'Case Managers',
  'Field Agents',
  'Legal Officers',
  'Finance Personnel',
  'Compliance Personnel',
] as const;

export function UserWorkforceModule({
  sectionId,
  navigate,
}: {
  sectionId?: string;
  navigate: (path: string) => void;
}) {
  const reduced = useReducedMotion();
  const activeTab: WorkforceTabId = WORKFORCE_TABS.some(t => t.id === sectionId)
    ? (sectionId as WorkforceTabId)
    : 'directory-roles';

  const [staff, setStaff] = useState<StaffMember[]>(INITIAL_STAFF);
  const [teamFilter, setTeamFilter] = useState<(typeof TEAM_FILTER_LIST)[number]>('All');
  const [inviteOpen, setInviteOpen] = useState(false);
  const [inviteName, setInviteName] = useState('');
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteRole, setInviteRole] = useState('Recovery Officer');
  const [invites, setInvites] = useState([
    { email: 'j.okafor@apexrecovery.co.ke', role: 'Field Recovery Agent', sent: '2026-12-23', status: 'Pending KYC' },
    { email: 'e.boateng@apexrecovery.co.ke', role: 'Liquidation Specialist', sent: '2026-12-24', status: 'Invited' },
    { email: 'r.mwale@apexrecovery.co.ke', role: 'Reporting Analyst', sent: '2026-12-25', status: 'Invited' },
  ]);
  const [sessions, setSessions] = useState([
    { id: 'SES-91', user: 'David Ochieng', device: 'MacBook Pro · Chrome', ip: '197.232.x.x (Nairobi)', active: 'Now' },
    { id: 'SES-94', user: 'Kwame Mensah', device: 'iPhone 15 · Field App', ip: '154.160.x.x (Accra)', active: '4m ago' },
    { id: 'SES-97', user: 'Tunde Balogun', device: 'Windows · Edge', ip: '102.89.x.x (Lagos)', active: '12m ago' },
  ]);

  const setTab = (id: WorkforceTabId) => navigate(`/user-workforce/${id}`);

  const toggleStatus = (id: string) => {
    setStaff(prev =>
      prev.map(s =>
        s.id === id
          ? { ...s, status: s.status === 'Active' ? 'Suspended' : 'Active' }
          : s,
      ),
    );
    toast.success(`User status updated for ${id}`);
  };

  const visibleStaff =
    teamFilter === 'All' ? staff : staff.filter(s => s.team === teamFilter);

  return (
    <div className={OVERVIEW_UI.shell}>
      <ModuleHero
        title="User Access, Workforce Directory & Security"
        description="Manage recovery officers, case managers, field agents, legal counsel, invitations, role permissions, MFA policies, active sessions, and workload allocation."
        actions={
          <Button size="sm" className="h-8 gap-1.5 text-xs shadow-sm" onClick={() => setInviteOpen(true)}>
            <Plus className="size-3.5" aria-hidden /> Invite Member
          </Button>
        }
      />

      <ModuleScopeStrip>
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <KpiTile icon={Users} label="Total Workforce" value="64" note="6 specialized teams" tone="info" />
          <KpiTile icon={UserPlus} label="Pending Invitations" value={invites.length} note="Role-scoped onboarding" tone="warning" />
          <KpiTile icon={KeyRound} label="MFA Compliance" value="100%" note="Hardware / TOTP enforced" tone="success" />
          <KpiTile icon={Activity} label="Active Sessions" value={sessions.length} note="Live monitored devices" tone="success" />
        </div>
      </ModuleScopeStrip>

      <div className={OVERVIEW_UI.tabsShell}>
        <ModuleTabBar
          tabs={WORKFORCE_TABS}
          activeId={activeTab}
          onChange={setTab}
          layoutId="wf-tab-pill"
        />

      <motion.div
        key={activeTab}
        initial={reduced ? false : { opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.2 }}
        className={OVERVIEW_UI.tabBody}
      >
        {/* 1. Workforce Directory & Teams */}
        {activeTab === 'directory-roles' && (
          <Card className="gap-0 overflow-hidden rounded-2xl border border-border/70 py-0">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/60 px-5 py-3.5">
              <div>
                <h3 className="text-sm font-semibold">Workforce Directory &amp; Specialized Teams</h3>
                <p className="text-xs text-muted-foreground">Recovery, Case, Field, Legal, Finance &amp; Compliance personnel</p>
              </div>
              <Button size="xs" onClick={() => setInviteOpen(true)} className="gap-1">
                <Plus className="size-3" /> Invite Member
              </Button>
            </div>
            <div className="flex flex-wrap gap-1.5 border-b border-border/50 px-5 py-3">
              {TEAM_FILTER_LIST.map(team => (
                <Button
                  key={team}
                  size="xs"
                  variant={teamFilter === team ? 'default' : 'outline'}
                  onClick={() => setTeamFilter(team)}
                >
                  {team}
                </Button>
              ))}
            </div>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Employee</TableHead>
                    <TableHead>Team / Dept</TableHead>
                    <TableHead>Assigned Role</TableHead>
                    <TableHead>Branch</TableHead>
                    <TableHead>MFA</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {visibleStaff.map(emp => (
                    <TableRow key={emp.id}>
                      <TableCell>
                        <p className="text-xs font-semibold">{emp.name}</p>
                        <p className="text-[10.5px] text-muted-foreground">{emp.id} · {emp.email}</p>
                      </TableCell>
                      <TableCell className="text-xs">{emp.team}</TableCell>
                      <TableCell className="text-xs">{emp.role}</TableCell>
                      <TableCell className="text-xs">{emp.branch}</TableCell>
                      <TableCell><Badge variant="outline" className="text-[10px]">{emp.mfa ? 'Enabled' : 'Pending'}</Badge></TableCell>
                      <TableCell>
                        <Badge
                          variant="secondary"
                          className={cn(
                            'rounded-full text-[10px]',
                            emp.status === 'Active' && 'bg-success/10 text-success',
                            emp.status === 'Suspended' && 'bg-destructive/10 text-destructive',
                            emp.status === 'Offboarding' && 'bg-warning/10 text-warning',
                          )}
                        >
                          {emp.status}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </Card>
        )}

        {/* 2. User Registration, Invitations, Profiles & Employee Info */}
        {activeTab === 'invitations-profiles' && (
          <Card className="gap-0 overflow-hidden rounded-2xl border border-border/70 py-0">
            <div className="flex items-center justify-between border-b border-border/60 px-5 py-3.5">
              <div>
                <h3 className="text-sm font-semibold">User Registration &amp; Pending Invitations</h3>
                <p className="text-xs text-muted-foreground">Invite employees with pre-assigned role and MFA requirement</p>
              </div>
              <Button size="xs" onClick={() => setInviteOpen(true)} className="gap-1">
                <UserPlus className="size-3" /> Send Invitation
              </Button>
            </div>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Email</TableHead>
                    <TableHead>Assigned Role</TableHead>
                    <TableHead>Sent Date</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {invites.map(inv => (
                    <TableRow key={inv.email}>
                      <TableCell className="text-xs font-medium">{inv.email}</TableCell>
                      <TableCell className="text-xs">{inv.role}</TableCell>
                      <TableCell className="font-mono text-xs tabular-nums">{inv.sent}</TableCell>
                      <TableCell><Badge className="rounded-full bg-warning/10 text-[10px] text-warning">{inv.status}</Badge></TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </Card>
        )}

        {/* 3. Role Management, Permissions & Access Policies */}
        {activeTab === 'roles-permissions' && (
          <Card className="gap-0 overflow-hidden rounded-2xl border border-border/70 py-0">
            <div className="border-b border-border/60 px-5 py-3.5">
              <h3 className="text-sm font-semibold">Roles, Permissions &amp; Access Policies</h3>
              <p className="text-xs text-muted-foreground">RBAC/ABAC mandate-scoped authorization enforced via Identity &amp; TSAS</p>
            </div>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Role</TableHead>
                    <TableHead>Responsibilities &amp; Scope</TableHead>
                    <TableHead>Policy Guard</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {PARTNER_ROLES.map(r => (
                    <TableRow key={r.id}>
                      <TableCell className="text-xs font-semibold">{r.name}</TableCell>
                      <TableCell className="text-xs text-muted-foreground">{r.responsibilities}</TableCell>
                      <TableCell><Badge variant="outline" className="text-[10px]">Mandate-scoped</Badge></TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </Card>
        )}

        {/* 4. MFA, Login & Session Management */}
        {activeTab === 'security-sessions' && (
          <div className="flex flex-col gap-4">
            <div className="flex items-start gap-2.5 rounded-2xl border border-success/25 bg-success/[0.06] px-4 py-3 text-xs text-success">
              <Lock className="mt-0.5 size-4 shrink-0" />
              <p><strong>MFA &amp; Session Policy Active:</strong> 100% of users have verified MFA (TOTP / hardware key). Idle timeout: 15 minutes. Concurrent field devices bound per agent.</p>
            </div>
            <Card className="gap-0 overflow-hidden rounded-2xl border border-border/70 py-0">
              <div className="border-b border-border/60 px-5 py-3.5">
                <h3 className="text-sm font-semibold">Active Login &amp; Session Management</h3>
              </div>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Session</TableHead>
                      <TableHead>User</TableHead>
                      <TableHead>Device</TableHead>
                      <TableHead>IP / Location</TableHead>
                      <TableHead>Last Active</TableHead>
                      <TableHead className="text-right">Action</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {sessions.map(s => (
                      <TableRow key={s.id}>
                        <TableCell className="font-mono text-xs font-semibold text-primary">{s.id}</TableCell>
                        <TableCell className="text-xs font-medium">{s.user}</TableCell>
                        <TableCell className="text-xs">{s.device}</TableCell>
                        <TableCell className="text-xs text-muted-foreground">{s.ip}</TableCell>
                        <TableCell className="text-xs">{s.active}</TableCell>
                        <TableCell className="text-right">
                          <Button
                            size="xs"
                            variant="outline"
                            onClick={() => {
                              setSessions(prev => prev.filter(item => item.id !== s.id));
                              toast.info(`Session ${s.id} revoked`);
                            }}
                            className="gap-1"
                          >
                            <LogOut className="size-3" /> Revoke
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </Card>
          </div>
        )}

        {/* 5. Activation/Suspension, Offboarding, Workload & Performance */}
        {activeTab === 'workload-performance' && (
          <Card className="gap-0 overflow-hidden rounded-2xl border border-border/70 py-0">
            <div className="border-b border-border/60 px-5 py-3.5">
              <h3 className="text-sm font-semibold">Lifecycle Actions, Workload Assignment &amp; Workforce Performance</h3>
            </div>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Employee</TableHead>
                    <TableHead>Caseload / Capacity</TableHead>
                    <TableHead className="text-right">SLA %</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Lifecycle Action</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {staff.map(emp => {
                    const util = Math.round((emp.caseload / emp.capacity) * 100);
                    return (
                      <TableRow key={emp.id}>
                        <TableCell>
                          <p className="text-xs font-semibold">{emp.name}</p>
                          <p className="text-[10.5px] text-muted-foreground">{emp.team}</p>
                        </TableCell>
                        <TableCell className="w-52">
                          <div className="flex justify-between text-[10.5px] mb-1 tabular-nums">
                            <span>{emp.caseload} / {emp.capacity}</span>
                            <span>{util}%</span>
                          </div>
                          <Progress value={util} className="h-1.5" />
                        </TableCell>
                        <TableCell className="text-right font-mono text-xs font-semibold text-success tabular-nums">{emp.slaPct}%</TableCell>
                        <TableCell>
                          <Badge
                            variant="secondary"
                            className={cn(
                              'rounded-full text-[10px]',
                              emp.status === 'Active' && 'bg-success/10 text-success',
                              emp.status === 'Suspended' && 'bg-destructive/10 text-destructive',
                              emp.status === 'Offboarding' && 'bg-warning/10 text-warning',
                            )}
                          >
                            {emp.status}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right">
                          <Button size="xs" variant="outline" onClick={() => toggleStatus(emp.id)}>
                            {emp.status === 'Active' ? 'Suspend' : 'Activate'}
                          </Button>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
          </Card>
        )}
      </motion.div>

      <Dialog open={inviteOpen} onOpenChange={setInviteOpen}>
        <DialogContent className="max-w-md rounded-2xl">
          <DialogHeader>
            <DialogTitle className="text-base">Invite Workforce Member</DialogTitle>
            <DialogDescription className="text-xs">
              Dispatches a role-scoped invitation requiring KYB credential check &amp; MFA enrollment.
            </DialogDescription>
          </DialogHeader>
          <form
            className="space-y-3 py-2"
            onSubmit={e => {
              e.preventDefault();
              if (!inviteEmail.trim()) return;
              setInvites(prev => [
                { email: inviteEmail.trim(), role: inviteRole, sent: '2026-12-26', status: 'Invited' },
                ...prev,
              ]);
              toast.success(`Invitation sent to ${inviteEmail.trim()}`);
              setInviteName('');
              setInviteEmail('');
              setInviteOpen(false);
            }}
          >
            <div className="space-y-1">
              <Label className="text-xs">Full Name</Label>
              <Input value={inviteName} onChange={e => setInviteName(e.target.value)} placeholder="Jane Mwangi" className="h-9 text-xs" />
            </div>
            <div className="space-y-1">
              <Label className="text-xs">Work Email</Label>
              <Input type="email" value={inviteEmail} onChange={e => setInviteEmail(e.target.value)} placeholder="j.mwangi@apexrecovery.co.ke" className="h-9 text-xs" />
            </div>
            <div className="space-y-1">
              <Label className="text-xs">Role</Label>
              <Select value={inviteRole} onValueChange={setInviteRole}>
                <SelectTrigger className="h-9 text-xs"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {PARTNER_ROLES.map(r => (
                    <SelectItem key={r.id} value={r.name} className="text-xs">{r.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="outline" size="sm" onClick={() => setInviteOpen(false)}>Cancel</Button>
              <Button type="submit" size="sm">Send Invitation</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
      </div>
    </div>
  );
}
