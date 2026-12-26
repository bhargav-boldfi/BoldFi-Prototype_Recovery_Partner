import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { REGEXP_ONLY_DIGITS } from 'input-otp';
import { toast } from 'sonner';
import {
  AlertCircle,
  ArrowRight,
  Building2,
  CheckCircle2,
  ChevronRight,
  KeyRound,
  Loader2,
  Lock,
  Sparkles,
  UserRound,
} from 'lucide-react';
import { BoldFiSpinnerOverlay } from '@/components/boldfi-loader';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { InputOTP, InputOTPGroup, InputOTPSlot } from '@/components/ui/input-otp';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { cn } from '@/lib/utils';
import {
  DEMO_OTP_CODE,
  DEMO_PARTNER_ID,
  signInPartnerSession,
} from './auth-session';

const CODE_LENGTH = 6;
const ID_PATTERN = /^[A-Za-z0-9._-]{3,32}$/;
const EASE = [0.22, 1, 0.36, 1] as const;

const primaryButton = cn(
  'group relative h-11 w-full overflow-hidden',
  'rounded-xl bg-gradient-to-b from-primary to-[#0046db]',
  'text-[13px] font-semibold tracking-tight text-white',
  'shadow-[0_10px_24px_-10px_rgba(0,82,255,0.48),inset_0_1px_0_rgba(255,255,255,0.22)]',
  'transition-[color,background-color,box-shadow,border-color] duration-200',
  'hover:brightness-[1.04] hover:shadow-[0_12px_28px_-10px_rgba(0,82,255,0.56),inset_0_1px_0_rgba(255,255,255,0.28)]',
  'active:brightness-[0.98] disabled:cursor-not-allowed disabled:opacity-65',
);

const otpSlotClass = (hasError: boolean) =>
  cn(
    'h-12 w-full rounded-xl',
    'border border-white/80 bg-white/70 backdrop-blur-md dark:border-white/[0.12] dark:bg-white/[0.05]',
    'text-lg font-semibold tabular-nums text-foreground',
    'shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_2px_8px_-4px_rgba(15,23,42,0.12)] dark:shadow-none',
    'transition-[color,background-color,box-shadow,border-color] duration-200',
    'first:rounded-xl first:border-l last:rounded-xl',
    'data-[active=true]:border-primary data-[active=true]:bg-white/95 data-[active=true]:ring-3 data-[active=true]:ring-primary/15',
    hasError && 'border-destructive bg-destructive/[0.03] data-[active=true]:border-destructive data-[active=true]:ring-destructive/15',
  );

const wait = (ms: number) => new Promise<void>(resolve => setTimeout(resolve, ms));

function validateId(value: string): string | undefined {
  const id = value.trim();
  if (!id) return 'Enter your Partner ID to continue.';
  if (!ID_PATTERN.test(id)) return 'Use 3–32 letters, numbers, dots, hyphens, or underscores.';
  return undefined;
}

export function SignInFooter({ onNavigate }: { onNavigate: (path: string) => void }) {
  return (
    <div
      className={cn(
        'flex items-center justify-between gap-3',
        'rounded-xl border border-white/75 bg-white/60 px-4 py-2.5 backdrop-blur-md shadow-[inset_0_1px_0_rgba(255,255,255,0.85)]',
        'text-[11.5px] text-muted-foreground',
        'dark:border-white/[0.10] dark:bg-white/[0.045] dark:shadow-none',
      )}
    >
      <span>New recovery partner firm?</span>
      <button
        type="button"
        className="inline-flex items-center gap-1 rounded-md px-1.5 py-1 text-xs font-semibold text-primary transition-colors hover:bg-primary/[0.08]"
        onClick={() => onNavigate('/sign-up')}
      >
        Request onboarding
        <ChevronRight className="size-3.5" aria-hidden="true" />
      </button>
    </div>
  );
}

