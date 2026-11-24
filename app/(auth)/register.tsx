import { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';
import { Link, router, type Href } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { COLORS, LIGHT_COLORS } from '@/constants/Colors';
import { useAuth } from '@/context/AuthContext';
import { LanguagePicker } from '@/components/LanguagePicker';
import { CyberMascot } from '@/components/CyberMascot';
import { useTheme } from '@/context/ThemeContext';
import { getFriendlyAuthError } from '@/lib/authErrors';
import GoogleAuthButton from '@/components/GoogleAuthButton';

const SPECIALIZATIONS = ['WebSec', 'Forensics', 'Crypto', 'NetworkSec'] as const;
const USERNAME_PATTERN = /^[a-z0-9_]{3,24}$/;
const RESERVED_USERNAMES = new Set([
  'admin', 'administrator', 'api', 'auth', 'cyberhub', 'explore', 'help', 'login',
  'messages', 'moderator', 'notifications', 'null', 'profile', 'register', 'root',
  'security', 'settings', 'support', 'system', 'undefined',
]);
const NAME_PATTERN = /^\p{L}[\p{L}\p{M}]*(?: [\p{L}][\p{L}\p{M}]*)*$/u;

function isValidName(value: string) {
  const normalized = value.normalize('NFC').trim();
  return normalized.length >= 2 && normalized.length <= 80 && NAME_PATTERN.test(normalized);
}

function isValidEmail(value: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value.trim());
}

