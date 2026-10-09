import type { ResultSetHeader, RowDataPacket } from 'mysql2';

import { pool } from '../config/db';

export type Difficulty = 'beginner' | 'intermediate' | 'advanced';

export interface CertificationRecord extends RowDataPacket {
  id: number;
  name: string;
  provider: string;
  domain_id: number;
  difficulty: Difficulty;
  study_weeks: number;
  exam_url: string;
  description_en: string | null;
  description_ar: string | null;
  created_at: Date;
  updated_at: Date;
}

export interface CertificationFilters {
  search?: string;
  domainId?: number;
  provider?: string;
  difficulty?: Difficulty;
}

export interface CertificationInput {
  name: string;
  provider: string;
  domainId: number;
  difficulty: Difficulty;
  studyWeeks: number;
  examUrl: string;
  descriptionEn: string;
  descriptionAr: string;
}

export async function findAll(filters: CertificationFilters = {}): Promise<CertificationRecord[]> {
  const conditions: string[] = [];
  const params: (string | number)[] = [];

  if (filters.search) {
    conditions.push('name LIKE ?');
    params.push(`%${filters.search}%`);
  }
  if (filters.domainId) {
    conditions.push('domain_id = ?');
    params.push(filters.domainId);
  }
  if (filters.provider) {
    conditions.push('provider = ?');
    params.push(filters.provider);
  }
  if (filters.difficulty) {
    conditions.push('difficulty = ?');
    params.push(filters.difficulty);
  }

  const where = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
  const [rows] = await pool.query<CertificationRecord[]>(
    `SELECT * FROM certifications ${where} ORDER BY id`,
    params,
  );
  return rows;
}

export async function findById(id: number): Promise<CertificationRecord | null> {
  const [rows] = await pool.query<CertificationRecord[]>(
    'SELECT * FROM certifications WHERE id = ? LIMIT 1',
    [id],
  );
  return rows[0] ?? null;
}

export async function create(input: CertificationInput): Promise<CertificationRecord> {
  const [result] = await pool.query<ResultSetHeader>(
    `INSERT INTO certifications
      (name, provider, domain_id, difficulty, study_weeks, exam_url, description_en, description_ar)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      input.name,
      input.provider,
      input.domainId,
      input.difficulty,
      input.studyWeeks,
      input.examUrl,
      input.descriptionEn,
      input.descriptionAr,
    ],
  );
  const created = await findById(result.insertId);
  if (!created) {
    throw new Error('Failed to load the certification that was just created');
  }
  return created;
}

export async function update(
  id: number,
  input: Partial<CertificationInput>,
): Promise<CertificationRecord | null> {
  const current = await findById(id);
  if (!current) return null;

  await pool.query(
    `UPDATE certifications SET
      name = ?, provider = ?, domain_id = ?, difficulty = ?, study_weeks = ?,
      exam_url = ?, description_en = ?, description_ar = ?
     WHERE id = ?`,
    [
      input.name ?? current.name,
      input.provider ?? current.provider,
      input.domainId ?? current.domain_id,
      input.difficulty ?? current.difficulty,
      input.studyWeeks ?? current.study_weeks,
      input.examUrl ?? current.exam_url,
      input.descriptionEn ?? current.description_en,
      input.descriptionAr ?? current.description_ar,
      id,
    ],
  );
  return findById(id);
}

export async function remove(id: number): Promise<void> {
  await pool.query('DELETE FROM certifications WHERE id = ?', [id]);
}
