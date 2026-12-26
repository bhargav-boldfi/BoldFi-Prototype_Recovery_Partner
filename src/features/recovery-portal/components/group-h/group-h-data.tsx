import { ExternalLink, ShieldCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import type { RoleId } from '../../governance';
import { ModuleScopeStrip, StatusPill } from '../kit';

export const PARTNER_ORG = {
  partnerId: 'PRT-KE-00482',
  legalName: 'Apex Recovery Partners Ltd',
  tradingName: 'Apex Recovery East & West Africa',
  regNumber: 'PVT-2019-08421',
  entityType: 'Private Company Limited by Shares',
  incorporationDate: '14 Mar 2019',
  primaryJurisdiction: 'Kenya (KE)',
  status: 'Verified Partner',
} as const;

export const STAFF_DIRECTORY_NAMES = [
  'S. Wanjiku',
  'T. Balogun',
  'K. Mensah',
  'L. Njoroge',
  'D. Ochieng',
  'A. Kamara',
  'R. Adebayo',
  'E. Owusu',
] as const;

export const MANDATE_REFS = [
  'MND-KE-041',
  'MND-NG-019',
  'MND-GH-012',
  'MND-TZ-015',
] as const;

export function canAdminOrg(role?: RoleId): boolean {
  return role === 'partner-admin' || role === 'ops-manager' || !role;
}

export function canApprovePrivileged(role?: RoleId): boolean {
  return role === 'partner-admin' || role === 'compliance-officer';
}

export function canManageBilling(role?: RoleId): boolean {
  return role === 'partner-admin' || role === 'finance-officer' || !role;
}

export function canManageApi(role?: RoleId): boolean {
  return role === 'partner-admin' || role === 'compliance-officer' || !role;
}

export function downloadCsv(filename: string, headers: string[], rows: (string | number)[][]) {
  const esc = (v: string | number) => {
    const s = String(v);
    return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  const csv = [headers.map(esc).join(','), ...rows.map(r => r.map(esc).join(','))].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function AdminControlBanner({
  label = 'Administration & Intelligence · Tenant Control Plane',
  extraNotice,
  navigate,
}: {
  label?: string;
  extraNotice?: string;
  navigate?: (path: string) => void;
}) {
  return (
    <ModuleScopeStrip>
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex flex-wrap items-center gap-2">
          <ShieldCheck className="size-4 text-primary" />
          <span className="font-semibold text-foreground">{label}</span>
          <StatusPill status="Tenant Isolated" tone="info" />
          <StatusPill status="Audit Logged" tone="success" />
          {extraNotice && <StatusPill status={extraNotice} tone="warning" />}
        </div>
        {navigate && (
          <div className="flex flex-wrap items-center gap-1.5">
            <Button
              size="xs"
              variant="outline"
              className="h-7 gap-1 bg-background/70 text-[11px]"
              onClick={() => navigate('/organisation-settings')}
            >
              Org Profile <ExternalLink className="size-3" />
            </Button>
            <Button
              size="xs"
              variant="outline"
              className="h-7 gap-1 bg-background/70 text-[11px]"
              onClick={() => navigate('/user-access-management')}
            >
              Access & Roles <ExternalLink className="size-3" />
            </Button>
            <Button
              size="xs"
              variant="outline"
              className="h-7 gap-1 bg-background/70 text-[11px]"
              onClick={() => navigate('/api-configuration-support')}
            >
              API & Support <ExternalLink className="size-3" />
            </Button>
          </div>
        )}
      </div>
    </ModuleScopeStrip>
  );
}

export const PLATFORM_ACTIVITY_TREND = [
  { month: 'Jul', apiCallsK: 142, notifications: 1840, exports: 31 },
  { month: 'Aug', apiCallsK: 168, notifications: 2015, exports: 36 },
  { month: 'Sep', apiCallsK: 194, notifications: 2290, exports: 41 },
  { month: 'Oct', apiCallsK: 215, notifications: 2430, exports: 39 },
  { month: 'Nov', apiCallsK: 248, notifications: 2680, exports: 44 },
  { month: 'Dec', apiCallsK: 276, notifications: 2812, exports: 47 },
];
