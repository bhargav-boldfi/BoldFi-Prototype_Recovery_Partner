import type { ReactNode } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import type { LucideIcon } from 'lucide-react';
import { Check } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { cn } from '@/lib/utils';

export type Tone = 'success' | 'info' | 'warning' | 'danger' | 'neutral' | 'violet';

export const TAB_TRANSITION = {
  type: 'tween' as const,
  duration: 0.2,
  ease: [0.22, 1, 0.36, 1] as const,
};

export const EASE = [0.22, 1, 0.36, 1] as const;

export const OVERVIEW_UI = {
  shell: 'flex min-w-0 flex-col gap-0',
  hero: 'glass-panel relative overflow-hidden rounded-t-[22px] rounded-b-none border border-b-0 border-white/80 p-5 dark:border-white/[0.11]',
  heroStandalone: 'glass-panel relative overflow-hidden rounded-[22px] border border-white/80 p-5 dark:border-white/[0.11]',
  heroTitle: 'text-xl font-semibold tracking-[-0.025em] text-foreground sm:text-[22px]',
  heroDesc: 'max-w-2xl text-xs leading-relaxed text-muted-foreground',
  heroNotice: 'relative mt-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/75 bg-white/60 px-3.5 py-2.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.85)] backdrop-blur-md dark:border-white/[0.10] dark:bg-white/[0.05]',
  scopeBar: 'glass-card relative overflow-hidden rounded-none border-x border-b border-t-0 border-white/75 px-0 dark:border-white/[0.095]',
  scopeAccent: 'absolute inset-y-0 left-0 w-1 bg-gradient-to-b from-primary/80 via-primary/35 to-transparent',
  kpiStrip: 'grid gap-3 p-4 pl-5 sm:grid-cols-2 lg:grid-cols-4',
  tabsShell: 'gap-0 rounded-b-[22px] border border-t-0 border-white/80 bg-white/48 px-3 pb-3 shadow-[0_22px_54px_-28px_rgba(15,23,42,0.26),inset_0_1px_0_rgba(255,255,255,0.85)] backdrop-blur-2xl saturate-[175%] dark:border-white/[0.10] dark:bg-[#0d1728]/58 dark:shadow-[0_24px_56px_-28px_rgba(0,0,0,0.74),inset_0_1px_0_rgba(255,255,255,0.10)]',
  tabsBarWrap: 'sidenav-scroll overflow-x-auto border-b border-border/50 px-1 py-2',
  tabsList: 'overview-tablist flex h-auto w-max min-w-full items-center justify-start gap-1 rounded-lg bg-transparent p-0',
  tabTrigger: 'relative inline-flex h-10 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl border-0 px-4 text-xs font-semibold tracking-[-0.01em] text-muted-foreground shadow-none transition-[color,background-color] duration-150 ease-out hover:bg-white/45 hover:text-foreground data-[state=active]:text-primary dark:hover:bg-white/[0.06]',
  tabPill: 'absolute inset-0 rounded-xl border border-primary/15 bg-gradient-to-b from-white/85 via-primary/[0.08] to-primary/[0.05] shadow-[0_8px_20px_-12px_rgba(0,82,255,0.42),inset_0_1px_0_rgba(255,255,255,0.9)] will-change-transform dark:from-primary/[0.22] dark:via-primary/[0.14] dark:to-primary/[0.08] dark:shadow-[0_8px_20px_-12px_rgba(102,163,255,0.45),inset_0_1px_0_rgba(255,255,255,0.14)]',
  tabBody: 'mt-4 flex flex-col gap-5 px-1 py-1 sm:px-2 sm:py-2',
} as const;

export const TONE_PILL: Record<Tone, string> = {
  success: 'bg-success/10 text-success ring-success/20',
  info: 'bg-primary/10 text-primary ring-primary/20',
  warning: 'bg-warning/10 text-warning ring-warning/20',
  danger: 'bg-destructive/10 text-destructive ring-destructive/20',
  neutral: 'bg-muted text-muted-foreground ring-border',
  violet: 'bg-chart-3/10 text-chart-3 ring-chart-3/20',
};

