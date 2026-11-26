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
import * as ImagePicker from 'expo-image-picker';
import { router } from 'expo-router';
import { COLORS, LIGHT_COLORS } from '@/constants/Colors';
import { ThemeContext } from '../_layout';
import { translate } from '@/constants/translations';
import { useAuth } from '@/context/AuthContext';
import { supabase } from '@/lib/supabase';
import { CTF_ROLES, type CtfRole } from '@/constants/dummyData';
import MicroPressable from '@/components/MicroPressable';
import CommunityMedia from '@/components/CommunityMedia';
import {
  inferCommunityMediaType,
  removeCommunityMedia,
  uploadCommunityMedia,
} from '@/lib/communityMedia';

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
  const [attachment, setAttachment] = useState<ImagePicker.ImagePickerAsset | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const toggleRole = (role: CtfRole) => {
    setSelectedRoles((current) => current.includes(role)
      ? current.filter((item) => item !== role)
      : [...current, role]);
  };

  const pickMedia = async () => {
    try {
      if (Platform.OS !== 'web') {
        const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (!permission.granted) {
          Alert.alert(t('mediaPermissionTitle'), t('mediaPermissionBody'));
          return;
        }
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images', 'videos'],
        allowsEditing: false,
        allowsMultipleSelection: false,
        quality: 0.85,
        videoMaxDuration: 120,
      });

      if (!result.canceled) setAttachment(result.assets[0] ?? null);
    } catch (error) {
      console.warn('Unable to select a CTF team attachment:', error);
      Alert.alert(t('errorTitle'), t('mediaUploadFailed'));
    }
  };

  const handleSubmit = async () => {
    if (!teamName.trim() || !targetEvent.trim() || selectedRoles.length === 0 || !description.trim() || !contactLink.trim()) {
      Alert.alert(t('errorTitle'), t('ctfFormError'));
      return;
    }

    let formattedContact = contactLink.trim();
    if (!/^https?:\/\//i.test(formattedContact)) {
      formattedContact = `https://${formattedContact}`;
    }

    try {
      const parsed = new URL(formattedContact);
      if (!parsed.hostname) throw new Error();
    } catch {
      Alert.alert(t('errorTitle'), t('ctfFormError'));
      return;
    }

    if (!user) {
      Alert.alert(t('errorTitle'), t('ctfAuthRequired'));
      return;
    }

    setSubmitting(true);
    let uploadedPath: string | null = null;
    try {
      if (attachment) {
        const uploaded = await uploadCommunityMedia(attachment, user.id, 'ctf');
        uploadedPath = uploaded.path;
      }

      const { error } = await supabase.from('ctf_teams').insert({
        team_name: teamName.trim(),
        target_ctf: targetEvent.trim(),
        required_roles: selectedRoles,
        description: description.trim(),
        contact_link: formattedContact,
        leader_id: user.id,
        media_path: uploadedPath,
        media_type: attachment ? inferCommunityMediaType(attachment.mimeType, attachment.fileName) : null,
      });

      if (error) throw error;
      Alert.alert(t('ctfSuccessTitle'), t('ctfSuccessMsg'), [{ text: 'OK', onPress: () => router.back() }]);
    } catch (error) {
      console.warn('Unable to publish CTF team recruitment:', error);
      if (uploadedPath) await removeCommunityMedia(uploadedPath);
      const reason = error instanceof Error ? error.message : '';
      const message = reason === 'MEDIA_TOO_LARGE'
        ? t('mediaTooLarge')
        : reason === 'MEDIA_UNSUPPORTED'
          ? t('mediaUnsupported')
          : reason === 'MEDIA_READ_FAILED'
            ? t('mediaReadFailed')
            : attachment && !uploadedPath
              ? t('mediaUploadFailed')
              : t('errorMessage');
      Alert.alert(t('errorTitle'), message);
    } finally {
      setSubmitting(false);
    }
  };

  const attachmentType = attachment
    ? inferCommunityMediaType(attachment.mimeType, attachment.fileName)
    : null;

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
                    scaleDownTo={0.99}
                    onPress={() => toggleRole(role)}
                    style={[
                      styles.roleChip,
                      {
                        backgroundColor: isSelected ? COLORS.cyan + '20' : colors.surface,
                        borderColor: isSelected ? COLORS.cyan : colors.cardBorder,
                      },
                    ]}
                    hoverStyle={Platform.OS === 'web' && !isSelected ? { borderColor: COLORS.cyan, backgroundColor: isDark ? '#00E5FF0C' : '#00E5FF08' } : undefined}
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

            <Text style={[styles.label, { color: colors.textPrimary }]}>{t('ctfMediaLabel')}</Text>
            <Text style={[styles.hint, { color: colors.textMuted }]}>{t('mediaUploadHint')}</Text>
            <MicroPressable
              haptic
              hapticType="selection"
              onPress={() => void pickMedia()}
              style={[styles.mediaButton, { backgroundColor: colors.surface, borderColor: colors.cardBorder }]}
              hoverStyle={Platform.OS === 'web' ? { borderColor: COLORS.cyan, backgroundColor: isDark ? '#00E5FF08' : '#00E5FF06' } : undefined}
              accessibilityRole="button"
            >
              <Feather name="image" size={17} color={COLORS.cyan} />
              <Text style={[styles.mediaButtonText, { color: colors.textPrimary }]}>{t('addPhotoVideo')}</Text>
              <Feather name="plus" size={16} color={COLORS.cyan} />
            </MicroPressable>

            {attachment && attachmentType && (
              <View style={[styles.attachmentCard, { backgroundColor: colors.surface, borderColor: colors.cardBorder }]}>
                <CommunityMedia
                  uri={attachment.uri}
                  type={attachmentType}
                  label={attachmentType === 'video' ? t('mediaSelectedVideo') : t('mediaSelectedImage')}
                  videoHint={t('videoAttachmentHint')}
                  backgroundColor={colors.background}
                  borderColor={colors.cardBorder}
                  textColor={colors.textPrimary}
                  mutedColor={colors.textMuted}
                  compact
                />
                <View style={styles.attachmentMeta}>
                  <Text style={[styles.fileName, { color: colors.textSecondary }]} numberOfLines={1}>
                    {attachment.fileName ?? (attachmentType === 'video' ? t('mediaSelectedVideo') : t('mediaSelectedImage'))}
                  </Text>
                  <MicroPressable onPress={() => setAttachment(null)} accessibilityRole="button" accessibilityLabel={t('removeAttachment')} style={styles.removeButton}>
                    <Feather name="trash-2" size={15} color={COLORS.danger} />
                    <Text style={styles.removeText}>{t('removeAttachment')}</Text>
                  </MicroPressable>
                </View>
              </View>
            )}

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
              hoverStyle={Platform.OS === 'web' && !submitting ? {
                backgroundColor: '#1AECFF',
                boxShadow: '0 8px 24px rgba(0, 229, 255, 0.45)',
              } as any : undefined}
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
  mediaButton: { minHeight: 48, borderWidth: 1, borderRadius: 12, paddingHorizontal: 14, flexDirection: 'row', alignItems: 'center', gap: 10 },
  mediaButtonText: { flex: 1, fontSize: 13, fontWeight: '700' },
  attachmentCard: { borderWidth: 1, borderRadius: 14, padding: 10, marginTop: 10 },
  attachmentMeta: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 7 },
  fileName: { flex: 1, minWidth: 0, fontSize: 11 },
  removeButton: { flexDirection: 'row', alignItems: 'center', gap: 5, minHeight: 34 },
  removeText: { color: COLORS.danger, fontSize: 11, fontWeight: '600' },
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
