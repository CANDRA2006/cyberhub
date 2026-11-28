import React, { useCallback, useContext, useEffect, useState } from 'react';
import {
  Alert,
  Platform,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Feather, Ionicons } from '@expo/vector-icons';
import { router, type Href } from 'expo-router';
import { COLORS, LIGHT_COLORS } from '@/constants/Colors';
import { DUMMY_PROFILE, UserProfile } from '@/constants/dummyData';
import { ALL_LEARNING_MODULES, getLearningItemId } from '@/constants/learningModules';
import { useTheme } from '@/context/ThemeContext';
import { useAuth } from '@/context/AuthContext';
import { ThemeContext } from '../_layout';
import { translate } from '@/constants/translations';
import { supabase } from '@/lib/supabase';
import type { User } from '@supabase/supabase-js';
import { useLearningProgress } from '@/context/LearningProgressContext';
import MicroPressable from '@/components/MicroPressable';
import BigTechErrorState from '@/components/BigTechErrorState';

function getDisplayName(user: User | null) {
  const metadataName = user?.user_metadata?.username;
  return typeof metadataName === 'string' && metadataName.trim()
    ? metadataName.trim()
    : user?.email?.split('@')[0] || 'Guest';
}

function emptyProfile(name: string): UserProfile {
  return {
    ...DUMMY_PROFILE,
    name,
    username: `@${name.toLowerCase()}`,
    avatarInitials: name.slice(0, 2).toUpperCase(),
    totalWriteups: 0,
    totalLikes: 0,
    learningProgress: 0,
    specializations: [],
  };
}

