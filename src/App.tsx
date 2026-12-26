import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { BadgeCheck, CheckCircle2, ShieldCheck } from 'lucide-react';
import { toast } from 'sonner';

import {
  AppFooter,
  AppHeader,
  PageHeader,
  type HeaderSearchItem,
  type NavItem,
} from '@/components/layout';
import { Badge } from '@/components/ui/badge';
import { Toaster } from '@/components/ui/sonner';

import {
  AuthPortal,
  signOutPartnerSession,
  useAuthSession,
} from '@/features/auth';
import {
  ErrorPage,
  PortalErrorBoundary,
  type HttpErrorStatus,
} from '@/features/errors/error-page';
import {
  NAV_GROUPS,
  PortalDialogs,
  RECOVERY_MODULES,
  RecoveryPortal,
  findNavGroup,
  findRecoveryModule,
  findRole,
  parseRecoveryPath,
  type RoleId,
} from '@/features/recovery-portal';

const TOP_NAV_ITEMS: NavItem[] = NAV_GROUPS.map(group => ({
  title: group.navTitle,
  shortTitle: group.shortTitle,
  icon: group.icon,
  slug: group.defaultSlug,
  groupCode: group.code,
  moduleCount: RECOVERY_MODULES.filter(m => m.groupId === group.id).length,
}));

const SEARCH_ITEMS: HeaderSearchItem[] = RECOVERY_MODULES.map(mod => {
  const group = findNavGroup(mod.groupId);
  return {
    id: mod.slug,
    label: mod.title,
    meta: group.title,
    path: `/${mod.slug}`,
    keywords: `${mod.shortTitle} ${mod.description} ${mod.capabilities.join(' ')}`,
  };
});

const PAGE_TRANSITION = {
  initial: { opacity: 0, y: 8 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -5 },
};

const MOTION_TRANSITION = {
  duration: 0.28,
  ease: [0.22, 1, 0.36, 1] as const,
};

function getTimeBasedGreeting(name: string, now: Date = new Date()) {
  const hour = now.getHours();
  if (hour >= 5 && hour < 12) {
    return {
      title: `Good morning, ${name}`,
      description:
        'Start your recovery operations with a clear view of assigned mandates, overdue SLAs, and collection targets.',
    };
  }
  if (hour >= 12 && hour < 17) {
    return {
      title: `Good afternoon, ${name}`,
      description:
        'Track debtor engagements, field visits, legal enforcement deadlines, and proceeds awaiting reconciliation.',
    };
  }
  if (hour >= 17 && hour < 21) {
    return {
      title: `Good evening, ${name}`,
      description:
        'Review today’s recovery declarations, live auction windows, and operational exceptions across mandates.',
    };
  }
  return {
    title: `Welcome back, ${name}`,
    description:
      'Your Recovery Partner workspace is ready. Monitor mandates, cases, enforcement, liquidation, and proceeds.',
  };
}

function PartnerStatusBadges({ roleShort }: { roleShort: string }) {
  const badges = [
    { label: 'Partner Active', icon: CheckCircle2 },
    { label: 'KYB Verified', icon: BadgeCheck },
    { label: `Role: ${roleShort}`, icon: ShieldCheck },
  ];
  return (
    <div className="flex flex-wrap items-center gap-2" aria-label="Partner status">
      {badges.map(({ label, icon: Icon }) => (
        <Badge
          key={label}
          variant="secondary"
          className="h-7 gap-1.5 rounded-full border border-success/15 bg-success/[0.07] px-2.5 text-[10px] font-medium text-success"
        >
          <Icon className="size-3" aria-hidden="true" />
          {label}
        </Badge>
      ))}
    </div>
  );
}

function normalizePath(raw: string): string {
  const cleaned = raw.trim();
  if (!cleaned || cleaned === '/' || /^\/(sign-in|signin|login)\/?$/i.test(cleaned)) {
    return '/';
  }
  if (/^\/signup(\/.*)?$/i.test(cleaned)) return cleaned.replace(/^\/signup/i, '/sign-up');
  if (/^\/overview\/?$/i.test(cleaned)) return '/dashboard';
  return cleaned;
}

function readPath(): string {
  const direct = window.location.pathname.replace(/\/$/, '');
  const hash = window.location.hash.slice(1);
  if (hash) return normalizePath(hash);
  if (/^\/(?:sign-in|signin|login|sign-up|signup|403|404|500|503)(?:\/|$)/i.test(direct)) {
    return normalizePath(direct);
  }
  return '/';
}

