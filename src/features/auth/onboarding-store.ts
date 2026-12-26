import { useEffect, useState } from 'react';

export type PartnerBillingPlanId = 'growth' | 'enterprise' | 'institutional';

export interface PartnerBillingPlan {
  id: PartnerBillingPlanId;
  name: string;
  badge?: string;
  monthlyUsd: number;
  annualUsd: number;
  includedCapacity: string;
}

export const PARTNER_BILLING_PLANS: PartnerBillingPlan[] = [
  {
    id: 'growth',
    name: 'Growth Recovery Agency',
    monthlyUsd: 1450,
    annualUsd: 1200,
    includedCapacity: 'Up to 25 seats · 100K API calls/mo',
  },
  {
    id: 'enterprise',
    name: 'Enterprise Recovery Desk',
    badge: 'Recommended',
    monthlyUsd: 3200,
    annualUsd: 2700,
    includedCapacity: '50 seats + add-ons · 250K API calls/mo',
  },
  {
    id: 'institutional',
    name: 'Institutional Enforcement',
    monthlyUsd: 5800,
    annualUsd: 4900,
    includedCapacity: 'Unlimited seats · 1M API calls/mo + SLA',
  },
];

export type PartnerApplicationStatus =
  | 'In Progress'
  | 'Submitted'
  | 'Under KYB Review'
  | 'Information Required'
  | 'Resubmitted'
  | 'Approved';

export interface PartnerRemediationItem {
  id: string;
  section: string;
  requestedBy: string;
  requestedAt: string;
  reason: string;
  responseNote: string;
  status: 'Open' | 'Resolved';
}

export interface PartnerOnboardingState {
  applicationRef: string;
  firstName: string;
  lastName: string;
  email: string;
  country: string;
  jobTitle: string;
  emailVerified: boolean;
  organization: {
    legalName: string;
    licenceNumber: string;
    countryOfIncorporation: string;
  };
  ubo: {
    fullName: string;
    ownershipPct: number;
    nationality: string;
    controlType: 'Direct Shareholding' | 'Indirect Control' | 'Senior Managing Official';
    idType: 'Passport' | 'National ID';
    idNumber: string;
    pep: 'No' | 'Yes (Disclosed)';
  };
  banking: {
    bankName: string;
    accountHolder: string;
    iban: string;
    swiftBic: string;
    currency: string;
    autoDebitAuthorized: boolean;
  };
  billingPlan: {
    planId: PartnerBillingPlanId;
    billingCycle: 'monthly' | 'annual';
  };
  termsAccepted: boolean;
  privacyAccepted: boolean;
  applicationStatus: PartnerApplicationStatus;
  remediation: PartnerRemediationItem[];
  lastSavedAt: string;
}

const STORAGE_KEY = 'boldfi.recovery-partner.onboarding.v1';

export const INITIAL_PARTNER_ONBOARDING: PartnerOnboardingState = {
  applicationRef: 'RCP-ONB-2026-0482',
  firstName: 'Sylvia',
  lastName: 'Wanjiku',
  email: 's.wanjiku@apexrecovery.co.ke',
  country: 'Kenya',
  jobTitle: 'Managing Partner',
  emailVerified: false,
  organization: {
    legalName: 'Apex Recovery Partners Ltd',
    licenceNumber: 'DCA-KE-2024-882',
    countryOfIncorporation: 'Kenya',
  },
  ubo: {
    fullName: 'Sylvia Wanjiku',
    ownershipPct: 38,
    nationality: 'Kenyan',
    controlType: 'Direct Shareholding',
    idType: 'Passport',
    idNumber: 'AK74****19',
    pep: 'No',
  },
  banking: {
    bankName: 'Standard Chartered Kenya',
    accountHolder: 'Apex Recovery Partners Ltd',
    iban: 'KE44SCBL01000849201842',
    swiftBic: 'SCBLKENX',
    currency: 'USD',
    autoDebitAuthorized: true,
  },
  billingPlan: {
    planId: 'enterprise',
    billingCycle: 'annual',
  },
  termsAccepted: true,
  privacyAccepted: true,
  applicationStatus: 'In Progress',
  remediation: [
    {
      id: 'REM-01',
      section: 'Licensing & KYB Verification',
      requestedBy: 'BoldFi Partner KYB Desk',
      requestedAt: '24 Dec 2026 · 14:05 UTC',
      reason: 'Upload renewed Ghana Licensed Recovery Operator certificate (LRO-GH) and countersigned UBO declaration.',
      responseNote: '',
      status: 'Open',
    },
  ],
  lastSavedAt: '14:15 UTC',
};

function readStore(): PartnerOnboardingState {
  if (typeof window === 'undefined') return INITIAL_PARTNER_ONBOARDING;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return INITIAL_PARTNER_ONBOARDING;
    return { ...INITIAL_PARTNER_ONBOARDING, ...JSON.parse(raw) };
  } catch {
    return INITIAL_PARTNER_ONBOARDING;
  }
}

let stateCache: PartnerOnboardingState = readStore();
const listeners = new Set<() => void>();

export function updatePartnerOnboarding(
  updater:
    | Partial<PartnerOnboardingState>
    | ((prev: PartnerOnboardingState) => PartnerOnboardingState),
): PartnerOnboardingState {
  const base = typeof updater === 'function' ? updater(stateCache) : { ...stateCache, ...updater };
  stateCache = {
    ...base,
    lastSavedAt: new Date().toISOString().slice(11, 16) + ' UTC',
  };
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(stateCache));
    } catch {
      // Ignore storage errors
    }
  }
  for (const l of listeners) l();
  return stateCache;
}

export function usePartnerOnboarding(): [
  PartnerOnboardingState,
  typeof updatePartnerOnboarding,
] {
  const [state, setState] = useState<PartnerOnboardingState>(() => stateCache);
  useEffect(() => {
    const sync = () => setState(stateCache);
    listeners.add(sync);
    return () => {
      listeners.delete(sync);
    };
  }, []);
  return [state, updatePartnerOnboarding];
}