export default function ProfileScreen() {
  const { theme } = useTheme();
  const { user, signOut } = useAuth();
  const { completedByItemId } = useLearningProgress();
  const { language } = useContext(ThemeContext);
  const isDark = theme === 'dark';
  const colors = isDark ? COLORS : LIGHT_COLORS;
  const t = useCallback((key: string) => translate(language, key), [language]);
  const joinedYear = user?.created_at ? new Date(user.created_at).getFullYear() : null;
  const learningProgress = Math.round(
    (ALL_LEARNING_MODULES.filter(({ focusId, item }) => completedByItemId[getLearningItemId(focusId, item.id)]).length /
      ALL_LEARNING_MODULES.length) *
      100,
  );

  const [profile, setProfile] = useState<UserProfile>(() => emptyProfile(getDisplayName(user)));
  const [refreshing, setRefreshing] = useState(false);
  const [errorObj, setErrorObj] = useState<unknown | null>(null);

  const loadProfileData = useCallback(async (refresh = false) => {
    if (refresh) setRefreshing(true);
    setErrorObj(null);

    if (!user) {
      setProfile(emptyProfile('Guest'));
      setRefreshing(false);
      return;
    }

    try {
      const [profileResult, postsResult] = await Promise.all([
        supabase.from('profiles').select('username, specialization').eq('id', user.id).maybeSingle(),
        supabase.from('posts').select('likes_count', { count: 'exact' }).eq('user_id', user.id),
      ]);
      if (profileResult.error) throw profileResult.error;
      if (postsResult.error) throw postsResult.error;

      const { data: profileData } = profileResult;
      const { data: postsData, count: writeupCount } = postsResult;
      const totalLikes = postsData?.reduce((sum: number, post: { likes_count?: number }) => sum + (post.likes_count || 0), 0) ?? 0;
      const username = profileData?.username || getDisplayName(user);
      const initials = username.slice(0, 2).toUpperCase();
      const rawSpec = profileData?.specialization ?? user?.user_metadata?.specialization ?? ['WebSec'];
      const specializations: string[] = Array.isArray(rawSpec)
        ? (rawSpec as string[]).map(String)
        : [String(rawSpec)];

      setProfile({
        name: username,
        username: `@${username.toLowerCase()}`,
        bio: t('bio'),
        avatarInitials: initials,
        totalWriteups: writeupCount ?? 0,
        totalLikes: totalLikes,
        learningProgress: 0,
        specializations: specializations.length > 0 ? specializations : ['WebSec'],
      });
    } catch (err) {
      console.warn('Error loading profile info:', err);
      setErrorObj(err);
      setProfile(emptyProfile(getDisplayName(user)));
    } finally {
      setRefreshing(false);
    }
  }, [user, t]);

  useEffect(() => {
    void Promise.resolve().then(() => loadProfileData());
  }, [loadProfileData]);

  const handleLogout = () => {
    Alert.alert(
      t('confirmLogout'),
      t('confirmLogoutMsg'),
      [
        { text: t('cancelText'), style: 'cancel' },
        {
          text: t('logout'),
          style: 'destructive',
          onPress: async () => {
            try {
              const { error } = await signOut();
              if (error) throw error;
              router.replace('/(auth)/login');
            } catch (error) {
              console.warn('Unable to sign out:', error);
              Alert.alert(t('errorTitle'), t('errorMessage'));
            }
          },
        },
      ],
    );
  };

  const stats = [
    { label: t('writeup'), value: profile.totalWriteups, icon: 'file-text' as const },
    { label: t('likes'), value: profile.totalLikes, icon: 'heart' as const },
    { label: t('progress'), value: `${learningProgress}%`, icon: 'trending-up' as const },
  ];

  return (
    <SafeAreaView style={[styles.screen, { backgroundColor: colors.background }]} edges={['top']}>
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => void loadProfileData(true)}
            tintColor={COLORS.cyan}
            colors={[COLORS.cyan]}
          />
        }
      >
        <View style={styles.shell}>
          {/* Top Bar Navigation */}
          <View style={styles.top}>
            <Text style={[styles.pageTitle, { color: colors.textPrimary }]}>{t('profilePage')}</Text>
            <MicroPressable
              haptic
              hapticType="selection"
              style={[styles.settings, { backgroundColor: colors.surface, borderColor: colors.cardBorder }]}
              hoverStyle={Platform.OS === 'web' ? { borderColor: COLORS.cyan, backgroundColor: COLORS.cyan + '14' } : undefined}
              onPress={() => router.push('/settings' as Href)}
              accessibilityLabel={t('settings')}
            >
              <Feather name="settings" size={19} color={colors.textSecondary} />
            </MicroPressable>
          </View>

          {/* Profile Details Hero */}
          <View style={styles.profile}>
            <View style={[styles.avatar, { borderColor: isDark ? '#00E5FF55' : '#00B8CC66' }]}>
              <Text style={styles.initials}>{profile.avatarInitials}</Text>
            </View>
            <Text style={[styles.name, { color: colors.textPrimary }]}>{profile.name}</Text>
            <Text style={[styles.handle, { color: colors.textMuted }]}>
              {profile.username}
              {Number.isFinite(joinedYear) ? ` · ${t('joined')} ${joinedYear}` : ''}
            </Text>
            <Text style={[styles.bio, { color: colors.textSecondary }]}>{t('bio')}</Text>

            {/* Specialization Badges */}
            <View style={styles.chips}>
              {profile.specializations.map((spec: string, index: number) => (
                <View key={String(spec)} style={[styles.chip, index === 1 && styles.chipGreen]}>
                  <Text style={[styles.chipText, index === 1 && styles.chipTextGreen]}>{String(spec)}</Text>
                </View>
              ))}
            </View>
          </View>

          {/* Stats 3-Column Card */}
          <View style={styles.stats}>
            {stats.map((stat) => (
              <MicroPressable
                key={stat.label}
                haptic
                hapticType="light"
                scaleDownTo={0.98}
                style={[styles.stat, { backgroundColor: colors.surface, borderColor: colors.cardBorder }]}
                hoverStyle={Platform.OS === 'web' ? {
                  borderColor: COLORS.cyan,
                  transform: [{ translateY: -2 }],
                  boxShadow: isDark ? '0 8px 24px rgba(0,0,0,0.45)' : '0 4px 16px rgba(0,0,0,0.06)',
                } as any : undefined}
              >
                <Feather name={stat.icon} size={18} color={COLORS.cyan} />
                <Text style={[styles.statValue, { color: colors.textPrimary }]}>{stat.value}</Text>
                <Text style={[styles.statLabel, { color: colors.textMuted }]}>{stat.label}</Text>
              </MicroPressable>
            ))}
          </View>

          {/* Error Notice with Sleeping Mascot if data failed to sync */}
          {Boolean(errorObj) ? (
            <BigTechErrorState
              compact
              error={errorObj}
              language={language}
              onRetry={() => void loadProfileData(true)}
            />
          ) : null}

          {/* Activity Section Header */}
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>{t('activities')}</Text>
            <Text style={[styles.sectionHint, { color: colors.textMuted }]}>CyberHub</Text>
          </View>

          {/* CTF Matchmaking Menu Item */}
          <MicroPressable
            haptic
            hapticType="selection"
            scaleDownTo={0.985}
            style={[styles.menuItem, { backgroundColor: colors.surface, borderColor: colors.cardBorder }]}
            hoverStyle={Platform.OS === 'web' ? {
              borderColor: COLORS.cyan,
              transform: [{ translateX: 4 }],
              backgroundColor: isDark ? '#00E5FF0C' : '#00E5FF08',
            } as any : undefined}
            onPress={() => router.push('/ctf' as Href)}
          >
            <View style={[styles.menuIcon, { backgroundColor: '#00E5FF18' }]}>
              <Ionicons name="flag-outline" size={18} color={COLORS.cyan} />
            </View>
            <View style={styles.menuCopy}>
              <Text style={[styles.menuTitle, { color: colors.textPrimary }]}>{t('ctfTitle')}</Text>
              <Text style={[styles.menuSubtitle, { color: colors.textMuted }]}>{t('ctfSubtitle')}</Text>
            </View>
            <Feather name="chevron-right" size={17} color={colors.textMuted} />
          </MicroPressable>

          {/* Other Navigation Items */}
          {[
            { title: t('savedItems'), subtitle: t('savedDetail'), icon: 'bookmark' as const, route: { pathname: '/(tabs)', params: { category: 'Saved' } } },
            { title: t('myWriteups'), subtitle: t('myWriteupsDetail'), icon: 'file-text' as const, route: '/(tabs)' },
            { title: t('settings'), subtitle: t('settingsDescription'), icon: 'sliders' as const, route: '/settings' },
          ].map((item) => (
            <MicroPressable
              key={item.title}
              haptic
              hapticType="selection"
              scaleDownTo={0.985}
              style={[styles.menuItem, { backgroundColor: colors.surface, borderColor: colors.cardBorder }]}
              hoverStyle={Platform.OS === 'web' ? {
                borderColor: COLORS.cyan,
                transform: [{ translateX: 4 }],
              } as any : undefined}
              onPress={() => router.push(item.route as Href)}
            >
              <View style={[styles.menuIcon, { backgroundColor: colors.background }]}>
                <Feather name={item.icon} size={17} color={colors.textSecondary} />
              </View>
              <View style={styles.menuCopy}>
                <Text style={[styles.menuTitle, { color: colors.textPrimary }]}>{item.title}</Text>
                <Text style={[styles.menuSubtitle, { color: colors.textMuted }]}>{item.subtitle}</Text>
              </View>
              <Feather name="chevron-right" size={17} color={colors.textMuted} />
            </MicroPressable>
          ))}

          {/* Logout Button */}
          <MicroPressable
            haptic
            hapticType="medium"
            scaleDownTo={0.98}
            style={[styles.logoutBtn, { borderColor: COLORS.danger + '44' }]}
            hoverStyle={Platform.OS === 'web' ? {
              borderColor: COLORS.danger,
              backgroundColor: COLORS.danger + '22',
            } : undefined}
            onPress={handleLogout}
          >
            <Feather name="log-out" size={17} color={COLORS.danger} />
            <Text style={styles.logoutText}>{t('logout')}</Text>
          </MicroPressable>

          {/* Ethical Cybersecurity Tagline */}
          <View style={styles.footer}>
            <Feather name="shield" size={15} color={colors.textMuted} />
            <Text style={[styles.footerText, { color: colors.textMuted }]}>{t('tip')}</Text>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { paddingHorizontal: 16, paddingBottom: 120 },
  shell: { width: '100%', maxWidth: 720, alignSelf: 'center' },
  top: { height: 56, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  pageTitle: { fontSize: 20, fontWeight: '800', letterSpacing: -0.3 },
  settings: {
    width: 40,
    height: 40,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  profile: { alignItems: 'center', paddingTop: 14, paddingBottom: 22 },
  avatar: {
    width: 84,
    height: 84,
    borderRadius: 28,
    backgroundColor: '#00E5FF12',
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  initials: { color: COLORS.cyan, fontSize: 24, fontWeight: '800', fontFamily: 'SpaceMono' },
  name: { fontSize: 22, fontWeight: '800', letterSpacing: -0.4 },
  handle: { fontSize: 12, marginTop: 4, fontFamily: 'SpaceMono' },
  bio: { fontSize: 13, marginTop: 10, textAlign: 'center', maxWidth: 320, lineHeight: 19 },
  chips: { flexDirection: 'row', gap: 8, marginTop: 14 },
  chip: {
    borderColor: '#00E5FF55',
    borderWidth: 1,
    backgroundColor: '#00E5FF10',
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 8,
  },
  chipGreen: { borderColor: '#10B98155', backgroundColor: '#10B98110' },
  chipText: { color: COLORS.cyan, fontSize: 11, fontWeight: '700', fontFamily: 'SpaceMono' },
  chipTextGreen: { color: COLORS.emerald },
  stats: { width: '100%', alignSelf: 'stretch', flexDirection: 'row', gap: 8, marginBottom: 22 },
  stat: {
    flex: 1,
    flexBasis: 0,
    minWidth: 0,
    minHeight: 92,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 12,
    borderRadius: 14,
    borderWidth: 1,
  },
  statValue: { fontWeight: '800', fontSize: 18, fontFamily: 'SpaceMono' },
  statLabel: { fontSize: 11, fontWeight: '500' },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionTitle: { fontSize: 16, fontWeight: '700', letterSpacing: -0.2 },
  sectionHint: { fontSize: 11, fontFamily: 'SpaceMono' },
  menuItem: {
    minHeight: 64,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 14,
    borderRadius: 14,
    borderWidth: 1,
    marginBottom: 10,
  },
  menuIcon: {
    width: 38,
    height: 38,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  menuCopy: { flex: 1 },
  menuTitle: { fontSize: 14, fontWeight: '600' },
  menuSubtitle: { fontSize: 11, marginTop: 3 },
  logoutBtn: {
    height: 50,
    borderWidth: 1,
    borderRadius: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginTop: 10,
    backgroundColor: COLORS.danger + '10',
  },
  logoutText: { color: COLORS.danger, fontWeight: '700', fontSize: 14 },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 7,
    marginTop: 24,
  },
  footerText: { fontSize: 11 },
});
