import React, { useContext, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Feather, Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { COLORS, LIGHT_COLORS } from '@/constants/Colors';
import { ThemeContext } from '../_layout';
import { translate } from '@/constants/translations';
import { useAuth } from '@/context/AuthContext';
import { supabase } from '@/lib/supabase';
import { CTF_ROLES, type CtfRole } from '@/constants/dummyData';
import MicroPressable from '@/components/MicroPressable';

export default function CreateCtfTeamScreen() {
  const { isDark, language } = useContext(ThemeContext);
  const colors = isDark ? COLORS : LIGHT_COLORS;
  const t = (key: string) => translate(language, key);
  const { user } = useAuth();

  const [teamName, setTeamName] = useState('');
  const [targetEvent, setTargetEvent] = useState('');
  const [selectedRoles, setSelectedRoles] = useState<CtfRole[]>([]);
  const [description, setDescription] = useState('');
  const [contactLink, setContactLink] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const toggleRole = (role: CtfRole) => {
    if (selectedRoles.includes(role)) {
      setSelectedRoles(selectedRoles.filter((r) => r !== role));
    } else {
      setSelectedRoles([...selectedRoles, role]);
    }
  };

  const handleSubmit = async () => {
    if (!teamName.trim() || !targetEvent.trim() || selectedRoles.length === 0 || !description.trim() || !contactLink.trim()) {
      Alert.alert(t('errorTitle'), t('ctfFormError'));
      return;
    }

    if (!user) {
      Alert.alert(t('errorTitle'), t('ctfAuthRequired'));
      return;
    }

    setSubmitting(true);
    try {
      const { error } = await supabase.from('ctf_teams').insert({
        team_name: teamName.trim(),
        target_ctf: targetEvent.trim(),
        required_roles: selectedRoles,
        description: description.trim(),
        contact_link: contactLink.trim(),
        leader_id: user.id,
      });

      if (error) {
        Alert.alert(t('errorTitle'), t('errorMessage'));
      } else {
        Alert.alert(
          t('ctfSuccessTitle'),
          t('ctfSuccessMsg'),
          [{ text: 'OK', onPress: () => router.back() }],
        );
      }
    } catch {
      Alert.alert(t('errorTitle'), t('errorMessage'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <SafeAreaView style={[styles.screen, { backgroundColor: colors.background }]} edges={['top']}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={styles.shell}>
          {/* Header */}
          <View style={[styles.header, { borderBottomColor: colors.cardBorder }]}>
            <MicroPressable
              haptic
              hapticType="selection"
              style={styles.backBtn}
              onPress={() => router.back()}
              accessibilityLabel="Back"
            >
              <Feather name="arrow-left" size={20} color={colors.textPrimary} />
            </MicroPressable>
            <Text style={[styles.headerTitle, { color: colors.textPrimary }]}>{t('ctfCreate')}</Text>
            <View style={styles.backBtn} />
          </View>

          <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
            {/* Team Name */}
            <Text style={[styles.label, { color: colors.textPrimary }]}>{t('ctfTeamName')} *</Text>
            <TextInput
              value={teamName}
              onChangeText={setTeamName}
              placeholder={t('ctfTeamNamePlaceholder')}
              placeholderTextColor={colors.placeholder}
              style={[styles.input, { backgroundColor: colors.surface, borderColor: colors.cardBorder, color: colors.textPrimary }]}
              maxLength={50}
            />

            {/* Target Event */}
            <Text style={[styles.label, { color: colors.textPrimary }]}>{t('ctfTargetEvent')} *</Text>
            <TextInput
              value={targetEvent}
              onChangeText={setTargetEvent}
              placeholder={t('ctfTargetPlaceholder')}
              placeholderTextColor={colors.placeholder}
              style={[styles.input, { backgroundColor: colors.surface, borderColor: colors.cardBorder, color: colors.textPrimary }]}
              maxLength={60}
            />

            {/* Roles Needed */}
            <Text style={[styles.label, { color: colors.textPrimary }]}>{t('ctfLookingFor')} *</Text>
            <Text style={[styles.hint, { color: colors.textMuted }]}>{t('ctfRolesHint')}</Text>
            <View style={styles.rolesRow}>
              {CTF_ROLES.map((role) => {
                const isSelected = selectedRoles.includes(role);
                return (
                  <MicroPressable
                    key={role}
                    haptic
                    hapticType="selection"
                    scaleDownTo={0.96}
                    onPress={() => toggleRole(role)}
                    style={[
                      styles.roleChip,
                      {
                        backgroundColor: isSelected ? COLORS.cyan + '20' : colors.surface,
                        borderColor: isSelected ? COLORS.cyan : colors.cardBorder,
                      },
                    ]}
                  >
                    {isSelected && <Feather name="check" size={13} color={COLORS.cyan} />}
                    <Text
                      style={[
                        styles.roleChipText,
                        { color: isSelected ? COLORS.cyan : colors.textSecondary },
                      ]}
                    >
                      {role}
                    </Text>
                  </MicroPressable>
                );
              })}
            </View>

            {/* Description */}
            <Text style={[styles.label, { color: colors.textPrimary }]}>{t('ctfDescLabel')} *</Text>
            <TextInput
              value={description}
              onChangeText={setDescription}
              placeholder={t('ctfDescPlaceholder')}
              placeholderTextColor={colors.placeholder}
              multiline
              numberOfLines={4}
              textAlignVertical="top"
              style={[
                styles.textArea,
                { backgroundColor: colors.surface, borderColor: colors.cardBorder, color: colors.textPrimary },
              ]}
              maxLength={500}
            />

            {/* Contact Link */}
            <Text style={[styles.label, { color: colors.textPrimary }]}>{t('ctfContactLabel')} *</Text>
            <TextInput
              value={contactLink}
              onChangeText={setContactLink}
              placeholder="https://wa.me/... atau https://discord.gg/..."
              placeholderTextColor={colors.placeholder}
              autoCapitalize="none"
              keyboardType="url"
              style={[styles.input, { backgroundColor: colors.surface, borderColor: colors.cardBorder, color: colors.textPrimary }]}
            />

            {/* Submit Button */}
            <MicroPressable
              haptic
              hapticType="medium"
              scaleDownTo={0.98}
              style={[styles.submitBtn, submitting && styles.btnDisabled]}
              onPress={handleSubmit}
              disabled={submitting}
            >
              {submitting ? (
                <ActivityIndicator color={COLORS.background} />
              ) : (
                <>
                  <Ionicons name="megaphone-outline" size={18} color={COLORS.background} />
                  <Text style={styles.submitBtnText}>{t('ctfPublishBtn')}</Text>
                </>
              )}
            </MicroPressable>
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  flex: { flex: 1 },
  shell: { width: '100%', maxWidth: 640, alignSelf: 'center', flex: 1 },
  header: {
    height: 56,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    borderBottomWidth: 1,
  },
  backBtn: { width: 36, height: 36, justifyContent: 'center' },
  headerTitle: { fontSize: 16, fontWeight: '700' },
  content: { padding: 18, paddingBottom: 40 },
  label: { fontSize: 13, fontWeight: '700', marginBottom: 8, marginTop: 14 },
  hint: { fontSize: 11, marginBottom: 8, marginTop: -4 },
  input: {
    height: 48,
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 14,
    fontSize: 14,
  },
  textArea: {
    minHeight: 100,
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 13,
    lineHeight: 19,
  },
  rolesRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 4 },
  roleChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 10,
    borderWidth: 1,
  },
  roleChipText: { fontSize: 12, fontWeight: '600', fontFamily: 'SpaceMono' },
  submitBtn: {
    height: 50,
    borderRadius: 14,
    backgroundColor: COLORS.cyan,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginTop: 26,
    elevation: 3,
    shadowColor: COLORS.cyan,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
  submitBtnText: { color: COLORS.background, fontWeight: '800', fontSize: 14 },
  btnDisabled: { opacity: 0.6 },
});
