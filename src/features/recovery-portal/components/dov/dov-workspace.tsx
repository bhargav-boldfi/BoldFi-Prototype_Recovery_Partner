import { useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Activity, ArrowUpRight, BriefcaseBusiness, DollarSign, ShieldAlert, TrendingUp } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { findRole, type RoleId } from '../../governance';
import { cn } from '@/lib/utils';
import { ModuleHero, OVERVIEW_UI, TAB_TRANSITION } from '../kit';
import {
  DOV_SECTIONS,
  INITIAL_ACTIVITIES,
  INITIAL_CASES,
  INITIAL_COLLECTIONS,
  INITIAL_EXCEPTIONS,
  INITIAL_MANDATES,
  type ActivityItem,
  type CasePortfolioRecord,
  type CollectionRecord,
  type DovSectionId,
  type ExceptionRecord,
  type MandateRecord,
} from './dov-data';
import { DovExecutiveSection, DovKpiSection } from './dov-executive';
import { DovCasesSection, DovMandatesSection } from './dov-mandates-cases';
import { DovPerformanceSection, DovSlaSection } from './dov-performance-sla';
import {
  DovCollectionsSection,
  DovEngagementSection,
} from './dov-engagement-collections';
import {
  DovFinancialSection,
  DovLiquidationSection,
} from './dov-liquidation-finance';
import { DovActivitySection, DovRiskSection } from './dov-risk-activity';
import { DovToolbar, type DovFilterState } from './dov-toolbar';

export type DovClusterId =
  | 'executive'
  | 'mandates-cases'
  | 'execution-sla'
  | 'collections-finance'
  | 'risk-activity';

const DOV_CLUSTERS: { id: DovClusterId; label: string }[] = [
  { id: 'executive', label: 'Overview' },
  { id: 'mandates-cases', label: 'Mandates & Cases' },
  { id: 'execution-sla', label: 'Performance & SLA' },
  { id: 'collections-finance', label: 'Collections & Finance' },
  { id: 'risk-activity', label: 'Risk & Activity' },
];

const SECTION_TO_CLUSTER: Record<DovSectionId, DovClusterId> = {
  'dov-01': 'executive',
  'dov-02': 'executive',
  'dov-03': 'mandates-cases',
  'dov-04': 'mandates-cases',
  'dov-05': 'execution-sla',
  'dov-06': 'execution-sla',
  'dov-07': 'execution-sla',
  'dov-08': 'collections-finance',
  'dov-09': 'collections-finance',
  'dov-10': 'collections-finance',
  'dov-11': 'risk-activity',
  'dov-12': 'risk-activity',
};

function resolveCluster(sectionId?: string): DovClusterId {
  return DOV_CLUSTERS.some(c => c.id === sectionId)
    ? (sectionId as DovClusterId)
    : 'executive';
}

