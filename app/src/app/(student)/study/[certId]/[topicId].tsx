import { Link, useLocalSearchParams, type Href } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { ExternalLink } from '@/components/external-link';
import { ThemedText } from '@/components/themed-text';
import { Badge, Card } from '@/components/ui/primitives';
import { Screen } from '@/components/ui/screen';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { getMyCertDetail, getTopicQuiz, submitTopicQuiz, type QuizSubmission } from '@/mock/api';
import type { CertTopic, QuizQuestion } from '@/mock/types';

// One study topic, in three steps on the same page:
//   lesson  -> our own short summary + link to the provider's free training
//   quiz    -> original practice questions (timed for the practice exam)
//   result  -> score, pass/fail and an explanation for every question
// The server grades the answers and ticks the topic when the quiz is passed.
type Mode = 'lesson' | 'quiz' | 'result';

// Shown before the quiz is loaded; must match QUIZ_PASS_PERCENT on the server.
const PASS_PERCENT = 70;

function formatTime(totalSeconds: number): string {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}:${seconds.toString().padStart(2, '0')}`;
}

export default function StudyTopicScreen() {
  const { certId, topicId } = useLocalSearchParams<{ certId: string; topicId: string }>();
  // "Next lesson" opens this same screen with a different topicId. The key
  // makes React start the new lesson fresh (lesson view, no old answers).
  return <StudyTopic key={`${certId}-${topicId}`} certificationId={Number(certId)} topicId={Number(topicId)} />;
}

function StudyTopic({ certificationId, topicId }: { certificationId: number; topicId: number }) {
  const { t, i18n } = useTranslation();
  const theme = useTheme();
  const isAr = i18n.language === 'ar';

  // All topics of this certification (needed to find the next lesson).
  const [topics, setTopics] = useState<CertTopic[]>([]);
  const [mode, setMode] = useState<Mode>('lesson');
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [secondsLeft, setSecondsLeft] = useState<number | null>(null);
  const [submission, setSubmission] = useState<QuizSubmission | null>(null);
  const [isBusy, setIsBusy] = useState(false);
  // Guards against submitting twice (e.g. the timer ends while pressing Submit).
  const submittedRef = useRef(false);

  useEffect(() => {
    getMyCertDetail(certificationId).then((detail) => setTopics(detail.topics));
  }, [certificationId, topicId]);

  async function startQuiz() {
    setIsBusy(true);
    try {
      const quiz = await getTopicQuiz(certificationId, topicId);
      setQuestions(quiz.questions);
      setAnswers({});
      setSubmission(null);
      submittedRef.current = false;
      setSecondsLeft(quiz.topic.timeLimitMinutes ? quiz.topic.timeLimitMinutes * 60 : null);
      setMode('quiz');
    } finally {
      setIsBusy(false);
    }
  }

  const submit = useCallback(async () => {
    if (submittedRef.current) return;
    submittedRef.current = true;
    setIsBusy(true);
    try {
      const result = await submitTopicQuiz(
        certificationId,
        topicId,
        questions.map((q) => ({ questionId: q.id, choice: answers[q.id] ?? null })),
      );
      setSubmission(result);
      setTopics(result.detail.topics);
      setSecondsLeft(null);
      setMode('result');
    } catch {
      submittedRef.current = false; // let the student try again after a network error
    } finally {
      setIsBusy(false);
    }
  }, [answers, certificationId, questions, topicId]);

  // Always points at the latest submit (with the latest answers), so the
  // countdown below does not restart every time an answer is picked.
  const submitRef = useRef(submit);
  useEffect(() => {
    submitRef.current = submit;
  }, [submit]);

  // Practice-exam countdown, one tick per second. When it reaches 0 the
  // answers so far are sent; unanswered questions count as wrong.
  useEffect(() => {
    if (mode !== 'quiz' || secondsLeft === null) return undefined;
    const timer = setTimeout(() => {
      if (secondsLeft <= 1) {
        setSecondsLeft(0);
        void submitRef.current();
      } else {
        setSecondsLeft(secondsLeft - 1);
      }
    }, 1000);
    return () => clearTimeout(timer);
  }, [mode, secondsLeft]);

  const backTo = `/(student)/catalogue/${certificationId}`;
  const topic = topics.find((row) => row.id === topicId) ?? null;
  // The next topic (in checklist order) that has a lesson/quiz — after the
  // last lesson this is the practice exam; after the exam there is none.
  const nextTopic =
    topic === null
      ? null
      : ([...topics]
          .sort((a, b) => a.order - b.order)
          .find((row) => row.order > topic.order && row.hasQuiz) ?? null);

  // primary: a filled green button (after a quiz); otherwise a quieter grey
  // one, so it does not compete with "Start quiz" on the lesson page.
  function renderNextButton(primary: boolean) {
    const background = primary ? theme.primary : theme.backgroundSelected;
    // Flattened into one object on purpose: on web, a <Link asChild> child must
    // not receive an array of styles (expo-router throws an error for that).
    const buttonStyle = StyleSheet.flatten([styles.nextButton, { backgroundColor: background }]);
    const color = primary ? theme.onPrimary : theme.text;
    const arrow = isAr ? '‹' : '›';
    if (!nextTopic) {
      return (
        <Link href={backTo as Href} asChild>
          <Pressable accessibilityRole="link" style={buttonStyle}>
            <ThemedText type="smallBold" style={{ color }}>
              {t('study.backToChecklist')}
            </ThemedText>
          </Pressable>
        </Link>
      );
    }
    return (
      <Link
        href={{
          pathname: '/(student)/study/[certId]/[topicId]',
          params: { certId: certificationId, topicId: nextTopic.id },
        }}
        asChild>
        <Pressable accessibilityRole="link" style={buttonStyle}>
          <ThemedText type="smallBold" style={{ color }}>
            {nextTopic.timeLimitMinutes ? t('study.nextExam') : t('study.nextLesson')} {arrow}
          </ThemedText>
          <ThemedText type="small" style={{ color }}>
            {isAr ? nextTopic.titleAr : nextTopic.titleEn}
          </ThemedText>
        </Pressable>
      </Link>
    );
  }

  if (!topic) {
    return <Screen backTo={backTo} />;
  }

  const title = isAr ? topic.titleAr : topic.titleEn;
  // The earlier quiz that must be passed before this one opens (null = open).
  const lockedBy = topic.quizLocked ? (topics.find((row) => row.id === topic.lockedByTopicId) ?? null) : null;
  const isExam = topic.timeLimitMinutes !== null;
  const answeredCount = Object.keys(answers).length;

  return (
    // key={mode}: a fresh page (scrolled to the top) for each step.
    <Screen key={mode} backTo={backTo} title={title}>
      {mode === 'lesson' ? (
        <>
          {topic.done ? <Badge label={t('study.topicTicked')} tone="primary" /> : null}
          <Card>
            <ThemedText type="smallBold">{isExam ? t('study.aboutExam') : t('study.lesson')}</ThemedText>
            <ThemedText>{isAr ? topic.summaryAr : topic.summaryEn}</ThemedText>
          </Card>

          {topic.learnUrl ? (
            <Card>
              <ThemedText type="smallBold">{t('study.officialTraining')}</ThemedText>
              <ThemedText type="small" themeColor="textSecondary">
                {t('study.officialTrainingHint')}
              </ThemedText>
              <ExternalLink href={topic.learnUrl as `https://${string}`}>
                <ThemedText type="linkPrimary">{t('study.openOfficialTraining')}</ThemedText>
              </ExternalLink>
            </Card>
          ) : null}

          <Card>
            <ThemedText type="smallBold">{isExam ? t('study.practiceExam') : t('study.quiz')}</ThemedText>
            <ThemedText type="small" themeColor="textSecondary">
              {isExam
                ? t('study.examIntro', { count: topic.questionCount, minutes: topic.timeLimitMinutes, percent: PASS_PERCENT })
                : t('study.quizIntro', { count: topic.questionCount, percent: PASS_PERCENT })}
            </ThemedText>
            {topic.bestPercent !== null ? (
              <ThemedText type="small">{t('study.bestScore', { percent: topic.bestPercent })}</ThemedText>
            ) : null}
            {lockedBy ? (
              // The server refuses a locked quiz too; this only explains why.
              <View style={[styles.lockedBox, { backgroundColor: theme.backgroundSelected }]}>
                <ThemedText type="smallBold">🔒 {t('study.lockedTitle')}</ThemedText>
                <ThemedText type="small">
                  {t('study.lockedHint', { title: isAr ? lockedBy.titleAr : lockedBy.titleEn })}
                </ThemedText>
                <Link
                  href={{
                    pathname: '/(student)/study/[certId]/[topicId]',
                    params: { certId: certificationId, topicId: lockedBy.id },
                  }}
                  asChild>
                  <Pressable accessibilityRole="link">
                    <ThemedText type="linkPrimary">
                      {t('study.goToLockedBy')} {isAr ? '‹' : '›'}
                    </ThemedText>
                  </Pressable>
                </Link>
              </View>
            ) : (
              <Pressable
                disabled={isBusy}
                onPress={startQuiz}
                accessibilityRole="button"
                style={[styles.primaryButton, { backgroundColor: theme.primary, opacity: isBusy ? 0.6 : 1 }]}>
                <ThemedText type="smallBold" style={{ color: theme.onPrimary }}>
                  {isExam ? t('study.startExam') : t('study.startQuiz')}
                </ThemedText>
              </Pressable>
            )}
          </Card>

          <ThemedText type="small" themeColor="textSecondary">
            {t('study.disclaimer')}
          </ThemedText>

          {renderNextButton(false)}
        </>
      ) : null}

      {mode === 'quiz' ? (
        <>
          <Card style={styles.quizHeader}>
            <ThemedText type="small">{t('study.answered', { done: answeredCount, total: questions.length })}</ThemedText>
            {secondsLeft !== null ? (
              <ThemedText
                type="smallBold"
                accessibilityLabel={t('study.timeLeft', { time: formatTime(secondsLeft) })}
                style={{ color: secondsLeft <= 60 ? theme.text : theme.primary }}>
                ⏱ {formatTime(secondsLeft)}
              </ThemedText>
            ) : null}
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

          {answeredCount < questions.length ? (
            <ThemedText type="small" themeColor="textSecondary">
              {t('study.answerAll')}
            </ThemedText>
          ) : null}
          <Pressable
            disabled={isBusy || answeredCount < questions.length}
            onPress={() => void submit()}
            accessibilityRole="button"
            style={[
              styles.primaryButton,
              {
                backgroundColor: theme.primary,
                opacity: isBusy || answeredCount < questions.length ? 0.5 : 1,
              },
            ]}>
            <ThemedText type="smallBold" style={{ color: theme.onPrimary }}>
              {t('study.submit')}
            </ThemedText>
          </Pressable>
        </>
      ) : null}

      {mode === 'result' && submission ? (
        <>
          <Card>
            <ThemedText type="subtitle" style={{ color: submission.result.passed ? theme.primary : theme.text }}>
              {submission.result.percent}%
            </ThemedText>
            <ThemedText type="smallBold">
              {submission.result.passed ? t('study.passed') : t('study.failed', { percent: submission.result.passPercent })}
            </ThemedText>
            <ThemedText type="small" themeColor="textSecondary">
              {t('study.scoreLine', { score: submission.result.score, total: submission.result.total })}
            </ThemedText>
            {submission.result.passed ? (
              <ThemedText type="small">{t('study.passedHint')}</ThemedText>
            ) : null}
            <View style={styles.resultActions}>
              <Pressable
                disabled={isBusy}
                onPress={startQuiz}
                accessibilityRole="button"
                style={[styles.secondaryButton, { backgroundColor: theme.backgroundSelected }]}>
                <ThemedText type="smallBold">{t('study.tryAgain')}</ThemedText>
              </Pressable>
              <Pressable
                onPress={() => setMode('lesson')}
                accessibilityRole="button"
                style={[styles.secondaryButton, { backgroundColor: theme.backgroundSelected }]}>
                <ThemedText type="smallBold">{t('study.backToLesson')}</ThemedText>
              </Pressable>
            </View>
            {renderNextButton(true)}
          </Card>

          <ThemedText type="smallBold">{t('study.review')}</ThemedText>
          {questions.map((question, index) => {
            const item = submission.review.find((row) => row.questionId === question.id);
            if (!item) return null;
            const chosen = item.chosen === null ? null : question.options[item.chosen];
            const correct = question.options[item.correctIndex];
            return (
              <Card key={question.id}>
                <ThemedText type="small" themeColor="textSecondary">
                  {t('study.questionNumber', { number: index + 1, total: questions.length })} ·{' '}
                  {item.correct ? `✓ ${t('study.correct')}` : `✗ ${t('study.incorrect')}`}
                </ThemedText>
                <ThemedText type="smallBold">{isAr ? question.questionAr : question.questionEn}</ThemedText>
                <ThemedText type="small">
                  {t('study.yourAnswer', {
                    answer: chosen ? (isAr ? chosen.ar : chosen.en) : t('study.noAnswer'),
                  })}
                </ThemedText>
                {!item.correct && correct ? (
                  <ThemedText type="small" style={{ color: theme.primary }}>
                    {t('study.correctAnswer', { answer: isAr ? correct.ar : correct.en })}
                  </ThemedText>
                ) : null}
                {(isAr ? item.explanationAr : item.explanationEn) ? (
                  <ThemedText type="small" themeColor="textSecondary">
                    {isAr ? item.explanationAr : item.explanationEn}
                  </ThemedText>
                ) : null}
              </Card>
            );
          })}
        </>
      ) : null}
    </Screen>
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
  },
  quizHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  lockedBox: { borderRadius: Spacing.two, padding: Spacing.three, gap: Spacing.one },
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
  radio: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioDot: { width: 10, height: 10, borderRadius: 5 },
  optionText: { flex: 1 },
  resultActions: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.two },
  nextButton: {
    borderRadius: Spacing.two,
    paddingVertical: Spacing.two,
    paddingHorizontal: Spacing.three,
    alignItems: 'center',
    minHeight: 44,
    justifyContent: 'center',
  },
});
