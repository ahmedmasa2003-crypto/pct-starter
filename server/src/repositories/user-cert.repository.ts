import type { ResultSetHeader, RowDataPacket } from 'mysql2';

import { pool } from '../config/db';

// planned / in_progress are worked out from ticked topics; pending_review and
// completed come from the proof + admin review flow (docs/DECISIONS.md).
export type TrackerStatus = 'planned' | 'in_progress' | 'pending_review' | 'completed';

export interface UserCertRecord extends RowDataPacket {
  id: number;
  user_id: number;
  certification_id: number;
  status: TrackerStatus;
  started_at: string | null;
  completed_at: string | null;
  notes: string | null;
  credential_id: string | null;
  credential_url: string | null;
  submitted_at: string | null;
  reviewed_at: string | null;
  reviewed_by: number | null;
  review_note: string | null;
  topics_done: number;
  topics_total: number;
}

export interface PendingReviewRecord extends RowDataPacket {
  id: number;
  user_id: number;
  certification_id: number;
  topics_done: number;
  topics_total: number;
  // Only on old rows from before reviews became automatic.
  credential_id: string | null;
  credential_url: string | null;
  submitted_at: string;
  student_name: string;
  student_email: string;
  certification_name: string;
  provider: string;
}

// Adds "how many topics ticked / how many exist" to every tracker row, so the
// dashboard can show a progress bar without a second request per row.
const SELECT_WITH_PROGRESS = `
  SELECT uc.*,
    (SELECT COUNT(*) FROM user_cert_topics uct WHERE uct.user_cert_id = uc.id) AS topics_done,
    (SELECT COUNT(*) FROM cert_topics ct WHERE ct.certification_id = uc.certification_id) AS topics_total
  FROM user_certs uc`;

export async function findByUser(userId: number): Promise<UserCertRecord[]> {
  const [rows] = await pool.query<UserCertRecord[]>(
    `${SELECT_WITH_PROGRESS} WHERE uc.user_id = ? ORDER BY uc.id`,
    [userId],
  );
  return rows;
}

export async function findOne(userId: number, certificationId: number): Promise<UserCertRecord | null> {
  const [rows] = await pool.query<UserCertRecord[]>(
    `${SELECT_WITH_PROGRESS} WHERE uc.user_id = ? AND uc.certification_id = ? LIMIT 1`,
    [userId, certificationId],
  );
  return rows[0] ?? null;
}

export async function findById(id: number): Promise<UserCertRecord | null> {
  const [rows] = await pool.query<UserCertRecord[]>(`${SELECT_WITH_PROGRESS} WHERE uc.id = ? LIMIT 1`, [id]);
  return rows[0] ?? null;
}

export async function create(userId: number, certificationId: number): Promise<UserCertRecord> {
  const existing = await findOne(userId, certificationId);
  if (existing) return existing;

  const [result] = await pool.query<ResultSetHeader>(
    'INSERT INTO user_certs (user_id, certification_id) VALUES (?, ?)',
    [userId, certificationId],
  );
  return (await findById(result.insertId)) as UserCertRecord;
}

// Only for the automatic planned <-> in_progress switch driven by topics.
export async function setProgressStatus(id: number, status: 'planned' | 'in_progress'): Promise<void> {
  const today = new Date().toISOString().slice(0, 10);
  await pool.query(
    `UPDATE user_certs SET
       status = ?,
       started_at = IF(? = 'planned', NULL, COALESCE(started_at, ?))
     WHERE id = ?`,
    [status, status, today, id],
  );
}

// Called automatically when the student finishes every topic: the course
// goes to the reviewers (admin + the student's institution). Any earlier
// review (e.g. a rejection) is cleared, since this is a fresh submission.
export async function sendForReview(id: number): Promise<void> {
  const today = new Date().toISOString().slice(0, 10);
  await pool.query(
    `UPDATE user_certs SET
       status = 'pending_review', started_at = COALESCE(started_at, ?), submitted_at = NOW(),
       credential_id = NULL, credential_url = NULL,
       reviewed_at = NULL, reviewed_by = NULL, review_note = NULL
     WHERE id = ?`,
    [today, id],
  );
}

// institutionId = null: every pending review (admin); otherwise only that
// institution's students (client).
export async function findPendingReviews(institutionId: number | null = null): Promise<PendingReviewRecord[]> {
  const [rows] = await pool.query<PendingReviewRecord[]>(
    `SELECT uc.id, uc.user_id, uc.certification_id, uc.credential_id, uc.credential_url, uc.submitted_at,
       (SELECT COUNT(*) FROM user_cert_topics uct WHERE uct.user_cert_id = uc.id) AS topics_done,
       (SELECT COUNT(*) FROM cert_topics ct WHERE ct.certification_id = uc.certification_id) AS topics_total,
       u.full_name AS student_name, u.email AS student_email,
       c.name AS certification_name, c.provider
     FROM user_certs uc
     JOIN users u ON u.id = uc.user_id
     JOIN certifications c ON c.id = uc.certification_id
     WHERE uc.status = 'pending_review' AND (? IS NULL OR u.institution_id = ?)
     ORDER BY uc.submitted_at`,
    [institutionId, institutionId],
  );
  return rows;
}

export async function approve(id: number, reviewerId: number): Promise<void> {
  const today = new Date().toISOString().slice(0, 10);
  await pool.query(
    `UPDATE user_certs SET
       status = 'completed', completed_at = ?, reviewed_at = NOW(), reviewed_by = ?, review_note = NULL
     WHERE id = ?`,
    [today, reviewerId, id],
  );
}

// Rejected proof goes back to planned/in_progress (decided by the caller from
// the ticked topics); the reason is shown to the student.
export async function reject(
  id: number,
  reviewerId: number,
  reason: string,
  status: 'planned' | 'in_progress',
): Promise<void> {
  await pool.query(
    `UPDATE user_certs SET status = ?, reviewed_at = NOW(), reviewed_by = ?, review_note = ?
     WHERE id = ?`,
    [status, reviewerId, reason, id],
  );
}

export async function remove(userId: number, certificationId: number): Promise<void> {
  await pool.query('DELETE FROM user_certs WHERE user_id = ? AND certification_id = ?', [
    userId,
    certificationId,
  ]);
}

export async function countByInstitution(institutionId: number): Promise<number> {
  const [rows] = await pool.query<RowDataPacket[]>(
    `SELECT COUNT(*) AS total FROM user_certs uc
     JOIN users u ON u.id = uc.user_id
     WHERE u.institution_id = ?`,
    [institutionId],
  );
  return Number(rows[0]?.total ?? 0);
}
