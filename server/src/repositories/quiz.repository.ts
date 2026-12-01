import type { RowDataPacket } from 'mysql2';

import { pool } from '../config/db';

export interface QuizOption {
  en: string;
  ar: string;
}

export interface QuizQuestionRecord extends RowDataPacket {
  id: number;
  topic_id: number;
  question_order: number;
  question_en: string;
  question_ar: string;
  // mysql2 already parses JSON columns into objects.
  options_json: QuizOption[];
  correct_index: number;
  explanation_en: string | null;
  explanation_ar: string | null;
}

export interface TopicQuizStats {
  questionCount: number;
  bestPercent: number | null;
  passed: boolean;
}

export async function findQuestionsByTopic(topicId: number): Promise<QuizQuestionRecord[]> {
  const [rows] = await pool.query<QuizQuestionRecord[]>(
    'SELECT * FROM quiz_questions WHERE topic_id = ? ORDER BY question_order',
    [topicId],
  );
  return rows;
}

// For one tracked certification: per topic, how many questions it has and
// the student's best attempt so far. Topics with 0 questions have no quiz.
export async function findStatsByUserCert(
  userCertId: number,
  certificationId: number,
): Promise<Map<number, TopicQuizStats>> {
  const [rows] = await pool.query<RowDataPacket[]>(
    `SELECT ct.id AS topic_id,
       (SELECT COUNT(*) FROM quiz_questions q WHERE q.topic_id = ct.id) AS question_count,
       (SELECT MAX(ROUND(a.score * 100 / a.total)) FROM quiz_attempts a
          WHERE a.user_cert_id = ? AND a.topic_id = ct.id) AS best_percent,
       (SELECT COUNT(*) FROM quiz_attempts a
          WHERE a.user_cert_id = ? AND a.topic_id = ct.id AND a.passed = TRUE) AS passed_count
     FROM cert_topics ct WHERE ct.certification_id = ?`,
    [userCertId, userCertId, certificationId],
  );
  const stats = new Map<number, TopicQuizStats>();
  for (const row of rows) {
    stats.set(Number(row.topic_id), {
      questionCount: Number(row.question_count),
      bestPercent: row.best_percent === null ? null : Number(row.best_percent),
      passed: Number(row.passed_count) > 0,
    });
  }
  return stats;
}

export async function recordAttempt(
  userCertId: number,
  topicId: number,
  score: number,
  total: number,
  passed: boolean,
): Promise<void> {
  await pool.query(
    'INSERT INTO quiz_attempts (user_cert_id, topic_id, score, total, passed) VALUES (?, ?, ?, ?, ?)',
    [userCertId, topicId, score, total, passed],
  );
}
