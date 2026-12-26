import { useMemo } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { CalendarDays, CircleHelp, MessagesSquare, ShieldCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { cn } from '@/lib/utils';
import {
  findNavGroup,
  getModulesByGroup,
  type NavGroupId,
} from '../catalog';
import { PARTNER_ROLES, findRole, type RoleId } from '../governance';

interface SideNavProps {
  activeSlug: string;
  activeSectionId?: string;
  activeGroupId: NavGroupId;
  activeRole: RoleId;
  onRoleChange: (role: RoleId) => void;
  navigate: (path: string) => void;
}

const spring = {
  type: 'spring' as const,
  stiffness: 380,
  damping: 30,
};

const dockButton =
  'relative isolate flex size-10 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-all duration-300 hover:bg-white/30 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30';

/**
 * Compact 56px vertical liquid-glass icon dock rail matching capital-provider's
 * SideNav aesthetic — scoped strictly to the active Navigation Group (A–H).
 */
export function SideNav({
  activeSlug,
  activeSectionId,
  activeGroupId,
  activeRole,
  onRoleChange,
  navigate,
}: SideNavProps) {
  const shouldReduceMotion = useReducedMotion();
  const group = findNavGroup(activeGroupId);
  const groupModules = useMemo(
    () => getModulesByGroup(activeGroupId),
    [activeGroupId],
  );
  const activeRoleInfo = findRole(activeRole);
  const isDashboardToolActive =
    activeSlug === 'dashboard' &&
    (activeSectionId === 'meeting-schedule' ||
      activeSectionId === 'capital-provider-communication');

  return (
    <aside
      aria-label={`${group.title} navigation dock`}
      className="flex w-full shrink-0 justify-center lg:h-full lg:w-[68px] lg:flex-col lg:items-center"
    >
      <nav
        aria-label={`${group.title} workspaces`}
        className="w-full max-w-full lg:h-full"
      >
        <TooltipProvider delayDuration={180}>
          <div
            className={cn(
              'side-nav-glass relative isolate flex max-w-full flex-row items-center gap-1 p-1.5',
              'overflow-hidden rounded-full lg:h-full lg:w-[56px] lg:flex-col lg:items-center',
              'lg:rounded-[20px] lg:px-1.5 lg:py-2.5',
              'border border-white/65 dark:border-white/[0.10]',
              'bg-white/45 dark:bg-[#0d1728]/55',
              'backdrop-blur-2xl backdrop-saturate-[190%]',
              'shadow-[0_8px_32px_rgba(31,38,135,0.10),inset_0_1px_0_rgba(255,255,255,0.85),inset_0_-1px_0_rgba(255,255,255,0.15)]',
              'dark:shadow-[0_12px_35px_rgba(0,0,0,0.25),inset_0_1px_0_rgba(255,255,255,0.10)]',
            )}
          >
            {/* Ambient Liquid Glass Reflections */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 -z-10 overflow-hidden rounded-[inherit]"
            >
              <div className="absolute inset-0 bg-gradient-to-br from-white/55 via-white/10 to-blue-100/15 dark:from-white/[0.08] dark:via-transparent dark:to-blue-400/[0.04]" />
              <div className="absolute -left-8 top-0 size-24 rounded-full bg-cyan-300/15 blur-2xl" />
              <div className="absolute -right-8 bottom-0 size-24 rounded-full bg-blue-400/15 blur-2xl" />
              <div className="absolute inset-x-2 top-0 h-px bg-gradient-to-r from-transparent via-white to-transparent opacity-90" />
            </div>

            {/* BoldFi Brand */}
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label="BoldFi Recovery dashboard"
                  onClick={() => navigate('/dashboard')}
                  className="relative isolate flex size-10 shrink-0 items-center justify-center rounded-xl text-primary hover:bg-white/30 lg:mb-1"
                >
                  <span className="absolute inset-0 -z-10 rounded-xl border border-white/50 bg-gradient-to-br from-white/65 to-blue-100/25 shadow-[inset_0_1px_0_white,0_2px_8px_rgba(30,64,175,0.06)] dark:border-white/10 dark:from-white/10 dark:to-blue-400/5" />
                  <img
                    src={`${import.meta.env.BASE_URL}boldfi-mark.png`}
                    alt="BoldFi"
                    className="size-7 object-contain"
                    onError={event => {
                      event.currentTarget.style.display = 'none';
                    }}
                  />
                </Button>
              </TooltipTrigger>
              <TooltipContent
                side="right"
                sideOffset={12}
                className="z-[100] hidden overflow-hidden rounded-lg border border-white/15 bg-[#101D35]/85 px-3 py-1.5 text-[11px] font-medium tracking-wide text-white shadow-xl backdrop-blur-2xl lg:block"
              >
                BoldFi Recovery dashboard
              </TooltipContent>
            </Tooltip>

            {/* Main Divider */}
            <div className="mx-1 h-px w-7 shrink-0 bg-gradient-to-r from-transparent via-slate-400/30 to-transparent lg:mx-0 lg:my-1 lg:w-8" />

            {/* Scoped Group Module Icons */}
            <div className="sidenav-scroll flex min-w-0 flex-1 flex-row items-center justify-center gap-1 overflow-x-auto lg:h-full lg:min-h-0 lg:flex-col lg:justify-center lg:overflow-x-hidden lg:overflow-y-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              {groupModules.map(mod => {
                const isActive =
                  mod.slug === activeSlug &&
                  !(mod.slug === 'dashboard' && isDashboardToolActive);
                const Icon = mod.icon;
                const restricted = mod.roleAccess[activeRole] === 'None';

                return (
                  <Tooltip key={mod.slug}>
                    <TooltipTrigger asChild>
                      <Button
                        variant="ghost"
                        size="icon"
                        aria-label={mod.title}
                        aria-current={isActive ? 'page' : undefined}
                        onClick={() => navigate(`/${mod.slug}`)}
                        className={cn(
                          dockButton,
                          isActive && 'text-primary hover:text-primary',
                          restricted && !isActive && 'opacity-50',
                        )}
                      >
                        {isActive && (
                          <motion.span
                            layoutId={`rcp-active-dock-${group.code}`}
                            transition={shouldReduceMotion ? { duration: 0 } : spring}
                            className={cn(
                              'absolute inset-0 -z-10 rounded-full',
                              'border border-white/80 dark:border-white/15',
                              'bg-gradient-to-br from-white/90 via-white/65 to-blue-100/45',
                              'shadow-[0_4px_14px_rgba(37,99,235,0.10),inset_0_1px_2px_white]',
                              'dark:from-white/15 dark:via-white/[0.08] dark:to-blue-400/10',
                            )}
                          />
                        )}
                        <motion.span
                          whileHover={shouldReduceMotion ? undefined : { scale: 1.12 }}
                          whileTap={shouldReduceMotion ? undefined : { scale: 0.92 }}
                          transition={spring}
                          className="relative flex items-center justify-center"
                        >
                          <Icon
                            className={cn(
                              'size-[17px] transition-all duration-300',
                              isActive && 'stroke-[2.2px]',
                            )}
                          />
                        </motion.span>
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent
                      side="right"
                      sideOffset={12}
                      className="z-[100] hidden overflow-hidden rounded-lg border border-white/15 bg-[#101D35]/85 px-3 py-2 text-[11px] font-medium tracking-wide text-white shadow-xl backdrop-blur-2xl lg:block"
                    >
                      <div className="space-y-0.5">
                        <p className="whitespace-nowrap font-semibold">{mod.title}</p>
                        <p className="max-w-[200px] text-[10px] font-normal text-white/65">
                          {mod.shortTitle} · {group.shortTitle}
                        </p>
                      </div>
                    </TooltipContent>
                  </Tooltip>
                );
              })}

              {/* Exclusively shown inside /dashboard side nav */}
              {activeSlug === 'dashboard' && (
                <>
                  <div className="mx-1 h-5 w-px shrink-0 bg-gradient-to-b from-transparent via-slate-400/30 to-transparent lg:mx-0 lg:my-1 lg:h-px lg:w-7 lg:bg-gradient-to-r" />
                  {[
                    {
                      id: 'meeting-schedule',
                      label: 'Meeting Schedule',
                      sub: 'Dashboard · Syncs & Calls',
                      icon: CalendarDays,
                    },
                    {
                      id: 'capital-provider-communication',
                      label: 'Capital Provider Communication',
                      sub: 'Dashboard · Funding Desks',
                      icon: MessagesSquare,
                    },
                  ].map(tool => {
                    const isToolActive = activeSectionId === tool.id;
                    const ToolIcon = tool.icon;
                    return (
                      <Tooltip key={tool.id}>
                        <TooltipTrigger asChild>
                          <Button
                            variant="ghost"
                            size="icon"
                            aria-label={tool.label}
                            aria-current={isToolActive ? 'page' : undefined}
                            onClick={() => navigate(`/dashboard/${tool.id}`)}
                            className={cn(
                              dockButton,
                              isToolActive && 'text-primary hover:text-primary',
                            )}
                          >
                            {isToolActive && (
                              <motion.span
                                layoutId={`rcp-active-dock-${group.code}`}
                                transition={shouldReduceMotion ? { duration: 0 } : spring}
                                className={cn(
                                  'absolute inset-0 -z-10 rounded-full',
                                  'border border-white/80 dark:border-white/15',
                                  'bg-gradient-to-br from-white/90 via-white/65 to-blue-100/45',
                                  'shadow-[0_4px_14px_rgba(37,99,235,0.10),inset_0_1px_2px_white]',
                                  'dark:from-white/15 dark:via-white/[0.08] dark:to-blue-400/10',
                                )}
                              />
                            )}
                            <motion.span
                              whileHover={shouldReduceMotion ? undefined : { scale: 1.12 }}
                              whileTap={shouldReduceMotion ? undefined : { scale: 0.92 }}
                              transition={spring}
                              className="relative flex items-center justify-center"
                            >
                              <ToolIcon
                                className={cn(
                                  'size-[17px] transition-all duration-300',
                                  isToolActive && 'stroke-[2.2px]',
                                )}
                              />
                            </motion.span>
                          </Button>
                        </TooltipTrigger>
                        <TooltipContent
                          side="right"
                          sideOffset={12}
                          className="z-[100] hidden overflow-hidden rounded-lg border border-white/15 bg-[#101D35]/85 px-3 py-2 text-[11px] font-medium tracking-wide text-white shadow-xl backdrop-blur-2xl lg:block"
                        >
                          <div className="space-y-0.5">
                            <p className="whitespace-nowrap font-semibold">{tool.label}</p>
                            <p className="max-w-[200px] text-[10px] font-normal text-white/65">
                              {tool.sub}
                            </p>
                          </div>
                        </TooltipContent>
                      </Tooltip>
                    );
                  })}
                </>
              )}
            </div>

            {/* Footer Divider */}
            <div className="mx-1 h-px w-7 shrink-0 bg-gradient-to-r from-transparent via-cyan-500/35 to-transparent lg:mx-0 lg:my-1.5 lg:w-8" />

            {/* Role Perspective Switcher (compact popover icon) */}
            <Popover>
              <Tooltip>
                <TooltipTrigger asChild>
                  <PopoverTrigger asChild>
                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label={`Role perspective: ${activeRoleInfo.name}`}
                      className="relative isolate flex size-10 shrink-0 items-center justify-center rounded-xl text-primary hover:bg-white/30"
                    >
                      <span className="absolute inset-0 -z-10 rounded-xl border border-cyan-400/25 bg-gradient-to-br from-white/75 via-cyan-50/55 to-blue-100/40 shadow-[inset_0_1px_0_white,0_3px_10px_rgba(6,182,212,0.10)] dark:border-cyan-300/15 dark:from-cyan-400/15 dark:via-blue-400/10 dark:to-white/5" />
                      <ShieldCheck className="size-[17px]" />
                    </Button>
                  </PopoverTrigger>
                </TooltipTrigger>
                <TooltipContent
                  side="right"
                  sideOffset={12}
                  className="z-[100] hidden overflow-hidden rounded-lg border border-white/15 bg-[#101D35]/85 px-3 py-1.5 text-[11px] font-medium text-white shadow-xl backdrop-blur-2xl lg:block"
                >
                  Role: {activeRoleInfo.shortName}
                </TooltipContent>
              </Tooltip>
              <PopoverContent side="right" align="end" sideOffset={12} className="w-72 rounded-2xl p-3.5">
                <div className="space-y-2.5">
                  <div>
                    <p className="text-xs font-semibold text-foreground">Role Perspective</p>
                    <p className="text-[11px] text-muted-foreground">
                      Preview permissions and controls for {group.title}.
                    </p>
                  </div>
                  <Select value={activeRole} onValueChange={v => onRoleChange(v as RoleId)}>
                    <SelectTrigger className="h-9 text-xs">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {PARTNER_ROLES.map(r => (
                        <SelectItem key={r.id} value={r.id} className="text-xs">
                          {r.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <p className="text-[10.5px] leading-relaxed text-muted-foreground">
                    {activeRoleInfo.responsibilities}
                  </p>
                </div>
              </PopoverContent>
            </Popover>

            {/* Support shortcut */}
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label="API, Configuration & Support"
                  onClick={() => navigate('/api-configuration-support')}
                  className={cn(dockButton, 'rounded-xl text-primary')}
                >
                  <CircleHelp className="size-[17px]" />
                </Button>
              </TooltipTrigger>
              <TooltipContent
                side="right"
                sideOffset={12}
                className="z-[100] hidden overflow-hidden rounded-lg border border-white/15 bg-[#101D35]/85 px-3 py-1.5 text-[11px] font-medium text-white shadow-xl backdrop-blur-2xl lg:block"
              >
                Support &amp; Configuration
              </TooltipContent>
            </Tooltip>
          </div>
        </TooltipProvider>
      </nav>
    </aside>
  );
}
