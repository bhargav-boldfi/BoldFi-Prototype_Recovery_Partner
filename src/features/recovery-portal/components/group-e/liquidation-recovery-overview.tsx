import {
  AlertTriangle,
  ArrowRight,
  ArrowUpRight,
  FileCheck2,
  Landmark,
  ShieldCheck,
  Store,
  TrendingUp,
  Wallet,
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
    step: 'Refer Case',
    title: 'Recovery Liquidation Requests',
    path: '/liquidation-requests',
    icon: Landmark,
    metrics: [
      { label: 'Candidates', value: '6' },
      { label: 'In review', value: '2' },
      { label: 'Approved', value: '1' },
    ],
    summary:
      'Candidate screening, eligibility checks, read-only DRR claim snapshots, indicative valuation proposals, evidence dossiers, maker-checker review, and BoldFi referral decisions.',
  },
  {
    step: 'Discover',
    title: 'Liquidation Marketplace & Opportunities',
    path: '/liquidation-marketplace',
    icon: Store,
    metrics: [
      { label: 'Open pools', value: '4' },
      { label: 'Qualified', value: '3' },
      { label: 'Watchlist', value: '2' },
    ],
    summary:
      'Eligible distressed receivable discovery, 6-section opportunity dossier, audited watermarked data room, private partner valuation model, Q&A clarifications, and intent declarations.',
  },
  {
    step: 'Bid & Win',
    title: 'Recovery Bidding & Auction Participation',
    path: '/bidding-auctions',
    icon: TrendingUp,
    metrics: [
      { label: 'Live auctions', value: '3' },
      { label: 'Active bids', value: '2' },
      { label: 'Awarded', value: '1' },
    ],
    summary:
      'Rule-bound auction registration, internal max-bid limit controls, maker-checker bid approval, confidential submissions, version-preserving revisions, and award handoffs.',
  },
  {
    step: 'Liquidity Option',
    title: 'Buyback Buffer & Buffer Operations',
    path: '/buyback-buffer',
    icon: Wallet,
    metrics: [
      { label: 'Programmes', value: '2' },
      { label: 'Requests', value: '3' },
      { label: 'Allocated', value: '$332K' },
    ],
    summary:
      'Read-only buffer programme parameters, case eligibility screening, buyback request submissions, disclosed allocation tracking, execution coordination, and replenishment reporting.',
  },
  {
    step: 'Settle & Transfer',
    title: 'Recovery Execution & Transfer Operations',
    path: '/execution-transfer',
    icon: FileCheck2,
    metrics: [
      { label: 'In flight', value: '2' },
      { label: 'Open CPs', value: '4' },
      { label: 'Completed', value: '1' },
    ],
    summary:
      'Award acceptance, readiness gating, conditions precedent tracker, legal transfer documentation, verified settlement coordination, DRR/TSAS sync, debtor notices, and exceptions.',
  },
];

const ARCHITECTURAL_DISTINCTIONS = [
  {
    title: 'Liquidation Request ≠ Marketplace Listing',
    owner: 'BoldFi Listing Governance',
    description:
      'An approved partner liquidation request confirms eligibility for consideration only — BoldFi independently controls pricing, reserve rules, and publication to the marketplace.',
    status: 'Enforced',
  },
  {
    title: 'Auction Award ≠ Transaction Completion',
    owner: 'Settlement & Execution Operations',
    description:
      'A winning bid creates an obligation to proceed under auction rules. Cash settlement verification, signed transfer agreements, and closing conditions remain required before ownership changes.',
    status: 'Enforced',
  },
  {
    title: 'Legal Transfer ≠ Digital / TSAS State',
    owner: 'Legal & Digital Registry Authority',
    description:
      'Legal assignment rights must be perfected under applicable governing law before the authoritative DRR or TSAS digital layer records an updated state.',
    status: 'Enforced',
  },
];

const HANDOFF_ALERTS = [
  {
    title: 'Accra Port Logistics (EXE-501) settlement declared — awaiting BoldFi verification',
    detail: '$402.6K payment evidence uploaded; digital transfer state stays locked until verified.',
    path: '/execution-transfer',
    status: 'Pending Settlement',
  },
  {
    title: 'Live Auction AUC-201 closes in 18 hours — revision approval queued',
    detail: 'Partner maker-checker sign-off required before submitting revised binding offer.',
    path: '/bidding-auctions',
    status: 'Due soon',
  },
  {
    title: 'Liquidation Request LIQ-102 awaiting clarification on transfer consent',
    detail: 'BoldFi committee requested updated counsel note for Rift Valley Agro security package.',
    path: '/liquidation-requests',
    status: 'Clarification',
  },
];

