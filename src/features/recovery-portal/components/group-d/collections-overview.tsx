import {
  AlertTriangle,
  ArrowRight,
  ArrowUpRight,
  Banknote,
  Gavel,
  Handshake,
  MapPin,
  MessageSquare,
  ShieldCheck,
} from 'lucide-react';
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

const PILLARS = [
  {
    step: 'Engage Debtor',
    title: 'Debtor Engagement & Communication',
    path: '/debtor-engagement',
    icon: MessageSquare,
    metrics: [
      { label: 'Contact rate', value: '65%' },
      { label: 'Approvals', value: '1' },
      { label: 'Unverified', value: '2' },
    ],
    summary:
      'Verified contact directory, approved template composer, multi-channel outreach history, follow-up scheduler, response routing, and conduct compliance.',
  },
  {
    step: 'Track Payments',
    title: 'Collections & Payment Follow-up',
    path: '/collections-follow-up',
    icon: Banknote,
    metrics: [
      { label: 'Committed', value: '$230K' },
      { label: 'Declared', value: '$160K' },
      { label: 'Verified', value: '$115K' },
    ],
    summary:
      'Payment commitments, repayment schedule builder, instalment tracking, partial payment declarations, delinquency ageing, and verified collection tracking.',
  },
  {
    step: 'Site Verification',
    title: 'Field Recovery Operations',
    path: '/field-recovery',
    icon: MapPin,
    metrics: [
      { label: 'Assignments', value: '3' },
      { label: 'Agents live', value: '4' },
      { label: 'Pending rpts', value: '1' },
    ],
    summary:
      'Authorised agent directory, scheduled site visits, check-in/outcome execution, premises verification, asset inspection checklists, and expense claims.',
  },
  {
    step: 'Legal Escalation',
    title: 'Legal Recovery & Enforcement',
    path: '/legal-enforcement',
    icon: Gavel,
    metrics: [
      { label: 'Instructions', value: '2' },
      { label: 'Notices', value: '2' },
      { label: 'Proceedings', value: '1' },
    ],
    summary:
      'Mandate legal-authority gating, feasibility assessments, panel counsel directory, formal notices, hearing calendar, judgments, and legal expenses.',
  },
  {
    step: 'Resolve & Close',
    title: 'Recovery Negotiations & Settlements',
    path: '/negotiations-settlements',
    icon: Handshake,
    metrics: [
      { label: 'Proposals', value: '3' },
      { label: 'Escalated', value: '1' },
      { label: 'Executed', value: '1' },
    ],
    summary:
      'Settlement requests, eligibility calculation, scenario comparison, counteroffers, maker-checker delegated approvals, version-locked agreements, and defaults.',
  },
];

const AUTHORITY_CONTROLS = [
  {
    control: 'Promise ≠ Declaration ≠ Verified Receipt',
    owner: 'Collections & Financial Operations',
    description: 'Commitments and partner payment declarations never overwrite the authoritative DRR balance until verified by settlement operations.',
    status: 'Enforced',
  },
  {
    control: 'Observational Field Scope',
    owner: 'Field Supervision & Compliance',
    description: 'Field agents conduct lawful visits and inspections only — zero independent powers of entry, seizure, or disposal.',
    status: 'Enforced',
  },
  {
    control: 'Mandate-Gated Legal & Settlements',
    owner: 'BoldFi Delegated Authority Matrix',
    description: 'Legal enforcement requires separate written authority; settlement discounts above 10% and self-approvals are automatically blocked.',
    status: 'Enforced',
  },
];

const HANDOFF_ALERTS = [
  {
    title: 'Missed $60K commitment on Rift Valley Agro (RC-2026-0124)',
    detail: 'Follow up with debtor CFO or progress queued pre-legal demand notice.',
    path: '/collections-follow-up',
    status: 'Missed',
  },
  {
    title: 'Settlement proposal STL-602 escalated (22.6% discount)',
    detail: 'Exceeds partner 10% delegated threshold — awaiting BoldFi approver decision.',
    path: '/negotiations-settlements',
    status: 'Escalated',
  },
  {
    title: 'Shimanzi silo field report FLD-301 awaiting supervisor review',
    detail: 'Approve findings before updating Recovery Assessment collateral assumptions.',
    path: '/field-recovery',
    status: 'Pending Review',
  },
];

