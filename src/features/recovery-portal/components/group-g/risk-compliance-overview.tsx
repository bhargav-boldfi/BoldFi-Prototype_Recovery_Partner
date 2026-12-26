import {
  AlertTriangle,
  ArrowRight,
  ArrowUpRight,
  BarChart3,
  CheckCircle2,
  ClipboardCheck,
  Scale,
  ShieldAlert,
  ShieldCheck,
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
import { GROUP_G_TREND } from './group-g-data';

const PILLARS = [
  {
    step: 'Monitor & Score',
    title: 'Case Performance & SLA Management',
    path: '/case-performance',
    icon: ShieldCheck,
    metrics: [
      { label: 'SLA rate', value: '94.2%' },
      { label: 'Breaches', value: '4' },
      { label: 'Scorecard', value: '88.4' },
    ],
    summary:
      'Versioned recovery KPIs, contractual SLA timers and breaches, ageing backlog, strategy effectiveness, team/individual productivity, quality reviews, official scorecard, and PIPs.',
  },
  {
    step: 'Control & Audit',
    title: 'Compliance, Conduct & Audit',
    path: '/compliance-audit',
    icon: Scale,
    metrics: [
      { label: 'Standing', value: '97.4%' },
      { label: 'Findings', value: '2' },
      { label: 'Attested', value: '64/64' },
    ],
    summary:
      'Compliance obligations, jurisdictional licences, mandate authority checks, personnel verification, restricted AML/CFT escalations, conduct, COI, data protection, ABC, audits, and CAPA.',
  },
  {
    step: 'Investigate & Resolve',
    title: 'Disputes, Complaints & Exceptions',
    path: '/disputes-exceptions',
    icon: ShieldAlert,
    metrics: [
      { label: 'Open', value: '5' },
      { label: 'Escalated', value: '2' },
      { label: 'Avg close', value: '4.1d' },
    ],
    summary:
      'Unified intake for debtor, counterparty, recovery-action, payment, DRR discrepancy, and liquidation disputes, complaints with non-retaliation controls, operational exceptions, L1–L5 escalations, and appeals.',
  },
];

const GUARDRAILS = [
  {
    title: 'Official Scorecards & SLA Waivers Are BoldFi-Controlled',
    description:
      'Partners monitor operational metrics, submit breach remediation, and respond to PIPs — never self-waiving SLAs, editing KPI formulas, or closing their own PIPs.',
    owner: 'BoldFi Performance Governance',
  },
  {
    title: 'Mandate Authority & Conduct Controls Do Not Replace Law',
    description:
      'Restricted AML/CFT escalations protect sensitive intelligence on a need-to-know basis while partners remain accountable for statutory obligations.',
    owner: 'Compliance & Legal Control',
  },
  {
    title: 'Disputes Never Silently Alter Authoritative Records',
    description:
      'Debtor disputes, DRR discrepancies, payment disputes, and auction challenges never automatically rewrite receivables, reverse awards, or alter accounting ledgers.',
    owner: 'Authoritative Domain Services',
  },
];

const ALERTS = [
  { title: 'SLA breach SLA-402 on Rift Valley Agro (RC-2026-0124)', detail: 'Initial legal notice escalation overdue by 14 hours — remediation note required.', path: '/case-performance', status: 'Breached' },
  { title: 'Audit finding FND-19 awaiting CAPA evidence submission', detail: 'Sample call-recording retention proof due 05 Jan 2027.', path: '/compliance-audit', status: 'Remediation Underway' },
  { title: 'DRR discrepancy request DRR-REQ-08 on Copperbelt Processing', detail: 'Invoice amount variance ($42,000) under BoldFi authoritative data review.', path: '/disputes-exceptions', status: 'Awaiting BoldFi Decision' },
];

export function RiskComplianceOverview({
  navigate,
}: {
  navigate: (path: string) => void;
}) {
  return (
    <div className={OVERVIEW_UI.shell}>
      <ModuleHero
        title="Risk, Compliance & Performance — Overview"
        description="Unified governance command centre tracking contractual SLA performance, partner scorecards, regulatory obligations, ethical conduct, immutable audits, disputes, complaints, and operational exceptions."
        actions={
          <Button size="sm" className="h-8 gap-1.5 text-xs shadow-sm" onClick={() => navigate('/disputes-exceptions')}>
            Open Disputes & Exceptions <ArrowUpRight className="size-3.5" />
          </Button>
        }
      />

      <ModuleScopeStrip>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <KpiTile icon={ShieldCheck} label="SLA Compliance" value="94.2%" note="4 breaches in review" tone="success" onClick={() => navigate('/case-performance')} />
          <KpiTile icon={CheckCircle2} label="Compliance Standing" value="97.4%" note="Green band · 64/64 attested" tone="success" onClick={() => navigate('/compliance-audit')} />
          <KpiTile icon={ClipboardCheck} label="Open CAPA Findings" value="2" note="1 medium · 1 low" tone="warning" onClick={() => navigate('/compliance-audit')} />
          <KpiTile icon={ShieldAlert} label="Open Disputes / Exc." value="5" note="2 escalated (L3–L4)" tone="warning" onClick={() => navigate('/disputes-exceptions')} />
        </div>
      </ModuleScopeStrip>

      <div className={cn(OVERVIEW_UI.tabsShell, 'p-4 sm:p-5')}>
        <div className="flex flex-col gap-5">
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-border/60 bg-background/55 px-4 py-3 text-xs">
            {[
              { label: '1. Measure SLAs & Quality', path: '/case-performance' },
              { label: '2. Verify Obligations & Conduct', path: '/compliance-audit' },
              { label: '3. Resolve Disputes & Exceptions', path: '/disputes-exceptions' },
            ].map((step, i, arr) => (
              <div key={step.path} className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => navigate(step.path)}
                  className="rounded-lg border border-border/70 bg-background/80 px-2.5 py-1 font-medium text-foreground transition-colors hover:border-primary/40 hover:text-primary"
                >
                  {step.label}
                </button>
                {i < arr.length - 1 && <ArrowRight className="size-3.5 text-muted-foreground" />}
              </div>
            ))}
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            {PILLARS.map(pillar => {
              const Icon = pillar.icon;
              return (
                <Card key={pillar.path} className="glass-card flex flex-col gap-4 rounded-2xl border border-border/70 p-5">
                  <div className="flex items-start justify-between gap-3">
                    <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary ring-1 ring-inset ring-primary/15">
                      <Icon className="size-5" strokeWidth={1.85} />
                    </span>
                    <span className="rounded-full bg-muted px-2.5 py-0.5 text-[10.5px] font-medium text-muted-foreground">{pillar.step}</span>
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold tracking-tight">{pillar.title}</h3>
                    <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{pillar.summary}</p>
                  </div>
                  <div className="grid grid-cols-3 gap-2 rounded-xl border border-border/60 bg-background/60 p-3">
                    {pillar.metrics.map(m => (
                      <div key={m.label}>
                        <p className="text-sm font-semibold tabular-nums">{m.value}</p>
                        <p className="text-[10px] leading-tight text-muted-foreground">{m.label}</p>
                      </div>
                    ))}
                  </div>
                  <Button variant="outline" size="sm" onClick={() => navigate(pillar.path)} className="mt-auto justify-between rounded-xl text-xs font-medium">
                    Open workspace <ArrowUpRight className="size-3.5 text-primary" />
                  </Button>
                </Card>
              );
            })}
          </div>

          <PanelCard icon={BarChart3} title="Recovery Rate & SLA Attainment Trend (%)" description="Rolling 6-month partner performance trajectory">
            <div className="h-56">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={GROUP_G_TREND} margin={{ top: 8, right: 12, left: -12, bottom: 4 }}>
                  <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.25} />
                  <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                  <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Legend wrapperStyle={{ fontSize: 11 }} />
                  <Area type="monotone" dataKey="slaPct" name="SLA Compliance %" stroke="#0052ff" fill="#0052ff" fillOpacity={0.14} strokeWidth={2.2} />
                  <Area type="monotone" dataKey="recoveryPct" name="Recovery Rate %" stroke="#10b981" fill="#10b981" fillOpacity={0.16} strokeWidth={2} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </PanelCard>

          <div className="grid gap-5 xl:grid-cols-2">
            <PanelCard icon={ShieldCheck} title="Governance & Control Boundaries" description="Mandatory separations across performance, compliance, and disputes">
              <div className="space-y-2.5">
                {GUARDRAILS.map(g => (
                  <div key={g.title} className="flex flex-wrap items-start justify-between gap-2 rounded-xl border border-border/60 bg-background/60 p-3.5 text-xs">
                    <div className="min-w-0 flex-1">
                      <p className="font-semibold text-foreground">{g.title}</p>
                      <p className="mt-0.5 text-[11px] text-muted-foreground">{g.description}</p>
                      <p className="mt-1 text-[10px] font-medium text-primary">{g.owner}</p>
                    </div>
                    <StatusPill status="Enforced" tone="success" />
                  </div>
                ))}
              </div>
            </PanelCard>

            <PanelCard icon={AlertTriangle} title="Priority Governance Alerts" description="Items requiring immediate partner response or remediation">
              <ul className="space-y-2.5">
                {ALERTS.map(a => (
                  <li key={a.title} className="flex items-start justify-between gap-3 rounded-xl border border-border/60 bg-background/60 p-3.5">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="text-xs font-semibold text-foreground">{a.title}</p>
                        <StatusPill status={a.status} />
                      </div>
                      <p className="mt-1 text-[11px] text-muted-foreground">{a.detail}</p>
                    </div>
                    <Button variant="ghost" size="xs" onClick={() => navigate(a.path)} className="shrink-0 text-primary">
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
