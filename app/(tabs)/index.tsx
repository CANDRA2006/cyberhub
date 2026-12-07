import React, { useCallback, useContext, useEffect, useRef, useState } from 'react';
import {
  FlatList,
  Platform,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Feather, Ionicons } from '@expo/vector-icons';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { router, useLocalSearchParams, type Href } from 'expo-router';
import { COLORS, LIGHT_COLORS } from '@/constants/Colors';
import { ThemeContext } from '../_layout';
import { translate } from '@/constants/translations';
import { supabase } from '@/lib/supabase';
import { SkeletonList } from '@/components/SkeletonLoader';
import EmptyState from '@/components/EmptyState';
import MicroPressable from '@/components/MicroPressable';
import CommunityMedia from '@/components/CommunityMedia';
import { HOME_DEMO_POSTS } from '@/constants/dummyData';
import { formatDisplayDate } from '@/lib/dateUtils';
import { getLikedPostIds, toggleLikePost } from '@/lib/likes';
import { getBookmarkedPostIds, toggleBookmarkPostId } from '@/lib/bookmarks';
import CyberHubLogo from '@/components/CyberHubLogo';

const CATEGORIES = ['All', 'Saved', 'WebSec', 'Forensics', 'Crypto', 'OSINT', 'NetworkSec'];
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
  isDemo?: boolean;
};

