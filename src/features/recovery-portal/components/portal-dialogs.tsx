import { AlertTriangle, Building2, ShieldCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { PARTNER_ROLES, findRole, type RoleId } from '../governance';
import { PRIORITY_ALERTS } from '../sample-data';

export function PortalDialogs({
  dialog,
  onClose,
  activeRole,
  onRoleChange,
  navigate,
}: {
  dialog: 'notifications' | 'account' | '';
  onClose: () => void;
  activeRole: RoleId;
  onRoleChange: (role: RoleId) => void;
  navigate: (path: string) => void;
}) {
  const role = findRole(activeRole);

  return (
    <>
      <Dialog
        open={dialog === 'notifications'}
        onOpenChange={open => !open && onClose()}
      >
        <DialogContent className="max-w-lg rounded-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-base">
              <AlertTriangle className="size-4 text-primary" />
              Operational Alerts &amp; Notifications
            </DialogTitle>
            <DialogDescription className="text-xs">
              Live mandate, deadline, auction and proceeds verification alerts.
            </DialogDescription>
          </DialogHeader>
          <div className="mt-2 flex flex-col gap-2">
            {PRIORITY_ALERTS.map(alert => (
              <div
                key={alert.id}
                className="flex items-start justify-between gap-3 rounded-xl border border-border/70 bg-background/70 p-3"
              >
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-foreground">
                    {alert.title}
                  </p>
                  <p className="mt-0.5 text-[11px] text-muted-foreground">
                    {alert.detail}
                  </p>
                </div>
                <Button
                  size="xs"
                  variant="outline"
                  onClick={() => {
                    onClose();
                    navigate(alert.targetPath);
                  }}
                >
                  Open
                </Button>
              </div>
            ))}
          </div>
          <div className="mt-2 flex justify-end">
            <Button
              size="sm"
              onClick={() => {
                onClose();
                navigate('/notifications-centre');
              }}
            >
              Open Notifications Centre
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog
        open={dialog === 'account'}
        onOpenChange={open => !open && onClose()}
      >
        <DialogContent className="max-w-md rounded-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-base">
              <Building2 className="size-4 text-primary" />
              Organization &amp; Role Profile
            </DialogTitle>
            <DialogDescription className="text-xs">
              Switch your active role view to review workspace visibility and permissions.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="rounded-xl border border-border/70 bg-muted/40 p-3 text-xs">
              <p className="font-semibold text-foreground">
                Apex Recovery Partners Ltd
              </p>
              <p className="mt-0.5 text-muted-foreground">
                Licensed Tier 1 Recovery Firm · Partner ID: RCP-BLF-001
              </p>
              <p className="mt-1 text-[11px] text-muted-foreground">
                Coverage: Kenya · Nigeria · Ghana · Zambia
              </p>
            </div>

            <div className="space-y-2">
              <label className="flex items-center gap-1.5 text-xs font-medium text-foreground">
                <ShieldCheck className="size-3.5 text-primary" />
                Active Role Perspective
              </label>
              <Select
                value={activeRole}
                onValueChange={val => onRoleChange(val as RoleId)}
              >
                <SelectTrigger className="w-full rounded-xl text-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {PARTNER_ROLES.map(item => (
                    <SelectItem key={item.id} value={item.id} className="text-xs">
                      {item.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <p className="text-[11px] leading-relaxed text-muted-foreground">
                {role.responsibilities}
              </p>
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <Button
              size="sm"
              variant="outline"
              onClick={() => {
                onClose();
                navigate('/organization-profile');
              }}
            >
              Organization Profile
            </Button>
            <Button size="sm" onClick={onClose}>
              Done
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
