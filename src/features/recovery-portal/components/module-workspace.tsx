import { useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import {
  Activity,
  ArrowRight,
  Check,
  CircleDashed,
  Construction,
  Layers,
  Lock,
  ShieldCheck,
  Users,
  Workflow,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { cn } from '@/lib/utils';
import { findNavGroup, type RecoveryModule } from '../catalog';
import {
  ARCHITECTURAL_BOUNDARIES,
  PARTNER_ROLES,
  findRole,
  type AccessLevel,
  type RoleId,
} from '../governance';
import { getModuleSampleRecords } from '../sample-data';
import { KpiTile, ModuleHero, ModuleScopeStrip, OVERVIEW_UI, TAB_TRANSITION } from './kit';

const SUB_TABS = [
  { id: 'workspace', label: 'Workspace', icon: CircleDashed },
  { id: 'workflow', label: 'Lifecycle & Workflow', icon: Workflow },
  { id: 'permissions', label: 'Permissions (RBAC)', icon: Users },
  { id: 'boundaries', label: 'Boundaries & Audit', icon: ShieldCheck },
];

const ACCESS_STYLE: Record<AccessLevel, string> = {
  Approve: 'bg-success/10 text-success border-success/20',
  Execute: 'bg-primary/10 text-primary border-primary/20',
  View: 'bg-sky-500/10 text-sky-700 border-sky-500/20 dark:text-sky-300',
  Audit: 'bg-violet-500/10 text-violet-700 border-violet-500/20 dark:text-violet-300',
  None: 'bg-muted text-muted-foreground border-border',
};

export function ModuleWorkspace({
  module,
  activeRole,
}: {
  module: RecoveryModule;
  activeRole: RoleId;
}) {
  const reduced = useReducedMotion();
  const [tab, setTab] = useState('workspace');
  const [selectedCapability, setSelectedCapability] = useState(
    module.capabilities[0] ?? '',
  );
  const group = findNavGroup(module.groupId);
  const role = findRole(activeRole);
  const roleAccess = module.roleAccess[activeRole];
  const Icon = module.icon;
  const records = getModuleSampleRecords(module.slug, module.title, module.code);
  const boundaries = ARCHITECTURAL_BOUNDARIES.filter(b =>
    module.boundaries.includes(b.id),
  );

  return (
    <div className={OVERVIEW_UI.shell}>
      <ModuleHero
        title={module.title}
        description={module.description}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="outline" className="rounded-full bg-background/70 text-[10.5px]">
              {group.title}
            </Badge>
            <Badge variant="secondary" className="rounded-full text-[10.5px]">
              {module.lifecycleStage}
            </Badge>
            <span
              className={cn(
                'inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[10.5px] font-semibold',
                ACCESS_STYLE[roleAccess],
              )}
            >
              {roleAccess === 'None' && <Lock className="size-3" />}
              {role.shortName}: {roleAccess}
            </span>
          </div>
        }
        notice={
          roleAccess === 'None' ? (
            <div className="flex items-start gap-2.5 text-xs text-warning">
              <Lock className="mt-0.5 size-4 shrink-0" />
              <div>
                <p className="font-semibold">
                  Restricted under “{role.name}” role perspective
                </p>
                <p className="mt-0.5 text-[11.5px] opacity-90">
                  Switch roles from the sidebar dock icon or account menu to view authorised workflows.
                </p>
              </div>
            </div>
          ) : undefined
        }
      />

      <ModuleScopeStrip>
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {module.kpis.map(kpi => (
            <KpiTile
              key={kpi.label}
              icon={Icon}
              label={kpi.label}
              value={kpi.value}
              note={kpi.delta}
              tone={kpi.tone === 'positive' ? 'success' : kpi.tone === 'warning' ? 'warning' : 'info'}
            />
          ))}
        </div>
      </ModuleScopeStrip>

      {/* CONNECTED GLASS TABBED WORKSPACE */}
      <Tabs value={tab} onValueChange={setTab} className={OVERVIEW_UI.tabsShell}>
        <div className={OVERVIEW_UI.tabsBarWrap}>
          <TabsList
            aria-label="Module views"
            className={OVERVIEW_UI.tabsList}
          >
            {SUB_TABS.map(t => {
              const active = t.id === tab;
              return (
                <TabsTrigger
                  key={t.id}
                  value={t.id}
                  className={OVERVIEW_UI.tabTrigger}
                >
                  {active && (
                    <motion.span
                      layoutId={`tab-pill-${module.slug}`}
                      className={OVERVIEW_UI.tabPill}
                      transition={reduced ? { duration: 0 } : TAB_TRANSITION}
                      aria-hidden
                    />
                  )}
                  <span className="relative z-10 inline-flex items-center gap-1.5">
                    <t.icon className="size-3.5" aria-hidden />
                    {t.label}
                  </span>
                </TabsTrigger>
              );
            })}
          </TabsList>
        </div>

        <div className={OVERVIEW_UI.tabBody}>
          {/* TAB 1: WORKSPACE */}
          <TabsContent value="workspace" className="mt-0 flex flex-col gap-5">
            <Card className="gap-0 overflow-hidden rounded-2xl border border-border/70 py-0">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/60 px-5 py-3.5">
                <div>
                  <h3 className="text-[14.5px] font-semibold tracking-tight">
                    Planned Capabilities ({module.capabilities.length})
                  </h3>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    Select a capability to preview its operational scope and boundary notes.
                  </p>
                </div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-muted px-2.5 py-0.5 text-[10.5px] font-medium text-muted-foreground">
                  <Construction className="size-3" />
                  Preview workspace
                </span>
              </div>
              <div className="flex flex-col gap-4 p-4">
                <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                  {module.capabilities.map(cap => {
                    const selected = selectedCapability === cap;
                    return (
                      <Button
                        key={cap}
                        variant="outline"
                        aria-pressed={selected}
                        onClick={() => setSelectedCapability(cap)}
                        className={cn(
                          'h-auto min-h-13 w-full justify-start gap-2 rounded-xl py-2.5 text-left text-xs whitespace-normal transition-colors',
                          selected &&
                            'border-primary/35 bg-primary/[0.06] text-foreground ring-1 ring-primary/25 hover:bg-primary/[0.06]',
                        )}
                      >
                        <CircleDashed className="size-3.5 shrink-0 text-primary" />
                        <span className="flex-1">{cap}</span>
                        <ArrowRight className="size-3.5 shrink-0 text-muted-foreground" />
                      </Button>
                    );
                  })}
                </div>

                {selectedCapability && (
                  <div className="rounded-xl border border-primary/20 bg-primary/[0.05] px-4 py-3">
                    <p className="text-xs font-semibold text-primary">
                      {selectedCapability}
                    </p>
                    <p className="mt-1 text-[11.5px] leading-relaxed text-muted-foreground">
                      Part of <strong className="text-foreground">{module.title}</strong>, integrated with{' '}
                      <strong className="text-foreground">
                        {module.services.join(', ')}
                      </strong>
                      . Live operational writes are disabled in this preview environment.
                    </p>
                  </div>
                )}
              </div>
            </Card>

            {/* SAMPLE REGISTER TABLE */}
            <Card className="gap-0 overflow-hidden rounded-2xl border border-border/70 py-0">
              <div className="flex items-center justify-between border-b border-border/60 px-5 py-3.5">
                <div>
                  <h3 className="text-[14.5px] font-semibold tracking-tight">
                    Operational Register Preview
                  </h3>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    Illustrative session-only records scoped to Apex Recovery Partners.
                  </p>
                </div>
                <Badge variant="outline" className="font-mono text-[10px]">
                  {records.length} rows
                </Badge>
              </div>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Reference</TableHead>
                      <TableHead>Record</TableHead>
                      <TableHead>Jurisdiction</TableHead>
                      <TableHead className="text-right">Amount</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Updated</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {records.map(row => (
                      <TableRow key={row.id}>
                        <TableCell className="font-mono text-xs font-semibold text-primary">
                          {row.id}
                        </TableCell>
                        <TableCell>
                          <p className="text-xs font-medium text-foreground">
                            {row.subject}
                          </p>
                          <p className="text-[11px] text-muted-foreground">
                            {row.meta}
                          </p>
                        </TableCell>
                        <TableCell className="text-xs">{row.jurisdiction}</TableCell>
                        <TableCell className="text-right font-mono text-xs font-semibold tabular-nums">
                          {row.amount}
                        </TableCell>
                        <TableCell>
                          <Badge
                            variant="secondary"
                            className={cn(
                              'rounded-full text-[10.5px]',
                              row.tone === 'positive' && 'bg-success/10 text-success',
                              row.tone === 'warning' && 'bg-warning/10 text-warning',
                              row.tone === 'danger' &&
                                'bg-destructive/10 text-destructive',
                            )}
                          >
                            {row.status}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-xs text-muted-foreground">
                          {row.updated}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </Card>
          </TabsContent>

          {/* TAB 2: LIFECYCLE & WORKFLOW */}
          <TabsContent value="workflow" className="mt-0 flex flex-col gap-5">
            <div className="grid gap-4 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
              <Card className="gap-0 overflow-hidden rounded-2xl border border-border/70 py-0">
                <div className="border-b border-border/60 px-5 py-3.5">
                  <h3 className="text-[14.5px] font-semibold tracking-tight">
                    Operational Workflow Stages
                  </h3>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    Standard execution lifecycle for {module.title}.
                  </p>
                </div>
                <div className="flex flex-col gap-2.5 p-4">
                  {module.workflow.map((stage, idx) => (
                    <div
                      key={stage}
                      className="flex items-center gap-3 rounded-xl border border-border/70 bg-background/60 px-3.5 py-3 text-xs"
                    >
                      <span className="grid size-6 shrink-0 place-items-center rounded-full bg-primary/10 font-mono text-[10.5px] font-bold text-primary">
                        {idx + 1}
                      </span>
                      <span className="flex-1 font-medium text-foreground">
                        {stage}
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-full bg-success/10 px-2 py-0.5 text-[10px] font-medium text-success">
                        <Check className="size-3" />
                        Specified
                      </span>
                    </div>
                  ))}
                </div>
              </Card>

              <Card className="gap-0 overflow-hidden rounded-2xl border border-border/70 py-0">
                <div className="flex items-center gap-2.5 border-b border-border/60 px-5 py-3.5">
                  <Layers className="size-4 text-primary" />
                  <div>
                    <h3 className="text-[14.5px] font-semibold tracking-tight">
                      BoldFi Platform Services
                    </h3>
                    <p className="text-[11px] text-muted-foreground">
                      Integrated backend services
                    </p>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2 p-4">
                  {module.services.map(svc => (
                    <div
                      key={svc}
                      className="flex items-center gap-2 rounded-xl border border-primary/20 bg-primary/[0.05] px-3 py-2 text-xs font-medium text-foreground"
                    >
                      <span className="size-2 rounded-full bg-success" />
                      {svc}
                    </div>
                  ))}
                </div>
              </Card>
            </div>
          </TabsContent>

          {/* TAB 3: PERMISSIONS (RBAC) */}
          <TabsContent value="permissions" className="mt-0">
            <Card className="gap-0 overflow-hidden rounded-2xl border border-border/70 py-0">
              <div className="border-b border-border/60 px-5 py-3.5">
                <h3 className="text-[14.5px] font-semibold tracking-tight">
                  Role Permissions Matrix
                </h3>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  Access level granted to each Recovery Partner workforce role.
                </p>
              </div>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Role</TableHead>
                      <TableHead>Primary Responsibilities</TableHead>
                      <TableHead className="text-right">Access</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {PARTNER_ROLES.map(r => {
                      const access = module.roleAccess[r.id];
                      const isCurrent = r.id === activeRole;
                      return (
                        <TableRow
                          key={r.id}
                          className={cn(isCurrent && 'bg-primary/[0.05]')}
                        >
                          <TableCell className="text-xs font-semibold">
                            <span className="inline-flex items-center gap-2">
                              {r.name}
                              {isCurrent && (
                                <Badge
                                  variant="secondary"
                                  className="rounded-full bg-primary/15 text-[9.5px] text-primary"
                                >
                                  Active view
                                </Badge>
                              )}
                            </span>
                          </TableCell>
                          <TableCell className="text-xs text-muted-foreground">
                            {r.responsibilities}
                          </TableCell>
                          <TableCell className="text-right">
                            <span
                              className={cn(
                                'inline-flex rounded-full border px-2.5 py-0.5 text-[10.5px] font-semibold',
                                ACCESS_STYLE[access],
                              )}
                            >
                              {access}
                            </span>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </div>
            </Card>
          </TabsContent>

          {/* TAB 4: BOUNDARIES & AUDIT */}
          <TabsContent value="boundaries" className="mt-0 grid gap-4 lg:grid-cols-2">
            <Card className="gap-0 overflow-hidden rounded-2xl border border-border/70 py-0">
              <div className="border-b border-border/60 px-5 py-3.5">
                <h3 className="text-[14.5px] font-semibold tracking-tight">
                  Enforced Architectural Boundaries
                </h3>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  Security and governance controls applicable to this workspace.
                </p>
              </div>
              <div className="flex flex-col gap-3 p-4">
                {boundaries.map(b => (
                  <div
                    key={b.id}
                    className="rounded-xl border border-border/70 bg-background/60 p-3.5"
                  >
                    <p className="text-xs font-semibold text-foreground">
                      {b.title}
                    </p>
                    <p className="mt-1 text-[11.5px] leading-relaxed text-muted-foreground">
                      {b.rule}
                    </p>
                    <p className="mt-2 font-mono text-[10px] font-medium text-primary">
                      Enforced by: {b.enforcedBy}
                    </p>
                  </div>
                ))}
              </div>
            </Card>

            <Card className="gap-0 overflow-hidden rounded-2xl border border-border/70 py-0">
              <div className="flex items-center justify-between border-b border-border/60 px-5 py-3.5">
                <div>
                  <h3 className="text-[14.5px] font-semibold tracking-tight">
                    Attributable Audit Feed
                  </h3>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    Sample session events for this workspace.
                  </p>
                </div>
                <span className="inline-flex items-center gap-1.5 text-[10.5px] font-medium text-success">
                  <span className="size-1.5 animate-pulse rounded-full bg-success" />
                  Audit ready
                </span>
              </div>
              <ul className="divide-y divide-border/50">
                {[
                  {
                    id: 'evt-1',
                    text: `${module.title} opened`,
                    actor: `${role.name}`,
                    when: 'Just now',
                  },
                  {
                    id: 'evt-2',
                    text: 'Mandate scope and role access verified',
                    actor: 'Identity & TSAS',
                    when: 'Session start',
                  },
                  {
                    id: 'evt-3',
                    text: 'Preview session — changes are not persisted',
                    actor: 'System',
                    when: '—',
                  },
                ].map(ev => (
                  <li key={ev.id} className="flex items-start gap-3 px-5 py-3.5">
                    <span className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full bg-primary/10 text-primary">
                      <Activity className="size-3.5" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-medium text-foreground">
                        {ev.text}
                      </p>
                      <p className="mt-0.5 text-[11px] text-muted-foreground">
                        {ev.actor}
                      </p>
                    </div>
                    <span className="text-[10.5px] text-muted-foreground tabular-nums">
                      {ev.when}
                    </span>
                  </li>
                ))}
              </ul>
            </Card>
          </TabsContent>
        </div>
      </Tabs>
    </div>
  );
}