export function SignInBody({ onNavigate }: { onNavigate: (path: string) => void }) {
  const reduceMotion = useReducedMotion();
  const [step, setStep] = useState<'id' | 'code'>('id');
  const [partnerId, setPartnerId] = useState('');
  const [code, setCode] = useState('');
  const [errors, setErrors] = useState<Partial<Record<'partnerId' | 'code' | 'form', string>>>({});
  const [checkingId, setCheckingId] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [done, setDone] = useState(false);
  const [shakeKey, setShakeKey] = useState(0);

  const idRef = useRef<HTMLInputElement>(null);
  const codeRef = useRef<HTMLInputElement>(null);
  const mountedRef = useRef(true);

  const busy = checkingId || verifying || done;
  const idLooksValid = ID_PATTERN.test(partnerId.trim()) && !errors.partnerId;

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      if (step === 'code') codeRef.current?.focus();
      else idRef.current?.focus();
    }, 160);
    return () => window.clearTimeout(timer);
  }, [step]);

  const continueWithId = async () => {
    if (busy) return;
    const id = partnerId.trim();
    const idError = validateId(id);
    if (idError) {
      setErrors({ partnerId: idError });
      idRef.current?.focus();
      return;
    }

    setCheckingId(true);
    setErrors({});
    await wait(480);
    if (!mountedRef.current) return;

    if (id.toUpperCase() !== DEMO_PARTNER_ID) {
      setCheckingId(false);
      setErrors({ partnerId: `Partner ID "${id}" not recognized. Enter ${DEMO_PARTNER_ID} for access.` });
      idRef.current?.focus();
      return;
    }

    setPartnerId(id.toUpperCase());
    setCheckingId(false);
    setStep('code');
  };

  const verifyCode = async (codeValue: string) => {
    if (busy) return;
    if (codeValue.length !== CODE_LENGTH) {
      setErrors({ code: `Enter all ${CODE_LENGTH} digits from your authenticator.` });
      codeRef.current?.focus();
      return;
    }

    setVerifying(true);
    setErrors({});
    await wait(580);
    if (!mountedRef.current) return;

    if (codeValue !== DEMO_OTP_CODE) {
      setVerifying(false);
      setCode('');
      setShakeKey(k => k + 1);
      setErrors({ code: `Invalid verification code. Enter ${DEMO_OTP_CODE} to continue.` });
      requestAnimationFrame(() => codeRef.current?.focus());
      return;
    }

    signInPartnerSession(partnerId.trim());
    setDone(true);
    await wait(440);
    if (mountedRef.current) onNavigate('/dashboard');
  };

  return (
    <>
      <BoldFiSpinnerOverlay
        open={checkingId || verifying || done}
        label={
          done
            ? 'Credentials verified · Launching Recovery Portal…'
            : verifying
              ? 'Verifying 6-digit MFA code…'
              : 'Looking up Recovery Partner entity…'
        }
        sublabel="Securing TLS 1.3 session and mandate permissions"
      />

      {/* Step progress bar */}
      <div className="mb-6 flex items-center gap-2 rounded-xl border border-white/75 bg-white/55 px-3 py-2 shadow-[inset_0_1px_0_rgba(255,255,255,0.85)] backdrop-blur-md dark:border-white/[0.09] dark:bg-white/[0.04] dark:shadow-none">
        <div className="flex flex-1 items-center gap-2">
          <span
            className={cn(
              'grid size-5 shrink-0 place-items-center rounded-full text-[10px] font-semibold tabular-nums',
              step === 'id' ? 'bg-primary text-white shadow-[0_2px_8px_rgba(0,82,255,0.28)]' : 'bg-success/15 text-success',
            )}
          >
            {step === 'code' ? '✓' : '1'}
          </span>
          <span className={cn('text-[11px] font-medium', step === 'id' ? 'text-foreground' : 'text-muted-foreground')}>
            Partner ID
          </span>
          <span className="h-px flex-1 bg-border/80" />
        </div>
        <div className="flex items-center gap-2">
          <span
            className={cn(
              'grid size-5 shrink-0 place-items-center rounded-full text-[10px] font-semibold tabular-nums',
              step === 'code' ? 'bg-primary text-white shadow-[0_2px_8px_rgba(0,82,255,0.28)]' : 'bg-muted text-muted-foreground',
            )}
          >
            2
          </span>
          <span className={cn('text-[11px] font-medium', step === 'code' ? 'text-foreground' : 'text-muted-foreground')}>
            MFA Code
          </span>
        </div>
      </div>

      <div className="grid">
        <StepPanel active={step === 'id'} offscreenX={-24}>
          <header className="mb-6 flex flex-col gap-1.5">
            <span className="text-[10.5px] font-bold uppercase tracking-[0.16em] text-primary">
              RECOVERY PARTNER ACCESS
            </span>
            <h1 className="text-[24px] font-semibold leading-tight tracking-[-0.025em] text-foreground sm:text-[26px]">
              Sign in to BoldFi
            </h1>
            <p className="text-[12.5px] leading-relaxed text-muted-foreground">
              Authenticate with your registered Recovery Partner ID or institutional SSO.
            </p>
          </header>

          <form
            className="flex flex-col gap-4"
            noValidate
            onSubmit={e => {
              e.preventDefault();
              void continueWithId();
            }}
          >
            <Field
              id="signin-partner-id"
              label="Recovery Partner ID"
              error={errors.partnerId}
              hint={
                !partnerId ? (
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => {
                      setPartnerId(DEMO_PARTNER_ID);
                      setErrors({});
                    }}
                    className="inline-flex items-center gap-1 rounded-full border border-primary/20 bg-primary/[0.06] px-2 py-0.5 text-[10px] font-semibold text-primary hover:bg-primary/10"
                  >
                    <Sparkles className="size-2.5" />
                    Use {DEMO_PARTNER_ID}
                  </button>
                ) : undefined
              }
            >
              {props => (
                <>
                  <UserRound className="size-4 shrink-0 text-muted-foreground" strokeWidth={1.85} />
                  <Input
                    {...props}
                    ref={idRef}
                    name="username"
                    type="text"
                    placeholder={`e.g. ${DEMO_PARTNER_ID}`}
                    autoComplete="username"
                    autoCapitalize="none"
                    spellCheck={false}
                    disabled={busy}
                    value={partnerId}
                    onChange={e => {
                      setPartnerId(e.target.value);
                      setErrors({});
                    }}
                    className="h-full min-w-0 flex-1 border-0 bg-transparent px-0 text-[13px] font-medium shadow-none focus-visible:ring-0"
                  />
                  {idLooksValid && <CheckCircle2 className="size-4 shrink-0 text-success" />}
                </>
              )}
            </Field>

            <Button type="submit" disabled={busy} className={primaryButton}>
              {checkingId ? (
                <>
                  <Loader2 className="size-4 animate-spin" />
                  Verifying Partner ID…
                </>
              ) : (
                <>
                  Continue to verification
                  <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
                </>
              )}
            </Button>

            <div className="flex items-center gap-3 py-1 text-[10.5px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
              <Separator className="flex-1" />
              <span>OR</span>
              <Separator className="flex-1" />
            </div>

            <Button
              type="button"
              variant="outline"
              disabled={busy}
              onClick={() =>
                toast.info('Enterprise SSO', {
                  description: 'SAML 2.0 / OIDC identity federation is configured via your partner administrator.',
                })
              }
              className="group h-14 w-full justify-between rounded-xl border-white/80 bg-white/65 px-3.5 backdrop-blur-md hover:border-primary/35 hover:bg-white/85 dark:border-white/[0.11] dark:bg-white/[0.045]"
            >
              <span className="flex items-center gap-3">
                <span className="grid size-9 place-items-center rounded-lg bg-primary/10 text-primary ring-1 ring-inset ring-primary/15">
                  <Building2 className="size-4.5" />
                </span>
                <span className="flex flex-col items-start text-left">
                  <span className="text-[12px] font-semibold text-foreground">Continue with institutional SSO</span>
                  <span className="text-[11px] font-normal text-muted-foreground">Okta, Entra ID, or PingFederate</span>
                </span>
              </span>
              <span className="flex items-center gap-1.5">
                <span className="hidden rounded-md border border-border/70 bg-muted/70 px-1.5 py-0.5 text-[10px] font-semibold text-muted-foreground sm:inline-block">
                  SAML 2.0
                </span>
                <ChevronRight className="size-4 text-muted-foreground transition-transform group-hover:translate-x-0.5" />
              </span>
            </Button>

            <p className="pt-1 text-center text-[11px] leading-relaxed text-muted-foreground">
              Hardware MFA and SAML 2.0 federation enforced across all licensed recovery partner tenants.
            </p>
          </form>
        </StepPanel>

        <StepPanel active={step === 'code'} offscreenX={24}>
          <header className="mb-6 flex flex-col gap-1.5">
            <span className="text-[10.5px] font-bold uppercase tracking-[0.16em] text-primary">
              TWO-FACTOR VERIFICATION
            </span>
            <h1 className="text-[24px] font-semibold leading-tight tracking-[-0.025em] text-foreground sm:text-[26px]">
              Enter security code
            </h1>
            <p className="text-[12.5px] leading-relaxed text-muted-foreground">
              Provide the 6-digit verification code from your authenticator app.
            </p>
          </header>

          <form
            className="flex flex-col gap-4"
            noValidate
            onSubmit={e => {
              e.preventDefault();
              void verifyCode(code);
            }}
          >
            <div className="flex h-15 items-center gap-3 rounded-xl border border-primary/20 bg-primary/[0.06] pl-3 pr-2 backdrop-blur-md">
              <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-gradient-to-br from-[#041C4B] to-primary text-xs font-semibold text-white">
                {partnerId.trim().slice(0, 2).toUpperCase() || 'RP'}
              </span>
              <div className="min-w-0 flex-1 leading-tight">
                <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                  Verified Partner ID
                </p>
                <p className="mt-0.5 truncate font-mono text-xs font-semibold text-foreground">{partnerId.trim()}</p>
              </div>
              <Button
                type="button"
                variant="ghost"
                disabled={busy}
                onClick={() => {
                  setStep('id');
                  setCode('');
                  setErrors({});
                }}
                className="h-8 rounded-lg px-2.5 text-xs font-semibold text-primary hover:bg-primary/10"
              >
                Switch ID
              </Button>
            </div>

            <div className="flex flex-col gap-2.5">
              <div className="flex items-center justify-between gap-2">
                <Label htmlFor="signin-code" className="text-[12px] font-semibold text-foreground">
                  Authenticator code
                </Label>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => {
                    setCode(DEMO_OTP_CODE);
                    setErrors({});
                    void verifyCode(DEMO_OTP_CODE);
                  }}
                  className="inline-flex items-center gap-1 rounded-full border border-primary/20 bg-primary/[0.06] px-2 py-0.5 text-[10px] font-semibold text-primary hover:bg-primary/10"
                >
                  <KeyRound className="size-2.5" />
                  Fill code ({DEMO_OTP_CODE})
                </button>
              </div>

              <motion.div
                key={shakeKey}
                animate={shakeKey && !reduceMotion ? { x: [0, -8, 8, -5, 5, 0] } : { x: 0 }}
                transition={{ duration: 0.36 }}
              >
                <InputOTP
                  id="signin-code"
                  ref={codeRef}
                  maxLength={CODE_LENGTH}
                  pattern={REGEXP_ONLY_DIGITS}
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  value={code}
                  disabled={busy}
                  containerClassName="w-full gap-2.5"
                  onChange={v => {
                    setCode(v);
                    setErrors({});
                  }}
                  onComplete={v => void verifyCode(v)}
                >
                  <InputOTPGroup className="grid flex-1 grid-cols-3 gap-2">
                    {[0, 1, 2].map(i => <InputOTPSlot key={i} index={i} className={otpSlotClass(Boolean(errors.code))} />)}
                  </InputOTPGroup>
                  <span className="h-0.5 w-2 shrink-0 rounded-full bg-border" />
                  <InputOTPGroup className="grid flex-1 grid-cols-3 gap-2">
                    {[3, 4, 5].map(i => <InputOTPSlot key={i} index={i} className={otpSlotClass(Boolean(errors.code))} />)}
                  </InputOTPGroup>
                </InputOTP>
              </motion.div>

              <p className={cn('flex min-h-5 items-center gap-1.5 text-[11px]', errors.code ? 'text-destructive' : 'text-muted-foreground')}>
                {errors.code ? <AlertCircle className="size-3.5 shrink-0" /> : <Lock className="size-3 shrink-0" />}
                {errors.code ?? 'Codes refresh automatically every 30 seconds.'}
              </p>
            </div>

            <Button type="submit" disabled={busy} className={primaryButton}>
              {done ? (
                <>
                  <CheckCircle2 className="size-4" />
                  Authenticated · Opening Portal
                </>
              ) : verifying ? (
                <>
                  <Loader2 className="size-4 animate-spin" />
                  Verifying session…
                </>
              ) : (
                <>
                  Verify and sign in
                  <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
                </>
              )}
            </Button>

            <div className="flex items-center justify-between pt-1">
              <button
                type="button"
                disabled={busy}
                onClick={() => {
                  setStep('id');
                  setCode('');
                  setErrors({});
                }}
                className="text-xs font-medium text-muted-foreground hover:text-foreground"
              >
                ← Back to Partner ID
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={() =>
                  toast.info('Authenticator recovery', {
                    description: 'Contact your Partner Administrator to issue a temporary hardware token bypass.',
                  })
                }
                className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
              >
                Lost authenticator?
                <ChevronRight className="size-3.5" />
              </button>
            </div>
          </form>
        </StepPanel>
      </div>
    </>
  );
}

