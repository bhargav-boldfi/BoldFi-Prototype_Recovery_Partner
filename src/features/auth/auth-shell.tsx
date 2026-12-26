import type { ReactNode } from 'react';
import {
  AnimatePresence,
  LayoutGroup,
  motion,
  useReducedMotion,
  type Variants,
} from 'framer-motion';
import { Gavel, Globe2, Landmark, ShieldCheck } from 'lucide-react';
import { cn } from '@/lib/utils';

export type AuthMode = 'signin' | 'signup';

const EASE = [0.22, 1, 0.36, 1] as const;

const PANEL_TRANSITION = {
  type: 'tween' as const,
  duration: 0.34,
  ease: EASE,
};

const asideContainer: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.07, delayChildren: 0.1 } },
};

const asideItem: Variants = {
  hidden: { opacity: 0, y: 12 },
  show: { opacity: 1, y: 0, transition: { duration: 0.42, ease: EASE } },
};

const values = [
  {
    icon: ShieldCheck,
    title: 'Mandate-Scoped Authority',
    text: 'Every action bounded by approved legal mandate & jurisdiction',
  },
  {
    icon: Gavel,
    title: 'End-to-End Enforcement',
    text: 'Investigation, field recovery, legal notices & liquidation bids',
  },
  {
    icon: Landmark,
    title: 'Verified Proceeds Control',
    text: 'Treasury-verified reconciliation, commissions & payout rails',
  },
  {
    icon: Globe2,
    title: 'Multi-Market Coverage',
    text: 'Licensed operations across East & West Africa corridors',
  },
];

