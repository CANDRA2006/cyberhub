import React, { useContext, useMemo, useState } from 'react';
import { ActivityIndicator, Platform, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';
import { router, type Href } from 'expo-router';
import { COLORS, LIGHT_COLORS } from '@/constants/Colors';
import { FOCUS_AREAS, getLearningItemId, type FocusId } from '@/constants/learningModules';
import { getLocalizedLearningModules } from '@/constants/localizedModules';
import { ThemeContext } from '../_layout';
import { translate } from '@/constants/translations';
import { useAuth } from '@/context/AuthContext';
import { useLearningProgress } from '@/context/LearningProgressContext';
import MicroPressable from '@/components/MicroPressable';

const FOCUS_KEYS: Record<FocusId, { titleKey: string; descKey: string }> = {
  WebSec: { titleKey: 'focusWebSec', descKey: 'focusWebSecDesc' },
  Forensics: { titleKey: 'focusForensics', descKey: 'focusForensicsDesc' },
  Crypto: { titleKey: 'focusCrypto', descKey: 'focusCryptoDesc' },
  NetworkSec: { titleKey: 'focusNetworkSec', descKey: 'focusNetworkSecDesc' },
};

function getInitialFocus(specialization: unknown): FocusId {
  const value = Array.isArray(specialization) ? specialization[0] : specialization;
  return FOCUS_AREAS.some((focus) => focus.id === value) ? (value as FocusId) : 'WebSec';
}

export default function RoadmapScreen() {
  const { isDark, language } = useContext(ThemeContext);
  const colors = isDark ? COLORS : LIGHT_COLORS;
  const t = (key: string) => translate(language, key);
  const { user } = useAuth();
  const { completedByItemId, hasPendingSync, isLoading, refresh } = useLearningProgress();

  const profileFocus = getInitialFocus(user?.user_metadata?.specialization);
  const [moduleSearch, setModuleSearch] = useState('');
  const [focusSelection, setFocusSelection] = useState<{
    userId: string | undefined;
    profileFocus: FocusId;
    selectedFocus: FocusId;
  }>({ userId: user?.id, profileFocus, selectedFocus: profileFocus });

  const selectedFocus =
    focusSelection.userId === user?.id && focusSelection.profileFocus === profileFocus
      ? focusSelection.selectedFocus
      : profileFocus;

  const focusMeta = FOCUS_AREAS.find((item) => item.id === selectedFocus) ?? FOCUS_AREAS[0];
  const modules = useMemo(
    () => getLocalizedLearningModules(selectedFocus, language),
    [selectedFocus, language],
  );

  const completedCount = useMemo(
    () => modules.filter((item) => completedByItemId[getLearningItemId(selectedFocus, item.id)]).length,
    [modules, completedByItemId, selectedFocus],
  );

  const progress = modules.length > 0 ? Math.round((completedCount / modules.length) * 100) : 0;
  const normalizedModuleSearch = moduleSearch.trim().toLowerCase();
  const visibleModules = useMemo(
    () => modules.filter((item) => `${item.title} ${item.summary}`.toLowerCase().includes(normalizedModuleSearch)),
    [modules, normalizedModuleSearch],
  );
  const nextModule = modules.find((item) => !completedByItemId[getLearningItemId(selectedFocus, item.id)]) ?? modules[0];

  const perFocusProgress = (focusId: FocusId) => {
    const items = getLocalizedLearningModules(focusId, language);
    const done = items.filter((item) => completedByItemId[getLearningItemId(focusId, item.id)]).length;
    return `${done}/${items.length}`;
  };

  return (
    <SafeAreaView style={[styles.screen, { backgroundColor: colors.background }]} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.shell}>
          {/* Header Title Section */}
          <View style={styles.heading}>
            <View style={styles.eyebrowContainer}>
              <Feather name="compass" size={13} color={COLORS.cyan} />
              <Text style={styles.eyebrow}>{t('roadmapEyebrow')}</Text>
            </View>
            <Text style={[styles.title, { color: colors.textPrimary }]}>{t('roadmapTitle')}</Text>
            <Text style={[styles.subtitle, { color: colors.textSecondary }]}>{t('roadmapSubtitle')}</Text>
          </View>

          {/* Focus Area Selectors */}
          <View style={styles.focusHeader}>
            <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>{t('chooseFocus')}</Text>
            {isLoading && <ActivityIndicator size="small" color={COLORS.cyan} accessibilityLabel={t('syncingProgress')} />}
          </View>

          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.focusList}>
            {FOCUS_AREAS.map((item) => {
              const selected = item.id === selectedFocus;
              return (
                <MicroPressable
                  key={item.id}
                  haptic
                  hapticType="selection"
                  style={[
                    styles.focusChip,
                    { backgroundColor: colors.surface, borderColor: selected ? COLORS.cyan : colors.cardBorder },
                    selected && [styles.focusChipSelected, { backgroundColor: isDark ? '#00E5FF12' : '#00E5FF1C' }],
                  ]}
                  hoverStyle={Platform.OS === 'web' && !selected ? { borderColor: COLORS.cyan, backgroundColor: isDark ? '#00E5FF0C' : '#00E5FF08' } : undefined}
                  onPress={() => setFocusSelection({ userId: user?.id, profileFocus, selectedFocus: item.id })}
                  accessibilityRole="button"
                  accessibilityState={{ selected }}
                >
                  <Feather name={item.icon as 'globe'} size={15} color={selected ? COLORS.cyan : colors.textMuted} />
                  <Text
                    style={[styles.focusChipTitle, { color: selected ? COLORS.cyan : colors.textSecondary }]}
                    numberOfLines={1}
                  >
                    {t(FOCUS_KEYS[item.id].titleKey)}
                  </Text>
                  <View style={[styles.progressPill, { backgroundColor: selected ? '#00E5FF20' : colors.cardBorder }]}>
                    <Text style={[styles.focusChipProgress, { color: selected ? COLORS.cyan : colors.textMuted }]}>
                      {perFocusProgress(item.id)}
                    </Text>
                  </View>
                </MicroPressable>
              );
            })}
          </ScrollView>

          {/* Progress Summary Card */}
          <View style={[styles.summary, { backgroundColor: colors.surface, borderColor: colors.cardBorder }]}>
            <View style={styles.summaryTop}>
              <View style={styles.summaryCopy}>
                <Text style={[styles.summaryLabel, { color: colors.textMuted }]}>
                  {t(FOCUS_KEYS[selectedFocus].titleKey).toUpperCase()}
                </Text>
                <Text style={[styles.percent, { color: colors.textPrimary }]}>
                  {progress}
                  <Text style={styles.percentMark}>%</Text>
                </Text>
              </View>
              <View style={styles.progressIcon}>
                <Feather name="award" size={22} color={COLORS.emerald} />
              </View>
            </View>

            <View style={[styles.track, { backgroundColor: colors.background }]}>
              <View style={[styles.fill, { width: `${progress}%` }]} />
            </View>

            <View style={styles.summaryBottom}>
              <Text style={[styles.summaryNote, { color: colors.textSecondary }]}>
                {completedCount} / {modules.length} {t('modulesCompleted')}
              </Text>
              <Text style={[styles.summaryNote, { color: colors.textMuted }]}>{t('moduleReading')}</Text>
            </View>
          </View>

          {nextModule && (
            <MicroPressable
              haptic
              hapticType="light"
              scaleDownTo={0.985}
              style={[styles.continueCard, { backgroundColor: isDark ? '#00E5FF12' : '#00E5FF1C', borderColor: '#00E5FF55' }]}
              hoverStyle={Platform.OS === 'web' ? {
                borderColor: COLORS.cyan,
                transform: [{ translateY: -2 }],
                boxShadow: isDark ? '0 8px 24px rgba(0, 229, 255, 0.2)' : '0 6px 18px rgba(0, 229, 255, 0.12)',
              } as any : undefined}
              onPress={() => router.push(`/learning/${selectedFocus}/${nextModule.id}` as Href)}
              accessibilityRole="button"
            >
              <View style={styles.continueIcon}>
                <Feather name={completedCount === modules.length ? 'rotate-ccw' : 'play'} size={16} color={COLORS.background} />
              </View>
              <View style={styles.continueCopy}>
                <Text style={styles.continueLabel}>
                  {completedCount === modules.length ? t('repeatLearning') : completedCount > 0 ? t('continueLearning') : t('startLearning')}
                </Text>
                <Text style={[styles.continueTitle, { color: colors.textPrimary }]} numberOfLines={1}>{nextModule.title}</Text>
              </View>
              <Feather name="arrow-right" size={18} color={COLORS.cyan} />
            </MicroPressable>
          )}

          {/* Pending Sync / Offline Notice */}
          {hasPendingSync && (
            <View style={[styles.syncNotice, { backgroundColor: colors.surface, borderColor: colors.cardBorder }]}>
              <Feather name="cloud-off" size={16} color={COLORS.warning} />
              <Text style={[styles.syncText, { color: colors.textSecondary }]}>{t('progressPendingSync')}</Text>
              <MicroPressable
                haptic
                hapticType="light"
                onPress={() => void refresh()}
                accessibilityRole="button"
                accessibilityLabel={t('retrySync')}
              >
                <Feather name="refresh-cw" size={17} color={COLORS.cyan} />
              </MicroPressable>
            </View>
          )}

          {/* Current Focus Description */}
          <View style={styles.focusDescription}>
            <View style={styles.sectionHeader}>
              <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>
                {t(FOCUS_KEYS[focusMeta.id].titleKey)}
              </Text>
              <Text style={[styles.moduleCount, { color: colors.textMuted }]}>
                {modules.length} {t('moduleCount')}
              </Text>
            </View>
            <Text style={[styles.focusDescriptionText, { color: colors.textSecondary }]}>
              {t(FOCUS_KEYS[focusMeta.id].descKey)}
            </Text>
          </View>

          <View style={[styles.moduleSearch, { backgroundColor: colors.surface, borderColor: colors.cardBorder }]}>
            <Feather name="search" size={16} color={colors.textMuted} />
            <TextInput
              value={moduleSearch}
              onChangeText={setModuleSearch}
              placeholder={t('searchModules')}
              placeholderTextColor={colors.placeholder}
              style={[styles.moduleSearchInput, { color: colors.textPrimary }]}
              returnKeyType="search"
            />
            {moduleSearch.length > 0 && (
              <MicroPressable onPress={() => setModuleSearch('')} accessibilityLabel={t('cancelText')}>
                <Feather name="x" size={15} color={colors.textMuted} />
              </MicroPressable>
            )}
          </View>

          {/* Learning Modules List */}
          <View style={styles.moduleList}>
            {visibleModules.map((item) => {
              const index = modules.findIndex((moduleItem) => moduleItem.id === item.id);
              const itemId = getLearningItemId(selectedFocus, item.id);
              const isCompleted = Boolean(completedByItemId[itemId]);
              return (
                <MicroPressable
                  key={item.id}
                  haptic
                  hapticType="light"
                  scaleDownTo={0.985}
                  style={[styles.moduleCard, { backgroundColor: colors.surface, borderColor: colors.cardBorder }]}
                  hoverStyle={Platform.OS === 'web' ? {
                    borderColor: COLORS.cyan,
                    transform: [{ translateY: -2 }],
                    boxShadow: isDark ? '0 8px 24px rgba(0,0,0,0.4)' : '0 4px 16px rgba(0,0,0,0.06)',
                  } as any : undefined}
                  onPress={() => router.push(`/learning/${selectedFocus}/${item.id}` as Href)}
                  accessibilityRole="button"
                  accessibilityLabel={`${item.title}, ${isCompleted ? t('moduleRead') : t('readModule')}`}
                >
                  <View style={[styles.moduleNumber, isCompleted && styles.moduleNumberDone]}>
                    {isCompleted ? (
                      <Feather name="check" size={15} color={COLORS.background} />
                    ) : (
                      <Text style={styles.moduleNumberText}>{String(index + 1).padStart(2, '0')}</Text>
                    )}
                  </View>
                  <View style={styles.moduleCopy}>
                    <Text style={[styles.moduleTitle, { color: colors.textPrimary }]}>{item.title}</Text>
                    <Text style={[styles.moduleDescription, { color: colors.textMuted }]} numberOfLines={2}>
                      {item.summary}
                    </Text>
                    <View style={styles.moduleMeta}>
                      <Feather name="clock" size={12} color={colors.textMuted} />
                      <Text style={[styles.moduleDuration, { color: colors.textMuted }]}>
                        {item.minutes} {t('minutes')}
                      </Text>
                      {item.difficulty && (
                        <>
                          <View style={styles.metaDot} />
                          <View style={[styles.miniDiffBadge, {
                            backgroundColor: item.difficulty === 'beginner' ? '#10B98118' : item.difficulty === 'advanced' ? '#EF444418' : '#F59E0B18',
                            borderColor: item.difficulty === 'beginner' ? COLORS.emerald : item.difficulty === 'advanced' ? COLORS.danger : COLORS.warning,
                          }]}>
                            <Text style={[styles.miniDiffText, {
                              color: item.difficulty === 'beginner' ? COLORS.emerald : item.difficulty === 'advanced' ? COLORS.danger : COLORS.warning,
                            }]}>
                              {item.difficulty.toUpperCase()}
                            </Text>
                          </View>
                        </>
                      )}
                      <View style={styles.metaDot} />
                      <Text
                        style={[
                          styles.moduleStatus,
                          { color: isCompleted ? COLORS.emerald : COLORS.cyan },
                        ]}
                      >
                        {isCompleted ? t('moduleRead') : t('readModule')}
                      </Text>
                    </View>
                  </View>
                  <Feather name="chevron-right" size={18} color={colors.textMuted} />
                </MicroPressable>
              );
            })}
          </View>
          {visibleModules.length === 0 && (
            <Text style={[styles.noModules, { color: colors.textMuted }]}>{t('noModulesFound')}</Text>
          )}

          {/* Ethical Cybersecurity Practice Note */}
          <View style={[styles.tip, { backgroundColor: colors.surface, borderColor: colors.cardBorder }]}>
            <Feather name="shield" size={18} color={COLORS.cyan} />
            <Text style={[styles.tipText, { color: colors.textSecondary }]}>{t('ethicalNote')}</Text>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { paddingHorizontal: 16, paddingBottom: 110 },
  shell: {
    width: '100%',
    maxWidth: 860,
    alignSelf: 'center',
  },
  heading: { paddingTop: 12, paddingBottom: 16 },
  eyebrowContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 4,
  },
  eyebrow: { color: COLORS.cyan, fontSize: 11, fontWeight: '800', letterSpacing: 1.2 },
  title: { fontSize: 24, fontWeight: '800', letterSpacing: -0.4, marginTop: 4 },
  subtitle: { fontSize: 13, marginTop: 4, lineHeight: 19 },
  focusHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  sectionTitle: { fontSize: 16, fontWeight: '700', letterSpacing: -0.2 },
  focusList: { gap: 8, paddingBottom: 16 },
  focusChip: {
    minWidth: 146,
    minHeight: 48,
    paddingHorizontal: 12,
    borderRadius: 12,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  focusChipSelected: {},
  focusChipTitle: { flex: 1, fontSize: 12, fontWeight: '700' },
  progressPill: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  focusChipProgress: { fontSize: 10, fontWeight: '700', fontFamily: 'SpaceMono' },
  summary: { borderWidth: 1, borderRadius: 16, padding: 16, marginBottom: 16 },
  continueCard: { minHeight: 68, borderWidth: 1, borderRadius: 14, marginBottom: 18, paddingHorizontal: 12, flexDirection: 'row', alignItems: 'center', gap: 11 },
  continueIcon: { width: 36, height: 36, borderRadius: 11, backgroundColor: COLORS.cyan, alignItems: 'center', justifyContent: 'center' },
  continueCopy: { flex: 1, minWidth: 0 },
  continueLabel: { color: COLORS.cyan, fontSize: 10, fontWeight: '800', textTransform: 'uppercase', letterSpacing: 0.4 },
  continueTitle: { fontSize: 13, fontWeight: '700', marginTop: 3 },
  summaryTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  summaryCopy: { flex: 1 },
  summaryLabel: { fontSize: 10, fontWeight: '800', letterSpacing: 1 },
  percent: { fontSize: 32, fontWeight: '900', marginTop: 4, letterSpacing: -0.5 },
  percentMark: { color: COLORS.cyan, fontSize: 19 },
  progressIcon: { width: 44, height: 44, borderRadius: 14, backgroundColor: '#10B98118', alignItems: 'center', justifyContent: 'center' },
  track: { height: 7, borderRadius: 5, marginTop: 12, overflow: 'hidden' },
  fill: { height: '100%', backgroundColor: COLORS.emerald, borderRadius: 5 },
  summaryBottom: { flexDirection: 'row', justifyContent: 'space-between', gap: 10, marginTop: 10 },
  summaryNote: { fontSize: 11, fontWeight: '500' },
  syncNotice: { borderWidth: 1, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 10, flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 16 },
  syncText: { flex: 1, fontSize: 11, lineHeight: 16 },
  focusDescription: { marginBottom: 12 },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  moduleCount: { fontSize: 12, fontFamily: 'SpaceMono' },
  focusDescriptionText: { fontSize: 13, lineHeight: 19, marginTop: 5 },
  moduleSearch: { minHeight: 42, borderWidth: 1, borderRadius: 11, paddingHorizontal: 12, flexDirection: 'row', alignItems: 'center', gap: 9, marginBottom: 10 },
  moduleSearchInput: { flex: 1, minWidth: 0, fontSize: 12, paddingVertical: 8 },
  noModules: { paddingVertical: 24, textAlign: 'center', fontSize: 13 },
  moduleList: { gap: 10 },
  moduleCard: {
    minHeight: 90,
    borderWidth: 1,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  moduleNumber: { width: 38, height: 38, borderRadius: 12, backgroundColor: '#00E5FF12', alignItems: 'center', justifyContent: 'center' },
  moduleNumberDone: { backgroundColor: COLORS.emerald },
  moduleNumberText: { color: COLORS.cyan, fontSize: 12, fontWeight: '800', fontFamily: 'SpaceMono' },
  moduleCopy: { flex: 1 },
  moduleTitle: { fontSize: 14, fontWeight: '700', marginBottom: 3 },
  moduleDescription: { fontSize: 12, lineHeight: 17 },
  moduleMeta: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 6 },
  moduleDuration: { fontSize: 11, fontFamily: 'SpaceMono' },
  miniDiffBadge: { paddingHorizontal: 6, paddingVertical: 1, borderRadius: 5, borderWidth: 1 },
  miniDiffText: { fontSize: 9, fontWeight: '800', fontFamily: 'SpaceMono' },
  metaDot: { width: 3, height: 3, borderRadius: 1.5, backgroundColor: '#6E7681' },
  moduleStatus: { fontSize: 11, fontWeight: '700' },
  tip: { borderWidth: 1, borderRadius: 14, padding: 14, flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 16 },
  tipText: { flex: 1, fontSize: 12, lineHeight: 17 },
});