export function LiquidationRecoveryOverview({
  navigate,
}: {
  navigate: (path: string) => void;
}) {
  return (
    <div className={OVERVIEW_UI.shell}>
      <ModuleHero
        title="Liquidation & Asset Recovery — Overview"
        description="Controlled bridge connecting distressed recovery cases with BoldFi liquidation referrals, marketplace participation, competitive bidding, buyback buffer requests, and authorised asset transfer execution."
        actions={
          <Button size="sm" className="h-8 gap-1.5 text-xs shadow-sm" onClick={() => navigate('/liquidation-marketplace')}>
            Browse Marketplace <ArrowUpRight className="size-3.5" />
          </Button>
        }
      />

      <ModuleScopeStrip>
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <KpiTile
            icon={Landmark}
            label="Active Candidates"
            value="6"
            note="2 awaiting BoldFi review"
            tone="info"
            onClick={() => navigate('/liquidation-requests')}
          />
          <KpiTile
            icon={Store}
            label="Open Opportunities"
            value="4"
            note="$1.54M nominal value"
            tone="success"
            onClick={() => navigate('/liquidation-marketplace')}
          />
          <KpiTile
            icon={TrendingUp}
            label="Live Auctions / Bids"
            value="3"
            note="1 closing within 18h"
            tone="warning"
            onClick={() => navigate('/bidding-auctions')}
          />
          <KpiTile
            icon={FileCheck2}
            label="Executions In Flight"
            value="2"
            note="$734.6K closing pipeline"
            tone="info"
            onClick={() => navigate('/execution-transfer')}
          />
        </div>
      </ModuleScopeStrip>

      <div className={cn(OVERVIEW_UI.tabsShell, 'p-4 sm:p-5')}>
        <div className="flex flex-col gap-5">
          {/* End-to-End Lifecycle Flow Bar */}
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-border/60 bg-background/55 px-4 py-3 text-xs">
            {[
              { label: '1. Refer Case', path: '/liquidation-requests' },
              { label: '2. Discover Pool', path: '/liquidation-marketplace' },
              { label: '3. Bid / Auction', path: '/bidding-auctions' },
              { label: '4. Buffer Option', path: '/buyback-buffer' },
              { label: '5. Settle & Transfer', path: '/execution-transfer' },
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

          {/* 5-Pillar Liquidation & Asset Recovery Architecture */}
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
            <PanelCard
              icon={ShieldCheck}
              title="Critical Architectural Distinctions"
              description="Authoritative boundaries enforced across every liquidation and transfer workflow"
            >
              <div className="space-y-2.5">
                {ARCHITECTURAL_DISTINCTIONS.map(item => (
                  <div
                    key={item.title}
                    className="flex flex-wrap items-start justify-between gap-2 rounded-xl border border-border/60 bg-background/60 p-3.5 text-xs"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="font-semibold text-foreground">{item.title}</p>
                      <p className="mt-0.5 text-[11px] text-muted-foreground">{item.description}</p>
                      <p className="mt-1 text-[10px] font-medium text-primary">{item.owner}</p>
                    </div>
                    <StatusPill status={item.status} tone="success" />
                  </div>
                ))}
              </div>
            </PanelCard>

            <PanelCard
              icon={AlertTriangle}
              title="Cross-Module Alerts & Hand-offs"
              description="Priority actions requiring attention across liquidation and execution"
            >
              <ul className="space-y-2.5">
                {HANDOFF_ALERTS.map(alert => (
                  <li
                    key={alert.title}
                    className="flex items-start justify-between gap-3 rounded-xl border border-border/60 bg-background/60 p-3.5"
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="text-xs font-semibold text-foreground">{alert.title}</p>
                        <StatusPill status={alert.status} />
                      </div>
                      <p className="mt-1 text-[11px] text-muted-foreground">{alert.detail}</p>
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
            </PanelCard>
          </div>
        </div>
      </div>
    </div>
  );
}
