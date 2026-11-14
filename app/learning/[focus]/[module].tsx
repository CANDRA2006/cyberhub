import { useContext, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';
import { router, useLocalSearchParams, type Href } from 'expo-router';
import * as Linking from 'expo-linking';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { COLORS, LIGHT_COLORS } from '@/constants/Colors';
import {
  FOCUS_AREAS,
  getLearningItemId,
  getLearningPracticeItemId,
  getLearningQuizItemId,
  isFocusId,
  LEARNING_MODULES,
} from '@/constants/learningModules';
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
  const {
    completedByItemId,
    savingItemIds,
    hasPendingSync,
    setModuleCompleted,
    setModuleQuizPassed,
    setModulePracticeCompleted,
  } = useLearningProgress();
  const itemKey = validFocus && item ? getLearningItemId(validFocus, item.id) : '';
  const quizKey = validFocus && item ? getLearningQuizItemId(validFocus, item.id) : '';
  const practiceKey = validFocus && item ? getLearningPracticeItemId(validFocus, item.id) : '';
  const completed = Boolean(itemKey && completedByItemId[itemKey]);
  const saving = savingItemIds.includes(itemKey);
  const quizPassed = Boolean(quizKey && completedByItemId[quizKey]);
  const exerciseCompleted = Boolean(practiceKey && completedByItemId[practiceKey]);
  const savingQuiz = savingItemIds.includes(quizKey);
  const savingPractice = savingItemIds.includes(practiceKey);
  const [answerState, setAnswerState] = useState<{
    itemKey: string;
    selectedAnswer: number | null;
    feedback: 'correct' | 'retry' | null;
  }>({ itemKey: '', selectedAnswer: null, feedback: null });
  const selectedAnswer = answerState.itemKey === itemKey ? answerState.selectedAnswer : null;
  const answerFeedback = answerState.itemKey === itemKey ? answerState.feedback : null;
  const [saveNotice, setSaveNotice] = useState<{ itemKey: string; savedLocally: boolean; failed: boolean }>({
    itemKey: '',
    savedLocally: false,
    failed: false,
  });
  const savedLocally = saveNotice.itemKey === itemKey && saveNotice.savedLocally;
  const saveFailed = saveNotice.itemKey === itemKey && saveNotice.failed;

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
    const result = await setModuleCompleted(validFocus, item.id, !completed);
    setSaveNotice({ itemKey, savedLocally: result === 'local', failed: result === 'failed' });
  };
  const onSubmitAnswer = async () => {
    if (selectedAnswer === null) {
      setAnswerState({ itemKey, selectedAnswer: null, feedback: 'retry' });
      return;
    }
    if (selectedAnswer !== item.quiz.correctOptionIndex) {
      setAnswerState({ itemKey, selectedAnswer, feedback: 'retry' });
      return;
    }
    setAnswerState({ itemKey, selectedAnswer, feedback: 'correct' });
    const result = await setModuleQuizPassed(validFocus, item.id, true);
    setSaveNotice({ itemKey, savedLocally: result === 'local', failed: result === 'failed' });
  };
  const onToggleExercise = async () => {
    const result = await setModulePracticeCompleted(validFocus, item.id, !exerciseCompleted);
    setSaveNotice({ itemKey, savedLocally: result === 'local', failed: result === 'failed' });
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
        <Animated.View entering={FadeInDown.duration(300)} style={styles.moduleIntro}>
          <View style={[styles.moduleBadge, { backgroundColor: '#00E5FF12' }]}>
            <Feather name="book-open" size={16} color={COLORS.cyan} />
            <Text style={styles.moduleBadgeText}>{t('focusModuleNumber')} {String(moduleList.findIndex((module) => module.id === item.id) + 1).padStart(2, '0')} / {moduleList.length}</Text>
          </View>
          <Text style={[styles.title, { color: colors.textPrimary }]}>{item.title}</Text>
          <Text style={[styles.summary, { color: colors.textSecondary }]}>{item.summary}</Text>
          <View style={styles.readingTime}>
            <Feather name="clock" size={14} color={colors.textMuted} />
            <Text style={[styles.readingTimeText, { color: colors.textMuted }]}>{item.minutes} {t('minutes')}</Text>
          </View>
        </Animated.View>

        <Animated.View entering={FadeInDown.duration(280).delay(45)} style={[styles.objective, { backgroundColor: colors.surface, borderColor: colors.cardBorder }]}>
          <View style={styles.objectiveTitleRow}>
            <Feather name="target" size={16} color={COLORS.cyan} />
            <Text style={[styles.objectiveTitle, { color: colors.textPrimary }]}>{t('learningObjective')}</Text>
          </View>
          <Text style={[styles.objectiveText, { color: colors.textSecondary }]}>{item.objective}</Text>
        </Animated.View>

        {item.sections.map((section, sectionIndex) => (
          <Animated.View key={section.title} entering={FadeInDown.duration(260).delay(85 + sectionIndex * 55)} style={styles.section}>
            <View style={styles.sectionHeading}>
              <View style={[styles.sectionNumber, { backgroundColor: colors.surface }]}>
                <Text style={styles.sectionNumberText}>{String(sectionIndex + 1).padStart(2, '0')}</Text>
              </View>
              <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>{section.title}</Text>
            </View>
            {section.paragraphs.map((paragraph, paragraphIndex) => (
              <Text key={`${section.title}-${paragraphIndex}`} style={[styles.paragraph, { color: colors.textSecondary }]}>{paragraph}</Text>
            ))}
          </Animated.View>
        ))}

        <Animated.View entering={FadeInDown.duration(280).delay(170)} style={[styles.referenceCard, { backgroundColor: colors.surface, borderColor: colors.cardBorder }]}>
          <View style={styles.objectiveTitleRow}>
            <Feather name="book-open" size={16} color={COLORS.cyan} />
            <Text style={[styles.objectiveTitle, { color: colors.textPrimary }]}>{t('journalReferences')}</Text>
          </View>
          <Text style={[styles.referenceHint, { color: colors.textMuted }]}>{t('referenceDoiHint')}</Text>
          {item.references.map((citation) => (
            <View key={citation.doi} style={[styles.referenceItem, { borderTopColor: colors.cardBorder }]}>
              <Text style={[styles.referenceTitle, { color: colors.textPrimary }]}>{citation.title}</Text>
              <Text style={[styles.referenceMeta, { color: colors.textSecondary }]}>{citation.journal} · {citation.year}</Text>
              <TouchableOpacity
                style={styles.doiLink}
                onPress={() => void Linking.openURL(`https://doi.org/${citation.doi}`).catch(() => undefined)}
                activeOpacity={0.7}
                accessibilityRole="link"
                accessibilityLabel={`${t('openJournal')}: ${citation.title}`}
              >
                <Text style={styles.doiText}>DOI: {citation.doi}</Text>
                <Feather name="external-link" size={13} color={COLORS.cyan} />
              </TouchableOpacity>
            </View>
          ))}
        </Animated.View>

        <Animated.View entering={FadeInDown.duration(280).delay(210)} style={[styles.quiz, { backgroundColor: colors.surface, borderColor: colors.cardBorder }]}>
          <View style={styles.objectiveTitleRow}>
            <Feather name="help-circle" size={16} color={COLORS.cyan} />
            <Text style={[styles.objectiveTitle, { color: colors.textPrimary }]}>{t('quizTitle')}</Text>
          </View>
          <Text style={[styles.quizPrompt, { color: colors.textSecondary }]}>{item.quiz.question}</Text>
          <Text style={[styles.quizHint, { color: colors.textMuted }]}>{t('quizPrompt')}</Text>
          <View style={styles.quizOptions} accessibilityRole="radiogroup">
            {item.quiz.options.map((option, optionIndex) => {
              const selected = selectedAnswer === optionIndex;
              const correctOption = optionIndex === item.quiz.correctOptionIndex;
              const showCorrect = quizPassed && correctOption;
              const showIncorrect = answerFeedback === 'retry' && selected && selectedAnswer !== null;
              return (
                <TouchableOpacity
                  key={`${item.id}-option-${optionIndex}`}
                  style={[
                    styles.quizOption,
                    { backgroundColor: colors.background, borderColor: colors.cardBorder },
                    selected && { backgroundColor: '#00E5FF12', borderColor: COLORS.cyan },
                    showCorrect && { backgroundColor: '#10B98112', borderColor: COLORS.emerald },
                    showIncorrect && { backgroundColor: '#EF444412', borderColor: COLORS.danger },
                  ]}
                  onPress={() => {
                    setAnswerState({ itemKey, selectedAnswer: optionIndex, feedback: null });
                  }}
                  disabled={quizPassed || savingQuiz}
                  activeOpacity={0.75}
                  accessibilityRole="radio"
                  accessibilityLabel={option}
                  accessibilityState={{ checked: selected || showCorrect, disabled: quizPassed || savingQuiz }}
                >
                  <View style={[styles.quizOptionMarker, { borderColor: selected ? COLORS.cyan : colors.cardBorder }]}>
                    <Text style={[styles.quizOptionLetter, { color: selected ? COLORS.cyan : colors.textMuted }]}>{String.fromCharCode(65 + optionIndex)}</Text>
                  </View>
                  <Text style={[styles.quizOptionText, { color: colors.textSecondary }]}>{option}</Text>
                  {showCorrect && <Feather name="check-circle" size={17} color={COLORS.emerald} />}
                </TouchableOpacity>
              );
            })}
          </View>
          {!quizPassed && (
            <TouchableOpacity
              style={[styles.quizSubmit, { backgroundColor: COLORS.cyan }, (savingQuiz || selectedAnswer === null) && styles.disabled]}
              onPress={() => void onSubmitAnswer()}
              disabled={savingQuiz}
              activeOpacity={0.8}
              accessibilityRole="button"
              accessibilityState={{ disabled: savingQuiz, busy: savingQuiz }}
            >
              {savingQuiz ? <ActivityIndicator color={COLORS.background} /> : <Text style={styles.quizSubmitText}>{t('checkAnswer')}</Text>}
            </TouchableOpacity>
          )}
          {answerFeedback === 'retry' && !quizPassed && (
            <Text style={[styles.quizFeedback, { color: colors.textMuted }]}>{selectedAnswer === null ? t('selectQuizAnswer') : t('quizTryAgain')}</Text>
          )}
          {quizPassed && (
            <View style={styles.quizResult} accessibilityRole="alert">
              <Feather name="check-circle" size={17} color={COLORS.emerald} />
              <View style={styles.quizResultCopy}>
                <Text style={[styles.quizResultTitle, { color: COLORS.emerald }]}>{t('quizCorrect')}</Text>
                <Text style={[styles.quizResultText, { color: colors.textSecondary }]}>{item.quiz.explanation}</Text>
              </View>
            </View>
          )}
        </Animated.View>

        <Animated.View entering={FadeInDown.duration(280).delay(250)} style={[styles.practice, { backgroundColor: colors.surface, borderColor: colors.cardBorder }]}>
          <View style={styles.objectiveTitleRow}>
            <Feather name="edit-3" size={16} color={COLORS.emerald} />
            <Text style={[styles.objectiveTitle, { color: colors.textPrimary }]}>{t('tryItSafely')}</Text>
          </View>
          <Text style={[styles.objectiveText, { color: colors.textSecondary }]}>{item.practice}</Text>
          <TouchableOpacity
            style={[styles.exerciseToggle, { borderTopColor: colors.cardBorder }]}
            onPress={() => void onToggleExercise()}
            disabled={savingPractice}
            activeOpacity={0.75}
            accessibilityRole="checkbox"
            accessibilityLabel={exerciseCompleted ? t('exerciseComplete') : t('markExerciseComplete')}
            accessibilityState={{ checked: exerciseCompleted, disabled: savingPractice, busy: savingPractice }}
          >
            <View style={[styles.exerciseCheckbox, { borderColor: exerciseCompleted ? COLORS.emerald : colors.cardBorder, backgroundColor: exerciseCompleted ? COLORS.emerald : colors.background }]}>
              {savingPractice ? <ActivityIndicator size="small" color={COLORS.cyan} /> : exerciseCompleted && <Feather name="check" size={13} color={COLORS.background} />}
            </View>
            <Text style={[styles.exerciseToggleText, { color: exerciseCompleted ? COLORS.emerald : COLORS.cyan }]}>{exerciseCompleted ? t('exerciseComplete') : t('markExerciseComplete')}</Text>
          </TouchableOpacity>
        </Animated.View>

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
  referenceCard: { borderWidth: 1, borderRadius: 14, padding: 15, marginBottom: 18 },
  referenceHint: { fontSize: 11, lineHeight: 16, marginTop: 6 },
  referenceItem: { borderTopWidth: StyleSheet.hairlineWidth, paddingTop: 11, marginTop: 11 },
  referenceTitle: { fontSize: 12, lineHeight: 18, fontWeight: '700' },
  referenceMeta: { fontSize: 11, lineHeight: 16, marginTop: 4 },
  doiLink: { minHeight: 38, flexDirection: 'row', alignItems: 'center', gap: 6, alignSelf: 'flex-start', marginTop: 4 },
  doiText: { color: COLORS.cyan, fontSize: 11, fontWeight: '700' },
  practice: { borderWidth: 1, borderRadius: 14, padding: 15, marginTop: 1, marginBottom: 16 },
  quiz: { borderWidth: 1, borderRadius: 14, padding: 15, marginBottom: 18 },
  quizPrompt: { fontSize: 14, lineHeight: 21, fontWeight: '600', marginTop: 12 },
  quizHint: { fontSize: 11, lineHeight: 16, marginTop: 5 },
  quizOptions: { gap: 8, marginTop: 13 },
  quizOption: { minHeight: 58, borderWidth: 1, borderRadius: 12, paddingHorizontal: 10, paddingVertical: 10, flexDirection: 'row', alignItems: 'center', gap: 9 },
  quizOptionMarker: { width: 25, height: 25, borderWidth: 1, borderRadius: 8, alignItems: 'center', justifyContent: 'center' },
  quizOptionLetter: { fontSize: 10, fontWeight: '800' },
  quizOptionText: { flex: 1, fontSize: 12, lineHeight: 18 },
  quizSubmit: { minHeight: 43, borderRadius: 11, alignItems: 'center', justifyContent: 'center', marginTop: 12 },
  quizSubmitText: { color: COLORS.background, fontSize: 12, fontWeight: '800' },
  quizFeedback: { fontSize: 11, lineHeight: 16, marginTop: 10 },
  quizResult: { flexDirection: 'row', alignItems: 'flex-start', gap: 9, marginTop: 13 },
  quizResultCopy: { flex: 1 },
  quizResultTitle: { fontSize: 12, fontWeight: '700' },
  quizResultText: { fontSize: 12, lineHeight: 18, marginTop: 4 },
  exerciseToggle: { minHeight: 44, flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 14, paddingTop: 10, borderTopWidth: StyleSheet.hairlineWidth },
  exerciseCheckbox: { width: 23, height: 23, borderWidth: 1, borderRadius: 7, alignItems: 'center', justifyContent: 'center' },
  exerciseToggleText: { flex: 1, fontSize: 12, lineHeight: 18, fontWeight: '700' },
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
