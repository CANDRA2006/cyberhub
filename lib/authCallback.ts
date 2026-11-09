import { supabase } from '@/lib/supabase';

type ExchangeResult = Awaited<ReturnType<typeof supabase.auth.exchangeCodeForSession>>;
const exchanges = new Map<string, Promise<ExchangeResult>>();

/** A browser session can deliver the same callback both to Expo Router and WebBrowser. */
export function exchangeAuthCodeForSession(code: string) {
  const existing = exchanges.get(code);
  if (existing) return existing;

  const request = supabase.auth.exchangeCodeForSession(code);
  exchanges.set(code, request);
  void request.then(
    () => setTimeout(() => exchanges.delete(code), 60_000),
    () => setTimeout(() => exchanges.delete(code), 60_000),
  );
  return request;
}
