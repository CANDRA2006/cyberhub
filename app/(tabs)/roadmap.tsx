import { useContext, useMemo, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';
import { router, type Href } from 'expo-router';
import { COLORS, LIGHT_COLORS } from '@/constants/Colors';
import { FOCUS_AREAS, getLearningItemId, LEARNING_MODULES, type FocusId } from '@/constants/learningModules';
import { ThemeContext } from '../_layout';
import { translate } from '@/constants/translations';
import { useAuth } from '@/context/AuthContext';
import { useLearningProgress } from '@/context/LearningProgressContext';

const FOCUS_KEYS: Record<FocusId, string> = {
  WebSec: 'focusWebSec',
  Forensics: 'focusForensics',
  Crypto: 'focusCrypto',
  NetworkSec: 'focusNetworkSec',
};

function getInitialFocus(specialization: unknown): FocusId {
  const value = Array.isArray(specialization) ? specialization[0] : specialization;
  return FOCUS_AREAS.some((focus) => focus.id === value) ? value as FocusId : 'WebSec';
}

export default function RoadmapScreen() {
  const { isDark, language } = useContext(ThemeContext);
  const colors = isDark ? COLORS : LIGHT_COLORS;
  const t = (key: string) => translate(language, key);
  const { user } = useAuth();
  const { completedByItemId, hasPendingSync, isLoading, refresh } = useLearningProgress();
  const profileFocus = getInitialFocus(user?.user_metadata?.specialization);
  const [focusSelection, setFocusSelection] = useState<{
    userId: string | undefined;
    profileFocus: FocusId;
    selectedFocus: FocusId;
  }>({ userId: user?.id, profileFocus, selectedFocus: profileFocus });
  const selectedFocus = focusSelection.userId === user?.id && focusSelection.profileFocus === profileFocus
    ? focusSelection.selectedFocus
    : profileFocus;
  const focus = FOCUS_AREAS.find((item) => item.id === selectedFocus) ?? FOCUS_AREAS[0];
  const modules = LEARNING_MODULES[selectedFocus];
  const completedCount = useMemo(
    () => modules.filter((item) => completedByItemId[getLearningItemId(selectedFocus, item.id)]).length,
    [modules, completedByItemId, selectedFocus],
  );
  const progress = Math.round((completedCount / modules.length) * 100);
  const perFocusProgress = (focusId: FocusId) => {
    const items = LEARNING_MODULES[focusId];
    const done = items.filter((item) => completedByItemId[getLearningItemId(focusId, item.id)]).length;
    return `${done}/${items.length}`;
  };

  return (
    <SafeAreaView style={[styles.screen, { backgroundColor: colors.background }]} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.heading}>
          <Text style={styles.eyebrow}>{t('roadmapEyebrow')}</Text>
          <Text style={[styles.title, { color: colors.textPrimary }]}>{t('roadmapTitle')}</Text>
          <Text style={[styles.subtitle, { color: colors.textSecondary }]}>{t('roadmapSubtitle')}</Text>
        </View>

        <View style={styles.focusHeader}>
          <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>{t('chooseFocus')}</Text>
          {isLoading && <ActivityIndicator size="small" color={COLORS.cyan} accessibilityLabel={t('syncingProgress')} />}
        </View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.focusList}>
          {FOCUS_AREAS.map((item) => {
            const selected = item.id === selectedFocus;
            return (
              <TouchableOpacity
                key={item.id}
                style={[
                  styles.focusChip,
                  { backgroundColor: colors.surface, borderColor: selected ? COLORS.cyan : colors.cardBorder },
                  selected && styles.focusChipSelected,
                ]}
                onPress={() => setFocusSelection({ userId: user?.id, profileFocus, selectedFocus: item.id })}
                activeOpacity={0.75}
                accessibilityRole="button"
                accessibilityState={{ selected }}
              >
                <Feather name={item.icon as 'globe'} size={15} color={selected ? COLORS.cyan : colors.textMuted} />
                <Text style={[styles.focusChipTitle, { color: selected ? COLORS.cyan : colors.textSecondary }]} numberOfLines={1}>{t(FOCUS_KEYS[item.id])}</Text>
                <Text style={[styles.focusChipProgress, { color: colors.textMuted }]}>{perFocusProgress(item.id)}</Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        <View style={[styles.summary, { backgroundColor: colors.surface, borderColor: colors.cardBorder }]}>
          <View style={styles.summaryTop}>
            <View style={styles.summaryCopy}>
              <Text style={[styles.summaryLabel, { color: colors.textMuted }]}>{t(FOCUS_KEYS[selectedFocus]).toUpperCase()}</Text>
              <Text style={[styles.percent, { color: colors.textPrimary }]}>{progress}<Text style={styles.percentMark}>%</Text></Text>
            </View>
            <View style={styles.progressIcon}><Feather name="book-open" size={20} color={COLORS.emerald} /></View>
          </View>
          <View style={[styles.track, { backgroundColor: colors.background }]}>
            <View style={[styles.fill, { width: `${progress}%` }]} />
          </View>
          <View style={styles.summaryBottom}>
            <Text style={[styles.summaryNote, { color: colors.textSecondary }]}>{completedCount} / {modules.length} {t('modulesCompleted')}</Text>
            <Text style={[styles.summaryNote, { color: colors.textMuted }]}>{t('moduleReading')}</Text>
          </View>
        </View>

        {hasPendingSync && (
          <View style={[styles.syncNotice, { backgroundColor: colors.surface, borderColor: colors.cardBorder }]}>
            <Feather name="cloud-off" size={16} color={COLORS.warning} />
            <Text style={[styles.syncText, { color: colors.textSecondary }]}>{t('progressPendingSync')}</Text>
            <TouchableOpacity onPress={() => void refresh()} accessibilityRole="button" accessibilityLabel={t('retrySync')} hitSlop={8}>
              <Feather name="refresh-cw" size={17} color={COLORS.cyan} />
            </TouchableOpacity>
          </View>
        )}

        <View style={styles.focusDescription}>
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>{t(FOCUS_KEYS[focus.id])}</Text>
            <Text style={[styles.moduleCount, { color: colors.textMuted }]}>{modules.length} {t('moduleCount')}</Text>
          </View>
          <Text style={[styles.focusDescriptionText, { color: colors.textSecondary }]}>{focus.description}</Text>
        </View>

        <View style={styles.moduleList}>
          {modules.map((item, index) => {
            const itemId = getLearningItemId(selectedFocus, item.id);
            const isCompleted = Boolean(completedByItemId[itemId]);
            return (
              <TouchableOpacity
                key={item.id}
                style={[styles.moduleCard, { backgroundColor: colors.surface, borderColor: colors.cardBorder }]}
                onPress={() => router.push(`/learning/${selectedFocus}/${item.id}` as Href)}
                activeOpacity={0.75}
                accessibilityRole="button"
                accessibilityLabel={`${item.title}, ${isCompleted ? t('moduleRead') : t('readModule')}`}
              >
                <View style={[styles.moduleNumber, isCompleted && styles.moduleNumberDone]}>
                  {isCompleted ? <Feather name="check" size={15} color={COLORS.background} /> : <Text style={styles.moduleNumberText}>{String(index + 1).padStart(2, '0')}</Text>}
                </View>
                <View style={styles.moduleCopy}>
                  <Text style={[styles.moduleTitle, { color: colors.textPrimary }]}>{item.title}</Text>
                  <Text style={[styles.moduleDescription, { color: colors.textMuted }]} numberOfLines={2}>{item.summary}</Text>
                  <View style={styles.moduleMeta}>
                    <Feather name="clock" size={12} color={colors.textMuted} />
                    <Text style={[styles.moduleDuration, { color: colors.textMuted }]}>{item.minutes} {t('minutes')}</Text>
                    <Text style={[styles.moduleStatus, { color: isCompleted ? COLORS.emerald : COLORS.cyan }]}>{isCompleted ? t('moduleRead') : t('readModule')}</Text>
                  </View>
                </View>
                <Feather name="chevron-right" size={18} color={colors.textMuted} />
              </TouchableOpacity>
            );
          })}
        </View>

        <View style={[styles.tip, { backgroundColor: colors.surface, borderColor: colors.cardBorder }]}>
          <Feather name="shield" size={17} color={COLORS.cyan} />
          <Text style={[styles.tipText, { color: colors.textSecondary }]}>{t('ethicalNote')}</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { paddingHorizontal: 18, paddingBottom: 112 },
  heading: { paddingTop: 14, paddingBottom: 18 },
  eyebrow: { color: COLORS.cyan, fontSize: 10, fontWeight: '700', letterSpacing: 1.4 },
  title: { fontSize: 25, fontWeight: '800', marginTop: 7 },
  subtitle: { fontSize: 13, marginTop: 5, lineHeight: 19 },
  focusHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  sectionTitle: { fontSize: 16, fontWeight: '700' },
  focusList: { gap: 8, paddingBottom: 16 },
  focusChip: { minWidth: 142, minHeight: 49, paddingHorizontal: 10, borderRadius: 12, borderWidth: 1, flexDirection: 'row', alignItems: 'center', gap: 7 },
  focusChipSelected: { backgroundColor: '#00E5FF10' },
  focusChipTitle: { flex: 1, fontSize: 11, fontWeight: '700' },
  focusChipProgress: { fontSize: 10, fontWeight: '700' },
  summary: { borderWidth: 1, borderRadius: 16, padding: 16, marginBottom: 16 },
  summaryTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  summaryCopy: { flex: 1 },
  summaryLabel: { fontSize: 10, fontWeight: '700', letterSpacing: 1 },
  percent: { fontSize: 31, fontWeight: '800', marginTop: 4 },
  percentMark: { color: COLORS.cyan, fontSize: 18 },
  progressIcon: { width: 40, height: 40, borderRadius: 13, backgroundColor: '#10B98118', alignItems: 'center', justifyContent: 'center' },
  track: { height: 7, borderRadius: 5, marginTop: 12, overflow: 'hidden' },
  fill: { height: '100%', backgroundColor: COLORS.emerald, borderRadius: 5 },
  summaryBottom: { flexDirection: 'row', justifyContent: 'space-between', gap: 10, marginTop: 10 },
  summaryNote: { fontSize: 11 },
  syncNotice: { borderWidth: 1, borderRadius: 12, paddingHorizontal: 12, paddingVertical: 10, flexDirection: 'row', alignItems: 'center', gap: 9, marginBottom: 17 },
  syncText: { flex: 1, fontSize: 11, lineHeight: 16 },
  focusDescription: { marginBottom: 11 },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  moduleCount: { fontSize: 11 },
  focusDescriptionText: { fontSize: 12, lineHeight: 18, marginTop: 5 },
  moduleList: { gap: 9 },
  moduleCard: { minHeight: 91, borderWidth: 1, borderRadius: 14, paddingHorizontal: 12, paddingVertical: 12, flexDirection: 'row', alignItems: 'center', gap: 11 },
  moduleNumber: { width: 36, height: 36, borderRadius: 11, backgroundColor: '#00E5FF12', alignItems: 'center', justifyContent: 'center' },
  moduleNumberDone: { backgroundColor: COLORS.emerald },
  moduleNumberText: { color: COLORS.cyan, fontSize: 11, fontWeight: '800' },
  moduleCopy: { flex: 1 },
  moduleTitle: { fontSize: 13, lineHeight: 18, fontWeight: '700' },
  moduleDescription: { fontSize: 11, lineHeight: 16, marginTop: 3 },
  moduleMeta: { flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: 7 },
  moduleDuration: { fontSize: 10 },
  moduleStatus: { fontSize: 10, fontWeight: '700', marginLeft: 'auto' },
  tip: { flexDirection: 'row', alignItems: 'center', gap: 9, padding: 13, marginTop: 17, borderRadius: 12, borderWidth: 1 },
  tipText: { flex: 1, fontSize: 11, lineHeight: 16 },
});
