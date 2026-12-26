import {
  AlertTriangle,
  ArrowRight,
  ArrowUpRight,
  BriefcaseBusiness,
  Calculator,
  Compass,
  FileSearch,
  FileSpreadsheet,
  FolderOpen,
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
import { CORE_CASES, DRR_RECORDS, formatUsd } from './group-c-data';

const PILLARS = [
  {
    step: 'Case Container',
    title: 'Recovery Case Management',
    path: '/recovery-cases',
    icon: BriefcaseBusiness,
    metrics: [
      { label: 'Assigned cases', value: String(CORE_CASES.length) },
      { label: 'Critical', value: String(CORE_CASES.filter(c => c.priority === 'Critical').length) },
      { label: 'Breached SLA', value: String(CORE_CASES.filter(c => c.sla === 'Breached').length) },
    ],
    summary:
      'Mandate-validated case intake, work queues, ownership allocation, tasks, milestones, escalations, holds, and closure controls.',
  },
  {
    step: 'Authoritative Asset',
    title: 'Receivable & DRR Workspace',
    path: '/receivable-drr',
    icon: FileSpreadsheet,
    metrics: [
      { label: 'Linked DRRs', value: String(Object.keys(DRR_RECORDS).length) },
      { label: 'Disputed', value: String(Object.values(DRR_RECORDS).filter(d => d.status === 'Under Dispute').length) },
      { label: 'Read-only', value: '100%' },
    ],
    summary:
      'Read-only receivable ledger, 12-stage trade lifecycle, verified vs unverified payment provenance, collateral, and discrepancy flagging.',
  },
  {
    step: 'Evidence Vault',
    title: 'Documents & Evidence Management',
    path: '/documents-evidence',
    icon: FolderOpen,
    metrics: [
      { label: 'Categories', value: '15' },
      { label: 'Pending review', value: '2' },
      { label: 'Expiring ≤30d', value: '2' },
    ],
    summary:
      'Controlled document taxonomy, completeness checks, version-locked verification workflow, evidence requests, and submission packages.',
  },
  {
    step: 'Intelligence',
    title: 'Debtor Investigation & Intelligence',
    path: '/debtor-investigation',
    icon: FileSearch,
    metrics: [
      { label: 'Debtors tracked', value: '3' },
      { label: 'Distress flags', value: '3' },
      { label: 'Search types', value: '13' },
    ],
    summary:
      'Corporate identity & UBO verification, contact intelligence, financial/credit signals, asset tracing, related entities, and 19-section reporting.',
  },
  {
    step: 'Evaluation',
    title: 'Recovery Assessment & Evaluation',
    path: '/recovery-assessment',
    icon: Calculator,
    metrics: [
      { label: 'Factor model', value: '6 wt' },
      { label: 'Cost lines', value: '10' },
      { label: 'Scenarios', value: '3+EV' },
    ],
    summary:
      'Debt assessment, interactive cash-flow capacity calculator, receivable quality matrix, probability sliders, scenario EV model, and viability sign-off.',
  },
  {
    step: 'Execution Plan',
    title: 'Recovery Strategy & Planning',
    path: '/recovery-strategy',
    icon: Compass,
    metrics: [
      { label: 'Active plans', value: '3' },
      { label: 'Playbooks', value: '8' },
      { label: 'Scope gated', value: 'Live' },
    ],
    summary:
      'Mandate-validated recovery tracks, 7-dimension strategy comparison, action plan builder, escalation triggers, forecast chart, and revisions.',
  },
];

const OPERATING_LAYERS = [
  {
    layer: 'Operational Case Container',
    owner: 'Recovery Partner Workspace',
    description: 'Tracks intake, assignments, tasks, milestones, notes, and SLA timelines without modifying underlying legal ownership.',
    status: '6 active cases',
  },
  {
    layer: 'Authoritative DRR Reference',
    owner: 'BoldFi Asset Ledger',
    description: 'Read-only source of truth for receivable identity, trade documents, ownership chain, and verified payment credits.',
    status: 'Read-only integrity',
  },
  {
    layer: 'Mandate Authority Boundary',
    owner: 'Issued & Accepted Mandate',
    description: 'Strategies, assessments, and operational actions remain constrained to the approved mandate and jurisdictional scope.',
    status: '5 active mandates',
  },
];

const ALERTS = [
  {
    title: 'SLA breached on Mombasa Grain Traders (RC-2026-0148)',
    detail: 'Shimanzi silo inspection handover overdue; review escalation and legal transfer request.',
    path: '/recovery-cases',
    status: 'Breached',
  },
  {
    title: 'Open $48K demurrage offset blocking liquidation assessment',
    detail: 'Accra Port Logistics Ltd (DRR-88409) awaiting official Tema Port berth timestamps.',
    path: '/receivable-drr',
    status: 'Under Dispute',
  },
  {
    title: '2 evidence records expiring within 30 days',
    detail: 'Kenya MPSR extract and Shimanzi photo pack require refresh before legal filing.',
    path: '/documents-evidence',
    status: 'Expiring Soon',
  },
];

export function CaseOperationsOverview({
  navigate,
}: {
  navigate: (path: string) => void;
}) {
  const totalExposure = CORE_CASES.reduce(
    (sum, c) => sum + c.principalUsd + c.accruedUsd - c.recoveredUsd,
    0,
  );

  return (
    <div className={OVERVIEW_UI.shell}>
      <ModuleHero
        title="Recovery Case Operations — Overview"
        description="Unified foundation connecting case intake, authoritative DRR records, supporting evidence, debtor investigation, recovery evaluation, and mandate-validated execution strategy."
        actions={
          <Button size="sm" className="h-8 gap-1.5 text-xs shadow-sm" onClick={() => navigate('/recovery-cases')}>
            Open Case Portfolio <ArrowUpRight className="size-3.5" />
          </Button>
        }
      />

      <ModuleScopeStrip>
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <KpiTile
            icon={BriefcaseBusiness}
            label="Active Exposure"
            value={formatUsd(totalExposure)}
            note={`${CORE_CASES.length} assigned cases`}
            tone="info"
            onClick={() => navigate('/recovery-cases')}
          />
          <KpiTile
            icon={FileSpreadsheet}
            label="Linked DRRs"
            value={Object.keys(DRR_RECORDS).length}
            note="Read-only ledger synced"
            tone="success"
            onClick={() => navigate('/receivable-drr')}
          />
          <KpiTile
            icon={FolderOpen}
            label="Evidence Pending"
            value="2"
            note="2 expiring within 30d"
            tone="warning"
            onClick={() => navigate('/documents-evidence')}
          />
          <KpiTile
            icon={Compass}
            label="Active Strategies"
            value="3"
            note="All scope-checked"
            tone="success"
            onClick={() => navigate('/recovery-strategy')}
          />
        </div>
      </ModuleScopeStrip>

      <div className={cn(OVERVIEW_UI.tabsShell, 'p-4 sm:p-5')}>
        <div className="flex flex-col gap-5">
          {/* 6-Pillar Case Operations Architecture */}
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
            <PanelCard icon={ShieldCheck} title="Core Operating Boundaries" description="Strict separation across case container, authoritative DRR, and mandate authority">
              <div className="space-y-2.5">
                {OPERATING_LAYERS.map(item => (
                  <div key={item.layer} className="flex flex-wrap items-start justify-between gap-2 rounded-xl border border-border/60 bg-background/60 p-3.5 text-xs">
                    <div className="min-w-0 flex-1">
                      <p className="font-semibold text-foreground">{item.layer}</p>
                      <p className="mt-0.5 text-[11px] text-muted-foreground">{item.description}</p>
                      <p className="mt-1 text-[10px] font-medium text-primary">{item.owner}</p>
                    </div>
                    <StatusPill status={item.status} tone="info" />
                  </div>
                ))}
              </div>
            </PanelCard>

            <PanelCard icon={AlertTriangle} title="Attention & Operational Alerts" description="Items requiring immediate review across Case Operations">
              <ul className="space-y-2.5">
                {ALERTS.map(alert => (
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
