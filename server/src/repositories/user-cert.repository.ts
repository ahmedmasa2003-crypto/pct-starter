import type { ResultSetHeader, RowDataPacket } from 'mysql2';

import { pool } from '../config/db';

export type TrackerStatus = 'planned' | 'in_progress' | 'completed';

export interface UserCertRecord extends RowDataPacket {
  id: number;
  user_id: number;
  certification_id: number;
  status: TrackerStatus;
  started_at: string | null;
  completed_at: string | null;
  notes: string | null;
}

export async function findByUser(userId: number): Promise<UserCertRecord[]> {
  const [rows] = await pool.query<UserCertRecord[]>(
    'SELECT * FROM user_certs WHERE user_id = ? ORDER BY id',
    [userId],
  );
  return rows;
}

export async function findOne(userId: number, certificationId: number): Promise<UserCertRecord | null> {
  const [rows] = await pool.query<UserCertRecord[]>(
    'SELECT * FROM user_certs WHERE user_id = ? AND certification_id = ? LIMIT 1',
    [userId, certificationId],
  );
  return rows[0] ?? null;
}

export async function create(userId: number, certificationId: number): Promise<UserCertRecord> {
  const existing = await findOne(userId, certificationId);
  if (existing) return existing;

  const [result] = await pool.query<ResultSetHeader>(
    'INSERT INTO user_certs (user_id, certification_id) VALUES (?, ?)',
    [userId, certificationId],
  );
  const [rows] = await pool.query<UserCertRecord[]>('SELECT * FROM user_certs WHERE id = ?', [
    result.insertId,
  ]);
  return rows[0];
}

export async function updateStatus(
  userId: number,
  certificationId: number,
  status: TrackerStatus,
): Promise<UserCertRecord | null> {
  const today = new Date().toISOString().slice(0, 10);
  const existing = await findOne(userId, certificationId);
  if (!existing) return null;

  await pool.query(
    `UPDATE user_certs SET
       status = ?,
       started_at = COALESCE(started_at, IF(? <> 'planned', ?, NULL)),
       completed_at = IF(? = 'completed', ?, NULL)
     WHERE user_id = ? AND certification_id = ?`,
    [status, status, today, status, today, userId, certificationId],
  );
  return findOne(userId, certificationId);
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