export function statusTone(status: string): Tone {
  const s = status.toLowerCase();
  if (/(active|approved|verified|completed|closed|on track|healthy|pass|settled|allocated|resolved|accepted|clear|compliant|enforceable|recovered|available|paid|eligible|ready|current)/.test(s)) {
    if (/(unverified|non-|dispute|not |partially|pending|expir|conditional|hold)/.test(s)) {
      if (/(partially|expir|conditional|pending|hold)/.test(s)) return 'warning';
      return 'danger';
    }
    return 'success';
  }
  if (/(critical|breach|reject|fail|suspend|terminate|overdue|escalat|dispute|write-off|unsuccessful|error|hostile|high risk|reversed|missing)/.test(s)) {
    return 'danger';
  }
  if (/(pending|review|due soon|expir|warning|attention|moderate|elevated|partial|conditional|hold|awaiting|unverified|draft|reassess|watch|at risk|near capacity)/.test(s)) {
    return 'warning';
  }
  if (/(legal|enforcement|restricted|litig|liquidation|compliance|special)/.test(s)) {
    return 'violet';
  }
  if (/(progress|investigat|strategy|new|open|assigned|sent|submitted|acknowledged|info|medium|standard|planning|negotiation)/.test(s)) {
    return 'info';
  }
  return 'neutral';
}

export function HeroAmbientGlow() {
  return (
    <>
      <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/95 to-transparent dark:via-white/25" aria-hidden />
      <div className="pointer-events-none absolute -top-20 -right-16 size-72 rounded-full bg-primary/[0.11] blur-3xl dark:bg-primary/[0.16]" aria-hidden />
      <div className="pointer-events-none absolute -bottom-24 left-1/4 size-56 rounded-full bg-cyan-400/[0.10] blur-3xl dark:bg-cyan-400/[0.12]" aria-hidden />
    </>
  );
}

export function ModuleScopeStrip({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn(OVERVIEW_UI.scopeBar, className)}>
      <div className={OVERVIEW_UI.scopeAccent} aria-hidden />
      <div className="min-w-0 p-4 pl-5">{children}</div>
    </div>
  );
}

export function StatusPill({
  status,
  tone,
  className,
}: {
  status: string;
  tone?: Tone;
  className?: string;
}) {
  return (
    <span
      className={cn(
        'inline-flex h-5 items-center gap-1.5 rounded-full px-2 text-[11px] font-medium whitespace-nowrap ring-1 ring-inset',
        TONE_PILL[tone ?? statusTone(status)],
        className,
      )}
    >
      <span aria-hidden className="size-1.5 rounded-full bg-current" />
      {status}
    </span>
  );
}

export function KpiTile({
  icon: Icon,
  label,
  value,
  note,
  tone = 'neutral',
  className,
  onClick,
}: {
  icon: LucideIcon;
  label: string;
  value: string | number;
  note?: string;
  tone?: Tone;
  className?: string;
  onClick?: () => void;
}) {
  const inner = (
    <>
      <div className="flex items-start justify-between gap-2.5">
        <p className="min-w-0 text-[10.5px] leading-tight font-semibold tracking-[0.09em] text-muted-foreground uppercase">
          {label}
        </p>
        <span className={cn('grid size-8 shrink-0 place-items-center rounded-xl ring-1 ring-inset', TONE_PILL[tone])}>
          <Icon className="size-4" aria-hidden />
        </span>
      </div>
      <div className="mt-3 min-w-0">
        <p className="truncate text-[22px] leading-7 font-semibold tracking-[-0.02em] text-foreground tabular-nums">
          {value}
        </p>
        {note && <p className="mt-1 truncate text-[11px] leading-4 text-muted-foreground">{note}</p>}
      </div>
    </>
  );

  const classes = cn(
    'glass-card flex h-full w-full flex-col justify-between gap-0 rounded-2xl p-4 text-left transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-[0_18px_40px_-22px_rgba(0,82,255,0.18),inset_0_1px_0_rgba(255,255,255,0.95)] dark:hover:shadow-[0_18px_40px_-22px_rgba(0,0,0,0.72),inset_0_1px_0_rgba(255,255,255,0.14)]',
    onClick && 'cursor-pointer',
    className,
  );

  if (onClick) {
    return (
      <button type="button" onClick={onClick} className={classes}>
        {inner}
      </button>
    );
  }
  return <Card className={classes}>{inner}</Card>;
}

export function PanelCard({
  icon: Icon,
  title,
  description,
  action,
  children,
  className,
  bodyClassName,
}: {
  icon?: LucideIcon;
  title: ReactNode;
  description?: ReactNode;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
  bodyClassName?: string;
}) {
  return (
    <Card
      className={cn(
        'glass-card gap-0 overflow-hidden rounded-2xl py-0 transition-all duration-200 hover:border-primary/20 hover:shadow-[0_16px_40px_-28px_rgba(15,23,42,0.30)]',
        className,
      )}
    >
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-border/70 px-4 py-3.5">
        <div className="flex min-w-0 items-start gap-3">
          {Icon && (
            <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary ring-1 ring-inset ring-primary/15">
              <Icon className="size-4" aria-hidden />
            </span>
          )}
          <div className="min-w-0">
            <h2 className="text-[15px] leading-5 font-semibold tracking-tight">{title}</h2>
            {description && <p className="mt-0.5 text-xs leading-4 text-muted-foreground">{description}</p>}
          </div>
        </div>
        {action && <div className="flex shrink-0 flex-wrap items-center gap-2">{action}</div>}
      </div>
      <div className={cn('min-w-0 p-4', bodyClassName)}>{children}</div>
    </Card>
  );
}

