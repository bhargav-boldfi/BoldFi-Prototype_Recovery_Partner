import { useEffect, useState } from 'react';

export const DEMO_PARTNER_ID = 'RCP-BLF-001';
export const DEMO_OTP_CODE = '123456';

const SESSION_KEY = 'boldfi.recovery-partner.session.v1';

export interface AuthSessionState {
  authenticated: boolean;
  partnerId?: string;
  signedInAt?: string;
}

function readSession(): AuthSessionState {
  if (typeof window === 'undefined') return { authenticated: false };
  try {
    const raw = window.sessionStorage.getItem(SESSION_KEY);
    if (!raw) return { authenticated: false };
    const parsed = JSON.parse(raw) as AuthSessionState;
    return parsed?.authenticated ? parsed : { authenticated: false };
  } catch {
    return { authenticated: false };
  }
}

let sessionCache: AuthSessionState = readSession();
const listeners = new Set<() => void>();

function notify() {
  for (const listener of listeners) listener();
}

export function getAuthSession(): AuthSessionState {
  return sessionCache;
}

export function signInPartnerSession(partnerId: string): void {
  sessionCache = {
    authenticated: true,
    partnerId: partnerId.trim().toUpperCase(),
    signedInAt: new Date().toISOString(),
  };
  if (typeof window !== 'undefined') {
    try {
      window.sessionStorage.setItem(SESSION_KEY, JSON.stringify(sessionCache));
    } catch {
      // Ignore storage errors in private browsing
    }
  }
  notify();
}

export function signOutPartnerSession(): void {
  sessionCache = { authenticated: false };
  if (typeof window !== 'undefined') {
    try {
      window.sessionStorage.removeItem(SESSION_KEY);
    } catch {
      // Ignore storage errors
    }
  }
  notify();
}

export function useAuthSession(): AuthSessionState {
  const [session, setSession] = useState<AuthSessionState>(() => getAuthSession());
  useEffect(() => {
    const sync = () => setSession(getAuthSession());
    listeners.add(sync);
    return () => {
      listeners.delete(sync);
    };
  }, []);
  return session;
}
