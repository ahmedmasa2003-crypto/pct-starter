import type { Response } from 'express';

import type { AuthenticatedRequest } from '../middleware/auth';
import * as courseRepository from '../repositories/course.repository';
import * as topicRepository from '../repositories/topic.repository';
import * as userCertRepository from '../repositories/user-cert.repository';
import { lessonCompleteSchema, quizSubmissionSchema } from '../schemas/me.schema';
import { computeCourseState, type CourseState } from '../utils/course-gating';
import { LOCKED_STATUSES, QUIZ_PASS_PERCENT, syncProgressStatus } from './me.controller';

// Structured courses (chapters -> lessons). Every route re-computes the lock
// state from the database, so progress cannot be skipped by calling the API
// directly: opening, completing and submitting a locked lesson all answer 403.

export const MIN_VIDEO_WATCH_PERCENT = 90;

interface CourseContext {
  row: userCertRepository.UserCertRecord;
  chapters: courseRepository.ChapterRecord[];
  lessons: courseRepository.LessonRecord[];
  progress: Map<number, courseRepository.ProgressRecord>;
  state: CourseState;
}

async function loadState(
  row: userCertRepository.UserCertRecord,
  chapters: courseRepository.ChapterRecord[],
  lessons: courseRepository.LessonRecord[],
): Promise<Pick<CourseContext, 'progress' | 'state'>> {
  const progress = new Map((await courseRepository.findProgress(row.id)).map((p) => [p.lesson_id, p]));
  // An approved course is finished: show everything open and completed.
  const approved = row.status === 'completed';
  const completedIds = new Set(
    lessons.filter((l) => approved || progress.get(l.id)?.completed_at).map((l) => l.id),
  );
  const shape = chapters.map((c) => ({ id: c.id, lessons: lessons.filter((l) => l.chapter_id === c.id) }));
  return { progress, state: computeCourseState(shape, completedIds) };
}

// The tracked cert and its course, or an answer (404) and null.
async function loadCourse(req: AuthenticatedRequest, res: Response): Promise<CourseContext | null> {
  if (!req.user) {
    res.status(401).json({ error: 'Not authenticated' });
    return null;
  }
  const row = await userCertRepository.findOne(req.user.id, Number(req.params.certId));
  if (!row) {
    res.status(404).json({ error: 'This certification is not in your tracker' });
    return null;
  }
  const [chapters, lessons] = await Promise.all([
    courseRepository.findChapters(row.certification_id),
    courseRepository.findLessons(row.certification_id),
  ]);
  if (chapters.length === 0) {
    res.status(404).json({ error: 'This certification has no course' });
    return null;
  }
  return { row, chapters, lessons, ...(await loadState(row, chapters, lessons)) };
}

// Like loadCourse, plus one lesson of it that is OPEN (else 404 / 403).
async function loadOpenLesson(req: AuthenticatedRequest, res: Response) {
  const ctx = await loadCourse(req, res);
  if (!ctx) return null;
  const lessonId = Number(req.params.lessonId);
  const listed = ctx.lessons.find((l) => l.id === lessonId);
  if (!listed) {
    res.status(404).json({ error: 'Lesson not found in this course' });
    return null;
  }
  const lessonState = ctx.state.chapters.flatMap((c) => c.lessons).find((l) => l.id === lessonId);
  if (!lessonState || lessonState.locked) {
    res.status(403).json({ error: 'Complete the previous lesson first' });
    return null;
  }
  const lesson = await courseRepository.findLessonById(lessonId);
  if (!lesson) {
    res.status(404).json({ error: 'Lesson not found in this course' });
    return null;
  }
  return { ...ctx, lesson };
}

function buildTree(ctx: CourseContext) {
  return {
    completed: ctx.state.completed,
    chapters: ctx.chapters.map((chapter, index) => {
      const chapterState = ctx.state.chapters[index];
      const doneCount = chapterState.lessons.filter((l) => l.completed).length;
      return {
        id: chapter.id,
        order: chapter.chapter_order,
        title_en: chapter.title_en,
        title_ar: chapter.title_ar,
        locked: chapterState.locked,
        completed: chapterState.completed,
        lessons_done: doneCount,
        lessons_total: chapterState.lessons.length,
        lessons: chapterState.lessons.map((lessonState) => {
          const lesson = ctx.lessons.find((l) => l.id === lessonState.id)!;
          return {
            id: lesson.id,
            order: lesson.lesson_order,
            type: lesson.type,
            title_en: lesson.title_en,
            title_ar: lesson.title_ar,
            duration_minutes: lesson.duration_minutes,
            source_url: lesson.source_url,
            locked: lessonState.locked,
            completed: lessonState.completed,
            best_percent: ctx.progress.get(lesson.id)?.best_percent ?? null,
          };
        }),
      };
    }),
  };
}

// GET /api/me/certs/:certId/course
export async function getCourse(req: AuthenticatedRequest, res: Response): Promise<void> {
  const ctx = await loadCourse(req, res);
  if (!ctx) return;
  res.status(200).json(buildTree(ctx));
}