export function LifecycleStepper({ sequence, current }: { sequence: string[]; current?: string }) {
  const index = current ? sequence.indexOf(current) : -1;

  if (current && index === -1) {
    return (
      <div className="flex flex-wrap items-center gap-2 rounded-xl border border-border/70 bg-muted/40 px-3.5 py-3">
        <StatusPill status={current} />
        <span className="text-[11px] text-muted-foreground">Status sits outside standard sequential execution.</span>
      </div>
    );
  }

  return (
    <ol className="flex flex-col gap-0">
      {sequence.map((step, i) => {
        const done = index > -1 && i < index;
        const active = i === index;
        return (
          <li key={step} className="flex gap-3">
            <div className="flex flex-col items-center">
              <span
                className={cn(
                  'grid size-6 shrink-0 place-items-center rounded-full ring-1 ring-inset',
                  done && 'bg-success/10 text-success ring-success/20',
                  active && 'bg-primary/10 text-primary ring-primary/30',
                  !done && !active && 'bg-muted text-muted-foreground ring-border',
                )}
              >
                {done ? <Check className="size-3.5" aria-hidden /> : <span className="size-1.5 rounded-full bg-current" aria-hidden />}
              </span>
              {i < sequence.length - 1 && (
                <span className={cn('my-0.5 w-px flex-1', done ? 'bg-success/30' : 'bg-border')} aria-hidden />
              )}
            </div>
            <div className={cn('pb-4 text-xs', active ? 'font-semibold text-foreground' : 'text-muted-foreground')}>
              {step}
              {active && (
                <span className="ml-2 rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-medium text-primary ring-1 ring-inset ring-primary/20">
                  Current
                </span>
              )}
            </div>
          </li>
        );
      })}
    </ol>
  );
}

/**
 * Connected liquid-glass Hero header matching capital-provider's Overview /
 * Facilities / Risk Intelligence modules.
 */
export function ModuleHero({
  title,
  description,
  actions,
  notice,
  standalone = false,
}: {
  title: string;
  description: string;
  actions?: ReactNode;
  notice?: ReactNode;
  standalone?: boolean;
}) {
  return (
    <div className={standalone ? OVERVIEW_UI.heroStandalone : OVERVIEW_UI.hero}>
      <HeroAmbientGlow />
      <div className="relative flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="min-w-0 space-y-1.5">
          <h2 className={OVERVIEW_UI.heroTitle}>{title}</h2>
          <p className={OVERVIEW_UI.heroDesc}>{description}</p>
        </div>
        {actions && <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div>}
      </div>
      {notice && <div className={OVERVIEW_UI.heroNotice}>{notice}</div>}
    </div>
  );
}

export interface ModuleTabItem<T extends string = string> {
  id: T;
  label: string;
  icon?: LucideIcon;
}

/**
 * Animated pill tab bar styled identically to capital-provider's `overview-tablist`.
 */
export function ModuleTabBar<T extends string>({
  tabs,
  activeId,
  onChange,
  layoutId,
}: {
  tabs: readonly ModuleTabItem<T>[];
  activeId: T;
  onChange: (id: T) => void;
  layoutId: string;
}) {
  const reduced = useReducedMotion();
  return (
    <div className={OVERVIEW_UI.tabsBarWrap}>
      <div role="tablist" className={OVERVIEW_UI.tabsList}>
        {tabs.map(tab => {
          const Icon = tab.icon;
          const isActive = tab.id === activeId;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              data-state={isActive ? 'active' : 'inactive'}
              onClick={() => onChange(tab.id)}
              className={cn(
                OVERVIEW_UI.tabTrigger,
                isActive && 'text-primary',
              )}
            >
              {isActive && (
                <motion.span
                  layoutId={layoutId}
                  transition={reduced ? { duration: 0 } : TAB_TRANSITION}
                  className={OVERVIEW_UI.tabPill}
                />
              )}
              {Icon && <Icon className="relative z-10 size-3.5" aria-hidden />}
              <span className="relative z-10">{tab.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
