import { useEffect, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useLocalSearchParams, router, type Href } from 'expo-router';
import { Feather } from '@expo/vector-icons';
import * as Linking from 'expo-linking';
import type { EmailOtpType, Session } from '@supabase/supabase-js';
import { useTranslation } from 'react-i18next';
import { COLORS, LIGHT_COLORS } from '@/constants/Colors';
import { useTheme } from '@/context/ThemeContext';
import { supabase } from '@/lib/supabase';
import { exchangeAuthCodeForSession } from '@/lib/authCallback';
import { withTimeout } from '@/lib/authRedirect';
import { getFriendlyAuthError } from '@/lib/authErrors';

export default function AuthCallbackScreen() {
  const { t } = useTranslation();
  const translateRef = useRef(t);
  useEffect(() => { translateRef.current = t; }, [t]);
  const { theme } = useTheme();
  const colors = theme === 'dark' ? COLORS : LIGHT_COLORS;
  const routeParams = useLocalSearchParams<{
    code?: string | string[];
    token_hash?: string | string[];
    type?: string | string[];
    access_token?: string | string[];
    refresh_token?: string | string[];
    error?: string | string[];
    error_code?: string | string[];
    error_description?: string | string[];
  }>();
  const url = Linking.useLinkingURL();
  const parsed = useMemo(() => {
    const query = Linking.parse(url ?? '').queryParams ?? {};
    const fragment = new URLSearchParams(url?.split('#')[1] ?? '');
    const value = (key: string) => {
      const fromRoute = routeParams[key as keyof typeof routeParams];
      const fromQuery = query[key];
      const fromFragment = fragment.get(key);
      const first = Array.isArray(fromRoute) ? fromRoute[0] : fromRoute;
      const queryValue = Array.isArray(fromQuery) ? fromQuery[0] : fromQuery;
      return first ?? queryValue ?? fromFragment ?? undefined;
    };
    return {
      code: value('code'),
      tokenHash: value('token_hash'),
      type: value('type'),
      accessToken: value('access_token'),
      refreshToken: value('refresh_token'),
      error: value('error') ?? value('error_code') ?? value('error_description'),
    };
  }, [url, routeParams]);
  const [result, setResult] = useState<{ linkKey: string; error: string } | null>(null);
  const handledLink = useRef('\u0000');
  const isRecovery = parsed.type === 'recovery';
  const hasPayload = Boolean(parsed.code || parsed.tokenHash || (parsed.accessToken && parsed.refreshToken));
  const linkKey = parsed.code ?? parsed.tokenHash ?? (parsed.accessToken && parsed.refreshToken ? `${parsed.accessToken}:${parsed.refreshToken}` : '');
  const callbackErrorMessage = parsed.error
    ? getFriendlyAuthError(new Error(parsed.error), 'verify', t)
    : '';
  const visibleError = parsed.error
    ? callbackErrorMessage
    : !hasPayload
      ? t('auth_error_verification_link')
      : result?.linkKey === linkKey ? result.error : '';
  const processing = !visibleError && result?.linkKey !== linkKey;

  useEffect(() => {
    if (handledLink.current === linkKey) return;
    handledLink.current = linkKey;

    if (parsed.error || (!parsed.code && !parsed.tokenHash && !(parsed.accessToken && parsed.refreshToken))) return;

    let active = true;
    let timedOut = false;
    const timeout = setTimeout(() => {
      timedOut = true;
      if (active) setResult({ linkKey, error: translateRef.current('auth_error_verification_timeout') });
    }, 20_000);

    const completeVerification = async () => {
      let session: Session | null = null;
      let exchangeError: Error | null = null;
      if (parsed.code) {
        const result = await withTimeout(
          exchangeAuthCodeForSession(parsed.code),
          20_000,
          'Authentication callback timed out.',
        );
        session = result.data.session;
        exchangeError = result.error;
      } else if (parsed.tokenHash) {
        const acceptedTypes: EmailOtpType[] = ['signup', 'email', 'recovery', 'email_change', 'magiclink', 'invite'];
        const otpType = acceptedTypes.includes(parsed.type as EmailOtpType) ? parsed.type as EmailOtpType : 'signup';
        const result = await supabase.auth.verifyOtp({ token_hash: parsed.tokenHash, type: otpType });
        session = result.data.session;
        exchangeError = result.error;
      } else if (parsed.accessToken && parsed.refreshToken) {
        const result = await supabase.auth.setSession({ access_token: parsed.accessToken, refresh_token: parsed.refreshToken });
        session = result.data.session;
        exchangeError = result.error;
      }

      if (!active || timedOut) return;
      if (exchangeError) {
        setResult({ linkKey, error: getFriendlyAuthError(exchangeError, 'verify', translateRef.current) });
      } else if (!session?.user || !(session.user.email_confirmed_at || session.user.confirmed_at)) {
        setResult({ linkKey, error: translateRef.current('auth_error_verification_link') });
      } else {
        router.replace((isRecovery ? '/auth/reset-password' : '/(tabs)') as Href);
      }
    };

    void completeVerification().catch((cause: unknown) => {
      if (active && !timedOut) setResult({ linkKey, error: getFriendlyAuthError(cause, 'verify', translateRef.current) });
    });
    return () => {
      active = false;
      clearTimeout(timeout);
    };
  // Depend on the actual callback values, not the parsed object identity. The
  // URL hook and route params can update separately with the same auth code;
  // restarting here would cancel the exchange and the handledLink guard would
  // then leave the callback stuck in its loading state.
  }, [isRecovery, linkKey, parsed.accessToken, parsed.code, parsed.error, parsed.refreshToken, parsed.tokenHash, parsed.type]);

  return <View style={[styles.screen, { backgroundColor: colors.background }]}>
    {visibleError ? <>
      <Feather name="alert-circle" size={28} color={COLORS.danger} />
      <Text style={[styles.title, { color: colors.textPrimary }]}>{t('error_title')}</Text>
      <Text style={[styles.message, { color: colors.textSecondary }]}>{visibleError}</Text>
      <TouchableOpacity style={styles.button} onPress={() => router.replace('/(auth)/login')} accessibilityRole="button">
        <Text style={styles.buttonText}>{t('verification_open_login')}</Text>
      </TouchableOpacity>
    </> : <>
      <ActivityIndicator size="large" color={COLORS.cyan} animating={processing} />
      <Text style={[styles.title, { color: colors.textPrimary }]}>{t('verification_title')}</Text>
      <Text style={[styles.message, { color: colors.textSecondary }]}>{t('verification_processing')}</Text>
    </>}
  </View>;
}

const styles = StyleSheet.create({
  screen: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 28 },
  title: { fontSize: 19, fontWeight: '700', marginTop: 16, textAlign: 'center' },
  message: { fontSize: 13, lineHeight: 19, marginTop: 8, textAlign: 'center' },
  button: { minHeight: 46, paddingHorizontal: 18, borderRadius: 10, backgroundColor: COLORS.cyan, alignItems: 'center', justifyContent: 'center', marginTop: 22 },
  buttonText: { color: '#0B0F17', fontWeight: '700', fontSize: 13 },
});
