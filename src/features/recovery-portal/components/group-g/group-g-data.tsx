import { ExternalLink, ShieldCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import type { RoleId } from '../../governance';
import { ModuleScopeStrip, StatusPill } from '../kit';

export function canManageCompliance(role?: RoleId): boolean {
  return (
    role === 'partner-admin' ||
    role === 'compliance-officer' ||
    role === 'ops-manager' ||
    !role
  );
}

export function canSubmitDispute(role?: RoleId): boolean {
  return role !== 'reporting-analyst';
}

export function GovernanceBanner({
  label = 'Risk, Compliance & Performance · Monitoring Active',
  navigate,
}: {
  label?: string;
  navigate?: (path: string) => void;
}) {
  return (
    <ModuleScopeStrip>
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex flex-wrap items-center gap-2">
          <ShieldCheck className="size-4 text-success" />
          <span className="font-semibold text-foreground">{label}</span>
          <StatusPill status="Official Scorecards BoldFi-Controlled" tone="info" />
          <StatusPill status="Audit Records Immutable" tone="success" />
        </div>
        {navigate && (
          <div className="flex flex-wrap items-center gap-1.5">
            <Button size="xs" variant="outline" className="h-7 gap-1 bg-background/70 text-[11px]" onClick={() => navigate('/compliance-audit')}>
              Obligations <ExternalLink className="size-3" />
            </Button>
            <Button size="xs" variant="outline" className="h-7 gap-1 bg-background/70 text-[11px]" onClick={() => navigate('/disputes-exceptions')}>
              Exceptions Queue <ExternalLink className="size-3" />
            </Button>
          </div>
        )}
      </div>
    </ModuleScopeStrip>
  );
}

export const GROUP_G_TREND = [
  { month: 'Jul', recoveryPct: 24.1, slaPct: 91.5, disputes: 6 },
  { month: 'Aug', recoveryPct: 25.4, slaPct: 92.2, disputes: 5 },
  { month: 'Sep', recoveryPct: 26.8, slaPct: 93.0, disputes: 7 },
  { month: 'Oct', recoveryPct: 27.5, slaPct: 93.6, disputes: 4 },
  { month: 'Nov', recoveryPct: 28.0, slaPct: 93.9, disputes: 3 },
  { month: 'Dec', recoveryPct: 28.2, slaPct: 94.2, disputes: 4 },
];
