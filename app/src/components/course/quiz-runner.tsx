import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { ThemedText } from '@/components/themed-text';
import { Card } from '@/components/ui/primitives';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import type { LessonQuizResult } from '@/mock/api';
import type { QuizQuestion } from '@/mock/types';

interface QuizRunnerProps {
  questions: QuizQuestion[];
  passPercent: number;
  bestPercent: number | null;
  onSubmit: (answers: { questionId: number; choice: number | null }[]) => Promise<LessonQuizResult>;
  // Shown under the result (e.g. the "Next lesson" button).
  renderAfterResult: (passed: boolean) => React.ReactNode;
}

// Same look as the topic quizzes: pick answers, submit, then a result card
// with an explanation for every question. Retries are always allowed and the
// server keeps the best score.
export function QuizRunner({ questions, passPercent, bestPercent, onSubmit, renderAfterResult }: QuizRunnerProps) {
  const { t, i18n } = useTranslation();
  const theme = useTheme();
  const isAr = i18n.language === 'ar';
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [outcome, setOutcome] = useState<LessonQuizResult | null>(null);
  const [isBusy, setIsBusy] = useState(false);

  const answered = Object.keys(answers).length;
  const canSubmit = !isBusy && answered === questions.length;

  async function submit() {
    setIsBusy(true);
    try {
      setOutcome(await onSubmit(questions.map((q) => ({ questionId: q.id, choice: answers[q.id] ?? null }))));
    } finally {
      setIsBusy(false);
    }
  }

  function retry() {
    setAnswers({});
    setOutcome(null);
  }

  if (outcome) {
    const { result, review } = outcome;
    return (
      <>
        <Card>
          <ThemedText type="subtitle" style={{ color: result.passed ? theme.primary : theme.text }}>
            {result.percent}%
          </ThemedText>
          <ThemedText type="smallBold">
            {result.passed ? t('study.passed') : t('study.failed', { percent: result.passPercent })}
          </ThemedText>
          <ThemedText type="small" themeColor="textSecondary">
            {t('study.scoreLine', { score: result.score, total: result.total })}
          </ThemedText>
          <Pressable
            onPress={retry}
            accessibilityRole="button"
            style={[styles.secondaryButton, { backgroundColor: theme.backgroundSelected }]}>
            <ThemedText type="smallBold">{t('study.tryAgain')}</ThemedText>
          </Pressable>
          {renderAfterResult(result.passed)}
        </Card>

        <ThemedText type="smallBold">{t('study.review')}</ThemedText>
        {questions.map((question, index) => {
          const item = review.find((row) => row.questionId === question.id);
          if (!item) return null;
          const chosen = item.chosen === null ? null : question.options[item.chosen];
          const correct = question.options[item.correctIndex];
          const explanation = isAr ? item.explanationAr : item.explanationEn;
          return (
            <Card key={question.id}>
              <ThemedText type="small" themeColor="textSecondary">
                {t('study.questionNumber', { number: index + 1, total: questions.length })} ·{' '}
                {item.correct ? `✓ ${t('study.correct')}` : `✗ ${t('study.incorrect')}`}
              </ThemedText>
              <ThemedText type="smallBold">{isAr ? question.questionAr : question.questionEn}</ThemedText>
              <ThemedText type="small">
                {t('study.yourAnswer', { answer: chosen ? (isAr ? chosen.ar : chosen.en) : t('study.noAnswer') })}
              </ThemedText>
              {!item.correct && correct ? (
                <ThemedText type="small" style={{ color: theme.primary }}>
                  {t('study.correctAnswer', { answer: isAr ? correct.ar : correct.en })}
                </ThemedText>
              ) : null}
              {explanation ? (
                <ThemedText type="small" themeColor="textSecondary">
                  {explanation}
                </ThemedText>
              ) : null}
            </Card>
          );
        })}
      </>
    );
  }

  return (
    <>
      <Card>
        <ThemedText type="small">{t('course.quizIntro', { count: questions.length, percent: passPercent })}</ThemedText>
        {bestPercent !== null ? (
          <ThemedText type="small">{t('study.bestScore', { percent: bestPercent })}</ThemedText>
        ) : null}
        <ThemedText type="small" themeColor="textSecondary">
          {t('study.answered', { done: answered, total: questions.length })}
        </ThemedText>
      </Card>

      {questions.map((question, index) => (
        <Card key={question.id}>
          <ThemedText type="small" themeColor="textSecondary">
            {t('study.questionNumber', { number: index + 1, total: questions.length })}
          </ThemedText>
          <ThemedText type="smallBold">{isAr ? question.questionAr : question.questionEn}</ThemedText>
          <View accessibilityRole="radiogroup" style={styles.options}>
            {question.options.map((option, optionIndex) => {
              const selected = answers[question.id] === optionIndex;
              return (
                <Pressable
                  key={optionIndex}
                  onPress={() => setAnswers((prev) => ({ ...prev, [question.id]: optionIndex }))}
                  accessibilityRole="radio"
                  accessibilityState={{ checked: selected }}
                  style={[
                    styles.option,
                    {
                      borderColor: selected ? theme.primary : theme.backgroundSelected,
                      backgroundColor: selected ? theme.primarySurface : theme.background,
                    },
                  ]}>
                  <View style={[styles.radio, { borderColor: theme.primary }]}>
                    {selected ? <View style={[styles.radioDot, { backgroundColor: theme.primary }]} /> : null}
                  </View>
                  <ThemedText style={styles.optionText}>{isAr ? option.ar : option.en}</ThemedText>
                </Pressable>
              );
            })}
          </View>
        </Card>
      ))}

      {answered < questions.length ? (
        <ThemedText type="small" themeColor="textSecondary">
          {t('study.answerAll')}
        </ThemedText>
      ) : null}
      <Pressable
        disabled={!canSubmit}
        onPress={() => void submit()}
        accessibilityRole="button"
        style={[styles.primaryButton, { backgroundColor: theme.primary, opacity: canSubmit ? 1 : 0.5 }]}>
        <ThemedText type="smallBold" style={{ color: theme.onPrimary }}>
          {t('study.submit')}
        </ThemedText>
      </Pressable>
    </>
  );
}

const styles = StyleSheet.create({
  primaryButton: {
    borderRadius: Spacing.two,
    paddingVertical: Spacing.two,
    alignItems: 'center',
    minHeight: 44,
    justifyContent: 'center',
  },
  secondaryButton: {
    borderRadius: Spacing.two,
    paddingVertical: Spacing.two,
    paddingHorizontal: Spacing.four,
    minHeight: 44,
    justifyContent: 'center',
    alignSelf: 'flex-start',
  },
  options: { gap: Spacing.two },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
    borderWidth: 1,
    borderRadius: Spacing.two,
    padding: Spacing.two,
    minHeight: 44,
  },
  radio: { width: 20, height: 20, borderRadius: 10, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
  radioDot: { width: 10, height: 10, borderRadius: 5 },
  optionText: { flex: 1 },
});
