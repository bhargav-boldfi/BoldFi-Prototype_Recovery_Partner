import { useEffect, useState, type FormEvent, type ReactNode } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { REGEXP_ONLY_DIGITS } from 'input-otp';
import { toast } from 'sonner';
import {
  ArrowLeft,
  ArrowRight,
  BriefcaseBusiness,
  Building2,
  Check,
  CheckCircle2,
  CreditCard,
  FileCheck2,
  Globe,
  KeyRound,
  Landmark,
  Loader2,
  Mail,
  MailCheck,
  Network,
  Percent,
  RotateCw,
  ShieldCheck,
  Sparkles,
  UserRound,
} from 'lucide-react';
import { BoldFiSpinnerOverlay } from '@/components/boldfi-loader';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { InputOTP, InputOTPGroup, InputOTPSlot } from '@/components/ui/input-otp';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';
import { ApplicationTrackerView } from './application-tracker';
import {
  PARTNER_BILLING_PLANS,
  usePartnerOnboarding,
  type PartnerBillingPlanId,
} from './onboarding-store';

type SignUpStep = 'account' | 'verify-email' | 'ubo' | 'banking' | 'plan' | 'submitted' | 'tracker' | 'remediation';
const DEMO_VERIFY_CODE = '749205';
const EASE = [0.22, 1, 0.36, 1] as const;

const STEP_META: { id: 'account' | 'verify-email' | 'ubo' | 'banking' | 'plan'; label: string }[] = [
  { id: 'account', label: 'Firm' },
  { id: 'verify-email', label: 'Email' },
  { id: 'ubo', label: 'UBO' },
  { id: 'banking', label: 'Bank' },
  { id: 'plan', label: 'Plan' },
];

const primaryCtaClass = cn(
  'group relative h-11 w-full overflow-hidden rounded-xl bg-gradient-to-b from-primary to-[#0046db]',
  'text-[13px] font-semibold tracking-tight text-white',
  'shadow-[0_10px_24px_-10px_rgba(0,82,255,0.48),inset_0_1px_0_rgba(255,255,255,0.22)]',
  'hover:brightness-[1.04] active:brightness-[0.98] disabled:cursor-not-allowed disabled:opacity-65',
);

const backBtnClass = cn(
  'h-11 rounded-xl border-white/80 bg-white/65 px-4 text-xs font-semibold text-muted-foreground backdrop-blur-md',
  'hover:border-primary/30 hover:bg-white/90 hover:text-foreground dark:border-white/[0.11] dark:bg-white/[0.045]',
);

const inputInnerClass =
  'h-full min-w-0 flex-1 border-0 bg-transparent px-0 text-[13px] font-medium text-foreground shadow-none placeholder:font-normal placeholder:text-muted-foreground focus-visible:ring-0';

const selectBoxClass = cn(
  'h-11 w-full rounded-xl border border-white/80 bg-white/70 px-3 text-[12.5px] font-medium text-foreground backdrop-blur-md',
  'hover:border-primary/40 focus:border-primary focus:bg-white/95 focus:ring-3 focus:ring-primary/15 focus:outline-none',
  'dark:border-white/[0.12] dark:bg-white/[0.05] dark:[color-scheme:dark]',
);

const otpSlotClass =
  'h-12 w-full rounded-xl border border-white/80 bg-white/70 text-lg font-semibold tabular-nums text-foreground backdrop-blur-md first:rounded-xl first:border-l last:rounded-xl data-[active=true]:border-primary data-[active=true]:bg-white/95 data-[active=true]:ring-3 data-[active=true]:ring-primary/15 dark:border-white/[0.12] dark:bg-white/[0.05]';

function maskEmail(email: string): string {
  const [local, domain] = email.split('@');
  if (!local || !domain) return email;
  return `${local.slice(0, 2)}${'*'.repeat(Math.max(3, local.length - 2))}@${domain}`;
}

function resolveInitialStep(path?: string): SignUpStep {
  if (!path) return 'account';
  const low = path.toLowerCase();
  if (low.includes('remediation')) return 'remediation';
  if (low.includes('tracker') || low.includes('application-status')) return 'tracker';
  if (low.includes('verify-email')) return 'verify-email';
  return 'account';
}

function SignUpField({
  id,
  label,
  icon,
  valid,
  children,
}: {
  id: string;
  label: string;
  icon?: ReactNode;
  valid?: boolean;
  children: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <Label htmlFor={id} className="text-[12px] font-semibold text-foreground">{label}</Label>
      <div className="flex h-11 items-center gap-2.5 rounded-xl border border-white/80 bg-white/70 px-3.5 backdrop-blur-md transition-colors hover:border-primary/40 focus-within:border-primary focus-within:bg-white/95 focus-within:ring-3 focus-within:ring-primary/15 dark:border-white/[0.12] dark:bg-white/[0.05]">
        {icon && <span className="shrink-0 text-muted-foreground">{icon}</span>}
        {children}
        {valid && <CheckCircle2 className="size-4 shrink-0 text-success" />}
      </div>
    </div>
  );
}