export default function RegisterScreen() {
  const { t } = useTranslation();
  const { signUp, verifySignupOtp, resendSignup, checkUsernameAvailability } = useAuth();
  const { theme } = useTheme();
  const colors = theme === 'dark' ? COLORS : LIGHT_COLORS;
  const [fullName, setFullName] = useState('');
  const [username, setUsername] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [specialization, setSpecialization] = useState<(typeof SPECIALIZATIONS)[number]>('WebSec');
  const [usernameLookup, setUsernameLookup] = useState<{ username: string; status: 'checking' | 'available' | 'taken' | 'unavailable' }>({ username: '', status: 'unavailable' });
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [confirmationEmail, setConfirmationEmail] = useState('');
  const [confirmationCode, setConfirmationCode] = useState('');
  const [busy, setBusy] = useState(false);

  const normalizedUsername = username.trim().toLowerCase();
  const usernameState = !normalizedUsername
    ? 'idle'
    : !USERNAME_PATTERN.test(normalizedUsername)
      ? 'invalid'
      : RESERVED_USERNAMES.has(normalizedUsername)
        ? 'reserved'
        : usernameLookup.username === normalizedUsername ? usernameLookup.status : 'checking';
  const passwordRules = useMemo(() => [
    { key: 'password_rule_length', valid: password.length >= 8 },
    { key: 'password_rule_lowercase', valid: /[a-z]/.test(password) },
    { key: 'password_rule_uppercase', valid: /[A-Z]/.test(password) },
    { key: 'password_rule_number', valid: /\d/.test(password) },
    { key: 'password_rule_symbol', valid: /[^A-Za-z0-9\s]/.test(password) },
  ], [password]);
  const strength = passwordRules.filter((rule) => rule.valid).length;
  const strengthKey = strength <= 1 ? 'password_strength_weak' : strength <= 2 ? 'password_strength_fair' : strength <= 4 ? 'password_strength_good' : 'password_strength_strong';
  const strengthColor = strength <= 1 ? COLORS.danger : strength <= 2 ? COLORS.warning : strength <= 4 ? COLORS.cyan : COLORS.emerald;
  const nameInvalid = fullName.length > 0 && !isValidName(fullName);
  const displayNameInvalid = displayName.length > 0 && !isValidName(displayName);
  const emailInvalid = email.length > 0 && !isValidEmail(email);

  useEffect(() => {
    if (!normalizedUsername || !USERNAME_PATTERN.test(normalizedUsername) || RESERVED_USERNAMES.has(normalizedUsername)) return;

    let current = true;
    const timeout = setTimeout(() => {
      setUsernameLookup({ username: normalizedUsername, status: 'checking' });
      void checkUsernameAvailability(normalizedUsername).then(({ available, error: lookupError }) => {
        if (!current) return;
        if (lookupError || available === null) setUsernameLookup({ username: normalizedUsername, status: 'unavailable' });
        else setUsernameLookup({ username: normalizedUsername, status: available ? 'available' : 'taken' });
      }).catch(() => {
        if (current) setUsernameLookup({ username: normalizedUsername, status: 'unavailable' });
      });
    }, 350);

    return () => {
      current = false;
      clearTimeout(timeout);
    };
  }, [normalizedUsername, checkUsernameAvailability]);

  const usernameStatus = {
    idle: '',
    invalid: t('username_format'),
    reserved: t('username_reserved'),
    checking: t('username_checking'),
    available: t('username_available'),
    taken: t('username_taken'),
    unavailable: t('username_unavailable'),
  }[usernameState];
  const usernameStatusColor = usernameState === 'available' ? COLORS.emerald : usernameState === 'taken' || usernameState === 'invalid' || usernameState === 'reserved' ? COLORS.danger : colors.textMuted;

  const handleRegister = async () => {
    const normalizedEmail = email.trim().toLowerCase();
    if (!isValidName(fullName)) { setError(t('name_invalid')); return; }
    if (!USERNAME_PATTERN.test(normalizedUsername)) { setError(t('username_format')); return; }
    if (RESERVED_USERNAMES.has(normalizedUsername)) { setError(t('username_reserved')); return; }
    if (usernameState === 'taken') { setError(t('username_taken')); return; }
    if (!isValidName(displayName)) { setError(t('display_name_invalid')); return; }
    if (!isValidEmail(normalizedEmail)) { setError(t('email_invalid')); return; }
    if (!passwordRules.every((rule) => rule.valid)) { setError(t('password_strength_error')); return; }
    if (password !== confirmPassword) { setError(t('password_mismatch')); return; }

    setError('');
    setNotice('');
    setBusy(true);
    try {
      const { data, error: signUpError } = await signUp(normalizedEmail, password, {
        username: normalizedUsername,
        full_name: fullName.normalize('NFC').trim(),
        display_name: displayName.normalize('NFC').trim(),
        specialization: [specialization],
      });
      if (signUpError) {
        setError(getFriendlyAuthError(signUpError, 'register', t));
      } else if (data.session) {
        router.replace('/(tabs)');
      } else {
        setConfirmationEmail(normalizedEmail);
      }
    } catch (cause) {
      setError(getFriendlyAuthError(cause, 'register', t));
    } finally {
      setBusy(false);
    }
  };

  const resendVerification = async () => {
    if (!confirmationEmail) return;
    setError('');
    setNotice('');
    setBusy(true);
    try {
      const { error: resendError } = await resendSignup(confirmationEmail);
      if (resendError) setError(getFriendlyAuthError(resendError, 'resend', t));
      else {
        setConfirmationCode('');
        setNotice(t('verification_sent'));
      }
    } catch (cause) {
      setError(getFriendlyAuthError(cause, 'resend', t));
    } finally {
      setBusy(false);
    }
  };

  const verifyConfirmationCode = async () => {
    const token = confirmationCode.trim();
    if (!/^\d{6}$/.test(token)) { setError(t('verification_code_invalid')); return; }

    setError('');
    setNotice('');
    setBusy(true);
    try {
      const { data, error: verifyError } = await verifySignupOtp(confirmationEmail, token);
      if (verifyError) {
        setError(getFriendlyAuthError(verifyError, 'verifyCode', t));
      } else if (data.session?.user) {
        router.replace('/(tabs)');
      } else {
        setError(t('auth_error_verification_code'));
      }
    } catch (cause) {
      setError(getFriendlyAuthError(cause, 'verifyCode', t));
    } finally {
      setBusy(false);
    }
  };

  return <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]} edges={['top', 'bottom']}>
    <KeyboardAvoidingView style={styles.safe} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <View style={styles.languageNav}><LanguagePicker /></View>
        <View style={styles.brand}><CyberMascot size={58} /><View style={styles.logo}><Feather name="shield" size={25} color={COLORS.cyan} /></View><Text style={[styles.brandName, { color: colors.textPrimary }]}>CyberHub</Text></View>
        <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.cardBorder }]}>
          {confirmationEmail ? <>
            <View style={styles.confirmIcon}><Feather name="mail" size={25} color={COLORS.cyan} /></View>
            <Text style={[styles.title, styles.center, { color: colors.textPrimary }]}>{t('verification_title')}</Text>
            <Text style={[styles.body, { color: colors.textSecondary }]}>{t('verification_message')}</Text>
            <Text style={[styles.emailValue, { color: colors.textPrimary }]}>{confirmationEmail}</Text>
            <Text style={[styles.label, { color: colors.textSecondary }]}>{t('verification_code_label')}</Text>
            <View style={[styles.inputWrap, { backgroundColor: colors.inputBackground, borderColor: colors.inputBorder }]}>
              <Feather name="key" size={17} color={colors.textMuted} />
              <TextInput
                style={[styles.input, styles.codeInput, { color: colors.textPrimary }]}
                value={confirmationCode}
                onChangeText={(value) => { setConfirmationCode(value.replace(/\D/g, '').slice(0, 6)); setError(''); }}
                placeholder="000000"
                placeholderTextColor={colors.placeholder}
                keyboardType="number-pad"
                maxLength={6}
                autoCapitalize="none"
                returnKeyType="done"
                onSubmitEditing={() => void verifyConfirmationCode()}
                accessibilityLabel={t('verification_code_label')}
              />
            </View>
            <Text style={[styles.codeHint, { color: colors.textMuted }]}>{t('verification_code_expiry')}</Text>
            {!!error && <View style={styles.errorBox}><Feather name="alert-circle" size={16} color={COLORS.danger} /><Text style={styles.errorText}>{error}</Text></View>}
            {!!notice && <View style={styles.noticeBox}><Feather name="check-circle" size={16} color={COLORS.emerald} /><Text style={[styles.noticeText, { color: COLORS.emerald }]}>{notice}</Text></View>}
            <TouchableOpacity style={[styles.button, (busy || confirmationCode.length !== 6) && styles.disabled]} onPress={() => void verifyConfirmationCode()} disabled={busy || confirmationCode.length !== 6} accessibilityRole="button">
              {busy ? <ActivityIndicator color={COLORS.background} /> : <Text style={styles.buttonText}>{t('verify_code_button')}</Text>}
            </TouchableOpacity>
            <TouchableOpacity style={styles.linkButton} onPress={() => void resendVerification()} disabled={busy} accessibilityRole="button">
              <Text style={[styles.linkText, { color: colors.textSecondary }]}>{t('resend_verification')}</Text>
            </TouchableOpacity>
            <Link href={'/(auth)/login' as Href} asChild><TouchableOpacity style={styles.linkButton}><Text style={[styles.linkText, { color: colors.textSecondary }]}>{t('verification_open_login')}</Text></TouchableOpacity></Link>
          </> : <>
            <Text style={[styles.title, { color: colors.textPrimary }]}>{t('register_title')}</Text>
            <Text style={[styles.label, { color: colors.textSecondary }]}>{t('full_name')}</Text>
            <View style={[styles.inputWrap, { backgroundColor: colors.inputBackground, borderColor: nameInvalid ? COLORS.danger : colors.inputBorder }]}>
              <Feather name="user" size={17} color={colors.textMuted} />
              <TextInput style={[styles.input, { color: colors.textPrimary }]} value={fullName} onChangeText={(value) => { setFullName(value); setError(''); }} placeholder={t('full_name')} placeholderTextColor={colors.placeholder} autoCapitalize="words" autoComplete="name" textContentType="name" maxLength={80} />
            </View>
            {nameInvalid && <Text style={styles.validationText}>{t('name_invalid')}</Text>}

            <Text style={[styles.label, { color: colors.textSecondary }]}>{t('username_placeholder')}</Text>
            <View style={[styles.inputWrap, { backgroundColor: colors.inputBackground, borderColor: usernameState === 'taken' || usernameState === 'invalid' || usernameState === 'reserved' ? COLORS.danger : colors.inputBorder }]}>
              <Feather name="at-sign" size={17} color={colors.textMuted} />
              <TextInput style={[styles.input, { color: colors.textPrimary }]} value={username} onChangeText={(value) => { setUsername(value); setError(''); }} placeholder={t('username_placeholder')} placeholderTextColor={colors.placeholder} autoCapitalize="none" autoComplete="username" textContentType="username" maxLength={32} />
              {usernameState === 'checking' && <ActivityIndicator size="small" color={COLORS.cyan} />}
              {usernameState === 'available' && <Feather name="check-circle" size={17} color={COLORS.emerald} />}
              {(usernameState === 'taken' || usernameState === 'invalid' || usernameState === 'reserved') && <Feather name="x-circle" size={17} color={COLORS.danger} />}
            </View>
            {!!usernameStatus && <Text style={[styles.validationText, { color: usernameStatusColor }]}>{usernameStatus}</Text>}

            <Text style={[styles.label, { color: colors.textSecondary }]}>{t('display_name')}</Text>
            <View style={[styles.inputWrap, { backgroundColor: colors.inputBackground, borderColor: displayNameInvalid ? COLORS.danger : colors.inputBorder }]}>
              <Feather name="smile" size={17} color={colors.textMuted} />
              <TextInput style={[styles.input, { color: colors.textPrimary }]} value={displayName} onChangeText={(value) => { setDisplayName(value); setError(''); }} placeholder={t('display_name')} placeholderTextColor={colors.placeholder} autoCapitalize="words" maxLength={80} />
            </View>
            {displayNameInvalid && <Text style={styles.validationText}>{t('display_name_invalid')}</Text>}

            <Text style={[styles.label, { color: colors.textSecondary }]}>{t('email_placeholder')}</Text>
            <View style={[styles.inputWrap, { backgroundColor: colors.inputBackground, borderColor: emailInvalid ? COLORS.danger : colors.inputBorder }]}>
              <Feather name="mail" size={17} color={colors.textMuted} />
              <TextInput style={[styles.input, { color: colors.textPrimary }]} value={email} onChangeText={(value) => { setEmail(value); setError(''); }} placeholder={t('email_placeholder')} placeholderTextColor={colors.placeholder} keyboardType="email-address" autoCapitalize="none" autoComplete="email" textContentType="emailAddress" maxLength={254} />
            </View>
            {emailInvalid && <Text style={styles.validationText}>{t('email_invalid')}</Text>}

            <Text style={[styles.label, { color: colors.textSecondary }]}>{t('password_placeholder')}</Text>
            <View style={[styles.inputWrap, { backgroundColor: colors.inputBackground, borderColor: colors.inputBorder }]}>
              <Feather name="lock" size={17} color={colors.textMuted} />
              <TextInput style={[styles.input, { color: colors.textPrimary }]} value={password} onChangeText={(value) => { setPassword(value); setError(''); }} placeholder={t('password_placeholder')} placeholderTextColor={colors.placeholder} secureTextEntry={!showPassword} autoComplete="new-password" textContentType="newPassword" maxLength={128} />
              <TouchableOpacity onPress={() => setShowPassword((visible) => !visible)} accessibilityRole="button" accessibilityLabel={t(showPassword ? 'password_hide' : 'password_show')} hitSlop={8}>
                <Feather name={showPassword ? 'eye-off' : 'eye'} size={17} color={colors.textMuted} />
              </TouchableOpacity>
            </View>
            <View style={styles.strengthHeading}><Text style={[styles.strengthTitle, { color: colors.textSecondary }]}>{t('password_strength')}</Text><Text style={[styles.strengthValue, { color: strengthColor }]}>{t(strengthKey)}</Text></View>
            <View style={styles.strengthBars}>{[0, 1, 2, 3].map((index) => <View key={index} style={[styles.strengthBar, { backgroundColor: strength >= (index + 2) ? strengthColor : colors.inputBorder }]} />)}</View>
            <View style={styles.rules}>{passwordRules.map((rule) => <View key={rule.key} style={styles.rule}><Feather name={rule.valid ? 'check-circle' : 'circle'} size={13} color={rule.valid ? COLORS.emerald : colors.textMuted} /><Text style={[styles.ruleText, { color: rule.valid ? COLORS.emerald : colors.textMuted }]}>{t(rule.key)}</Text></View>)}</View>

            <Text style={[styles.label, { color: colors.textSecondary }]}>{t('confirm_password')}</Text>
            <View style={[styles.inputWrap, { backgroundColor: colors.inputBackground, borderColor: confirmPassword && confirmPassword !== password ? COLORS.danger : colors.inputBorder }]}>
              <Feather name="lock" size={17} color={colors.textMuted} />
              <TextInput style={[styles.input, { color: colors.textPrimary }]} value={confirmPassword} onChangeText={(value) => { setConfirmPassword(value); setError(''); }} placeholder={t('confirm_password')} placeholderTextColor={colors.placeholder} secureTextEntry={!showConfirmPassword} autoComplete="new-password" textContentType="newPassword" maxLength={128} />
              <TouchableOpacity onPress={() => setShowConfirmPassword((visible) => !visible)} accessibilityRole="button" accessibilityLabel={t(showConfirmPassword ? 'password_hide' : 'password_show')} hitSlop={8}>
                <Feather name={showConfirmPassword ? 'eye-off' : 'eye'} size={17} color={colors.textMuted} />
              </TouchableOpacity>
            </View>
            {confirmPassword.length > 0 && confirmPassword !== password && <Text style={styles.validationText}>{t('password_mismatch')}</Text>}

            <Text style={[styles.label, { color: colors.textSecondary }]}>{t('select_specialization')}</Text>
            <View style={styles.chips}>{SPECIALIZATIONS.map((item) => { const active = specialization === item; return <TouchableOpacity key={item} onPress={() => setSpecialization(item)} style={[styles.chip, { backgroundColor: colors.inputBackground, borderColor: colors.cardBorder }, active && styles.chipSelected]} accessibilityRole="radio" accessibilityState={{ selected: active }}><Text style={[styles.chipText, { color: colors.textSecondary }, active && styles.chipTextSelected]}>{item}</Text></TouchableOpacity>; })}</View>
            {!!error && <View style={styles.errorBox}><Feather name="alert-circle" size={16} color={COLORS.danger} /><Text style={styles.errorText}>{error}</Text></View>}
            {!!notice && <View style={styles.noticeBox}><Feather name="mail" size={16} color={COLORS.cyan} /><Text style={styles.noticeText}>{notice}</Text></View>}
            <TouchableOpacity style={[styles.button, busy && styles.disabled]} onPress={() => void handleRegister()} disabled={busy} activeOpacity={0.8} accessibilityRole="button">
              {busy ? <ActivityIndicator color={COLORS.background} /> : <Text style={styles.buttonText}>{t('btn_register')}</Text>}
            </TouchableOpacity>
            <View style={styles.divider}>
              <View style={[styles.dividerLine, { backgroundColor: colors.cardBorder }]} />
              <Text style={[styles.dividerText, { color: colors.textMuted }]}>atau</Text>
              <View style={[styles.dividerLine, { backgroundColor: colors.cardBorder }]} />
            </View>
            <GoogleAuthButton />
            <Link href={'/(auth)/login' as Href} asChild><TouchableOpacity style={styles.linkButton}><Text style={[styles.linkText, { color: colors.textSecondary }]}>{t('back_to_login')}</Text></TouchableOpacity></Link>
          </>}
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  </SafeAreaView>;
}

