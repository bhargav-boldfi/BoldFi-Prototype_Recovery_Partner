import { createPortal } from 'react-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { cn } from '@/lib/utils';

export function BoldFiSpinner({
  size = 'md',
  className,
}: {
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}) {
  const dims =
    size === 'sm' ? 'size-12' : size === 'lg' ? 'size-24' : 'size-18';
  const iconDims =
    size === 'sm' ? 'size-6' : size === 'lg' ? 'size-11' : 'size-9';

  return (
    <div className={cn('relative grid place-items-center', dims, className)} aria-hidden="true">
      {/* Soft ambient halo */}
      <span className="absolute inset-0 rounded-full bg-[#0052FF]/15 blur-xl" />

      {/* Rotating dual-tone arc around the BoldFi emblem */}
      <svg
        viewBox="0 0 100 100"
        className="absolute inset-0 size-full animate-spin [animation-duration:1.15s]"
      >
        <defs>
          <linearGradient id="boldfi-spin-grad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#0052FF" />
            <stop offset="55%" stopColor="#00A8FF" />
            <stop offset="100%" stopColor="#00E6B8" />
          </linearGradient>
        </defs>
        <circle
          cx="50"
          cy="50"
          r="44"
          fill="none"
          stroke="currentColor"
          strokeOpacity="0.1"
          strokeWidth="5"
        />
        <circle
          cx="50"
          cy="50"
          r="44"
          fill="none"
          stroke="url(#boldfi-spin-grad)"
          strokeWidth="5.5"
          strokeLinecap="round"
          strokeDasharray="175 110"
        />
      </svg>

      {/* Center medallion holding the attached BoldFi emblem */}
      <span className="relative grid size-[68%] place-items-center rounded-full border border-white/60 bg-white/95 shadow-[0_6px_22px_rgba(4,28,75,0.16)] dark:border-white/15 dark:bg-[#0D1728]/95">
        <img
          src={`${import.meta.env.BASE_URL}boldfi-spinner-mark.png`}
          alt=""
          className={cn('object-contain', iconDims)}
        />
      </span>
    </div>
  );
}

export function BoldFiSpinnerOverlay({
  open,
  label = 'Authenticating BoldFi session…',
  sublabel = 'Verifying institutional credentials and entitlements',
  fullScreen = true,
  className,
}: {
  open: boolean;
  label?: string;
  sublabel?: string;
  fullScreen?: boolean;
  className?: string;
}) {
  const reduceMotion = useReducedMotion();

  const overlay = (
    <AnimatePresence>
      {open && (
        <motion.div
          role="status"
          aria-live="polite"
          initial={reduceMotion ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={reduceMotion ? undefined : { opacity: 0 }}
          transition={{ duration: 0.2 }}
          className={cn(
            fullScreen ? 'fixed inset-0 z-[999]' : 'absolute inset-0 z-50 rounded-[inherit]',
            'flex flex-col items-center justify-center gap-4 px-6 text-center',
            'bg-white/65 backdrop-blur-md dark:bg-[#041C4B]/70',
            className,
          )}
        >
          <motion.div
            initial={reduceMotion ? false : { scale: 0.94, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={reduceMotion ? undefined : { scale: 0.96, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="flex flex-col items-center gap-3.5 rounded-3xl border border-slate-200/80 bg-white/92 px-8 py-6 shadow-[0_24px_60px_rgba(4,28,75,0.18)] backdrop-blur-xl dark:border-white/15 dark:bg-[#0D1728]/92"
          >
            <BoldFiSpinner size="lg" />
            <div className="space-y-1">
              <p className="text-sm font-semibold tracking-tight text-[#041C4B] dark:text-white">
                {label}
              </p>
              {sublabel && (
                <p className="max-w-xs text-xs text-slate-500 dark:text-slate-400">
                  {sublabel}
                </p>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );

  if (fullScreen && typeof document !== 'undefined') {
    return createPortal(overlay, document.body);
  }

  return overlay;
}