export function SignUpHeaderRight({ onNavigate }: { onNavigate: (path: string) => void }) {
  return (
    <div className="flex items-center gap-2 text-xs text-muted-foreground">
      <span className="hidden sm:inline">Already registered?</span>
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={() => onNavigate('/sign-in')}
        className="h-8 rounded-lg border-white/80 bg-white/65 px-3 text-xs font-semibold text-primary backdrop-blur-md hover:border-primary/40 hover:bg-white/90"
      >
        Sign in
      </Button>
    </div>
  );
}

export function SignUpFooter() {
  const [policyDoc, setPolicyDoc] = useState<'terms' | 'privacy' | null>(null);
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/75 bg-white/60 px-4 py-2.5 text-[11.5px] text-muted-foreground backdrop-blur-md dark:border-white/[0.10] dark:bg-white/[0.045]">
        <div className="flex items-center gap-3">
          <button type="button" onClick={() => setPolicyDoc('terms')} className="font-medium hover:text-primary hover:underline">
            Terms of Use
          </button>
          <span>·</span>
          <button type="button" onClick={() => setPolicyDoc('privacy')} className="font-medium hover:text-primary hover:underline">
            Privacy Policy
          </button>
        </div>
        <button
          type="button"
          onClick={() =>
            toast.info('BoldFi Partner Onboarding Desk', {
              description: 'Recovery partner onboarding support operates Monday–Friday, 07:00–20:00 UTC.',
            })
          }
          className="font-semibold text-primary hover:underline"
        >
          Contact Onboarding Desk
        </button>
      </div>

      <Dialog open={policyDoc !== null} onOpenChange={open => !open && setPolicyDoc(null)}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>
              {policyDoc === 'terms' ? 'BoldFi Recovery Partner Terms of Use' : 'Privacy Notice & Data Processing'}
            </DialogTitle>
            <DialogDescription>
              {policyDoc === 'terms'
                ? 'Recovery partner credentials and mandate eligibility activate only after KYB, licensing, and bank account verification by BoldFi.'
                : 'Beneficial ownership (UBO), licence certificates, and banking records are encrypted at rest and used strictly for regulatory KYB and verified payouts.'}
            </DialogDescription>
          </DialogHeader>
        </DialogContent>
      </Dialog>
    </>
  );
}

