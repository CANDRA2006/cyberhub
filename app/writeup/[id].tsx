import React, { useCallback, useContext, useEffect, useState } from 'react';
import { ActivityIndicator, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import CommunityMedia from '@/components/CommunityMedia';
import MarkdownRenderer from '@/components/MarkdownRenderer';
import MicroPressable from '@/components/MicroPressable';
import { COLORS, LIGHT_COLORS } from '@/constants/Colors';
import { ThemeContext } from '@/app/_layout';
import { translate } from '@/constants/translations';
import { supabase } from '@/lib/supabase';

type Profile = { username: string | null } | null;
type Post = {
  id: string;
  title: string;
  category: string;
  content_markdown: string;
  created_at: string;
  user_id: string;
  profiles: Profile;
  media_path?: string | null;
  media_type?: 'image' | 'video' | null;
};

export default function WriteupDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { isDark, language } = useContext(ThemeContext);
  const colors = isDark ? COLORS : LIGHT_COLORS;
  const t = (key: string) => translate(language, key);
  const [post, setPost] = useState<Post | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadPost = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      if (!id) throw new Error('Invalid writeup id');
      const { data, error: queryError } = await supabase
        .from('posts')
        .select('*, profiles(username)')
        .eq('id', id)
        .single();
      if (queryError) throw queryError;
      setPost(data as Post);
    } catch (cause) {
      console.warn('Unable to load writeup:', cause);
      setPost(null);
      setError(translate(language, 'errorMessage'));
    } finally {
      setLoading(false);
    }
  }, [id, language]);

  useEffect(() => { void Promise.resolve().then(() => loadPost()); }, [loadPost]);

  return (
    <SafeAreaView style={[styles.screen, { backgroundColor: colors.background }]} edges={['top']}>
      <View style={[styles.header, { borderBottomColor: colors.cardBorder }]}>
        <MicroPressable
          onPress={() => router.back()}
          style={styles.back}
          hoverStyle={Platform.OS === 'web' ? { backgroundColor: colors.surface, borderRadius: 10 } : undefined}
          accessibilityLabel={t('askBack')}
        >
          <Ionicons name="arrow-back" size={22} color={colors.textPrimary} />
        </MicroPressable>
        <Text style={[styles.headerTitle, { color: colors.textPrimary }]}>{t('writeup')}</Text>
        <View style={styles.back} />
      </View>

      {loading ? (
        <View style={styles.center}><ActivityIndicator color={COLORS.cyan} /></View>
      ) : error || !post ? (
        <View style={styles.center}>
          <Ionicons name="alert-circle-outline" size={32} color={colors.textMuted} />
          <Text style={[styles.error, { color: colors.textSecondary }]}>{error || t('emptyState')}</Text>
          <MicroPressable style={styles.retry} onPress={() => void loadPost()}>
            <Text style={styles.retryText}>{t('retryText')}</Text>
          </MicroPressable>
        </View>
      ) : (
        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          <View style={styles.shell}>
            <View style={styles.authorRow}>
              <View style={styles.avatar}>
                <Text style={styles.avatarText}>{(post.profiles?.username ?? 'C').slice(0, 1).toUpperCase()}</Text>
              </View>
              <View style={styles.author}>
                <Text style={[styles.username, { color: colors.textPrimary }]}>{post.profiles?.username ?? t('authorDefault')}</Text>
                <Text style={[styles.date, { color: colors.textMuted }]}>
                  {new Date(post.created_at).toLocaleString(language === 'EN' ? 'en-US' : language === 'ZH' ? 'zh-CN' : 'id-ID')}
                </Text>
              </View>
            </View>
            <View style={styles.badge}><Text style={styles.badgeText}>{post.category}</Text></View>
            <Text style={[styles.title, { color: colors.textPrimary }]}>{post.title}</Text>
            <View style={[styles.divider, { backgroundColor: colors.cardBorder }]} />
            <CommunityMedia
              path={post.media_path}
              type={post.media_type}
              label={post.media_type === 'video' ? t('openVideo') : t('addPhotoVideo')}
              videoHint={t('videoAttachmentHint')}
              backgroundColor={colors.surface}
              borderColor={colors.cardBorder}
              textColor={colors.textPrimary}
              mutedColor={colors.textMuted}
            />
            <View style={styles.markdown}>
              <MarkdownRenderer content={post.content_markdown} />
            </View>
          </View>
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  header: { height: 56, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, borderBottomWidth: 1 },
  back: { width: 38, height: 38, justifyContent: 'center' },
  headerTitle: { fontSize: 17, fontWeight: '700' },
  content: { padding: 20, paddingBottom: 56 },
  shell: { width: '100%', maxWidth: 820, alignSelf: 'center' },
  authorRow: { flexDirection: 'row', alignItems: 'center', gap: 11, marginBottom: 16 },
  avatar: { width: 42, height: 42, borderRadius: 21, backgroundColor: '#202A35', borderWidth: 1, borderColor: COLORS.cardBorder, alignItems: 'center', justifyContent: 'center' },
  avatarText: { color: COLORS.cyan, fontSize: 16, fontWeight: '700' },
  author: { flex: 1 },
  username: { fontSize: 14, fontWeight: '700' },
  date: { fontSize: 11, marginTop: 4 },
  badge: { alignSelf: 'flex-start', borderWidth: 1, borderColor: '#00E5FF66', backgroundColor: '#00E5FF12', borderRadius: 7, paddingHorizontal: 9, paddingVertical: 5, marginBottom: 12 },
  badgeText: { color: COLORS.cyan, fontSize: 11, fontWeight: '700' },
  title: { fontSize: 24, lineHeight: 31, fontWeight: '800', marginBottom: 16 },
  divider: { height: 1, marginBottom: 6 },
  markdown: { marginTop: 18 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12, padding: 24 },
  error: { fontSize: 14, textAlign: 'center' },
  retry: { paddingHorizontal: 18, paddingVertical: 10, borderRadius: 10, backgroundColor: COLORS.cyan },
  retryText: { color: COLORS.background, fontWeight: '700' },
});
