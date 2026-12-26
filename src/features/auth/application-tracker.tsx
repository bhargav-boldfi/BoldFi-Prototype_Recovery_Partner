import { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { toast } from 'sonner';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Clock3,
  FileCheck2,
  MailCheck,
  Paperclip,
  ShieldCheck,
  Upload,
} from 'lucide-react';
import { BoldFiSpinnerOverlay } from '@/components/boldfi-loader';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { cn } from '@/lib/utils';
import { PARTNER_BILLING_PLANS, usePartnerOnboarding } from './onboarding-store';

type TrackerTab = 'status' | 'remediation';
const EASE = [0.22, 1, 0.36, 1] as const;

const PIPELINE_STEPS = [
  { id: 'submitted', label: 'Submitted' },
  { id: 'kyb', label: 'KYB Check' },
  { id: 'licences', label: 'Licences' },
  { id: 'banking', label: 'Bank & Plan' },
  { id: 'decision', label: 'Approval' },
];

export function ApplicationTrackerView({
  initialTab = 'status',
  onNavigate,
}: {
  initialTab?: TrackerTab;
  onNavigate: (path: string) => void;
}) {
  const reduceMotion = useReducedMotion();
  const [state, setState] = usePartnerOnboarding();
  const [tab, setTab] = useState<TrackerTab>(initialTab);
  const [submitting, setSubmitting] = useState(false);
  const [attachedFile, setAttachedFile] = useState<Record<string, string>>({});

  const openRequests = state.remediation.filter(r => r.status === 'Open');
  const activePlan = PARTNER_BILLING_PLANS.find(p => p.id === state.billingPlan.planId) ?? PARTNER_BILLING_PLANS[1];
  const stageIdx = state.applicationStatus === 'Resubmitted' ? 3 : 2;

  const handleSubmitRemediation = (id: string) => {
    const target = state.remediation.find(r => r.id === id);
    if (!target) return;
    if (!target.responseNote.trim() && !attachedFile[id]) {
      toast.error('Attach supporting evidence or enter a response before submitting.');
      return;
    }

    setSubmitting(true);
    window.setTimeout(() => {
      setState(prev => ({
        ...prev,
        applicationStatus: 'Resubmitted',
        remediation: prev.remediation.map(item =>
          item.id === id
            ? { ...item, status: 'Resolved', responseNote: item.responseNote.trim() || `Attached ${attachedFile[id]}` }
            : item,
        ),
      }));
      setSubmitting(false);
      toast.success('Remediation sent to BoldFi KYB Desk');
      setTab('status');
    }, 380);
  };

  return (
    <div className="flex flex-col gap-3.5">
      <BoldFiSpinnerOverlay
        open={submitting}
        label="Submitting remediation to BoldFi KYB Desk…"
        sublabel="Attaching verified licence evidence and updating application dossier"
      />

      <header className="space-y-2">
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 text-[10.5px] font-bold uppercase tracking-[0.16em] text-primary">
            <ShieldCheck className="size-3.5" />
            PARTNER APPLICATION · {state.applicationRef}
          </span>
          <button
            type="button"
            onClick={() => onNavigate('/sign-in')}
            className="inline-flex items-center gap-1 text-[11px] font-semibold text-muted-foreground hover:text-primary"
          >
            <ArrowLeft className="size-3" />
            Sign in
          </button>
        </div>

        <div className="flex items-center gap-1 rounded-xl border border-white/75 bg-white/50 p-1 backdrop-blur-md dark:border-white/[0.10] dark:bg-white/[0.04]">
          <button
            type="button"
            onClick={() => setTab('status')}
            className={cn(
              'flex flex-1 items-center justify-center gap-1.5 rounded-lg py-1.5 text-xs font-semibold transition-colors',
              tab === 'status' ? 'bg-white/90 text-primary shadow-xs dark:bg-primary/20' : 'text-muted-foreground hover:text-foreground',
            )}
          >
            <Clock3 className="size-3.5" />
            Application Status
          </button>
          <button
            type="button"
            onClick={() => setTab('remediation')}
            className={cn(
              'flex flex-1 items-center justify-center gap-1.5 rounded-lg py-1.5 text-xs font-semibold transition-colors',
              tab === 'remediation' ? 'bg-white/90 text-primary shadow-xs dark:bg-primary/20' : 'text-muted-foreground hover:text-foreground',
            )}
          >
            <AlertCircle className="size-3.5" />
            Remediation
            {openRequests.length > 0 && (
              <span className="rounded-full bg-warning/15 px-1.5 py-0.5 text-[10px] font-bold text-warning">
                {openRequests.length}
              </span>
            )}
          </button>
        </div>
      </header>

      <AnimatePresence mode="wait" initial={false}>
        {tab === 'status' ? (
          <motion.div
            key="tracker-status"
            initial={reduceMotion ? false : { opacity: 0, x: -12 }}
            animate={{ opacity: 1, x: 0 }}
            exit={reduceMotion ? undefined : { opacity: 0, x: 12 }}
            transition={{ duration: 0.2, ease: EASE }}
            className="flex flex-col gap-3"
          >
            <div className="rounded-2xl border border-primary/20 bg-primary/[0.06] p-3.5">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-primary">
                    BOLDFI PARTNER ONBOARDING QUEUE
                  </p>
                  <h1 className="mt-0.5 text-base font-semibold text-foreground">{state.organization.legalName}</h1>
                </div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-2.5 py-0.5 text-[10.5px] font-semibold text-primary">
                  <span className="size-1.5 animate-pulse rounded-full bg-current" />
                  {state.applicationStatus}
                </span>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
                Once approved, your <span className="font-semibold text-foreground">Recovery Partner credentials</span> arrive automatically at{' '}
                <span className="font-mono font-semibold text-primary">{state.email}</span>.
              </p>
            </div>

            <div className="rounded-xl border border-white/80 bg-white/60 p-3 dark:border-white/[0.10] dark:bg-white/[0.04]">
              <p className="mb-2.5 text-[10.5px] font-semibold uppercase tracking-wider text-muted-foreground">Verification Progress</p>
              <div className="flex items-center gap-1">
                {PIPELINE_STEPS.map((st, idx) => {
                  const done = idx < stageIdx;
                  const active = idx === stageIdx;
                  return (
                    <div key={st.id} className="flex flex-1 flex-col items-center gap-1 text-center">
                      <span
                        className={cn(
                          'grid size-5 place-items-center rounded-full text-[10px] font-semibold',
                          done && 'bg-success text-white',
                          active && 'bg-primary text-white ring-3 ring-primary/20',
                          !done && !active && 'bg-muted text-muted-foreground',
                        )}
                      >
                        {done ? <Check className="size-3" strokeWidth={2.8} /> : idx + 1}
                      </span>
                      <span className={cn('text-[10px] font-medium', active ? 'font-semibold text-primary' : 'text-muted-foreground')}>
                        {st.label}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5 text-xs">
              <div className="rounded-xl border border-white/75 bg-white/60 p-2.5 dark:border-white/[0.09] dark:bg-white/[0.04]">
                <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">Subscription Plan</p>
                <p className="mt-1 truncate font-semibold text-foreground">{activePlan.name}</p>
                <p className="text-[11px] text-muted-foreground">Auto-debit authorized</p>
              </div>
              <div className="rounded-xl border border-white/75 bg-white/60 p-2.5 dark:border-white/[0.09] dark:bg-white/[0.04]">
                <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">Payout Bank</p>
                <p className="mt-1 truncate font-mono text-[11px] font-semibold text-foreground">{state.banking.iban}</p>
                <p className="text-[11px] text-muted-foreground">{state.banking.bankName}</p>
              </div>
            </div>

            {openRequests.length > 0 ? (
              <button
                type="button"
                onClick={() => setTab('remediation')}
                className="flex items-center justify-between gap-3 rounded-xl border border-warning/30 bg-warning/[0.07] px-3.5 py-2.5 text-left text-xs hover:bg-warning/[0.12]"
              >
                <div className="flex items-center gap-2.5">
                  <AlertCircle className="size-4 shrink-0 text-warning" />
                  <div>
                    <p className="font-semibold text-foreground">{openRequests.length} Clarification Requested</p>
                    <p className="text-[11px] text-muted-foreground">Submit renewed licence document to finalize approval</p>
                  </div>
                </div>
                <ArrowRight className="size-4 shrink-0 text-warning" />
              </button>
            ) : (
              <div className="flex items-center gap-2.5 rounded-xl border border-success/25 bg-success/[0.06] px-3.5 py-2.5 text-xs">
                <MailCheck className="size-4 shrink-0 text-success" />
                <span className="text-muted-foreground">All remediation items resolved. Awaiting final BoldFi sign-off.</span>
              </div>
            )}
          </motion.div>
        ) : (
          <motion.div
            key="tracker-remediation"
            initial={reduceMotion ? false : { opacity: 0, x: 12 }}
            animate={{ opacity: 1, x: 0 }}
            exit={reduceMotion ? undefined : { opacity: 0, x: -12 }}
            transition={{ duration: 0.2, ease: EASE }}
            className="flex flex-col gap-3"
          >
            <div>
              <h1 className="text-lg font-semibold tracking-tight text-foreground">KYB Clarifications &amp; Evidence</h1>
              <p className="text-xs text-muted-foreground">Respond directly to BoldFi requests without restarting registration.</p>
            </div>

            {state.remediation.map(item => {
              const resolved = item.status === 'Resolved';
              return (
                <div key={item.id} className="glass-card flex flex-col gap-2.5 rounded-2xl border border-white/80 p-3.5 dark:border-white/[0.10]">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[10.5px] font-semibold text-muted-foreground">{item.id} · {item.section}</span>
                    <span className={cn('rounded-full px-2 py-0.5 text-[10px] font-semibold', resolved ? 'bg-success/15 text-success' : 'bg-warning/15 text-warning')}>
                      {item.status}
                    </span>
                  </div>
                  <p className="rounded-xl bg-muted/60 p-2.5 text-xs leading-relaxed text-foreground dark:bg-white/[0.04]">{item.reason}</p>
                  {resolved ? (
                    <div className="flex items-center gap-2 rounded-lg bg-success/[0.06] px-3 py-2 text-xs text-success">
                      <CheckCircle2 className="size-4 shrink-0" />
                      <span className="truncate font-medium">Submitted: {item.responseNote}</span>
                    </div>
                  ) : (
                    <>
                      <div className="space-y-1.5">
                        <Label htmlFor={`rem-${item.id}`} className="text-[11.5px] font-semibold">Partner response note</Label>
                        <Textarea
                          id={`rem-${item.id}`}
                          rows={2}
                          value={item.responseNote}
                          onChange={e =>
                            setState(prev => ({
                              ...prev,
                              remediation: prev.remediation.map(r => (r.id === item.id ? { ...r, responseNote: e.target.value } : r)),
                            }))
                          }
                          placeholder="Confirm licence attachment or clarify ownership…"
                          className="resize-none rounded-xl text-xs"
                        />
                      </div>
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            const fileName = 'Ghana_LRO_Licence_Renewal_2027.pdf';
                            setAttachedFile(prev => ({ ...prev, [item.id]: fileName }));
                            toast.success('Document attached', { description: fileName });
                          }}
                          className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-white/80 bg-white/65 px-2.5 text-[11px] font-semibold text-foreground hover:border-primary/40"
                        >
                          {attachedFile[item.id] ? (
                            <>
                              <Paperclip className="size-3 text-success" />
                              <span className="max-w-36 truncate">{attachedFile[item.id]}</span>
                            </>
                          ) : (
                            <>
                              <Upload className="size-3 text-primary" />
                              Attach evidence PDF
                            </>
                          )}
                        </button>
                        <Button type="button" size="sm" onClick={() => handleSubmitRemediation(item.id)} className="h-8 gap-1 rounded-lg bg-primary px-3 text-xs font-semibold text-white">
                          <FileCheck2 className="size-3.5" />
                          Submit Response
                        </Button>
                      </div>
                    </>
                  )}
                </div>
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
