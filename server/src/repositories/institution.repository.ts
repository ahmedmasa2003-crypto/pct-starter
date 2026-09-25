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
