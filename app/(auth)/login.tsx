import { useEffect, useState } from 'react';
import {
  Animated,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';
import { Link, router, type Href } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { COLORS, LIGHT_COLORS } from '@/constants/Colors';
import { useAuth } from '@/context/AuthContext';
import { useTheme } from '@/context/ThemeContext';
import { LanguagePicker } from '@/components/LanguagePicker';
import { CyberMascot } from '@/components/CyberMascot';
import { getFriendlyAuthError } from '@/lib/authErrors';
import GoogleAuthButton from '@/components/GoogleAuthButton';

function isValidEmail(value: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value.trim());
}

function InputField({
  icon,
  value,
  onChangeText,
  placeholder,
  placeholderTextColor,
  secureTextEntry,
  keyboardType,
  autoCapitalize,
  autoComplete,
  textContentType,
  maxLength,
  returnKeyType,
  onSubmitEditing,
  borderColor,
  textColor,
  inputBackground,
  rightElement,
}: {
  icon: keyof typeof Feather.glyphMap;
  value: string;
  onChangeText: (v: string) => void;
  placeholder: string;
  placeholderTextColor: string;
  secureTextEntry?: boolean;
  keyboardType?: 'email-address' | 'default';
  autoCapitalize?: 'none' | 'words';
  autoComplete?: string;
  textContentType?: string;
  maxLength?: number;
  returnKeyType?: 'go' | 'next' | 'done';
  onSubmitEditing?: () => void;
  borderColor: string;
  textColor: string;
  inputBackground: string;
  rightElement?: React.ReactNode;
}) {
  const [focused, setFocused] = useState(false);
  const [focusAnim] = useState(() => new Animated.Value(0));

  useEffect(() => {
    Animated.timing(focusAnim, {
      toValue: focused ? 1 : 0,
      duration: 180,
      useNativeDriver: false,
    }).start();
  }, [focused, focusAnim]);

  const animatedBorder = focusAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [borderColor, COLORS.cyan],
  });

  return (
    <Animated.View
      style={[
        styles.inputWrap,
        { backgroundColor: inputBackground, borderColor: animatedBorder },
        Platform.OS === 'web' && ({
          boxShadow: focused ? `0 0 0 3px ${COLORS.cyan}22` : 'none',
        } as any),
      ]}
    >
      <Feather name={icon} size={17} color={focused ? COLORS.cyan : '#6E7681'} />
      <TextInput
        style={[styles.input, { color: textColor }]}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={placeholderTextColor}
        secureTextEntry={secureTextEntry}
        keyboardType={keyboardType}
        autoCapitalize={autoCapitalize ?? 'none'}
        autoComplete={autoComplete as any}
        textContentType={textContentType as any}
        maxLength={maxLength}
        returnKeyType={returnKeyType}
        onSubmitEditing={onSubmitEditing}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
      />
      {rightElement}
    </Animated.View>
  );
}

