import type { ResultSetHeader, RowDataPacket } from 'mysql2';

import { pool } from '../config/db';

export interface BlueprintRecord extends RowDataPacket {
  id: number;
  full_name: string;
  current_role: string;
  employer: string;
  bio: string | null;
  photo_url: string | null;
  status: 'draft' | 'published';
  is_sample: number;
  created_at: Date;
}

export interface BlueprintCertRecord extends RowDataPacket {
  id: number;
  blueprint_id: number;
  certification_id: number;
  achieved_date: string;
}

export interface BlueprintInput {
  fullName: string;
  currentRole: string;
  employer: string;
  bio: string;
  photoUrl: string | null;
  status: 'draft' | 'published';
}

export async function findAll(onlyPublished = false): Promise<BlueprintRecord[]> {
  const where = onlyPublished ? "WHERE status = 'published'" : '';
  const [rows] = await pool.query<BlueprintRecord[]>(`SELECT * FROM blueprints ${where} ORDER BY id`);
  return rows;
}

export async function findById(id: number): Promise<BlueprintRecord | null> {
  const [rows] = await pool.query<BlueprintRecord[]>('SELECT * FROM blueprints WHERE id = ? LIMIT 1', [
    id,
  ]);
  return rows[0] ?? null;
}

export async function findCerts(blueprintId: number): Promise<BlueprintCertRecord[]> {
  const [rows] = await pool.query<BlueprintCertRecord[]>(
    'SELECT * FROM blueprint_certs WHERE blueprint_id = ? ORDER BY achieved_date',
    [blueprintId],
  );
  return rows;
}

export async function create(input: BlueprintInput): Promise<BlueprintRecord> {
  const [result] = await pool.query<ResultSetHeader>(
    `INSERT INTO blueprints (full_name, current_role, employer, bio, photo_url, status, is_sample)
     VALUES (?, ?, ?, ?, ?, ?, FALSE)`,
    [input.fullName, input.currentRole, input.employer, input.bio, input.photoUrl, input.status],
  );
  const created = await findById(result.insertId);
  if (!created) {
    throw new Error('Failed to load the blueprint that was just created');
  }
  return created;
}

export async function update(id: number, input: Partial<BlueprintInput>): Promise<BlueprintRecord | null> {
  const current = await findById(id);
  if (!current) return null;

  await pool.query(
    `UPDATE blueprints SET full_name = ?, current_role = ?, employer = ?, bio = ?, photo_url = ?, status = ?
     WHERE id = ?`,
    [
      input.fullName ?? current.full_name,
      input.currentRole ?? current.current_role,
      input.employer ?? current.employer,
      input.bio ?? current.bio,
      input.photoUrl === undefined ? current.photo_url : input.photoUrl,
      input.status ?? current.status,
      id,
    ],
  );
  return findById(id);
}

export async function togglePublish(id: number): Promise<BlueprintRecord | null> {
  const current = await findById(id);
  if (!current) return null;
  const nextStatus = current.status === 'published' ? 'draft' : 'published';
  await pool.query('UPDATE blueprints SET status = ? WHERE id = ?', [nextStatus, id]);
  return findById(id);
}

export async function remove(id: number): Promise<void> {
  await pool.query('DELETE FROM blueprints WHERE id = ?', [id]);
}
