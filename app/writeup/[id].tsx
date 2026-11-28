import React, { useCallback, useContext, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Platform,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useLocalSearchParams } from 'expo-router';
import { Feather, Ionicons } from '@expo/vector-icons';
import * as Clipboard from 'expo-clipboard';
import CommunityMedia from '@/components/CommunityMedia';
import MarkdownRenderer from '@/components/MarkdownRenderer';
import MicroPressable from '@/components/MicroPressable';
import { COLORS, LIGHT_COLORS } from '@/constants/Colors';
import { ThemeContext } from '@/app/_layout';
import { translate } from '@/constants/translations';
import { useAuth } from '@/context/AuthContext';
import { supabase } from '@/lib/supabase';
import { formatDisplayDateTime } from '@/lib/dateUtils';
import { getLikedPostIds, toggleLikePost } from '@/lib/likes';
import { getBookmarkedPostIds, toggleBookmarkPostId } from '@/lib/bookmarks';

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
  likes_count?: number;
};

export default function WriteupDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { isDark, language } = useContext(ThemeContext);
  const colors = isDark ? COLORS : LIGHT_COLORS;
  const t = (key: string) => translate(language, key);
  const { user } = useAuth();

  const [post, setPost] = useState<Post | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [isLiked, setIsLiked] = useState(false);
  const [likesCount, setLikesCount] = useState(0);
  const likeRequestPending = useRef(false);
  const [isBookmarked, setIsBookmarked] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const loadPost = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      if (!id) throw new Error('Invalid writeup id');
      const [postRes, likedIds, bookmarkedIds] = await Promise.all([
        supabase
          .from('posts')
          .select('*, profiles(username)')
          .eq('id', id)
          .single(),
        getLikedPostIds(),
        getBookmarkedPostIds(),
      ]);

      if (postRes.error) throw postRes.error;
      const data = postRes.data as Post;
      setPost(data);
      setLikesCount(data.likes_count || 0);
      setIsLiked(likedIds.includes(data.id));
      setIsBookmarked(bookmarkedIds.includes(data.id));
    } catch (cause) {
      console.warn('Unable to load writeup:', cause);
      setPost(null);
      setError(translate(language, 'errorMessage'));
    } finally {
      setLoading(false);
    }
  }, [id, language]);

  useEffect(() => {
    void Promise.resolve().then(() => loadPost());
  }, [loadPost]);

  const handleToggleLike = async () => {
    if (!post || likeRequestPending.current) return;
    likeRequestPending.current = true;

    const expectedLiked = !isLiked;
    const expectedCount = Math.max(0, likesCount + (expectedLiked ? 1 : -1));
    setIsLiked(expectedLiked);
    setLikesCount(expectedCount);

    try {
      const { isLiked: nextLiked, newCount } = await toggleLikePost(post.id, likesCount);
      setIsLiked(nextLiked);
      setLikesCount(newCount);
    } finally {
      likeRequestPending.current = false;
    }
  };

  const handleToggleBookmark = async () => {
    if (!post) return;
    const { isBookmarked: nextBookmarked } = await toggleBookmarkPostId(post.id);
    setIsBookmarked(nextBookmarked);
    Alert.alert(
      t('bookmark'),
      nextBookmarked ? t('bookmarkSaved') : t('bookmarkRemoved')
    );
  };

  const handleShare = async () => {
    if (!post) return;
    const shareUrl = `https://cyberhub.expo.app/writeup/${post.id}`;
    const shareMessage = `${post.title}\n${shareUrl}`;

    try {
      if (Platform.OS !== 'web') {
        const result = await Share.share({
          title: post.title,
          message: shareMessage,
          url: shareUrl,
        });
        if (result.action === Share.dismissedAction) return;
      } else {
        await Clipboard.setStringAsync(shareUrl);
        Alert.alert(t('shareWriteup'), t('shareCopied'));
      }
    } catch {
      await Clipboard.setStringAsync(shareUrl);
      Alert.alert(t('shareWriteup'), t('shareCopied'));
    }
  };

  const handleDelete = () => {
    if (!post || !user || user.id !== post.user_id) return;

    Alert.alert(
      t('deleteWriteupConfirm'),
      t('deleteWriteupMsg'),
      [
        { text: t('cancelText'), style: 'cancel' },
        {
          text: t('deleteWriteup'),
          style: 'destructive',
          onPress: async () => {
            setIsDeleting(true);
            try {
              const { error: deleteError } = await supabase
                .from('posts')
                .delete()
                .eq('id', post.id)
                .eq('user_id', user.id);
              if (deleteError) throw deleteError;

              Alert.alert(t('ctfSuccessTitle'), t('writeupDeleted'), [
                { text: 'OK', onPress: () => router.replace('/(tabs)') },
              ]);
            } catch (err) {
              console.warn('Failed to delete writeup:', err);
              Alert.alert(t('errorTitle'), t('errorMessage'));
            } finally {
              setIsDeleting(false);
            }
          },
        },
      ]
    );
  };

  const isAuthor = user && post && user.id === post.user_id;

  return (
    <SafeAreaView style={[styles.screen, { backgroundColor: colors.background }]} edges={['top']}>
      {/* Top Header */}
      <View style={[styles.header, { borderBottomColor: colors.cardBorder }]}>
        <MicroPressable
          haptic
          hapticType="selection"
          onPress={() => router.back()}
          style={styles.back}
          hoverStyle={Platform.OS === 'web' ? { backgroundColor: colors.surface, borderRadius: 10 } : undefined}
          accessibilityLabel={t('askBack')}
        >
          <Ionicons name="arrow-back" size={22} color={colors.textPrimary} />
        </MicroPressable>
        <Text style={[styles.headerTitle, { color: colors.textPrimary }]}>{t('writeup')}</Text>
        <View style={styles.headerActions}>
          <MicroPressable
            haptic
            hapticType="light"
            onPress={handleShare}
            style={styles.headerBtn}
            accessibilityLabel={t('shareWriteup')}
          >
            <Feather name="share-2" size={18} color={colors.textPrimary} />
          </MicroPressable>
          {isAuthor && (
            <MicroPressable
              haptic
              hapticType="medium"
              onPress={handleDelete}
              disabled={isDeleting}
              style={styles.headerBtn}
              accessibilityLabel={t('deleteWriteup')}
            >
              {isDeleting ? (
                <ActivityIndicator size="small" color={COLORS.danger} />
              ) : (
                <Feather name="trash-2" size={18} color={COLORS.danger} />
              )}
            </MicroPressable>
          )}
        </View>
      </View>

      {loading ? (
        <View style={styles.center}><ActivityIndicator size="large" color={COLORS.cyan} /></View>
      ) : error || !post ? (
        <View style={styles.center}>
          <Ionicons name="alert-circle-outline" size={36} color={colors.textMuted} />
          <Text style={[styles.error, { color: colors.textSecondary }]}>{error || t('emptyState')}</Text>
          <MicroPressable
            haptic
            style={styles.retry}
            onPress={() => void loadPost()}
          >
            <Text style={styles.retryText}>{t('retryText')}</Text>
          </MicroPressable>
        </View>
      ) : (
        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          <View style={styles.shell}>
            {/* Author Profile Card */}
            <View style={styles.authorRow}>
              <View style={[styles.avatar, { borderColor: colors.cardBorder }]}>
                <Text style={styles.avatarText}>{(post.profiles?.username ?? 'C').slice(0, 1).toUpperCase()}</Text>
              </View>
              <View style={styles.author}>
                <Text style={[styles.username, { color: colors.textPrimary }]}>{post.profiles?.username ?? t('authorDefault')}</Text>
                <Text style={[styles.date, { color: colors.textMuted }]}>
                  {formatDisplayDateTime(post.created_at, language)}
                </Text>
              </View>
              <View style={[styles.badge, { backgroundColor: isDark ? '#00E5FF14' : '#00E5FF20', borderColor: '#00E5FF55' }]}>
                <Text style={styles.badgeText}>{post.category}</Text>
              </View>
            </View>

            {/* Post Title */}
            <Text style={[styles.title, { color: colors.textPrimary }]}>{post.title}</Text>
            <View style={[styles.divider, { backgroundColor: colors.cardBorder }]} />

            {/* Media Attachment */}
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

            {/* Markdown Body Content */}
            <View style={styles.markdown}>
              <MarkdownRenderer content={post.content_markdown} />
            </View>

            {/* Social Interaction Bar */}
            <View style={[styles.actionBar, { borderColor: colors.cardBorder, backgroundColor: colors.surface }]}>
              <MicroPressable
                haptic
                hapticType="selection"
                onPress={handleToggleLike}
                style={[styles.actionBtn, isLiked && styles.actionBtnActive]}
                accessibilityRole="button"
                accessibilityLabel={isLiked ? t('unlikePost') : t('likePost')}
              >
                <Ionicons
                  name={isLiked ? 'heart' : 'heart-outline'}
                  size={20}
                  color={isLiked ? COLORS.danger : colors.textSecondary}
                />
                <Text style={[styles.actionBtnText, { color: isLiked ? COLORS.danger : colors.textSecondary }]}>
                  {likesCount} {t('likesCount')}
                </Text>
              </MicroPressable>

              <MicroPressable
                haptic
                hapticType="selection"
                onPress={handleToggleBookmark}
                style={[styles.actionBtn, isBookmarked && styles.actionBtnActive]}
                accessibilityRole="button"
                accessibilityLabel={isBookmarked ? t('bookmarkRemoved') : t('bookmark')}
              >
                <Ionicons
                  name={isBookmarked ? 'bookmark' : 'bookmark-outline'}
                  size={19}
                  color={isBookmarked ? COLORS.cyan : colors.textSecondary}
                />
                <Text style={[styles.actionBtnText, { color: isBookmarked ? COLORS.cyan : colors.textSecondary }]}>
                  {isBookmarked ? t('bookmarked') : t('bookmark')}
                </Text>
              </MicroPressable>

              <MicroPressable
                haptic
                hapticType="light"
                onPress={handleShare}
                style={styles.actionBtn}
                accessibilityRole="button"
                accessibilityLabel={t('shareWriteup')}
              >
                <Feather name="share-2" size={18} color={colors.textSecondary} />
                <Text style={[styles.actionBtnText, { color: colors.textSecondary }]}>{t('share')}</Text>
              </MicroPressable>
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
  headerActions: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  headerBtn: { width: 36, height: 36, alignItems: 'center', justifyContent: 'center' },
  content: { padding: 20, paddingBottom: 64 },
  shell: { width: '100%', maxWidth: 820, alignSelf: 'center' },
  authorRow: { flexDirection: 'row', alignItems: 'center', gap: 11, marginBottom: 16 },
  avatar: { width: 44, height: 44, borderRadius: 22, backgroundColor: '#202A35', borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  avatarText: { color: COLORS.cyan, fontSize: 17, fontWeight: '800' },
  author: { flex: 1 },
  username: { fontSize: 15, fontWeight: '700' },
  date: { fontSize: 11, marginTop: 3 },
  badge: { borderWidth: 1, borderRadius: 8, paddingHorizontal: 10, paddingVertical: 5 },
  badgeText: { color: COLORS.cyan, fontSize: 11, fontWeight: '700' },
  title: { fontSize: 24, lineHeight: 32, fontWeight: '800', marginBottom: 16 },
  divider: { height: 1, marginBottom: 12 },
  markdown: { marginTop: 16, marginBottom: 28 },
  actionBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 14,
    borderWidth: 1,
    marginTop: 8,
  },
  actionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 8,
  },
  actionBtnActive: {
    backgroundColor: '#00E5FF12',
  },
  actionBtnText: {
    fontSize: 13,
    fontWeight: '700',
  },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 14, padding: 24 },
  error: { fontSize: 14, textAlign: 'center' },
  retry: { paddingHorizontal: 20, paddingVertical: 10, borderRadius: 10, backgroundColor: COLORS.cyan },
  retryText: { color: COLORS.background, fontWeight: '700' },
});
