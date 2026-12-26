import { ExternalLink, ShieldCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import type { RoleId } from '../../governance';
import { ModuleScopeStrip, StatusPill } from '../kit';

export function formatMoney(amount: number, currency: string = 'USD'): string {
  const sym =
    currency === 'EUR' ? '€' : currency === 'GBP' ? '£' : currency === 'KES' ? 'KES ' : '$';
  const abs = Math.abs(amount);
  const formatted = abs.toLocaleString('en-US', {
    minimumFractionDigits: abs % 1 !== 0 ? 2 : 0,
    maximumFractionDigits: 2,
  });
  return amount < 0 ? `-${sym}${formatted}` : `${sym}${formatted}`;
}

export function canDeclareCollection(role?: RoleId): boolean {
  return (
    role === 'ops-manager' ||
    role === 'case-manager' ||
    role === 'recovery-officer' ||
    role === 'finance-officer' ||
    role === 'partner-admin' ||
    !role
  );
}

export function canSubmitExpense(role?: RoleId): boolean {
  return role !== 'compliance-officer' && role !== 'reporting-analyst';
}

export function canRaiseFinanceDispute(role?: RoleId): boolean {
  return (
    role === 'partner-admin' ||
    role === 'ops-manager' ||
    role === 'finance-officer' ||
    !role
  );
}

export interface SharedCaseRef {
  caseId: string;
  drrId: string;
  mandateId: string;
  debtor: string;
  originator: string;
  jurisdiction: string;
  currency: 'USD' | 'EUR';
  openingRecoverable: number;
  authorisedAdditions: number;
  commissionRatePct: number;
}

export const FIN_CASE_REFS: SharedCaseRef[] = [
  {
    caseId: 'RC-2026-0124',
    drrId: 'DRR-88210',
    mandateId: 'MND-KE-041',
    debtor: 'Rift Valley Agro Ltd',
    originator: 'Acme Exports Ltd',
    jurisdiction: 'Kenya',
    currency: 'USD',
    openingRecoverable: 420000,
    authorisedAdditions: 18400,
    commissionRatePct: 8.0,
  },
  {
    caseId: 'RC-2026-0129',
    drrId: 'DRR-88342',
    mandateId: 'MND-NG-019',
    debtor: 'Savannah Freight Services',
    originator: 'Prime Logistics NG',
    jurisdiction: 'Nigeria',
    currency: 'USD',
    openingRecoverable: 285000,
    authorisedAdditions: 7900,
    commissionRatePct: 7.0,
  },
  {
    caseId: 'RC-2026-0134',
    drrId: 'DRR-88409',
    mandateId: 'MND-GH-012',
    debtor: 'Accra Port Logistics Ltd',
    originator: 'HarbourLink Trade GH',
    jurisdiction: 'Ghana',
    currency: 'USD',
    openingRecoverable: 590000,
    authorisedAdditions: 42000,
    commissionRatePct: 5.5,
  },
  {
    caseId: 'RC-2026-0148',
    drrId: 'DRR-88601',
    mandateId: 'MND-TZ-015',
    debtor: 'Mombasa Grain Exports',
    originator: 'Rift Freight TZ',
    jurisdiction: 'Tanzania',
    currency: 'USD',
    openingRecoverable: 215000,
    authorisedAdditions: 8200,
    commissionRatePct: 6.25,
  },
];

export const FIN_TREND_DATA = [
  { month: 'Jul', declaredK: 142, verifiedK: 138, feesK: 10.4 },
  { month: 'Aug', declaredK: 188, verifiedK: 176, feesK: 13.1 },
  { month: 'Sep', declaredK: 215, verifiedK: 204, feesK: 14.9 },
  { month: 'Oct', declaredK: 248, verifiedK: 230, feesK: 17.2 },
  { month: 'Nov', declaredK: 294, verifiedK: 278, feesK: 20.5 },
  { month: 'Dec', declaredK: 336, verifiedK: 291, feesK: 21.8 },
];

export const FEE_BREAKDOWN_DATA = [
  { name: 'Success Commission', value: 18400 },
  { name: 'Fixed / Milestone Fees', value: 5000 },
  { name: 'Approved Legal Costs', value: 3850 },
  { name: 'Approved Field Expenses', value: 1420 },
];

export function FinanceControlBanner({
  periodLabel = 'December 2026 · Settlement Cycle Open',
  navigate,
}: {
  periodLabel?: string;
  navigate?: (path: string) => void;
}) {
  return (
    <ModuleScopeStrip>
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex flex-wrap items-center gap-2">
          <ShieldCheck className="size-4 text-success" />
          <span className="font-semibold text-foreground">{periodLabel}</span>
          <StatusPill status="Ledger Authoritative (Read-Only)" tone="info" />
          <StatusPill status="Maker-Checker Active" tone="success" />
        </div>
        {navigate && (
          <div className="flex flex-wrap items-center gap-1.5">
            <Button size="xs" variant="outline" className="h-7 gap-1 bg-background/70 text-[11px]" onClick={() => navigate('/accounts-settlements')}>
              Accounts & Wallets <ExternalLink className="size-3" />
            </Button>
            <Button size="xs" variant="outline" className="h-7 gap-1 bg-background/70 text-[11px]" onClick={() => navigate('/recovery-mandates')}>
              Mandate Terms <ExternalLink className="size-3" />
            </Button>
          </div>
        )}
      </div>
    </ModuleScopeStrip>
  );
}
