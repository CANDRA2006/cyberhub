import { useMemo, useState } from 'react';
import { ActivityIndicator, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { COLORS, LIGHT_COLORS } from '@/constants/Colors';
import { useTheme } from '@/context/ThemeContext';
import { supabase } from '@/lib/supabase';
import { getFriendlyAuthError } from '@/lib/authErrors';

export default function ResetPasswordScreen() {
  const { t } = useTranslation();
  const { theme } = useTheme();
  const colors = theme === 'dark' ? COLORS : LIGHT_COLORS;
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const rules = useMemo(() => [
    { key: 'password_rule_length', valid: password.length >= 8 },
    { key: 'password_rule_lowercase', valid: /[a-z]/.test(password) },
    { key: 'password_rule_uppercase', valid: /[A-Z]/.test(password) },
    { key: 'password_rule_number', valid: /\d/.test(password) },
    { key: 'password_rule_symbol', valid: /[^A-Za-z0-9\s]/.test(password) },
  ], [password]);

  const submit = async () => {
    if (!rules.every((rule) => rule.valid)) { setError(t('password_strength_error')); return; }
    if (password !== confirmPassword) { setError(t('password_mismatch')); return; }
    setBusy(true); setError('');
    try {
      const { error: updateError } = await supabase.auth.updateUser({ password });
      if (updateError) setError(getFriendlyAuthError(updateError, 'reset', t));
      else router.replace('/(tabs)');
    } catch (cause) {
      setError(getFriendlyAuthError(cause, 'reset', t));
    } finally {
      setBusy(false);
    }
  };

  return <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]} edges={['top', 'bottom']}>
    <KeyboardAvoidingView style={styles.safe} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <View style={styles.brand}><View style={styles.logo}><Feather name="shield" size={25} color={COLORS.cyan} /></View><Text style={[styles.brandName, { color: colors.textPrimary }]}>CyberHub</Text></View>
        <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.cardBorder }]}>
          <Text style={[styles.title, { color: colors.textPrimary }]}>{t('reset_password_title')}</Text>
          <Text style={[styles.label, { color: colors.textSecondary }]}>{t('password_placeholder')}</Text>
          <View style={[styles.inputWrap, { backgroundColor: colors.inputBackground, borderColor: colors.inputBorder }]}>
            <Feather name="lock" size={17} color={colors.textMuted} />
            <TextInput style={[styles.input, { color: colors.textPrimary }]} value={password} onChangeText={(value) => { setPassword(value); setError(''); }} placeholder={t('password_placeholder')} placeholderTextColor={colors.placeholder} secureTextEntry={!showPassword} autoComplete="new-password" textContentType="newPassword" maxLength={128} />
            <TouchableOpacity onPress={() => setShowPassword((visible) => !visible)} accessibilityRole="button" accessibilityLabel={t(showPassword ? 'password_hide' : 'password_show')} hitSlop={8}><Feather name={showPassword ? 'eye-off' : 'eye'} size={17} color={colors.textMuted} /></TouchableOpacity>
          </View>
          <View style={styles.rules}>{rules.map((rule) => <View key={rule.key} style={styles.rule}><Feather name={rule.valid ? 'check-circle' : 'circle'} size={13} color={rule.valid ? COLORS.emerald : colors.textMuted} /><Text style={[styles.ruleText, { color: rule.valid ? COLORS.emerald : colors.textMuted }]}>{t(rule.key)}</Text></View>)}</View>
          <Text style={[styles.label, { color: colors.textSecondary }]}>{t('confirm_password')}</Text>
          <View style={[styles.inputWrap, { backgroundColor: colors.inputBackground, borderColor: confirmPassword && confirmPassword !== password ? COLORS.danger : colors.inputBorder }]}>
            <Feather name="lock" size={17} color={colors.textMuted} />
            <TextInput style={[styles.input, { color: colors.textPrimary }]} value={confirmPassword} onChangeText={(value) => { setConfirmPassword(value); setError(''); }} placeholder={t('confirm_password')} placeholderTextColor={colors.placeholder} secureTextEntry={!showConfirmPassword} autoComplete="new-password" textContentType="newPassword" maxLength={128} />
            <TouchableOpacity onPress={() => setShowConfirmPassword((visible) => !visible)} accessibilityRole="button" accessibilityLabel={t(showConfirmPassword ? 'password_hide' : 'password_show')} hitSlop={8}><Feather name={showConfirmPassword ? 'eye-off' : 'eye'} size={17} color={colors.textMuted} /></TouchableOpacity>
          </View>
          {confirmPassword.length > 0 && confirmPassword !== password && <Text style={styles.validationText}>{t('password_mismatch')}</Text>}
          {!!error && <View style={styles.errorBox}><Feather name="alert-circle" size={16} color={COLORS.danger} /><Text style={styles.errorText}>{error}</Text></View>}
          <TouchableOpacity style={[styles.button, busy && styles.disabled]} onPress={() => void submit()} disabled={busy} accessibilityRole="button">
            {busy ? <ActivityIndicator color={COLORS.background} /> : <Text style={styles.buttonText}>{t('update_password')}</Text>}
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  </SafeAreaView>;
}

const styles = StyleSheet.create({
  safe: { flex: 1 }, content: { flexGrow: 1, justifyContent: 'center', alignSelf: 'center', width: '100%', maxWidth: 520, padding: 24 },
  brand: { alignItems: 'center', marginBottom: 20 }, logo: { width: 48, height: 48, borderRadius: 15, borderWidth: 1, borderColor: '#00E5FF55', backgroundColor: '#00E5FF12', alignItems: 'center', justifyContent: 'center', marginBottom: 8 }, brandName: { fontSize: 22, fontWeight: '800' },
  card: { padding: 21, borderRadius: 16, borderWidth: 1 }, title: { fontSize: 20, fontWeight: '700', marginBottom: 8 }, label: { fontSize: 12, fontWeight: '600', marginTop: 12, marginBottom: 7 },
  inputWrap: { minHeight: 47, paddingHorizontal: 12, flexDirection: 'row', alignItems: 'center', gap: 10, borderWidth: 1, borderRadius: 10 }, input: { flex: 1, minWidth: 0, fontSize: 14, paddingVertical: 10 },
  rules: { marginTop: 9, gap: 5 }, rule: { flexDirection: 'row', alignItems: 'center', gap: 7 }, ruleText: { fontSize: 11 }, validationText: { color: COLORS.danger, fontSize: 11, marginTop: 5 },
  errorBox: { flexDirection: 'row', alignItems: 'flex-start', gap: 8, marginTop: 12 }, errorText: { color: COLORS.danger, flex: 1, fontSize: 12, lineHeight: 17 }, button: { minHeight: 48, marginTop: 20, borderRadius: 10, backgroundColor: COLORS.cyan, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 14 }, disabled: { opacity: 0.65 }, buttonText: { color: COLORS.background, fontWeight: '700', fontSize: 14, textAlign: 'center' },
});