// GET /api/me/certs/:certId/lessons/:lessonId
// Quiz answers are NOT sent: the server grades them.
export async function getLesson(req: AuthenticatedRequest, res: Response): Promise<void> {
  const ctx = await loadOpenLesson(req, res);
  if (!ctx) return;
  const { lesson } = ctx;
  const questions = lesson.type === 'quiz' ? await courseRepository.findQuestionsByLesson(lesson.id) : [];
  res.status(200).json({
    lesson: {
      id: lesson.id,
      chapter_id: lesson.chapter_id,
      type: lesson.type,
      title_en: lesson.title_en,
      title_ar: lesson.title_ar,
      duration_minutes: lesson.duration_minutes,
      video_url: lesson.video_url,
      slides: lesson.slides_json,
      source_url: lesson.source_url,
      completed: ctx.progress.get(lesson.id)?.completed_at != null || ctx.row.status === 'completed',
      best_percent: ctx.progress.get(lesson.id)?.best_percent ?? null,
    },
    passPercent: QUIZ_PASS_PERCENT,
    questions: questions.map((q) => ({
      id: q.id,
      question_en: q.question_en,
      question_ar: q.question_ar,
      options: q.options_json,
    })),
  });
}

// After a lesson is completed: a finished chapter ticks its checklist topic,
// and a finished course (every topic ticked) goes to review automatically.
async function afterLessonCompleted(ctx: CourseContext, lessonId: number): Promise<void> {
  const chapter = ctx.lessons.find((l) => l.id === lessonId)?.chapter_id;
  const updated = await loadState(ctx.row, ctx.chapters, ctx.lessons);
  const chapterIndex = ctx.chapters.findIndex((c) => c.id === chapter);
  const chapterRow = ctx.chapters[chapterIndex];
  if (chapterRow?.topic_id && updated.state.chapters[chapterIndex]?.completed) {
    await topicRepository.setDone(ctx.row.id, chapterRow.topic_id, true);
    await syncProgressStatus(ctx.row);
  }
}

async function respondWithTree(req: AuthenticatedRequest, res: Response, extra: object): Promise<void> {
  const fresh = await loadCourse(req, res);
  if (!fresh) return;
  const row = (await userCertRepository.findById(fresh.row.id)) ?? fresh.row;
  res.status(200).json({ ...extra, course: buildTree(fresh), status: row.status });
}

// POST /api/me/certs/:certId/lessons/:lessonId/complete — video and slides only.
export async function completeLesson(req: AuthenticatedRequest, res: Response): Promise<void> {
  const parsed = lessonCompleteSchema.safeParse(req.body ?? {});
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid input', details: parsed.error.flatten().fieldErrors });
    return;
  }
  const ctx = await loadOpenLesson(req, res);
  if (!ctx) return;
  const { lesson } = ctx;

  if (lesson.type === 'quiz') {
    res.status(400).json({ error: 'A quiz is completed by passing it' });
    return;
  }
  if (LOCKED_STATUSES.has(ctx.row.status)) {
    res.status(409).json({ error: 'The course is locked while it is reviewed or after approval' });
    return;
  }
  if (lesson.type === 'video' && (parsed.data.watchedPercent ?? 100) < MIN_VIDEO_WATCH_PERCENT) {
    res.status(400).json({ error: `Watch at least ${MIN_VIDEO_WATCH_PERCENT}% of the video first` });
    return;
  }
  if (lesson.type === 'slides' && parsed.data.reachedLastSlide !== true) {
    res.status(400).json({ error: 'Reach the last slide first' });
    return;
  }

  await courseRepository.markCompleted(ctx.row.id, lesson.id);
  await afterLessonCompleted(ctx, lesson.id);
  await respondWithTree(req, res, {});
}

// POST /api/me/certs/:certId/lessons/:lessonId/quiz
export async function submitLessonQuiz(req: AuthenticatedRequest, res: Response): Promise<void> {
  const parsed = quizSubmissionSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid input', details: parsed.error.flatten().fieldErrors });
    return;
  }
  const ctx = await loadOpenLesson(req, res);
  if (!ctx) return;
  const { lesson } = ctx;
  const questions = lesson.type === 'quiz' ? await courseRepository.findQuestionsByLesson(lesson.id) : [];
  if (questions.length === 0) {
    res.status(404).json({ error: 'This lesson has no quiz' });
    return;
  }

  const chosenById = new Map(parsed.data.answers.map((a) => [a.questionId, a.choice]));
  const review = questions.map((q) => {
    const chosen = chosenById.get(q.id) ?? null;
    return {
      questionId: q.id,
      chosen,
      correctIndex: q.correct_index,
      correct: chosen === q.correct_index,
      explanation_en: q.explanation_en,
      explanation_ar: q.explanation_ar,
    };
  });
  const score = review.filter((r) => r.correct).length;
  const total = questions.length;
  const percent = Math.round((score / total) * 100);
  const passed = percent >= QUIZ_PASS_PERCENT;

  // While the course is under review / approved nothing changes any more.
  if (!LOCKED_STATUSES.has(ctx.row.status)) {
    await courseRepository.recordQuizAttempt(ctx.row.id, lesson.id, score, total, passed);
    if (passed) await afterLessonCompleted(ctx, lesson.id);
  }
  await respondWithTree(req, res, { result: { score, total, percent, passed, passPercent: QUIZ_PASS_PERCENT }, review });
}