export default function HomeScreen() {
  const { category: categoryParam } = useLocalSearchParams<{ category?: string }>();
  const [selectedCategory, setSelectedCategory] = useState('All');
  const category = categoryParam && CATEGORIES.includes(categoryParam) ? categoryParam : selectedCategory;
  const [search, setSearch] = useState('');
  const [posts, setPosts] = useState<Post[]>([]);
  const [likedIds, setLikedIds] = useState<string[]>([]);
  const [bookmarkedIds, setBookmarkedIds] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [errorObj, setErrorObj] = useState<unknown | null>(null);
  const requestSequence = useRef(0);
  const hasLoadedOnce = useRef(false);
  const pendingInteractions = useRef(new Set<string>());
  const { isDark, language } = useContext(ThemeContext);
  const colors = isDark ? COLORS : LIGHT_COLORS;
  const insets = useSafeAreaInsets();
  const t = useCallback((key: string) => translate(language, key), [language]);

  const loadInteractions = useCallback(async () => {
    try {
      const [lIds, bIds] = await Promise.all([getLikedPostIds(), getBookmarkedPostIds()]);
      setLikedIds(lIds);
      setBookmarkedIds(bIds);
    } catch {
      /* Fallback gracefully */
    }
  }, []);

  const loadPosts = useCallback(async (refresh = false) => {
    const requestId = ++requestSequence.current;
    if (refresh) setRefreshing(true);
    else if (!hasLoadedOnce.current) setLoading(true);
    setErrorObj(null);

    let query = supabase
      .from('posts')
      .select('*, profiles(username)')
      .order('created_at', { ascending: false });

    if (category !== 'All' && category !== 'Saved') {
      query = query.eq('category', category);
    }

    try {
      const [postRes] = await Promise.all([query, loadInteractions()]);
      const { data, error: queryError } = postRes;
      if (requestId !== requestSequence.current) return;
      if (queryError) {
        console.warn('Unable to load writeups:', queryError.message);
        if (!hasLoadedOnce.current) setPosts([]);
        setErrorObj(queryError);
      } else {
        setPosts((data ?? []) as Post[]);
      }
    } catch (cause) {
      if (requestId !== requestSequence.current) return;
      console.warn('Unable to load writeups:', cause);
      if (!hasLoadedOnce.current) setPosts([]);
      setErrorObj(cause);
    } finally {
      if (requestId === requestSequence.current) {
        hasLoadedOnce.current = true;
        setLoading(false);
        setRefreshing(false);
      }
    }
  }, [category, loadInteractions]);

  useEffect(() => {
    void Promise.resolve().then(() => loadPosts());
  }, [loadPosts]);

  const handleToggleLike = async (post: Post) => {
    const interactionKey = `like:${post.id}`;
    if (pendingInteractions.current.has(interactionKey)) return;
    pendingInteractions.current.add(interactionKey);

    const wasLiked = likedIds.includes(post.id);
    const expectedLiked = !wasLiked;
    const expectedCount = Math.max(0, (post.likes_count ?? 0) + (expectedLiked ? 1 : -1));
    setLikedIds((prev) => expectedLiked
      ? [...prev.filter((id) => id !== post.id), post.id]
      : prev.filter((id) => id !== post.id));
    setPosts((prev) => prev.map((item) => (
      item.id === post.id ? { ...item, likes_count: expectedCount } : item
    )));

    try {
      const { isLiked, newCount } = await toggleLikePost(post.id, post.likes_count ?? 0);
      setLikedIds((prev) => isLiked
        ? [...prev.filter((id) => id !== post.id), post.id]
        : prev.filter((id) => id !== post.id));
      setPosts((prev) => prev.map((item) => (
        item.id === post.id ? { ...item, likes_count: newCount } : item
      )));
    } finally {
      pendingInteractions.current.delete(interactionKey);
    }
  };

  const handleToggleBookmark = async (post: Post) => {
    const interactionKey = `bookmark:${post.id}`;
    if (pendingInteractions.current.has(interactionKey)) return;
    pendingInteractions.current.add(interactionKey);
    try {
      const { allIds } = await toggleBookmarkPostId(post.id);
      setBookmarkedIds(allIds);
    } finally {
      pendingInteractions.current.delete(interactionKey);
    }
  };

  const normalizedSearch = search.trim().toLowerCase();
  const filteredPosts = posts.filter((post) => {
    const isCategoryMatch =
      category === 'All'
        ? true
        : category === 'Saved'
          ? bookmarkedIds.includes(post.id)
          : post.category === category;
    const content = post.content_markdown || '';
    const username = post.profiles?.username ?? '';
    const title = post.title || '';
    return isCategoryMatch && `${title} ${username} ${content}`.toLowerCase().includes(normalizedSearch);
  });

  const demoPosts = HOME_DEMO_POSTS.filter((post) => {
    const isCategoryMatch =
      category === 'All'
        ? true
        : category === 'Saved'
          ? bookmarkedIds.includes(post.id)
          : post.category === category;
    const content = post.content_markdown || '';
    const username = post.profiles?.username ?? '';
    const title = post.title || '';
    return isCategoryMatch && `${title} ${username} ${content}`.toLowerCase().includes(normalizedSearch);
  });

  const visiblePosts: Post[] = posts.length > 0 ? filteredPosts : demoPosts;

  return (
    <SafeAreaView style={[styles.screen, { backgroundColor: colors.background }]} edges={['top']}>
      <View style={styles.shell}>
        <View style={styles.brandHeader}>
          <CyberHubLogo iconSize={32} textSize={18} color={colors.textPrimary} accentColor={isDark ? COLORS.cyanDark : '#007D8A'} />
          <MicroPressable
            haptic
            hapticType="selection"
            style={[styles.ctfBadge, { backgroundColor: colors.surface, borderColor: colors.cardBorder }]}
            hoverStyle={Platform.OS === 'web' ? { borderColor: COLORS.cyan, backgroundColor: isDark ? '#00E5FF14' : '#00E5FF10' } : undefined}
            onPress={() => router.push('/ctf' as Href)}
            accessibilityLabel="CTF Teams"
          >
            <Ionicons name="flag-outline" size={17} color={COLORS.cyan} />
            <Text style={styles.ctfBadgeText}>CTF</Text>
          </MicroPressable>
        </View>

        {/* Search */}
        <View style={styles.topbar}>
          <View style={[styles.search, { backgroundColor: colors.surface, borderColor: colors.cardBorder }]}>
            <Ionicons name="search-outline" size={18} color={colors.textMuted} />
            <TextInput
              value={search}
              onChangeText={setSearch}
              placeholder={t('search')}
              placeholderTextColor={colors.placeholder}
              style={[styles.searchInput, { color: colors.textPrimary }]}
              returnKeyType="search"
            />
            {search.length > 0 && (
              <TouchableOpacity onPress={() => setSearch('')} hitSlop={8}>
                <Feather name="x" size={16} color={colors.textMuted} />
              </TouchableOpacity>
            )}
          </View>

        </View>

        {/* Category Filter Horizontal Pills */}
        <View style={styles.categoriesWrapper}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.categories}
          >
            {CATEGORIES.map((item) => {
              const isSelected = category === item;
              const label = item === 'All' ? t('all') : item === 'Saved' ? t('filterBookmarks') : item;
              return (
                <MicroPressable
                  key={item}
                  haptic
                  hapticType="selection"
                  onPress={() => {
                    if (categoryParam && CATEGORIES.includes(categoryParam)) {
                      router.setParams({ category: undefined });
                    }
                    setSelectedCategory(item);
                  }}
                  style={[
                    styles.pill,
                    { backgroundColor: colors.surface, borderColor: colors.cardBorder },
                    isSelected && [styles.activePill, { backgroundColor: isDark ? '#00E5FF16' : '#00E5FF1E', borderColor: COLORS.cyan }],
                  ]}
                  hoverStyle={Platform.OS === 'web' && !isSelected ? { borderColor: COLORS.cyan, backgroundColor: isDark ? '#00E5FF0D' : '#00E5FF08' } : undefined}
                >
                  <Text
                    style={[
                      styles.pillText,
                      { color: colors.textSecondary },
                      isSelected && styles.activeText,
                    ]}
                  >
                    {label}
                  </Text>
                </MicroPressable>
              );
            })}
          </ScrollView>
        </View>

        {/* Learning Banner Shortcut Card */}
        <MicroPressable
          haptic
          hapticType="light"
          scaleDownTo={0.985}
          style={[styles.learningCard, { backgroundColor: colors.surface, borderColor: colors.cardBorder }]}
          hoverStyle={Platform.OS === 'web' ? {
            borderColor: COLORS.cyan,
            transform: [{ translateY: -2 }],
            boxShadow: isDark ? '0 8px 24px rgba(0, 229, 255, 0.18)' : '0 6px 18px rgba(0, 229, 255, 0.12)',
          } as any : undefined}
          onPress={() => router.push('/roadmap' as Href)}
          accessibilityRole="button"
        >
          <View style={styles.learningIcon}>
            <Feather name="book-open" size={18} color={COLORS.cyan} />
          </View>
          <View style={styles.learningCopy}>
            <Text numberOfLines={1} style={[styles.learningTitle, { color: colors.textPrimary }]}>
              {t('homeLearningTitle')}
            </Text>
            <Text numberOfLines={1} style={[styles.learningSubtitle, { color: colors.textMuted }]}>
              {t('homeLearningSubtitle')}
            </Text>
          </View>
          <View style={styles.learningAction}>
            <Text numberOfLines={1} style={styles.learningActionText}>{t('homeLearningButton')}</Text>
            <Feather name="arrow-right" size={13} color={COLORS.background} />
          </View>
        </MicroPressable>

        {/* Demo content appears while the community feed is still empty. */}
        {posts.length === 0 && !loading && (
          <View style={[styles.serviceNotice, { backgroundColor: colors.surface, borderColor: colors.cardBorder }]}>
            <Feather name={errorObj ? 'alert-circle' : 'star'} size={14} color={errorObj ? COLORS.warning : COLORS.cyan} />
            <View style={styles.serviceNoticeCopy}>
              {!errorObj && <Text style={[styles.serviceNoticeTitle, { color: colors.textPrimary }]}>{t('homeDemoTitle')}</Text>}
              <Text style={[styles.serviceNoticeText, { color: colors.textSecondary }]} numberOfLines={3}>
                {errorObj ? t('serviceUnavailable') : t('homeDemoHint')}
              </Text>
            </View>
            <TouchableOpacity onPress={() => void loadPosts(true)} accessibilityRole="button" accessibilityLabel={t('retryText')} hitSlop={8}>
              <Feather name="refresh-cw" size={15} color={COLORS.cyan} />
            </TouchableOpacity>
          </View>
        )}

        {/* Main Feed Content Area */}
        {loading ? (
          <SkeletonList count={3} />
        ) : (
          <FlatList
            data={visiblePosts}
            keyExtractor={(item) => item.id}
            contentContainerStyle={styles.feed}
            showsVerticalScrollIndicator={false}
            refreshControl={
              <RefreshControl
                refreshing={refreshing}
                onRefresh={() => void loadPosts(true)}
                tintColor={COLORS.cyan}
                colors={[COLORS.cyan]}
              />
            }
            renderItem={({ item, index }) => {
              const isPostLiked = likedIds.includes(item.id);
              const isPostBookmarked = bookmarkedIds.includes(item.id);

              return (
                <Animated.View entering={FadeInDown.delay(Math.min(index, 6) * 40).duration(260)}>
                  <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.cardBorder }]}>
                    <MicroPressable
                      haptic
                      hapticType="light"
                      scaleDownTo={0.995}
                      onPress={() => { if (!item.isDemo) router.push(`/writeup/${item.id}` as Href); }}
                      style={styles.cardBody}
                      accessibilityRole={item.isDemo ? undefined : 'button'}
                    >
                      <View style={styles.cardHeader}>
                        <View style={styles.avatar}>
                          <Text style={styles.avatarText}>
                            {(item.profiles?.username ?? 'C').slice(0, 1).toUpperCase()}
                          </Text>
                        </View>
                        <View style={styles.author}>
                          <Text style={[styles.username, { color: colors.textPrimary }]}>
                            {item.profiles?.username ?? t('authorDefault')}
                          </Text>
                          <Text style={[styles.date, { color: colors.textMuted }]}>
                            {formatDisplayDate(item.created_at, language)}
                          </Text>
                        </View>
                        <View style={styles.badge}>
                          <Text style={styles.badgeText}>{item.category}</Text>
                        </View>
                      </View>

                      {item.isDemo && (
                        <View style={styles.demoLabel}>
                          <Feather name="star" size={11} color={COLORS.cyan} />
                          <Text style={styles.demoLabelText}>{t('homeDemoLabel')}</Text>
                        </View>
                      )}

                      <Text style={[styles.title, { color: colors.textPrimary }]} numberOfLines={2}>
                        {item.title}
                      </Text>
                      <Text style={[styles.excerpt, { color: colors.textSecondary }]} numberOfLines={3}>
                        {item.content_markdown || ''}
                      </Text>

                      <CommunityMedia
                        path={item.media_path}
                        type={item.media_type}
                        label={item.media_type === 'video' ? t('openVideo') : t('addPhotoVideo')}
                        videoHint={t('videoAttachmentHint')}
                        backgroundColor={colors.background}
                        borderColor={colors.cardBorder}
                        textColor={colors.textPrimary}
                        mutedColor={colors.textMuted}
                      />
                    </MicroPressable>

                    <View style={styles.cardFooter}>
                      <MicroPressable
                        haptic
                        hapticType="light"
                        disabled={item.isDemo}
                        onPress={() => router.push(`/writeup/${item.id}` as Href)}
                        style={styles.readMoreButton}
                        accessibilityRole={item.isDemo ? undefined : 'button'}
                      >
                        <Text style={styles.readMore}>
                          {item.isDemo ? t('homeDemoSample') : t('readWriteup')}
                        </Text>
                        {!item.isDemo && <Feather name="arrow-right" size={13} color="#58A6FF" />}
                      </MicroPressable>

                      <View style={styles.cardActions}>
                        <MicroPressable
                          haptic
                          hapticType="selection"
                          onPress={() => void handleToggleLike(item)}
                          style={styles.cardActionBtn}
                          accessibilityLabel={isPostLiked ? t('unlikePost') : t('likePost')}
                        >
                          <Ionicons
                            name={isPostLiked ? 'heart' : 'heart-outline'}
                            size={16}
                            color={isPostLiked ? COLORS.danger : colors.textMuted}
                          />
                          <Text style={[styles.cardActionText, { color: isPostLiked ? COLORS.danger : colors.textMuted }]}>
                            {item.likes_count ?? 0}
                          </Text>
                        </MicroPressable>

                        <MicroPressable
                          haptic
                          hapticType="selection"
                          onPress={() => void handleToggleBookmark(item)}
                          style={styles.cardActionBtn}
                          accessibilityLabel={isPostBookmarked ? t('bookmarkRemoved') : t('bookmark')}
                        >
                          <Ionicons
                            name={isPostBookmarked ? 'bookmark' : 'bookmark-outline'}
                            size={16}
                            color={isPostBookmarked ? COLORS.cyan : colors.textMuted}
                          />
                        </MicroPressable>
                      </View>
                    </View>
                  </View>
                </Animated.View>
              );
            }}
            ListEmptyComponent={
              normalizedSearch || category !== 'All' ? (
                <EmptyState icon="search" title={category === 'Saved' ? t('noBookmarks') : t('noResults')} />
              ) : (
                <EmptyState
                  icon="file-text"
                  title={t('emptyState')}
                  actionLabel={t('retryText')}
                  onAction={() => void loadPosts()}
                />
              )
            }
          />
        )}

        {/* Floating Action Button (FAB) for Creating Writeup */}
        <MicroPressable
          haptic
          hapticType="medium"
          scaleDownTo={0.99}
          style={[styles.fab, { bottom: Platform.OS === 'web' ? 84 : 74 + insets.bottom }]}
          hoverStyle={Platform.OS === 'web' ? {
            transform: [{ scale: 1.08 }],
            boxShadow: '0 8px 24px rgba(0, 229, 255, 0.6)',
          } as any : undefined}
          accessibilityLabel={t('createWriteup')}
          onPress={() => router.push('/writeup/create' as Href)}
        >
          <Ionicons name="add" size={26} color={COLORS.background} />
        </MicroPressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  shell: {
    flex: 1,
    width: '100%',
    maxWidth: 1120,
    alignSelf: 'center',
    position: 'relative',
  },
  brandHeader: {
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 2,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  topbar: {
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 8,
  },
  search: {
    width: '100%',
    height: 44,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 14,
    borderRadius: 12,
    borderWidth: 1,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    fontWeight: '500',
  },
  ctfBadge: {
    height: 44,
    paddingHorizontal: 14,
    borderRadius: 12,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  ctfBadgeText: {
    color: COLORS.cyan,
    fontSize: 13,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  categoriesWrapper: {
    paddingBottom: 8,
  },
  categories: {
    gap: 8,
    paddingHorizontal: 16,
    alignItems: 'center',
  },
  pill: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 10,
    borderWidth: 1,
  },
  activePill: {
    borderColor: COLORS.cyan,
  },
  pillText: {
    fontWeight: '600',
    fontSize: 13,
  },
  activeText: {
    color: COLORS.cyan,
    fontWeight: '700',
  },
  learningCard: {
    minHeight: 78,
    marginHorizontal: 16,
    marginBottom: 10,
    padding: 12,
    borderRadius: 18,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  learningIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: '#00E5FF14',
    alignItems: 'center',
    justifyContent: 'center',
  },
  learningCopy: {
    flex: 1,
    minWidth: 0,
  },
  learningTitle: {
    fontSize: 13,
    fontWeight: '700',
    letterSpacing: -0.2,
  },
  learningSubtitle: {
    fontSize: 11,
    marginTop: 3,
  },
  learningAction: {
    minHeight: 32,
    paddingHorizontal: 10,
    borderRadius: 8,
    backgroundColor: COLORS.cyan,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
  },
  learningActionText: {
    color: COLORS.background,
    fontSize: 11,
    fontWeight: '800',
  },
  serviceNotice: {
    marginHorizontal: 16,
    marginBottom: 8,
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: 10,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
  },
  serviceNoticeText: {
    flex: 1,
    fontSize: 11,
    lineHeight: 16,
  },
  serviceNoticeCopy: { flex: 1, gap: 3 },
  serviceNoticeTitle: { fontSize: 12, fontWeight: '700' },
  feed: {
    paddingHorizontal: 16,
    paddingTop: 4,
    paddingBottom: 110,
    flexGrow: 1,
  },
  card: {
    borderWidth: 1,
    borderRadius: 20,
    padding: 18,
    marginBottom: 16,
  },
  cardBody: {
    width: '100%',
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 12,
  },
  demoLabel: { flexDirection: 'row', alignItems: 'center', gap: 5, alignSelf: 'flex-start', backgroundColor: '#00E5FF14', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 7, marginTop: -4, marginBottom: 8 },
  demoLabelText: { color: COLORS.cyan, fontSize: 9, fontWeight: '800', letterSpacing: 0.6 },
  avatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#202A35',
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    color: COLORS.cyan,
    fontWeight: '800',
    fontSize: 14,
  },
  author: {
    flex: 1,
  },
  username: {
    fontWeight: '700',
    fontSize: 13,
  },
  date: {
    fontSize: 11,
    marginTop: 2,
    fontFamily: 'SpaceMono',
  },
  badge: {
    borderWidth: 1,
    borderColor: '#00E5FF55',
    backgroundColor: '#00E5FF0D',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  badgeText: {
    color: COLORS.cyan,
    fontSize: 10,
    fontWeight: '700',
    fontFamily: 'SpaceMono',
  },
  title: {
    fontSize: 15,
    fontWeight: '700',
    lineHeight: 22,
    marginBottom: 6,
    letterSpacing: -0.2,
  },
  excerpt: {
    fontSize: 13,
    lineHeight: 19,
  },
  cardFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 16,
  },
  readMore: {
    color: '#58A6FF',
    fontSize: 12,
    fontWeight: '600',
  },
  readMoreButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  cardActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  cardActionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingVertical: 4,
    paddingHorizontal: 6,
  },
  cardActionText: {
    fontSize: 12,
    fontWeight: '700',
    fontFamily: 'SpaceMono',
  },
  centerContainer: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 40,
  },
  fab: {
    position: 'absolute',
    right: 20,
    width: 52,
    height: 52,
    borderRadius: 16,
    backgroundColor: COLORS.cyan,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 8,
    shadowColor: COLORS.cyan,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 10,
  },
});
