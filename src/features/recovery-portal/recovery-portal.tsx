import { useEffect, useRef, type ReactNode } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { cn } from '@/lib/utils';
import type { RecoveryModule } from './catalog';
import type { RoleId } from './governance';
import { DashboardOverview } from './components/dashboard-overview';
import { OrganizationProfileModule } from './components/group-a/organization-profile';
import { PartnerOnboardingModule } from './components/group-a/partner-onboarding';
import { UserWorkforceModule } from './components/group-a/user-workforce';
import { CapabilitiesOverview } from './components/group-b/capabilities-overview';
import { RecoveryCapabilitiesModule } from './components/group-b/recovery-capabilities';
import { GeographicCoverageModule } from './components/group-b/geographic-coverage';
import { RecoveryMandatesModule } from './components/group-b/recovery-mandates';
import { CaseOperationsOverview } from './components/group-c/case-operations-overview';
import { RecoveryCasesModule } from './components/group-c/recovery-cases';
import { ReceivableDrrModule } from './components/group-c/receivable-drr';
import { DocumentsEvidenceModule } from './components/group-c/documents-evidence';
import { DebtorInvestigationModule } from './components/group-c/debtor-investigation';
import { RecoveryAssessmentModule } from './components/group-c/recovery-assessment';
import { RecoveryStrategyModule } from './components/group-c/recovery-strategy';
import { CollectionsOverview } from './components/group-d/collections-overview';
import { DebtorEngagementModule } from './components/group-d/debtor-engagement';
import { CollectionsFollowUpModule } from './components/group-d/collections-follow-up';
import { FieldRecoveryModule } from './components/group-d/field-recovery';
import { LegalEnforcementModule } from './components/group-d/legal-enforcement';
import { NegotiationsSettlementsModule } from './components/group-d/negotiations-settlements';
import { LiquidationRecoveryOverview } from './components/group-e/liquidation-recovery-overview';
import { LiquidationRequestsModule } from './components/group-e/liquidation-requests';
import { LiquidationMarketplaceModule } from './components/group-e/liquidation-marketplace';
import { BiddingAuctionsModule } from './components/group-e/bidding-auctions';
import { BuybackBufferModule } from './components/group-e/buyback-buffer';
import { ExecutionTransferModule } from './components/group-e/execution-transfer';
import { FinancialOperationsOverview } from './components/group-f/financial-operations-overview';
import { ProceedsAccountingModule } from './components/group-f/proceeds-accounting';
import { SettlementReconciliationModule } from './components/group-f/settlement-reconciliation';
import { FeesCommissionsExpensesModule } from './components/group-f/fees-commissions-expenses';
import { AccountsSettlementsModule } from './components/group-f/accounts-settlements';
import { RiskComplianceOverview } from './components/group-g/risk-compliance-overview';
import { CasePerformanceModule } from './components/group-g/case-performance';
import { ComplianceAuditModule } from './components/group-g/compliance-audit';
import { DisputesExceptionsModule } from './components/group-g/disputes-exceptions';
import { AdminIntelligenceOverview } from './components/group-h/admin-intelligence-overview';
import { OrganizationSettingsModule } from './components/group-h/organisation-settings';
import { UserAccessManagementModule } from './components/group-h/user-access-management';
import { BillingSubscriptionsModule } from './components/group-h/billing-subscriptions';
import { NotificationsCentreModule } from './components/group-h/notifications-centre';
import { ReportsAnalyticsModule } from './components/group-h/reports-analytics';
import { ApiIntegrationsSupportModule } from './components/group-h/api-integrations-support';
import { ModuleWorkspace } from './components/module-workspace';
import { SideNav } from './components/side-nav';

interface RecoveryPortalProps {
  module: RecoveryModule;
  sectionId?: string;
  activeRole: RoleId;
  onRoleChange: (role: RoleId) => void;
  navigate: (path: string) => void;
  footer: ReactNode;
}