export default function LoginScreen() {
  const { t } = useTranslation();
  const { signIn, resendSignup, resetPassword, setGuestMode } = useAuth();
  const { theme } = useTheme();
  const colors = theme === 'dark' ? COLORS : LIGHT_COLORS;
  const isDark = theme === 'dark';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isResetMode, setIsResetMode] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [canResend, setCanResend] = useState(false);
  const [busy, setBusy] = useState(false);
  const emailInvalid = email.length > 0 && !isValidEmail(email);

  // Entrance animations
  const [headerAnim] = useState(() => new Animated.Value(0));
  const [cardAnim] = useState(() => new Animated.Value(0));
  const [shakeAnim] = useState(() => new Animated.Value(0));

  useEffect(() => {
    Animated.stagger(80, [
      Animated.spring(headerAnim, { toValue: 1, useNativeDriver: true, damping: 18, stiffness: 120 }),
      Animated.spring(cardAnim, { toValue: 1, useNativeDriver: true, damping: 18, stiffness: 120 }),
    ]).start();
  }, [headerAnim, cardAnim]);

  const shakeError = () => {
    Animated.sequence([
      Animated.timing(shakeAnim, { toValue: 8, duration: 60, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: -8, duration: 60, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: 6, duration: 60, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: -6, duration: 60, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: 0, duration: 60, useNativeDriver: true }),
    ]).start();
  };

  const handleLogin = async () => {
    const normalizedEmail = email.trim().toLowerCase();
    if (!isValidEmail(normalizedEmail)) { setError(t('email_invalid')); shakeError(); return; }
    if (!password) { setError(t('password_required')); shakeError(); return; }
    setError(''); setNotice(''); setCanResend(false); setBusy(true);
    try {
      const { error: authError } = await signIn(normalizedEmail, password);
      if (authError) {
        setError(getFriendlyAuthError(authError, 'login', t));
        setCanResend(authError.code === 'email_not_confirmed' || authError.message.toLowerCase().includes('email not confirmed'));
        shakeError();
      }
    } catch (cause) {
      setError(getFriendlyAuthError(cause, 'login', t));
      shakeError();
    } finally {
      setBusy(false);
    }
  };

  const resendVerification = async () => {
    const normalizedEmail = email.trim().toLowerCase();
    if (!isValidEmail(normalizedEmail)) { setError(t('email_invalid')); return; }
    setBusy(true); setError(''); setNotice('');
    try {
      const { error: resendError } = await resendSignup(normalizedEmail);
      if (resendError) setError(getFriendlyAuthError(resendError, 'resend', t));
      else { setNotice(t('verification_sent')); setCanResend(false); }
    } catch (cause) {
      setError(getFriendlyAuthError(cause, 'resend', t));
    } finally {
      setBusy(false);
    }
  };

  const sendPasswordReset = async () => {
    const normalizedEmail = email.trim().toLowerCase();
    if (!isValidEmail(normalizedEmail)) { setError(t('email_invalid')); return; }
    setBusy(true); setError(''); setNotice('');
    try {
      const { error: resetError } = await resetPassword(normalizedEmail);
      if (resetError) setError(getFriendlyAuthError(resetError, 'reset', t));
      else setNotice(t('forgot_password_sent'));
    } catch (cause) {
      setError(getFriendlyAuthError(cause, 'reset', t));
    } finally {
      setBusy(false);
    }
  };

  const enterGuestMode = () => {
    setGuestMode(true);
    router.replace('/(tabs)' as Href);
  };

  const clearFeedback = () => { setError(''); setNotice(''); setCanResend(false); };

  const headerStyle = {
    opacity: headerAnim,
    transform: [{ translateY: headerAnim.interpolate({ inputRange: [0, 1], outputRange: [-24, 0] }) }],
  };
  const cardStyle = {
    opacity: cardAnim,
    transform: [{ translateY: cardAnim.interpolate({ inputRange: [0, 1], outputRange: [32, 0] }) }],
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]} edges={['top', 'bottom']}>
      <KeyboardAvoidingView style={styles.safe} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
          <View style={styles.languageNav}><LanguagePicker /></View>

          {/* Brand Header */}
          <Animated.View style={[styles.brand, headerStyle]}>
            <CyberMascot size={70} />
            <View style={[styles.logoWrap, isDark ? styles.logoWrapDark : styles.logoWrapLight]}>
              <Feather name="shield" size={27} color={COLORS.cyan} />
            </View>
            <Text style={[styles.brandName, { color: colors.textPrimary }]}>CyberHub</Text>
            <Text style={[styles.tagline, { color: colors.textSecondary }]}>{t('auth_subtitle')}</Text>
          </Animated.View>

          {/* Card */}
          <Animated.View style={[
            styles.card,
            { backgroundColor: colors.surface, borderColor: colors.cardBorder },
            cardStyle,
            Platform.OS === 'web' && {
              // @ts-ignore web only
              boxShadow: isDark ? '0 24px 48px rgba(0,0,0,0.5)' : '0 8px 32px rgba(0,0,0,0.08)',
            },
          ]}>
            <Text style={[styles.title, { color: colors.textPrimary }]}>
              {isResetMode ? t('forgot_password') : t('login_title')}
            </Text>
            {isResetMode && (
              <Text style={[styles.resetDescription, { color: colors.textSecondary }]}>
                {t('forgot_password_help')}
              </Text>
            )}

            {/* Email Field */}
            <Text style={[styles.label, { color: colors.textSecondary }]}>{t('email_placeholder')}</Text>
            <InputField
              icon="mail"
              value={email}
              onChangeText={(v) => { setEmail(v); clearFeedback(); }}
              placeholder={t('email_placeholder')}
              placeholderTextColor={colors.placeholder}
              keyboardType="email-address"
              autoCapitalize="none"
              autoComplete="email"
              textContentType="emailAddress"
              maxLength={254}
              returnKeyType={isResetMode ? 'go' : 'next'}
              onSubmitEditing={isResetMode ? () => void sendPasswordReset() : undefined}
              borderColor={emailInvalid ? COLORS.danger : colors.inputBorder}
              textColor={colors.textPrimary}
              inputBackground={colors.inputBackground}
            />
            {emailInvalid && <Text style={styles.validationText}>{t('email_invalid')}</Text>}

            {/* Password Field */}
            {!isResetMode && <>
              <Text style={[styles.label, { color: colors.textSecondary }]}>{t('password_placeholder')}</Text>
              <InputField
                icon="lock"
                value={password}
                onChangeText={(v) => { setPassword(v); clearFeedback(); }}
                placeholder={t('password_placeholder')}
                placeholderTextColor={colors.placeholder}
                secureTextEntry={!showPassword}
                autoComplete="password"
                textContentType="password"
                maxLength={128}
                returnKeyType="go"
                onSubmitEditing={() => void handleLogin()}
                borderColor={colors.inputBorder}
                textColor={colors.textPrimary}
                inputBackground={colors.inputBackground}
                rightElement={
                  <TouchableOpacity
                    onPress={() => setShowPassword((v) => !v)}
                    accessibilityRole="button"
                    accessibilityLabel={t(showPassword ? 'password_hide' : 'password_show')}
                    hitSlop={8}
                  >
                    <Feather name={showPassword ? 'eye-off' : 'eye'} size={17} color={colors.textMuted} />
                  </TouchableOpacity>
                }
              />
              <TouchableOpacity
                onPress={() => { setIsResetMode(true); clearFeedback(); }}
                style={styles.forgotButton}
                accessibilityRole="button"
              >
                <Text style={[styles.forgotText, { color: COLORS.cyanDark }]}>{t('forgot_password')}</Text>
              </TouchableOpacity>
            </>}

            {/* Feedback Messages */}
            {!!error && (
              <Animated.View style={[styles.errorBox, { transform: [{ translateX: shakeAnim }] }]}>
                <Feather name="alert-circle" size={16} color={COLORS.danger} />
                <Text style={styles.errorText}>{error}</Text>
              </Animated.View>
            )}
            {!!notice && (
              <View style={styles.noticeBox}>
                <Feather name="check-circle" size={16} color={COLORS.emerald} />
                <Text style={[styles.noticeText, { color: COLORS.emerald }]}>{notice}</Text>
              </View>
            )}
            {canResend && (
              <TouchableOpacity onPress={() => void resendVerification()} disabled={busy} style={styles.resend} accessibilityRole="button">
                <Text style={styles.resendText}>{t('resend_verification')}</Text>
              </TouchableOpacity>
            )}

            {/* Primary Action Button */}
            <LoginButton
              busy={busy}
              label={isResetMode ? t('send_reset_link') : t('btn_login')}
              onPress={() => void (isResetMode ? sendPasswordReset() : handleLogin())}
            />

            {/* Google Auth - only in login mode */}
            {!isResetMode && (
              <>
                <View style={styles.divider}>
                  <View style={[styles.dividerLine, { backgroundColor: colors.cardBorder }]} />
                  <Text style={[styles.dividerText, { color: colors.textMuted }]}>atau</Text>
                  <View style={[styles.dividerLine, { backgroundColor: colors.cardBorder }]} />
                </View>
                <GoogleAuthButton />
              </>
            )}

            {/* Footer Links */}
            {isResetMode ? (
              <TouchableOpacity
                onPress={() => { setIsResetMode(false); clearFeedback(); }}
                style={styles.linkButton}
                accessibilityRole="button"
              >
                <Text style={[styles.linkText, { color: colors.textSecondary }]}>{t('verification_open_login')}</Text>
              </TouchableOpacity>
            ) : (
              <>
                <Link href={'/(auth)/register' as Href} asChild>
                  <TouchableOpacity style={styles.linkButton}>
                    <Text style={[styles.linkText, { color: colors.textSecondary }]}>{t('no_account')}</Text>
                  </TouchableOpacity>
                </Link>
                <GuestButton colors={colors} onPress={enterGuestMode} busy={busy} />
              </>
            )}
          </Animated.View>

          <Text style={[styles.footer, { color: colors.textMuted }]}>CYBERHUB  ·  LEARN WITH PURPOSE</Text>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