function nowLabel(): string {
  return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

export function DovWorkspace({
  sectionId,
  navigate,
  activeRole,
}: {
  sectionId?: string;
  navigate: (path: string) => void;
  activeRole: RoleId;
}) {
  const reduced = useReducedMotion();
  const activeCluster = resolveCluster(sectionId);
  const [filters, setFilters] = useState<DovFilterState>({
    period: 'monthly',
    currency: 'USD',
    jurisdiction: 'All',
    mandate: 'All',
  });
  const [lastRefreshed, setLastRefreshed] = useState<string>(() => nowLabel());
  const [refreshing, setRefreshing] = useState(false);
  const [hiddenSections, setHiddenSections] = useState<Record<string, boolean>>({});

  const [mandates, setMandates] = useState<MandateRecord[]>(INITIAL_MANDATES);
  const [cases, setCases] = useState<CasePortfolioRecord[]>(INITIAL_CASES);
  const [collections, setCollections] = useState<CollectionRecord[]>(INITIAL_COLLECTIONS);
  const [exceptions, setExceptions] = useState<ExceptionRecord[]>(INITIAL_EXCEPTIONS);
  const [activities, setActivities] = useState<ActivityItem[]>(INITIAL_ACTIVITIES);

  const role = findRole(activeRole);
  const setCluster = (id: DovClusterId) => navigate(`/dashboard/${id}`);
  const jumpToSection = (id: DovSectionId) => setCluster(SECTION_TO_CLUSTER[id]);

  const pushAudit = (
    type: string,
    description: string,
    deepLink: string,
    meta?: { caseId?: string; mandateId?: string; priority?: ActivityItem['priority'] },
  ) => {
    setActivities(prev => [
      {
        id: `ACT-${Math.floor(600 + Math.random() * 399)}`,
        type,
        description,
        caseId: meta?.caseId,
        mandateId: meta?.mandateId,
        initiatedBy: `${role.name}`,
        timestamp: 'Just now',
        priority: meta?.priority ?? 'Medium',
        actionRequired: false,
        read: false,
        deepLink,
      },
      ...prev,
    ]);
  };

  const handleRefresh = () => {
    setRefreshing(true);
    window.setTimeout(() => {
      setLastRefreshed(nowLabel());
      setRefreshing(false);
      toast.success('Overview refreshed', {
        description: `Figures updated for ${filters.period} reporting in ${filters.currency}.`,
      });
    }, 450);
  };

  const handleToggleSection = (id: DovSectionId) => {
    setHiddenSections(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const handleExport = (format: 'CSV' | 'PDF' | 'XLSX') => {
    pushAudit(
      'Report exported',
      `Exported ${format} report for ${filters.period} in ${filters.currency}.`,
      '/reports-analytics',
      { priority: 'Low' },
    );
    toast.success(`${format} report ready`, {
      description: 'Export activity has been recorded in your audit feed.',
    });
  };

  const handleAcceptMandate = (id: string) => {
    setMandates(prev =>
      prev.map(m => (m.id === id ? { ...m, status: 'Accepted' } : m)),
    );
    pushAudit('Mandate accepted', `Mandate ${id} formally accepted.`, '/recovery-mandates', {
      mandateId: id,
      priority: 'Medium',
    });
    toast.success(`Mandate ${id} accepted`, {
      description: 'Case assignment can now proceed.',
    });
  };

  const handleRejectMandate = (id: string) => {
    setMandates(prev =>
      prev.map(m => (m.id === id ? { ...m, status: 'Terminated' } : m)),
    );
    pushAudit('Mandate declined', `Mandate invitation ${id} declined.`, '/recovery-mandates', {
      mandateId: id,
      priority: 'High',
    });
    toast.info(`Mandate ${id} declined`);
  };

  const handleCaseQuickAction = (caseId: string, action: string) => {
    if (action === 'Escalate') {
      setCases(prev =>
        prev.map(c =>
          c.caseId === caseId ? { ...c, status: 'Escalated', priority: 'Critical' } : c,
        ),
      );
    }
    pushAudit(
      `Case updated`,
      `${action} recorded on ${caseId}.`,
      '/recovery-cases',
      { caseId, priority: action === 'Escalate' ? 'High' : 'Low' },
    );
    toast.success(`${action} completed for ${caseId}`);
  };

  const handleDeclareCollection = (payload: {
    caseId: string;
    debtor: string;
    ref: string;
    amountUsd: number;
  }) => {
    const newId = `COL-2026-${Math.floor(120 + Math.random() * 800)}`;
    setCollections(prev => [
      {
        id: newId,
        caseId: payload.caseId,
        drrId: 'Pending link',
        debtorName: payload.debtor,
        paymentRef: payload.ref,
        declaredUsd: payload.amountUsd,
        currency: 'USD',
        paymentDate: '2026-12-26',
        channel: 'Bank transfer',
        evidenceStatus: 'Pending',
        verificationStatus: 'Pending',
        reconciledStatus: 'Pending',
        declarationDate: '2026-12-26',
      },
      ...prev,
    ]);
    pushAudit(
      'Collection declared',
      `Submitted ${newId} ($${payload.amountUsd.toLocaleString()}) for verification.`,
      '/proceeds-accounting',
      { caseId: payload.caseId, priority: 'High' },
    );
    toast.success(`Collection ${newId} submitted`, {
      description: 'Awaiting independent verification by BoldFi.',
    });
  };

  const handleResolveException = (id: string) => {
    setExceptions(prev =>
      prev.map(e =>
        e.id === id
          ? { ...e, status: 'Resolved', resolution: `Resolved by ${role.shortName}` }
          : e,
      ),
    );
    pushAudit(
      'Exception resolved',
      `Resolution recorded for ${id}.`,
      '/disputes-exceptions',
      { priority: 'Low' },
    );
    toast.success(`Exception ${id} resolved`);
  };

  const isSectionRestricted = (id: DovSectionId) => {
    const meta = DOV_SECTIONS.find(s => s.id === id);
    return Boolean(meta?.restrictedFor?.includes(activeRole));
  };

  const isVisible = (id: DovSectionId) => !hiddenSections[id];
  const unreadCount = activities.filter(a => !a.read).length;

  const SectionHeading = ({ title, subtitle }: { title: string; subtitle: string }) => (
    <div className="flex flex-wrap items-baseline justify-between gap-2 pt-1">
      <h3 className="text-[15px] font-semibold tracking-tight text-foreground">{title}</h3>
      <span className="text-xs text-muted-foreground">{subtitle}</span>
    </div>
  );

  return (
    <div className={OVERVIEW_UI.shell}>
      <ModuleHero
        title="Recovery Operations, Collections & Enforcement Command"
        description="Unified operational view of assigned mandates, active recovery cases, debtor commitments, legal enforcement deadlines, liquidation opportunities, and verified proceeds."
        actions={
          <>
            <Button size="sm" variant="outline" className="h-8 gap-1.5 bg-background/80 text-xs" onClick={() => navigate('/recovery-mandates')}>
              Review Mandates
            </Button>
            <Button size="sm" className="h-8 gap-1.5 text-xs shadow-sm" onClick={() => navigate('/recovery-cases')}>
              Open Cases <ArrowUpRight className="size-3.5" aria-hidden />
            </Button>
          </>
        }
      />

      <DovToolbar
        filters={filters}
        onFiltersChange={setFilters}
        lastRefreshed={lastRefreshed}
        refreshing={refreshing}
        onRefresh={handleRefresh}
        hiddenSections={hiddenSections}
        onToggleSection={handleToggleSection}
        onExport={handleExport}
        activeRole={activeRole}
      />

      {/* Connected glass tabs shell matching capital-provider */}
      <div className={OVERVIEW_UI.tabsShell}>
        <div className={OVERVIEW_UI.tabsBarWrap}>
          <div
            role="tablist"
            aria-label="Overview sections"
            className={OVERVIEW_UI.tabsList}
          >
            {DOV_CLUSTERS.map(cluster => {
              const active = cluster.id === activeCluster;
              const ClusterIcon =
                cluster.id === 'executive'
                  ? Activity
                  : cluster.id === 'mandates-cases'
                    ? BriefcaseBusiness
                    : cluster.id === 'execution-sla'
                      ? TrendingUp
                      : cluster.id === 'collections-finance'
                        ? DollarSign
                        : ShieldAlert;
              return (
                <button
                  key={cluster.id}
                  role="tab"
                  type="button"
                  aria-selected={active}
                  data-state={active ? 'active' : 'inactive'}
                  onClick={() => setCluster(cluster.id)}
                  className={cn(
                    OVERVIEW_UI.tabTrigger,
                    active && 'text-primary',
                  )}
                >
                  {active && (
                    <motion.span
                      layoutId="dov-cluster-pill"
                      transition={reduced ? { duration: 0 } : TAB_TRANSITION}
                      className={OVERVIEW_UI.tabPill}
                    />
                  )}
                  <ClusterIcon className="relative z-10 size-3.5" aria-hidden />
                  <span className="relative z-10">{cluster.label}</span>
                  {cluster.id === 'risk-activity' && unreadCount > 0 && (
                    <span className="relative z-10 rounded-full bg-primary px-1.5 py-0.5 text-[10px] font-semibold text-white tabular-nums">
                      {unreadCount}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

      {/* Section body */}
      <motion.div
        key={activeCluster}
        initial={reduced ? false : { opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
        className={OVERVIEW_UI.tabBody}
      >
        {activeCluster === 'executive' && (
          <>
            {isVisible('dov-01') && (
              <DovExecutiveSection
                period={filters.period}
                currency={filters.currency}
                jurisdiction={filters.jurisdiction}
                navigate={navigate}
                onJumpSection={jumpToSection}
              />
            )}
            {isVisible('dov-02') && (
              <div className="flex flex-col gap-3">
                <SectionHeading
                  title="Key Performance Indicators & Analytics"
                  subtitle="Select any metric to open its detailed register"
                />
                <DovKpiSection
                  period={filters.period}
                  currency={filters.currency}
                  navigate={navigate}
                />
              </div>
            )}
          </>
        )}

        {activeCluster === 'mandates-cases' && (
          <>
            {isVisible('dov-03') && (
              <div className="flex flex-col gap-3">
                <SectionHeading
                  title="Recovery Mandates"
                  subtitle="Active agreements, pending invitations, and authority scope"
                />
                <DovMandatesSection
                  mandates={mandates}
                  currency={filters.currency}
                  jurisdiction={filters.jurisdiction}
                  onAcceptMandate={handleAcceptMandate}
                  onRejectMandate={handleRejectMandate}
                  navigate={navigate}
                />
              </div>
            )}
            {isVisible('dov-04') && (
              <div className="flex flex-col gap-3">
                <SectionHeading
                  title="Case Portfolio"
                  subtitle="Active and overdue cases across lifecycle stages"
                />
                <DovCasesSection
                  cases={cases}
                  currency={filters.currency}
                  jurisdiction={filters.jurisdiction}
                  mandate={filters.mandate}
                  onQuickAction={handleCaseQuickAction}
                  navigate={navigate}
                />
              </div>
            )}
          </>
        )}

        {activeCluster === 'execution-sla' && (
          <>
            {isVisible('dov-05') && (
              <div className="flex flex-col gap-3">
                <SectionHeading
                  title="Performance & Targets"
                  subtitle="Recovery progress against annual, quarterly, and monthly targets"
                />
                <DovPerformanceSection currency={filters.currency} />
              </div>
            )}
            {isVisible('dov-06') && (
              <div className="flex flex-col gap-3">
                <SectionHeading
                  title="Service Level & Deadlines"
                  subtitle="Monitored response timelines and escalations"
                />
                <DovSlaSection />
              </div>
            )}
            {isVisible('dov-07') && (
              <div className="flex flex-col gap-3">
                <SectionHeading
                  title="Debtor Engagement"
                  subtitle="Recent outreach, negotiations, and payment commitments"
                />
                <DovEngagementSection
                  currency={filters.currency}
                  onRecordEngagement={() => {
                    pushAudit(
                      'Debtor contacted',
                      'New engagement activity logged.',
                      '/debtor-engagement',
                      { priority: 'Low' },
                    );
                    toast.success('Engagement activity recorded');
                  }}
                />
              </div>
            )}
          </>
        )}

        {activeCluster === 'collections-finance' && (
          <>
            {isVisible('dov-08') && (
              <div className="flex flex-col gap-3">
                <SectionHeading
                  title="Collections & Verification"
                  subtitle="Declared receipts remain distinct from independently verified proceeds"
                />
                <DovCollectionsSection
                  collections={collections}
                  currency={filters.currency}
                  restricted={isSectionRestricted('dov-08')}
                  onDeclareCollection={handleDeclareCollection}
                />
              </div>
            )}
            {isVisible('dov-09') && (
              <div className="flex flex-col gap-3">
                <SectionHeading
                  title="Liquidation Opportunities"
                  subtitle="Distressed asset referrals and authorised auction participation"
                />
                <DovLiquidationSection
                  currency={filters.currency}
                  restricted={isSectionRestricted('dov-09')}
                  navigate={navigate}
                />
              </div>
            )}
            {isVisible('dov-10') && (
              <div className="flex flex-col gap-3">
                <SectionHeading
                  title="Financial Summary"
                  subtitle="Approved commissions, reimbursable expenses, and settlements"
                />
                <DovFinancialSection
                  currency={filters.currency}
                  restricted={isSectionRestricted('dov-10')}
                />
              </div>
            )}
          </>
        )}

        {activeCluster === 'risk-activity' && (
          <>
            {isVisible('dov-11') && (
              <div className="flex flex-col gap-3">
                <SectionHeading
                  title="Risk, Compliance & Exceptions"
                  subtitle="Active risk signals and operational exception queue"
                />
                <DovRiskSection
                  exceptions={exceptions}
                  onResolveException={handleResolveException}
                />
              </div>
            )}
            {isVisible('dov-12') && (
              <div className="flex flex-col gap-3">
                <SectionHeading
                  title="Activity & Notifications"
                  subtitle="Chronological log of partner actions and platform alerts"
                />
                <DovActivitySection
                  activities={activities}
                  onMarkRead={id =>
                    setActivities(prev =>
                      prev.map(a => (a.id === id ? { ...a, read: true } : a)),
                    )
                  }
                  onMarkAllRead={() =>
                    setActivities(prev => prev.map(a => ({ ...a, read: true })))
                  }
                  navigate={navigate}
                />
              </div>
            )}
          </>
        )}
      </motion.div>
      </div>
    </div>
  );
}