export function CollectionsOverview({
  navigate,
}: {
  navigate: (path: string) => void;
}) {
  return (
    <div className={OVERVIEW_UI.shell}>
      <ModuleHero
        title="Collections & Enforcement — Overview"
        description="Unified execution hub connecting debtor communications, payment commitments, lawful field recovery, authorised legal enforcement, and maker-checker settlement negotiations."
        actions={
          <Button size="sm" className="h-8 gap-1.5 text-xs shadow-sm" onClick={() => navigate('/collections-follow-up')}>
            Open Collections <ArrowUpRight className="size-3.5" />
          </Button>
        }
      />

      <ModuleScopeStrip>
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <KpiTile icon={MessageSquare} label="Debtor Contact Rate" value="65%" note="1 approval queued" tone="info" onClick={() => navigate('/debtor-engagement')} />
          <KpiTile icon={Banknote} label="Verified Collections" value="$115K" note="$160K declared by partner" tone="success" onClick={() => navigate('/collections-follow-up')} />
          <KpiTile icon={MapPin} label="Active Field Visits" value="3" note="1 report pending review" tone="warning" onClick={() => navigate('/field-recovery')} />
          <KpiTile icon={Handshake} label="Settlement Pipeline" value="$1.05M" note="1 escalated >10%" tone="info" onClick={() => navigate('/negotiations-settlements')} />
        </div>
      </ModuleScopeStrip>

      <div className={cn(OVERVIEW_UI.tabsShell, 'p-4 sm:p-5')}>
        <div className="flex flex-col gap-5">
          {/* 5-Pillar Collections & Enforcement Architecture */}
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {PILLARS.map((pillar, idx) => {
              const Icon = pillar.icon;
              return (
                <Card key={pillar.path} className="glass-card flex flex-col gap-4 rounded-2xl border border-border/70 p-5">
                  <div className="flex items-start justify-between gap-3">
                    <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary ring-1 ring-inset ring-primary/15">
                      <Icon className="size-5" strokeWidth={1.85} />
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-full bg-muted px-2.5 py-0.5 text-[10.5px] font-medium text-muted-foreground">
                      {pillar.step}
                      {idx < PILLARS.length - 1 && <ArrowRight className="size-3" />}
                    </span>
                  </div>

                  <div>
                    <h3 className="text-sm font-semibold tracking-tight text-foreground">{pillar.title}</h3>
                    <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{pillar.summary}</p>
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

          <div className="grid gap-5 xl:grid-cols-2">
            <PanelCard icon={ShieldCheck} title="Execution Guardrails & Authority" description="Non-negotiable boundaries across Collections & Enforcement">
              <div className="space-y-2.5">
                {AUTHORITY_CONTROLS.map(item => (
                  <div key={item.control} className="flex flex-wrap items-start justify-between gap-2 rounded-xl border border-border/60 bg-background/60 p-3.5 text-xs">
                    <div className="min-w-0 flex-1">
                      <p className="font-semibold text-foreground">{item.control}</p>
                      <p className="mt-0.5 text-[11px] text-muted-foreground">{item.description}</p>
                      <p className="mt-1 text-[10px] font-medium text-primary">{item.owner}</p>
                    </div>
                    <StatusPill status={item.status} tone="success" />
                  </div>
                ))}
              </div>
            </PanelCard>

            <PanelCard icon={AlertTriangle} title="Cross-Module Hand-off Alerts" description="Actions needing immediate attention across Group D">
              <ul className="space-y-2.5">
                {HANDOFF_ALERTS.map(alert => (
                  <li key={alert.title} className="flex items-start justify-between gap-3 rounded-xl border border-border/60 bg-background/60 p-3.5">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="text-xs font-semibold text-foreground">{alert.title}</p>
                        <StatusPill status={alert.status} />
                      </div>
                      <p className="mt-1 text-[11px] text-muted-foreground">{alert.detail}</p>
                    </div>
                    <Button variant="ghost" size="xs" onClick={() => navigate(alert.path)} className="shrink-0 text-primary">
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
