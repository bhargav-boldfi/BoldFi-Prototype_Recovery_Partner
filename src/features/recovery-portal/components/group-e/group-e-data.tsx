import { ExternalLink, ShieldCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import type { RoleId } from '../../governance';
import { formatUsd } from '../group-c/group-c-data';
import { ModuleScopeStrip, StatusPill } from '../kit';

export function canSubmitLiquidation(role?: RoleId): boolean {
  return (
    role === 'partner-admin' ||
    role === 'ops-manager' ||
    role === 'liquidation-specialist' ||
    role === 'case-manager' ||
    !role
  );
}

export function canApproveLiquidation(role?: RoleId): boolean {
  return role === 'partner-admin' || role === 'ops-manager' || !role;
}

export function canApproveBid(role?: RoleId): boolean {
  return (
    role === 'partner-admin' ||
    role === 'ops-manager' ||
    role === 'finance-officer' ||
    !role
  );
}

export function canSubmitBuffer(role?: RoleId): boolean {
  return (
    role === 'partner-admin' ||
    role === 'ops-manager' ||
    role === 'liquidation-specialist' ||
    role === 'finance-officer' ||
    !role
  );
}

export function canCoordinateExecution(role?: RoleId): boolean {
  return (
    role === 'partner-admin' ||
    role === 'ops-manager' ||
    role === 'liquidation-specialist' ||
    role === 'legal-officer' ||
    role === 'finance-officer' ||
    !role
  );
}

export interface ExecutionTransactionRef {
  transactionId: string;
  caseId: string;
  drrId: string;
  drrVersion: string;
  opportunityId: string;
  auctionOrBufferRef: string;
  mandateId: string;
  debtor: string;
  transferor: string;
  transferee: string;
  transactionType:
    | 'Distressed Receivable Sale'
    | 'Auction Award Transfer'
    | 'Buyback Buffer Purchase'
    | 'Structured Portfolio Transfer';
  amountUsd: number;
  currency: 'USD' | 'GHS' | 'KES' | 'NGN';
  jurisdiction: string;
  executionStatus:
    | 'Awaiting Acceptance'
    | 'Readiness Review'
    | 'Conditions Open'
    | 'Pending Settlement'
    | 'Pending Legal Transfer'
    | 'Pending DRR Sync'
    | 'Suspended'
    | 'Completed';
  legalTransferStatus:
    | 'Not Initiated'
    | 'Under Legal Review'
    | 'Docs Executed'
    | 'Legally Effective';
  settlementStatus:
    | 'Not Started'
    | 'Instruction Issued'
    | 'Declared — Unverified'
    | 'Verified by BoldFi';
  drrUpdateStatus: 'Snapshot Locked' | 'Queued for Sync' | 'Authoritative Updated';
  digitalStateStatus: 'Not Triggered' | 'Awaiting Legal Gate' | 'TSAS Synced';
  awardDate: string;
  targetCloseDate: string;
  slaStatus: 'On track' | 'Due soon' | 'Breached';
  assignedOwner: string;
}

export const EXECUTION_TRANSACTIONS: ExecutionTransactionRef[] = [
  {
    transactionId: 'EXE-501',
    caseId: 'RC-2026-0134',
    drrId: 'DRR-88409',
    drrVersion: 'v4.2',
    opportunityId: 'OPP-401',
    auctionOrBufferRef: 'AUC-201',
    mandateId: 'MND-GH-012',
    debtor: 'Accra Port Logistics Ltd',
    transferor: 'BoldFi Gulf Trade SPV',
    transferee: 'Apex Recovery Partners (Principal Desk)',
    transactionType: 'Auction Award Transfer',
    amountUsd: 402600,
    currency: 'USD',
    jurisdiction: 'Ghana',
    executionStatus: 'Pending Settlement',
    legalTransferStatus: 'Docs Executed',
    settlementStatus: 'Declared — Unverified',
    drrUpdateStatus: 'Snapshot Locked',
    digitalStateStatus: 'Awaiting Legal Gate',
    awardDate: '2026-12-18',
    targetCloseDate: '2027-01-08',
    slaStatus: 'Due soon',
    assignedOwner: 'K. Mensah',
  },
  {
    transactionId: 'EXE-502',
    caseId: 'RC-2026-0124',
    drrId: 'DRR-88210',
    drrVersion: 'v6.1',
    opportunityId: 'OPP-402',
    auctionOrBufferRef: 'BBR-301',
    mandateId: 'MND-KE-041',
    debtor: 'Rift Valley Agro Ltd',
    transferor: 'BoldFi Trade Receivables Trust I',
    transferee: 'BoldFi Liquidity Buffer SPV',
    transactionType: 'Buyback Buffer Purchase',
    amountUsd: 332000,
    currency: 'USD',
    jurisdiction: 'Kenya',
    executionStatus: 'Conditions Open',
    legalTransferStatus: 'Under Legal Review',
    settlementStatus: 'Instruction Issued',
    drrUpdateStatus: 'Snapshot Locked',
    digitalStateStatus: 'Not Triggered',
    awardDate: '2026-12-20',
    targetCloseDate: '2027-01-15',
    slaStatus: 'On track',
    assignedOwner: 'L. Njoroge',
  },
  {
    transactionId: 'EXE-503',
    caseId: 'RC-2026-0129',
    drrId: 'DRR-88342',
    drrVersion: 'v3.0',
    opportunityId: 'OPP-403',
    auctionOrBufferRef: 'AUC-203',
    mandateId: 'MND-NG-019',
    debtor: 'Savannah Freight Services',
    transferor: 'BoldFi West Africa Facility SPV',
    transferee: 'Meridian Distressed Capital',
    transactionType: 'Distressed Receivable Sale',
    amountUsd: 164500,
    currency: 'USD',
    jurisdiction: 'Nigeria',
    executionStatus: 'Completed',
    legalTransferStatus: 'Legally Effective',
    settlementStatus: 'Verified by BoldFi',
    drrUpdateStatus: 'Authoritative Updated',
    digitalStateStatus: 'TSAS Synced',
    awardDate: '2026-11-29',
    targetCloseDate: '2026-12-21',
    slaStatus: 'On track',
    assignedOwner: 'T. Balogun',
  },
];

export const LIQUIDATION_STATUSES = [
  'Open',
  'Preview',
  'Eligible Only',
  'Diligence Open',
  'Clarification Window',
  'Closing Soon',
  'Auction Live',
  'Bidding Paused',
  'Under Evaluation',
  'Award Pending',
  'Awarded',
  'Buyback Eligible',
  'Withdrawn',
  'No Sale',
  'Execution Pending',
  'Closed',
] as const;

export type OpportunityStatus = (typeof LIQUIDATION_STATUSES)[number];

export function TransactionContextStrip({
  selectedTxId,
  onTxChange,
  navigate,
  extra,
}: {
  selectedTxId: string;
  onTxChange: (txId: string) => void;
  navigate?: (path: string) => void;
  extra?: React.ReactNode;
}) {
  const tx =
    EXECUTION_TRANSACTIONS.find(t => t.transactionId === selectedTxId) ??
    EXECUTION_TRANSACTIONS[0];

  return (
    <ModuleScopeStrip>
      <div className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2.5">
            <Select value={tx.transactionId} onValueChange={onTxChange}>
              <SelectTrigger className="h-9 w-80 bg-background/85 text-xs font-medium">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {EXECUTION_TRANSACTIONS.map(t => (
                  <SelectItem key={t.transactionId} value={t.transactionId} className="text-xs">
                    {t.transactionId} · {t.debtor} ({t.jurisdiction})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <StatusPill status={tx.executionStatus} />
            <StatusPill status={tx.slaStatus} />
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {navigate && (
              <>
                <Button
                  size="xs"
                  variant="outline"
                  className="h-7 gap-1 bg-background/70 text-[11px]"
                  onClick={() => navigate('/receivable-drr')}
                >
                  DRR {tx.drrId} ({tx.drrVersion}) <ExternalLink className="size-3" />
                </Button>
                <Button
                  size="xs"
                  variant="outline"
                  className="h-7 gap-1 bg-background/70 text-[11px]"
                  onClick={() => navigate('/recovery-cases')}
                >
                  Case {tx.caseId} <ExternalLink className="size-3" />
                </Button>
              </>
            )}
            {extra}
          </div>
        </div>

        {/* Core Transaction Identity Row */}
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6">
          <div className="rounded-xl border border-border/60 bg-background/55 px-3 py-2 text-xs">
            <p className="text-[10px] font-semibold tracking-[0.06em] text-muted-foreground uppercase">Source Ref</p>
            <p className="mt-0.5 truncate font-mono font-semibold text-primary">
              {tx.opportunityId} · {tx.auctionOrBufferRef}
            </p>
          </div>
          <div className="rounded-xl border border-border/60 bg-background/55 px-3 py-2 text-xs">
            <p className="text-[10px] font-semibold tracking-[0.06em] text-muted-foreground uppercase">Mandate</p>
            <p className="mt-0.5 truncate font-mono font-semibold">{tx.mandateId}</p>
          </div>
          <div className="rounded-xl border border-border/60 bg-background/55 px-3 py-2 text-xs">
            <p className="text-[10px] font-semibold tracking-[0.06em] text-muted-foreground uppercase">Transaction Type</p>
            <p className="mt-0.5 truncate font-medium">{tx.transactionType}</p>
          </div>
          <div className="rounded-xl border border-border/60 bg-background/55 px-3 py-2 text-xs">
            <p className="text-[10px] font-semibold tracking-[0.06em] text-muted-foreground uppercase">Value ({tx.currency})</p>
            <p className="mt-0.5 font-semibold text-primary tabular-nums">{formatUsd(tx.amountUsd)}</p>
          </div>
          <div className="rounded-xl border border-border/60 bg-background/55 px-3 py-2 text-xs">
            <p className="text-[10px] font-semibold tracking-[0.06em] text-muted-foreground uppercase">Transferor → Transferee</p>
            <p className="mt-0.5 truncate font-medium" title={`${tx.transferor} → ${tx.transferee}`}>
              {tx.transferor.split(' ')[0]} → {tx.transferee.split(' ')[0]}
            </p>
          </div>
          <div className="rounded-xl border border-border/60 bg-background/55 px-3 py-2 text-xs">
            <p className="text-[10px] font-semibold tracking-[0.06em] text-muted-foreground uppercase">Assigned Lead</p>
            <p className="mt-0.5 flex items-center gap-1 truncate font-medium">
              <ShieldCheck className="size-3 shrink-0 text-success" />
              {tx.assignedOwner}
            </p>
          </div>
        </div>

        {/* Separated Authority State Strip */}
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          <div className="flex items-center justify-between gap-2 rounded-lg border border-border/50 bg-background/40 px-2.5 py-1.5 text-[11px]">
            <span className="text-muted-foreground">Legal Transfer</span>
            <StatusPill status={tx.legalTransferStatus} />
          </div>
          <div className="flex items-center justify-between gap-2 rounded-lg border border-border/50 bg-background/40 px-2.5 py-1.5 text-[11px]">
            <span className="text-muted-foreground">Settlement</span>
            <StatusPill status={tx.settlementStatus} />
          </div>
          <div className="flex items-center justify-between gap-2 rounded-lg border border-border/50 bg-background/40 px-2.5 py-1.5 text-[11px]">
            <span className="text-muted-foreground">DRR Authority</span>
            <StatusPill status={tx.drrUpdateStatus} />
          </div>
          <div className="flex items-center justify-between gap-2 rounded-lg border border-border/50 bg-background/40 px-2.5 py-1.5 text-[11px]">
            <span className="text-muted-foreground">Digital / TSAS</span>
            <StatusPill status={tx.digitalStateStatus} />
          </div>
        </div>
      </div>
    </ModuleScopeStrip>
  );
}
