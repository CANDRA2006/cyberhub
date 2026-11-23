import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import type { Session, User } from '@supabase/supabase-js';
import { supabase } from '@/lib/supabase';
import { getAuthRedirectUrl, getPasswordResetRedirectUrl, withTimeout } from '@/lib/authRedirect';

const AUTH_REQUEST_TIMEOUT_MS = 15_000;
const USERNAME_REQUEST_TIMEOUT_MS = 7_000;

type AuthContextValue = {
  session: Session | null;
  user: User | null;
  isLoading: boolean;
  isGuest: boolean;
  setGuestMode: (enabled: boolean) => void;
  signUp: (email: string, password: string, metadata?: Record<string, unknown>) => ReturnType<typeof supabase.auth.signUp>;
  verifySignupOtp: (email: string, token: string) => ReturnType<typeof supabase.auth.verifyOtp>;
  signIn: (email: string, password: string) => ReturnType<typeof supabase.auth.signInWithPassword>;
  resendSignup: (email: string) => ReturnType<typeof supabase.auth.resend>;
  resetPassword: (email: string) => ReturnType<typeof supabase.auth.resetPasswordForEmail>;
  checkUsernameAvailability: (username: string) => Promise<{ available: boolean | null; error: Error | null }>;
  signOut: () => ReturnType<typeof supabase.auth.signOut>;
};

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isGuest, setIsGuest] = useState(false);

  useEffect(() => {
    let alive = true;
    let receivedAuthEvent = false;
    const restoreTimeout = setTimeout(() => {
      if (alive && !receivedAuthEvent) setIsLoading(false);
    }, 10_000);
    void supabase.auth.getSession().then(({ data, error }) => {
      if (!alive) return;
      if (error) console.warn('Unable to restore auth session:', error.message);
      if (!receivedAuthEvent) setSession(data.session);
    }).catch((error: unknown) => {
      if (alive) console.warn('Unable to restore auth session:', error);
    }).finally(() => {
      clearTimeout(restoreTimeout);
      if (alive) setIsLoading(false);
    });
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      receivedAuthEvent = true;
      setSession(nextSession);
      if (nextSession) setIsGuest(false);
      setIsLoading(false);
    });
    return () => { alive = false; clearTimeout(restoreTimeout); subscription.unsubscribe(); };
  }, []);

  const value = useMemo<AuthContextValue>(() => ({
    session,
    user: session?.user ?? null,
    isLoading,
    isGuest,
    setGuestMode: (enabled) => setIsGuest(enabled),
    signUp: (email, password, metadata) => withTimeout(
      supabase.auth.signUp({ email, password, options: { data: metadata } }),
      AUTH_REQUEST_TIMEOUT_MS,
      'Registration request timed out.',
    ),
    verifySignupOtp: (email, token) => withTimeout(
      supabase.auth.verifyOtp({ email, token, type: 'email' }),
      AUTH_REQUEST_TIMEOUT_MS,
      'Email verification timed out.',
    ),
    signIn: (email, password) => withTimeout(
      supabase.auth.signInWithPassword({ email, password }),
      AUTH_REQUEST_TIMEOUT_MS,
      'Sign-in request timed out.',
    ),
    resendSignup: (email) => withTimeout(
      supabase.auth.resend({ type: 'signup', email }),
      AUTH_REQUEST_TIMEOUT_MS,
      'Resend request timed out.',
    ),
    resetPassword: (email) => withTimeout(
      supabase.auth.resetPasswordForEmail(email, { redirectTo: getPasswordResetRedirectUrl() }),
      AUTH_REQUEST_TIMEOUT_MS,
      'Password recovery request timed out.',
    ),
    checkUsernameAvailability: async (username) => {
      try {
        const { data, error } = await withTimeout(
          supabase.rpc('is_username_available', { requested_username: username }),
          USERNAME_REQUEST_TIMEOUT_MS,
          'Username check timed out.',
        );
        return { available: typeof data === 'boolean' ? data : null, error: error ? new Error(error.message) : null };
      } catch (cause) {
        return { available: null, error: cause instanceof Error ? cause : new Error('Username check failed.') };
      }
    },
    signOut: () => supabase.auth.signOut(),
  }), [session, isLoading, isGuest]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used inside AuthProvider.');
  return context;
}
