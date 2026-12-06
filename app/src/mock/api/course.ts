import { apiRequest } from '@/api/client';
import type { QuizQuestion, QuizResult, QuizReviewItem } from '../types';

// Structured course (chapters -> video / slides / quiz lessons). The server
// decides what is locked and re-checks it on every call.
export type LessonType = 'video' | 'slides' | 'quiz';

export interface CourseLesson {
  id: number;
  order: number;
  type: LessonType;
  titleEn: string;
  titleAr: string;
  durationMinutes: number;
  sourceUrl: string | null;
  locked: boolean;
  completed: boolean;
  bestPercent: number | null;
}

export interface CourseChapter {
  id: number;
  order: number;
  titleEn: string;
  titleAr: string;
  locked: boolean;
  completed: boolean;
  lessonsDone: number;
  lessonsTotal: number;
  lessons: CourseLesson[];
}

export interface Course {
  completed: boolean;
  chapters: CourseChapter[];
}

export interface Slide {
  title: { en: string; ar: string };
  body: { en: string; ar: string };
}

export interface LessonContent {
  id: number;
  type: LessonType;
  titleEn: string;
  titleAr: string;
  durationMinutes: number;
  videoUrl: string | null;
  slides: Slide[] | null;
  sourceUrl: string | null;
  completed: boolean;
  bestPercent: number | null;
}

function mapCourse(raw: any): Course {
  return {
    completed: raw.completed,
    chapters: raw.chapters.map((c: any) => ({
      id: c.id,
      order: c.order,
      titleEn: c.title_en,
      titleAr: c.title_ar,
      locked: c.locked,
      completed: c.completed,
      lessonsDone: c.lessons_done,
      lessonsTotal: c.lessons_total,
      lessons: c.lessons.map((l: any) => ({
        id: l.id,
        order: l.order,
        type: l.type,
        titleEn: l.title_en,
        titleAr: l.title_ar,
        durationMinutes: l.duration_minutes,
        sourceUrl: l.source_url,
        locked: l.locked,
        completed: l.completed,
        bestPercent: l.best_percent,
      })),
    })),
  };
}

export async function getCourse(certificationId: number): Promise<Course> {
  return mapCourse(await apiRequest<any>(`/me/certs/${certificationId}/course`));
}

export interface LessonPayload {
  lesson: LessonContent;
  passPercent: number;
  questions: QuizQuestion[];
}

export async function getLesson(certificationId: number, lessonId: number): Promise<LessonPayload> {
  const raw = await apiRequest<any>(`/me/certs/${certificationId}/lessons/${lessonId}`);
  const l = raw.lesson;
  return {
    lesson: {
      id: l.id,
      type: l.type,
      titleEn: l.title_en,
      titleAr: l.title_ar,
      durationMinutes: l.duration_minutes,
      videoUrl: l.video_url,
      slides: l.slides,
      sourceUrl: l.source_url,
      completed: l.completed,
      bestPercent: l.best_percent,
    },
    passPercent: raw.passPercent,
    questions: raw.questions.map((q: any) => ({
      id: q.id,
      questionEn: q.question_en,
      questionAr: q.question_ar,
      options: q.options,
    })),
  };
}

export interface LessonUpdate {
  course: Course;
  // The tracker status after the change ("pending_review" once the course is finished).
  status: string;
}

export async function completeLesson(
  certificationId: number,
  lessonId: number,
  proof: { watchedPercent?: number; reachedLastSlide?: boolean },
): Promise<LessonUpdate> {
  const raw = await apiRequest<any>(`/me/certs/${certificationId}/lessons/${lessonId}/complete`, {
    method: 'POST',
    body: proof,
  });
  return { course: mapCourse(raw.course), status: raw.status };
}

export interface LessonQuizResult extends LessonUpdate {
  result: QuizResult;
  review: QuizReviewItem[];
}

export async function submitLessonQuiz(
  certificationId: number,
  lessonId: number,
  answers: { questionId: number; choice: number | null }[],
): Promise<LessonQuizResult> {
  const raw = await apiRequest<any>(`/me/certs/${certificationId}/lessons/${lessonId}/quiz`, {
    method: 'POST',
    body: { answers },
  });
  return {
    course: mapCourse(raw.course),
    status: raw.status,
    result: raw.result,
    review: raw.review.map((r: any) => ({
      questionId: r.questionId,
      chosen: r.chosen,
      correctIndex: r.correctIndex,
      correct: r.correct,
      explanationEn: r.explanation_en ?? null,
      explanationAr: r.explanation_ar ?? null,
    })),
  };
}
