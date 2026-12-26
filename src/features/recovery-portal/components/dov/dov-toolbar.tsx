import { useState } from 'react';
import {
  Clock,
  Download,
  Globe2,
  RefreshCw,
  SlidersHorizontal,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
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
import { cn } from '@/lib/utils';
import { findRole, type RoleId } from '../../governance';
import {
  CURRENCIES,
  DOV_SECTIONS,
  ORG_HEADER,
  PERIOD_OPTIONS,
  type CurrencyCode,
  type DovSectionId,
  type ReportingPeriod,
} from './dov-data';

export interface DovFilterState {
  period: ReportingPeriod;
  currency: CurrencyCode;
  jurisdiction: string;
  mandate: string;
}

export function DovToolbar({
  filters,
  onFiltersChange,
  lastRefreshed,
  refreshing,
  onRefresh,
  hiddenSections,
  onToggleSection,
  onExport,
  activeRole,
}: {
  filters: DovFilterState;
  onFiltersChange: (next: DovFilterState) => void;
  lastRefreshed: string;
  refreshing: boolean;
  onRefresh: () => void;
  hiddenSections: Record<string, boolean>;
  onToggleSection: (id: DovSectionId) => void;
  onExport: (format: 'CSV' | 'PDF' | 'XLSX') => void;
  activeRole: RoleId;
}) {
  const [exportOpen, setExportOpen] = useState(false);
  const currencyCfg = CURRENCIES[filters.currency];
  const periodCfg =
    PERIOD_OPTIONS.find(p => p.id === filters.period) ?? PERIOD_OPTIONS[2];
  const role = findRole(activeRole);

  return (
    <div className="glass-card relative overflow-hidden rounded-none border-x border-b border-t-0 border-white/75 px-0 dark:border-white/[0.095]">
      <div className="absolute inset-y-0 left-0 w-1 bg-gradient-to-b from-primary/80 via-primary/35 to-transparent" aria-hidden />
      <div className="flex flex-col gap-3.5 p-4 pl-5">
      {/* Organization context & actions */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <Badge className="rounded-full bg-success/10 text-[11px] font-medium text-success ring-1 ring-inset ring-success/20 hover:bg-success/10">
            <span className="mr-1.5 size-1.5 animate-pulse rounded-full bg-success" />
            {ORG_HEADER.operatingStatus}
          </Badge>
          <span className="text-[13px] font-semibold tracking-tight text-foreground">
            {ORG_HEADER.organizationName}
          </span>
          <span className="hidden items-center gap-1 text-xs text-muted-foreground sm:inline-flex">
            <Globe2 className="size-3.5 text-primary/80" />
            {ORG_HEADER.primaryJurisdiction}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-muted/60 px-2.5 py-1 text-[11px] text-muted-foreground tabular-nums">
            <Clock className="size-3" />
            Updated {lastRefreshed}
          </span>
          <Button
            size="xs"
            variant="outline"
            onClick={onRefresh}
            disabled={refreshing}
            className="h-8 gap-1.5 rounded-lg px-2.5 text-xs"
          >
            <RefreshCw className={cn('size-3.5', refreshing && 'animate-spin')} />
            Refresh
          </Button>

          <Popover>
            <PopoverTrigger asChild>
              <Button
                size="xs"
                variant="outline"
                className="h-8 gap-1.5 rounded-lg px-2.5 text-xs"
              >
                <SlidersHorizontal className="size-3.5" />
                Customize
              </Button>
            </PopoverTrigger>
            <PopoverContent align="end" className="w-72 rounded-2xl p-3.5">
              <p className="text-xs font-semibold text-foreground">
                Dashboard Sections
              </p>
              <p className="mt-0.5 text-[11px] text-muted-foreground">
                Show or hide optional panels. Core summary and compliance alerts remain visible.
              </p>
              <div className="mt-3 flex max-h-60 flex-col gap-1.5 overflow-y-auto">
                {DOV_SECTIONS.map(sec => {
                  const locked = sec.id === 'dov-01' || sec.id === 'dov-11';
                  const checked = !hiddenSections[sec.id];
                  return (
                    <label
                      key={sec.id}
                      className="flex cursor-pointer items-center gap-2 rounded-lg px-2 py-1.5 text-xs hover:bg-muted/60"
                    >
                      <Checkbox
                        checked={checked}
                        disabled={locked}
                        onCheckedChange={() => !locked && onToggleSection(sec.id)}
                      />
                      <span className="flex-1 truncate">{sec.title}</span>
                      {locked && (
                        <span className="text-[10px] text-muted-foreground">
                          Required
                        </span>
                      )}
                    </label>
                  );
                })}
              </div>
            </PopoverContent>
          </Popover>

          <Button
            size="xs"
            onClick={() => setExportOpen(true)}
            className="h-8 gap-1.5 rounded-lg px-3 text-xs"
          >
            <Download className="size-3.5" />
            Export
          </Button>
        </div>
      </div>

      {/* Global filter bar */}
      <div className="flex flex-wrap items-center gap-2 border-t border-border/50 pt-3">
        <Select
          value={filters.period}
          onValueChange={val =>
            onFiltersChange({ ...filters, period: val as ReportingPeriod })
          }
        >
          <SelectTrigger className="h-8.5 w-36 rounded-lg bg-background/80 text-xs">
            <SelectValue placeholder="Period" />
          </SelectTrigger>
          <SelectContent>
            {PERIOD_OPTIONS.map(opt => (
              <SelectItem key={opt.id} value={opt.id} className="text-xs">
                {opt.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select
          value={filters.currency}
          onValueChange={val =>
            onFiltersChange({ ...filters, currency: val as CurrencyCode })
          }
        >
          <SelectTrigger className="h-8.5 w-44 rounded-lg bg-background/80 text-xs">
            <SelectValue placeholder="Currency" />
          </SelectTrigger>
          <SelectContent>
            {Object.values(CURRENCIES).map(cur => (
              <SelectItem key={cur.code} value={cur.code} className="text-xs">
                {cur.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select
          value={filters.jurisdiction}
          onValueChange={val =>
            onFiltersChange({ ...filters, jurisdiction: val })
          }
        >
          <SelectTrigger className="h-8.5 w-38 rounded-lg bg-background/80 text-xs">
            <SelectValue placeholder="Jurisdiction" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="All" className="text-xs">
              All jurisdictions
            </SelectItem>
            {ORG_HEADER.jurisdictions.map(j => (
              <SelectItem key={j} value={j} className="text-xs">
                {j}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select
          value={filters.mandate}
          onValueChange={val => onFiltersChange({ ...filters, mandate: val })}
        >
          <SelectTrigger className="h-8.5 w-38 rounded-lg bg-background/80 text-xs">
            <SelectValue placeholder="Mandate" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="All" className="text-xs">
              All mandates
            </SelectItem>
            <SelectItem value="MND-KE-041" className="text-xs">
              East Africa Agri-Trade
            </SelectItem>
            <SelectItem value="MND-NG-019" className="text-xs">
              Lagos Industrial Batch 4
            </SelectItem>
            <SelectItem value="MND-GH-012" className="text-xs">
              Accra Overdue Pool
            </SelectItem>
            <SelectItem value="MND-ZM-007" className="text-xs">
              Copperbelt Supply Chain
            </SelectItem>
          </SelectContent>
        </Select>

        <div className="ml-auto flex flex-wrap items-center gap-2 text-[11px] text-muted-foreground">
          <span className="rounded-full bg-muted/80 px-2.5 py-0.5 font-medium">
            {periodCfg.rangeLabel}
          </span>
          {filters.currency !== 'USD' && (
            <span className="rounded-full bg-primary/10 px-2.5 py-0.5 font-mono text-[10.5px] text-primary">
              1 USD = {currencyCfg.rateFromUsd} {currencyCfg.code}
            </span>
          )}
          <span className="rounded-full border border-border/70 bg-background/70 px-2.5 py-0.5 font-medium text-foreground">
            {role.shortName}
          </span>
        </div>
      </div>

      {/* Export Dialog */}
      <Dialog open={exportOpen} onOpenChange={setExportOpen}>
        <DialogContent className="max-w-md rounded-2xl">
          <DialogHeader>
            <DialogTitle className="text-base">Export Overview Report</DialogTitle>
            <DialogDescription className="text-xs">
              Includes metrics for {periodCfg.label} in {filters.currency} ({filters.jurisdiction === 'All' ? 'All jurisdictions' : filters.jurisdiction}). Exports are logged in your organization audit history.
            </DialogDescription>
          </DialogHeader>
          <div className="grid grid-cols-3 gap-2.5 py-2">
            {(['CSV', 'PDF', 'XLSX'] as const).map(fmt => (
              <Button
                key={fmt}
                variant="outline"
                onClick={() => {
                  onExport(fmt);
                  setExportOpen(false);
                }}
                className="flex h-16 flex-col gap-1.5 rounded-xl"
              >
                <Download className="size-4 text-primary" />
                <span className="text-xs font-semibold">{fmt}</span>
              </Button>
            ))}
          </div>
          <p className="text-[11px] text-muted-foreground">
            Restricted fields are automatically omitted based on your active role.
          </p>
        </DialogContent>
      </Dialog>
      </div>
    </div>
  );
}
