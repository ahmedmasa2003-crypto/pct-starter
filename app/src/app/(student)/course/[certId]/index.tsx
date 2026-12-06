import { Link, useLocalSearchParams, type Href } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { ThemedText } from '@/components/themed-text';
import { Badge, Card, ProgressBar } from '@/components/ui/primitives';
import { Screen } from '@/components/ui/screen';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { getCourse, type Course, type CourseChapter, type CourseLesson } from '@/mock/api';

const TYPE_ICON = { video: '▶', slides: '▤', quiz: '?' } as const;

// The course: chapters as an accordion, lessons inside. The server decides
// what is locked; a locked lesson cannot be opened here or by calling the API.
export default function CourseScreen() {
  const { certId } = useLocalSearchParams<{ certId: string }>();
  const certificationId = Number(certId);
  const { t, i18n } = useTranslation();
  const isAr = i18n.language === 'ar';
  const [course, setCourse] = useState<Course | null>(null);
  const [openIds, setOpenIds] = useState<number[] | null>(null);

  useEffect(() => {
    getCourse(certificationId).then(setCourse);
  }, [certificationId]);

  const backTo = `/(student)/catalogue/${certificationId}`;
  if (!course) return <Screen backTo={backTo} />;

  // First visit: open the chapter the student is working on.
  const current = course.chapters.find((chapter) => !chapter.locked && !chapter.completed) ?? course.chapters[0];
  const open = new Set(openIds ?? [current.id]);
  const toggle = (id: number) =>
    setOpenIds(open.has(id) ? [...open].filter((x) => x !== id) : [...open, id]);

  const doneChapters = course.chapters.filter((chapter) => chapter.completed).length;
  const label = t('course.chaptersProgress', { done: doneChapters, total: course.chapters.length });

  return (
    <Screen backTo={backTo} title={t('course.title')}>
      <Card>
        <ProgressBar done={doneChapters} total={course.chapters.length} label={label} />
        <ThemedText type="small" themeColor="textSecondary">
          {label}
        </ThemedText>
        <ThemedText type="small" themeColor="textSecondary">
          {course.completed ? t('course.completeHint') : t('course.orderHint')}
        </ThemedText>
      </Card>

      {course.chapters.map((chapter) => (
        <ChapterCard
          key={chapter.id}
          chapter={chapter}
          certificationId={certificationId}
          isOpen={open.has(chapter.id)}
          isAr={isAr}
          onToggle={() => toggle(chapter.id)}
        />
      ))}
    </Screen>
  );
}

interface ChapterCardProps {
  chapter: CourseChapter;
  certificationId: number;
  isOpen: boolean;
  isAr: boolean;
  onToggle: () => void;
}

function ChapterCard({ chapter, certificationId, isOpen, isAr, onToggle }: ChapterCardProps) {
  const { t } = useTranslation();
  const title = `${chapter.order}. ${isAr ? chapter.titleAr : chapter.titleEn}`;
  const progress = t('course.lessonsProgress', { done: chapter.lessonsDone, total: chapter.lessonsTotal });

  return (
    <Card>
      <Pressable
        onPress={onToggle}
        accessibilityRole="button"
        accessibilityState={{ expanded: isOpen }}
        accessibilityLabel={`${title}. ${progress}`}
        style={styles.chapterHeader}>
        <View style={styles.flex}>
          <ThemedText type="smallBold">{title}</ThemedText>
          <ThemedText type="small" themeColor="textSecondary">
            {chapter.locked ? `🔒 ${t('course.chapterLocked')}` : progress}
          </ThemedText>
        </View>
        {chapter.completed ? <Badge label={`✓ ${t('course.done')}`} tone="primary" /> : null}
        <ThemedText type="small">{isOpen ? '▾' : isAr ? '◂' : '▸'}</ThemedText>
      </Pressable>
      {!chapter.locked ? (
        <ProgressBar done={chapter.lessonsDone} total={chapter.lessonsTotal} label={progress} />
      ) : null}
      {isOpen
        ? chapter.lessons.map((lesson) => (
            <LessonRow key={lesson.id} lesson={lesson} certificationId={certificationId} isAr={isAr} />
          ))
        : null}
    </Card>
  );
}

function LessonRow({ lesson, certificationId, isAr }: { lesson: CourseLesson; certificationId: number; isAr: boolean }) {
  const { t } = useTranslation();
  const theme = useTheme();
  const title = isAr ? lesson.titleAr : lesson.titleEn;
  const meta = `${t(`course.type.${lesson.type}`)} · ${t('course.minutes', { count: lesson.durationMinutes })}${
    lesson.bestPercent !== null ? ` · ${t('study.bestScore', { percent: lesson.bestPercent })}` : ''
  }`;
  const status = lesson.completed ? '✓' : lesson.locked ? '🔒' : '›';

  const row = (
    <Pressable
      disabled={lesson.locked}
      accessibilityRole="link"
      accessibilityState={{ disabled: lesson.locked }}
      accessibilityLabel={`${title}. ${meta}${lesson.locked ? `. ${t('course.locked')}` : ''}`}
      // Flattened: a <Link asChild> child must not get a style array on web.
      style={StyleSheet.flatten([styles.lessonRow, { opacity: lesson.locked ? 0.55 : 1 }])}>
      <View style={[styles.typeIcon, { backgroundColor: theme.primarySurface }]}>
        <ThemedText type="smallBold" style={{ color: theme.primary }}>
          {TYPE_ICON[lesson.type]}
        </ThemedText>
      </View>
      <View style={styles.flex}>
        <ThemedText type="small">{title}</ThemedText>
        <ThemedText type="small" themeColor="textSecondary">
          {meta}
        </ThemedText>
      </View>
      <ThemedText type="smallBold" style={{ color: lesson.completed ? theme.primary : theme.text }}>
        {status}
      </ThemedText>
    </Pressable>
  );
  if (lesson.locked) return row;
  return (
    <Link href={`/(student)/course/${certificationId}/lesson/${lesson.id}` as Href} asChild>
      {row}
    </Link>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  chapterHeader: { flexDirection: 'row', alignItems: 'center', gap: Spacing.two, minHeight: 44 },
  lessonRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.two, minHeight: 48, paddingVertical: Spacing.one },
  typeIcon: { width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
});
