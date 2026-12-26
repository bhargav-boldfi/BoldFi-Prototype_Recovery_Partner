
import { Fragment, type ReactNode } from "react";
import { motion } from "framer-motion";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { cn } from "@/lib/utils";

export interface BreadcrumbEntry {
  label: string;
  /** When provided, the entry renders as an interactive breadcrumb link. */
  onClick?: () => void;
}

interface PageHeaderProps {
  title: string;
  description?: string;
  /** Breadcrumb trail; the final entry represents the current page. */
  crumbs?: BreadcrumbEntry[];
  actions?: ReactNode;
  className?: string;
}

const headerMotion = {
  initial: { opacity: 0, y: 8 },
  animate: { opacity: 1, y: 0 },
  transition: {
    duration: 0.4,
    ease: [0.22, 1, 0.36, 1] as const,
  },
};

/**
 * Reusable institutional page heading.
 *
 * Supports an optional breadcrumb trail, page title,
 * description and right-aligned contextual actions.
 */
export function PageHeader({
  title,
  description,
  crumbs = [],
  actions,
  className,
}: PageHeaderProps) {
  return (
    <motion.header
      {...headerMotion}
      className={cn(
        "relative isolate mb-7 flex flex-col justify-between gap-5 overflow-hidden sm:flex-row sm:items-end",
        className
      )}
    >
      {/* Glassy blue ribbon artwork */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 overflow-hidden rounded-[inherit]"
      >
        <img
          src={`${import.meta.env.BASE_URL}Glassy%20Blue%20Ribbon%20Flow.png`}
          alt=""
          className="absolute inset-0 size-full object-cover object-[68%_56%] opacity-90 dark:opacity-40"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-white/[0.94] via-white/[0.78] to-white/[0.38] dark:from-[#0d1728]/95 dark:via-[#0d1728]/80 dark:to-[#0d1728]/45" />
        <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/90 to-transparent" />
      </div>

      {/* Subtle ambient accent */}
      <div className="pointer-events-none absolute -left-5 -top-5 size-28 rounded-full bg-primary/[0.035] blur-3xl" />

      {/* PAGE CONTEXT */}
      <div className="relative z-10 min-w-0 flex-1">
        {crumbs.length > 0 && (
          <Breadcrumb className="mb-3">
            <BreadcrumbList className="flex-wrap gap-1.5 text-[11px]">
              {crumbs.map((crumb, index) => {
                const isCurrent = index === crumbs.length - 1;

                return (
                  <Fragment key={`${crumb.label}-${index}`}>
                    {index > 0 && (
                      <BreadcrumbSeparator className="text-muted-foreground/40 [&>svg]:size-3" />
                    )}

                    <BreadcrumbItem>
                      {isCurrent ? (
                        <BreadcrumbPage className="font-medium text-primary">
                          {crumb.label}
                        </BreadcrumbPage>
                      ) : crumb.onClick ? (
                        <BreadcrumbLink asChild>
                          <button
                            type="button"
                            onClick={crumb.onClick}
                            className="rounded-sm text-muted-foreground transition-colors duration-200 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30"
                          >
                            {crumb.label}
                          </button>
                        </BreadcrumbLink>
                      ) : (
                        <span className="text-muted-foreground">
                          {crumb.label}
                        </span>
                      )}
                    </BreadcrumbItem>
                  </Fragment>
                );
              })}
            </BreadcrumbList>
          </Breadcrumb>
        )}

        {/* TITLE */}
        <div className="space-y-1.5">
          <h1 className="text-balance text-2xl font-semibold tracking-[-0.035em] text-foreground sm:text-[28px]">
            {title}
          </h1>

          {description && (
            <p className="max-w-3xl text-pretty text-[13px] leading-6 text-muted-foreground sm:text-sm">
              {description}
            </p>
          )}
        </div>
      </div>

      {/* CONTEXTUAL ACTIONS */}
      {actions && (
        <motion.div
          initial={{ opacity: 0, y: 5 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{
            duration: 0.35,
            delay: 0.08,
            ease: "easeOut",
          }}
          className="relative z-10 flex shrink-0 flex-wrap items-center gap-2 sm:justify-end"
        >
          {actions}
        </motion.div>
      )}
    </motion.header>
  );
}
