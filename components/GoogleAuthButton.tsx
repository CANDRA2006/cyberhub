import { useState } from 'react';
import { ActivityIndicator, Platform, StyleSheet, Text, TouchableOpacity } from 'react-native';
import { FontAwesome5 } from '@expo/vector-icons';
import * as Linking from 'expo-linking';
import * as WebBrowser from 'expo-web-browser';
import { useTranslation } from 'react-i18next';
import { COLORS, LIGHT_COLORS } from '@/constants/Colors';
import { useTheme } from '@/context/ThemeContext';
import { supabase } from '@/lib/supabase';
import { exchangeAuthCodeForSession } from '@/lib/authCallback';
import { getAuthRedirectUrl, withTimeout } from '@/lib/authRedirect';
import { getFriendlyAuthError } from '@/lib/authErrors';

WebBrowser.maybeCompleteAuthSession();

const GOOGLE_AUTH_SESSION_TIMEOUT_MS = 45_000;

export default function GoogleAuthButton() {
  const { i18n, t } = useTranslation();
  const { theme } = useTheme();
  const colors = theme === 'dark' ? COLORS : LIGHT_COLORS;
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const language = i18n.language.toLowerCase().split('-')[0];
  const label = language === 'id' ? 'Lanjutkan dengan Google' : language === 'zh' ? '使用 Google 继续' : 'Continue with Google';

  const startGoogleAuth = async () => {
    if (busy) return;
    setBusy(true);
    setError('');
    try {
      const redirectTo = getAuthRedirectUrl();
      const { data, error: authError } = await withTimeout(
        supabase.auth.signInWithOAuth({
          provider: 'google',
          options: { redirectTo, skipBrowserRedirect: Platform.OS !== 'web' },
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
          const fragment = new URLSearchParams(browserResult.url.split('#')[1] ?? '');
          const readValue = (key: string) => {
            const queryValue = query[key];
            return (Array.isArray(queryValue) ? queryValue[0] : queryValue) ?? fragment.get(key) ?? undefined;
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
            if (!accessToken || !refreshToken) throw new Error('The Google callback did not include a sign-in code.');
            const { error: sessionError } = await supabase.auth.setSession({ access_token: accessToken, refresh_token: refreshToken });
            if (sessionError) throw sessionError;
          }
        } else if (browserResult.type !== 'cancel' && browserResult.type !== 'dismiss') {
          throw new Error('The sign-in flow could not be completed.');
        }
      }
    } catch (cause) {
      console.warn('Google sign-in could not be completed.');
      setError(getFriendlyAuthError(cause, 'login', (key) => t(key)));
    } finally {
      setBusy(false);
    }
  };

  return <>
    <TouchableOpacity
      style={[styles.button, { backgroundColor: colors.inputBackground, borderColor: colors.inputBorder }, busy && styles.disabled]}
      onPress={() => void startGoogleAuth()}
      disabled={busy}
      activeOpacity={0.8}
      accessibilityRole="button"
      accessibilityLabel={label}
    >
      {busy ? <ActivityIndicator size="small" color={colors.textSecondary} /> : <FontAwesome5 name="google" size={15} color="#4285F4" />}
      <Text style={[styles.label, { color: colors.textPrimary }]}>{label}</Text>
    </TouchableOpacity>
    {!!error && <Text accessibilityRole="alert" style={styles.error}>{error}</Text>}
  </>;
}

const styles = StyleSheet.create({
  button: { minHeight: 48, marginTop: 12, borderWidth: 1, borderRadius: 10, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, paddingHorizontal: 12 },
  label: { fontSize: 14, fontWeight: '600' },
  disabled: { opacity: 0.65 },
  error: { color: COLORS.danger, fontSize: 12, lineHeight: 17, marginTop: 8, textAlign: 'center' },
});