function LoginButton({ busy, label, onPress }: { busy: boolean; label: string; onPress: () => void }) {
  const [hovered, setHovered] = useState(false);

  const hoverHandlers = Platform.OS === 'web' ? {
    onHoverIn: () => { setHovered(true); },
    onHoverOut: () => { setHovered(false); },
  } : {};

  return (
    <Pressable
      style={[
        styles.button,
        busy && styles.disabled,
        hovered && Platform.OS === 'web' && styles.buttonHovered,
      ]}
      onPress={onPress}
      disabled={busy}
      accessibilityRole="button"
      {...hoverHandlers}
    >
      {busy ? (
        <View style={styles.buttonContent}>
          <View style={styles.spinner} />
          <Text style={styles.buttonText}>{label}</Text>
        </View>
      ) : (
        <View style={styles.buttonContent}>
          <Text style={styles.buttonText}>{label}</Text>
          <Feather name="arrow-right" size={17} color={COLORS.background} />
        </View>
      )}
    </Pressable>
  );
}

function GuestButton({ colors, onPress, busy }: { colors: typeof COLORS | typeof LIGHT_COLORS; onPress: () => void; busy: boolean }) {
  const [hovered, setHovered] = useState(false);

  const hoverHandlers = Platform.OS === 'web' ? {
    onHoverIn: () => setHovered(true),
    onHoverOut: () => setHovered(false),
  } : {};

  return (
    <Pressable
      onPress={onPress}
      disabled={busy}
      style={[
        styles.guestButton,
        { borderColor: colors.cardBorder },
        hovered && Platform.OS === 'web' && { borderColor: COLORS.cyan + '66', backgroundColor: COLORS.cyan + '08' },
      ]}
      accessibilityRole="button"
      accessibilityLabel="Masuk sebagai Tamu"
      {...hoverHandlers}
    >
      <Feather name="compass" size={17} color={colors.textSecondary} />
      <Text style={[styles.guestText, { color: colors.textSecondary }]}>Masuk sebagai Tamu / Guest Mode</Text>
      <Feather name="arrow-right" size={16} color={colors.textMuted} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  content: {
    flexGrow: 1,
    justifyContent: 'center',
    alignSelf: 'center',
    width: '100%',
    maxWidth: 520,
    padding: 24,
  },
  languageNav: { alignItems: 'flex-start', marginBottom: 18, zIndex: 5 },
  brand: { alignItems: 'center', marginBottom: 25 },
  logoWrap: {
    width: 56,
    height: 56,
    borderRadius: 17,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 13,
  },
  logoWrapDark: {
    borderColor: '#00E5FF55',
    backgroundColor: '#00E5FF12',
    ...(Platform.OS === 'web' ? {
      // @ts-ignore web only
      boxShadow: '0 0 20px #00E5FF22',
    } : {}),
  },
  logoWrapLight: {
    borderColor: '#00B8CC44',
    backgroundColor: '#00E5FF0E',
  },
  brandName: { fontSize: 25, fontWeight: '800', letterSpacing: 0.3 },
  tagline: { fontSize: 13, marginTop: 5 },
  card: {
    padding: 22,
    borderRadius: 20,
    borderWidth: 1,
  },
  title: { fontSize: 20, fontWeight: '700', marginBottom: 8 },
  resetDescription: { fontSize: 13, lineHeight: 19, marginBottom: 4 },
  label: { fontSize: 12, fontWeight: '600', marginTop: 12, marginBottom: 7 },
  inputWrap: {
    minHeight: 48,
    paddingHorizontal: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderWidth: 1.5,
    borderRadius: 10,
  },
  input: { flex: 1, minWidth: 0, fontSize: 14, paddingVertical: 11 },
  validationText: { color: COLORS.danger, fontSize: 11, marginTop: 5 },
  errorBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    marginTop: 12,
    padding: 10,
    borderRadius: 10,
    backgroundColor: COLORS.danger + '14',
    borderWidth: 1,
    borderColor: COLORS.danger + '44',
  },
  errorText: { color: COLORS.danger, flex: 1, fontSize: 12, lineHeight: 17 },
  noticeBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    marginTop: 12,
    padding: 10,
    borderRadius: 10,
    backgroundColor: COLORS.emerald + '14',
    borderWidth: 1,
    borderColor: COLORS.emerald + '44',
  },
  noticeText: { flex: 1, fontSize: 12, lineHeight: 17 },
  forgotButton: { alignSelf: 'flex-end', paddingVertical: 10 },
  forgotText: { fontSize: 12, fontWeight: '700' },
  resend: { alignSelf: 'flex-start', paddingVertical: 11 },
  resendText: { color: COLORS.cyanDark, fontSize: 12, fontWeight: '700' },
  divider: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: 18,
    marginBottom: 2,
  },
  dividerLine: { flex: 1, height: 1 },
  dividerText: { fontSize: 12, fontWeight: '600' },
  button: {
    minHeight: 50,
    marginTop: 20,
    borderRadius: 12,
    backgroundColor: COLORS.cyan,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 12,
    ...(Platform.OS === 'web' ? {
      // @ts-ignore web only
      cursor: 'pointer',
      transition: 'all 0.2s ease',
    } : {}),
  },
  buttonHovered: {
    ...(Platform.OS === 'web' ? {
      // @ts-ignore web only
      boxShadow: `0 6px 20px ${COLORS.cyan}55`,
      backgroundColor: '#1AECFF',
    } : {}),
  },
  buttonContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
  },
  spinner: {
    width: 16,
    height: 16,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: COLORS.background + '44',
    borderTopColor: COLORS.background,
  },
  disabled: { opacity: 0.65 },
  buttonText: { color: COLORS.background, fontWeight: '700', fontSize: 14 },
  linkButton: { alignItems: 'center', paddingTop: 18, paddingBottom: 3 },
  linkText: { fontSize: 13, fontWeight: '600' },
  guestButton: {
    minHeight: 48,
    marginTop: 8,
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    ...(Platform.OS === 'web' ? {
      // @ts-ignore web only
      cursor: 'pointer',
      transition: 'all 0.2s ease',
    } : {}),
  },
  guestText: { flex: 1, fontSize: 13, fontWeight: '600' },
  footer: {
    fontSize: 10,
    letterSpacing: 1.2,
    textAlign: 'center',
    marginTop: 23,
  },
});
