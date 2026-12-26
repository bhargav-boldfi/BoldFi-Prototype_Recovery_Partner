import {
  AlertTriangle,
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  ClipboardCheck,
  Compass,
  Globe2,
  ShieldCheck,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { cn } from '@/lib/utils';
import { KpiTile, ModuleHero, ModuleScopeStrip, OVERVIEW_UI } from '../kit';

const PILLARS = [
  {
    step: 'What we offer',
    title: 'Recovery Capabilities & Service Catalogue',
    path: '/recovery-capabilities',
    icon: Compass,
    metrics: [
      { label: 'Approved services', value: '14' },
      { label: 'Pending review', value: '2' },
      { label: 'Open capacity', value: '102 cases' },
    ],
    summary:
      'Declared recovery services, delivery methodologies, pricing proposals, SLA commitments, and workforce capacity.',
  },
  {
    step: 'Where we operate',
    title: 'Geographic Coverage & Jurisdiction',
    path: '/geographic-coverage',
    icon: Globe2,
    metrics: [
      { label: 'Active countries', value: '4' },
      { label: 'Operating regions', value: '18' },
      { label: 'Cross-border corridors', value: '3' },
    ],
    summary:
      'Licensed territories, regional offices, legal jurisdictions, local partner networks, languages, and operating restrictions.',
  },
  {
    step: 'What we are authorised to do',
    title: 'Recovery Mandates & Agreements',
    path: '/recovery-mandates',
    icon: ClipboardCheck,
    metrics: [
      { label: 'Active mandates', value: '14' },
      { label: 'New invitations', value: '2' },
      { label: 'Under recovery', value: '$4.82M' },
    ],
    summary:
      'Formal mandate invitations, eligibility checks, accepted engagement agreements, authority limits, renewals, and closure.',
  },
];

const AUTHORITY_LAYERS = [
  {
    layer: 'Partner-Declared Capability',
    owner: 'Recovery Partner',
    description: 'Services, resources, pricing proposals, and capacity declared by your organisation.',
    status: '16 services declared',
    tone: 'neutral' as const,
  },
  {
    layer: 'BoldFi-Approved Eligibility',
    owner: 'BoldFi Compliance & Operations',
    description: 'Verified licences, approved territories, risk standing, and eligible matching status.',
    status: '14 services eligible',
    tone: 'positive' as const,
  },
  {
    layer: 'Granted Mandate Authority',
    owner: 'Issued & Accepted Mandate',
    description: 'Specific receivable scope, permitted actions, commission terms, and expiry window.',
    status: '14 active mandates',
    tone: 'primary' as const,
  },
];

const ALERTS = [
  {
    title: 'Accra debt collection permit expiring in 45 days',
    detail: 'Renewal affects Ghana legal recovery eligibility and one expiring mandate.',
    path: '/geographic-coverage',
    severity: 'warning' as const,
  },
  {
    title: '2 new recovery mandate invitations awaiting response',
    detail: 'Copperbelt Supply Chain ($640K) and Nairobi Cold-Chain Batch ($320K).',
    path: '/recovery-mandates',
    severity: 'primary' as const,
  },
  {
    title: '2 service pricing proposals pending BoldFi review',
    detail: 'Tiered cross-border collection and collateral inspection fee schedules.',
    path: '/recovery-capabilities',
    severity: 'warning' as const,
  },
];

export function CapabilitiesOverview({
  navigate,
}: {
  navigate: (path: string) => void;
}) {
  return (
    <div className={OVERVIEW_UI.shell}>
      <ModuleHero
        title="Partner Capabilities, Jurisdictions & Mandate Framework"
        description="A connected view of the services you declare, the territories where you are licensed to operate, and the specific recovery mandates BoldFi has authorised."
      />
      <ModuleScopeStrip>
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <KpiTile icon={Compass} label="Approved Services" value="14" note="2 pending approval" tone="info" onClick={() => navigate('/recovery-capabilities')} />
          <KpiTile icon={Globe2} label="Active Jurisdictions" value="4 Countries" note="18 regions · 3 corridors" tone="success" onClick={() => navigate('/geographic-coverage')} />
          <KpiTile icon={ClipboardCheck} label="Active Mandates" value="14" note="2 invitations awaiting review" tone="info" onClick={() => navigate('/recovery-mandates')} />
          <KpiTile icon={ShieldCheck} label="Capacity Utilisation" value="71%" note="248 of 350 slots assigned" tone="warning" onClick={() => navigate('/recovery-capabilities')} />
        </div>
      </ModuleScopeStrip>
      <div className={cn(OVERVIEW_UI.tabsShell, 'p-4 sm:p-5')}>
        <div className="flex flex-col gap-5">

      {/* Connected 3-pillar framework */}
      <div className="grid gap-4 lg:grid-cols-3">
        {PILLARS.map((pillar, idx) => {
          const Icon = pillar.icon;
          return (
            <Card key={pillar.path} className="flex flex-col gap-4 rounded-2xl border border-border/70 p-5">
              <div className="flex items-start justify-between gap-3">
                <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-primary/[0.09] text-primary ring-1 ring-primary/10">
                  <Icon className="size-5" strokeWidth={1.85} />
                </span>
                <span className="inline-flex items-center gap-1 rounded-full bg-muted px-2.5 py-0.5 text-[10.5px] font-medium text-muted-foreground">
                  {pillar.step}
                  {idx < 2 && <ArrowRight className="size-3" />}
                </span>
              </div>

              <div>
                <h3 className="text-sm font-semibold tracking-tight text-foreground">
                  {pillar.title}
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                  {pillar.summary}
                </p>
              </div>

              <div className="grid grid-cols-3 gap-2 rounded-xl border border-border/60 bg-background/60 p-3">
                {pillar.metrics.map(m => (
                  <div key={m.label}>
                    <p className="text-sm font-semibold text-foreground tabular-nums">{m.value}</p>
                    <p className="text-[10px] leading-tight text-muted-foreground">{m.label}</p>
                  </div>
                ))}
              </div>

              <Button
                variant="outline"
                size="sm"
                onClick={() => navigate(pillar.path)}
                className="mt-auto justify-between rounded-xl text-xs font-medium"
              >
                Open workspace
                <ArrowUpRight className="size-3.5 text-primary" />
              </Button>
            </Card>
          );
        })}
      </div>

      {/* Separation of Authority + Readiness */}
      <div className="grid gap-4 xl:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]">
        <Card className="gap-0 overflow-hidden rounded-2xl border border-border/70 py-0">
          <div className="flex items-center gap-2.5 border-b border-border/60 px-5 py-4">
            <ShieldCheck className="size-4 text-primary" />
            <div>
              <h3 className="text-sm font-semibold tracking-tight">
                Capability, Eligibility &amp; Authority Model
              </h3>
              <p className="text-xs text-muted-foreground">
                Declared capabilities never automatically grant eligibility or mandate authority.
              </p>
            </div>
          </div>
          <div className="flex flex-col gap-3 p-5">
            {AUTHORITY_LAYERS.map(item => (
              <div
                key={item.layer}
                className="flex flex-wrap items-start justify-between gap-3 rounded-xl border border-border/70 bg-background/60 p-3.5"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <CheckCircle2
                      className={cn(
                        'size-3.5 shrink-0',
                        item.tone === 'positive'
                          ? 'text-success'
                          : item.tone === 'primary'
                            ? 'text-primary'
                            : 'text-muted-foreground',
                      )}
                    />
                    <p className="text-xs font-semibold text-foreground">{item.layer}</p>
                  </div>
                  <p className="mt-1 text-[11.5px] leading-relaxed text-muted-foreground">
                    {item.description}
                  </p>
                </div>
                <div className="flex shrink-0 flex-col items-end gap-1">
                  <Badge variant="outline" className="text-[10px]">
                    {item.owner}
                  </Badge>
                  <span className="text-[11px] font-medium text-foreground tabular-nums">
                    {item.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </Card>

        <Card className="gap-0 overflow-hidden rounded-2xl border border-border/70 py-0">
          <div className="border-b border-border/60 px-5 py-4">
            <h3 className="text-sm font-semibold tracking-tight">
              Eligibility Readiness &amp; Alerts
            </h3>
            <p className="text-xs text-muted-foreground">
              Items requiring attention before upcoming allocations
            </p>
          </div>
          <div className="space-y-4 p-5">
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs">
                <span className="font-medium text-foreground">Allocation readiness</span>
                <span className="font-semibold text-success tabular-nums">92%</span>
              </div>
              <Progress value={92} className="h-2" />
            </div>

            <ul className="divide-y divide-border/50 rounded-xl border border-border/60 bg-background/50">
              {ALERTS.map(alert => (
                <li key={alert.title} className="flex items-start gap-2.5 p-3">
                  <AlertTriangle
                    className={cn(
                      'mt-0.5 size-3.5 shrink-0',
                      alert.severity === 'warning' ? 'text-warning' : 'text-primary',
                    )}
                  />
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-medium text-foreground">{alert.title}</p>
                    <p className="mt-0.5 text-[11px] text-muted-foreground">{alert.detail}</p>
                  </div>
                  <Button
                    variant="ghost"
                    size="xs"
                    onClick={() => navigate(alert.path)}
                    className="shrink-0 text-primary"
                  >
                    Review
                  </Button>
                </li>
              ))}
            </ul>
          </div>
        </Card>
      </div>
      </div>
      </div>
    </div>
  );
}
