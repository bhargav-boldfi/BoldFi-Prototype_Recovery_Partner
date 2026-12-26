import { useState } from 'react';
import {
  AlertTriangle,
  Archive,
  Bell,
  CheckCheck,
  CheckCircle2,
  Download,
  ExternalLink,
  FileText,
  MailCheck,
  Megaphone,
  Plus,
  RotateCcw,
  Route,
  Search,
  Send,
  ShieldCheck,
  SlidersHorizontal,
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
import { AdminControlBanner, canAdminOrg, downloadCsv } from './group-h-data';

type TabId = 'inbox' | 'alerts' | 'preferences' | 'templates' | 'delivery' | 'escalation';

interface NotificationRow {
  id: string;
  title: string;
  category: 'Case & Mandate' | 'SLA & Deadlines' | 'Financial' | 'Compliance' | 'System';
  priority: 'Critical' | 'High' | 'Normal';
  entityRef: string;
  entityPath: string;
  receivedAt: string;
  summary: string;
  read: boolean;
  archived: boolean;
}

interface DeliveryRow {
  id: string;
  channel: 'In-app' | 'Email' | 'SMS' | 'Webhook';
  template: string;
  recipient: string;
  sentAt: string;
  status: 'Delivered' | 'Failed';
  failureReason?: string;
}

interface EscalationRow {
  id: string;
  trigger: string;
  primaryOwner: string;
  backupOwner: string;
  delay: string;
  status: 'Active' | 'Paused' | 'Pending Approval';
}

const TABS = [
  { id: 'inbox', label: 'Inbox', icon: Bell },
  { id: 'alerts', label: 'Alerts & Notices', icon: AlertTriangle },
  { id: 'preferences', label: 'Preferences', icon: SlidersHorizontal },
  { id: 'templates', label: 'Templates', icon: FileText },
  { id: 'delivery', label: 'Delivery Logs', icon: MailCheck },
  { id: 'escalation', label: 'Escalation Rules', icon: Route },
] as const;

const INITIAL_NOTIFICATIONS: NotificationRow[] = [
  {
    id: 'NTF-401',
    title: 'SLA breach alert — Legal notice overdue by 14h',
    category: 'SLA & Deadlines',
    priority: 'Critical',
    entityRef: 'RC-2026-0124',
    entityPath: '/case-performance',
    receivedAt: '26 Dec · 09:15',
    summary: 'Initial legal notice step on active case RC-2026-0124 exceeded contractual SLA. Sign in to record remediation action.',
    read: false,
    archived: false,
  },
  {
    id: 'NTF-402',
    title: 'Privileged access request awaiting second approver',
    category: 'Compliance',
    priority: 'High',
    entityRef: 'PRV-209',
    entityPath: '/user-access-management',
    receivedAt: '25 Dec · 16:40',
    summary: 'An elevated access request requires review by an independent administrator or compliance officer.',
    read: false,
    archived: false,
  },
  {
    id: 'NTF-403',
    title: 'Platform invoice payment retry scheduled',
    category: 'Financial',
    priority: 'High',
    entityRef: 'INV-2026-11',
    entityPath: '/billing-subscriptions',
    receivedAt: '25 Dec · 10:02',
    summary: 'Automatic collection on the default payment method failed. Open Billing to review fallback mandate options.',
    read: false,
    archived: false,
  },
  {
    id: 'NTF-404',
    title: 'New mandate allocation available for review',
    category: 'Case & Mandate',
    priority: 'Normal',
    entityRef: 'MND-TZ-015',
    entityPath: '/recovery-mandates',
    receivedAt: '24 Dec · 14:22',
    summary: 'A new recovery mandate update is ready in your workspace for acknowledgement.',
    read: true,
    archived: false,
  },
  {
    id: 'NTF-405',
    title: 'Scheduled maintenance window — API Gateway',
    category: 'System',
    priority: 'Normal',
    entityRef: 'REL-2026-12',
    entityPath: '/api-configuration-support',
    receivedAt: '22 Dec · 08:00',
    summary: 'BoldFi scheduled maintenance on 04 Jan 2027 (01:00–02:00 UTC). Minor webhook buffering may occur.',
    read: true,
    archived: false,
  },
];

const TEMPLATES = [
  {
    id: 'TPL-01',
    name: 'SLA Warning Digest',
    channel: 'Email',
    raw: 'Subject: [BoldFi Action] Upcoming SLA milestone. Sign in to review {{ref}} before {{due_time}}. No confidential debtor details included.',
    sample: 'Subject: [BoldFi Action] Upcoming SLA milestone. Sign in to review RC-2026-0124 before 26 Dec · 18:00 EAT. No confidential debtor details included.',
  },
  {
    id: 'TPL-02',
    name: 'Mandate Assignment Alert',
    channel: 'SMS',
    raw: 'BoldFi Alert: A mandate update ({{ref}}) requires review in your secure partner portal. Do not reply.',
    sample: 'BoldFi Alert: A mandate update (MND-TZ-015) requires review in your secure partner portal. Do not reply.',
  },
  {
    id: 'TPL-03',
    name: 'Payment Failure Notice',
    channel: 'Email',
    raw: 'Subject: [BoldFi Billing] Action needed on platform invoice {{invoice_ref}}. Open Billing, Subscription & Invoicing.',
    sample: 'Subject: [BoldFi Billing] Action needed on platform invoice INV-2026-11. Open Billing, Subscription & Invoicing.',
  },
  {
    id: 'TPL-04',
    name: 'Webhook Payload Event',
    channel: 'Webhook',
    raw: '{ "event": "case.sla_warning", "reference": "{{ref}}", "severity": "high", "portal_link": "https://portal.boldfi.example/..." }',
    sample: '{ "event": "case.sla_warning", "reference": "RC-2026-0124", "severity": "high", "portal_link": "https://portal.boldfi.example/case-performance" }',
  },
];

const INITIAL_DELIVERY: DeliveryRow[] = [
  { id: 'DEL-901', channel: 'Email', template: 'SLA Warning Digest', recipient: 'l.njoroge@apexrecovery.example', sentAt: '26 Dec · 09:15', status: 'Delivered' },
  { id: 'DEL-902', channel: 'Webhook', template: 'Webhook Payload Event', recipient: 'erp-prod.apexrecovery.example/hooks', sentAt: '26 Dec · 09:15', status: 'Delivered' },
  { id: 'DEL-903', channel: 'SMS', template: 'Mandate Assignment Alert', recipient: '+254 7•• ••• 112', sentAt: '25 Dec · 16:41', status: 'Failed', failureReason: 'Carrier gateway timeout (504)' },
  { id: 'DEL-904', channel: 'In-app', template: 'Payment Failure Notice', recipient: 'Finance & Billing Team', sentAt: '25 Dec · 10:02', status: 'Delivered' },
];

const INITIAL_ESCALATIONS: EscalationRow[] = [
  { id: 'ESC-01', trigger: 'Critical SLA Breach (> 4h overdue)', primaryOwner: 'L. Njoroge', backupOwner: 'T. Balogun', delay: '2 hours', status: 'Active' },
  { id: 'ESC-02', trigger: 'Compliance / Conduct Alert', primaryOwner: 'A. Kamara', backupOwner: 'S. Wanjiku', delay: '30 minutes', status: 'Active' },
  { id: 'ESC-03', trigger: 'Webhook Failure (> 5 retries)', primaryOwner: 'API Admin', backupOwner: 'S. Wanjiku', delay: '1 hour', status: 'Active' },
];

const PREF_CATEGORIES = [
  'Case & Mandate Alerts',
  'SLA & Deadline Warnings',
  'Financial & Billing Notices',
  'Compliance & Audit Events',
  'System Announcements',
] as const;

export function NotificationsCentreModule({
  activeRole,
  navigate,
}: {
  activeRole?: RoleId;
  navigate?: (path: string) => void;
}) {
  const canEdit = canAdminOrg(activeRole);
  const [tab, setTab] = useState<TabId>('inbox');
  const [notifications, setNotifications] = useState(INITIAL_NOTIFICATIONS);
  const [inboxSearch, setInboxSearch] = useState('');
  const [catFilter, setCatFilter] = useState('All');
  const [prioFilter, setPrioFilter] = useState('All');
  const [onlyUnread, setOnlyUnread] = useState(false);
  const [showArchived, setShowArchived] = useState(false);
  const [selectedNotif, setSelectedNotif] = useState<NotificationRow | null>(null);

  const [announcements, setAnnouncements] = useState([
    { id: 'ANN-01', title: 'Scheduled API Gateway Maintenance — 04 Jan 2027', date: '22 Dec 2026', detail: '01:00–02:00 UTC maintenance window. Outbound webhooks buffer automatically.', acknowledged: false },
    { id: 'ANN-02', title: 'Updated Privacy Template Policy v3.2', date: '15 Dec 2026', detail: 'External SMS/Email notifications omit debtor identifiers across all jurisdictions.', acknowledged: true },
  ]);

  const [delivery, setDelivery] = useState(INITIAL_DELIVERY);
  const [delChannel, setDelChannel] = useState('All');
  const [delStatus, setDelStatus] = useState('All');

  const [escalations, setEscalations] = useState(INITIAL_ESCALATIONS);
  const [selectedTpl, setSelectedTpl] = useState(TEMPLATES[0].id);
  const [tplChannel, setTplChannel] = useState('All');
  const [tplSampleMode, setTplSampleMode] = useState(true);

  // Preferences state
  const [prefs, setPrefs] = useState<Record<string, { inApp: boolean; email: boolean; sms: boolean; webhook: boolean }>>({
    'Case & Mandate Alerts': { inApp: true, email: true, sms: false, webhook: true },
    'SLA & Deadline Warnings': { inApp: true, email: true, sms: true, webhook: true },
    'Financial & Billing Notices': { inApp: true, email: true, sms: false, webhook: false },
    'Compliance & Audit Events': { inApp: true, email: true, sms: true, webhook: true },
    'System Announcements': { inApp: true, email: true, sms: false, webhook: false },
  });
  const [quietHours, setQuietHours] = useState(true);
  const [digestFreq, setDigestFreq] = useState('Real-time + Daily Digest');
  const [notice, setNotice] = useState<string | null>(null);

  // Escalation modal
  const [escOpen, setEscOpen] = useState(false);
  const [escTrigger, setEscTrigger] = useState('');
  const [escPrimary, setEscPrimary] = useState('L. Njoroge');
  const [escBackup, setEscBackup] = useState('T. Balogun');
  const [escDelay, setEscDelay] = useState('2 hours');

  const flash = (msg: string) => {
    setNotice(msg);
    setTimeout(() => setNotice(null), 4000);
  };

  const unreadCount = notifications.filter(n => !n.read && !n.archived).length;
  const criticalCount = notifications.filter(n => n.priority === 'Critical' && !n.archived).length;
  const deliveredRate = Math.round((delivery.filter(d => d.status === 'Delivered').length / delivery.length) * 100);

  const visibleInbox = notifications.filter(n => {
    const q = inboxSearch.trim().toLowerCase();
    if (showArchived ? !n.archived : n.archived) return false;
    if (!showArchived && onlyUnread && n.read) return false;
    if (catFilter !== 'All' && n.category !== catFilter) return false;
    if (prioFilter !== 'All' && n.priority !== prioFilter) return false;
    if (q && !n.title.toLowerCase().includes(q) && !n.entityRef.toLowerCase().includes(q)) return false;
    return true;
  });

  const markRead = (id: string, read: boolean) => {
    setNotifications(prev => prev.map(n => (n.id === id ? { ...n, read } : n)));
    if (selectedNotif?.id === id) setSelectedNotif({ ...selectedNotif, read });
  };

  const toggleArchive = (id: string, archive: boolean) => {
    setNotifications(prev => prev.map(n => (n.id === id ? { ...n, archived: archive, read: true } : n)));
    if (selectedNotif?.id === id) setSelectedNotif(null);
    flash(archive ? 'Notification archived.' : 'Notification restored to inbox.');
  };

  const retryDelivery = (id: string) => {
    setDelivery(prev => prev.map(d => (d.id === id ? { ...d, status: 'Delivered', failureReason: undefined } : d)));
    flash(`Delivery ${id} retried successfully.`);
  };

  const visibleTemplates = TEMPLATES.filter(t => tplChannel === 'All' || t.channel === tplChannel);
  const activeTemplate = visibleTemplates.find(t => t.id === selectedTpl) ?? visibleTemplates[0] ?? TEMPLATES[0];

  const visibleDelivery = delivery.filter(d => {
    if (delChannel !== 'All' && d.channel !== delChannel) return false;
    if (delStatus !== 'All' && d.status !== delStatus) return false;
    return true;
  });

  return (
    <div className={OVERVIEW_UI.shell}>
      <ModuleHero
        title="Notifications & Communication Centre"
        description="Unified operational inbox across mandates, cases, SLAs, billing, compliance, and system notices — with privacy-safe external templates, channel preferences, and delivery monitoring."
        actions={
          <Button
            size="sm"
            variant="outline"
            className="h-8 gap-1.5 bg-background/70 text-xs"
            onClick={() => {
              setNotifications(prev => prev.map(n => (n.archived ? n : { ...n, read: true })));
              flash('All active inbox notifications marked as read.');
            }}
          >
            <CheckCheck className="size-3.5" /> Mark All Read
          </Button>
        }
        notice={
          notice ? (
            <div className="flex w-full items-center gap-2 text-xs text-primary">
              <CheckCircle2 className="size-4 shrink-0" />
              <span>{notice}</span>
            </div>
          ) : (
            <div className="flex w-full flex-wrap items-center justify-between gap-2 text-xs">
              <span className="text-muted-foreground">
                <strong className="text-foreground">Privacy Protection:</strong> External email and SMS alerts omit sensitive debtor PII, legal claims, and bank account identifiers.
              </span>
              <StatusPill status="Privacy-Safe Templates" tone="success" />
            </div>
          )
        }
      />

      <AdminControlBanner label="Communications · Multi-Channel Alerting & Audit" navigate={navigate} />

      <div className={OVERVIEW_UI.tabsShell}>
        <ModuleTabBar tabs={TABS} activeId={tab} onChange={setTab} layoutId="notifications-tabs" />

        <div className={OVERVIEW_UI.tabBody}>
          {tab === 'inbox' && (
            <>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                <KpiTile icon={Bell} label="Unread Notifications" value={unreadCount} note={`${criticalCount} critical`} tone={criticalCount > 0 ? 'warning' : 'info'} />
                <KpiTile icon={AlertTriangle} label="SLA Warnings" value={notifications.filter(n => n.category === 'SLA & Deadlines' && !n.archived).length} note="Requires prompt action" tone="warning" />
                <KpiTile icon={MailCheck} label="Delivery Rate" value={`${deliveredRate}%`} note={`${delivery.filter(d => d.status === 'Failed').length} failed dispatches`} tone={deliveredRate === 100 ? 'success' : 'warning'} onClick={() => setTab('delivery')} />
                <KpiTile icon={Route} label="Escalation Rules" value={escalations.filter(e => e.status === 'Active').length} note="Backup owners active" tone="info" onClick={() => setTab('escalation')} />
              </div>

              <PanelCard
                icon={Bell}
                title={showArchived ? 'Archived Notifications' : 'Unified Notification Inbox'}
                description="Select any alert to view entity details and jump directly to the owning workspace"
                action={
                  <div className="flex flex-wrap items-center gap-2">
                    <div className="relative">
                      <Search className="pointer-events-none absolute top-2 left-2.5 size-3.5 text-muted-foreground" />
                      <Input className="h-8 w-40 pl-8 text-xs" placeholder="Search alerts..." value={inboxSearch} onChange={e => setInboxSearch(e.target.value)} />
                    </div>
                    <Select value={catFilter} onValueChange={setCatFilter}>
                      <SelectTrigger className="h-8 w-36 text-xs"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="All">All Categories</SelectItem>
                        <SelectItem value="Case & Mandate">Case & Mandate</SelectItem>
                        <SelectItem value="SLA & Deadlines">SLA & Deadlines</SelectItem>
                        <SelectItem value="Financial">Financial</SelectItem>
                        <SelectItem value="Compliance">Compliance</SelectItem>
                        <SelectItem value="System">System</SelectItem>
                      </SelectContent>
                    </Select>
                    <Select value={prioFilter} onValueChange={setPrioFilter}>
                      <SelectTrigger className="h-8 w-28 text-xs"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="All">Priority</SelectItem>
                        <SelectItem value="Critical">Critical</SelectItem>
                        <SelectItem value="High">High</SelectItem>
                        <SelectItem value="Normal">Normal</SelectItem>
                      </SelectContent>
                    </Select>
                    {!showArchived && (
                      <Button size="xs" variant={onlyUnread ? 'default' : 'outline'} className="h-8" onClick={() => setOnlyUnread(v => !v)}>
                        Unread
                      </Button>
                    )}
                    <Button size="xs" variant={showArchived ? 'default' : 'outline'} className="h-8 gap-1" onClick={() => setShowArchived(v => !v)}>
                      <Archive className="size-3" /> {showArchived ? 'Active' : 'Archive'}
                    </Button>
                  </div>
                }
              >
                <div className="space-y-2.5">
                  {visibleInbox.length === 0 ? (
                    <p className="rounded-xl border border-border/60 bg-background/60 p-6 text-center text-xs text-muted-foreground">
                      No notifications match the selected filters.
                    </p>
                  ) : (
                    visibleInbox.map(n => (
                      <div
                        key={n.id}
                        onClick={() => {
                          setSelectedNotif(n);
                          if (!n.read) markRead(n.id, true);
                        }}
                        className={`flex cursor-pointer flex-wrap items-start justify-between gap-3 rounded-xl border p-3.5 transition-colors hover:border-primary/40 ${
                          n.read ? 'border-border/60 bg-background/50' : 'border-primary/30 bg-primary/[0.04]'
                        }`}
                      >
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            {!n.read && <span className="size-2 rounded-full bg-primary" />}
                            <p className="text-xs font-semibold text-foreground">{n.title}</p>
                            <StatusPill status={n.priority} tone={n.priority === 'Critical' ? 'danger' : n.priority === 'High' ? 'warning' : 'neutral'} />
                            <StatusPill status={n.category} tone="info" />
                          </div>
                          <p className="mt-1 text-[11px] text-muted-foreground">{n.summary}</p>
                          <p className="mt-1 font-mono text-[10.5px] text-primary">Ref: {n.entityRef}</p>
                        </div>
                        <div className="flex shrink-0 items-center gap-2">
                          <span className="text-[11px] tabular-nums text-muted-foreground">{n.receivedAt}</span>
                          <Button
                            size="xs"
                            variant="ghost"
                            onClick={e => {
                              e.stopPropagation();
                              toggleArchive(n.id, !n.archived);
                            }}
                          >
                            {n.archived ? <RotateCcw className="size-3.5" /> : <Archive className="size-3.5" />}
                          </Button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </PanelCard>
            </>
          )}

          {tab === 'alerts' && (
            <div className="space-y-5">
              <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                {[
                  { title: 'Case & Mandate Alerts', cat: 'Case & Mandate', desc: 'New mandates, assignment updates, closure approvals, and escalation handovers.', path: '/recovery-cases' },
                  { title: 'SLA & Deadline Warnings', cat: 'SLA & Deadlines', desc: 'Upcoming filing deadlines, legal response windows, and field inspection SLAs.', path: '/case-performance' },
                  { title: 'Financial & Billing Alerts', cat: 'Financial', desc: 'Payment retry notices, verified proceeds confirmations, and payout statements.', path: '/billing-subscriptions' },
                  { title: 'Compliance & Audit Alerts', cat: 'Compliance', desc: 'Licence expiry reminders, attestation deadlines, and privileged access reviews.', path: '/compliance-audit' },
                  { title: 'System & Maintenance', cat: 'System', desc: 'Scheduled maintenance windows, API version deprecations, and policy updates.', path: '/api-configuration-support' },
                ].map(card => {
                  const count = notifications.filter(n => n.category === card.cat && !n.archived).length;
                  return (
                    <Card key={card.title} className="glass-card flex flex-col gap-3 rounded-2xl border border-border/70 p-5 text-xs">
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="text-sm font-semibold">{card.title}</h3>
                        <StatusPill status={`${count} active`} tone={count > 0 ? 'info' : 'neutral'} />
                      </div>
                      <p className="text-[11px] leading-relaxed text-muted-foreground">{card.desc}</p>
                      {navigate && (
                        <Button size="xs" variant="outline" className="mt-auto w-fit gap-1" onClick={() => navigate(card.path)}>
                          Open Module <ExternalLink className="size-3" />
                        </Button>
                      )}
                    </Card>
                  );
                })}
              </div>

              <PanelCard icon={Megaphone} title="BoldFi System Announcements" description="Platform-wide operational notices requiring partner awareness">
                <div className="space-y-2.5">
                  {announcements.map(a => (
                    <div key={a.id} className="flex flex-wrap items-start justify-between gap-3 rounded-xl border border-border/60 bg-background/60 p-3.5 text-xs">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="font-semibold">{a.title}</p>
                          <StatusPill status={a.acknowledged ? 'Acknowledged' : 'Unread'} tone={a.acknowledged ? 'success' : 'warning'} />
                        </div>
                        <p className="mt-1 text-[11px] text-muted-foreground">{a.detail} · Published {a.date}</p>
                      </div>
                      {!a.acknowledged && (
                        <Button
                          size="xs"
                          variant="outline"
                          onClick={() => {
                            setAnnouncements(prev => prev.map(x => (x.id === a.id ? { ...x, acknowledged: true } : x)));
                            flash(`Acknowledged announcement ${a.id}.`);
                          }}
                        >
                          Acknowledge
                        </Button>
                      )}
                    </div>
                  ))}
                </div>
              </PanelCard>
            </div>
          )}

          {tab === 'preferences' && (
            <PanelCard
              icon={SlidersHorizontal}
              title="Notification Preferences & Quiet Hours"
              description="Configure channel delivery preferences per operational category"
              action={<Button size="sm" className="h-8 text-xs" onClick={() => flash('Notification preferences saved.')}>Save Preferences</Button>}
            >
              <div className="mb-4 grid gap-3 sm:grid-cols-2">
                <div className="flex items-center justify-between rounded-xl border border-border/60 bg-background/60 p-3.5 text-xs">
                  <div>
                    <p className="font-semibold">Quiet Hours (20:00 – 07:00 EAT)</p>
                    <p className="text-[11px] text-muted-foreground">Suppress non-critical SMS & email pings overnight</p>
                  </div>
                  <Switch checked={quietHours} onCheckedChange={setQuietHours} />
                </div>
                <div className="flex items-center justify-between gap-3 rounded-xl border border-border/60 bg-background/60 p-3.5 text-xs">
                  <div>
                    <p className="font-semibold">Digest Cadence</p>
                    <p className="text-[11px] text-muted-foreground">Summary delivery schedule</p>
                  </div>
                  <Select value={digestFreq} onValueChange={setDigestFreq}>
                    <SelectTrigger className="h-8 w-44 text-xs"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Real-time only">Real-time only</SelectItem>
                      <SelectItem value="Real-time + Daily Digest">Real-time + Daily Digest</SelectItem>
                      <SelectItem value="Weekly Executive Pack">Weekly Executive Pack</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Category</TableHead>
                      <TableHead className="text-center">In-App</TableHead>
                      <TableHead className="text-center">Email</TableHead>
                      <TableHead className="text-center">SMS</TableHead>
                      <TableHead className="text-center">Webhook</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {PREF_CATEGORIES.map(cat => (
                      <TableRow key={cat}>
                        <TableCell className="text-xs font-medium">{cat}</TableCell>
                        {(['inApp', 'email', 'sms', 'webhook'] as const).map(ch => (
                          <TableCell key={ch} className="text-center">
                            <Switch
                              checked={prefs[cat][ch]}
                              onCheckedChange={val => setPrefs(prev => ({ ...prev, [cat]: { ...prev[cat], [ch]: val } }))}
                            />
                          </TableCell>
                        ))}
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </PanelCard>
          )}

          {tab === 'templates' && (
            <div className="grid gap-5 xl:grid-cols-3">
              <PanelCard
                icon={FileText}
                title="Approved Template Library"
                description="Read-only templates governed for privacy compliance"
                className="xl:col-span-1"
                action={
                  <Select value={tplChannel} onValueChange={setTplChannel}>
                    <SelectTrigger className="h-8 w-28 text-xs"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="All">All</SelectItem>
                      <SelectItem value="Email">Email</SelectItem>
                      <SelectItem value="SMS">SMS</SelectItem>
                      <SelectItem value="Webhook">Webhook</SelectItem>
                    </SelectContent>
                  </Select>
                }
              >
                <div className="space-y-2">
                  {visibleTemplates.map(t => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setSelectedTpl(t.id)}
                      className={`w-full rounded-xl border p-3 text-left text-xs transition-colors ${
                        activeTemplate.id === t.id ? 'border-primary bg-primary/[0.06]' : 'border-border/60 bg-background/60 hover:border-primary/40'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold">{t.name}</span>
                        <StatusPill status={t.channel} tone="info" />
                      </div>
                      <p className="mt-1 font-mono text-[10.5px] text-muted-foreground">{t.id}</p>
                    </button>
                  ))}
                </div>
              </PanelCard>

              <PanelCard
                icon={ShieldCheck}
                title={activeTemplate.name}
                description={`Channel: ${activeTemplate.channel} · Privacy verified`}
                className="xl:col-span-2"
                action={
                  <Button size="xs" variant="outline" onClick={() => setTplSampleMode(v => !v)}>
                    {tplSampleMode ? 'Show Raw Placeholders' : 'Show Sample Values'}
                  </Button>
                }
              >
                <div className="rounded-xl border border-border/60 bg-muted/40 p-4 font-mono text-xs leading-relaxed text-foreground">
                  {tplSampleMode ? activeTemplate.sample : activeTemplate.raw}
                </div>
                <p className="mt-3 text-[11px] text-muted-foreground">
                  All external email and SMS templates strip debtor names, balances, legal proceedings, and bank numbers. Recipients authenticate inside BoldFi to view full records.
                </p>
              </PanelCard>
            </div>
          )}

          {tab === 'delivery' && (
            <PanelCard
              icon={MailCheck}
              title="Notification Delivery History"
              description="Inspect channel delivery status, failure diagnostics, and retry outbound dispatches"
              action={
                <div className="flex flex-wrap items-center gap-2">
                  <Select value={delChannel} onValueChange={setDelChannel}>
                    <SelectTrigger className="h-8 w-28 text-xs"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="All">All Channels</SelectItem>
                      <SelectItem value="Email">Email</SelectItem>
                      <SelectItem value="SMS">SMS</SelectItem>
                      <SelectItem value="Webhook">Webhook</SelectItem>
                      <SelectItem value="In-app">In-app</SelectItem>
                    </SelectContent>
                  </Select>
                  <Select value={delStatus} onValueChange={setDelStatus}>
                    <SelectTrigger className="h-8 w-28 text-xs"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="All">All Status</SelectItem>
                      <SelectItem value="Delivered">Delivered</SelectItem>
                      <SelectItem value="Failed">Failed</SelectItem>
                    </SelectContent>
                  </Select>
                  <Button
                    size="sm"
                    variant="outline"
                    className="h-8 gap-1.5 text-xs"
                    onClick={() =>
                      downloadCsv(
                        'notification-delivery-log.csv',
                        ['ID', 'Channel', 'Template', 'Recipient', 'Timestamp', 'Status', 'Failure Reason'],
                        visibleDelivery.map(d => [d.id, d.channel, d.template, d.recipient, d.sentAt, d.status, d.failureReason ?? '']),
                      )
                    }
                  >
                    <Download className="size-3.5" /> CSV
                  </Button>
                </div>
              }
            >
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>ID</TableHead>
                      <TableHead>Channel</TableHead>
                      <TableHead>Template</TableHead>
                      <TableHead>Recipient</TableHead>
                      <TableHead>Timestamp</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="text-right">Action</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {visibleDelivery.map(d => (
                      <TableRow key={d.id}>
                        <TableCell className="font-mono text-[11px]">{d.id}</TableCell>
                        <TableCell className="text-xs">{d.channel}</TableCell>
                        <TableCell className="text-xs font-medium">{d.template}</TableCell>
                        <TableCell className="text-xs text-muted-foreground">{d.recipient}</TableCell>
                        <TableCell className="text-xs tabular-nums">{d.sentAt}</TableCell>
                        <TableCell>
                          <StatusPill status={d.status} />
                          {d.failureReason && <p className="mt-0.5 text-[10px] text-destructive">{d.failureReason}</p>}
                        </TableCell>
                        <TableCell className="text-right">
                          {d.status === 'Failed' && (
                            <Button size="xs" variant="outline" className="gap-1" onClick={() => retryDelivery(d.id)}>
                              <Send className="size-3" /> Retry
                            </Button>
                          )}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </PanelCard>
          )}

          {tab === 'escalation' && (
            <PanelCard
              icon={Route}
              title="Escalation Routing Rules"
              description="Automatic fallback notifications when critical alerts remain unacknowledged"
              action={
                <Button size="sm" className="h-8 gap-1.5 text-xs" disabled={!canEdit} onClick={() => setEscOpen(true)}>
                  <Plus className="size-3.5" /> Request Rule Change
                </Button>
              }
            >
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Rule</TableHead>
                      <TableHead>Trigger Condition</TableHead>
                      <TableHead>Primary Owner</TableHead>
                      <TableHead>Backup Owner</TableHead>
                      <TableHead>Delay</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="text-right">Action</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {escalations.map(e => (
                      <TableRow key={e.id}>
                        <TableCell className="font-mono text-[11px]">{e.id}</TableCell>
                        <TableCell className="text-xs font-medium">{e.trigger}</TableCell>
                        <TableCell className="text-xs">{e.primaryOwner}</TableCell>
                        <TableCell className="text-xs">{e.backupOwner}</TableCell>
                        <TableCell className="text-xs tabular-nums">{e.delay}</TableCell>
                        <TableCell><StatusPill status={e.status} /></TableCell>
                        <TableCell className="text-right">
                          {canEdit && e.status !== 'Pending Approval' && (
                            <Button
                              size="xs"
                              variant="outline"
                              onClick={() =>
                                setEscalations(prev =>
                                  prev.map(x => (x.id === e.id ? { ...x, status: x.status === 'Active' ? 'Paused' : 'Active' } : x)),
                                )
                              }
                            >
                              {e.status === 'Active' ? 'Pause' : 'Resume'}
                            </Button>
                          )}
                          {canEdit && e.status === 'Pending Approval' && (
                            <Button size="xs" variant="ghost" className="text-destructive" onClick={() => setEscalations(prev => prev.filter(x => x.id !== e.id))}>
                              Cancel
                            </Button>
                          )}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </PanelCard>
          )}
        </div>
      </div>

      {/* Notification Detail Sheet */}
      <Sheet open={!!selectedNotif} onOpenChange={open => !open && setSelectedNotif(null)}>
        <SheetContent className="w-full sm:max-w-md">
          {selectedNotif && (
            <>
              <SheetHeader>
                <SheetTitle className="text-base">{selectedNotif.title}</SheetTitle>
                <SheetDescription>{selectedNotif.category} · {selectedNotif.receivedAt}</SheetDescription>
              </SheetHeader>
              <div className="mt-5 space-y-4 text-xs">
                <div className="flex flex-wrap gap-2">
                  <StatusPill status={selectedNotif.priority} tone={selectedNotif.priority === 'Critical' ? 'danger' : 'warning'} />
                  <StatusPill status={`Ref: ${selectedNotif.entityRef}`} tone="info" />
                </div>
                <p className="rounded-xl border border-border/60 bg-background/60 p-3.5 leading-relaxed">
                  {selectedNotif.summary}
                </p>
                <div className="flex flex-wrap gap-2">
                  {navigate && (
                    <Button size="sm" className="gap-1.5" onClick={() => navigate(selectedNotif.entityPath)}>
                      Open Linked Record <ExternalLink className="size-3.5" />
                    </Button>
                  )}
                  <Button size="sm" variant="outline" onClick={() => markRead(selectedNotif.id, !selectedNotif.read)}>
                    Mark as {selectedNotif.read ? 'Unread' : 'Read'}
                  </Button>
                  <Button size="sm" variant="ghost" onClick={() => toggleArchive(selectedNotif.id, !selectedNotif.archived)}>
                    {selectedNotif.archived ? 'Restore' : 'Archive'}
                  </Button>
                </div>
              </div>
            </>
          )}
        </SheetContent>
      </Sheet>

      {/* Request Escalation Rule Modal */}
      <Dialog open={escOpen} onOpenChange={setEscOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-base">Request Escalation Routing Rule</DialogTitle>
            <DialogDescription className="text-xs">New routing configurations require administrator review.</DialogDescription>
          </DialogHeader>
          <div className="space-y-3 py-1">
            <div className="space-y-1.5"><Label className="text-xs">Trigger Condition</Label><Textarea rows={2} className="text-xs" value={escTrigger} onChange={e => setEscTrigger(e.target.value)} placeholder="e.g. High-value dispute unacknowledged > 2h" /></div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5"><Label className="text-xs">Primary Owner</Label><Input className="h-9 text-xs" value={escPrimary} onChange={e => setEscPrimary(e.target.value)} /></div>
              <div className="space-y-1.5"><Label className="text-xs">Backup Owner</Label><Input className="h-9 text-xs" value={escBackup} onChange={e => setEscBackup(e.target.value)} /></div>
            </div>
            <div className="space-y-1.5"><Label className="text-xs">Escalation Delay</Label><Input className="h-9 text-xs" value={escDelay} onChange={e => setEscDelay(e.target.value)} /></div>
          </div>
          <DialogFooter>
            <Button size="sm" variant="outline" onClick={() => setEscOpen(false)}>Cancel</Button>
            <Button
              size="sm"
              onClick={() => {
                if (!escTrigger.trim()) return;
                setEscalations(prev => [
                  ...prev,
                  { id: `ESC-0${prev.length + 1}`, trigger: escTrigger.trim(), primaryOwner: escPrimary, backupOwner: escBackup, delay: escDelay, status: 'Pending Approval' },
                ]);
                setEscOpen(false);
                setEscTrigger('');
                flash('Escalation rule request submitted.');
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
