import { Stack, router } from 'expo-router';
import { StyleSheet, Text, View, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import { COLORS, LIGHT_COLORS } from '@/constants/Colors';
import { useTheme } from '@/context/ThemeContext';
import { CyberMascot } from '@/components/CyberMascot';
import MicroPressable from '@/components/MicroPressable';

export default function NotFoundScreen() {
  const { t } = useTranslation();
  const { theme } = useTheme();
  const isDark = theme === 'dark';
  const colors = isDark ? COLORS : LIGHT_COLORS;

  return (
    <>
      <Stack.Screen options={{ title: '404 - Not Found', headerShown: false }} />
      <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
        <View style={styles.card}>
          <CyberMascot size={80} status="sleeping" animated />

          <View style={[styles.codeBadge, { backgroundColor: isDark ? '#1F2937' : '#E2E8F0', borderColor: isDark ? '#374151' : '#CBD5E1' }]}>
            <View style={[styles.statusDot, { backgroundColor: COLORS.danger }]} />
            <Text style={[styles.codeText, { color: isDark ? '#9CA3AF' : '#475569' }]}>HTTP_404_NOT_FOUND</Text>
          </View>

          <Text style={[styles.title, { color: colors.textPrimary }]}>
            {t('pageNotFound', { defaultValue: 'Halaman Tidak Ditemukan' })}
          </Text>
          <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
            {t('pageNotFoundSub', { defaultValue: 'Endpoint atau rute yang kamu tuju tidak tersedia atau telah dipindahkan.' })}
          </Text>

          <MicroPressable
            haptic
            hapticType="medium"
            style={[styles.button, { backgroundColor: COLORS.cyan }]}
            hoverStyle={Platform.OS === 'web' ? {
              backgroundColor: '#1AECFF',
              boxShadow: '0 6px 20px rgba(0, 229, 255, 0.4)',
            } as any : undefined}
            onPress={() => router.replace('/(tabs)')}
            accessibilityRole="button"
          >
            <Feather name="home" size={17} color={COLORS.background} />
            <Text style={styles.buttonText}>{t('backToHome', { defaultValue: 'Kembali ke Beranda' })}</Text>
          </MicroPressable>
        </View>
      </SafeAreaView>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  card: {
    alignItems: 'center',
    width: '100%',
    maxWidth: 420,
    padding: 24,
  },
  codeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
    borderWidth: 1,
    marginTop: 18,
    marginBottom: 14,
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  codeText: {
    fontFamily: 'SpaceMono',
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  title: {
    fontSize: 22,
    fontWeight: '800',
    textAlign: 'center',
    marginBottom: 8,
    letterSpacing: -0.3,
  },
  subtitle: {
    fontSize: 14,
    lineHeight: 21,
    textAlign: 'center',
    marginBottom: 24,
  },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingHorizontal: 22,
    paddingVertical: 12,
    borderRadius: 12,
    minHeight: 46,
  },
  buttonText: {
    color: COLORS.background,
    fontSize: 14,
    fontWeight: '800',
    letterSpacing: 0.2,
  },
});