function App() {
  const [path, setPath] = useState(readPath);
  const [query, setQuery] = useState('');
  const [dialog, setDialog] = useState<'notifications' | 'account' | ''>('');
  const [activeRole, setActiveRole] = useState<RoleId>('ops-manager');
  const [now, setNow] = useState(() => new Date());
  const authSession = useAuthSession();
  const shouldReduceMotion = useReducedMotion();

  useEffect(() => {
    const sync = () => setPath(readPath());
    window.addEventListener('hashchange', sync);
    window.addEventListener('popstate', sync);
    return () => {
      window.removeEventListener('hashchange', sync);
      window.removeEventListener('popstate', sync);
    };
  }, []);

  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 60_000);
    return () => window.clearInterval(id);
  }, []);

  const navigate = (next: string) => {
    const target = normalizePath(next.startsWith('/') ? next : `/${next}`);
    if (target === readPath()) return;
    if (target === '/') {
      const base = window.location.pathname.replace(/\/(sign-in|signin|login)\/?$/i, '/') || '/';
      window.history.pushState(null, '', base);
    } else {
      window.history.pushState(null, '', `#${target}`);
    }
    setPath(target);
  };

  const errorRouteCode: HttpErrorStatus | undefined =
    path === '/403' || path === '/unauthorized'
      ? 403
      : path === '/404'
        ? 404
        : path === '/500' || path === '/error'
          ? 500
          : path === '/503' || path === '/maintenance'
            ? 503
            : undefined;

  const isSignIn = path === '/';
  const isSignUp = path === '/sign-up' || path.startsWith('/sign-up/');
  const isAuthRoute = isSignIn || isSignUp;
  const { moduleSlug, sectionId } = parseRecoveryPath(path);
  const activeModule = useMemo(
    () => findRecoveryModule(moduleSlug),
    [moduleSlug],
  );
  const activeGroup = activeModule ? findNavGroup(activeModule.groupId) : NAV_GROUPS[0];
  const isKnownPortalRoute = Boolean(activeModule) && !isAuthRoute;
  const isNotFound = !isAuthRoute && !errorRouteCode && !isKnownPortalRoute;
  const isDashboard = activeModule?.slug === 'dashboard';
  const roleInfo = findRole(activeRole);

  useEffect(() => {
    if (!authSession.authenticated && isKnownPortalRoute) {
      navigate('/');
    }
    if (authSession.authenticated && isSignIn) {
      navigate('/dashboard');
    }
  }, [authSession.authenticated, isKnownPortalRoute, isSignIn]);

  const greeting = getTimeBasedGreeting('David', now);
  const dashboardTool =
    isDashboard && sectionId === 'meeting-schedule'
      ? 'meeting-schedule'
      : isDashboard && sectionId === 'capital-provider-communication'
        ? 'capital-provider-communication'
        : undefined;

  const pageTitle = isNotFound
    ? 'Page not found'
    : dashboardTool === 'meeting-schedule'
      ? 'Meeting Schedule'
      : dashboardTool === 'capital-provider-communication'
        ? 'Capital Provider Communication'
        : isDashboard
          ? greeting.title
          : activeModule
            ? activeModule.title
            : 'Recovery Partner Portal';

  const pageDescription = isNotFound
    ? "The page you're looking for doesn't exist or may have moved."
    : dashboardTool === 'meeting-schedule'
      ? 'Coordinate capital provider syncs, mandate reviews, settlement calls, and escalation huddles.'
      : dashboardTool === 'capital-provider-communication'
        ? 'Integrated, audit-logged messaging desk connecting your recovery team directly with funding desks.'
        : isDashboard
          ? greeting.description
          : activeModule?.description;

  const crumbs = dashboardTool
    ? [
        { label: 'Recovery Partner', onClick: () => navigate('/dashboard') },
        { label: 'Overview', onClick: () => navigate('/dashboard') },
        {
          label:
            dashboardTool === 'meeting-schedule'
              ? 'Meeting Schedule'
              : 'Capital Provider Communication',
        },
      ]
    : isDashboard
      ? [
          { label: 'Recovery Partner', onClick: () => navigate('/dashboard') },
          { label: 'Overview' },
        ]
      : activeModule
      ? [
          { label: 'Recovery Partner', onClick: () => navigate('/dashboard') },
          {
            label: activeGroup.title,
            onClick: () => navigate(`/${activeGroup.defaultSlug}`),
          },
          { label: activeModule.shortTitle },
        ]
      : [
          { label: 'Recovery Partner', onClick: () => navigate('/dashboard') },
          { label: 'Page not found' },
        ];

  const pageMotion = shouldReduceMotion
    ? {
        initial: false as const,
        animate: { opacity: 1 },
        exit: { opacity: 1 },
        transition: { duration: 0 },
      }
    : {
        ...PAGE_TRANSITION,
        transition: MOTION_TRANSITION,
      };

  const handleRoleChange = (nextRole: RoleId) => {
    setActiveRole(nextRole);
    const info = findRole(nextRole);
    toast.info(`Switched view to ${info.name}`, {
      description: 'Dashboard visibility and access controls have been updated.',
    });
  };

  const appFooter = (
    <AppFooter onHelp={() => navigate('/api-configuration-support')} />
  );

  return (
    <PortalErrorBoundary
      authenticated={authSession.authenticated}
      onNavigate={navigate}
    >
      {isAuthRoute || (!authSession.authenticated && isKnownPortalRoute) ? (
        <AuthPortal
          path={path}
          onNavigate={navigate}
          asideVideoSrc={`${import.meta.env.BASE_URL}login.mp4`}
        />
      ) : errorRouteCode || (isNotFound && !authSession.authenticated) ? (
        <ErrorPage
          status={errorRouteCode ?? 404}
          requestedPath={path}
          authenticated={authSession.authenticated}
          onNavigate={navigate}
        />
      ) : (
        <div className="relative isolate flex min-h-screen flex-col overflow-x-clip text-foreground bg-[linear-gradient(135deg,#f4f8ff_0%,#e8f2ff_38%,#f1efff_72%,#eaf9f6_100%)] dark:bg-[linear-gradient(135deg,#060b16_0%,#09152b_46%,#11122a_78%,#071b24_100%)] lg:h-dvh lg:min-h-0 lg:overflow-hidden">
          {/* MULTI-HUE AMBIENT GLASS BACKDROP */}
          <div
            aria-hidden="true"
            className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
          >
            <div className="glass-orb-a absolute -left-48 -top-64 size-[760px] rounded-full bg-[#3b82f6]/[0.16] blur-[140px] dark:bg-[#3b82f6]/[0.20]" />
            <div className="glass-orb-b absolute right-[-220px] top-[6%] size-[640px] rounded-full bg-[#8b5cf6]/[0.13] blur-[140px] dark:bg-[#8b5cf6]/[0.16]" />
            <div className="glass-orb-a absolute -bottom-56 left-[28%] size-[620px] rounded-full bg-[#06b6d4]/[0.12] blur-[140px] dark:bg-[#06b6d4]/[0.14]" />
            <div className="glass-orb-b absolute bottom-[8%] right-[12%] size-[420px] rounded-full bg-[#10b981]/[0.08] blur-[120px] dark:bg-[#10b981]/[0.10]" />
            <div className="absolute inset-0 opacity-[0.04] [background-image:radial-gradient(#265187_0.75px,transparent_0.75px)] [background-size:20px_20px] dark:opacity-[0.03]" />
          </div>

          <AppHeader
            items={TOP_NAV_ITEMS}
            activeGroupCode={activeGroup.code}
            searchItems={SEARCH_ITEMS}
            query={query}
            onQueryChange={setQuery}
            onNavigate={navigate}
            onOpenNotifications={() => setDialog('notifications')}
            onOpenAccount={() => setDialog('account')}
            onOpenHelp={() => navigate('/api-configuration-support')}
            onSignOut={() => {
              signOutPartnerSession();
              navigate('/');
            }}
            activeRoleLabel={roleInfo.shortName}
          />

          <main
            id="main-content"
            className="relative z-10 mx-auto flex w-full max-w-[1680px] flex-1 flex-col px-4 py-6 sm:px-5 md:px-6 md:py-7 lg:min-h-0 lg:overflow-hidden lg:px-8"
          >
            <PageHeader
              title={pageTitle}
              description={pageDescription}
              crumbs={crumbs}
              actions={
                isDashboard ? (
                  <PartnerStatusBadges roleShort={roleInfo.shortName} />
                ) : undefined
              }
              className="mb-5 shrink-0 rounded-2xl border border-white/80 bg-white/30 px-5 py-4 shadow-[0_18px_46px_-28px_rgba(15,23,42,0.32),inset_0_1px_0_rgba(255,255,255,0.9)] backdrop-blur-2xl saturate-150 md:mb-6 md:px-6 dark:border-white/[0.11] dark:bg-[#0d1728]/35 dark:shadow-[0_20px_48px_-28px_rgba(0,0,0,0.7),inset_0_1px_0_rgba(255,255,255,0.12)]"
            />

            <AnimatePresence mode="wait" initial={false}>
              <motion.section
                key={activeModule?.groupId ?? 'error'}
                {...pageMotion}
                aria-label={`${pageTitle} workspace`}
                className="premium-page min-w-0 flex-1 lg:min-h-0 lg:overflow-hidden"
              >
                {isNotFound || !activeModule ? (
                  <ErrorPage
                    status={404}
                    requestedPath={path}
                    authenticated={authSession.authenticated}
                    onNavigate={navigate}
                  />
                ) : (
                  <RecoveryPortal
                    module={activeModule}
                    sectionId={sectionId}
                    activeRole={activeRole}
                    onRoleChange={handleRoleChange}
                    navigate={navigate}
                    footer={appFooter}
                  />
                )}
              </motion.section>
            </AnimatePresence>
          </main>

          <PortalDialogs
            dialog={dialog}
            onClose={() => setDialog('')}
            activeRole={activeRole}
            onRoleChange={handleRoleChange}
            navigate={navigate}
          />
        </div>
      )}

      <Toaster position="bottom-center" richColors closeButton />
    </PortalErrorBoundary>
  );
}

export default App;
