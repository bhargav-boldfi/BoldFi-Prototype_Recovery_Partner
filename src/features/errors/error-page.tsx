import { Component, type ErrorInfo, type ReactNode } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import {
  ArrowLeft,
  Compass,
  LockKeyhole,
  RefreshCw,
  ServerCrash,
  ShieldAlert,
  Wrench,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { cn } from '@/lib/utils';

export type HttpErrorStatus = 403 | 404 | 500 | 503;

const ERROR_CATALOG: Record<
  HttpErrorStatus,
  {
    code: string;
    eyebrow: string;
    title: string;
    description: string;
    icon: typeof Compass;
    tone: string;
  }
> = {
  404: {
    code: '404',
    eyebrow: 'ROUTE NOT FOUND',
    title: 'This Recovery Partner workspace page does not exist',
    description:
      'The requested route may have moved, expired, or been mistyped. Return to your primary portal entry or jump to a verified module below.',
    icon: Compass,
    tone: 'bg-[#0052FF]/10 text-[#0052FF] ring-[#0052FF]/20',
  },
  403: {
    code: '403',
    eyebrow: 'RESTRICTED MANDATE AUTHORITY',
    title: 'Access denied',
    description:
      'Your active role or mandate scope lacks authorization for this workspace. Switch role context or contact your Partner Administrator.',
    icon: ShieldAlert,
    tone: 'bg-warning/15 text-warning ring-warning/25',
  },
  500: {
    code: '500',
    eyebrow: 'INTERNAL WORKSPACE EXCEPTION',
    title: 'We encountered an unexpected application error',
    description:
      'No recovery case, DRR update, or proceeds declaration was modified. Retry rendering the workspace or return safely to the dashboard.',
    icon: ServerCrash,
    tone: 'bg-destructive/10 text-destructive ring-destructive/20',
  },
  503: {
    code: '503',
    eyebrow: 'MAINTENANCE WINDOW',
    title: 'Scheduled BoldFi recovery services maintenance',
    description:
      'LRMS, DRR synchronization, and settlement rails are temporarily paused for scheduled upgrades. Please retry in a few moments.',
    icon: Wrench,
    tone: 'bg-primary/10 text-primary ring-primary/20',
  },
};

export function ErrorPage({
  status = 404,
  requestedPath,
  authenticated,
  traceId,
  onNavigate,
  onRetry,
}: {
  status?: HttpErrorStatus;
  requestedPath?: string;
  authenticated?: boolean;
  traceId?: string;
  onNavigate: (path: string) => void;
  onRetry?: () => void;
}) {
  const reduceMotion = useReducedMotion();
  const meta = ERROR_CATALOG[status];
  const Icon = meta.icon;

  return (
    <div className="flex min-h-[calc(100svh-140px)] items-center justify-center px-4 py-10">
      <motion.div
        initial={reduceMotion ? false : { opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.28 }}
        className="w-full max-w-xl"
      >
        <Card className="relative overflow-hidden rounded-3xl border border-border/70 bg-card p-6 shadow-sm sm:p-8">
          <div
            className="pointer-events-none absolute -top-20 -right-20 size-52 rounded-full bg-primary/[0.06] blur-3xl"
            aria-hidden
          />

          <div className="relative flex flex-col gap-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <span
                  className={cn(
                    'grid size-12 place-items-center rounded-2xl ring-1 ring-inset',
                    meta.tone,
                  )}
                >
                  <Icon className="size-6" aria-hidden="true" />
                </span>
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-muted-foreground">
                    {meta.eyebrow}
                  </span>
                  <div className="flex items-baseline gap-2">
                    <span className="font-mono text-2xl font-bold tracking-tight text-foreground tabular-nums">
                      HTTP {meta.code}
                    </span>
                  </div>
                </div>
              </div>

              <span className="flex items-center gap-2 rounded-full border border-border/70 bg-muted/40 px-3 py-1 text-[11px] font-medium text-muted-foreground">
                <img
                  src={`${import.meta.env.BASE_URL}boldfi-mark.png`}
                  alt=""
                  className="size-4 object-contain"
                />
                Recovery Partner Portal
              </span>
            </div>

            <div className="space-y-2">
              <h1 className="text-xl font-semibold tracking-tight sm:text-2xl">
                {meta.title}
              </h1>
              <p className="text-xs leading-relaxed text-muted-foreground sm:text-sm">
                {meta.description}
              </p>
            </div>

            {(requestedPath || traceId) && (
              <div className="flex flex-wrap items-center gap-3 rounded-xl border border-border/70 bg-muted/30 px-3.5 py-2.5 font-mono text-[11px] text-muted-foreground">
                {requestedPath && (
                  <span className="truncate">
                    Path: <strong className="text-foreground">{requestedPath}</strong>
                  </span>
                )}
                {traceId && (
                  <span className="ml-auto">
                    Trace: <strong className="text-foreground">{traceId}</strong>
                  </span>
                )}
              </div>
            )}

            {status === 404 && authenticated && (
              <div className="grid gap-2 sm:grid-cols-2">
                {[
                  { label: 'Dashboard & Overview', path: '/dashboard' },
                  { label: 'Recovery Mandates', path: '/recovery-mandates' },
                  { label: 'Recovery Cases', path: '/recovery-cases' },
                  { label: 'Proceeds & Accounting', path: '/proceeds-accounting' },
                ].map(item => (
                  <button
                    key={item.path}
                    type="button"
                    onClick={() => onNavigate(item.path)}
                    className="flex items-center justify-between rounded-xl border border-border/70 bg-background px-3 py-2 text-left text-xs font-medium transition-colors hover:border-primary/40 hover:bg-muted/40"
                  >
                    <span>{item.label}</span>
                    <span className="font-mono text-[10px] text-primary">
                      {item.path}
                    </span>
                  </button>
                ))}
              </div>
            )}

            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              {authenticated ? (
                <Button
                  size="sm"
                  onClick={() => onNavigate('/dashboard')}
                  className="gap-1.5 bg-[#0052FF] text-white hover:bg-[#0047DB]"
                >
                  <ArrowLeft className="size-3.5" aria-hidden="true" />
                  Back to Recovery Dashboard
                </Button>
              ) : (
                <Button
                  size="sm"
                  onClick={() => onNavigate('/sign-in')}
                  className="gap-1.5 bg-[#0052FF] text-white hover:bg-[#0047DB]"
                >
                  <LockKeyhole className="size-3.5" aria-hidden="true" />
                  Go to Partner Sign In
                </Button>
              )}

              {onRetry && (
                <Button
                  size="sm"
                  variant="outline"
                  onClick={onRetry}
                  className="gap-1.5"
                >
                  <RefreshCw className="size-3.5" aria-hidden="true" />
                  Retry
                </Button>
              )}
            </div>
          </div>
        </Card>
      </motion.div>
    </div>
  );
}

interface BoundaryProps {
  children: ReactNode;
  onNavigate: (path: string) => void;
  authenticated: boolean;
}

interface BoundaryState {
  hasError: boolean;
  traceId: string;
}

export class PortalErrorBoundary extends Component<BoundaryProps, BoundaryState> {
  state: BoundaryState = {
    hasError: false,
    traceId: '',
  };

  static getDerivedStateFromError(): BoundaryState {
    return {
      hasError: true,
      traceId: `RCP-ERR-${Date.now().toString(36).toUpperCase()}`,
    };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('PortalErrorBoundary caught error:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <ErrorPage
          status={500}
          traceId={this.state.traceId}
          authenticated={this.props.authenticated}
          onNavigate={path => {
            this.setState({ hasError: false, traceId: '' });
            this.props.onNavigate(path);
          }}
          onRetry={() => this.setState({ hasError: false, traceId: '' })}
        />
      );
    }
    return this.props.children;
  }
}
