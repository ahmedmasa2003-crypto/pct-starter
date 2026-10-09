import type { RowDataPacket } from 'mysql2';

import { pool } from '../config/db';

export interface InstitutionRecord extends RowDataPacket {
  id: number;
  name: string;
  type: 'university' | 'college' | 'company';
  join_code: string;
  created_at: Date;
}

export async function findByJoinCode(joinCode: string): Promise<InstitutionRecord | null> {
  const [rows] = await pool.query<InstitutionRecord[]>(
    'SELECT * FROM institutions WHERE join_code = ? LIMIT 1',
    [joinCode],
  );
  return rows[0] ?? null;
}

export async function findById(id: number): Promise<InstitutionRecord | null> {
  const [rows] = await pool.query<InstitutionRecord[]>(
    'SELECT * FROM institutions WHERE id = ? LIMIT 1',
    [id],
  );
  return rows[0] ?? null;
}

export async function updateJoinCode(id: number, joinCode: string): Promise<void> {
  await pool.query('UPDATE institutions SET join_code = ? WHERE id = ?', [joinCode, id]);
}
