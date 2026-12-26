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
import {
  CORE_CASES,
  MANDATE_REFS,
  formatUsd,
  type CoreCaseRef,
  type MandateScopeRef,
} from '../group-c/group-c-data';
import { ModuleScopeStrip, StatusPill } from '../kit';

export const GROUP_D_CASES = CORE_CASES;

export function getCaseAndMandate(caseId: string): {
  caseItem: CoreCaseRef;
  mandate: MandateScopeRef;
} {
  const caseItem = CORE_CASES.find(c => c.id === caseId) ?? CORE_CASES[0];
  const mandate =
    MANDATE_REFS.find(m => m.id === caseItem.mandateId) ?? MANDATE_REFS[0];
  return { caseItem, mandate };
}

export function canApproveSettlement(role?: RoleId): boolean {
  return role === 'partner-admin' || role === 'ops-manager';
}

export function canRequestLegal(role?: RoleId): boolean {
  return (
    role === 'partner-admin' ||
    role === 'ops-manager' ||
    role === 'case-manager' ||
    role === 'legal-officer' ||
    !role
  );
}

export function canAssignField(role?: RoleId): boolean {
  return (
    role === 'partner-admin' ||
    role === 'ops-manager' ||
    role === 'case-manager' ||
    !role
  );
}

export function CaseContextStrip({
  selectedCaseId,
  onCaseChange,
  navigate,
  extra,
}: {
  selectedCaseId: string;
  onCaseChange: (caseId: string) => void;
  navigate?: (path: string) => void;
  extra?: React.ReactNode;
}) {
  const { caseItem, mandate } = getCaseAndMandate(selectedCaseId);
  const netOutstanding =
    caseItem.principalUsd + caseItem.accruedUsd - caseItem.recoveredUsd;

  return (
    <ModuleScopeStrip>
      <div className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2.5">
            <Select value={selectedCaseId} onValueChange={onCaseChange}>
              <SelectTrigger className="h-9 w-72 bg-background/85 text-xs font-medium">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {CORE_CASES.map(c => (
                  <SelectItem key={c.id} value={c.id} className="text-xs">
                    {c.id} · {c.debtor} ({c.jurisdiction})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <StatusPill status={caseItem.stage} />
            <StatusPill status={caseItem.priority} />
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
                  DRR {caseItem.drrId} <ExternalLink className="size-3" />
                </Button>
                <Button
                  size="xs"
                  variant="outline"
                  className="h-7 gap-1 bg-background/70 text-[11px]"
                  onClick={() => navigate('/recovery-cases')}
                >
                  Case File <ExternalLink className="size-3" />
                </Button>
              </>
            )}
            {extra}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6">
          <div className="rounded-xl border border-border/60 bg-background/55 px-3 py-2 text-xs">
            <p className="text-[10px] font-semibold tracking-[0.06em] text-muted-foreground uppercase">Originator</p>
            <p className="mt-0.5 truncate font-medium">{caseItem.originator}</p>
          </div>
          <div className="rounded-xl border border-border/60 bg-background/55 px-3 py-2 text-xs">
            <p className="text-[10px] font-semibold tracking-[0.06em] text-muted-foreground uppercase">Mandate</p>
            <p className="mt-0.5 truncate font-mono font-semibold text-primary">
              {mandate.id}
            </p>
          </div>
          <div className="rounded-xl border border-border/60 bg-background/55 px-3 py-2 text-xs">
            <p className="text-[10px] font-semibold tracking-[0.06em] text-muted-foreground uppercase">Claim Snapshot</p>
            <p className="mt-0.5 font-semibold tabular-nums">
              {formatUsd(caseItem.principalUsd + caseItem.accruedUsd)}
            </p>
          </div>
          <div className="rounded-xl border border-border/60 bg-background/55 px-3 py-2 text-xs">
            <p className="text-[10px] font-semibold tracking-[0.06em] text-muted-foreground uppercase">Outstanding</p>
            <p className="mt-0.5 font-semibold text-primary tabular-nums">
              {formatUsd(netOutstanding)}
            </p>
          </div>
          <div className="rounded-xl border border-border/60 bg-background/55 px-3 py-2 text-xs">
            <p className="text-[10px] font-semibold tracking-[0.06em] text-muted-foreground uppercase">Assigned Officer</p>
            <p className="mt-0.5 truncate font-medium">{caseItem.primaryManager}</p>
          </div>
          <div className="rounded-xl border border-border/60 bg-background/55 px-3 py-2 text-xs">
            <p className="text-[10px] font-semibold tracking-[0.06em] text-muted-foreground uppercase">Partner</p>
            <p className="mt-0.5 flex items-center gap-1 truncate font-medium">
              <ShieldCheck className="size-3 shrink-0 text-success" />
              Apex Recovery
            </p>
          </div>
        </div>
      </div>
    </ModuleScopeStrip>
  );
}
