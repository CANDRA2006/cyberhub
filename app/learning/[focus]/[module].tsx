import React, { useContext, useState, useMemo } from 'react';
import { ActivityIndicator, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { COLORS, LIGHT_COLORS } from '@/constants/Colors';
import {
  FOCUS_AREAS,
  getLearningItemId,
  getLearningPracticeItemId,
  getLearningQuizItemId,
  isFocusId,
} from '@/constants/learningModules';
import { getLocalizedLearningModule, getLocalizedLearningModules } from '@/constants/localizedModules';
import { ThemeContext } from '@/app/_layout';
import { translate } from '@/constants/translations';
import { useLearningProgress } from '@/context/LearningProgressContext';
import MicroPressable from '@/components/MicroPressable';

function firstParam(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

export default function LearningModuleScreen() {
  const { focus: focusParam, module: moduleParam } = useLocalSearchParams<{
    focus?: string | string[];
    module?: string | string[];
  }>();
  const focusId = firstParam(focusParam);
  const moduleId = firstParam(moduleParam);
  const validFocus = focusId && isFocusId(focusId) ? focusId : null;

  const { isDark, language } = useContext(ThemeContext);
  const colors = isDark ? COLORS : LIGHT_COLORS;
  const t = (key: string) => translate(language, key);

  const moduleList = useMemo(
    () => (validFocus ? getLocalizedLearningModules(validFocus, language) : []),
    [validFocus, language],
  );

  const item = useMemo(
    () => (validFocus && moduleId ? getLocalizedLearningModule(validFocus, moduleId, language) : undefined),
    [validFocus, moduleId, language],
  );

  const focus = FOCUS_AREAS.find((area) => area.id === validFocus);
  const focusTitle = focus ? t(`focus${focus.id}`) : '';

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

  if (!validFocus || !item || !focus) {
    return (
      <SafeAreaView style={[styles.screen, styles.notFound, { backgroundColor: colors.background }]} edges={['top', 'bottom']}>
        <Feather name="book-open" size={28} color={COLORS.cyan} />
        <Text style={[styles.notFoundTitle, { color: colors.textPrimary }]}>{t('moduleNotFound')}</Text>
        <MicroPressable
          haptic
          style={styles.backButton}
          onPress={() => router.back()}
          accessibilityRole="button"
        >
          <Text style={styles.backButtonText}>{t('backToRoadmap')}</Text>
        </MicroPressable>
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

  const moduleIndex = moduleList.findIndex((m) => m.id === item.id);
  const nextModule = moduleList[moduleIndex + 1];

  const difficultyColors = {
    beginner: { bg: '#10B98118', border: COLORS.emerald, text: COLORS.emerald, label: 'Beginner' },
    intermediate: { bg: '#F59E0B18', border: COLORS.warning, text: COLORS.warning, label: 'Intermediate' },
    advanced: { bg: '#EF444418', border: COLORS.danger, text: COLORS.danger, label: 'Advanced' },
  }[item.difficulty ?? 'intermediate'];

  return (
    <SafeAreaView style={[styles.screen, { backgroundColor: colors.background }]} edges={['top', 'bottom']}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.shell}>
          {/* Top Bar with Breadcrumbs */}
          <View style={[styles.topbar, { borderBottomColor: colors.cardBorder }]}>
            <MicroPressable
              haptic
              hapticType="selection"
              style={[styles.backIcon, { backgroundColor: colors.surface, borderColor: colors.cardBorder }]}
              hoverStyle={Platform.OS === 'web' ? { borderColor: COLORS.cyan, backgroundColor: COLORS.cyan + '14' } : undefined}
              onPress={() => router.back()}
              accessibilityRole="button"
              accessibilityLabel={t('backToRoadmap')}
            >
              <Feather name="arrow-left" size={19} color={colors.textPrimary} />
            </MicroPressable>
            <View style={styles.breadcrumb}>
              <Text numberOfLines={1} style={[styles.focusLabel, { color: COLORS.cyan }]}>
                {focusTitle}
              </Text>
              <Text style={[styles.breadcrumbLabel, { color: colors.textMuted }]}>{t('moduleReading')}</Text>
            </View>
            {completed ? (
              <View style={[styles.completedPill, { backgroundColor: '#10B98118', borderColor: COLORS.emerald + '55', borderWidth: 1 }]}>
                <Feather name="check" size={14} color={COLORS.emerald} />
                <Text style={styles.completedPillText}>{t('moduleRead')}</Text>
              </View>
            ) : (
              <View style={{ width: 38 }} />
            )}
          </View>

          {/* Module Heading Hero Box */}
          <Animated.View
            entering={FadeInDown.duration(280)}
            style={[
              styles.heroCard,
              { backgroundColor: colors.surface, borderColor: colors.cardBorder },
              Platform.OS === 'web' && {
                // @ts-ignore
                boxShadow: isDark ? '0 12px 32px rgba(0,0,0,0.3)' : '0 4px 20px rgba(0,0,0,0.05)',
              },
            ]}
          >
            <View style={styles.moduleBadgeRow}>
              <View style={styles.badgesLeft}>
                <View style={[styles.moduleBadge, { backgroundColor: '#00E5FF14', borderColor: '#00E5FF44', borderWidth: 1 }]}>
                  <Feather name="book-open" size={13} color={COLORS.cyan} />
                  <Text style={styles.moduleBadgeText}>
                    {t('focusModuleNumber')} {String(moduleIndex + 1).padStart(2, '0')} / {moduleList.length}
                  </Text>
                </View>

                {/* Difficulty Pill */}
                <View style={[styles.diffBadge, { backgroundColor: difficultyColors.bg, borderColor: difficultyColors.border }]}>
                  <Text style={[styles.diffBadgeText, { color: difficultyColors.text }]}>{difficultyColors.label}</Text>
                </View>
              </View>

              <View style={styles.readingTime}>
                <Feather name="clock" size={13} color={colors.textMuted} />
                <Text style={[styles.readingTimeText, { color: colors.textMuted }]}>
                  {item.minutes} {t('minutes')}
                </Text>
              </View>
            </View>

            <Text style={[styles.title, { color: colors.textPrimary }]}>{item.title}</Text>
            <Text style={[styles.summary, { color: colors.textSecondary }]}>{item.summary}</Text>

            {/* Tags row */}
            {item.tags && item.tags.length > 0 && (
              <View style={styles.tagsContainer}>
                {item.tags.map((tag) => (
                  <View key={tag} style={[styles.tagPill, { backgroundColor: colors.background, borderColor: colors.cardBorder }]}>
                    <Text style={[styles.tagText, { color: colors.textSecondary }]}>#{tag}</Text>
                  </View>
                ))}
              </View>
            )}
          </Animated.View>

          {/* Standards & Tools Overview Box (if available) */}
          {(item.standardsRef?.length || item.toolsUsed?.length || item.cveExamples?.length) ? (
            <Animated.View
              entering={FadeInDown.duration(260).delay(30)}
              style={[styles.contentCard, { backgroundColor: colors.surface, borderColor: colors.cardBorder }]}
            >
              <View style={styles.cardHeaderRow}>
                <View style={[styles.cardIconWrap, { backgroundColor: '#00E5FF14' }]}>
                  <Feather name="shield" size={16} color={COLORS.cyan} />
                </View>
                <Text style={[styles.cardSectionTitle, { color: colors.textPrimary }]}>
                  Referensi Faktual & Lingkungan Uji
                </Text>
              </View>

              {/* Standards References */}
              {item.standardsRef && item.standardsRef.length > 0 && (
                <View style={styles.metaSection}>
                  <Text style={[styles.metaLabel, { color: colors.textMuted }]}>STANDAR TEKNIS:</Text>
                  <View style={styles.chipsRow}>
                    {item.standardsRef.map((ref) => (
                      <View key={ref} style={[styles.specChip, { borderColor: COLORS.cyan + '44', backgroundColor: COLORS.cyan + '0C' }]}>
                        <Feather name="bookmark" size={11} color={COLORS.cyan} />
                        <Text style={[styles.specChipText, { color: COLORS.cyan }]}>{ref}</Text>
                      </View>
                    ))}
                  </View>
                </View>
              )}

              {/* Tools Used */}
              {item.toolsUsed && item.toolsUsed.length > 0 && (
                <View style={styles.metaSection}>
                  <Text style={[styles.metaLabel, { color: colors.textMuted }]}>TOOLS & LINGKUNGAN LAB:</Text>
                  <View style={styles.chipsRow}>
                    {item.toolsUsed.map((tool) => (
                      <View key={tool} style={[styles.toolChip, { borderColor: colors.cardBorder, backgroundColor: colors.background }]}>
                        <Feather name="terminal" size={11} color={colors.textSecondary} />
                        <Text style={[styles.toolChipText, { color: colors.textPrimary }]}>{tool}</Text>
                      </View>
                    ))}
                  </View>
                </View>
              )}

              {/* CVE Examples */}
              {item.cveExamples && item.cveExamples.length > 0 && (
                <View style={styles.metaSection}>
                  <Text style={[styles.metaLabel, { color: colors.textMuted }]}>KASUS CVE NYATA:</Text>
                  <View style={styles.chipsRow}>
                    {item.cveExamples.map((cve) => (
                      <View key={cve} style={[styles.cveChip, { borderColor: COLORS.danger + '44', backgroundColor: COLORS.danger + '0E' }]}>
                        <Feather name="alert-triangle" size={11} color={COLORS.danger} />
                        <Text style={[styles.cveChipText, { color: COLORS.danger }]}>{cve}</Text>
                      </View>
                    ))}
                  </View>
                </View>
              )}
            </Animated.View>
          ) : null}

          {/* Learning Objective Box */}
          <Animated.View
            entering={FadeInDown.duration(260).delay(40)}
            style={[styles.contentCard, { backgroundColor: colors.surface, borderColor: colors.cardBorder }]}
          >
            <View style={styles.cardHeaderRow}>
              <View style={[styles.cardIconWrap, { backgroundColor: '#00E5FF14' }]}>
                <Feather name="target" size={16} color={COLORS.cyan} />
              </View>
              <Text style={[styles.cardSectionTitle, { color: colors.textPrimary }]}>
                {t('learningObjective')}
              </Text>
            </View>
            <Text style={[styles.objectiveText, { color: colors.textSecondary }]}>{item.objective}</Text>
          </Animated.View>

          {/* Content Sections - Uniform Card Wrappers with Section Numbers */}
          {item.sections.map((section, sIndex) => (
            <Animated.View
              key={section.title}
              entering={FadeInDown.duration(260).delay(70 + sIndex * 40)}
              style={[
                styles.contentCard,
                { backgroundColor: colors.surface, borderColor: colors.cardBorder },
                Platform.OS === 'web' && {
                  // @ts-ignore
                  transition: 'border-color 0.18s ease',
                },
              ]}
            >
              <View style={styles.cardHeaderRow}>
                <View style={[styles.cardIconWrap, { backgroundColor: '#00E5FF14' }]}>
                  <Text style={styles.sectionNumberText}>{String(sIndex + 1).padStart(2, '0')}</Text>
                </View>
                <Text style={[styles.cardSectionTitle, { color: colors.textPrimary }]}>{section.title}</Text>
              </View>
              {section.paragraphs.map((paragraph, pIndex) => (
                <Text
                  key={`${section.title}-${pIndex}`}
                  style={[styles.paragraph, { color: colors.textSecondary }]}
                >
                  {paragraph}
                </Text>
              ))}
            </Animated.View>
          ))}

          {/* Practice Task Box */}
          <Animated.View
            entering={FadeInDown.duration(260).delay(170)}
            style={[styles.contentCard, { backgroundColor: colors.surface, borderColor: colors.cardBorder }]}
          >
            <View style={styles.cardHeaderRow}>
              <View style={[styles.cardIconWrap, { backgroundColor: '#00E5FF14' }]}>
                <Feather name="terminal" size={16} color={COLORS.cyan} />
              </View>
              <Text style={[styles.cardSectionTitle, { color: colors.textPrimary }]}>{t('tryItSafely')}</Text>
            </View>
            <Text style={[styles.practiceText, { color: colors.textSecondary }]}>{item.practice}</Text>

            <MicroPressable
              haptic
              hapticType="selection"
              onPress={onToggleExercise}
              style={[
                styles.checkboxRow,
                { borderColor: colors.cardBorder, backgroundColor: colors.background },
                exerciseCompleted && { backgroundColor: isDark ? '#10B98114' : '#10B98122', borderColor: COLORS.emerald },
              ]}
              hoverStyle={Platform.OS === 'web' ? { borderColor: COLORS.cyan } : undefined}
            >
              <View
                style={[
                  styles.checkbox,
                  { borderColor: exerciseCompleted ? COLORS.emerald : colors.cardBorder },
                  exerciseCompleted && { backgroundColor: COLORS.emerald },
                ]}
              >
                {exerciseCompleted && <Feather name="check" size={13} color={COLORS.background} />}
              </View>
              <Text style={[styles.checkboxLabel, { color: colors.textPrimary }]}>
                {exerciseCompleted ? t('exerciseComplete') : t('markExerciseComplete')}
              </Text>
              {savingPractice && <ActivityIndicator size="small" color={COLORS.cyan} />}
            </MicroPressable>
          </Animated.View>

          {/* Quick Quiz Section Box */}
          <Animated.View
            entering={FadeInDown.duration(260).delay(210)}
            style={[styles.contentCard, { backgroundColor: colors.surface, borderColor: colors.cardBorder }]}
          >
            <View style={styles.cardHeaderRow}>
              <View style={[styles.cardIconWrap, { backgroundColor: '#00E5FF14' }]}>
                <Feather name="help-circle" size={16} color={COLORS.cyan} />
              </View>
              <Text style={[styles.cardSectionTitle, { color: colors.textPrimary }]}>{t('quizTitle')}</Text>
            </View>
            <Text style={[styles.quizQuestion, { color: colors.textPrimary }]}>{item.quiz.question}</Text>

            <View style={styles.quizOptions}>
              {item.quiz.options.map((option, optIndex) => {
                const isSelected = selectedAnswer === optIndex;
                const isCorrect = answerFeedback === 'correct' && optIndex === item.quiz.correctOptionIndex;
                const isWrong = answerFeedback === 'retry' && isSelected && optIndex !== item.quiz.correctOptionIndex;

                return (
                  <MicroPressable
                    key={optIndex}
                    haptic
                    hapticType="selection"
                    style={[
                      styles.quizOption,
                      { borderColor: isSelected ? COLORS.cyan : colors.cardBorder, backgroundColor: colors.background },
                      isCorrect && { borderColor: COLORS.emerald, backgroundColor: '#10B98118' },
                      isWrong && { borderColor: COLORS.danger, backgroundColor: '#EF444418' },
                    ]}
                    hoverStyle={Platform.OS === 'web' ? {
                      borderColor: isSelected ? COLORS.cyan : COLORS.cyan + '66',
                      backgroundColor: isDark ? '#00E5FF0A' : '#00E5FF08',
                    } : undefined}
                    onPress={() => setAnswerState({ itemKey, selectedAnswer: optIndex, feedback: null })}
                  >
                    <View
                      style={[
                        styles.quizRadio,
                        { borderColor: isSelected ? COLORS.cyan : colors.textMuted },
                        isSelected && { backgroundColor: COLORS.cyan },
                      ]}
                    />
                    <Text style={[styles.quizOptionText, { color: colors.textPrimary }]}>{option}</Text>
                  </MicroPressable>
                );
              })}
            </View>

            {answerFeedback === 'correct' || quizPassed ? (
              <View style={[styles.feedbackBox, { backgroundColor: '#10B98118', borderColor: COLORS.emerald }]}>
                <Feather name="check" size={16} color={COLORS.emerald} />
                <Text style={[styles.feedbackText, { color: COLORS.emerald }]}>
                  {t('quizCorrect')} {item.quiz.explanation}
                </Text>
              </View>
            ) : answerFeedback === 'retry' ? (
              <View style={[styles.feedbackBox, { backgroundColor: '#EF444418', borderColor: COLORS.danger }]}>
                <Feather name="alert-circle" size={16} color={COLORS.danger} />
                <Text style={[styles.feedbackText, { color: COLORS.danger }]}>{t('quizTryAgain')}</Text>
              </View>
            ) : null}

            <MicroPressable
              haptic
              hapticType="medium"
              style={[styles.quizSubmit, { backgroundColor: COLORS.cyan }]}
              hoverStyle={Platform.OS === 'web' ? { backgroundColor: '#1AECFF', boxShadow: '0 4px 14px rgba(0, 229, 255, 0.35)' } as any : undefined}
              onPress={onSubmitAnswer}
              disabled={selectedAnswer === null || savingQuiz}
            >
              {savingQuiz ? (
                <ActivityIndicator size="small" color={COLORS.background} />
              ) : (
                <Text style={styles.quizSubmitText}>{t('checkAnswer')}</Text>
              )}
            </MicroPressable>
          </Animated.View>

          {/* Mark As Read Button */}
          <MicroPressable
            haptic
            hapticType="medium"
            scaleDownTo={0.985}
            style={[
              styles.completeButton,
              { backgroundColor: completed ? '#10B9811C' : COLORS.cyan, borderColor: completed ? COLORS.emerald : COLORS.cyan },
            ]}
            hoverStyle={Platform.OS === 'web' ? (completed
              ? { backgroundColor: '#10B9812A' }
              : { backgroundColor: '#1AECFF', boxShadow: '0 6px 20px rgba(0, 229, 255, 0.4)' } as any)
            : undefined}
            onPress={onToggleCompletion}
            disabled={saving}
          >
            {saving ? (
              <ActivityIndicator size="small" color={completed ? COLORS.emerald : COLORS.background} />
            ) : (
              <>
                <Feather
                  name={completed ? 'check-circle' : 'circle'}
                  size={18}
                  color={completed ? COLORS.emerald : COLORS.background}
                />
                <Text
                  style={[
                    styles.completeButtonText,
                    { color: completed ? COLORS.emerald : COLORS.background },
                  ]}
                >
                  {completed ? t('moduleRead') : t('markAsRead')}
                </Text>
              </>
            )}
          </MicroPressable>

          {(hasPendingSync || (saveNotice.itemKey === itemKey && (saveNotice.savedLocally || saveNotice.failed))) && (
            <View style={styles.feedbackBox}>
              <Feather
                name={saveNotice.itemKey === itemKey && saveNotice.failed ? 'alert-circle' : 'cloud-off'}
                size={15}
                color={saveNotice.itemKey === itemKey && saveNotice.failed ? COLORS.warning : colors.textMuted}
              />
              <Text style={[styles.feedbackText, { color: colors.textSecondary }]}>
                {saveNotice.itemKey === itemKey && saveNotice.failed ? t('sync_error') : t('progressSavedLocally')}
              </Text>
            </View>
          )}

          {/* Next Module Shortcut Card */}
          {nextModule && (
            <MicroPressable
              haptic
              hapticType="light"
              style={[styles.nextCard, { backgroundColor: colors.surface, borderColor: colors.cardBorder }]}
              hoverStyle={Platform.OS === 'web' ? {
                borderColor: COLORS.cyan,
                backgroundColor: isDark ? '#00E5FF0C' : '#00E5FF10',
                transform: [{ translateX: 4 }],
              } as any : undefined}
              onPress={() => router.replace(`/learning/${validFocus}/${nextModule.id}` as any)}
            >
              <View style={{ flex: 1 }}>
                <Text style={styles.nextEyebrow}>{t('nextModule')}</Text>
                <Text style={[styles.nextTitle, { color: colors.textPrimary }]} numberOfLines={1}>
                  {nextModule.title}
                </Text>
              </View>
              <Feather name="arrow-right" size={20} color={COLORS.cyan} />
            </MicroPressable>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { paddingHorizontal: 16, paddingBottom: 60 },
  shell: {
    width: '100%',
    maxWidth: 760,
    alignSelf: 'center',
  },
  topbar: {
    height: 56,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderBottomWidth: 1,
    marginBottom: 16,
    paddingVertical: 8,
  },
  backIcon: {
    width: 38,
    height: 38,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    ...(Platform.OS === 'web' ? { cursor: 'pointer' as any } : {}),
  },
  breadcrumb: { flex: 1, marginHorizontal: 12 },
  focusLabel: { fontSize: 13, fontWeight: '700' },
  breadcrumbLabel: { fontSize: 11, letterSpacing: 0.5 },
  completedPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
  },
  completedPillText: {
    color: COLORS.emerald,
    fontSize: 11,
    fontWeight: '700',
  },
  heroCard: {
    borderWidth: 1,
    borderRadius: 18,
    padding: 20,
    marginBottom: 14,
  },
  moduleBadgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  badgesLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flexWrap: 'wrap',
  },
  moduleBadge: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  moduleBadgeText: { color: COLORS.cyan, fontSize: 11, fontWeight: '800', fontFamily: 'SpaceMono' },
  diffBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 7,
    borderWidth: 1,
  },
  diffBadgeText: { fontSize: 10, fontWeight: '800', letterSpacing: 0.4 },
  readingTime: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  readingTimeText: { fontSize: 12, fontFamily: 'SpaceMono' },
  title: { fontSize: 22, fontWeight: '800', letterSpacing: -0.3, marginBottom: 8, lineHeight: 28 },
  summary: { fontSize: 14, lineHeight: 22 },
  tagsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: 14,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#21262D44',
  },
  tagPill: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    borderWidth: 1,
  },
  tagText: { fontSize: 11, fontWeight: '600', fontFamily: 'SpaceMono' },
  metaSection: { marginTop: 10 },
  metaLabel: { fontSize: 10, fontWeight: '800', letterSpacing: 0.8, marginBottom: 6 },
  chipsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  specChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    borderWidth: 1,
  },
  specChipText: { fontSize: 11, fontWeight: '700', fontFamily: 'SpaceMono' },
  toolChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    borderWidth: 1,
  },
  toolChipText: { fontSize: 11, fontWeight: '600' },
  cveChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    borderWidth: 1,
  },
  cveChipText: { fontSize: 11, fontWeight: '800', fontFamily: 'SpaceMono' },
  contentCard: {
    borderWidth: 1,
    borderRadius: 16,
    padding: 18,
    marginBottom: 14,
  },
  cardHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 12,
  },
  cardIconWrap: {
    width: 34,
    height: 34,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sectionNumberText: { fontSize: 13, fontWeight: '800', color: COLORS.cyan, fontFamily: 'SpaceMono' },
  cardSectionTitle: { fontSize: 15, fontWeight: '700', letterSpacing: -0.1 },
  objectiveText: { fontSize: 13, lineHeight: 21 },
  paragraph: { fontSize: 13, lineHeight: 22, marginBottom: 10 },
  practiceText: { fontSize: 13, lineHeight: 21, marginBottom: 14 },
  checkboxRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    ...(Platform.OS === 'web' ? { cursor: 'pointer' as any } : {}),
  },
  checkbox: { width: 22, height: 22, borderRadius: 6, borderWidth: 1.5, alignItems: 'center', justifyContent: 'center' },
  checkboxLabel: { flex: 1, fontSize: 13, fontWeight: '600' },
  quizQuestion: { fontSize: 14, fontWeight: '600', lineHeight: 21, marginBottom: 14 },
  quizOptions: { gap: 8, marginBottom: 14 },
  quizOption: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 14,
    borderRadius: 12,
    borderWidth: 1.5,
    ...(Platform.OS === 'web' ? {
      cursor: 'pointer' as any,
      transition: 'all 0.18s ease' as any,
    } : {}),
  },
  quizRadio: { width: 16, height: 16, borderRadius: 8, borderWidth: 1.5 },
  quizOptionText: { flex: 1, fontSize: 13, lineHeight: 19 },
  feedbackBox: { flexDirection: 'row', alignItems: 'center', gap: 8, padding: 12, borderRadius: 10, borderWidth: 1, marginBottom: 14 },
  feedbackText: { flex: 1, fontSize: 12, lineHeight: 18 },
  quizSubmit: {
    height: 46,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    ...(Platform.OS === 'web' ? {
      cursor: 'pointer' as any,
      transition: 'all 0.18s ease' as any,
    } : {}),
  },
  quizSubmitText: { color: COLORS.background, fontWeight: '800', fontSize: 13 },
  completeButton: {
    height: 52,
    borderRadius: 14,
    borderWidth: 1.5,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    marginTop: 4,
    marginBottom: 14,
    ...(Platform.OS === 'web' ? {
      cursor: 'pointer' as any,
      transition: 'all 0.2s ease' as any,
    } : {}),
  },
  completeButtonText: { fontSize: 14, fontWeight: '800' },
  nextCard: {
    padding: 18,
    borderRadius: 16,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    ...(Platform.OS === 'web' ? {
      cursor: 'pointer' as any,
      transition: 'all 0.2s ease' as any,
    } : {}),
  },
  nextEyebrow: { color: COLORS.cyan, fontSize: 10, fontWeight: '800', letterSpacing: 1 },
  nextTitle: { fontSize: 14, fontWeight: '700', marginTop: 4 },
  notFound: { alignItems: 'center', justifyContent: 'center', padding: 24, gap: 12 },
  notFoundTitle: { fontSize: 16, fontWeight: '700' },
  backButton: { paddingHorizontal: 18, paddingVertical: 10, borderRadius: 10, backgroundColor: COLORS.cyan },
  backButtonText: { color: COLORS.background, fontWeight: '700', fontSize: 13 },
});
