import { useState } from 'react';
import { Activity, AlertTriangle, Check, CheckCheck } from 'lucide-react';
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
import { cn } from '@/lib/utils';
import {
  RISK_INDICATORS,
  type ActivityItem,
  type ExceptionRecord,
} from './dov-data';

export function DovRiskSection({
  exceptions,
  onResolveException,
}: {
  exceptions: ExceptionRecord[];
  onResolveException: (id: string) => void;
}) {
  const [severity, setSeverity] = useState<'All' | 'Critical' | 'High' | 'Medium' | 'Low'>('All');
  const filtered =
    severity === 'All'
      ? exceptions
      : exceptions.filter(e => e.severity === severity);

  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-5">
        {RISK_INDICATORS.map(r => (
          <div key={r.label} className="glass-card flex items-center justify-between rounded-xl border px-3 py-2.5">
            <span className="truncate text-[11px] font-medium text-muted-foreground">{r.label}</span>
            <span className={cn('font-mono text-sm font-bold tabular-nums', r.tone === 'danger' && 'text-destructive', r.tone === 'warning' && 'text-warning')}>
              {r.count}
            </span>
          </div>
        ))}
      </div>

      <Card className="gap-0 overflow-hidden rounded-2xl border border-border/70 py-0">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/60 px-5 py-3.5">
          <div>
            <h3 className="text-sm font-semibold">Operational &amp; Compliance Exceptions</h3>
            <p className="text-xs text-muted-foreground">Filter by severity and initiate corrective resolution</p>
          </div>
          <div className="flex flex-wrap gap-1">
            {(['All', 'Critical', 'High', 'Medium', 'Low'] as const).map(sev => (
              <Button
                key={sev}
                size="xs"
                variant={severity === sev ? 'default' : 'outline'}
                onClick={() => setSeverity(sev)}
              >
                {sev}
              </Button>
            ))}
          </div>
        </div>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Exception / Case</TableHead>
                <TableHead>Type / Severity</TableHead>
                <TableHead>Description</TableHead>
                <TableHead>Assigned / Due</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map(ex => (
                <TableRow key={ex.id}>
                  <TableCell>
                    <p className="font-mono text-xs font-semibold text-primary">{ex.id}</p>
                    <p className="font-mono text-[10.5px] text-muted-foreground">{ex.caseId}</p>
                  </TableCell>
                  <TableCell>
                    <p className="text-xs font-medium">{ex.type}</p>
                    <Badge
                      variant="secondary"
                      className={cn(
                        'mt-0.5 rounded-full text-[9.5px]',
                        ex.severity === 'Critical' && 'bg-destructive/15 text-destructive',
                        ex.severity === 'High' && 'bg-warning/15 text-warning',
                        ex.severity === 'Medium' && 'bg-primary/10 text-primary',
                      )}
                    >
                      {ex.severity}
                    </Badge>
                  </TableCell>
                  <TableCell className="max-w-xs text-xs">
                    <p className="font-medium text-foreground">{ex.description}</p>
                    <p className="text-[10.5px] text-muted-foreground">{ex.resolution}</p>
                  </TableCell>
                  <TableCell className="text-xs">
                    <p>{ex.assignedTo}</p>
                    <p className="text-[10.5px] text-muted-foreground tabular-nums">Due {ex.dueDate}</p>
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline" className={cn('text-[10px]', ex.status === 'Resolved' && 'border-success/40 text-success')}>
                      {ex.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    {ex.status !== 'Resolved' && ex.status !== 'Closed' ? (
                      <Button size="xs" variant="outline" onClick={() => onResolveException(ex.id)}>
                        Mark Resolved
                      </Button>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-[11px] text-success">
                        <Check className="size-3" /> Resolved
                      </span>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </Card>
    </div>
  );
}

/* ── DOV-12: Activity Feed & Notifications ───────────────────────────────── */
export function DovActivitySection({
  activities,
  onMarkRead,
  onMarkAllRead,
  navigate,
}: {
  activities: ActivityItem[];
  onMarkRead: (id: string) => void;
  onMarkAllRead: () => void;
  navigate: (path: string) => void;
}) {
  const [filter, setFilter] = useState<'all' | 'unread' | 'action'>('all');
  const filtered = activities.filter(a => {
    if (filter === 'unread') return !a.read;
    if (filter === 'action') return a.actionRequired;
    return true;
  });

  const unreadCount = activities.filter(a => !a.read).length;

  return (
    <Card className="gap-0 overflow-hidden rounded-2xl border border-border/70 py-0">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/60 px-5 py-3.5">
        <div>
          <h3 className="text-sm font-semibold">Activity &amp; Notifications</h3>
          <p className="text-xs text-muted-foreground">
            {unreadCount} unread · All events attributed to authorised user or domain service
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          {(['all', 'unread', 'action'] as const).map(mode => (
            <Button
              key={mode}
              size="xs"
              variant={filter === mode ? 'default' : 'outline'}
              onClick={() => setFilter(mode)}
            >
              {mode === 'all' ? 'All' : mode === 'unread' ? 'Unread' : 'Action Required'}
            </Button>
          ))}
          {unreadCount > 0 && (
            <Button size="xs" variant="ghost" onClick={onMarkAllRead} className="gap-1">
              <CheckCheck className="size-3.5" /> Mark all read
            </Button>
          )}
        </div>
      </div>

      <ul className="divide-y divide-border/50">
        {filtered.length === 0 ? (
          <li className="py-10 text-center text-xs text-muted-foreground">
            No notifications match this filter.
          </li>
        ) : (
          filtered.map(act => (
            <li
              key={act.id}
              className={cn(
                'flex flex-wrap items-start gap-3 px-5 py-3.5 transition-colors hover:bg-muted/30',
                !act.read && 'bg-primary/[0.03]',
              )}
            >
              <span
                className={cn(
                  'mt-0.5 grid size-7 shrink-0 place-items-center rounded-lg',
                  act.priority === 'Critical'
                    ? 'bg-destructive/10 text-destructive'
                    : act.priority === 'High'
                      ? 'bg-warning/10 text-warning'
                      : 'bg-primary/10 text-primary',
                )}
              >
                {act.actionRequired ? <AlertTriangle className="size-3.5" /> : <Activity className="size-3.5" />}
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  {!act.read && <span className="size-1.5 rounded-full bg-primary" />}
                  <span className="text-xs font-semibold text-foreground">{act.type}</span>
                  <span className="font-mono text-[10px] text-muted-foreground">{act.id}</span>
                  {act.actionRequired && (
                    <Badge variant="secondary" className="rounded-full bg-warning/10 text-[9.5px] text-warning">
                      Action required
                    </Badge>
                  )}
                </div>
                <p className="mt-0.5 text-xs text-muted-foreground">{act.description}</p>
                <p className="mt-1 text-[10.5px] text-muted-foreground">
                  {act.initiatedBy} · {act.timestamp}
                  {act.caseId ? ` · ${act.caseId}` : ''}
                  {act.mandateId ? ` · ${act.mandateId}` : ''}
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-1.5">
                {!act.read && (
                  <Button size="xs" variant="ghost" onClick={() => onMarkRead(act.id)}>
                    Mark read
                  </Button>
                )}
                <Button size="xs" variant="outline" onClick={() => navigate(act.deepLink)}>
                  Open
                </Button>
              </div>
            </li>
          ))
        )}
      </ul>
    </Card>
  );
}
