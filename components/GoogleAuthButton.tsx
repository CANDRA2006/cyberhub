import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { FontAwesome5 } from '@expo/vector-icons';
import * as Linking from 'expo-linking';
import * as WebBrowser from 'expo-web-browser';
import { router, type Href } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { COLORS, LIGHT_COLORS } from '@/constants/Colors';
import { useTheme } from '@/context/ThemeContext';
import { supabase } from '@/lib/supabase';
import { exchangeAuthCodeForSession } from '@/lib/authCallback';
import { getAuthRedirectUrl, withTimeout } from '@/lib/authRedirect';
import { getFriendlyAuthError } from '@/lib/authErrors';

WebBrowser.maybeCompleteAuthSession();

const GOOGLE_AUTH_SESSION_TIMEOUT_MS = 60_000;

export default function GoogleAuthButton() {
  const { i18n, t } = useTranslation();
  const { theme } = useTheme();
  const colors = theme === 'dark' ? COLORS : LIGHT_COLORS;
  const isDark = theme === 'dark';

  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [hovered, setHovered] = useState(false);
  const errorTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const language = i18n.language.toLowerCase().split('-')[0];
  const label =
    language === 'id'
      ? 'Lanjutkan dengan Google'
      : language === 'zh'
        ? '使用 Google 继续'
        : 'Continue with Google';

  useEffect(() => {
    return () => {
      if (errorTimerRef.current) clearTimeout(errorTimerRef.current);
    };
  }, []);

  const setTimedError = (msg: string) => {
    setError(msg);
    if (errorTimerRef.current) clearTimeout(errorTimerRef.current);
    errorTimerRef.current = setTimeout(() => {
      setError('');
    }, 6000);
  };

  const startGoogleAuth = async () => {
    if (busy) return;
    setBusy(true);
    setError('');

    try {
      const redirectTo = getAuthRedirectUrl();

      // On web, signInWithOAuth without skipBrowserRedirect navigates window.location directly.
      const { data, error: authError } = await withTimeout(
        supabase.auth.signInWithOAuth({
          provider: 'google',
          options: {
            redirectTo,
            skipBrowserRedirect: Platform.OS !== 'web',
            queryParams: {
              access_type: 'offline',
              prompt: 'select_account',
            },
          },
        }),
        15_000,
        'Google sign-in request timed out.',
      );

      if (authError) throw authError;

      if (Platform.OS !== 'web') {
        if (!data.url) throw new Error('OAuth URL was not returned.');

        const browserResult = await withTimeout(
          WebBrowser.openAuthSessionAsync(data.url, redirectTo),
          GOOGLE_AUTH_SESSION_TIMEOUT_MS,
          'Google sign-in timed out. Return to the app and try again.',
        );

        if (browserResult.type === 'success') {
          const callback = Linking.parse(browserResult.url);
          const query = callback.queryParams ?? {};
          let fragmentParams = new URLSearchParams();
          if (browserResult.url.includes('#')) {
            fragmentParams = new URLSearchParams(browserResult.url.split('#')[1] ?? '');
          }

          const readValue = (key: string) => {
            const queryValue = query[key];
            return (Array.isArray(queryValue) ? queryValue[0] : queryValue) ?? fragmentParams.get(key) ?? undefined;
          };

          const callbackError = readValue('error_description') ?? readValue('error');
          if (callbackError) throw new Error(callbackError);

          const code = readValue('code');
          if (code) {
            const { error: exchangeError } = await withTimeout(
              exchangeAuthCodeForSession(code),
              20_000,
              'Google callback exchange timed out.',
            );
            if (exchangeError) throw exchangeError;
          } else {
            const accessToken = readValue('access_token');
            const refreshToken = readValue('refresh_token');
            if (!accessToken || !refreshToken) {
              throw new Error('The Google callback did not include a sign-in code.');
            }
            const { error: sessionError } = await supabase.auth.setSession({
              access_token: accessToken,
              refresh_token: refreshToken,
            });
            if (sessionError) throw sessionError;
          }

          // Successfully signed in: navigate to tabs
          router.replace('/(tabs)' as Href);
        } else if (browserResult.type !== 'cancel' && browserResult.type !== 'dismiss') {
          throw new Error('The sign-in flow could not be completed.');
        }
      }
    } catch (cause) {
      console.warn('Google sign-in error:', cause);
      setTimedError(getFriendlyAuthError(cause, 'login', (key) => t(key)));
    } finally {
      setBusy(false);
    }
  };

  const hoverHandlers =
    Platform.OS === 'web'
      ? {
          onHoverIn: () => setHovered(true),
          onHoverOut: () => setHovered(false),
        }
      : {};

  return (
    <View style={styles.container}>
      <Pressable
        style={[
          styles.button,
          {
            backgroundColor: isDark ? '#1C2128' : '#FFFFFF',
            borderColor: hovered ? (isDark ? '#4285F4' : '#4285F4') : colors.inputBorder,
          },
          hovered && Platform.OS === 'web' && {
            // @ts-ignore web only
            boxShadow: isDark
              ? '0 4px 16px rgba(66, 133, 244, 0.25)'
              : '0 4px 14px rgba(66, 133, 244, 0.15)',
            transform: [{ translateY: -1 }],
          },
          busy && styles.disabled,
        ]}
        onPress={() => void startGoogleAuth()}
        disabled={busy}
        accessibilityRole="button"
        accessibilityLabel={label}
        {...hoverHandlers}
      >
        {busy ? (
          <ActivityIndicator size="small" color={COLORS.cyan} />
        ) : (
          <View style={styles.iconCircle}>
            <FontAwesome5 name="google" size={15} color="#4285F4" />
          </View>
        )}
        <Text style={[styles.label, { color: colors.textPrimary }]}>{label}</Text>
      </Pressable>

      {!!error && (
        <View style={styles.errorBox}>
          <Text accessibilityRole="alert" style={styles.errorText}>
            {error}
          </Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { width: '100%' },
  button: {
    minHeight: 48,
    marginTop: 12,
    borderWidth: 1.5,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    paddingHorizontal: 16,
    ...(Platform.OS === 'web'
      ? {
          // @ts-ignore web only
          cursor: 'pointer',
          transition: 'all 0.18s ease',
        }
      : {}),
  },
  iconCircle: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: '#4285F418',
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: { fontSize: 14, fontWeight: '700', letterSpacing: 0.1 },
  disabled: { opacity: 0.65 },
  errorBox: {
    marginTop: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: COLORS.danger + '14',
    borderWidth: 1,
    borderColor: COLORS.danger + '44',
  },
  errorText: { color: COLORS.danger, fontSize: 12, lineHeight: 17, textAlign: 'center' },
});
