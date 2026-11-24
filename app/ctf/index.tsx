import React, { useCallback, useContext, useEffect, useState } from 'react';
import {
  Alert,
  FlatList,
  Linking,
  Platform,
  RefreshControl,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Feather, Ionicons } from '@expo/vector-icons';
import { router, type Href } from 'expo-router';
import { COLORS, LIGHT_COLORS } from '@/constants/Colors';
import { ThemeContext } from '../_layout';
import { translate } from '@/constants/translations';
import { supabase } from '@/lib/supabase';
import type { CtfTeam } from '@/constants/dummyData';
import EmptyState from '@/components/EmptyState';
import { SkeletonList } from '@/components/SkeletonLoader';
import BigTechErrorState from '@/components/BigTechErrorState';
import MicroPressable from '@/components/MicroPressable';
import CommunityMedia from '@/components/CommunityMedia';

const ROLE_COLORS: Record<string, string> = {
  Web: COLORS.cyan,
  Pwn: '#EF4444',
  Reverse: '#F59E0B',
  Forensics: COLORS.emerald,
  Crypto: '#A78BFA',
};

export default function CtfListScreen() {
  const { isDark, language } = useContext(ThemeContext);
  const colors = isDark ? COLORS : LIGHT_COLORS;
  const t = (key: string) => translate(language, key);

  const [teams, setTeams] = useState<CtfTeam[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [search, setSearch] = useState('');
  const [hasError, setHasError] = useState(false);

  const loadTeams = useCallback(async (refresh = false) => {
    if (refresh) setRefreshing(true);
    else setLoading(true);

    try {
      const { data, error: queryError } = await supabase
        .from('ctf_teams')
        .select('*')
        .order('created_at', { ascending: false });

      if (queryError) throw queryError;
      setTeams((data ?? []) as CtfTeam[]);
      setHasError(false);
    } catch (error) {
      console.warn('Unable to load CTF teams:', error);
      if (!refresh) setTeams([]);
      setHasError(true);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    void Promise.resolve().then(() => loadTeams());
  }, [loadTeams]);

  const openContact = async (url: string) => {
    if (!url) return;
    try {
      const candidate = /^https?:\/\//i.test(url) ? url : `https://${url}`;
      const parsedUrl = new URL(candidate);
      if (!['http:', 'https:'].includes(parsedUrl.protocol) || !parsedUrl.hostname) throw new Error('Unsupported contact URL');
      await Linking.openURL(parsedUrl.toString());
    } catch (error) {
      console.warn('Unable to open CTF contact link:', error);
      Alert.alert(t('errorTitle'), t('errorMessage'));
    }
  };

  const normalizedSearch = search.trim().toLowerCase();
  const filteredTeams = teams.filter((team) =>
    `${team.team_name} ${team.target_ctf} ${team.description} ${(team.required_roles || []).join(' ')}`
      .toLowerCase()
      .includes(normalizedSearch),
  );

  return (
    <SafeAreaView style={[styles.screen, { backgroundColor: colors.background }]} edges={['top']}>
      {/* Top Header */}
      <View style={[styles.header, { borderBottomColor: colors.cardBorder }]}>
        <TouchableOpacity style={styles.backBtn} onPress={() => router.back()} accessibilityLabel="Back">
          <Feather name="arrow-left" size={20} color={colors.textPrimary} />
        </TouchableOpacity>
        <View style={styles.headerCenter}>
          <Text style={[styles.headerTitle, { color: colors.textPrimary }]}>{t('ctfTitle')}</Text>
          <Text style={[styles.headerSubtitle, { color: colors.textMuted }]}>{t('ctfSubtitle')}</Text>
        </View>
        <View style={styles.backBtn} />
      </View>

      {/* Search Input */}
      <View style={styles.searchBar}>
        <View style={[styles.searchBox, { backgroundColor: colors.surface, borderColor: colors.cardBorder }]}>
          <Feather name="search" size={17} color={colors.textMuted} />
          <TextInput
            value={search}
            onChangeText={setSearch}
            placeholder={t('search')}
            placeholderTextColor={colors.placeholder}
            style={[styles.searchInput, { color: colors.textPrimary }]}
            returnKeyType="search"
          />
          {search ? (
            <TouchableOpacity onPress={() => setSearch('')}>
              <Feather name="x" size={16} color={colors.textMuted} />
            </TouchableOpacity>
          ) : null}
        </View>
      </View>

      {/* Team List */}
      {loading ? (
        <SkeletonList count={3} />
      ) : (
        <FlatList
          data={filteredTeams}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => void loadTeams(true)}
              tintColor={COLORS.cyan}
              colors={[COLORS.cyan]}
            />
          }
          renderItem={({ item }) => (
            <MicroPressable
              haptic
              hapticType="light"
              scaleDownTo={0.99}
              style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.cardBorder }]}
              hoverStyle={Platform.OS === 'web' ? {
                borderColor: COLORS.cyan,
                transform: [{ translateY: -2 }],
                boxShadow: isDark ? '0 8px 24px rgba(0,0,0,0.45)' : '0 4px 16px rgba(0,0,0,0.06)',
              } as any : undefined}
            >
              {/* Card Header */}
              <View style={styles.cardHeader}>
                <View style={styles.cardInfo}>
                  <Text style={[styles.teamName, { color: colors.textPrimary }]}>{item.team_name}</Text>
                  <View style={styles.targetRow}>
                    <Ionicons name="trophy-outline" size={14} color={COLORS.cyan} />
                    <Text style={[styles.targetEvent, { color: COLORS.cyan }]}>{item.target_ctf}</Text>
                  </View>
                </View>
                <TouchableOpacity
                  style={styles.contactBtn}
                  onPress={() => void openContact(item.contact_link)}
                  activeOpacity={0.75}
                >
                  <Ionicons name="chatbubble-ellipses-outline" size={14} color={COLORS.background} />
                  <Text style={styles.contactText}>{t('ctfContact')}</Text>
                </TouchableOpacity>
              </View>

              {/* Description */}
              <Text style={[styles.description, { color: colors.textSecondary }]}>{item.description}</Text>

              <CommunityMedia
                path={item.media_path}
                type={item.media_type}
                label={item.media_type === 'video' ? t('openVideo') : t('ctfMediaLabel')}
                videoHint={t('videoAttachmentHint')}
                backgroundColor={colors.background}
                borderColor={colors.cardBorder}
                textColor={colors.textPrimary}
                mutedColor={colors.textMuted}
                compact
              />

              {/* Roles Needed Chips */}
              <View style={styles.rolesSection}>
                <Text style={[styles.rolesLabel, { color: colors.textMuted }]}>{t('ctfLookingFor')}</Text>
                <View style={styles.chipsContainer}>
                  {(Array.isArray(item.required_roles) ? item.required_roles : []).map((role) => {
                    const roleColor = ROLE_COLORS[role] || COLORS.cyan;
                    return (
                      <View
                        key={role}
                        style={[
                          styles.roleChip,
                          {
                            borderColor: roleColor + '66',
                            backgroundColor: roleColor + '14',
                          },
                        ]}
                      >
                        <Text style={[styles.roleText, { color: roleColor }]}>{role}</Text>
                      </View>
                    );
                  })}
                </View>
              </View>
            </MicroPressable>
          )}
          ListEmptyComponent={hasError ? (
            <BigTechErrorState
              language={language}
              onRetry={() => void loadTeams(true)}
            />
          ) : normalizedSearch ? (
            <EmptyState icon="search" title={t('noResults')} />
          ) : (
            <EmptyState icon="users" title={t('ctfNoTeams')} />
          )}
        />
      )}

      {/* Floating Action Button (FAB) to Create Team */}
      <MicroPressable
        haptic
        hapticType="medium"
        scaleDownTo={0.99}
        style={styles.fab}
        hoverStyle={Platform.OS === 'web' ? {
          transform: [{ scale: 1.08 }],
          boxShadow: '0 8px 24px rgba(0, 229, 255, 0.55)',
        } as any : undefined}
        onPress={() => router.push('/ctf/create' as Href)}
        accessibilityLabel={t('ctfCreate')}
      >
        <Ionicons name="add" size={28} color={COLORS.background} />
      </MicroPressable>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  header: {
    height: 60,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    borderBottomWidth: 1,
  },
  backBtn: { width: 38, height: 38, alignItems: 'center', justifyContent: 'center' },
  headerCenter: { flex: 1, alignItems: 'center' },
  headerTitle: { fontSize: 16, fontWeight: '700' },
  headerSubtitle: { fontSize: 11, marginTop: 2 },
  searchBar: { paddingHorizontal: 16, paddingVertical: 12 },
  searchBox: {
    height: 44,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
    paddingHorizontal: 12,
    borderRadius: 12,
    borderWidth: 1,
  },
  searchInput: { flex: 1, fontSize: 13 },
  listContent: { paddingHorizontal: 16, paddingTop: 4, paddingBottom: 100 },
  card: {
    borderWidth: 1,
    borderRadius: 14,
    padding: 16,
    marginBottom: 12,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 10,
  },
  cardInfo: { flex: 1, marginRight: 10 },
  teamName: { fontSize: 16, fontWeight: '700' },
  targetRow: { flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: 4 },
  targetEvent: { fontSize: 12, fontWeight: '600' },
  contactBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: COLORS.cyan,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 8,
  },
  contactText: { color: COLORS.background, fontSize: 12, fontWeight: '700' },
  description: { fontSize: 13, lineHeight: 19, marginBottom: 12 },
  rolesSection: { gap: 6 },
  rolesLabel: { fontSize: 11, fontWeight: '600' },
  chipsContainer: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  roleChip: {
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 7,
  },
  roleText: { fontSize: 11, fontWeight: '700' },
  fab: {
    position: 'absolute',
    right: 20,
    bottom: 30,
    width: 52,
    height: 52,
    borderRadius: 16,
    backgroundColor: COLORS.cyan,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 8,
  },
});