const styles = StyleSheet.create({
  safe: { flex: 1 }, content: { flexGrow: 1, justifyContent: 'center', alignSelf: 'center', width: '100%', maxWidth: 520, padding: 24 },
  languageNav: { zIndex: 5, alignItems: 'flex-start', marginBottom: 14 }, brand: { alignItems: 'center', marginBottom: 20 },
  logo: { width: 48, height: 48, borderRadius: 15, borderWidth: 1, borderColor: '#00E5FF55', backgroundColor: '#00E5FF12', alignItems: 'center', justifyContent: 'center', marginBottom: 8 },
  brandName: { fontSize: 22, fontWeight: '800' }, card: { padding: 21, borderRadius: 16, borderWidth: 1 }, title: { fontSize: 20, fontWeight: '700', marginBottom: 8 }, center: { textAlign: 'center' },
  label: { fontSize: 12, fontWeight: '600', marginTop: 12, marginBottom: 7 }, inputWrap: { minHeight: 47, paddingHorizontal: 12, flexDirection: 'row', alignItems: 'center', gap: 10, borderWidth: 1, borderRadius: 10 },
  input: { flex: 1, minWidth: 0, fontSize: 14, paddingVertical: 10 }, codeInput: { fontSize: 22, fontWeight: '700', letterSpacing: 8, textAlign: 'center' }, codeHint: { fontSize: 11, lineHeight: 16, marginTop: 7, textAlign: 'center' }, validationText: { color: COLORS.danger, fontSize: 11, marginTop: 5 },
  strengthHeading: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 10 }, strengthTitle: { fontSize: 11 }, strengthValue: { fontSize: 11, fontWeight: '700' }, strengthBars: { flexDirection: 'row', gap: 5, marginTop: 7 }, strengthBar: { height: 4, flex: 1, borderRadius: 4 },
  rules: { marginTop: 9, gap: 5 }, rule: { flexDirection: 'row', alignItems: 'center', gap: 7 }, ruleText: { fontSize: 11 }, chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { borderRadius: 8, paddingHorizontal: 11, paddingVertical: 8, borderWidth: 1 }, chipSelected: { borderColor: COLORS.cyan, backgroundColor: '#00E5FF18' }, chipText: { fontSize: 12, fontWeight: '600' }, chipTextSelected: { color: COLORS.cyan },
  errorBox: { flexDirection: 'row', alignItems: 'flex-start', gap: 8, marginTop: 12 }, errorText: { color: COLORS.danger, flex: 1, fontSize: 12, lineHeight: 17 },
  noticeBox: { flexDirection: 'row', alignItems: 'flex-start', gap: 8, marginTop: 12 }, noticeText: { color: COLORS.cyan, flex: 1, fontSize: 12, lineHeight: 17 },
  divider: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 18, marginBottom: 2 },
  dividerLine: { flex: 1, height: 1 },
  dividerText: { fontSize: 12, fontWeight: '600' },
  button: { minHeight: 48, marginTop: 20, borderRadius: 10, backgroundColor: COLORS.cyan, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 14 }, disabled: { opacity: 0.65 }, buttonText: { color: COLORS.background, fontWeight: '700', fontSize: 14, textAlign: 'center' },
  linkButton: { alignItems: 'center', paddingTop: 17, paddingBottom: 3 }, linkText: { fontSize: 13, fontWeight: '600' }, confirmIcon: { alignSelf: 'center', width: 54, height: 54, borderRadius: 18, backgroundColor: '#00E5FF12', borderWidth: 1, borderColor: '#00E5FF55', alignItems: 'center', justifyContent: 'center', marginBottom: 14 },
  body: { fontSize: 13, lineHeight: 20, textAlign: 'center', marginTop: 5 }, emailValue: { fontSize: 14, fontWeight: '700', textAlign: 'center', marginTop: 14 },
});
