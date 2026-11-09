import React, { useCallback, useContext, useEffect, useRef, useState } from 'react';
import {
  FlatList,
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
import { router, type Href } from 'expo-router';
import { COLORS, LIGHT_COLORS } from '@/constants/Colors';
import { ThemeContext } from '../_layout';
import { translate } from '@/constants/translations';
import { supabase } from '@/lib/supabase';
import { SkeletonList } from '@/components/SkeletonLoader';
import EmptyState from '@/components/EmptyState';

const CATEGORIES = ['All', 'WebSec', 'Forensics', 'Crypto', 'OSINT', 'NetworkSec'];
type Profile = { username: string | null } | null;
type Post = {
  id: string;
  title: string;
  category: string;
  content_markdown: string;
  created_at: string;
  user_id: string;
  profiles: Profile;
};

export default function HomeScreen() {
  const [category, setCategory] = useState('All');
  const [search, setSearch] = useState('');
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const requestSequence = useRef(0);
  const hasLoadedOnce = useRef(false);
  const { isDark, language } = useContext(ThemeContext);
  const colors = isDark ? COLORS : LIGHT_COLORS;
  const insets = useSafeAreaInsets();
  const t = useCallback((key: string) => translate(language, key), [language]);

  const loadPosts = useCallback(async (refresh = false) => {
    const requestId = ++requestSequence.current;
    if (refresh) setRefreshing(true);
    else if (!hasLoadedOnce.current) setLoading(true);
    setError('');

    let query = supabase
      .from('posts')
      .select('*, profiles(username)')
      .order('created_at', { ascending: false });

    if (category !== 'All') query = query.eq('category', category);
    try {
      const { data, error: queryError } = await query;
      if (requestId !== requestSequence.current) return;
      if (queryError) {
        console.warn('Unable to load writeups:', queryError.message);
        if (!hasLoadedOnce.current) setPosts([]);
        setError(t('serviceUnavailable'));
      } else {
        setPosts((data ?? []) as Post[]);
      }
    } catch (cause) {
      if (requestId !== requestSequence.current) return;
      console.warn('Unable to load writeups:', cause);
      if (!hasLoadedOnce.current) setPosts([]);
      setError(t('serviceUnavailable'));
    } finally {
      if (requestId === requestSequence.current) {
        hasLoadedOnce.current = true;
        setLoading(false);
        setRefreshing(false);
      }
    }
  }, [category, t]);

  useEffect(() => {
    void Promise.resolve().then(() => loadPosts());
  }, [loadPosts]);

  const normalizedSearch = search.trim().toLowerCase();
  const filteredPosts = posts.filter((post) =>
    (category === 'All' || post.category === category)
    && `${post.title} ${post.profiles?.username ?? ''} ${post.content_markdown}`
      .toLowerCase()
      .includes(normalizedSearch),
  );

  return (
    <SafeAreaView style={[styles.screen, { backgroundColor: colors.background }]} edges={['top']}>
      {/* Search & CTF Quick Link */}
      <View style={styles.topbar}>
        <View style={[styles.search, { backgroundColor: colors.surface, borderColor: colors.cardBorder }]}>
          <Ionicons name="search-outline" size={19} color={colors.textMuted} />
          <TextInput
            value={search}
            onChangeText={setSearch}
            placeholder={t('search')}
            placeholderTextColor={colors.placeholder}
            style={[styles.searchInput, { color: colors.textPrimary }]}
            returnKeyType="search"
          />
        </View>
        <TouchableOpacity
          style={[styles.ctfBadge, { backgroundColor: colors.surface, borderColor: colors.cardBorder }]}
          onPress={() => router.push('/ctf' as Href)}
          activeOpacity={0.75}
          accessibilityLabel="CTF Teams"
        >
          <Ionicons name="flag-outline" size={18} color={COLORS.cyan} />
          <Text style={styles.ctfBadgeText}>CTF</Text>
        </TouchableOpacity>
      </View>

      {/* Category Pills */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.categories}
      >
        {CATEGORIES.map((item) => (
          <TouchableOpacity
            key={item}
            onPress={() => setCategory(item)}
            style={[
              styles.pill,
              { backgroundColor: colors.surface, borderColor: colors.cardBorder },
              category === item && styles.activePill,
            ]}
          >
            <Text
              style={[
                styles.pillText,
                { color: colors.textSecondary },
                category === item && styles.activeText,
              ]}
            >
              {item === 'All' ? t('all') : item}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <TouchableOpacity
        style={[styles.learningCard, { backgroundColor: colors.surface, borderColor: colors.cardBorder }]}
        onPress={() => router.push('/roadmap' as Href)}
        activeOpacity={0.78}
        accessibilityRole="button"
      >
        <View style={styles.learningIcon}><Feather name="book-open" size={19} color={COLORS.cyan} /></View>
        <View style={styles.learningCopy}>
          <Text numberOfLines={2} style={[styles.learningTitle, { color: colors.textPrimary }]}>{t('homeLearningTitle')}</Text>
          <Text numberOfLines={1} style={[styles.learningSubtitle, { color: colors.textMuted }]}>{t('homeLearningSubtitle')}</Text>
        </View>
        <View style={styles.learningAction}>
          <Text numberOfLines={1} style={styles.learningActionText}>{t('homeLearningButton')}</Text>
          <Feather name="arrow-right" size={14} color={COLORS.background} />
        </View>
      </TouchableOpacity>

      {!!error && posts.length > 0 && (
        <View style={[styles.serviceNotice, { backgroundColor: colors.surface, borderColor: colors.cardBorder }]}>
          <Feather name="alert-circle" size={14} color={COLORS.warning} />
          <Text style={[styles.serviceNoticeText, { color: colors.textSecondary }]}>{error}</Text>
          <TouchableOpacity onPress={() => void loadPosts(true)} accessibilityRole="button" accessibilityLabel={t('retryText')} hitSlop={8}>
            <Feather name="refresh-cw" size={15} color={COLORS.cyan} />
          </TouchableOpacity>
        </View>
      )}

      {/* Main Content Feed */}
      {loading ? (
        <SkeletonList count={3} />
      ) : error && posts.length === 0 ? (
        <View style={styles.center}>
          <Text style={[styles.message, { color: colors.textSecondary }]}>{error}</Text>
          <TouchableOpacity onPress={() => { setLoading(true); void loadPosts(); }} accessibilityRole="button">
            <Text style={styles.retry}>{t('retryText')}</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={filteredPosts}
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
          renderItem={({ item, index }) => (
            <Animated.View entering={FadeInDown.delay(Math.min(index, 5) * 45).duration(260)}>
              <TouchableOpacity
                activeOpacity={0.78}
                onPress={() => router.push(`/writeup/${item.id}` as Href)}
                style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.cardBorder }]}
              >
              <View style={styles.cardHeader}>
                <View style={styles.avatar}>
                  <Text style={styles.avatarText}>
                    {(item.profiles?.username ?? 'C').slice(0, 1).toUpperCase()}
                  </Text>
                </View>
                <View style={styles.author}>
                  <Text style={[styles.username, { color: colors.textPrimary }]}>
                    {item.profiles?.username ?? 'CyberHub member'}
                  </Text>
                  <Text style={[styles.date, { color: colors.textMuted }]}>
                    {new Date(item.created_at).toLocaleDateString()}
                  </Text>
                </View>
                <View style={styles.badge}>
                  <Text style={styles.badgeText}>{item.category}</Text>
                </View>
              </View>
              <Text style={[styles.title, { color: colors.textPrimary }]} numberOfLines={2}>
                {item.title}
              </Text>
              <Text style={[styles.excerpt, { color: colors.textSecondary }]} numberOfLines={3}>
                {item.content_markdown}
              </Text>
              <View style={styles.cardFooter}>
                <Text style={styles.readMore}>
                  Baca writeup <Feather name="arrow-right" size={13} color="#58A6FF" />
                </Text>
              </View>
              </TouchableOpacity>
            </Animated.View>
          )}
          ListEmptyComponent={
            normalizedSearch || category !== 'All' ? (
              <EmptyState icon="search" title={t('noResults')} />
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

      {/* Floating Action Button (FAB) */}
      <TouchableOpacity
        style={[styles.fab, { bottom: 74 + insets.bottom }]}
        activeOpacity={0.8}
        accessibilityLabel={t('createWriteup')}
        onPress={() => router.push('/writeup/create' as Href)}
      >
        <Ionicons name="add" size={27} color={COLORS.background} />
      </TouchableOpacity>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  topbar: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  search: {
    flex: 1,
    height: 46,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
    paddingHorizontal: 12,
    borderRadius: 12,
    borderWidth: 1,
  },
  searchInput: { flex: 1, fontSize: 14 },
  ctfBadge: {
    height: 46,
    paddingHorizontal: 12,
    borderRadius: 12,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  ctfBadgeText: { color: COLORS.cyan, fontSize: 13, fontWeight: '700' },
  categories: { gap: 8, paddingHorizontal: 16, paddingBottom: 10 },
  pill: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 9, borderWidth: 1 },
  activePill: { borderColor: COLORS.cyan, backgroundColor: '#00E5FF18' },
  pillText: { fontWeight: '600', fontSize: 13 },
  activeText: { color: COLORS.cyan },
  learningCard: { minHeight: 80, marginHorizontal: 16, marginTop: 2, marginBottom: 6, padding: 11, borderRadius: 14, borderWidth: 1, flexDirection: 'row', alignItems: 'center', gap: 10 },
  learningIcon: { width: 38, height: 38, borderRadius: 12, backgroundColor: '#00E5FF12', alignItems: 'center', justifyContent: 'center' },
  learningCopy: { flex: 1, minWidth: 0 },
  learningTitle: { fontSize: 12, fontWeight: '700' },
  learningSubtitle: { fontSize: 10, marginTop: 4 },
  learningAction: { minHeight: 34, paddingHorizontal: 9, borderRadius: 9, backgroundColor: COLORS.cyan, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 5 },
  learningActionText: { color: COLORS.background, fontSize: 10, fontWeight: '800' },
  serviceNotice: { marginHorizontal: 16, marginBottom: 5, paddingHorizontal: 10, paddingVertical: 8, borderRadius: 10, borderWidth: 1, flexDirection: 'row', alignItems: 'center', gap: 7 },
  serviceNoticeText: { flex: 1, fontSize: 10, lineHeight: 14 },
  feed: { paddingHorizontal: 16, paddingTop: 6, paddingBottom: 120, flexGrow: 1 },
  card: { borderWidth: 1, borderRadius: 14, padding: 16, marginBottom: 12 },
  cardHeader: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 13 },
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
  avatarText: { color: COLORS.cyan, fontWeight: '700' },
  author: { flex: 1 },
  username: { fontWeight: '700', fontSize: 13 },
  date: { fontSize: 11, marginTop: 3 },
  badge: {
    borderWidth: 1,
    borderColor: '#00E5FF66',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 7,
  },
  badgeText: { color: COLORS.cyan, fontSize: 10, fontWeight: '700' },
  title: { fontSize: 16, fontWeight: '700', marginBottom: 6 },
  excerpt: { fontSize: 13, lineHeight: 19 },
  cardFooter: { flexDirection: 'row', alignItems: 'center', marginTop: 12 },
  readMore: { color: '#58A6FF', fontSize: 12, fontWeight: '600' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12, padding: 24 },
  message: { fontSize: 14, textAlign: 'center' },
  retry: { color: COLORS.cyan, fontWeight: '700' },
  fab: {
    position: 'absolute',
    right: 20,
    width: 52,
    height: 52,
    borderRadius: 16,
    backgroundColor: COLORS.cyan,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 7,
  },
});
