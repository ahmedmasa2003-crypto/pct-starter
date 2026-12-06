import { Link, useLocalSearchParams, type Href } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { Platform, Pressable, StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { VideoPlayer } from '@/components/course/video-player';
import { youtubeId } from '@/components/course/youtube';
import { QuizRunner } from '@/components/course/quiz-runner';
import { ExternalLink } from '@/components/external-link';
import { ThemedText } from '@/components/themed-text';
import { Badge, Card } from '@/components/ui/primitives';
import { Screen } from '@/components/ui/screen';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import {
  completeLesson,
  getCourse,
  getLesson,
  submitLessonQuiz,
  type Course,
  type LessonPayload,
  type LessonUpdate,
} from '@/mock/api';

// Must match MIN_VIDEO_WATCH_PERCENT on the server.
const MIN_WATCH_PERCENT = 90;

export default function LessonScreen() {
  const { certId, lessonId } = useLocalSearchParams<{ certId: string; lessonId: string }>();
  // "key": opening the next lesson starts it fresh (no old answers / slide).
  return <Lesson key={`${certId}-${lessonId}`} certificationId={Number(certId)} lessonId={Number(lessonId)} />;
}

function Lesson({ certificationId, lessonId }: { certificationId: number; lessonId: number }) {
  const { t, i18n } = useTranslation();
  const isAr = i18n.language === 'ar';
  const [payload, setPayload] = useState<LessonPayload | null>(null);
  const [course, setCourse] = useState<Course | null>(null);
  const [isDone, setIsDone] = useState(false);
  const [courseSent, setCourseSent] = useState(false);

  useEffect(() => {
    getLesson(certificationId, lessonId).then((p) => {
      setPayload(p);
      setIsDone(p.lesson.completed);
    });
    getCourse(certificationId).then(setCourse);
  }, [certificationId, lessonId]);

  const onUpdate = useCallback((update: LessonUpdate, passed = true) => {
    setCourse(update.course);
    if (passed) setIsDone(true);
    if (update.status === 'pending_review') setCourseSent(true);
  }, []);

  const backTo = `/(student)/course/${certificationId}`;
  if (!payload) return <Screen backTo={backTo} />;
  const { lesson } = payload;

  // The lesson that follows this one in the course (it is open once this one is done).
  const flat = (course?.chapters ?? []).flatMap((chapter) => chapter.lessons);
  const index = flat.findIndex((l) => l.id === lessonId);
  const next = index >= 0 ? (flat[index + 1] ?? null) : null;

  const nextButton = (primary: boolean) => (
    <NextButton
      certificationId={certificationId}
      next={next && !next.locked ? next : null}
      primary={primary}
      isAr={isAr}
      courseSent={courseSent}
    />
  );

  return (
    <Screen backTo={backTo} title={isAr ? lesson.titleAr : lesson.titleEn}>
      <View style={styles.badges}>
        <Badge label={t(`course.type.${lesson.type}`)} tone="primary" />
        <Badge label={t('course.minutes', { count: lesson.durationMinutes })} />
        {isDone ? <Badge label={`✓ ${t('course.done')}`} tone="primary" /> : null}
      </View>

      {lesson.type === 'video' ? (
        <VideoLesson
          videoUrl={lesson.videoUrl}
          title={isAr ? lesson.titleAr : lesson.titleEn}
          isDone={isDone}
          onFinish={async (watchedPercent) =>
            onUpdate(await completeLesson(certificationId, lessonId, { watchedPercent }))
          }
        />
      ) : null}

      {lesson.type === 'slides' && lesson.slides ? (
        <SlidesLesson
          slides={lesson.slides}
          isAr={isAr}
          isDone={isDone}
          onFinish={async () =>
            onUpdate(await completeLesson(certificationId, lessonId, { reachedLastSlide: true }))
          }
        />
      ) : null}

      {lesson.type === 'quiz' ? (
        <QuizRunner
          questions={payload.questions}
          passPercent={payload.passPercent}
          bestPercent={lesson.bestPercent}
          onSubmit={async (answers) => {
            const outcome = await submitLessonQuiz(certificationId, lessonId, answers);
            onUpdate(outcome, outcome.result.passed);
            return outcome;
          }}
          renderAfterResult={(passed) => (passed ? nextButton(true) : null)}
        />
      ) : null}

      {lesson.type !== 'quiz' && isDone ? nextButton(true) : null}

      {lesson.sourceUrl ? (
        <Card>
          <ThemedText type="small" themeColor="textSecondary">
            {t('course.source')}
          </ThemedText>
          <ExternalLink href={lesson.sourceUrl as `https://${string}`}>
            <ThemedText type="linkPrimary">{t('course.openSource')}</ThemedText>
          </ExternalLink>
        </Card>
      ) : null}

      {courseSent ? (
        <Card>
          <ThemedText type="smallBold">{t('course.finishedTitle')}</ThemedText>
          <ThemedText type="small" themeColor="textSecondary">
            {t('course.finishedHint')}
          </ThemedText>
        </Card>
      ) : null}

      <ThemedText type="small" themeColor="textSecondary">
        {t('study.disclaimer')}
      </ThemedText>
    </Screen>
  );
}

function NextButton(props: {
  certificationId: number;
  next: { id: number; titleEn: string; titleAr: string } | null;
  primary: boolean;
  isAr: boolean;
  courseSent: boolean;
}) {
  const { t } = useTranslation();
  const theme = useTheme();
  const { certificationId, next, primary, isAr } = props;
  // Flattened on purpose: a <Link asChild> child must not get a style array on web.
  const style = StyleSheet.flatten([
    styles.button,
    { backgroundColor: primary ? theme.primary : theme.backgroundSelected },
  ]);
  const color = primary ? theme.onPrimary : theme.text;
  const href = (next
    ? `/(student)/course/${certificationId}/lesson/${next.id}`
    : `/(student)/course/${certificationId}`) as Href;
  return (
    <Link href={href} asChild>
      <Pressable accessibilityRole="link" style={style}>
        <ThemedText type="smallBold" style={{ color }}>
          {next ? `${t('course.nextLesson')} ${isAr ? '‹' : '›'}` : t('course.backToCourse')}
        </ThemedText>
        {next ? (
          <ThemedText type="small" style={{ color }}>
            {isAr ? next.titleAr : next.titleEn}
          </ThemedText>
        ) : null}
      </Pressable>
    </Link>
  );
}

interface VideoLessonProps {
  videoUrl: string | null;
  title: string;
  isDone: boolean;
  onFinish: (watchedPercent?: number) => Promise<void>;
}

function VideoLesson({ videoUrl, title, isDone, onFinish }: VideoLessonProps) {
  const { t } = useTranslation();
  const theme = useTheme();
  // Web counts the real watch time, so it starts at 0%. A phone cannot report
  // progress (null), so there the button stays available.
  const [percent, setPercent] = useState<number | null>(Platform.OS === 'web' ? 0 : null);
  const [isBusy, setIsBusy] = useState(false);
  const id = youtubeId(videoUrl);

  // percent === null: the player does not report progress (phones), so the button is open.
  const ready = isDone || percent === null || percent >= MIN_WATCH_PERCENT;
  const enabled = ready && !isBusy && !isDone;

  async function finish(watched: number | null = percent) {
    setIsBusy(true);
    try {
      await onFinish(watched ?? undefined);
    } finally {
      setIsBusy(false);
    }
  }

  // The video reached its end (also by skipping to the end): the lesson is
  // finished by itself, so the Next button appears right away.
  function handleEnded() {
    if (!isDone) void finish(100);
  }

  return (
    <>
      {id ? (
        <VideoPlayer videoId={id} title={title} onProgress={setPercent} onEnded={handleEnded} />
      ) : (
        <Card>
          <ExternalLink href={videoUrl as `https://${string}`}>
            <ThemedText type="linkPrimary">{t('course.openVideo')}</ThemedText>
          </ExternalLink>
        </Card>
      )}
      {id && Platform.OS !== 'web' ? (
        // If the embedded player is blocked, the video can still be opened in YouTube.
        <ExternalLink href={videoUrl as `https://${string}`}>
          <ThemedText type="linkPrimary">{t('course.openVideo')}</ThemedText>
        </ExternalLink>
      ) : null}
      {percent !== null && !isDone ? (
        <ThemedText type="small" themeColor="textSecondary">
          {ready
            ? t('course.watchedEnough', { percent })
            : t('course.watchMore', { percent, required: MIN_WATCH_PERCENT })}
        </ThemedText>
      ) : null}
      {/* Hidden until the video is (almost) watched: at its end the lesson finishes by itself. */}
      {ready || isDone ? (
        <Pressable
          disabled={!enabled}
          onPress={() => void finish()}
          accessibilityRole="button"
          accessibilityState={{ disabled: !enabled }}
          style={[styles.button, { backgroundColor: theme.primary, opacity: enabled ? 1 : 0.5 }]}>
          <ThemedText type="smallBold" style={{ color: theme.onPrimary }}>
            {isDone ? `✓ ${t('course.done')}` : t('course.finishedVideo')}
          </ThemedText>
        </Pressable>
      ) : null}
    </>
  );
}

interface SlidesLessonProps {
  slides: { title: { en: string; ar: string }; body: { en: string; ar: string } }[];
  isAr: boolean;
  isDone: boolean;
  onFinish: () => Promise<void>;
}

function SlidesLesson({ slides, isAr, isDone, onFinish }: SlidesLessonProps) {
  const { t } = useTranslation();
  const theme = useTheme();
  const [index, setIndex] = useState(0);
  const [reachedLast, setReachedLast] = useState(slides.length === 1);
  const [isBusy, setIsBusy] = useState(false);
  const slide = slides[index];
  const isLast = index === slides.length - 1;
  const lang = isAr ? 'ar' : 'en';

  function go(to: number) {
    setIndex(to);
    if (to === slides.length - 1) setReachedLast(true);
  }

  async function finish() {
    setIsBusy(true);
    try {
      await onFinish();
    } finally {
      setIsBusy(false);
    }
  }

  const canFinish = (reachedLast || isDone) && !isBusy && !isDone;
  const arrows = isAr ? { back: '›', next: '‹' } : { back: '‹', next: '›' };

  return (
    <>
      <Card>
        <ThemedText type="small" themeColor="textSecondary">
          {t('course.slideOf', { number: index + 1, total: slides.length })}
        </ThemedText>
        <ThemedText type="subtitle">{slide.title[lang]}</ThemedText>
        {slide.body[lang].split('\n').map((line, lineIndex) => (
          <View key={lineIndex} style={styles.bulletRow}>
            <ThemedText style={{ color: theme.primary }}>•</ThemedText>
            <ThemedText style={styles.flex}>{line}</ThemedText>
          </View>
        ))}
      </Card>

      {/* Dots: current = filled, visited slides = outlined in green. */}
      <View style={styles.dots} accessibilityLabel={t('course.slideOf', { number: index + 1, total: slides.length })}>
        {slides.map((_, dotIndex) => (
          <View
            key={dotIndex}
            style={[
              styles.dot,
              {
                borderColor: theme.primary,
                backgroundColor: dotIndex === index ? theme.primary : 'transparent',
                opacity: dotIndex <= index || reachedLast ? 1 : 0.35,
              },
            ]}
          />
        ))}
      </View>

      <View style={styles.navRow}>
        <Pressable
          disabled={index === 0}
          onPress={() => go(index - 1)}
          accessibilityRole="button"
          style={[styles.navButton, { backgroundColor: theme.backgroundSelected, opacity: index === 0 ? 0.4 : 1 }]}>
          <ThemedText type="smallBold">
            {arrows.back} {t('course.back')}
          </ThemedText>
        </Pressable>
        {!isLast ? (
          <Pressable
            onPress={() => go(index + 1)}
            accessibilityRole="button"
            style={[styles.navButton, { backgroundColor: theme.primary }]}>
            <ThemedText type="smallBold" style={{ color: theme.onPrimary }}>
              {t('course.next')} {arrows.next}
            </ThemedText>
          </Pressable>
        ) : null}
      </View>

      {isLast || isDone ? (
        <Pressable
          disabled={!canFinish}
          onPress={() => void finish()}
          accessibilityRole="button"
          accessibilityState={{ disabled: !canFinish }}
          style={[styles.button, { backgroundColor: theme.primary, opacity: canFinish ? 1 : 0.5 }]}>
          <ThemedText type="smallBold" style={{ color: theme.onPrimary }}>
            {isDone ? `✓ ${t('course.done')}` : t('course.doneButton')}
          </ThemedText>
        </Pressable>
      ) : (
        <ThemedText type="small" themeColor="textSecondary">
          {t('course.reachLastSlide')}
        </ThemedText>
      )}
    </>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  badges: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.two },
  button: {
    borderRadius: Spacing.two,
    paddingVertical: Spacing.two,
    paddingHorizontal: Spacing.three,
    alignItems: 'center',
    minHeight: 44,
    justifyContent: 'center',
  },
  bulletRow: { flexDirection: 'row', gap: Spacing.two },
  dots: { flexDirection: 'row', justifyContent: 'center', gap: Spacing.two },
  dot: { width: 12, height: 12, borderRadius: 6, borderWidth: 2 },
  navRow: { flexDirection: 'row', justifyContent: 'space-between', gap: Spacing.two },
  navButton: {
    borderRadius: Spacing.two,
    paddingVertical: Spacing.two,
    paddingHorizontal: Spacing.four,
    minHeight: 44,
    justifyContent: 'center',
  },
});