export function AuthSplitShell({
  mode,
  routeKey,
  asideImageSrc,
  headerRight,
  footer,
  children,
}: {
  mode: AuthMode;
  routeKey: string;
  asideImageSrc?: string;
  headerRight?: ReactNode;
  footer?: ReactNode;
  children: ReactNode;
}) {
  const reduceMotion = useReducedMotion();
  const isSignUp = mode === 'signup';
  const transition = reduceMotion ? { duration: 0 } : PANEL_TRANSITION;

  return (
    <LayoutGroup id="boldfi-recovery-auth-shell">
      <main className="relative isolate min-h-svh overflow-x-clip bg-[linear-gradient(135deg,#f4f8ff_0%,#e8f2ff_38%,#f1efff_72%,#eaf9f6_100%)] p-2.5 font-sans text-foreground antialiased sm:p-4 lg:p-5 dark:bg-[linear-gradient(135deg,#060b16_0%,#09152b_46%,#11122a_78%,#071b24_100%)]">
        {/* Ambient multi-hue glass backdrop matching originator & dashboard */}
        <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
          <div className="glass-orb-a absolute -left-48 -top-64 size-[760px] rounded-full bg-[#3b82f6]/[0.16] blur-[140px] dark:bg-[#3b82f6]/[0.20]" />
          <div className="glass-orb-b absolute right-[-220px] top-[6%] size-[640px] rounded-full bg-[#8b5cf6]/[0.13] blur-[140px] dark:bg-[#8b5cf6]/[0.16]" />
          <div className="glass-orb-a absolute -bottom-56 left-[28%] size-[620px] rounded-full bg-[#06b6d4]/[0.12] blur-[140px] dark:bg-[#06b6d4]/[0.14]" />
          <div className="glass-orb-b absolute bottom-[8%] right-[12%] size-[420px] rounded-full bg-[#10b981]/[0.08] blur-[120px] dark:bg-[#10b981]/[0.10]" />
          <div className="absolute inset-0 opacity-[0.04] [background-image:radial-gradient(#265187_0.75px,transparent_0.75px)] [background-size:20px_20px] dark:opacity-[0.03]" />
        </div>

        <div
          className={cn(
            'grid min-h-[calc(100svh-20px)] gap-3 sm:min-h-[calc(100svh-32px)] lg:min-h-[calc(100svh-40px)] lg:gap-4',
            isSignUp
              ? 'lg:grid-cols-[minmax(0,1.08fr)_minmax(0,0.92fr)]'
              : 'lg:grid-cols-[minmax(0,0.92fr)_minmax(0,1.08fr)]',
          )}
        >
          {/* Frosted Glass Form Surface — Left on /sign-in, Right on /sign-up */}
          <motion.section
            layout={reduceMotion ? false : 'position'}
            layoutId="boldfi-rcp-auth-form-panel"
            transition={transition}
            className={cn(
              'glass-panel relative isolate flex flex-col rounded-[22px] border border-white/80',
              'px-6 py-5 sm:px-9 sm:py-6 lg:rounded-[26px] xl:px-11',
              'dark:border-white/[0.11]',
              isSignUp ? 'lg:order-2' : 'lg:order-1',
            )}
          >
            <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/95 to-transparent dark:via-white/25" />
            <div
              aria-hidden="true"
              className={cn(
                'pointer-events-none absolute -top-20 -z-10 size-72 rounded-full bg-primary/[0.10] blur-3xl dark:bg-primary/[0.16]',
                isSignUp ? '-right-16' : '-left-16',
              )}
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-24 left-1/4 -z-10 size-56 rounded-full bg-cyan-400/[0.09] blur-3xl dark:bg-cyan-400/[0.11]"
            />

            <header className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <img
                  src={`${import.meta.env.BASE_URL}boldfi-mark.png`}
                  alt=""
                  className="size-8 object-contain"
                  onError={event => {
                    event.currentTarget.style.display = 'none';
                  }}
                />
                <div>
                  <span className="font-display text-lg font-bold tracking-tight text-foreground">
                    BoldFi<span className="ml-0.5 align-top text-[9px] text-muted-foreground">™</span>
                  </span>
                  <p className="-mt-1 text-[9px] font-bold uppercase tracking-[0.15em] text-primary">
                    Recovery Partner
                  </p>
                </div>
              </div>

              {headerRight ?? (
                <span className="inline-flex items-center gap-2 rounded-full border border-white/75 bg-white/60 px-3 py-1.5 text-[11px] font-medium text-muted-foreground shadow-[inset_0_1px_0_rgba(255,255,255,0.85)] backdrop-blur-md dark:border-white/[0.12] dark:bg-white/[0.05] dark:shadow-none">
                  <span className="relative flex size-2">
                    <span className="absolute inline-flex size-full animate-ping rounded-full bg-success opacity-40" />
                    <span className="relative inline-flex size-2 rounded-full bg-success" />
                  </span>
                  TLS 1.3 · Verified Partner
                </span>
              )}
            </header>

            <div className="flex flex-1 items-center justify-center py-3 sm:py-4">
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={routeKey}
                  initial={reduceMotion ? false : { opacity: 0, x: isSignUp ? 18 : -18 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={reduceMotion ? undefined : { opacity: 0, x: isSignUp ? -14 : 14 }}
                  transition={reduceMotion ? { duration: 0 } : { duration: 0.22, ease: EASE }}
                  className="w-full max-w-[460px]"
                >
                  {children}
                </motion.div>
              </AnimatePresence>
            </div>

            {footer && (
              <footer className="pt-2">
                <div className="mx-auto w-full max-w-[460px]">{footer}</div>
              </footer>
            )}
          </motion.section>

          {/* Brand Showcase Panel — Right on /sign-in, Left on /sign-up */}
          <motion.aside
            layout={reduceMotion ? false : 'position'}
            layoutId="boldfi-rcp-auth-brand-panel"
            transition={transition}
            aria-label="About BoldFi Recovery Partner Portal"
            className={cn(
              'relative isolate hidden overflow-hidden rounded-[26px] border border-white/25 bg-[#041C4B] text-white shadow-[0_26px_64px_-24px_rgba(4,28,75,0.48),inset_0_1px_0_rgba(255,255,255,0.22)] lg:sticky lg:top-5 lg:flex lg:h-[calc(100svh-40px)]',
              isSignUp ? 'lg:order-1' : 'lg:order-2',
            )}
          >
            <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 z-10 h-px bg-gradient-to-r from-transparent via-white/45 to-transparent" />
            {asideImageSrc ? (
              /\.(mp4|webm|ogg)(?:$|[?#])/i.test(asideImageSrc) ? (
                <video
                  src={asideImageSrc}
                  poster={`${import.meta.env.BASE_URL}Glassy%20Blue%20Ribbon%20Flow.png`}
                  autoPlay
                  loop
                  muted
                  playsInline
                  preload="metadata"
                  aria-hidden="true"
                  className="absolute inset-0 -z-20 size-full object-cover opacity-55"
                />
              ) : (
                <img
                  src={asideImageSrc}
                  alt=""
                  className="absolute inset-0 -z-20 size-full object-cover opacity-55"
                />
              )
            ) : (
              <img
                src={`${import.meta.env.BASE_URL}Glassy%20Blue%20Ribbon%20Flow.png`}
                alt=""
                aria-hidden="true"
                className="absolute inset-0 -z-20 size-full object-cover opacity-60"
              />
            )}

            <div
              aria-hidden="true"
              className="absolute inset-0 -z-10 bg-gradient-to-t from-[#031333]/95 via-[#041C4B]/70 to-[#0052FF]/22"
            />
            <div
              aria-hidden="true"
              className={cn(
                'pointer-events-none absolute inset-0 -z-10',
                isSignUp
                  ? 'bg-[radial-gradient(ellipse_at_20%_15%,rgba(0,168,255,0.26),transparent_55%)]'
                  : 'bg-[radial-gradient(ellipse_at_80%_15%,rgba(0,168,255,0.26),transparent_55%)]',
              )}
            />

            <motion.div
              variants={asideContainer}
              initial={reduceMotion ? false : 'hidden'}
              animate="show"
              className="flex w-full flex-col justify-between p-10 xl:p-14"
            >
              <motion.div variants={asideItem} className="flex items-center justify-between gap-4">
                <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/12 px-3 py-1.5 text-[10.5px] font-semibold uppercase tracking-[0.16em] text-[#C6E0FF] shadow-[inset_0_1px_0_rgba(255,255,255,0.2)] backdrop-blur-xl">
                  <span className="size-1.5 animate-pulse rounded-full bg-[#00E6B8]" aria-hidden="true" />
                  {isSignUp ? 'Partner Onboarding · Stage 1 of 3' : 'Collections & Enforcement Network'}
                </span>
                <span className="rounded-full border border-white/15 bg-white/[0.08] px-3 py-1 font-mono text-[11px] text-white/85 shadow-[inset_0_1px_0_rgba(255,255,255,0.14)] backdrop-blur-xl">
                  {isSignUp ? 'KYB & Licence Verified' : '99.98% Platform SLA'}
                </span>
              </motion.div>

              <div className="mt-auto flex flex-col gap-8">
                <motion.div variants={asideItem} className="max-w-xl space-y-4">
                  <h2 className="text-[38px] font-semibold leading-[1.08] tracking-tight xl:text-[48px]">
                    Resilient recovery,
                    <br />
                    verified outcomes<span className="text-[#00E6B8]">.</span>
                  </h2>

                  <p className="max-w-md text-[15px] leading-relaxed text-slate-200/90">
                    {isSignUp
                      ? 'Register your licensed recovery firm to receive mandates, manage field & legal enforcement, participate in liquidations, and reconcile commissions.'
                      : 'The institutional workspace for licensed debt recovery partners, mandate governance, legal enforcement, distressed asset liquidation, and proceeds reconciliation.'}
                  </p>

                  <div className="h-[3px] w-14 rounded-full bg-gradient-to-r from-[#0052FF] via-[#00A8FF] to-[#00E6B8]" />
                </motion.div>

                <motion.div
                  variants={asideItem}
                  className="grid grid-cols-2 gap-3.5 border-t border-white/15 pt-7"
                >
                  {values.map(({ icon: Icon, title, text }) => (
                    <div
                      key={title}
                      className="flex items-start gap-3 rounded-2xl border border-white/15 bg-white/[0.075] p-3.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.16)] backdrop-blur-xl transition-colors duration-200 hover:bg-white/[0.11]"
                    >
                      <span className="grid size-9 shrink-0 place-items-center rounded-xl border border-white/20 bg-white/12 shadow-[inset_0_1px_0_rgba(255,255,255,0.22)]">
                        <Icon className="size-4 text-[#8EC2FF]" strokeWidth={1.8} aria-hidden="true" />
                      </span>
                      <span className="flex min-w-0 flex-col gap-0.5">
                        <span className="text-xs font-semibold text-white">{title}</span>
                        <span className="text-[11px] leading-snug text-slate-200/85">{text}</span>
                      </span>
                    </div>
                  ))}
                </motion.div>
              </div>
            </motion.div>
          </motion.aside>
        </div>
      </main>
    </LayoutGroup>
  );
}
