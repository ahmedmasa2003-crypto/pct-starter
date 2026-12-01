import type { RowDataPacket } from 'mysql2';

import { pool } from '../config/db';

export interface TopicRecord extends RowDataPacket {
  id: number;
  certification_id: number;
  topic_order: number;
  title_en: string;
  title_ar: string;
  // Lesson content (only for certifications with in-app study material).
  summary_en: string | null;
  summary_ar: string | null;
  learn_url: string | null;
  time_limit_minutes: number | null;
}

// Every certification ends with this step. It is also added to
// certifications an admin creates, so their checklist is never empty.
// (Passing the official exam is not a checklist step: it is proven by the
// credential ID + review, see migration 019.)
export const DEFAULT_FINAL_TOPICS = [
  { titleEn: 'Take a full practice exam', titleAr: 'أدِّ اختبارًا تجريبيًا كاملًا' },
] as const;

export async function findByCertification(certificationId: number): Promise<TopicRecord[]> {
  const [rows] = await pool.query<TopicRecord[]>(
    'SELECT * FROM cert_topics WHERE certification_id = ? ORDER BY topic_order',
    [certificationId],
  );
  return rows;
}

export async function findDoneTopicIds(userCertId: number): Promise<number[]> {
  const [rows] = await pool.query<(RowDataPacket & { topic_id: number })[]>(
    'SELECT topic_id FROM user_cert_topics WHERE user_cert_id = ?',
    [userCertId],
  );
  return rows.map((row) => row.topic_id);
}

export async function setDone(userCertId: number, topicId: number, done: boolean): Promise<void> {
  if (done) {
    // INSERT IGNORE: ticking an already-ticked topic is not an error.
    await pool.query('INSERT IGNORE INTO user_cert_topics (user_cert_id, topic_id) VALUES (?, ?)', [
      userCertId,
      topicId,
    ]);
  } else {
    await pool.query('DELETE FROM user_cert_topics WHERE user_cert_id = ? AND topic_id = ?', [
      userCertId,
      topicId,
    ]);
  }
}

export async function createDefaults(certificationId: number): Promise<void> {
  for (let i = 0; i < DEFAULT_FINAL_TOPICS.length; i += 1) {
    const topic = DEFAULT_FINAL_TOPICS[i];
    await pool.query(
      'INSERT IGNORE INTO cert_topics (certification_id, topic_order, title_en, title_ar) VALUES (?, ?, ?, ?)',
      [certificationId, i + 1, topic.titleEn, topic.titleAr],
    );
  }
}
