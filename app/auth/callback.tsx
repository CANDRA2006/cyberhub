import { useEffect, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, Platform, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useLocalSearchParams, router, type Href } from 'expo-router';
import { Feather } from '@expo/vector-icons';
import * as Linking from 'expo-linking';
import * as WebBrowser from 'expo-web-browser';
import type { EmailOtpType, Session } from '@supabase/supabase-js';
import { useTranslation } from 'react-i18next';
import { COLORS, LIGHT_COLORS } from '@/constants/Colors';
import { useTheme } from '@/context/ThemeContext';
import { supabase } from '@/lib/supabase';
import { exchangeAuthCodeForSession } from '@/lib/authCallback';
import { withTimeout } from '@/lib/authRedirect';
import { getFriendlyAuthError } from '@/lib/authErrors';

// Complete browser-based OAuth redirects on the page that receives them.
WebBrowser.maybeCompleteAuthSession();

export default function AuthCallbackScreen() {
  const { t } = useTranslation();
  const translateRef = useRef(t);
  useEffect(() => { translateRef.current = t; }, [t]);
  const { theme } = useTheme();
  const colors = theme === 'dark' ? COLORS : LIGHT_COLORS;
  const isDark = theme === 'dark';

  const routeParams = useLocalSearchParams<{
    code?: string | string[];
    flow?: string | string[];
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
    let fragmentParams = new URLSearchParams();
    if (url && url.includes('#')) {
      fragmentParams = new URLSearchParams(url.split('#')[1] ?? '');
    } else if (Platform.OS === 'web' && typeof window !== 'undefined' && window.location.hash) {
      fragmentParams = new URLSearchParams(window.location.hash.replace(/^#/, ''));
    }

    const value = (key: string) => {
      const fromRoute = routeParams[key as keyof typeof routeParams];
      const fromQuery = query[key];
      const fromFragment = fragmentParams.get(key);
      const first = Array.isArray(fromRoute) ? fromRoute[0] : fromRoute;
      const queryValue = Array.isArray(fromQuery) ? fromQuery[0] : fromQuery;
      return first ?? queryValue ?? fromFragment ?? undefined;
    };

    return {
      code: value('code'),
      flow: value('flow'),
      tokenHash: value('token_hash'),
      type: value('type'),
      accessToken: value('access_token'),
      refreshToken: value('refresh_token'),
      error: value('error') ?? value('error_code') ?? value('error_description'),
    };
  }, [url, routeParams]);

  const [result, setResult] = useState<{ linkKey: string; error: string } | null>(null);
  const handledLink = useRef('\u0000');
  const isRecovery = parsed.type === 'recovery' || parsed.flow === 'recovery';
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
    }, 25_000);

    const completeVerification = async () => {
      let session: Session | null = null;
      let exchangeError: Error | null = null;

      if (parsed.code) {
        const res = await withTimeout(
          exchangeAuthCodeForSession(parsed.code),
          20_000,
          'Authentication callback timed out.',
        );
        session = res.data.session;
        exchangeError = res.error;
      } else if (parsed.tokenHash) {
        const acceptedTypes: EmailOtpType[] = ['signup', 'email', 'recovery', 'email_change', 'magiclink', 'invite'];
        const otpType = acceptedTypes.includes(parsed.type as EmailOtpType) ? parsed.type as EmailOtpType : 'signup';
        const res = await supabase.auth.verifyOtp({ token_hash: parsed.tokenHash, type: otpType });
        session = res.data.session;
        exchangeError = res.error;
      } else if (parsed.accessToken && parsed.refreshToken) {
        const res = await supabase.auth.setSession({ access_token: parsed.accessToken, refresh_token: parsed.refreshToken });
        session = res.data.session;
        exchangeError = res.error;
      }

      if (!active || timedOut) return;

      if (exchangeError) {
        setResult({ linkKey, error: getFriendlyAuthError(exchangeError, 'verify', translateRef.current) });
      } else if (!session?.user) {
        setResult({ linkKey, error: translateRef.current('auth_error_verification_link') });
      } else {
        // Authenticated successfully! Navigate smoothly to destination.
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
  }, [isRecovery, linkKey, parsed.accessToken, parsed.code, parsed.error, parsed.flow, parsed.refreshToken, parsed.tokenHash, parsed.type]);

  return (
    <View style={[styles.screen, { backgroundColor: colors.background }]}>
      <View style={[
        styles.card,
        { backgroundColor: colors.surface, borderColor: colors.cardBorder },
        Platform.OS === 'web' && {
          // @ts-ignore web only
          boxShadow: isDark ? '0 20px 40px rgba(0,0,0,0.4)' : '0 8px 30px rgba(0,0,0,0.06)',
        },
      ]}>
        {visibleError ? (
          <>
            <View style={styles.errorIconWrap}>
              <Feather name="alert-circle" size={32} color={COLORS.danger} />
            </View>
            <Text style={[styles.title, { color: colors.textPrimary }]}>{t('error_title')}</Text>
            <Text style={[styles.message, { color: colors.textSecondary }]}>{visibleError}</Text>
            <TouchableOpacity
              style={styles.button}
              onPress={() => router.replace('/(auth)/login')}
              accessibilityRole="button"
            >
              <Text style={styles.buttonText}>{t('verification_open_login')}</Text>
              <Feather name="arrow-right" size={16} color={COLORS.background} />
            </TouchableOpacity>
          </>
        ) : (
          <>
            <View style={styles.spinnerWrap}>
              <ActivityIndicator size="large" color={COLORS.cyan} animating={processing} />
            </View>
            <Text style={[styles.title, { color: colors.textPrimary }]}>{t('verification_title')}</Text>
            <Text style={[styles.message, { color: colors.textSecondary }]}>{t('verification_processing')}</Text>
          </>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 },
  card: {
    width: '100%',
    maxWidth: 440,
    padding: 32,
    borderRadius: 20,
    borderWidth: 1,
    alignItems: 'center',
  },
  spinnerWrap: {
    width: 64,
    height: 64,
    borderRadius: 20,
    backgroundColor: '#00E5FF12',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },
  errorIconWrap: {
    width: 64,
    height: 64,
    borderRadius: 20,
    backgroundColor: COLORS.danger + '18',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },
  title: { fontSize: 20, fontWeight: '800', marginBottom: 8, textAlign: 'center' },
  message: { fontSize: 13, lineHeight: 20, textAlign: 'center', maxWidth: 340 },
  button: {
    minHeight: 48,
    paddingHorizontal: 22,
    borderRadius: 12,
    backgroundColor: COLORS.cyan,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginTop: 24,
    ...(Platform.OS === 'web' ? {
      // @ts-ignore web only
      cursor: 'pointer',
    } : {}),
  },
  buttonText: { color: COLORS.background, fontWeight: '700', fontSize: 14 },
});
