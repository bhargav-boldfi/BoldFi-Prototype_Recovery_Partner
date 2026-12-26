import { useState } from 'react';
import {
  Activity,
  BookOpen,
  CheckCircle2,
  Code2,
  Copy,
  KeyRound,
  LifeBuoy,
  Plug,
  Plus,
  RefreshCw,
  Search,
  Send,
  Trash2,
  Webhook,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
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
import { AdminControlBanner, canManageApi } from './group-h-data';

type TabId = 'overview' | 'docs' | 'credentials' | 'webhooks' | 'integrations' | 'support';

interface ApiEndpointDoc {
  method: 'GET' | 'POST';
  path: string;
  scope: string;
  rateLimit: string;
  desc: string;
  sampleResponse: string;
  curl: string;
}

interface ApiKeyRow {
  id: string;
  app: string;
  env: 'Production' | 'Sandbox';
  prefix: string;
  scopes: string;
  lastUsed: string;
  status: 'Active' | 'Revoked';
}

interface WebhookRow {
  id: string;
  url: string;
  events: string;
  secretMasked: string;
  status: 'Active' | 'Paused';
}

interface WebhookLog {
  id: string;
  webhookId: string;
  event: string;
  sentAt: string;
  latencyMs: number;
  code: number;
  status: 'Delivered' | 'Failed';
  payload: string;
}

interface TicketRow {
  id: string;
  subject: string;
  category: string;
  priority: 'High' | 'Normal';
  slaDue: string;
  attachment?: string;
  status: 'Open' | 'Awaiting BoldFi' | 'Resolved';
  thread: { sender: string; at: string; message: string }[];
}

const TABS = [
  { id: 'overview', label: 'Developer Hub', icon: Activity },
  { id: 'docs', label: 'API Docs', icon: Code2 },
  { id: 'credentials', label: 'Apps & Keys', icon: KeyRound },
  { id: 'webhooks', label: 'Webhooks', icon: Webhook },
  { id: 'integrations', label: 'Integrations', icon: Plug },
  { id: 'support', label: 'Support & KB', icon: LifeBuoy },
] as const;

const API_TRAFFIC = [
  { day: '20 Dec', requestsK: 42, errors: 6 },
  { day: '21 Dec', requestsK: 45, errors: 4 },
  { day: '22 Dec', requestsK: 49, errors: 9 },
  { day: '23 Dec', requestsK: 52, errors: 3 },
  { day: '24 Dec', requestsK: 44, errors: 5 },
  { day: '25 Dec', requestsK: 39, errors: 2 },
  { day: '26 Dec', requestsK: 46, errors: 4 },
];

const API_DOCS: ApiEndpointDoc[] = [
  {
    method: 'GET',
    path: '/v2/recovery/mandates',
    scope: 'mandates:read',
    rateLimit: '120 req/min',
    desc: 'List assigned recovery mandates and authority boundaries.',
    sampleResponse: '{\n  "data": [{ "id": "MND-KE-041", "jurisdiction": "KE", "status": "active" }]\n}',
    curl: 'curl -H "Authorization: Bearer $BOLDFI_API_KEY" https://api.boldfi.example/v2/recovery/mandates',
  },
  {
    method: 'GET',
    path: '/v2/recovery/cases',
    scope: 'cases:read',
    rateLimit: '180 req/min',
    desc: 'Paginate assigned recovery cases with status and SLA metadata.',
    sampleResponse: '{\n  "data": [{ "id": "RC-2026-0124", "status": "active", "sla": "at_risk" }],\n  "next_cursor": "cur_0125"\n}',
    curl: 'curl -H "Authorization: Bearer $BOLDFI_API_KEY" "https://api.boldfi.example/v2/recovery/cases?limit=25"',
  },
  {
    method: 'POST',
    path: '/v2/recovery/proceeds/declarations',
    scope: 'proceeds:write',
    rateLimit: '60 req/min',
    desc: 'Submit a new payment declaration with supporting receipt reference.',
    sampleResponse: '{\n  "id": "DEC-908", "verification_status": "pending_review"\n}',
    curl: 'curl -X POST -H "Authorization: Bearer $BOLDFI_API_KEY" -H "Idempotency-Key: idem_123" https://api.boldfi.example/v2/recovery/proceeds/declarations',
  },
  {
    method: 'GET',
    path: '/v2/analytics/exports/{jobId}',
    scope: 'reports:read',
    rateLimit: '60 req/min',
    desc: 'Poll status and download signed URL for an export job.',
    sampleResponse: '{\n  "job_id": "EXP-412", "status": "ready", "expires_at": "2027-01-02T08:15:00Z"\n}',
    curl: 'curl -H "Authorization: Bearer $BOLDFI_API_KEY" https://api.boldfi.example/v2/analytics/exports/EXP-412',
  },
  {
    method: 'POST',
    path: '/v2/webhooks/subscriptions',
    scope: 'webhooks:manage',
    rateLimit: '30 req/min',
    desc: 'Register a signed webhook listener for lifecycle events.',
    sampleResponse: '{\n  "id": "WH-04", "status": "active", "signing_secret": "whsec_••••"\n}',
    curl: 'curl -X POST -H "Authorization: Bearer $BOLDFI_API_KEY" https://api.boldfi.example/v2/webhooks/subscriptions',
  },
];

const INITIAL_KEYS: ApiKeyRow[] = [
  { id: 'KEY-881', app: 'Apex ERP Sync (Prod)', env: 'Production', prefix: 'bf_live_9f2a••••', scopes: 'cases:read, proceeds:write', lastUsed: '2 mins ago', status: 'Active' },
  { id: 'KEY-882', app: 'BI Warehouse Loader', env: 'Production', prefix: 'bf_live_4c1d••••', scopes: 'reports:read, mandates:read', lastUsed: '18 mins ago', status: 'Active' },
  { id: 'KEY-883', app: 'Staging QA Harness', env: 'Sandbox', prefix: 'bf_test_7e88••••', scopes: 'all:sandbox', lastUsed: 'Yesterday', status: 'Active' },
];

const INITIAL_WEBHOOKS: WebhookRow[] = [
  { id: 'WH-01', url: 'https://erp.apexrecovery.example/hooks/boldfi', events: 'case.assigned, case.sla_warning', secretMasked: 'whsec_••••91a2', status: 'Active' },
  { id: 'WH-02', url: 'https://finance.apexrecovery.example/hooks/payouts', events: 'proceeds.verified, settlement.paid', secretMasked: 'whsec_••••44bc', status: 'Active' },
  { id: 'WH-03', url: 'https://lagos-erp.apexrecovery.example/inbound', events: 'mandate.updated', secretMasked: 'whsec_••••72de', status: 'Active' },
];

const INITIAL_WH_LOGS: WebhookLog[] = [
  { id: 'DLV-1201', webhookId: 'WH-01', event: 'case.sla_warning', sentAt: '26 Dec · 09:15', latencyMs: 112, code: 200, status: 'Delivered', payload: '{ "event": "case.sla_warning", "case_id": "RC-2026-0124", "severity": "critical" }' },
  { id: 'DLV-1202', webhookId: 'WH-03', event: 'mandate.updated', sentAt: '26 Dec · 08:42', latencyMs: 5004, code: 504, status: 'Failed', payload: '{ "event": "mandate.updated", "mandate_id": "MND-NG-019", "error": "upstream gateway timeout" }' },
  { id: 'DLV-1203', webhookId: 'WH-02', event: 'proceeds.verified', sentAt: '25 Dec · 17:10', latencyMs: 96, code: 200, status: 'Delivered', payload: '{ "event": "proceeds.verified", "declaration_id": "DEC-901", "amount_usd": 42000 }' },
];

const INITIAL_INTEGRATIONS = [
  { id: 'INT-01', name: 'SAP / NetSuite ERP Connector', category: 'ERP & Finance', lastSync: '4 mins ago', status: 'Connected' },
  { id: 'INT-02', name: 'Salesforce Collections CRM', category: 'CRM', lastSync: '12 mins ago', status: 'Connected' },
  { id: 'INT-03', name: 'Africa’s Talking SMS Gateway', category: 'Messaging', lastSync: '1 hr ago', status: 'Degraded' },
  { id: 'INT-04', name: 'Azure AD SAML Identity Provider', category: 'SSO / IAM', lastSync: 'Real-time', status: 'Connected' },
];

const INITIAL_SYNC_JOBS = [
  { id: 'SYN-301', connector: 'SAP / NetSuite ERP', records: 142, duration: '2.4s', at: '26 Dec · 13:20', status: 'Succeeded' },
  { id: 'SYN-300', connector: 'Salesforce CRM', records: 88, duration: '1.8s', at: '26 Dec · 13:12', status: 'Succeeded' },
  { id: 'SYN-299', connector: 'Africa’s Talking SMS', records: 0, duration: '15.0s', at: '26 Dec · 12:30', status: 'Failed' },
];

const INITIAL_TICKETS: TicketRow[] = [
  {
    id: 'TKT-901',
    subject: 'Clarification on Lagos ERP webhook retry window',
    category: 'API & Webhooks',
    priority: 'High',
    slaDue: '26 Dec · 18:00',
    attachment: 'wh-03-gateway-trace.txt',
    status: 'Awaiting BoldFi',
    thread: [
      { sender: 'T. Balogun', at: '26 Dec · 09:30', message: 'We saw two 504 retries on WH-03 after firewall maintenance. Can you confirm the backoff cap?' },
      { sender: 'BoldFi Support', at: '26 Dec · 11:05', message: 'Exponential backoff retries up to 12 hours. We are inspecting edge latency logs for Lagos.' },
    ],
  },
  {
    id: 'TKT-894',
    subject: 'Add sandbox mandate fixture for Tanzania',
    category: 'Sandbox',
    priority: 'Normal',
    slaDue: '28 Dec · 17:00',
    status: 'Open',
    thread: [
      { sender: 'S. Wanjiku', at: '24 Dec · 15:12', message: 'Please seed 3 sample Tanzania DRR cases into our sandbox tenant for QA regression.' },
    ],
  },
];

const KB_ARTICLES = [
  { id: 'KB-01', title: 'Verifying HMAC-SHA256 webhook signatures', tag: 'Webhooks', readTime: '4 min', body: 'Read the X-BoldFi-Signature header, compute HMAC-SHA256 over the raw request body using your endpoint signing secret, and compare using a constant-time equality check to avoid timing side channels.' },
  { id: 'KB-02', title: 'Rotating production API credentials with zero downtime', tag: 'Security', readTime: '3 min', body: 'Use Rotate to generate a fresh credential secret, deploy the secret to your production secrets manager, verify 200 OK traffic in Developer Hub, and revoke the legacy key.' },
  { id: 'KB-03', title: 'Understanding payout bank verification holds', tag: 'Billing & Finance', readTime: '5 min', body: 'Any newly added bank account remains ineligible for commission payouts until BoldFi treasury confirms beneficial ownership via micro-deposit or bank confirmation letter.' },
  { id: 'KB-04', title: 'Setting up quiet hours and privacy-safe alert templates', tag: 'Notifications', readTime: '3 min', body: 'Enable Quiet Hours under Notifications → Preferences to suppress overnight non-critical email/SMS alerts. External channels omit debtor PII by design.' },
];

export function ApiIntegrationsSupportModule({
  activeRole,
  navigate,
}: {
  activeRole?: RoleId;
  navigate?: (path: string) => void;
}) {
  const canEdit = canManageApi(activeRole);
  const [tab, setTab] = useState<TabId>('overview');

  const [selectedEndpoint, setSelectedEndpoint] = useState<ApiEndpointDoc | null>(null);
  const [keys, setKeys] = useState(INITIAL_KEYS);
  const [envFilter, setEnvFilter] = useState('All');
  const [scopeRequests, setScopeRequests] = useState([
    { id: 'SCP-01', app: 'BI Warehouse Loader', scope: 'liquidation:read', status: 'Pending Approval', at: '23 Dec 2026' },
  ]);

  const [webhooks, setWebhooks] = useState(INITIAL_WEBHOOKS);
  const [whLogs, setWhLogs] = useState(INITIAL_WH_LOGS);
  const [whStatusFilter, setWhStatusFilter] = useState('All');
  const [selectedWhLog, setSelectedWhLog] = useState<WebhookLog | null>(null);

  const [integrations, setIntegrations] = useState(INITIAL_INTEGRATIONS);
  const [syncJobs, setSyncJobs] = useState(INITIAL_SYNC_JOBS);

  const [tickets, setTickets] = useState(INITIAL_TICKETS);
  const [tktFilter, setTktFilter] = useState('All');
  const [selectedTicket, setSelectedTicket] = useState<TicketRow | null>(null);
  const [replyText, setReplyText] = useState('');
  const [kbQuery, setKbQuery] = useState('');
  const [selectedKb, setSelectedKb] = useState<(typeof KB_ARTICLES)[number] | null>(null);

  // Modals
  const [keyOpen, setKeyOpen] = useState(false);
  const [newKeyApp, setNewKeyApp] = useState('');
  const [newKeyEnv, setNewKeyEnv] = useState<'Production' | 'Sandbox'>('Sandbox');
  const [newKeyScope, setNewKeyScope] = useState('cases:read, mandates:read');
  const [revealedSecret, setRevealedSecret] = useState<string | null>(null);

  const [scopeOpen, setScopeOpen] = useState(false);
  const [scopeApp, setScopeApp] = useState('Apex ERP Sync (Prod)');
  const [scopeName, setScopeName] = useState('liquidation:read');

  const [whOpen, setWhOpen] = useState(false);
  const [newWhUrl, setNewWhUrl] = useState('');
  const [newWhEvents, setNewWhEvents] = useState('case.assigned, settlement.paid');

  const [tktOpen, setTktOpen] = useState(false);
  const [tktSubject, setTktSubject] = useState('');
  const [tktCat, setTktCat] = useState('API & Webhooks');
  const [tktAttachment, setTktAttachment] = useState('');
  const [tktMsg, setTktMsg] = useState('');

  const [notice, setNotice] = useState<string | null>(null);
  const flash = (msg: string) => {
    setNotice(msg);
    setTimeout(() => setNotice(null), 4500);
  };

  const handleCreateKey = () => {
    if (!newKeyApp.trim()) return;
    const rand = Math.random().toString(36).slice(2, 10);
    const secret = `${newKeyEnv === 'Production' ? 'bf_live_' : 'bf_test_'}${rand}_${Date.now().toString(36)}`;
    setKeys(prev => [{ id: `KEY-${884 + prev.length}`, app: newKeyApp.trim(), env: newKeyEnv, prefix: `${secret.slice(0, 12)}••••`, scopes: newKeyScope, lastUsed: 'Never', status: 'Active' }, ...prev]);
    setKeyOpen(false);
    setNewKeyApp('');
    setRevealedSecret(secret);
  };

  const handleRotateKey = (id: string) => {
    const secret = `bf_live_rot_${Math.random().toString(36).slice(2, 12)}`;
    setKeys(prev => prev.map(k => (k.id === id ? { ...k, prefix: `${secret.slice(0, 12)}••••`, status: 'Active' } : k)));
    setRevealedSecret(secret);
  };

  const handleRetryWh = (id: string) => {
    setWhLogs(prev => prev.map(l => (l.id === id ? { ...l, code: 200, latencyMs: 118, status: 'Delivered' } : l)));
    flash(`Webhook delivery ${id} retried — endpoint responded 200 OK.`);
  };

  const handleCreateTicket = () => {
    if (!tktSubject.trim() || !tktMsg.trim()) return;
    const t: TicketRow = {
      id: `TKT-${902 + tickets.length}`,
      subject: tktSubject.trim(),
      category: tktCat,
      priority: 'Normal',
      slaDue: '28 Dec · 12:00',
      attachment: tktAttachment.trim() || undefined,
      status: 'Open',
      thread: [{ sender: 'S. Wanjiku', at: 'Just now', message: tktMsg.trim() }],
    };
    setTickets(prev => [t, ...prev]);
    setTktOpen(false);
    setTktSubject('');
    setTktAttachment('');
    setTktMsg('');
    flash(`Support ticket ${t.id} opened.`);
  };

  const handleReplyTicket = () => {
    if (!selectedTicket || !replyText.trim()) return;
    const updated: TicketRow = {
      ...selectedTicket,
      thread: [...selectedTicket.thread, { sender: 'S. Wanjiku', at: 'Just now', message: replyText.trim() }],
    };
    setTickets(prev => prev.map(t => (t.id === updated.id ? updated : t)));
    setSelectedTicket(updated);
    setReplyText('');
  };

  const visibleKeys = keys.filter(k => envFilter === 'All' || k.env === envFilter);
  const visibleWhLogs = whLogs.filter(l => whStatusFilter === 'All' || l.status === whStatusFilter);
  const visibleTickets = tickets.filter(t => tktFilter === 'All' || t.status === tktFilter);
  const filteredKb = KB_ARTICLES.filter(a => {
    const q = kbQuery.trim().toLowerCase();
    return !q || a.title.toLowerCase().includes(q) || a.tag.toLowerCase().includes(q);
  });

  return (
    <div className={OVERVIEW_UI.shell}>
      <ModuleHero
        title="API, Integrations & Support"
        description="Developer control plane covering API documentation, sandbox & production credentials, webhooks and delivery retries, ERP/CRM connectors, support tickets, knowledge base, and release notices."
        actions={
          <Button size="sm" className="h-8 gap-1.5 text-xs shadow-sm" disabled={!canEdit} onClick={() => setKeyOpen(true)}>
            <Plus className="size-3.5" /> Create API Key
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
                Production API Gateway <strong className="text-foreground">v2.4</strong> is operational (99.98% 30-day uptime). Secrets are shown strictly once upon creation or rotation.
              </span>
              <StatusPill status="API Healthy" tone="success" />
            </div>
          )
        }
      />

      <AdminControlBanner label="Developer & Support · Scoped Tenant Integrations" navigate={navigate} />

      <div className={OVERVIEW_UI.tabsShell}>
        <ModuleTabBar tabs={TABS} activeId={tab} onChange={setTab} layoutId="api-support-tabs" />

        <div className={OVERVIEW_UI.tabBody}>
          {tab === 'overview' && (
            <>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                <KpiTile icon={Activity} label="API Uptime (30d)" value="99.98%" note="Latency p95: 118ms" tone="success" />
                <KpiTile icon={KeyRound} label="Active Credentials" value={keys.filter(k => k.status === 'Active').length} note="Prod & Sandbox" tone="info" onClick={() => setTab('credentials')} />
                <KpiTile icon={Webhook} label="Webhook Health" value={`${whLogs.filter(l => l.status === 'Delivered').length}/${whLogs.length}`} note={`${whLogs.filter(l => l.status === 'Failed').length} failed deliveries`} tone={whLogs.some(l => l.status === 'Failed') ? 'warning' : 'success'} onClick={() => setTab('webhooks')} />
                <KpiTile icon={LifeBuoy} label="Open Tickets" value={tickets.filter(t => t.status !== 'Resolved').length} note="Avg reply 2.4h" tone="info" onClick={() => setTab('support')} />
              </div>

              <PanelCard icon={Activity} title="API Traffic & Error Monitoring (7 Days)" description="Daily requests (thousands) and HTTP error counts across all active keys">
                <div className="h-60">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={API_TRAFFIC} margin={{ top: 8, right: 12, left: -10, bottom: 4 }}>
                      <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.25} />
                      <XAxis dataKey="day" tick={{ fontSize: 11 }} />
                      <YAxis yAxisId="left" tick={{ fontSize: 11 }} />
                      <YAxis yAxisId="right" orientation="right" tick={{ fontSize: 11 }} />
                      <Tooltip />
                      <Legend wrapperStyle={{ fontSize: 11 }} />
                      <Area yAxisId="left" type="monotone" dataKey="requestsK" name="Requests (K)" stroke="#0052ff" fill="#0052ff" fillOpacity={0.14} strokeWidth={2.2} />
                      <Area yAxisId="right" type="monotone" dataKey="errors" name="Error Count" stroke="#ef4444" fill="#ef4444" fillOpacity={0.12} strokeWidth={2} />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </PanelCard>
            </>
          )}

          {tab === 'docs' && (
            <PanelCard icon={Code2} title="API Documentation Catalogue (v2.4)" description="Click any endpoint to inspect sample JSON response, rate limits, and cURL snippet">
              <div className="space-y-2.5">
                {API_DOCS.map(ep => (
                  <button
                    key={ep.path}
                    type="button"
                    onClick={() => setSelectedEndpoint(ep)}
                    className="flex w-full flex-wrap items-start justify-between gap-3 rounded-xl border border-border/60 bg-background/60 p-3.5 text-left text-xs transition-colors hover:border-primary/40"
                  >
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <StatusPill status={ep.method} tone={ep.method === 'POST' ? 'warning' : 'success'} />
                        <code className="font-mono font-semibold text-foreground">{ep.path}</code>
                      </div>
                      <p className="mt-1 text-[11px] text-muted-foreground">{ep.desc}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <StatusPill status={`Scope: ${ep.scope}`} tone="info" />
                      <StatusPill status={ep.rateLimit} tone="neutral" />
                    </div>
                  </button>
                ))}
              </div>
            </PanelCard>
          )}

          {tab === 'credentials' && (
            <div className="space-y-5">
              <PanelCard
                icon={KeyRound}
                title="Application Registry & API Credentials"
                description="Rotate keys regularly. Full secrets are never stored in readable form after initial reveal."
                action={
                  <div className="flex flex-wrap items-center gap-2">
                    <Select value={envFilter} onValueChange={setEnvFilter}>
                      <SelectTrigger className="h-8 w-32 text-xs"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="All">All Envs</SelectItem>
                        <SelectItem value="Production">Production</SelectItem>
                        <SelectItem value="Sandbox">Sandbox</SelectItem>
                      </SelectContent>
                    </Select>
                    <Button size="sm" variant="outline" className="h-8 text-xs" disabled={!canEdit} onClick={() => setScopeOpen(true)}>
                      Request Scope
                    </Button>
                    <Button size="sm" className="h-8 gap-1.5 text-xs" disabled={!canEdit} onClick={() => setKeyOpen(true)}>
                      <Plus className="size-3.5" /> New Credential
                    </Button>
                  </div>
                }
              >
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Key ID</TableHead>
                        <TableHead>Application</TableHead>
                        <TableHead>Environment</TableHead>
                        <TableHead>Key Prefix</TableHead>
                        <TableHead>Scopes</TableHead>
                        <TableHead>Last Used</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {visibleKeys.map(k => (
                        <TableRow key={k.id}>
                          <TableCell className="font-mono text-[11px]">{k.id}</TableCell>
                          <TableCell className="text-xs font-semibold">{k.app}</TableCell>
                          <TableCell><StatusPill status={k.env} tone={k.env === 'Production' ? 'violet' : 'info'} /></TableCell>
                          <TableCell className="font-mono text-[11px]">{k.prefix}</TableCell>
                          <TableCell className="text-xs text-muted-foreground">{k.scopes}</TableCell>
                          <TableCell className="text-xs">{k.lastUsed}</TableCell>
                          <TableCell><StatusPill status={k.status} tone={k.status === 'Active' ? 'success' : 'danger'} /></TableCell>
                          <TableCell className="text-right">
                            {k.status === 'Active' && canEdit && (
                              <div className="flex justify-end gap-1.5">
                                <Button size="xs" variant="outline" onClick={() => handleRotateKey(k.id)}>Rotate</Button>
                                <Button size="xs" variant="outline" className="text-destructive" onClick={() => { setKeys(prev => prev.map(x => (x.id === k.id ? { ...x, status: 'Revoked' } : x))); flash(`Credential ${k.id} revoked immediately.`); }}>Revoke</Button>
                              </div>
                            )}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </PanelCard>

              <PanelCard icon={Code2} title="API Scope Requests" description="Elevated production scopes require BoldFi security review">
                <div className="space-y-2">
                  {scopeRequests.map(sr => (
                    <div key={sr.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border/60 bg-background/60 p-3 text-xs">
                      <div>
                        <p className="font-semibold">{sr.id} · {sr.app}</p>
                        <p className="font-mono text-[11px] text-primary">Requested scope: {sr.scope} · {sr.at}</p>
                      </div>
                      <StatusPill status={sr.status} tone="warning" />
                    </div>
                  ))}
                </div>
              </PanelCard>
            </div>
          )}

          {tab === 'webhooks' && (
            <div className="space-y-5">
              <PanelCard
                icon={Webhook}
                title="Webhook Subscriptions"
                description="Signed event listeners receiving real-time lifecycle updates"
                action={
                  <Button size="sm" className="h-8 gap-1.5 text-xs" disabled={!canEdit} onClick={() => setWhOpen(true)}>
                    <Plus className="size-3.5" /> Add Webhook
                  </Button>
                }
              >
                <div className="space-y-2.5">
                  {webhooks.map(w => (
                    <div key={w.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border/60 bg-background/60 p-3.5 text-xs">
                      <div>
                        <p className="font-mono font-semibold text-foreground">{w.url}</p>
                        <p className="mt-0.5 text-[11px] text-muted-foreground">Events: {w.events} · Secret: {w.secretMasked}</p>
                      </div>
                      <div className="flex flex-wrap items-center gap-1.5">
                        <StatusPill status={w.status} tone={w.status === 'Active' ? 'success' : 'neutral'} />
                        {canEdit && (
                          <>
                            <Button
                              size="xs"
                              variant="outline"
                              onClick={() => {
                                setWhLogs(prev => [{ id: `DLV-${1204 + prev.length}`, webhookId: w.id, event: 'webhook.ping', sentAt: 'Just now', latencyMs: 84, code: 200, status: 'Delivered', payload: '{ "event": "webhook.ping", "status": "ok" }' }, ...prev]);
                                flash(`Test ping sent to ${w.id} — 200 OK.`);
                              }}
                            >
                              Ping
                            </Button>
                            <Button
                              size="xs"
                              variant="outline"
                              onClick={() => setWebhooks(prev => prev.map(x => (x.id === w.id ? { ...x, status: x.status === 'Active' ? 'Paused' : 'Active' } : x)))}
                            >
                              {w.status === 'Active' ? 'Pause' : 'Resume'}
                            </Button>
                            <Button
                              size="xs"
                              variant="ghost"
                              className="text-destructive"
                              onClick={() => setWebhooks(prev => prev.filter(x => x.id !== w.id))}
                            >
                              <Trash2 className="size-3" />
                            </Button>
                          </>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </PanelCard>

              <PanelCard
                icon={RefreshCw}
                title="Webhook Delivery Logs"
                description="Click any row to inspect payload and HTTP latency, or retry failed dispatches"
                action={
                  <Select value={whStatusFilter} onValueChange={setWhStatusFilter}>
                    <SelectTrigger className="h-8 w-28 text-xs"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="All">All</SelectItem>
                      <SelectItem value="Delivered">Delivered</SelectItem>
                      <SelectItem value="Failed">Failed</SelectItem>
                    </SelectContent>
                  </Select>
                }
              >
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Delivery</TableHead>
                        <TableHead>Webhook</TableHead>
                        <TableHead>Event</TableHead>
                        <TableHead>Timestamp</TableHead>
                        <TableHead>HTTP</TableHead>
                        <TableHead>Latency</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead className="text-right">Action</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {visibleWhLogs.map(l => (
                        <TableRow key={l.id} className="cursor-pointer hover:bg-muted/40" onClick={() => setSelectedWhLog(l)}>
                          <TableCell className="font-mono text-[11px]">{l.id}</TableCell>
                          <TableCell className="font-mono text-[11px]">{l.webhookId}</TableCell>
                          <TableCell className="font-mono text-[11px]">{l.event}</TableCell>
                          <TableCell className="text-xs tabular-nums">{l.sentAt}</TableCell>
                          <TableCell className="font-mono text-xs">{l.code}</TableCell>
                          <TableCell className="text-xs tabular-nums">{l.latencyMs}ms</TableCell>
                          <TableCell><StatusPill status={l.status} /></TableCell>
                          <TableCell className="text-right">
                            {l.status === 'Failed' && (
                              <Button size="xs" variant="outline" onClick={e => { e.stopPropagation(); handleRetryWh(l.id); }}>Retry</Button>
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

          {tab === 'integrations' && (
            <div className="space-y-5">
              <PanelCard icon={Plug} title="Integration Catalogue & Configuration" description="Connected third-party systems with live health verification">
                <div className="grid gap-3 md:grid-cols-2">
                  {integrations.map(int => (
                    <Card key={int.id} className="glass-card flex flex-col gap-3 rounded-2xl border border-border/70 p-4 text-xs">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="font-semibold">{int.name}</p>
                          <p className="text-[11px] text-muted-foreground">{int.category} · Last sync: {int.lastSync}</p>
                        </div>
                        <StatusPill status={int.status} tone={int.status === 'Connected' ? 'success' : 'warning'} />
                      </div>
                      <Button size="xs" variant="outline" className="w-fit gap-1" onClick={() => { setIntegrations(prev => prev.map(i => (i.id === int.id ? { ...i, status: 'Connected', lastSync: 'Just now' } : i))); flash(`Connection test succeeded for ${int.name}.`); }}>
                        <RefreshCw className="size-3" /> Test Connection
                      </Button>
                    </Card>
                  ))}
                </div>
              </PanelCard>

              <PanelCard icon={Activity} title="Sync Monitoring Log" description="Recent connector synchronisation runs and retry controls">
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Job</TableHead>
                        <TableHead>Connector</TableHead>
                        <TableHead>Records</TableHead>
                        <TableHead>Duration</TableHead>
                        <TableHead>Timestamp</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead className="text-right">Action</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {syncJobs.map(j => (
                        <TableRow key={j.id}>
                          <TableCell className="font-mono text-[11px]">{j.id}</TableCell>
                          <TableCell className="text-xs font-medium">{j.connector}</TableCell>
                          <TableCell className="text-xs tabular-nums">{j.records}</TableCell>
                          <TableCell className="text-xs tabular-nums">{j.duration}</TableCell>
                          <TableCell className="text-xs tabular-nums">{j.at}</TableCell>
                          <TableCell><StatusPill status={j.status} tone={j.status === 'Succeeded' ? 'success' : 'danger'} /></TableCell>
                          <TableCell className="text-right">
                            {j.status === 'Failed' && (
                              <Button
                                size="xs"
                                variant="outline"
                                onClick={() => {
                                  setSyncJobs(prev => prev.map(x => (x.id === j.id ? { ...x, status: 'Succeeded', records: 24, duration: '1.9s', at: 'Just now' } : x)));
                                  flash(`Sync job ${j.id} re-run completed successfully.`);
                                }}
                              >
                                Retry Sync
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

          {tab === 'support' && (
            <div className="space-y-5">
              <PanelCard
                icon={LifeBuoy}
                title="Partner Support Centre"
                description="Track open technical and operational requests with BoldFi support SLAs"
                action={
                  <div className="flex flex-wrap items-center gap-2">
                    <Select value={tktFilter} onValueChange={setTktFilter}>
                      <SelectTrigger className="h-8 w-36 text-xs"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="All">All Status</SelectItem>
                        <SelectItem value="Open">Open</SelectItem>
                        <SelectItem value="Awaiting BoldFi">Awaiting BoldFi</SelectItem>
                        <SelectItem value="Resolved">Resolved</SelectItem>
                      </SelectContent>
                    </Select>
                    <Button size="sm" className="h-8 gap-1.5 text-xs" onClick={() => setTktOpen(true)}>
                      <Plus className="size-3.5" /> Open Ticket
                    </Button>
                  </div>
                }
              >
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Ticket</TableHead>
                        <TableHead>Subject</TableHead>
                        <TableHead>Category</TableHead>
                        <TableHead>Priority</TableHead>
                        <TableHead>SLA Due</TableHead>
                        <TableHead>Status</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {visibleTickets.map(t => (
                        <TableRow key={t.id} className="cursor-pointer hover:bg-muted/40" onClick={() => setSelectedTicket(t)}>
                          <TableCell className="font-mono text-[11px] font-medium">{t.id}</TableCell>
                          <TableCell className="text-xs font-semibold">{t.subject}</TableCell>
                          <TableCell className="text-xs">{t.category}</TableCell>
                          <TableCell><StatusPill status={t.priority} tone={t.priority === 'High' ? 'warning' : 'neutral'} /></TableCell>
                          <TableCell className="text-xs tabular-nums">{t.slaDue}</TableCell>
                          <TableCell><StatusPill status={t.status} /></TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </PanelCard>

              <div className="grid gap-5 xl:grid-cols-2">
                <PanelCard
                  icon={BookOpen}
                  title="Knowledge Base"
                  description="Click any guide to read full implementation instructions"
                  action={
                    <div className="relative">
                      <Search className="pointer-events-none absolute top-2 left-2.5 size-3.5 text-muted-foreground" />
                      <Input className="h-8 w-44 pl-8 text-xs" placeholder="Search guides..." value={kbQuery} onChange={e => setKbQuery(e.target.value)} />
                    </div>
                  }
                >
                  <div className="space-y-2">
                    {filteredKb.map(a => (
                      <button
                        key={a.id}
                        type="button"
                        onClick={() => setSelectedKb(a)}
                        className="flex w-full items-center justify-between gap-2 rounded-xl border border-border/60 bg-background/60 px-3.5 py-2.5 text-left text-xs transition-colors hover:border-primary/40"
                      >
                        <div>
                          <p className="font-medium">{a.title}</p>
                          <p className="text-[10.5px] text-muted-foreground">{a.tag} · {a.readTime} read</p>
                        </div>
                        <StatusPill status="Read" tone="info" />
                      </button>
                    ))}
                  </div>
                </PanelCard>

                <PanelCard icon={Activity} title="Release Notes & Maintenance" description="Upcoming platform windows and API announcements">
                  <div className="space-y-2.5 text-xs">
                    <div className="rounded-xl border border-border/60 bg-background/60 p-3.5">
                      <div className="flex items-center justify-between">
                        <p className="font-semibold">Scheduled API Gateway Maintenance</p>
                        <StatusPill status="04 Jan 2027" tone="warning" />
                      </div>
                      <p className="mt-1 text-[11px] text-muted-foreground">01:00–02:00 UTC maintenance window. Webhooks buffer automatically with zero event loss.</p>
                    </div>
                    <div className="rounded-xl border border-border/60 bg-background/60 p-3.5">
                      <div className="flex items-center justify-between">
                        <p className="font-semibold">API v2.4 — Export Polling & Scope Granularity</p>
                        <StatusPill status="Released" tone="success" />
                      </div>
                      <p className="mt-1 text-[11px] text-muted-foreground">Added finer scopes for reports:read and signed CSV downloads.</p>
                    </div>
                  </div>
                </PanelCard>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* API Endpoint Inspector Sheet */}
      <Sheet open={!!selectedEndpoint} onOpenChange={open => !open && setSelectedEndpoint(null)}>
        <SheetContent className="w-full sm:max-w-lg">
          {selectedEndpoint && (
            <>
              <SheetHeader>
                <SheetTitle className="font-mono text-sm">{selectedEndpoint.method} {selectedEndpoint.path}</SheetTitle>
                <SheetDescription>{selectedEndpoint.desc}</SheetDescription>
              </SheetHeader>
              <div className="mt-5 space-y-4 text-xs">
                <div className="flex flex-wrap gap-2">
                  <StatusPill status={`Scope: ${selectedEndpoint.scope}`} tone="info" />
                  <StatusPill status={`Rate limit: ${selectedEndpoint.rateLimit}`} tone="neutral" />
                </div>
                <div>
                  <p className="mb-1 font-semibold">cURL Example</p>
                  <pre className="overflow-x-auto rounded-xl border border-border/60 bg-muted/40 p-3 font-mono text-[11px]">{selectedEndpoint.curl}</pre>
                </div>
                <div>
                  <p className="mb-1 font-semibold">Sample Response</p>
                  <pre className="overflow-x-auto rounded-xl border border-border/60 bg-muted/40 p-3 font-mono text-[11px]">{selectedEndpoint.sampleResponse}</pre>
                </div>
                <Button size="sm" variant="outline" className="gap-1.5" onClick={() => { navigator.clipboard?.writeText(selectedEndpoint.curl); flash('cURL snippet copied.'); }}>
                  <Copy className="size-3.5" /> Copy cURL
                </Button>
              </div>
            </>
          )}
        </SheetContent>
      </Sheet>

      {/* Webhook Payload Inspector Sheet */}
      <Sheet open={!!selectedWhLog} onOpenChange={open => !open && setSelectedWhLog(null)}>
        <SheetContent className="w-full sm:max-w-md">
          {selectedWhLog && (
            <>
              <SheetHeader>
                <SheetTitle className="text-base">{selectedWhLog.id} — {selectedWhLog.event}</SheetTitle>
                <SheetDescription>{selectedWhLog.webhookId} · HTTP {selectedWhLog.code} · {selectedWhLog.latencyMs}ms</SheetDescription>
              </SheetHeader>
              <div className="mt-5 space-y-3 text-xs">
                <StatusPill status={selectedWhLog.status} />
                <pre className="overflow-x-auto rounded-xl border border-border/60 bg-muted/40 p-3 font-mono text-[11px]">{selectedWhLog.payload}</pre>
                {selectedWhLog.status === 'Failed' && (
                  <Button size="sm" onClick={() => { handleRetryWh(selectedWhLog.id); setSelectedWhLog({ ...selectedWhLog, code: 200, status: 'Delivered' }); }}>
                    Retry Delivery
                  </Button>
                )}
              </div>
            </>
          )}
        </SheetContent>
      </Sheet>

      {/* KB Article Reader Sheet */}
      <Sheet open={!!selectedKb} onOpenChange={open => !open && setSelectedKb(null)}>
        <SheetContent className="w-full sm:max-w-md">
          {selectedKb && (
            <>
              <SheetHeader>
                <SheetTitle className="text-base">{selectedKb.title}</SheetTitle>
                <SheetDescription>{selectedKb.tag} · {selectedKb.readTime} read</SheetDescription>
              </SheetHeader>
              <p className="mt-5 rounded-xl border border-border/60 bg-background/60 p-4 text-xs leading-relaxed">
                {selectedKb.body}
              </p>
            </>
          )}
        </SheetContent>
      </Sheet>

      {/* Create API Key Dialog */}
      <Dialog open={keyOpen} onOpenChange={setKeyOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-base">Provision API Credential</DialogTitle>
            <DialogDescription className="text-xs">The generated secret key will be displayed only once.</DialogDescription>
          </DialogHeader>
          <div className="space-y-3 py-1">
            <div className="space-y-1.5"><Label className="text-xs">Application Name</Label><Input className="h-9 text-xs" value={newKeyApp} onChange={e => setNewKeyApp(e.target.value)} placeholder="e.g. Regional BI Sync" /></div>
            <div className="space-y-1.5">
              <Label className="text-xs">Environment</Label>
              <Select value={newKeyEnv} onValueChange={v => setNewKeyEnv(v as 'Production' | 'Sandbox')}>
                <SelectTrigger className="h-9 text-xs"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="Sandbox">Sandbox</SelectItem>
                  <SelectItem value="Production">Production</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5"><Label className="text-xs">Scopes</Label><Input className="h-9 text-xs" value={newKeyScope} onChange={e => setNewKeyScope(e.target.value)} /></div>
          </div>
          <DialogFooter>
            <Button size="sm" variant="outline" onClick={() => setKeyOpen(false)}>Cancel</Button>
            <Button size="sm" onClick={handleCreateKey}>Generate Key</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Request Scope Dialog */}
      <Dialog open={scopeOpen} onOpenChange={setScopeOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-base">Request API Scope Elevation</DialogTitle>
            <DialogDescription className="text-xs">Production scope requests are reviewed by BoldFi security.</DialogDescription>
          </DialogHeader>
          <div className="space-y-3 py-1">
            <div className="space-y-1.5"><Label className="text-xs">Application</Label><Input className="h-9 text-xs" value={scopeApp} onChange={e => setScopeApp(e.target.value)} /></div>
            <div className="space-y-1.5"><Label className="text-xs">Scope</Label><Input className="h-9 text-xs" value={scopeName} onChange={e => setScopeName(e.target.value)} placeholder="e.g. liquidation:read" /></div>
          </div>
          <DialogFooter>
            <Button size="sm" variant="outline" onClick={() => setScopeOpen(false)}>Cancel</Button>
            <Button
              size="sm"
              onClick={() => {
                if (!scopeName.trim()) return;
                setScopeRequests(prev => [{ id: `SCP-0${prev.length + 1}`, app: scopeApp, scope: scopeName.trim(), status: 'Pending Approval', at: '26 Dec 2026' }, ...prev]);
                setScopeOpen(false);
                flash(`Scope request for ${scopeName.trim()} submitted.`);
              }}
            >
              Submit Request
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* One-time Secret Reveal Dialog */}
      <Dialog open={!!revealedSecret} onOpenChange={open => !open && setRevealedSecret(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-base">Save Your API Secret Now</DialogTitle>
            <DialogDescription className="text-xs">This secret is shown <strong>strictly once</strong>. Closing this dialog permanently hides it.</DialogDescription>
          </DialogHeader>
          <div className="flex items-center gap-2 rounded-xl border border-warning/30 bg-warning/[0.06] p-3">
            <code className="flex-1 break-all font-mono text-xs">{revealedSecret}</code>
            <Button size="xs" variant="outline" onClick={() => { if (revealedSecret) navigator.clipboard?.writeText(revealedSecret); flash('Secret copied to clipboard.'); }}>
              <Copy className="size-3.5" />
            </Button>
          </div>
          <DialogFooter>
            <Button size="sm" onClick={() => setRevealedSecret(null)}>I have saved this secret</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Add Webhook Dialog */}
      <Dialog open={whOpen} onOpenChange={setWhOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-base">Register Webhook Endpoint</DialogTitle>
            <DialogDescription className="text-xs">Endpoint must accept HTTPS POST requests and verify HMAC signatures.</DialogDescription>
          </DialogHeader>
          <div className="space-y-3 py-1">
            <div className="space-y-1.5"><Label className="text-xs">HTTPS Endpoint URL</Label><Input className="h-9 text-xs" value={newWhUrl} onChange={e => setNewWhUrl(e.target.value)} placeholder="https://example.com/webhooks/boldfi" /></div>
            <div className="space-y-1.5"><Label className="text-xs">Subscribed Events</Label><Input className="h-9 text-xs" value={newWhEvents} onChange={e => setNewWhEvents(e.target.value)} /></div>
          </div>
          <DialogFooter>
            <Button size="sm" variant="outline" onClick={() => setWhOpen(false)}>Cancel</Button>
            <Button
              size="sm"
              onClick={() => {
                if (!newWhUrl.startsWith('https://')) return;
                setWebhooks(prev => [...prev, { id: `WH-0${prev.length + 1}`, url: newWhUrl.trim(), events: newWhEvents, secretMasked: 'whsec_••••new1', status: 'Active' }]);
                setWhOpen(false);
                setNewWhUrl('');
                flash('Webhook endpoint registered.');
              }}
            >
              Register Webhook
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Open Support Ticket Dialog */}
      <Dialog open={tktOpen} onOpenChange={setTktOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-base">Open Support Ticket</DialogTitle>
            <DialogDescription className="text-xs">Connect directly with BoldFi technical or operations support.</DialogDescription>
          </DialogHeader>
          <div className="space-y-3 py-1">
            <div className="space-y-1.5"><Label className="text-xs">Subject</Label><Input className="h-9 text-xs" value={tktSubject} onChange={e => setTktSubject(e.target.value)} /></div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label className="text-xs">Category</Label>
                <Select value={tktCat} onValueChange={setTktCat}>
                  <SelectTrigger className="h-9 text-xs"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="API & Webhooks">API & Webhooks</SelectItem>
                    <SelectItem value="Billing & Subscription">Billing & Subscription</SelectItem>
                    <SelectItem value="Sandbox">Sandbox</SelectItem>
                    <SelectItem value="Access & SSO">Access & SSO</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5"><Label className="text-xs">Attachment Ref</Label><Input className="h-9 text-xs" value={tktAttachment} onChange={e => setTktAttachment(e.target.value)} placeholder="optional.log" /></div>
            </div>
            <div className="space-y-1.5"><Label className="text-xs">Message</Label><Textarea rows={3} className="text-xs" value={tktMsg} onChange={e => setTktMsg(e.target.value)} /></div>
          </div>
          <DialogFooter>
            <Button size="sm" variant="outline" onClick={() => setTktOpen(false)}>Cancel</Button>
            <Button size="sm" onClick={handleCreateTicket}>Submit Ticket</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Ticket Detail Sheet */}
      <Sheet open={!!selectedTicket} onOpenChange={open => !open && setSelectedTicket(null)}>
        <SheetContent className="w-full sm:max-w-lg">
          {selectedTicket && (
            <>
              <SheetHeader>
                <SheetTitle className="text-base">{selectedTicket.id} — {selectedTicket.subject}</SheetTitle>
                <SheetDescription>{selectedTicket.category} · SLA due {selectedTicket.slaDue}</SheetDescription>
              </SheetHeader>
              <div className="mt-5 flex flex-col gap-4 text-xs">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <StatusPill status={selectedTicket.status} />
                  {selectedTicket.status !== 'Resolved' && (
                    <Button
                      size="xs"
                      variant="outline"
                      onClick={() => {
                        setTickets(prev => prev.map(t => (t.id === selectedTicket.id ? { ...t, status: 'Resolved' } : t)));
                        setSelectedTicket({ ...selectedTicket, status: 'Resolved' });
                        flash(`Ticket ${selectedTicket.id} marked resolved.`);
                      }}
                    >
                      Mark Resolved
                    </Button>
                  )}
                </div>
                {selectedTicket.attachment && (
                  <p className="rounded-lg border border-border/60 bg-muted/40 px-3 py-1.5 font-mono text-[11px] text-primary">
                    Attachment: {selectedTicket.attachment}
                  </p>
                )}
                <div className="space-y-2.5">
                  {selectedTicket.thread.map((m, i) => (
                    <div key={i} className="rounded-xl border border-border/60 bg-background/60 p-3">
                      <div className="flex justify-between text-[10.5px] text-muted-foreground">
                        <span className="font-semibold text-foreground">{m.sender}</span>
                        <span>{m.at}</span>
                      </div>
                      <p className="mt-1 leading-relaxed">{m.message}</p>
                    </div>
                  ))}
                </div>
                {selectedTicket.status !== 'Resolved' && (
                  <div className="space-y-2 pt-2">
                    <Textarea rows={3} className="text-xs" placeholder="Write a reply..." value={replyText} onChange={e => setReplyText(e.target.value)} />
                    <Button size="sm" className="gap-1.5" onClick={handleReplyTicket}>
                      <Send className="size-3.5" /> Send Reply
                    </Button>
                  </div>
                )}
              </div>
            </>
          )}
        </SheetContent>
      </Sheet>
    </div>
  );
}
