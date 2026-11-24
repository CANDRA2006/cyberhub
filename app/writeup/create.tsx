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
import { Ionicons, Feather } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { router } from 'expo-router';
import MicroPressable from '@/components/MicroPressable';
import CommunityMedia from '@/components/CommunityMedia';
import MarkdownRenderer from '@/components/MarkdownRenderer';
import { COLORS, LIGHT_COLORS } from '@/constants/Colors';
import { ThemeContext } from '@/app/_layout';
import { translate } from '@/constants/translations';
import { useAuth } from '@/context/AuthContext';
import { supabase } from '@/lib/supabase';
import {
  inferCommunityMediaType,
  removeCommunityMedia,
  uploadCommunityMedia,
} from '@/lib/communityMedia';

const CATEGORIES = ['WebSec', 'Forensics', 'Crypto', 'OSINT', 'NetworkSec'];

export default function CreateWriteupScreen() {
  const { isDark, language } = useContext(ThemeContext);
  const colors = isDark ? COLORS : LIGHT_COLORS;
  const t = (key: string) => translate(language, key);
  const { user } = useAuth();
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [content, setContent] = useState('');
  const [mode, setMode] = useState<'write' | 'preview'>('write');
  const [attachment, setAttachment] = useState<ImagePicker.ImagePickerAsset | null>(null);
  const [publishing, setPublishing] = useState(false);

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
      console.warn('Unable to select a writeup attachment:', error);
      Alert.alert(t('errorTitle'), t('mediaUploadFailed'));
    }
  };

  const publish = async () => {
    if (!user) {
      Alert.alert(t('errorTitle'), t('writeupAuthRequired'));
      return;
    }
    if (!title.trim() || !content.trim()) {
      Alert.alert(t('errorTitle'), t('writeupMissingFields'));
      return;
    }

    setPublishing(true);
    let uploadedPath: string | null = null;
    try {
      if (attachment) {
        const uploaded = await uploadCommunityMedia(attachment, user.id, 'posts');
        uploadedPath = uploaded.path;
      }

      const { error } = await supabase.from('posts').insert({
        title: title.trim(),
        category,
        content_markdown: content.trim(),
        user_id: user.id,
        media_path: uploadedPath,
        media_type: attachment ? inferCommunityMediaType(attachment.mimeType, attachment.fileName) : null,
      });
      if (error) throw error;

      Alert.alert(t('writeupPublishedTitle'), t('writeupPublishedBody'), [
        { text: 'OK', onPress: () => router.replace('/(tabs)') },
      ]);
    } catch (error) {
      console.warn('Unable to publish writeup:', error);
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
      setPublishing(false);
    }
  };

  const attachmentType = attachment
    ? inferCommunityMediaType(attachment.mimeType, attachment.fileName)
    : null;

  return (
    <SafeAreaView style={[styles.screen, { backgroundColor: colors.background }]} edges={['top']}>
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <View style={styles.shell}>
          <View style={[styles.header, { borderBottomColor: colors.cardBorder }]}>
            <MicroPressable onPress={() => router.back()} style={styles.back} accessibilityLabel={t('askBack')}>
              <Ionicons name="arrow-back" size={22} color={colors.textPrimary} />
            </MicroPressable>
            <Text style={[styles.headerTitle, { color: colors.textPrimary }]}>{t('writeupCreateTitle')}</Text>
            <View style={styles.back} />
          </View>

          <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
            <Text style={[styles.label, { color: colors.textPrimary }]}>{t('writeupTitleLabel')}</Text>
            <TextInput
              value={title}
              onChangeText={setTitle}
              placeholder={t('writeupTitlePlaceholder')}
              placeholderTextColor={colors.placeholder}
              style={[styles.titleInput, { backgroundColor: colors.surface, borderColor: colors.cardBorder, color: colors.textPrimary }]}
              maxLength={140}
              returnKeyType="next"
            />
            <Text style={[styles.counter, { color: colors.textMuted }]}>{title.length}/140</Text>

            <Text style={[styles.label, styles.categoryLabel, { color: colors.textPrimary }]}>{t('writeupCategoryLabel')}</Text>
            <View style={styles.categories}>
              {CATEGORIES.map((item) => {
                const selected = category === item;
                return (
                  <MicroPressable
                    key={item}
                    haptic
                    hapticType="selection"
                    accessibilityRole="button"
                    accessibilityState={{ selected }}
                    onPress={() => setCategory(item)}
                    style={[styles.chip, { backgroundColor: colors.surface, borderColor: selected ? COLORS.cyan : colors.cardBorder }, selected && { backgroundColor: isDark ? '#00E5FF18' : '#00E5FF24' }]}
                    hoverStyle={Platform.OS === 'web' && !selected ? { borderColor: COLORS.cyan, backgroundColor: isDark ? '#00E5FF0E' : '#00E5FF08' } : undefined}
                  >
                    <Text style={[styles.chipText, { color: selected ? COLORS.cyan : colors.textSecondary }]}>{item}</Text>
                  </MicroPressable>
                );
              })}
            </View>

            <View style={styles.editorHeader}>
              <Text style={[styles.label, styles.editorLabel, { color: colors.textPrimary }]}>{t('writeupContentLabel')}</Text>
              <View style={[styles.toggle, { borderColor: colors.cardBorder, backgroundColor: colors.surface }]}>
                {(['write', 'preview'] as const).map((item) => {
                  const selected = mode === item;
                  return (
                    <MicroPressable key={item} onPress={() => setMode(item)} style={[styles.toggleItem, selected && styles.toggleActive]}>
                      <Text style={[styles.toggleText, { color: selected ? COLORS.cyan : colors.textMuted }]}>
                        {item === 'write' ? t('writeupWriteTab') : t('writeupPreviewTab')}
                      </Text>
                    </MicroPressable>
                  );
                })}
              </View>
            </View>
            <Text style={[styles.helper, { color: colors.textMuted }]}>{t('writeupEditorHint')}</Text>
            {mode === 'write' ? (
              <TextInput
                value={content}
                onChangeText={setContent}
                placeholder={t('writeupEditorHint')}
                placeholderTextColor={colors.placeholder}
                style={[styles.editor, { backgroundColor: colors.surface, borderColor: colors.cardBorder, color: colors.textPrimary }]}
                multiline
                textAlignVertical="top"
                maxLength={12000}
              />
            ) : (
              <View style={[styles.preview, { backgroundColor: colors.surface, borderColor: colors.cardBorder }]}>
                {content.trim()
                  ? <MarkdownRenderer content={content} />
                  : <Text style={[styles.placeholder, { color: colors.placeholder }]}>{t('writeupEmptyPreview')}</Text>}
              </View>
            )}
            <Text style={[styles.counter, styles.contentCounter, { color: colors.textMuted }]}>{content.length}/12000</Text>

            <Text style={[styles.label, styles.mediaLabel, { color: colors.textPrimary }]}>{t('addPhotoVideo')}</Text>
            <Text style={[styles.helper, styles.mediaHelper, { color: colors.textMuted }]}>{t('mediaUploadHint')}</Text>
            <MicroPressable
              haptic
              hapticType="selection"
              onPress={() => void pickMedia()}
              style={[styles.mediaButton, { backgroundColor: colors.surface, borderColor: colors.cardBorder }]}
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

            <MicroPressable
              haptic
              hapticType="medium"
              onPress={() => void publish()}
              disabled={publishing || !title.trim() || !content.trim()}
              style={[styles.publish, (publishing || !title.trim() || !content.trim()) && styles.disabled]}
              hoverStyle={Platform.OS === 'web' && !(publishing || !title.trim() || !content.trim()) ? {
                backgroundColor: '#1AECFF',
                boxShadow: '0 8px 24px rgba(0, 229, 255, 0.45)',
              } as any : undefined}
            >
              {publishing
                ? <ActivityIndicator color={COLORS.background} />
                : <><Ionicons name="send-outline" size={18} color={COLORS.background} /><Text style={styles.publishText}>{t('writeupPublishButton')}</Text></>}
            </MicroPressable>
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  screen: { flex: 1 },
  shell: { flex: 1, width: '100%', maxWidth: 760, alignSelf: 'center' },
  header: { height: 56, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, borderBottomWidth: 1 },
  back: { width: 38, height: 38, alignItems: 'flex-start', justifyContent: 'center' },
  headerTitle: { fontSize: 17, fontWeight: '700' },
  content: { padding: 18, paddingBottom: 44 },
  label: { fontSize: 14, fontWeight: '700', marginBottom: 9 },
  titleInput: { minHeight: 48, borderWidth: 1, borderRadius: 12, paddingHorizontal: 13, fontSize: 14 },
  counter: { fontSize: 10, textAlign: 'right', marginTop: 5 },
  categoryLabel: { marginTop: 22 },
  categories: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 22 },
  chip: { borderWidth: 1, paddingHorizontal: 12, paddingVertical: 8, borderRadius: 20 },
  chipText: { fontSize: 12, fontWeight: '600' },
  editorHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 10 },
  editorLabel: { marginBottom: 0 },
  toggle: { flexDirection: 'row', borderWidth: 1, borderRadius: 9, padding: 3 },
  toggleItem: { paddingHorizontal: 10, paddingVertical: 6, borderRadius: 6 },
  toggleActive: { backgroundColor: '#00E5FF1E' },
  toggleText: { fontSize: 11, fontWeight: '700' },
  helper: { fontSize: 11, lineHeight: 16, marginTop: 7, marginBottom: 9 },
  editor: { minHeight: 260, borderWidth: 1, borderRadius: 12, padding: 14, fontSize: 14, lineHeight: 22 },
  preview: { minHeight: 260, borderWidth: 1, borderRadius: 12, padding: 14 },
  placeholder: { fontSize: 13, lineHeight: 19 },
  contentCounter: { marginBottom: 16 },
  mediaLabel: { marginBottom: 0 },
  mediaHelper: { marginTop: 5 },
  mediaButton: { minHeight: 48, borderWidth: 1, borderRadius: 12, paddingHorizontal: 14, flexDirection: 'row', alignItems: 'center', gap: 10 },
  mediaButtonText: { flex: 1, fontSize: 13, fontWeight: '700' },
  attachmentCard: { borderWidth: 1, borderRadius: 14, padding: 10, marginTop: 10 },
  attachmentMeta: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 7 },
  fileName: { flex: 1, minWidth: 0, fontSize: 11 },
  removeButton: { flexDirection: 'row', alignItems: 'center', gap: 5, minHeight: 34 },
  removeText: { color: COLORS.danger, fontSize: 11, fontWeight: '600' },
  publish: { minHeight: 50, borderRadius: 12, backgroundColor: COLORS.cyan, flexDirection: 'row', gap: 9, alignItems: 'center', justifyContent: 'center', marginTop: 26 },
  disabled: { opacity: 0.5 },
  publishText: { color: COLORS.background, fontSize: 14, fontWeight: '800' },
});
