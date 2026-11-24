import { useState } from 'react';
import { Alert, Platform, StyleSheet, Switch, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { COLORS, LIGHT_COLORS } from '@/constants/Colors';
import { useTheme } from '@/context/ThemeContext';
import { useAuth } from '@/context/AuthContext';
import i18n, { type AppLanguage } from '@/constants/i18n';
import MicroPressable from '@/components/MicroPressable';

const LANGUAGES: { code: AppLanguage; labelKey: string; detail: string }[] = [
  { code: 'id', labelKey: 'lang_id', detail: 'ID' },
  { code: 'en', labelKey: 'lang_en', detail: 'EN' },
  { code: 'zh', labelKey: 'lang_zh', detail: '中文' },
];

export default function SettingsScreen() {
  const { t } = useTranslation();
  const { theme, toggleTheme } = useTheme();
  const { signOut } = useAuth();
  const [language, setLanguage] = useState<AppLanguage>((i18n.language as AppLanguage) || 'id');
  const dark = theme === 'dark';
  const colors = dark ? COLORS : LIGHT_COLORS;

  const changeLanguage = async (code: AppLanguage) => {
    const previousLanguage = language;
    setLanguage(code);
    try {
      await i18n.changeLanguage(code);
    } catch (error) {
      console.warn('Unable to change language:', error);
      setLanguage(previousLanguage);
      Alert.alert(t('error_title'), t('error_message'));
    }
  };

  const handleSignOut = () => {
    Alert.alert(
      t('confirm_logout'),
      t('confirm_logout_msg'),
      [
        { text: t('cancel'), style: 'cancel' },
        {
          text: t('logout'),
          style: 'destructive',
          onPress: async () => {
            try {
              const { error } = await signOut();
              if (error) throw error;
              router.replace('/(auth)/login');
            } catch (error) {
              console.warn('Unable to sign out:', error);
              Alert.alert(t('error_title'), t('error_message'));
            }
          },
        },
      ],
    );
  };

  return (
    <SafeAreaView style={[styles.screen, { backgroundColor: colors.background }]} edges={['top', 'bottom']}>
      <View style={styles.shell}>
        {/* Header */}
        <View style={[styles.header, { borderBottomColor: colors.cardBorder }]}>
          <MicroPressable
            haptic
            hapticType="selection"
            style={styles.back}
            hoverStyle={Platform.OS === 'web' ? { backgroundColor: colors.surface, borderRadius: 10 } : undefined}
            onPress={() => router.back()}
            accessibilityLabel="Back"
          >
            <Feather name="arrow-left" size={20} color={colors.textPrimary} />
          </MicroPressable>
          <Text style={[styles.title, { color: colors.textPrimary }]}>{t('settings_title')}</Text>
          <View style={styles.back} />
        </View>

        <View style={styles.content}>
          {/* Language Section */}
          <Text style={[styles.section, { color: colors.textMuted }]}>{t('language').toUpperCase()}</Text>
          <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.cardBorder }]}>
            {LANGUAGES.map((item, index) => (
              <MicroPressable
                key={item.code}
                haptic
                hapticType="selection"
                scaleDownTo={0.99}
                style={[styles.option, index > 0 && { borderTopWidth: 1, borderTopColor: colors.cardBorder }]}
                hoverStyle={Platform.OS === 'web' ? { backgroundColor: dark ? '#00E5FF0C' : '#00E5FF08' } : undefined}
                onPress={() => void changeLanguage(item.code)}
                accessibilityRole="radio"
                accessibilityState={{ selected: language === item.code }}
              >
                <View style={styles.languageCopy}>
                  <Text style={[styles.optionTitle, { color: colors.textPrimary }]}>{t(item.labelKey)}</Text>
                  <Text style={[styles.detail, { color: colors.textMuted }]}>{item.detail}</Text>
                </View>
                <View style={[styles.radio, { borderColor: language === item.code ? COLORS.cyan : colors.textMuted }]}>
                  {language === item.code && <View style={styles.radioDot} />}
                </View>
              </MicroPressable>
            ))}
          </View>

          {/* Appearance Section */}
          <Text style={[styles.section, { color: colors.textMuted }]}>{t('appearance').toUpperCase()}</Text>
          <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.cardBorder }]}>
            <View style={styles.option}>
              <View style={styles.themeIcon}>
                <Feather name={dark ? 'moon' : 'sun'} size={18} color={COLORS.cyan} />
              </View>
              <View style={styles.languageCopy}>
                <Text style={[styles.optionTitle, { color: colors.textPrimary }]}>
                  {dark ? t('theme_dark') : t('theme_light')}
                </Text>
                <Text style={[styles.detail, { color: colors.textMuted }]}>{t('save_preferences')}</Text>
              </View>
              <Switch
                value={dark}
                onValueChange={(value) => toggleTheme(value ? 'dark' : 'light')}
                trackColor={{ false: '#AAB4BF', true: '#00E5FF70' }}
                thumbColor={dark ? COLORS.cyan : '#F0F6FC'}
                accessibilityLabel={t('appearance')}
              >
              </Switch>
            </View>
          </View>

          {/* Logout Button */}
          <MicroPressable
            haptic
            hapticType="medium"
            scaleDownTo={0.98}
            onPress={handleSignOut}
            style={[styles.logout, { borderColor: COLORS.danger + '44', backgroundColor: COLORS.danger + '10' }]}
            hoverStyle={Platform.OS === 'web' ? { borderColor: COLORS.danger, backgroundColor: COLORS.danger + '22' } : undefined}
          >
            <Feather name="log-out" size={17} color={COLORS.danger} />
            <Text style={styles.logoutText}>{t('logout')}</Text>
          </MicroPressable>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  shell: { width: '100%', maxWidth: 640, alignSelf: 'center', flex: 1 },
  header: {
    height: 58,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderBottomWidth: 1,
  },
  back: { width: 38, height: 38, alignItems: 'center', justifyContent: 'center' },
  title: { fontSize: 16, fontWeight: '700' },
  content: { padding: 18 },
  section: { fontSize: 10, fontWeight: '800', letterSpacing: 1.2, marginBottom: 9, marginTop: 7 },
  card: { borderWidth: 1, borderRadius: 14, overflow: 'hidden', marginBottom: 24 },
  option: { minHeight: 65, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 14, gap: 11 },
  languageCopy: { flex: 1 },
  optionTitle: { fontSize: 13, fontWeight: '600' },
  detail: { fontSize: 11, marginTop: 3, fontFamily: 'SpaceMono' },
  radio: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: COLORS.cyan },
  themeIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#00E5FF12',
  },
  logout: {
    height: 50,
    borderWidth: 1,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 9,
    marginTop: 10,
  },
  logoutText: { color: COLORS.danger, fontWeight: '700', fontSize: 14 },
});
