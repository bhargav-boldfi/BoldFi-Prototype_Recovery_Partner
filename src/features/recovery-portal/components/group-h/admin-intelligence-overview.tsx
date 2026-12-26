import {
  Activity,
  AlertTriangle,
  ArrowRight,
  ArrowUpRight,
  Bell,
  Building2,
  ChartNoAxesCombined,
  CreditCard,
  Download,
  Plug,
  ShieldCheck,
  Users,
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
import { cn } from '@/lib/utils';
import {
  KpiTile,
  ModuleHero,
  ModuleScopeStrip,
  OVERVIEW_UI,
  PanelCard,
  StatusPill,
} from '../kit';
import { downloadCsv, PARTNER_ORG, PLATFORM_ACTIVITY_TREND } from './group-h-data';

const PILLARS = [
  {
    step: 'Entity & Settings',
    title: 'Organisation Profile & Settings',
    path: '/organisation-settings',
    icon: Building2,
    metrics: [
      { label: 'Licences', value: '5 tracked' },
      { label: 'Branches', value: '4 offices' },
      { label: 'Pending', value: '2 changes' },
    ],
    summary:
      'Maintain legal entity details, ownership & UBOs, branches, contacts, licences, verified payout bank accounts, jurisdictions, workspace preferences, and change requests.',
  },
  {
    step: 'Identity & Access',
    title: 'User, Roles & Access Management',
    path: '/user-access-management',
    icon: Users,
    metrics: [
      { label: 'Active users', value: '64' },
      { label: 'MFA enforced', value: '98.4%' },
      { label: 'Reviews due', value: '3' },
    ],
    summary:
      'Manage partner workforce directory, invitations, 12 standard roles, team scopes, jurisdiction/case access matrix, active sessions, quarterly access reviews, and privileged requests.',
  },
  {
    step: 'Platform Billing',
    title: 'Billing, Subscription & Invoicing',
    path: '/billing-subscriptions',
    icon: CreditCard,
    metrics: [
      { label: 'Plan', value: 'Enterprise' },
      { label: 'Next invoice', value: '$4,200' },
      { label: 'Status', value: 'Current' },
    ],
    summary:
      'Subscription plans, seat and API usage quotas, platform fee charges, immutable issued invoices, payment methods, tax profile, credit notes, and billing disputes.',
  },
  {
    step: 'Alerts & Inbox',
    title: 'Notifications & Communication Centre',
    path: '/notifications-centre',
    icon: Bell,
    metrics: [
      { label: 'Unread', value: '12' },
      { label: 'Critical', value: '3' },
      { label: 'Delivery', value: '99.9%' },
    ],
    summary:
      'Unified inbox across mandates, cases, SLAs, financial events, compliance, and system notices with channel preferences, quiet hours, privacy-safe templates, and delivery logs.',
  },
  {
    step: 'BI & Exports',
    title: 'Reports, Analytics & Intelligence',
    path: '/reports-analytics',
    icon: ChartNoAxesCombined,
    metrics: [
      { label: 'Reports', value: '18 saved' },
      { label: 'Scheduled', value: '3 active' },
      { label: 'Exports 30d', value: '47' },
    ],
    summary:
      'Portfolio, recovery, collection, geographic, workforce, liquidation, financial, SLA, and compliance analytics backed by centrally governed KPI definitions and export centre.',
  },
  {
    step: 'APIs & Support',
    title: 'API, Integrations & Support',
    path: '/api-configuration-support',
    icon: Plug,
    metrics: [
      { label: 'Uptime', value: '99.98%' },
      { label: 'Webhooks', value: '3 live' },
      { label: 'Tickets', value: '2 open' },
    ],
    summary:
      'Developer hub, endpoint reference, sandbox & production apps, one-time-secret credentials, webhook retries, ERP/CRM integrations, sync health, support tickets, and knowledge base.',
  },
];

const BOUNDARIES = [
  {
    title: 'Tenant Isolation & Central Policy Control',
    description:
      'Apex Recovery Partners administers its own organisation, staff, and integrations. Platform-wide rules, authoritative DRR records, legal rights, and ledger administration stay strictly with BoldFi.',
    owner: 'BoldFi Platform Governance',
  },
  {
    title: 'Maker-Checker & Material Change Verification',
    description:
      'Edits to legal name, ownership, payout bank accounts, and privileged role assignments require review — retaining verified values until approved and blocking self-approval.',
    owner: 'Verification & Access Control',
  },
  {
    title: 'Platform Billing Separated from Recovery Funds',
    description:
      'Subscription fees and SaaS invoices are strictly segregated from recovery proceeds, partner commissions, recoverable expenses, and payout settlements in Financial Operations.',
    owner: 'Financial Segregation',
  },
  {
    title: 'Official KPI Definitions & Privacy-Safe Alerts',
    description:
      'Analytics use centrally governed KPI formulas that cannot be altered by partners. External email/SMS alert previews omit sensitive debtor, legal, and banking data.',
    owner: 'Data & Privacy Controls',
  },
];

const ADMIN_ALERTS = [
  {
    title: 'Bank account change CHG-104 awaiting BoldFi verification',
    detail: 'Stanbic USD Operations account (•••• 4490) remains inactive for payouts until verified.',
    path: '/organisation-settings',
    status: 'Pending Review',
  },
  {
    title: 'Privileged access request PRV-209 requires second approver',
    detail: 'Requested Billing Admin + API Key Manager scope for R. Adebayo — creator cannot self-approve.',
    path: '/user-access-management',
    status: 'Awaiting Approval',
  },
  {
    title: 'Platform invoice INV-2026-11 payment retry scheduled',
    detail: 'Card ending 4242 declined due to issuer limit — backup ACH mandate available.',
    path: '/billing-subscriptions',
    status: 'Action Required',
  },
  {
    title: 'Webhook WH-03 experienced 2 delayed deliveries (Lagos ERP sync)',
    detail: 'Automatic exponential backoff active; review payload signature and endpoint latency.',
    path: '/api-configuration-support',
    status: 'Monitoring',
  },
];

export function AdminIntelligenceOverview({
  navigate,
}: {
  navigate: (path: string) => void;
}) {
  return (
    <div className={OVERVIEW_UI.shell}>
      <ModuleHero
        title="Administration & Intelligence — Overview"
        description={`Central administrative control plane for ${PARTNER_ORG.legalName} (${PARTNER_ORG.partnerId}). Manage entity settings, workforce access, platform billing, alerts, analytics, API integrations, and partner support.`}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Button
              size="sm"
              variant="outline"
              className="h-8 gap-1.5 bg-background/70 text-xs"
              onClick={() =>
                downloadCsv(
                  'admin-platform-activity.csv',
                  ['Month', 'API Requests (K)', 'Notifications', 'Exports'],
                  PLATFORM_ACTIVITY_TREND.map(p => [p.month, p.apiCallsK, p.notifications, p.exports]),
                )
              }
            >
              <Download className="size-3.5" /> Export Activity
            </Button>
            <Button
              size="sm"
              variant="outline"
              className="h-8 gap-1.5 bg-background/70 text-xs"
              onClick={() => navigate('/reports-analytics')}
            >
              Open Analytics <ChartNoAxesCombined className="size-3.5" />
            </Button>
            <Button
              size="sm"
              className="h-8 gap-1.5 text-xs shadow-sm"
              onClick={() => navigate('/user-access-management')}
            >
              Manage Access <ArrowUpRight className="size-3.5" />
            </Button>
          </div>
        }
      />

      <ModuleScopeStrip>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <KpiTile
            icon={Building2}
            label="Organisation Status"
            value="Verified"
            note="2 profile updates in review"
            tone="success"
            onClick={() => navigate('/organisation-settings')}
          />
          <KpiTile
            icon={Users}
            label="Active Users & MFA"
            value="64 · 98%"
            note="1 user pending MFA enrol"
            tone="info"
            onClick={() => navigate('/user-access-management')}
          />
          <KpiTile
            icon={CreditCard}
            label="Platform Subscription"
            value="Enterprise"
            note="Next renewal 01 Jan 2027"
            tone="success"
            onClick={() => navigate('/billing-subscriptions')}
          />
          <KpiTile
            icon={Activity}
            label="API & Alert Health"
            value="99.98%"
            note="12 unread · 2 open tickets"
            tone="warning"
            onClick={() => navigate('/api-configuration-support')}
          />
        </div>
      </ModuleScopeStrip>

      <div className={cn(OVERVIEW_UI.tabsShell, 'p-4 sm:p-5')}>
        <div className="flex flex-col gap-5">
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-border/60 bg-background/55 px-4 py-3 text-xs">
            {[
              { label: '1. Organisation', path: '/organisation-settings' },
              { label: '2. Users & Roles', path: '/user-access-management' },
              { label: '3. Billing', path: '/billing-subscriptions' },
              { label: '4. Notifications', path: '/notifications-centre' },
              { label: '5. Analytics', path: '/reports-analytics' },
              { label: '6. API & Support', path: '/api-configuration-support' },
            ].map((step, i, arr) => (
              <div key={step.path} className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => navigate(step.path)}
                  className="rounded-lg border border-border/70 bg-background/80 px-2.5 py-1 font-medium text-foreground transition-colors hover:border-primary/40 hover:text-primary"
                >
                  {step.label}
                </button>
                {i < arr.length - 1 && <ArrowRight className="size-3 text-muted-foreground" />}
              </div>
            ))}
          </div>

          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {PILLARS.map(pillar => {
              const Icon = pillar.icon;
              return (
                <Card
                  key={pillar.path}
                  className="glass-card flex flex-col gap-4 rounded-2xl border border-border/70 p-5"
                >
                  <div className="flex items-start justify-between gap-3">
                    <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary ring-1 ring-inset ring-primary/15">
                      <Icon className="size-5" strokeWidth={1.85} />
                    </span>
                    <span className="rounded-full bg-muted px-2.5 py-0.5 text-[10.5px] font-medium text-muted-foreground">
                      {pillar.step}
                    </span>
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold tracking-tight">{pillar.title}</h3>
                    <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{pillar.summary}</p>
                  </div>
                  <div className="grid grid-cols-3 gap-2 rounded-xl border border-border/60 bg-background/60 p-3">
                    {pillar.metrics.map(m => (
                      <div key={m.label}>
                        <p className="truncate text-xs font-semibold tabular-nums">{m.value}</p>
                        <p className="truncate text-[10px] leading-tight text-muted-foreground">{m.label}</p>
                      </div>
                    ))}
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => navigate(pillar.path)}
                    className="mt-auto justify-between rounded-xl text-xs font-medium"
                  >
                    Open workspace <ArrowUpRight className="size-3.5 text-primary" />
                  </Button>
                </Card>
              );
            })}
          </div>

          <PanelCard
            icon={Activity}
            title="Platform Usage & Operational Activity"
            description="Monthly API volume (thousands), alerts delivered, and analytics exports across tenant workspaces"
          >
            <div className="h-56">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={PLATFORM_ACTIVITY_TREND} margin={{ top: 8, right: 12, left: -12, bottom: 4 }}>
                  <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.25} />
                  <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                  <YAxis yAxisId="left" tick={{ fontSize: 11 }} />
                  <YAxis yAxisId="right" orientation="right" tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Legend wrapperStyle={{ fontSize: 11 }} />
                  <Area
                    yAxisId="left"
                    type="monotone"
                    dataKey="apiCallsK"
                    name="API Requests (K)"
                    stroke="#0052ff"
                    fill="#0052ff"
                    fillOpacity={0.14}
                    strokeWidth={2.2}
                  />
                  <Area
                    yAxisId="right"
                    type="monotone"
                    dataKey="notifications"
                    name="Notifications Delivered"
                    stroke="#10b981"
                    fill="#10b981"
                    fillOpacity={0.14}
                    strokeWidth={2}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </PanelCard>

          <div className="grid gap-5 xl:grid-cols-2">
            <PanelCard
              icon={ShieldCheck}
              title="Tenant & Authority Boundaries"
              description="Enforced controls separating partner self-service from central BoldFi operations"
            >
              <div className="space-y-2.5">
                {BOUNDARIES.map(b => (
                  <div
                    key={b.title}
                    className="flex flex-wrap items-start justify-between gap-2 rounded-xl border border-border/60 bg-background/60 p-3.5 text-xs"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="font-semibold text-foreground">{b.title}</p>
                      <p className="mt-0.5 text-[11px] text-muted-foreground">{b.description}</p>
                      <p className="mt-1 text-[10px] font-medium text-primary">{b.owner}</p>
                    </div>
                    <StatusPill status="Enforced" tone="success" />
                  </div>
                ))}
              </div>
            </PanelCard>

            <PanelCard
              icon={AlertTriangle}
              title="Administrative Action Queue"
              description="Pending verifications, privileged approvals, billing alerts, and integration checks"
            >
              <ul className="space-y-2.5">
                {ADMIN_ALERTS.map(a => (
                  <li
                    key={a.title}
                    className="flex items-start justify-between gap-3 rounded-xl border border-border/60 bg-background/60 p-3.5"
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="text-xs font-semibold text-foreground">{a.title}</p>
                        <StatusPill status={a.status} />
                      </div>
                      <p className="mt-1 text-[11px] text-muted-foreground">{a.detail}</p>
                    </div>
                    <Button
                      variant="ghost"
                      size="xs"
                      onClick={() => navigate(a.path)}
                      className="shrink-0 text-primary"
                    >
                      Review
                    </Button>
                  </li>
                ))}
              </ul>
            </PanelCard>
          </div>
        </div>
      </div>
    </div>
  );
}
