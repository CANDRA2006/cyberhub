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
  TouchableOpacity,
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
      Alert.alert(t('errorTitle'), t('ctf_form_error') !== 'ctf_form_error' ? t('ctf_form_error') : 'Lengkapi semua field yang diperlukan dan pilih minimal 1 role.');
      return;
    }

    if (!user) {
      Alert.alert(t('errorTitle'), 'Silakan masuk terlebih dahulu untuk membuat rekrutmen tim.');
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
        Alert.alert(t('errorTitle'), t('ctf_publish_error'));
      } else {
        Alert.alert(
          'Sukses',
          'Rekrutmen tim berhasil dipublikasikan!',
          [{ text: 'OK', onPress: () => router.back() }],
        );
      }
    } catch {
      Alert.alert(t('errorTitle'), 'Terjadi kesalahan jaringan.');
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
        {/* Header */}
        <View style={[styles.header, { borderBottomColor: colors.cardBorder }]}>
          <TouchableOpacity style={styles.backBtn} onPress={() => router.back()} accessibilityLabel="Back">
            <Feather name="arrow-left" size={20} color={colors.textPrimary} />
          </TouchableOpacity>
          <Text style={[styles.headerTitle, { color: colors.textPrimary }]}>{t('ctfCreate')}</Text>
          <View style={styles.backBtn} />
        </View>

        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          {/* Team Name */}
          <Text style={[styles.label, { color: colors.textPrimary }]}>Nama Tim *</Text>
          <TextInput
            value={teamName}
            onChangeText={setTeamName}
            placeholder="Contoh: ByteForce"
            placeholderTextColor={colors.placeholder}
            style={[styles.input, { backgroundColor: colors.surface, borderColor: colors.cardBorder, color: colors.textPrimary }]}
            maxLength={50}
          />

          {/* Target Event */}
          <Text style={[styles.label, { color: colors.textPrimary }]}>Target Event CTF *</Text>
          <TextInput
            value={targetEvent}
            onChangeText={setTargetEvent}
            placeholder="Contoh: Kompetisi CTF berikutnya / CTFtime"
            placeholderTextColor={colors.placeholder}
            style={[styles.input, { backgroundColor: colors.surface, borderColor: colors.cardBorder, color: colors.textPrimary }]}
            maxLength={60}
          />

          {/* Roles Needed */}
          <Text style={[styles.label, { color: colors.textPrimary }]}>{t('ctfLookingFor')} *</Text>
          <Text style={[styles.hint, { color: colors.textMuted }]}>Pilih spesialisasi yang dicari untuk tim kamu</Text>
          <View style={styles.rolesRow}>
            {CTF_ROLES.map((role) => {
              const isSelected = selectedRoles.includes(role);
              return (
                <TouchableOpacity
                  key={role}
                  onPress={() => toggleRole(role)}
                  style={[
                    styles.roleChip,
                    {
                      backgroundColor: isSelected ? COLORS.cyan + '20' : colors.surface,
                      borderColor: isSelected ? COLORS.cyan : colors.cardBorder,
                    },
                  ]}
                  activeOpacity={0.7}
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
                </TouchableOpacity>
              );
            })}
          </View>

          {/* Description */}
          <Text style={[styles.label, { color: colors.textPrimary }]}>Deskripsi & Visi Tim *</Text>
          <TextInput
            value={description}
            onChangeText={setDescription}
            placeholder="Ceritakan tentang tim, jadwal latihan, target peringkat, dsb."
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
          <Text style={[styles.label, { color: colors.textPrimary }]}>Link Kontak (WhatsApp / Discord) *</Text>
          <TextInput
            value={contactLink}
            onChangeText={setContactLink}
            placeholder="https://wa.me/628... atau discord.gg/..."
            placeholderTextColor={colors.placeholder}
            autoCapitalize="none"
            keyboardType="url"
            style={[styles.input, { backgroundColor: colors.surface, borderColor: colors.cardBorder, color: colors.textPrimary }]}
          />

          {/* Submit Button */}
          <TouchableOpacity
            style={[styles.submitBtn, submitting && styles.btnDisabled]}
            onPress={handleSubmit}
            disabled={submitting}
            activeOpacity={0.8}
          >
            {submitting ? (
              <ActivityIndicator color={COLORS.background} />
            ) : (
              <>
                <Ionicons name="megaphone-outline" size={18} color={COLORS.background} />
                <Text style={styles.submitBtnText}>Publikasikan Rekrutmen</Text>
              </>
            )}
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  flex: { flex: 1 },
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
    minHeight: 46,
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 12,
    fontSize: 13,
  },
  rolesRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 6 },
  roleChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderWidth: 1,
    paddingHorizontal: 13,
    paddingVertical: 8,
    borderRadius: 20,
  },
  roleChipText: { fontSize: 12, fontWeight: '600' },
  textArea: {
    minHeight: 100,
    borderWidth: 1,
    borderRadius: 10,
    padding: 12,
    fontSize: 13,
    lineHeight: 20,
  },
  submitBtn: {
    minHeight: 48,
    backgroundColor: COLORS.cyan,
    borderRadius: 11,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginTop: 26,
  },
  btnDisabled: { opacity: 0.6 },
  submitBtnText: { color: COLORS.background, fontSize: 14, fontWeight: '800' },
});

