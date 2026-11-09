import { useContext, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';
import { router, useLocalSearchParams, type Href } from 'expo-router';
import { COLORS, LIGHT_COLORS } from '@/constants/Colors';
import { FOCUS_AREAS, getLearningItemId, isFocusId, LEARNING_MODULES } from '@/constants/learningModules';
import { ThemeContext } from '@/app/_layout';
import { translate } from '@/constants/translations';
import { useLearningProgress } from '@/context/LearningProgressContext';

function firstParam(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

export default function LearningModuleScreen() {
  const { focus: focusParam, module: moduleParam } = useLocalSearchParams<{ focus?: string | string[]; module?: string | string[] }>();
  const focusId = firstParam(focusParam);
  const moduleId = firstParam(moduleParam);
  const validFocus = focusId && isFocusId(focusId) ? focusId : null;
  const moduleList = validFocus ? LEARNING_MODULES[validFocus] : [];
  const item = moduleList.find((module) => module.id === moduleId);
  const focus = FOCUS_AREAS.find((area) => area.id === validFocus);
  const { isDark, language } = useContext(ThemeContext);
  const colors = isDark ? COLORS : LIGHT_COLORS;
  const t = (key: string) => translate(language, key);
  const { completedByItemId, savingItemIds, hasPendingSync, setModuleCompleted } = useLearningProgress();
  const itemKey = validFocus && item ? getLearningItemId(validFocus, item.id) : '';
  const completed = Boolean(itemKey && completedByItemId[itemKey]);
  const saving = savingItemIds.includes(itemKey);
  const [savedLocally, setSavedLocally] = useState(false);
  const [saveFailed, setSaveFailed] = useState(false);

  if (!validFocus || !item || !focus) {
    return (
      <SafeAreaView style={[styles.screen, styles.notFound, { backgroundColor: colors.background }]} edges={['top', 'bottom']}>
        <Feather name="book-open" size={26} color={COLORS.cyan} />
        <Text style={[styles.notFoundTitle, { color: colors.textPrimary }]}>{t('moduleNotFound')}</Text>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()} accessibilityRole="button">
          <Text style={styles.backButtonText}>{t('backToRoadmap')}</Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  const onToggleCompletion = async () => {
    setSavedLocally(false);
    setSaveFailed(false);
    const result = await setModuleCompleted(validFocus, item.id, !completed);
    setSavedLocally(result === 'local');
    setSaveFailed(result === 'failed');
  };
  const nextModule = moduleList[moduleList.findIndex((module) => module.id === item.id) + 1];

  return (
    <SafeAreaView style={[styles.screen, { backgroundColor: colors.background }]} edges={['top', 'bottom']}>
      <View style={[styles.topbar, { borderBottomColor: colors.cardBorder }]}>
        <TouchableOpacity style={[styles.backIcon, { backgroundColor: colors.surface, borderColor: colors.cardBorder }]} onPress={() => router.back()} accessibilityRole="button" accessibilityLabel={t('backToRoadmap')}>
          <Feather name="arrow-left" size={19} color={colors.textPrimary} />
        </TouchableOpacity>
        <View style={styles.breadcrumb}>
          <Text numberOfLines={1} style={[styles.focusLabel, { color: COLORS.cyan }]}>{focus.title}</Text>
          <Text style={[styles.breadcrumbLabel, { color: colors.textMuted }]}>{t('moduleReading')}</Text>
        </View>
        {completed && <Feather name="check-circle" size={20} color={COLORS.emerald} />}
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.moduleIntro}>
          <View style={[styles.moduleBadge, { backgroundColor: '#00E5FF12' }]}>
            <Feather name="book-open" size={16} color={COLORS.cyan} />
            <Text style={styles.moduleBadgeText}>{t('focusModuleNumber')} {String(moduleList.findIndex((module) => module.id === item.id) + 1).padStart(2, '0')} / 10</Text>
          </View>
          <Text style={[styles.title, { color: colors.textPrimary }]}>{item.title}</Text>
          <Text style={[styles.summary, { color: colors.textSecondary }]}>{item.summary}</Text>
          <View style={styles.readingTime}>
            <Feather name="clock" size={14} color={colors.textMuted} />
            <Text style={[styles.readingTimeText, { color: colors.textMuted }]}>{item.minutes} {t('minutes')}</Text>
          </View>
        </View>

        <View style={[styles.objective, { backgroundColor: colors.surface, borderColor: colors.cardBorder }]}>
          <View style={styles.objectiveTitleRow}>
            <Feather name="target" size={16} color={COLORS.cyan} />
            <Text style={[styles.objectiveTitle, { color: colors.textPrimary }]}>{t('learningObjective')}</Text>
          </View>
          <Text style={[styles.objectiveText, { color: colors.textSecondary }]}>{item.objective}</Text>
        </View>

        {item.sections.map((section, sectionIndex) => (
          <View key={section.title} style={styles.section}>
            <View style={styles.sectionHeading}>
              <View style={[styles.sectionNumber, { backgroundColor: colors.surface }]}>
                <Text style={styles.sectionNumberText}>{String(sectionIndex + 1).padStart(2, '0')}</Text>
              </View>
              <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>{section.title}</Text>
            </View>
            {section.paragraphs.map((paragraph, paragraphIndex) => (
              <Text key={`${section.title}-${paragraphIndex}`} style={[styles.paragraph, { color: colors.textSecondary }]}>{paragraph}</Text>
            ))}
          </View>
        ))}

        <View style={[styles.practice, { backgroundColor: colors.surface, borderColor: colors.cardBorder }]}>
          <View style={styles.objectiveTitleRow}>
            <Feather name="edit-3" size={16} color={COLORS.emerald} />
            <Text style={[styles.objectiveTitle, { color: colors.textPrimary }]}>{t('tryItSafely')}</Text>
          </View>
          <Text style={[styles.objectiveText, { color: colors.textSecondary }]}>{item.practice}</Text>
        </View>

        {nextModule && completed && (
          <TouchableOpacity
            style={[styles.nextCard, { backgroundColor: colors.surface, borderColor: colors.cardBorder }]}
            onPress={() => router.replace(`/learning/${validFocus}/${nextModule.id}` as Href)}
            activeOpacity={0.75}
            accessibilityRole="button"
          >
            <View style={styles.nextCopy}>
              <Text style={[styles.nextLabel, { color: colors.textMuted }]}>{t('nextModule')}</Text>
              <Text style={[styles.nextTitle, { color: colors.textPrimary }]} numberOfLines={2}>{nextModule.title}</Text>
            </View>
            <Feather name="arrow-right" size={17} color={COLORS.cyan} />
          </TouchableOpacity>
        )}
      </ScrollView>

      <View style={[styles.bottomAction, { backgroundColor: colors.background, borderTopColor: colors.cardBorder }]}>
        {(savedLocally || hasPendingSync || saveFailed) && (
          <Text style={[styles.localSaveNotice, { color: saveFailed ? COLORS.danger : colors.textMuted }]}>{saveFailed ? t('progressSaveFailed') : t('progressSavedLocally')}</Text>
        )}
        <TouchableOpacity
          style={[styles.completeButton, completed && { backgroundColor: colors.surface, borderColor: COLORS.emerald }, saving && styles.disabled]}
          onPress={() => void onToggleCompletion()}
          disabled={saving}
          activeOpacity={0.8}
          accessibilityRole="button"
          accessibilityState={{ checked: completed, busy: saving }}
        >
          {saving ? <ActivityIndicator color={COLORS.background} /> : <Feather name={completed ? 'check-circle' : 'check'} size={17} color={completed ? COLORS.emerald : COLORS.background} />}
          <Text style={[styles.completeButtonText, completed && { color: COLORS.emerald }]}>{saving ? t('savingProgress') : completed ? t('moduleRead') : t('markAsRead')}</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  notFound: { alignItems: 'center', justifyContent: 'center', padding: 24 },
  notFoundTitle: { fontSize: 18, fontWeight: '700', marginTop: 12 },
  backButton: { minHeight: 44, backgroundColor: COLORS.cyan, paddingHorizontal: 18, borderRadius: 11, alignItems: 'center', justifyContent: 'center', marginTop: 20 },
  backButtonText: { color: COLORS.background, fontSize: 13, fontWeight: '700' },
  topbar: { minHeight: 60, paddingHorizontal: 17, flexDirection: 'row', alignItems: 'center', gap: 12, borderBottomWidth: StyleSheet.hairlineWidth },
  backIcon: { width: 38, height: 38, borderRadius: 12, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  breadcrumb: { flex: 1, minWidth: 0 },
  focusLabel: { fontSize: 12, fontWeight: '700' },
  breadcrumbLabel: { fontSize: 10, marginTop: 2 },
  content: { paddingHorizontal: 20, paddingTop: 20, paddingBottom: 28 },
  moduleIntro: { marginBottom: 19 },
  moduleBadge: { alignSelf: 'flex-start', minHeight: 30, paddingHorizontal: 10, borderRadius: 9, flexDirection: 'row', alignItems: 'center', gap: 7 },
  moduleBadgeText: { color: COLORS.cyan, fontSize: 10, fontWeight: '700', letterSpacing: 0.3 },
  title: { fontSize: 25, lineHeight: 32, fontWeight: '800', marginTop: 13 },
  summary: { fontSize: 14, lineHeight: 21, marginTop: 7 },
  readingTime: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 12 },
  readingTimeText: { fontSize: 11 },
  objective: { borderWidth: 1, borderRadius: 14, padding: 15, marginBottom: 21 },
  objectiveTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  objectiveTitle: { fontSize: 13, fontWeight: '700' },
  objectiveText: { fontSize: 13, lineHeight: 20, marginTop: 9 },
  section: { marginBottom: 20 },
  sectionHeading: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 9 },
  sectionNumber: { width: 29, height: 29, borderRadius: 9, alignItems: 'center', justifyContent: 'center' },
  sectionNumberText: { color: COLORS.cyan, fontSize: 10, fontWeight: '800' },
  sectionTitle: { fontSize: 16, fontWeight: '700', flex: 1 },
  paragraph: { fontSize: 14, lineHeight: 23, marginTop: 4 },
  practice: { borderWidth: 1, borderRadius: 14, padding: 15, marginTop: 1, marginBottom: 16 },
  nextCard: { borderWidth: 1, borderRadius: 13, padding: 13, flexDirection: 'row', alignItems: 'center', gap: 12 },
  nextCopy: { flex: 1 },
  nextLabel: { fontSize: 10, fontWeight: '700', letterSpacing: 0.6, textTransform: 'uppercase' },
  nextTitle: { fontSize: 13, fontWeight: '700', marginTop: 4 },
  bottomAction: { paddingHorizontal: 18, paddingTop: 10, paddingBottom: 6, borderTopWidth: StyleSheet.hairlineWidth },
  localSaveNotice: { textAlign: 'center', fontSize: 10, marginBottom: 6 },
  completeButton: { minHeight: 49, borderRadius: 12, paddingHorizontal: 14, backgroundColor: COLORS.cyan, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 9 },
  completeButtonText: { color: COLORS.background, fontSize: 13, fontWeight: '800' },
  disabled: { opacity: 0.65 },
});