export function RecoveryPortal({
  module,
  sectionId,
  activeRole,
  onRoleChange,
  navigate,
  footer,
}: RecoveryPortalProps) {
  const workspaceRef = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    if (workspaceRef.current) {
      workspaceRef.current.scrollTo({ top: 0, behavior: 'auto' });
    }
  }, [module.slug, sectionId]);

  const renderContent = () => {
    if (module.slug === 'dashboard') {
      return (
        <DashboardOverview
          sectionId={sectionId}
          navigate={navigate}
          activeRole={activeRole}
        />
      );
    }
    if (module.slug === 'organization-profile') {
      return (
        <OrganizationProfileModule
          sectionId={sectionId}
          navigate={navigate}
        />
      );
    }
    if (module.slug === 'partner-onboarding') {
      return (
        <PartnerOnboardingModule
          sectionId={sectionId}
          navigate={navigate}
        />
      );
    }
    if (module.slug === 'user-workforce') {
      return (
        <UserWorkforceModule
          sectionId={sectionId}
          navigate={navigate}
        />
      );
    }
    if (module.slug === 'capabilities-overview') {
      return <CapabilitiesOverview navigate={navigate} />;
    }
    if (module.slug === 'recovery-capabilities') {
      return <RecoveryCapabilitiesModule />;
    }
    if (module.slug === 'geographic-coverage') {
      return <GeographicCoverageModule />;
    }
    if (module.slug === 'recovery-mandates') {
      return <RecoveryMandatesModule />;
    }
    if (module.slug === 'case-operations-overview') {
      return <CaseOperationsOverview navigate={navigate} />;
    }
    if (module.slug === 'recovery-cases') {
      return <RecoveryCasesModule activeRole={activeRole} navigate={navigate} />;
    }
    if (module.slug === 'receivable-drr') {
      return <ReceivableDrrModule activeRole={activeRole} />;
    }
    if (module.slug === 'documents-evidence') {
      return <DocumentsEvidenceModule activeRole={activeRole} />;
    }
    if (module.slug === 'debtor-investigation') {
      return <DebtorInvestigationModule activeRole={activeRole} />;
    }
    if (module.slug === 'recovery-assessment') {
      return <RecoveryAssessmentModule activeRole={activeRole} />;
    }
    if (module.slug === 'recovery-strategy') {
      return <RecoveryStrategyModule activeRole={activeRole} />;
    }
    if (module.slug === 'collections-overview') {
      return <CollectionsOverview navigate={navigate} />;
    }
    if (module.slug === 'debtor-engagement') {
      return <DebtorEngagementModule activeRole={activeRole} navigate={navigate} />;
    }
    if (module.slug === 'collections-follow-up') {
      return <CollectionsFollowUpModule activeRole={activeRole} navigate={navigate} />;
    }
    if (module.slug === 'field-recovery') {
      return <FieldRecoveryModule activeRole={activeRole} navigate={navigate} />;
    }
    if (module.slug === 'legal-enforcement') {
      return <LegalEnforcementModule activeRole={activeRole} navigate={navigate} />;
    }
    if (module.slug === 'negotiations-settlements') {
      return <NegotiationsSettlementsModule activeRole={activeRole} navigate={navigate} />;
    }
    if (module.slug === 'liquidation-recovery-overview') {
      return <LiquidationRecoveryOverview navigate={navigate} />;
    }
    if (module.slug === 'liquidation-requests') {
      return <LiquidationRequestsModule activeRole={activeRole} navigate={navigate} />;
    }
    if (module.slug === 'liquidation-marketplace') {
      return <LiquidationMarketplaceModule activeRole={activeRole} navigate={navigate} />;
    }
    if (module.slug === 'bidding-auctions') {
      return <BiddingAuctionsModule activeRole={activeRole} navigate={navigate} />;
    }
    if (module.slug === 'buyback-buffer') {
      return <BuybackBufferModule activeRole={activeRole} navigate={navigate} />;
    }
    if (module.slug === 'execution-transfer') {
      return <ExecutionTransferModule activeRole={activeRole} navigate={navigate} />;
    }
    if (module.slug === 'financial-operations-overview') {
      return <FinancialOperationsOverview navigate={navigate} />;
    }
    if (module.slug === 'proceeds-accounting') {
      return <ProceedsAccountingModule activeRole={activeRole} navigate={navigate} />;
    }
    if (module.slug === 'settlement-reconciliation') {
      return <SettlementReconciliationModule activeRole={activeRole} navigate={navigate} />;
    }
    if (module.slug === 'fees-commissions-expenses') {
      return <FeesCommissionsExpensesModule activeRole={activeRole} navigate={navigate} />;
    }
    if (module.slug === 'accounts-settlements') {
      return <AccountsSettlementsModule activeRole={activeRole} navigate={navigate} />;
    }
    if (module.slug === 'risk-compliance-overview') {
      return <RiskComplianceOverview navigate={navigate} />;
    }
    if (module.slug === 'case-performance') {
      return <CasePerformanceModule activeRole={activeRole} navigate={navigate} />;
    }
    if (module.slug === 'compliance-audit') {
      return <ComplianceAuditModule activeRole={activeRole} navigate={navigate} />;
    }
    if (module.slug === 'disputes-exceptions') {
      return <DisputesExceptionsModule activeRole={activeRole} navigate={navigate} />;
    }
    if (module.slug === 'admin-intelligence-overview') {
      return <AdminIntelligenceOverview navigate={navigate} />;
    }
    if (module.slug === 'organisation-settings') {
      return <OrganizationSettingsModule activeRole={activeRole} navigate={navigate} />;
    }
    if (module.slug === 'user-access-management') {
      return <UserAccessManagementModule activeRole={activeRole} navigate={navigate} />;
    }
    if (module.slug === 'billing-subscriptions') {
      return <BillingSubscriptionsModule activeRole={activeRole} navigate={navigate} />;
    }
    if (module.slug === 'notifications-centre') {
      return <NotificationsCentreModule activeRole={activeRole} navigate={navigate} />;
    }
    if (module.slug === 'reports-analytics') {
      return <ReportsAnalyticsModule activeRole={activeRole} navigate={navigate} />;
    }
    if (module.slug === 'api-configuration-support') {
      return <ApiIntegrationsSupportModule activeRole={activeRole} navigate={navigate} />;
    }
    return <ModuleWorkspace module={module} activeRole={activeRole} />;
  };

  return (
    <div className="flex min-h-0 flex-col gap-5 lg:h-full lg:flex-row lg:gap-0 lg:overflow-hidden">
      {/* Compact vertical liquid-glass icon dock rail matching capital-provider */}
      <div
        className={cn(
          'w-full shrink-0',
          'lg:h-full lg:w-auto lg:pr-4 lg:pt-1 lg:pb-4',
        )}
      >
        <SideNav
          activeSlug={module.slug}
          activeSectionId={sectionId}
          activeGroupId={module.groupId}
          activeRole={activeRole}
          onRoleChange={onRoleChange}
          navigate={navigate}
        />
      </div>

      {/* Scrollable workspace pane */}
      <div
        ref={workspaceRef}
        className="sidenav-scroll premium-grid min-h-0 min-w-0 flex-1 overflow-y-auto overflow-x-hidden overscroll-contain rounded-[20px] lg:px-2"
      >
        <div className="flex min-h-full w-full flex-col gap-6 pb-4">
          <motion.div
            key={
              module.slug === 'dashboard' &&
              (sectionId === 'meeting-schedule' ||
                sectionId === 'capital-provider-communication')
                ? `${module.slug}-${sectionId}`
                : module.slug
            }
            initial={reduced ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={
              reduced
                ? { duration: 0 }
                : { duration: 0.25, ease: [0.22, 1, 0.36, 1] }
            }
            className="premium-page min-w-0 flex-1"
          >
            {renderContent()}
          </motion.div>

          <div className="mt-auto">{footer}</div>
        </div>
      </div>
    </div>
  );
}