function StepPanel({ active, offscreenX, children }: { active: boolean; offscreenX: number; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    if (ref.current) ref.current.inert = !active;
  }, [active]);

  return (
    <motion.div
      ref={ref}
      aria-hidden={!active}
      initial={false}
      animate={{ opacity: active ? 1 : 0, x: reduceMotion || active ? 0 : offscreenX }}
      transition={{ duration: reduceMotion ? 0 : 0.28, ease: EASE }}
      className={cn('col-start-1 row-start-1 flex flex-col', !active && 'pointer-events-none')}
    >
      {children}
    </motion.div>
  );
}

function Field({
  id,
  label,
  error,
  hint,
  children,
}: {
  id: string;
  label: string;
  error?: string;
  hint?: ReactNode;
  children: (props: { id: string; 'aria-invalid': boolean; 'aria-describedby'?: string }) => ReactNode;
}) {
  const messageId = `${useId()}-message`;
  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between gap-2">
        <Label htmlFor={id} className="text-[12px] font-semibold text-foreground">{label}</Label>
        {hint}
      </div>
      <div
        className={cn(
          'flex h-11 items-center gap-2.5 rounded-xl border bg-white/70 px-3.5 backdrop-blur-md transition-[border-color,background-color,box-shadow] duration-150 focus-within:bg-white/95 focus-within:ring-3',
          error
            ? 'border-destructive focus-within:ring-destructive/15'
            : 'border-white/80 hover:border-primary/40 focus-within:border-primary focus-within:ring-primary/15',
          'dark:border-white/[0.12] dark:bg-white/[0.05]',
        )}
      >
        {children({ id, 'aria-invalid': Boolean(error), 'aria-describedby': error ? messageId : undefined })}
      </div>
      {error && (
        <p id={messageId} role="alert" className="flex items-start gap-1.5 text-[11px] text-destructive">
          <AlertCircle className="mt-0.5 size-3.5 shrink-0" />
          <span>{error}</span>
        </p>
      )}
    </div>
  );
}
