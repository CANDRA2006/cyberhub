import React, { useCallback, useContext, useEffect, useState } from 'react';
import {
  Alert,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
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
  const t = (key: string) => translate(language, key);
  const joinedYear = user?.created_at ? new Date(user.created_at).getFullYear() : null;
  const learningProgress = Math.round(
    (ALL_LEARNING_MODULES.filter(({ focusId, item }) => completedByItemId[getLearningItemId(focusId, item.id)]).length / ALL_LEARNING_MODULES.length) * 100,
  );

  const [profile, setProfile] = useState<UserProfile>(() => emptyProfile(getDisplayName(user)));
  const [refreshing, setRefreshing] = useState(false);

  const loadProfileData = useCallback(async (refresh = false) => {
    if (refresh) setRefreshing(true);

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
      const specializations = Array.isArray(profileData?.specialization) ? profileData.specialization : [];

      setProfile({
        name: username,
        username: `@${username.toLowerCase()}`,
        bio: DUMMY_PROFILE.bio,
        avatarInitials: initials,
        totalWriteups: writeupCount ?? 0,
        totalLikes: totalLikes,
        learningProgress: 0,
        specializations,
      });
    } catch (err) {
      console.warn('Error loading profile info:', err);
      setProfile(emptyProfile(getDisplayName(user)));
    } finally {
      setRefreshing(false);
    }
  }, [user]);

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
        {/* Top Header */}
        <View style={styles.top}>
          <Text style={[styles.pageTitle, { color: colors.textPrimary }]}>{t('profilePage')}</Text>
          <TouchableOpacity
            style={[styles.settings, { backgroundColor: colors.surface, borderColor: colors.cardBorder }]}
            onPress={() => router.push('/settings' as Href)}
            accessibilityLabel={t('settings')}
          >
            <Feather name="settings" size={19} color={colors.textSecondary} />
          </TouchableOpacity>
        </View>

        {/* Profile Card */}
        <View style={styles.profile}>
          <View style={styles.avatar}>
            <Text style={styles.initials}>{profile.avatarInitials}</Text>
          </View>
          <Text style={[styles.name, { color: colors.textPrimary }]}>{profile.name}</Text>
          <Text style={[styles.handle, { color: colors.textMuted }]}>
            {profile.username}{Number.isFinite(joinedYear) ? ` · ${t('joined')} ${joinedYear}` : ''}
          </Text>
          <Text style={[styles.bio, { color: colors.textSecondary }]}>{t('bio')}</Text>

          {/* Specialization Badges */}
          <View style={styles.chips}>
            {profile.specializations.map((spec, index) => (
              <View key={spec} style={[styles.chip, index === 1 && styles.chipGreen]}>
                <Text style={[styles.chipText, index === 1 && styles.chipTextGreen]}>{spec}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* Stats Grid */}
        <View style={styles.stats}>
          {stats.map((stat) => (
            <View
              key={stat.label}
              style={[styles.stat, { backgroundColor: colors.surface, borderColor: colors.cardBorder }]}
            >
              <Feather name={stat.icon} size={18} color={COLORS.cyan} />
              <Text style={[styles.statValue, { color: colors.textPrimary }]}>{stat.value}</Text>
              <Text style={[styles.statLabel, { color: colors.textMuted }]}>{stat.label}</Text>
            </View>
          ))}
        </View>

        {/* Activity & Quick Navigation */}
        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>{t('activities')}</Text>
          <Text style={[styles.sectionHint, { color: colors.textMuted }]}>CyberHub</Text>
        </View>

        {/* CTF Matchmaking Menu Item */}
        <TouchableOpacity
          style={[styles.menuItem, { backgroundColor: colors.surface, borderColor: colors.cardBorder }]}
          onPress={() => router.push('/ctf' as Href)}
          activeOpacity={0.75}
        >
          <View style={[styles.menuIcon, { backgroundColor: '#00E5FF18' }]}>
            <Ionicons name="flag-outline" size={18} color={COLORS.cyan} />
          </View>
          <View style={styles.menuCopy}>
            <Text style={[styles.menuTitle, { color: colors.textPrimary }]}>{t('ctfTitle')}</Text>
            <Text style={[styles.menuSubtitle, { color: colors.textMuted }]}>{t('ctfSubtitle')}</Text>
          </View>
          <Feather name="chevron-right" size={17} color={colors.textMuted} />
        </TouchableOpacity>

        {/* Other Menu Items */}
        {[
          { title: t('myWriteups'), subtitle: t('myWriteupsDetail'), icon: 'file-text' as const, route: '/(tabs)' },
          { title: t('settings'), subtitle: t('settingsDescription'), icon: 'sliders' as const, route: '/settings' },
        ].map((item) => (
          <TouchableOpacity
            key={item.title}
            style={[styles.menuItem, { backgroundColor: colors.surface, borderColor: colors.cardBorder }]}
            onPress={() => router.push(item.route as Href)}
            activeOpacity={0.75}
          >
            <View style={[styles.menuIcon, { backgroundColor: colors.background }]}>
              <Feather name={item.icon} size={17} color={colors.textSecondary} />
            </View>
            <View style={styles.menuCopy}>
              <Text style={[styles.menuTitle, { color: colors.textPrimary }]}>{item.title}</Text>
              <Text style={[styles.menuSubtitle, { color: colors.textMuted }]}>{item.subtitle}</Text>
            </View>
            <Feather name="chevron-right" size={17} color={colors.textMuted} />
          </TouchableOpacity>
        ))}

        {/* Logout Button */}
        <TouchableOpacity
          style={[styles.logoutBtn, { borderColor: COLORS.danger + '44' }]}
          onPress={handleLogout}
          activeOpacity={0.75}
        >
          <Feather name="log-out" size={17} color={COLORS.danger} />
          <Text style={styles.logoutText}>{t('logout')}</Text>
        </TouchableOpacity>

        {/* Ethical Footer */}
        <View style={styles.footer}>
          <Feather name="shield" size={15} color={colors.textMuted} />
          <Text style={[styles.footerText, { color: colors.textMuted }]}>{t('tip')}</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { paddingHorizontal: 18, paddingBottom: 120 },
  top: { height: 56, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  pageTitle: { fontSize: 19, fontWeight: '700' },
  settings: {
    width: 40,
    height: 40,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  profile: { alignItems: 'center', paddingTop: 18, paddingBottom: 22 },
  avatar: {
    width: 82,
    height: 82,
    borderRadius: 27,
    backgroundColor: '#00E5FF12',
    borderWidth: 1,
    borderColor: '#00E5FF66',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 13,
  },
  initials: { color: COLORS.cyan, fontSize: 23, fontWeight: '800' },
  name: { fontSize: 21, fontWeight: '800' },
  handle: { fontSize: 12, marginTop: 4 },
  bio: { fontSize: 12, marginTop: 12, textAlign: 'center', maxWidth: 290, lineHeight: 18 },
  chips: { flexDirection: 'row', gap: 8, marginTop: 13 },
  chip: {
    borderColor: '#00E5FF55',
    borderWidth: 1,
    backgroundColor: '#00E5FF10',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
  },
  chipGreen: { borderColor: '#10B98155', backgroundColor: '#10B98110' },
  chipText: { color: COLORS.cyan, fontSize: 11, fontWeight: '700' },
  chipTextGreen: { color: COLORS.emerald },
  stats: { flexDirection: 'row', gap: 9, marginBottom: 24 },
  stat: {
    flex: 1,
    minHeight: 96,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    paddingVertical: 12,
    borderRadius: 13,
    borderWidth: 1,
  },
  statValue: { fontWeight: '800', fontSize: 18 },
  statLabel: { fontSize: 11 },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionTitle: { fontSize: 16, fontWeight: '700' },
  sectionHint: { fontSize: 11 },
  menuItem: {
    minHeight: 65,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 13,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 9,
  },
  menuIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  menuCopy: { flex: 1 },
  menuTitle: { fontSize: 13, fontWeight: '600' },
  menuSubtitle: { fontSize: 11, marginTop: 3 },
  logoutBtn: {
    height: 50,
    borderWidth: 1,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginTop: 12,
    backgroundColor: COLORS.danger + '10',
  },
  logoutText: { color: COLORS.danger, fontWeight: '700', fontSize: 13 },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 7,
    marginTop: 22,
  },
  footerText: { fontSize: 11 },
});
