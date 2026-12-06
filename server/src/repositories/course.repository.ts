import type { RowDataPacket } from 'mysql2';

import { pool } from '../config/db';
import type { QuizQuestionRecord } from './quiz.repository';

export type LessonType = 'video' | 'slides' | 'quiz';

export interface ChapterRecord extends RowDataPacket {
  id: number;
  certification_id: number;
  chapter_order: number;
  title_en: string;
  title_ar: string;
  topic_id: number | null;
}

export interface LessonRecord extends RowDataPacket {
  id: number;
  chapter_id: number;
  lesson_order: number;
  type: LessonType;
  title_en: string;
  title_ar: string;
  duration_minutes: number;
  video_url: string | null;
  // mysql2 parses JSON columns already.
  slides_json: { title: { en: string; ar: string }; body: { en: string; ar: string } }[] | null;
  source_url: string | null;
}

export interface ProgressRecord extends RowDataPacket {
  lesson_id: number;
  completed_at: Date | null;
  best_percent: number | null;
}

export async function findChapters(certificationId: number): Promise<ChapterRecord[]> {
  const [rows] = await pool.query<ChapterRecord[]>(
    'SELECT * FROM course_chapters WHERE certification_id = ? ORDER BY chapter_order',
    [certificationId],
  );
  return rows;
}

// All lessons of a course in order. Slides and video links are left out of
// the list view on purpose: they are only sent for the lesson being opened.
export async function findLessons(certificationId: number): Promise<LessonRecord[]> {
  const [rows] = await pool.query<LessonRecord[]>(
    `SELECT l.id, l.chapter_id, l.lesson_order, l.type, l.title_en, l.title_ar, l.duration_minutes, l.source_url
     FROM course_lessons l JOIN course_chapters c ON c.id = l.chapter_id
     WHERE c.certification_id = ? ORDER BY c.chapter_order, l.lesson_order`,
    [certificationId],
  );
  return rows;
}

export async function findLessonById(lessonId: number): Promise<LessonRecord | null> {
  const [rows] = await pool.query<LessonRecord[]>('SELECT * FROM course_lessons WHERE id = ? LIMIT 1', [lessonId]);
  return rows[0] ?? null;
}

export async function findProgress(userCertId: number): Promise<ProgressRecord[]> {
  const [rows] = await pool.query<ProgressRecord[]>(
    'SELECT lesson_id, completed_at, best_percent FROM user_lesson_progress WHERE user_cert_id = ?',
    [userCertId],
  );
  return rows;
}

export async function findQuestionsByLesson(lessonId: number): Promise<QuizQuestionRecord[]> {
  const [rows] = await pool.query<QuizQuestionRecord[]>(
    'SELECT * FROM quiz_questions WHERE lesson_id = ? ORDER BY question_order',
    [lessonId],
  );
  return rows;
}

// Completing twice is harmless: the first completion time is kept.
export async function markCompleted(userCertId: number, lessonId: number): Promise<void> {
  await pool.query(
    `INSERT INTO user_lesson_progress (user_cert_id, lesson_id, completed_at) VALUES (?, ?, NOW())
     ON DUPLICATE KEY UPDATE completed_at = COALESCE(completed_at, NOW())`,
    [userCertId, lessonId],
  );
}

// Every quiz try is stored through here; only the best score is kept, and
// the lesson is completed only by a passing score.
export async function recordQuizAttempt(
  userCertId: number,
  lessonId: number,
  score: number,
  total: number,
  passed: boolean,
): Promise<void> {
  await pool.query(
    'INSERT INTO quiz_attempts (user_cert_id, topic_id, lesson_id, score, total, passed) VALUES (?, NULL, ?, ?, ?, ?)',
    [userCertId, lessonId, score, total, passed],
  );
  const percent = Math.round((score * 100) / total);
  await pool.query(
    `INSERT INTO user_lesson_progress (user_cert_id, lesson_id, completed_at, best_percent)
     VALUES (?, ?, ${passed ? 'NOW()' : 'NULL'}, ?)
     ON DUPLICATE KEY UPDATE best_percent = GREATEST(COALESCE(best_percent, 0), VALUES(best_percent)),
       completed_at = ${passed ? 'COALESCE(completed_at, NOW())' : 'completed_at'}`,
    [userCertId, lessonId, percent],
  );
}