export function SignUpBody({ path = '/sign-up', onNavigate }: { path?: string; onNavigate: (path: string) => void }) {
  const reduceMotion = useReducedMotion();
  const [state, setState] = usePartnerOnboarding();
  const [step, setStep] = useState<SignUpStep>(() => resolveInitialStep(path));

  useEffect(() => {
    const resolved = resolveInitialStep(path);
    if (resolved !== 'account') setStep(resolved);
  }, [path]);

  // Step 1
  const [orgName, setOrgName] = useState(state.organization.legalName);
  const [firstName, setFirstName] = useState(state.firstName);
  const [lastName, setLastName] = useState(state.lastName);
  const [email, setEmail] = useState(state.email);
  const [country, setCountry] = useState(state.country);
  const [jobTitle, setJobTitle] = useState(state.jobTitle);

  // Step 2
  const [otp, setOtp] = useState('');
  const [cooldown, setCooldown] = useState(0);

  // Step 3
  const [uboName, setUboName] = useState(state.ubo.fullName);
  const [uboPct, setUboPct] = useState(String(state.ubo.ownershipPct));
  const [uboNat, setUboNat] = useState(state.ubo.nationality);
  const [uboControl, setUboControl] = useState(state.ubo.controlType);
  const [uboIdType, setUboIdType] = useState(state.ubo.idType);
  const [uboIdNo, setUboIdNo] = useState(state.ubo.idNumber);
  const [uboPep, setUboPep] = useState(state.ubo.pep);

  // Step 4
  const [bankName, setBankName] = useState(state.banking.bankName);
  const [accountHolder, setAccountHolder] = useState(state.banking.accountHolder);
  const [iban, setIban] = useState(state.banking.iban);
  const [swiftBic, setSwiftBic] = useState(state.banking.swiftBic);
  const [currency, setCurrency] = useState(state.banking.currency);
  const [autoDebit, setAutoDebit] = useState(state.banking.autoDebitAuthorized);

  // Step 5
  const [planId, setPlanId] = useState<PartnerBillingPlanId>(state.billingPlan.planId);
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'annual'>(state.billingPlan.billingCycle);
  const [termsAccepted, setTermsAccepted] = useState(state.termsAccepted);
  const [privacyAccepted, setPrivacyAccepted] = useState(state.privacyAccepted);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (cooldown <= 0) return;
    const id = window.setInterval(() => setCooldown(s => Math.max(0, s - 1)), 1000);
    return () => window.clearInterval(id);
  }, [cooldown]);

  const activePlan = PARTNER_BILLING_PLANS.find(p => p.id === planId) ?? PARTNER_BILLING_PLANS[1];
  const currentIdx = STEP_META.findIndex(s => s.id === step);
  const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());

  const handleAccountNext = (e: FormEvent) => {
    e.preventDefault();
    if (!orgName.trim() || !firstName.trim() || !lastName.trim() || !emailValid || !jobTitle.trim()) {
      toast.error('Complete all required firm and work email fields.');
      return;
    }
    setSubmitting(true);
    window.setTimeout(() => {
      const appRef = `RCP-ONB-2026-${String(1000 + Math.floor(Math.random() * 8900))}`;
      setState(prev => ({
        ...prev,
        applicationRef: appRef,
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        email: email.trim(),
        country,
        jobTitle: jobTitle.trim(),
        organization: { ...prev.organization, legalName: orgName.trim(), countryOfIncorporation: country },
        banking: { ...prev.banking, accountHolder: orgName.trim() },
      }));
      setAccountHolder(orgName.trim());
      setSubmitting(false);
      setCooldown(30);
      toast.success('Verification code dispatched', { description: `Sent 6-digit code to ${maskEmail(email.trim())}.` });
      setStep('verify-email');
    }, 300);
  };

  const handleVerifyEmail = (codeValue: string) => {
    if (codeValue.length !== 6) {
      toast.error('Enter the 6-digit verification code.');
      return;
    }
    setSubmitting(true);
    window.setTimeout(() => {
      setState(prev => ({ ...prev, emailVerified: true }));
      setSubmitting(false);
      toast.success('Organization email verified');
      setStep('ubo');
    }, 280);
  };

  const handleUboNext = (e: FormEvent) => {
    e.preventDefault();
    const pct = Number(uboPct);
    if (!uboName.trim() || !uboNat.trim() || !uboIdNo.trim() || !Number.isFinite(pct) || pct <= 0 || pct > 100) {
      toast.error('Enter valid UBO details and ownership percentage (1–100%).');
      return;
    }
    setState(prev => ({
      ...prev,
      ubo: { fullName: uboName.trim(), ownershipPct: pct, nationality: uboNat.trim(), controlType: uboControl, idType: uboIdType, idNumber: uboIdNo.trim(), pep: uboPep },
    }));
    setStep('banking');
  };

  const handleBankingNext = (e: FormEvent) => {
    e.preventDefault();
    if (!bankName.trim() || !accountHolder.trim() || !iban.trim() || !swiftBic.trim()) {
      toast.error('Complete all primary bank & IBAN fields.');
      return;
    }
    if (!autoDebit) {
      toast.error('Authorize automatic deduction for partner platform subscription fees.');
      return;
    }
    setState(prev => ({
      ...prev,
      banking: { bankName: bankName.trim(), accountHolder: accountHolder.trim(), iban: iban.trim().toUpperCase(), swiftBic: swiftBic.trim().toUpperCase(), currency, autoDebitAuthorized: true },
    }));
    setStep('plan');
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!termsAccepted || !privacyAccepted) {
      toast.error('Accept Terms of Use and KYB/Compliance Consent before submitting.');
      return;
    }
    setSubmitting(true);
    window.setTimeout(() => {
      setState(prev => ({
        ...prev,
        termsAccepted: true,
        privacyAccepted: true,
        applicationStatus: 'Submitted',
        billingPlan: { planId, billingCycle },
      }));
      setSubmitting(false);
      toast.success('Partner onboarding request sent to BoldFi');
      setStep('submitted');
    }, 380);
  };

  if (step === 'tracker' || step === 'remediation') {
    return <ApplicationTrackerView initialTab={step === 'remediation' ? 'remediation' : 'status'} onNavigate={onNavigate} />;
  }

  return (
    <div className="flex flex-col">
      <BoldFiSpinnerOverlay
        open={submitting}
        label={
          step === 'plan'
            ? 'Submitting partner dossier to BoldFi…'
            : step === 'verify-email'
              ? 'Verifying organization email…'
              : 'Registering Recovery Partner dossier…'
        }
        sublabel="Validating KYB, licensing, and billing setup"
      />

      {step !== 'submitted' && (
        <div className="mb-4 flex items-center gap-1.5">
          {STEP_META.map((item, idx) => {
            const completed = currentIdx > idx;
            const active = currentIdx === idx;
            return (
              <div key={item.id} className={cn('flex items-center gap-1', idx < STEP_META.length - 1 && 'flex-1')}>
                <button
                  type="button"
                  disabled={!completed}
                  onClick={() => completed && setStep(item.id)}
                  className={cn('flex items-center gap-1.5 rounded-full', completed ? 'cursor-pointer hover:opacity-80' : 'cursor-default')}
                >
                  <span
                    className={cn(
                      'grid size-5 shrink-0 place-items-center rounded-full text-[10px] font-semibold tabular-nums',
                      active && 'bg-primary text-white shadow-[0_2px_8px_rgba(0,82,255,0.3)]',
                      completed && 'bg-success/15 text-success ring-1 ring-success/25',
                      !active && !completed && 'bg-muted text-muted-foreground',
                    )}
                  >
                    {completed ? <Check className="size-3" strokeWidth={2.8} /> : idx + 1}
                  </span>
                  <span className={cn('hidden text-[11px] font-semibold whitespace-nowrap sm:inline', active ? 'text-foreground' : 'text-muted-foreground')}>
                    {item.label}
                  </span>
                </button>
                {idx < STEP_META.length - 1 && <span className={cn('h-px flex-1', completed ? 'bg-success/40' : 'bg-border/80')} />}
              </div>
            );
          })}
        </div>
      )}

      <AnimatePresence mode="wait" initial={false}>
        {step === 'account' && (
          <motion.form
            key="step-account"
            initial={reduceMotion ? false : { opacity: 0, x: 14 }}
            animate={{ opacity: 1, x: 0 }}
            exit={reduceMotion ? undefined : { opacity: 0, x: -14 }}
            transition={{ duration: 0.2, ease: EASE }}
            onSubmit={handleAccountNext}
            className="flex flex-col gap-3"
          >
            <header className="space-y-1">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-[10.5px] font-bold uppercase tracking-[0.16em] text-primary">
                  <Building2 className="size-3.5" />
                  STEP 1 OF 5 · RECOVERY FIRM
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setOrgName('Apex Recovery Partners Ltd');
                    setFirstName('Sylvia');
                    setLastName('Wanjiku');
                    setEmail('s.wanjiku@apexrecovery.co.ke');
                    setJobTitle('Managing Partner');
                  }}
                  className="inline-flex items-center gap-1 rounded-full border border-primary/20 bg-primary/[0.06] px-2.5 py-0.5 text-[10px] font-semibold text-primary hover:bg-primary/10"
                >
                  <Sparkles className="size-2.5" />
                  Autofill sample
                </button>
              </div>
              <h1 className="text-[24px] font-semibold leading-tight tracking-[-0.025em] sm:text-[26px]">Register your firm</h1>
              <p className="text-[12.5px] text-muted-foreground">Licensed recovery partner onboarding. Establish your corporate profile and primary representative.</p>
            </header>

            <SignUpField id="reg-org" label="Legal firm name *" icon={<Building2 className="size-4" />} valid={orgName.trim().length >= 3}>
              <Input id="reg-org" value={orgName} onChange={e => setOrgName(e.target.value)} required className={inputInnerClass} />
            </SignUpField>

            <div className="grid grid-cols-2 gap-2.5">
              <SignUpField id="reg-fn" label="First name *" icon={<UserRound className="size-4" />} valid={firstName.trim().length >= 2}>
                <Input id="reg-fn" value={firstName} onChange={e => setFirstName(e.target.value)} required className={inputInnerClass} />
              </SignUpField>
              <SignUpField id="reg-ln" label="Last name *" valid={lastName.trim().length >= 2}>
                <Input id="reg-ln" value={lastName} onChange={e => setLastName(e.target.value)} required className={inputInnerClass} />
              </SignUpField>
            </div>

            <SignUpField id="reg-email" label="Work email *" icon={<Mail className="size-4" />} valid={emailValid}>
              <Input id="reg-email" type="email" value={email} onChange={e => setEmail(e.target.value)} required className={inputInnerClass} />
            </SignUpField>

            <div className="grid grid-cols-2 gap-2.5">
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="reg-jur" className="text-[12px] font-semibold">Primary jurisdiction *</Label>
                <div className="relative">
                  <Globe className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
                  <select id="reg-jur" value={country} onChange={e => setCountry(e.target.value)} className={cn(selectBoxClass, 'pl-9')}>
                    <option value="Kenya">Kenya</option>
                    <option value="Nigeria">Nigeria</option>
                    <option value="Ghana">Ghana</option>
                    <option value="Tanzania">Tanzania</option>
                    <option value="United Kingdom">United Kingdom</option>
                  </select>
                </div>
              </div>
              <SignUpField id="reg-job" label="Designation *" icon={<BriefcaseBusiness className="size-4" />}>
                <Input id="reg-job" value={jobTitle} onChange={e => setJobTitle(e.target.value)} required className={inputInnerClass} />
              </SignUpField>
            </div>

            <Button type="submit" disabled={submitting} className={cn(primaryCtaClass, 'mt-1')}>
              Next: Verify Organization Email
              <ArrowRight className="ml-1.5 size-4 transition-transform group-hover:translate-x-1" />
            </Button>
          </motion.form>
        )}

        {step === 'verify-email' && (
          <motion.div
            key="step-verify"
            initial={reduceMotion ? false : { opacity: 0, x: 14 }}
            animate={{ opacity: 1, x: 0 }}
            exit={reduceMotion ? undefined : { opacity: 0, x: -14 }}
            transition={{ duration: 0.2, ease: EASE }}
            className="flex flex-col gap-3.5"
          >
            <header className="space-y-1">
              <span className="text-[10.5px] font-bold uppercase tracking-[0.16em] text-primary">STEP 2 OF 5 · EMAIL VERIFICATION</span>
              <h1 className="text-[24px] font-semibold leading-tight tracking-[-0.025em] sm:text-[26px]">Confirm organization inbox</h1>
              <p className="text-[12.5px] text-muted-foreground">
                Enter the 6-digit code sent to <span className="font-mono font-semibold text-foreground">{maskEmail(email)}</span>.
              </p>
            </header>

            <div className="flex items-center justify-between rounded-xl border border-primary/20 bg-primary/[0.06] px-3.5 py-2.5 text-xs">
              <div className="flex items-center gap-3">
                <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-gradient-to-br from-[#041C4B] to-primary text-white">
                  <MailCheck className="size-4" />
                </span>
                <div>
                  <p className="font-semibold">{orgName}</p>
                  <p className="font-mono text-[10.5px] text-muted-foreground">{state.applicationRef}</p>
                </div>
              </div>
              <Button type="button" variant="ghost" size="sm" onClick={() => setStep('account')} className="h-8 text-xs font-semibold text-primary">
                Edit details
              </Button>
            </div>

            <div className="flex flex-col gap-2">
              <div className="flex items-center justify-between">
                <Label htmlFor="verify-otp" className="text-[12.5px] font-semibold">6-digit code</Label>
                <button
                  type="button"
                  onClick={() => {
                    setOtp(DEMO_VERIFY_CODE);
                    handleVerifyEmail(DEMO_VERIFY_CODE);
                  }}
                  className="inline-flex items-center gap-1 rounded-full border border-primary/20 bg-primary/[0.06] px-2.5 py-0.5 text-[10px] font-semibold text-primary"
                >
                  <KeyRound className="size-2.5" />
                  Fill &amp; verify ({DEMO_VERIFY_CODE})
                </button>
              </div>
              <InputOTP id="verify-otp" maxLength={6} pattern={REGEXP_ONLY_DIGITS} inputMode="numeric" value={otp} onChange={setOtp} onComplete={handleVerifyEmail} containerClassName="w-full gap-2.5">
                <InputOTPGroup className="grid flex-1 grid-cols-3 gap-2">
                  {[0, 1, 2].map(i => <InputOTPSlot key={i} index={i} className={otpSlotClass} />)}
                </InputOTPGroup>
                <span className="h-0.5 w-2 rounded-full bg-border" />
                <InputOTPGroup className="grid flex-1 grid-cols-3 gap-2">
                  {[3, 4, 5].map(i => <InputOTPSlot key={i} index={i} className={otpSlotClass} />)}
                </InputOTPGroup>
              </InputOTP>
            </div>

            <button
              type="button"
              disabled={cooldown > 0}
              onClick={() => {
                setCooldown(30);
                toast.success('Verification code re-sent');
              }}
              className="inline-flex w-fit items-center gap-1.5 text-xs font-semibold text-primary disabled:text-muted-foreground"
            >
              <RotateCw className="size-3.5" />
              {cooldown > 0 ? `Resend code (${cooldown}s)` : 'Resend verification code'}
            </button>

            <div className="flex gap-2.5 pt-1">
              <Button type="button" variant="outline" onClick={() => setStep('account')} className={backBtnClass}>
                <ArrowLeft className="mr-1 size-3.5" /> Back
              </Button>
              <Button type="button" disabled={submitting || otp.length !== 6} onClick={() => handleVerifyEmail(otp)} className={cn(primaryCtaClass, 'flex-1')}>
                Next: UBO Disclosure
                <ArrowRight className="ml-1.5 size-4" />
              </Button>
            </div>
          </motion.div>
        )}

        {step === 'ubo' && (
          <motion.form
            key="step-ubo"
            initial={reduceMotion ? false : { opacity: 0, x: 14 }}
            animate={{ opacity: 1, x: 0 }}
            exit={reduceMotion ? undefined : { opacity: 0, x: -14 }}
            transition={{ duration: 0.2, ease: EASE }}
            onSubmit={handleUboNext}
            className="flex flex-col gap-3"
          >
            <header className="space-y-1">
              <span className="inline-flex items-center gap-1.5 text-[10.5px] font-bold uppercase tracking-[0.16em] text-primary">
                <Network className="size-3.5" />
                STEP 3 OF 5 · BENEFICIAL OWNERSHIP
              </span>
              <h1 className="text-[24px] font-semibold leading-tight tracking-[-0.025em] sm:text-[26px]">Ultimate Beneficial Owner</h1>
              <p className="text-[12.5px] text-muted-foreground">Disclose natural persons owning or controlling ≥25% equity for KYB/AML screening.</p>
            </header>

            <SignUpField id="ubo-name" label="UBO full legal name *" icon={<UserRound className="size-4" />} valid={uboName.trim().length >= 3}>
              <Input id="ubo-name" value={uboName} onChange={e => setUboName(e.target.value)} required className={inputInnerClass} />
            </SignUpField>

            <div className="grid grid-cols-2 gap-2.5">
              <SignUpField id="ubo-pct" label="Ownership (%) *" icon={<Percent className="size-4" />} valid={Number(uboPct) > 0 && Number(uboPct) <= 100}>
                <Input id="ubo-pct" type="number" min={1} max={100} value={uboPct} onChange={e => setUboPct(e.target.value)} required className={cn(inputInnerClass, 'tabular-nums')} />
              </SignUpField>
              <SignUpField id="ubo-nat" label="Nationality *" icon={<Globe className="size-4" />} valid={uboNat.trim().length >= 2}>
                <Input id="ubo-nat" value={uboNat} onChange={e => setUboNat(e.target.value)} required className={inputInnerClass} />
              </SignUpField>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="ubo-ctrl" className="text-[12px] font-semibold">Control basis</Label>
                <select id="ubo-ctrl" value={uboControl} onChange={e => setUboControl(e.target.value as typeof uboControl)} className={selectBoxClass}>
                  <option value="Direct Shareholding">Direct Shareholding</option>
                  <option value="Indirect Control">Indirect Control</option>
                  <option value="Senior Managing Official">Senior Managing Official</option>
                </select>
              </div>
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="ubo-pep" className="text-[12px] font-semibold">PEP declaration</Label>
                <select id="ubo-pep" value={uboPep} onChange={e => setUboPep(e.target.value as 'No' | 'Yes (Disclosed)')} className={selectBoxClass}>
                  <option value="No">Not a PEP</option>
                  <option value="Yes (Disclosed)">PEP (Requires EDD)</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-[130px_1fr] gap-2.5">
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="ubo-idt" className="text-[12px] font-semibold">ID Document *</Label>
                <select id="ubo-idt" value={uboIdType} onChange={e => setUboIdType(e.target.value as 'Passport' | 'National ID')} className={selectBoxClass}>
                  <option value="Passport">Passport</option>
                  <option value="National ID">National ID</option>
                </select>
              </div>
              <SignUpField id="ubo-idn" label="Document reference *" icon={<FileCheck2 className="size-4" />} valid={uboIdNo.trim().length >= 5}>
                <Input id="ubo-idn" value={uboIdNo} onChange={e => setUboIdNo(e.target.value)} required className={cn(inputInnerClass, 'font-mono uppercase')} />
              </SignUpField>
            </div>

            <div className="flex gap-2.5 pt-1">
              <Button type="button" variant="outline" onClick={() => setStep('verify-email')} className={backBtnClass}>
                <ArrowLeft className="mr-1 size-3.5" /> Back
              </Button>
              <Button type="submit" className={cn(primaryCtaClass, 'flex-1')}>
                Next: Payout Bank &amp; IBAN
                <ArrowRight className="ml-1.5 size-4" />
              </Button>
            </div>
          </motion.form>
        )}

        {step === 'banking' && (
          <motion.form
            key="step-banking"
            initial={reduceMotion ? false : { opacity: 0, x: 14 }}
            animate={{ opacity: 1, x: 0 }}
            exit={reduceMotion ? undefined : { opacity: 0, x: -14 }}
            transition={{ duration: 0.2, ease: EASE }}
            onSubmit={handleBankingNext}
            className="flex flex-col gap-3"
          >
            <header className="space-y-1">
              <span className="inline-flex items-center gap-1.5 text-[10.5px] font-bold uppercase tracking-[0.16em] text-primary">
                <Landmark className="size-3.5" />
                STEP 4 OF 5 · PAYOUT BANKING &amp; IBAN
              </span>
              <h1 className="text-[24px] font-semibold leading-tight tracking-[-0.025em] sm:text-[26px]">Settlement &amp; Auto-Debit Bank</h1>
              <p className="text-[12.5px] text-muted-foreground">Link your corporate bank account for verified commission payouts and platform subscription billing.</p>
            </header>

            <div className="grid grid-cols-2 gap-2.5">
              <SignUpField id="bnk-name" label="Bank institution *" icon={<Landmark className="size-4" />} valid={bankName.trim().length >= 3}>
                <Input id="bnk-name" value={bankName} onChange={e => setBankName(e.target.value)} required className={inputInnerClass} />
              </SignUpField>
              <SignUpField id="bnk-holder" label="Account holder *" icon={<Building2 className="size-4" />} valid={accountHolder.trim().length >= 3}>
                <Input id="bnk-holder" value={accountHolder} onChange={e => setAccountHolder(e.target.value)} required className={inputInnerClass} />
              </SignUpField>
            </div>

            <SignUpField id="bnk-iban" label="IBAN / Account Number *" icon={<CreditCard className="size-4" />} valid={iban.trim().length >= 10}>
              <Input id="bnk-iban" value={iban} onChange={e => setIban(e.target.value)} required className={cn(inputInnerClass, 'font-mono uppercase')} />
            </SignUpField>

            <div className="grid grid-cols-[1fr_130px] gap-2.5">
              <SignUpField id="bnk-swift" label="SWIFT / BIC *" icon={<Globe className="size-4" />} valid={swiftBic.trim().length >= 8}>
                <Input id="bnk-swift" value={swiftBic} onChange={e => setSwiftBic(e.target.value)} required className={cn(inputInnerClass, 'font-mono uppercase')} />
              </SignUpField>
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="bnk-cur" className="text-[12px] font-semibold">Currency</Label>
                <select id="bnk-cur" value={currency} onChange={e => setCurrency(e.target.value)} className={selectBoxClass}>
                  <option value="USD">USD ($)</option>
                  <option value="KES">KES (KSh)</option>
                  <option value="NGN">NGN (₦)</option>
                  <option value="GHS">GHS (GH₵)</option>
                </select>
              </div>
            </div>

            <label className="flex cursor-pointer items-start gap-2.5 rounded-xl border border-primary/25 bg-primary/[0.06] p-3 text-[11.5px] leading-snug">
              <Checkbox checked={autoDebit} onCheckedChange={v => setAutoDebit(Boolean(v))} className="mt-0.5" />
              <span>
                <span className="font-semibold">Direct Debit Mandate:</span> Authorize BoldFi to collect approved platform subscription fees from this account (segregated from recovery proceeds).
              </span>
            </label>

            <div className="flex gap-2.5 pt-1">
              <Button type="button" variant="outline" onClick={() => setStep('ubo')} className={backBtnClass}>
                <ArrowLeft className="mr-1 size-3.5" /> Back
              </Button>
              <Button type="submit" className={cn(primaryCtaClass, 'flex-1')}>
                Next: Select Billing Plan
                <ArrowRight className="ml-1.5 size-4" />
              </Button>
            </div>
          </motion.form>
        )}

        {step === 'plan' && (
          <motion.form
            key="step-plan"
            initial={reduceMotion ? false : { opacity: 0, x: 14 }}
            animate={{ opacity: 1, x: 0 }}
            exit={reduceMotion ? undefined : { opacity: 0, x: -14 }}
            transition={{ duration: 0.2, ease: EASE }}
            onSubmit={handleSubmit}
            className="flex flex-col gap-3"
          >
            <header className="space-y-1">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-[10.5px] font-bold uppercase tracking-[0.16em] text-primary">
                  <CreditCard className="size-3.5" />
                  STEP 5 OF 5 · SUBSCRIPTION PLAN
                </span>
                <div className="inline-flex rounded-lg border border-white/80 bg-white/55 p-0.5 text-[10px]">
                  {(['monthly', 'annual'] as const).map(c => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setBillingCycle(c)}
                      className={cn('rounded-md px-2 py-0.5 font-semibold capitalize', billingCycle === c ? 'bg-primary text-white' : 'text-muted-foreground')}
                    >
                      {c === 'annual' ? 'Annual (-15%)' : 'Monthly'}
                    </button>
                  ))}
                </div>
              </div>
              <h1 className="text-[24px] font-semibold leading-tight tracking-[-0.025em] sm:text-[26px]">Select Subscription Tier</h1>
            </header>

            <div className="flex flex-col gap-2">
              {PARTNER_BILLING_PLANS.map(plan => {
                const active = planId === plan.id;
                const price = billingCycle === 'annual' ? plan.annualUsd : plan.monthlyUsd;
                return (
                  <button
                    key={plan.id}
                    type="button"
                    onClick={() => setPlanId(plan.id)}
                    className={cn(
                      'flex items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 text-left transition-all',
                      active
                        ? 'border-primary/35 bg-primary/[0.08] ring-2 ring-primary/15'
                        : 'border-white/80 bg-white/60 hover:border-primary/35 dark:border-white/[0.10] dark:bg-white/[0.04]',
                    )}
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="text-[12px] font-semibold text-foreground">{plan.name}</span>
                        {plan.badge && <span className="rounded-full bg-primary/10 px-2 py-0.5 text-[9.5px] font-semibold text-primary">{plan.badge}</span>}
                      </div>
                      <p className="mt-0.5 truncate text-[11px] text-muted-foreground">{plan.includedCapacity}</p>
                    </div>
                    <div className="flex items-center gap-2.5">
                      <span className="text-sm font-semibold tabular-nums">${price.toLocaleString()}<span className="text-[10px] font-normal text-muted-foreground">/mo</span></span>
                      <span className={cn('grid size-4.5 place-items-center rounded-full border', active ? 'border-primary bg-primary text-white' : 'border-border')}>
                        {active && <Check className="size-3" strokeWidth={2.8} />}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="space-y-1.5 rounded-xl border border-white/75 bg-white/55 p-2.5 dark:border-white/[0.10] dark:bg-white/[0.04]">
              <label className="flex cursor-pointer items-start gap-2 text-[11px] leading-snug text-muted-foreground">
                <Checkbox checked={termsAccepted} onCheckedChange={v => setTermsAccepted(Boolean(v))} className="mt-0.5" />
                <span>I confirm accuracy and accept the BoldFi Recovery Partner Agreement &amp; Billing Schedule.</span>
              </label>
              <label className="flex cursor-pointer items-start gap-2 text-[11px] leading-snug text-muted-foreground">
                <Checkbox checked={privacyAccepted} onCheckedChange={v => setPrivacyAccepted(Boolean(v))} className="mt-0.5" />
                <span>I consent to KYB, licence, UBO &amp; bank account verification by BoldFi.</span>
              </label>
            </div>

            <div className="flex gap-2.5">
              <Button type="button" variant="outline" onClick={() => setStep('banking')} className={backBtnClass}>
                <ArrowLeft className="mr-1 size-3.5" /> Back
              </Button>
              <Button type="submit" disabled={submitting} className={cn(primaryCtaClass, 'flex-1')}>
                {submitting ? <Loader2 className="mr-2 size-4 animate-spin" /> : null}
                Submit Onboarding Request
                <ArrowRight className="ml-1.5 size-4" />
              </Button>
            </div>
          </motion.form>
        )}

        {step === 'submitted' && (
          <motion.div
            key="step-submitted"
            initial={reduceMotion ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25, ease: EASE }}
            className="flex flex-col gap-4"
          >
            <div className="glass-card rounded-2xl border border-success/30 bg-gradient-to-br from-success/[0.10] via-white/75 to-white/60 p-4 dark:via-white/[0.04]">
              <div className="flex items-start gap-3">
                <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-success/15 text-success ring-1 ring-success/25">
                  <CheckCircle2 className="size-5" />
                </span>
                <div className="space-y-1">
                  <span className="text-[10px] font-bold uppercase tracking-[0.14em] text-success">REQUEST SENT · {state.applicationRef}</span>
                  <h1 className="text-lg font-semibold leading-snug">Onboarding request submitted to BoldFi</h1>
                  <p className="text-xs leading-relaxed text-muted-foreground">
                    Once approved, your <span className="font-semibold text-foreground">Recovery Partner credentials</span> arrive at{' '}
                    <span className="font-mono font-semibold text-primary">{email}</span>.
                  </p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5 text-xs">
              <div className="rounded-xl border border-white/75 bg-white/60 p-3 dark:border-white/[0.09] dark:bg-white/[0.04]">
                <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">Firm</p>
                <p className="mt-1 truncate font-semibold">{orgName}</p>
                <p className="mt-0.5 text-[11px] text-muted-foreground">UBO: {uboName} ({uboPct}%)</p>
              </div>
              <div className="rounded-xl border border-white/75 bg-white/60 p-3 dark:border-white/[0.09] dark:bg-white/[0.04]">
                <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">Plan &amp; Bank</p>
                <p className="mt-1 truncate font-semibold">{activePlan.name}</p>
                <p className="mt-0.5 truncate font-mono text-[10.5px] text-muted-foreground">{iban}</p>
              </div>
            </div>

            <div className="flex flex-col gap-2 pt-1">
              <Button
                type="button"
                onClick={() => {
                  setStep('tracker');
                  onNavigate('/sign-up/tracker');
                }}
                className={primaryCtaClass}
              >
                Track Application &amp; Remediation
                <ArrowRight className="ml-1.5 size-4" />
              </Button>
              <Button type="button" variant="outline" onClick={() => onNavigate('/sign-in')} className={cn(backBtnClass, 'w-full')}>
                <ShieldCheck className="mr-1.5 size-3.5 text-primary" />
                Return to Partner Sign In
              </Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
