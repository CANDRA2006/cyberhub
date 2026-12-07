import { createContext, useEffect, useMemo, useState } from 'react';
import { useFonts } from 'expo-font';
import { DarkTheme, Stack, ThemeProvider as NavigationThemeProvider, useRouter, useSegments } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { ActivityIndicator, View } from 'react-native';
import { AuthProvider, useAuth } from '@/context/AuthContext';
import { LearningProgressProvider } from '@/context/LearningProgressContext';
import { ThemeProvider, useTheme } from '@/context/ThemeContext';
import { COLORS, LIGHT_COLORS } from '@/constants/Colors';
import i18n from '@/constants/i18n';
import { normalizeLanguage, type Language } from '@/constants/translations';
import WelcomeOverlay from '@/components/WelcomeOverlay';
import 'react-native-reanimated';

export { ErrorBoundary } from 'expo-router';

export const unstable_settings = { anchor: '(tabs)' };

export { useTheme as useCyberTheme } from '@/context/ThemeContext';
export { LIGHT_COLORS };

export const ThemeContext = createContext({ isDark: true, language: 'ID' as Language });

void SplashScreen.preventAutoHideAsync().catch(() => {});

function AppNavigator() {
  const { session, isGuest, isLoading: authLoading } = useAuth();
  const { theme, isReady: themeReady } = useTheme();
  const segments = useSegments();
  const router = useRouter();
  const [welcomeDismissed, setWelcomeDismissed] = useState(false);
  const [language, setLanguage] = useState(i18n.language);
  useEffect(() => {
    const updateLanguage = (nextLanguage: string) => setLanguage(nextLanguage);
    i18n.on('languageChanged', updateLanguage);
    return () => { i18n.off('languageChanged', updateLanguage); };
  }, []);
  const isReady = !authLoading && themeReady;

  const welcomeVisible = isReady && !welcomeDismissed;

  useEffect(() => {
    if (!isReady) return;
    const inAuth = segments[0] === '(auth)';
    const inTabs = segments[0] === '(tabs)';
    const requiresSession = (segments[0] === 'writeup' && segments[1] === 'create')
      || (segments[0] === 'ctf' && segments[1] === 'create');
    if (!session && (requiresSession || (!isGuest && inTabs))) router.replace('/(auth)/login');
    else if (session && inAuth) router.replace('/(tabs)');
  }, [isReady, session, isGuest, segments, router]);

  const colors = theme === 'dark' ? COLORS : LIGHT_COLORS;
  const navigationTheme = {
    ...DarkTheme,
    dark: theme === 'dark',
    colors: { ...DarkTheme.colors, background: colors.background, card: colors.surface, text: colors.textPrimary, border: colors.cardBorder, primary: COLORS.cyan, notification: COLORS.emerald },
  };
  const legacyTheme = useMemo(() => ({
    isDark: theme === 'dark',
    language: normalizeLanguage(language),
  }), [theme, language]);

  useEffect(() => {
    if (isReady) void SplashScreen.hideAsync().catch(() => {});
  }, [isReady]);

  if (!isReady) return <View style={{ flex: 1, backgroundColor: LIGHT_COLORS.background, alignItems: 'center', justifyContent: 'center' }}><ActivityIndicator color={COLORS.cyan} /></View>;

  return <ThemeContext.Provider value={legacyTheme}><NavigationThemeProvider value={navigationTheme}>
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="(auth)" />
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="auth/callback" />
        <Stack.Screen name="auth/reset-password" />
        <Stack.Screen name="learning/[focus]/[module]" />
        <Stack.Screen name="settings/index" options={{ presentation: 'modal' }} />
        <Stack.Screen name="ctf/index" />
        <Stack.Screen name="ctf/create" />
        <Stack.Screen name="writeup/create" />
        <Stack.Screen name="writeup/[id]" />
      </Stack>
      <StatusBar style={theme === 'dark' ? 'light' : 'dark'} />
      {welcomeVisible && (
        <WelcomeOverlay
          isDark={theme === 'dark'}
          language={legacyTheme.language}
          onFinish={() => setWelcomeDismissed(true)}
        />
      )}
    </View>
  </NavigationThemeProvider></ThemeContext.Provider>;
}

export default function RootLayout() {
  const [, error] = useFonts({ SpaceMono: require('../assets/fonts/SpaceMono-Regular.ttf') });
  useEffect(() => { if (error) console.warn('SpaceMono font failed to load; using the system font.', error); }, [error]);
  return <SafeAreaProvider><AuthProvider><ThemeProvider><LearningProgressProvider><AppNavigator /></LearningProgressProvider></ThemeProvider></AuthProvider></SafeAreaProvider>;
}
