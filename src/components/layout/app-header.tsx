import { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import type { LucideIcon } from 'lucide-react';
import {
  ArrowRight,
  BadgeCheck,
  Bell,
  Building2,
  ChevronDown,
  CircleHelp,
  LogOut,
  Search,
  Settings2,
  ShieldCheck,
  X,
} from 'lucide-react';

import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Input } from '@/components/ui/input';
import { Kbd } from '@/components/ui/kbd';
import { Separator } from '@/components/ui/separator';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { cn } from '@/lib/utils';

export interface NavItem {
  title: string;
  shortTitle: string;
  icon: LucideIcon;
  slug: string;
  groupCode: string;
  moduleCount: number;
}

export interface HeaderSearchItem {
  id: string;
  label: string;
  meta: string;
  path: string;
  keywords: string;
}

const EASE = [0.22, 1, 0.36, 1] as const;

const navButton =
  'relative isolate flex size-9 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-colors duration-150 hover:bg-white/50 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30 sm:size-10 dark:hover:bg-white/[0.06]';

const AVATAR_SRC = `${import.meta.env.BASE_URL}avatar-james.jpg`;

export function AppHeader({
  items,
  activeGroupCode,
  searchItems = [],
  query,
  onQueryChange,
  onNavigate,
  onOpenNotifications,
  onOpenAccount,
  onOpenHelp,
  onSignOut,
  activeRoleLabel,
  partnerName = 'Apex Recovery Partners',
  partnerUser = 'David Ochieng',
  partnerEmail = 'd.ochieng@apexrecovery.co.ke',
  partnerInitials = 'DO',
}: {
  items: NavItem[];
  activeGroupCode: string;
  searchItems?: HeaderSearchItem[];
  query: string;
  onQueryChange: (value: string) => void;
  onNavigate: (path: string) => void;
  onOpenNotifications: () => void;
  onOpenAccount: () => void;
  onOpenHelp: () => void;
  onSignOut: () => void;
  activeRoleLabel?: string;
  partnerName?: string;
  partnerUser?: string;
  partnerEmail?: string;
  partnerInitials?: string;
}) {
  const searchInputRef = useRef<HTMLInputElement>(null);
  const searchBoxRef = useRef<HTMLDivElement>(null);
  const [searchFocused, setSearchFocused] = useState(false);

  const searchResults = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return searchItems
      .filter(item =>
        `${item.label} ${item.meta} ${item.keywords}`.toLowerCase().includes(q),
      )
      .slice(0, 8);
  }, [query, searchItems]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        searchInputRef.current?.focus();
      } else if (
        event.key === 'Escape' &&
        document.activeElement === searchInputRef.current
      ) {
        setSearchFocused(false);
        searchInputRef.current?.blur();
      }
    };
    const onClickOutside = (event: MouseEvent) => {
      if (
        searchBoxRef.current &&
        !searchBoxRef.current.contains(event.target as Node)
      ) {
        setSearchFocused(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('mousedown', onClickOutside);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('mousedown', onClickOutside);
    };
  }, []);

  return (
    <motion.header
      initial={{ y: -12, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.35, ease: EASE }}
      className="sticky top-0 z-50 border-b border-white/80 bg-white/62 shadow-[0_14px_40px_-24px_rgba(15,23,42,0.34),inset_0_1px_0_rgba(255,255,255,0.92)] backdrop-blur-2xl saturate-[180%] dark:border-white/[0.10] dark:bg-[#0d1728]/68 dark:shadow-[0_16px_42px_-24px_rgba(0,0,0,0.72),inset_0_1px_0_rgba(255,255,255,0.12)]"
    >
      {/* Layered specular & ambient glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/95 to-transparent dark:via-white/25" />
        <div className="absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-primary/25 to-transparent" />
        <div className="absolute -top-16 left-[28%] h-32 w-80 rounded-full bg-primary/[0.06] blur-3xl dark:bg-primary/[0.12]" />
        <div className="absolute -top-16 right-[18%] h-28 w-64 rounded-full bg-cyan-400/[0.06] blur-3xl dark:bg-cyan-400/[0.10]" />
      </div>

      <div className="relative mx-auto grid max-w-[1680px] grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-2 px-3 py-2.5 sm:px-5 md:grid-cols-[minmax(200px,1fr)_auto_minmax(200px,1fr)] md:gap-4 md:px-6 md:py-2.5 lg:px-8">
        {/* BRAND IDENTITY */}
        <div className="flex min-w-0 items-center gap-3">
          <button
            type="button"
            onClick={() => onNavigate('/dashboard')}
            aria-label="Go to Recovery Partner Dashboard"
            className="group flex min-w-0 items-center gap-2.5 rounded-xl text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30"
          >
            <span className="relative grid size-10 shrink-0 place-items-center rounded-xl border border-white/85 bg-white/75 shadow-[0_6px_18px_-8px_rgba(0,82,255,0.28),inset_0_1px_0_rgba(255,255,255,0.95)] backdrop-blur-md transition-colors duration-150 group-hover:border-primary/25 dark:border-white/[0.14] dark:bg-white/[0.07] dark:shadow-none">
              <img
                src={`${import.meta.env.BASE_URL}boldfi-mark.png`}
                alt="BoldFi"
                className="size-7 object-contain"
                onError={event => {
                  event.currentTarget.style.display = 'none';
                }}
              />
            </span>

            <div className="hidden min-w-0 text-left xl:block">
              <div className="flex items-start">
                <span className="font-display text-[23px] font-semibold leading-none tracking-tight text-foreground">
                  BoldFi
                </span>
                <span className="ml-0.5 text-[9px] font-semibold text-muted-foreground">
                  ™
                </span>
              </div>
            </div>
          </button>

          <Separator
            orientation="vertical"
            className="mx-0.5 hidden h-7 opacity-50 xl:block"
          />

          <div className="hidden flex-col gap-0.5 xl:flex">
            <span className="inline-flex items-center gap-1.5 text-[9.5px] font-bold uppercase tracking-[0.18em] text-primary">
              <span
                className="size-1.5 rounded-full bg-success"
                aria-hidden="true"
              />
              Recovery Partner
            </span>
            <span className="text-[11px] font-medium text-muted-foreground">
              Collections &amp; Enforcement
            </span>
          </div>
        </div>

        {/* PRIMARY NAVIGATION DOCK (8 GROUPS A–H) */}
        <nav
          aria-label="Recovery Partner navigation groups"
          className="order-3 col-span-2 flex w-full min-w-0 items-center justify-center md:order-none md:col-span-1"
        >
          <TooltipProvider delayDuration={180}>
            <div className="relative flex w-full justify-between gap-0.5 overflow-x-auto rounded-2xl border border-white/80 bg-white/52 p-1 shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_10px_28px_-16px_rgba(15,23,42,0.26)] backdrop-blur-2xl [scrollbar-width:none] md:w-auto md:justify-start md:gap-1 md:rounded-full dark:border-white/[0.11] dark:bg-white/[0.045] dark:shadow-[0_12px_30px_-16px_rgba(0,0,0,0.65),inset_0_1px_0_rgba(255,255,255,0.10)] [&::-webkit-scrollbar]:hidden">
              {items.map(item => {
                const isActive = activeGroupCode === item.groupCode;
                const Icon = item.icon;

                return (
                  <Tooltip key={item.groupCode}>
                    <TooltipTrigger asChild>
                      <Button
                        variant="ghost"
                        size="icon"
                        aria-label={item.title}
                        aria-current={isActive ? 'page' : undefined}
                        onClick={() => onNavigate(`/${item.slug}`)}
                        className={cn(
                          navButton,
                          isActive &&
                            'text-primary hover:bg-transparent hover:text-primary',
                        )}
                      >
                        {isActive && (
                          <motion.span
                            layoutId="boldfi-active-nav"
                            transition={{
                              type: 'tween',
                              duration: 0.2,
                              ease: EASE,
                            }}
                            className="absolute inset-0 -z-10 rounded-full border border-primary/18 bg-gradient-to-b from-white/95 via-primary/[0.09] to-primary/[0.05] shadow-[0_6px_16px_-8px_rgba(0,82,255,0.42),inset_0_1px_0_rgba(255,255,255,0.95)] will-change-transform dark:from-primary/[0.24] dark:via-primary/[0.15] dark:to-primary/[0.09] dark:shadow-[0_6px_16px_-8px_rgba(102,163,255,0.45),inset_0_1px_0_rgba(255,255,255,0.16)]"
                          />
                        )}

                        <Icon
                          className={cn(
                            'size-[17px] transition-colors duration-150',
                            isActive && 'stroke-[2.2px]',
                          )}
                        />
                      </Button>
                    </TooltipTrigger>

                    <TooltipContent
                      side="bottom"
                      sideOffset={10}
                      className="z-[100] rounded-lg border border-white/15 bg-[#0f1c34]/92 px-2.5 py-1.5 text-[11px] font-medium tracking-wide text-white shadow-[0_12px_32px_-8px_rgba(15,23,42,0.48)] backdrop-blur-xl"
                    >
                      <span className="whitespace-nowrap">{item.title}</span>
                    </TooltipContent>
                  </Tooltip>
                );
              })}
            </div>
          </TooltipProvider>
        </nav>

        {/* RIGHT ACTIONS */}
        <div className="flex min-w-0 items-center justify-end justify-self-end gap-1.5 sm:gap-2">
          {/* COMMAND SEARCH */}
          <div ref={searchBoxRef} className="relative hidden xl:block">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground/80" />

            <Input
              ref={searchInputRef}
              value={query}
              onFocus={() => setSearchFocused(true)}
              onChange={event => {
                onQueryChange(event.target.value);
                setSearchFocused(true);
              }}
              placeholder="Search workspace…"
              aria-label="Search modules"
              className="h-9.5 w-48 rounded-full border-white/80 bg-white/58 pl-8.5 pr-13 text-xs shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_4px_14px_-8px_rgba(15,23,42,0.18)] backdrop-blur-xl transition-[width,border-color,background-color,box-shadow] duration-150 placeholder:text-muted-foreground/70 hover:border-primary/30 hover:bg-white/80 focus-visible:w-64 focus-visible:border-primary/45 focus-visible:bg-white/95 focus-visible:ring-3 focus-visible:ring-primary/12 dark:border-white/[0.11] dark:bg-white/[0.045] dark:shadow-none dark:focus-visible:bg-white/[0.09]"
            />

            <div className="absolute right-2 top-1/2 flex -translate-y-1/2 items-center gap-0.5">
              {query ? (
                <button
                  type="button"
                  aria-label="Clear search"
                  onClick={() => {
                    onQueryChange('');
                    searchInputRef.current?.focus();
                  }}
                  className="grid size-5.5 place-items-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                >
                  <X className="size-3" aria-hidden="true" />
                </button>
              ) : (
                <Kbd className="pointer-events-none h-5 rounded-md border border-white/80 bg-white/70 px-1.5 text-[10px] text-muted-foreground shadow-xs dark:border-white/10 dark:bg-white/[0.06]">
                  ⌘K
                </Kbd>
              )}
            </div>

            {searchFocused && query.trim().length > 0 && (
              <div
                role="listbox"
                aria-label="Matching modules"
                className="absolute right-0 top-[calc(100%+8px)] z-[120] w-80 overflow-hidden rounded-2xl border border-white/80 bg-white/95 p-1.5 shadow-[0_24px_60px_-20px_rgba(15,23,42,0.34)] backdrop-blur-2xl dark:border-white/[0.12] dark:bg-[#0d1728]/95"
              >
                {searchResults.length > 0 ? (
                  searchResults.map(item => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        onNavigate(item.path);
                        setSearchFocused(false);
                        onQueryChange('');
                      }}
                      className="flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-left transition-colors hover:bg-primary/[0.07]"
                    >
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-xs font-semibold text-foreground">
                          {item.label}
                        </p>
                        <p className="truncate text-[10.5px] text-muted-foreground">
                          {item.meta}
                        </p>
                      </div>
                      <ArrowRight className="size-3.5 shrink-0 text-primary" />
                    </button>
                  ))
                ) : (
                  <p className="px-3 py-4 text-center text-xs text-muted-foreground">
                    No modules match “{query}”.
                  </p>
                )}
              </div>
            )}
          </div>

          {/* NOTIFICATIONS */}
          <Button
            variant="ghost"
            size="icon"
            aria-label="Notifications"
            onClick={onOpenNotifications}
            className="relative size-9.5 rounded-full border border-white/80 bg-white/58 text-muted-foreground shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_4px_14px_-8px_rgba(15,23,42,0.18)] backdrop-blur-xl transition-[border-color,background-color,color] duration-150 hover:border-primary/30 hover:bg-white/88 hover:text-foreground dark:border-white/[0.11] dark:bg-white/[0.045] dark:shadow-none dark:hover:bg-white/[0.09]"
          >
            <Bell className="size-[17px]" />
            <span className="absolute right-2 top-2 size-2 rounded-full bg-primary ring-2 ring-white dark:ring-[#0d1728]" />
          </Button>

          <Separator
            orientation="vertical"
            className="mx-0.5 hidden h-7 opacity-50 sm:block"
          />

          {/* EXECUTIVE ACCOUNT MENU */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                className="group h-auto gap-2.5 rounded-full border border-white/80 bg-white/58 py-1 pl-1 pr-2.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_6px_18px_-10px_rgba(15,23,42,0.22)] backdrop-blur-xl transition-[border-color,background-color] duration-150 hover:border-primary/30 hover:bg-white/88 data-[state=open]:border-primary/35 data-[state=open]:bg-white/92 dark:border-white/[0.11] dark:bg-white/[0.045] dark:shadow-none dark:hover:bg-white/[0.09]"
              >
                <div className="relative shrink-0">
                  <Avatar className="size-8.5 border-2 border-white shadow-[0_4px_12px_-4px_rgba(15,23,42,0.3)] ring-1 ring-primary/15 dark:border-white/20">
                    <AvatarImage
                      src={AVATAR_SRC}
                      alt={partnerUser}
                      className="object-cover object-top"
                    />
                    <AvatarFallback className="bg-primary/10 text-xs font-semibold text-primary">
                      {partnerInitials}
                    </AvatarFallback>
                  </Avatar>
                  <span className="absolute -bottom-0.5 -right-0.5 size-2.5 rounded-full border-2 border-white bg-success dark:border-[#0d1728]" />
                </div>

                <span className="hidden min-w-0 text-left 2xl:block">
                  <span className="block truncate text-[12px] font-semibold leading-tight text-foreground">
                    {partnerUser}
                  </span>
                  <span className="mt-0.5 block truncate text-[10px] leading-tight text-muted-foreground">
                    {partnerName}
                  </span>
                </span>

                <ChevronDown className="size-3.5 shrink-0 text-muted-foreground transition-transform duration-150 group-data-[state=open]:rotate-180" />
              </Button>
            </DropdownMenuTrigger>

            <DropdownMenuContent
              align="end"
              sideOffset={10}
              className="w-76 overflow-hidden rounded-2xl border border-white/80 bg-white/90 p-2 shadow-[0_24px_60px_-20px_rgba(15,23,42,0.34),inset_0_1px_0_rgba(255,255,255,0.92)] backdrop-blur-2xl dark:border-white/[0.12] dark:bg-[#0d1728]/92"
            >
              <DropdownMenuLabel className="rounded-xl border border-white/80 bg-gradient-to-br from-primary/[0.06] via-white/70 to-cyan-400/[0.06] p-3 font-normal dark:border-white/[0.08] dark:from-primary/[0.14] dark:via-white/[0.04] dark:to-transparent">
                <div className="flex items-center gap-3">
                  <div className="relative shrink-0">
                    <Avatar className="size-11 border-2 border-white shadow-[0_6px_18px_-6px_rgba(15,23,42,0.32)] ring-1 ring-primary/15 dark:border-white/20">
                      <AvatarImage
                        src={AVATAR_SRC}
                        alt={partnerUser}
                        className="object-cover object-top"
                      />
                      <AvatarFallback className="bg-primary/10 text-sm font-semibold text-primary">
                        {partnerInitials}
                      </AvatarFallback>
                    </Avatar>
                    <span className="absolute bottom-0 right-0 size-2.5 rounded-full border-2 border-white bg-success dark:border-[#0d1728]" />
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1">
                      <p className="truncate text-sm font-semibold text-foreground">
                        {partnerUser}
                      </p>
                      <BadgeCheck
                        className="size-3.5 shrink-0 text-primary"
                        aria-hidden="true"
                      />
                    </div>
                    <p className="truncate text-[11px] text-muted-foreground">
                      {partnerEmail}
                    </p>
                    <div className="mt-1 flex flex-wrap items-center gap-1">
                      <span className="inline-flex items-center gap-1 rounded-full border border-primary/15 bg-primary/[0.06] px-2 py-0.5 text-[10px] font-medium text-primary">
                        <Building2 className="size-2.5" aria-hidden="true" />
                        <span className="truncate">{partnerName}</span>
                      </span>
                      {activeRoleLabel && (
                        <span className="inline-flex items-center gap-1 rounded-full border border-success/20 bg-success/[0.08] px-2 py-0.5 text-[10px] font-medium text-success">
                          <ShieldCheck className="size-2.5" aria-hidden="true" />
                          {activeRoleLabel}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </DropdownMenuLabel>

              <div className="px-0.5 py-1.5">
                <DropdownMenuItem
                  onSelect={onOpenAccount}
                  className="cursor-pointer gap-2.5 rounded-xl px-2.5 py-2 text-xs font-medium focus:bg-primary/[0.07]"
                >
                  <Settings2 className="size-4 text-muted-foreground" />
                  Organization &amp; role profile
                </DropdownMenuItem>

                <DropdownMenuItem
                  onSelect={onOpenNotifications}
                  className="cursor-pointer gap-2.5 rounded-xl px-2.5 py-2 text-xs font-medium focus:bg-primary/[0.07]"
                >
                  <Bell className="size-4 text-muted-foreground" />
                  Notifications centre
                </DropdownMenuItem>

                <DropdownMenuItem
                  onSelect={onOpenHelp}
                  className="cursor-pointer gap-2.5 rounded-xl px-2.5 py-2 text-xs font-medium focus:bg-primary/[0.07]"
                >
                  <CircleHelp className="size-4 text-muted-foreground" />
                  API, config &amp; support
                </DropdownMenuItem>
              </div>

              <DropdownMenuSeparator className="opacity-60" />

              <div className="px-0.5 pt-1">
                <DropdownMenuItem
                  variant="destructive"
                  onSelect={onSignOut}
                  className="cursor-pointer gap-2.5 rounded-xl px-2.5 py-2 text-xs font-medium"
                >
                  <LogOut className="size-4" />
                  Sign out
                </DropdownMenuItem>
              </div>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </motion.header>
  );
}
