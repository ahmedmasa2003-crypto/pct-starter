import type { RowDataPacket } from 'mysql2';

import { pool } from '../config/db';

export interface DomainRecord extends RowDataPacket {
  id: number;
  slug: string;
  name_en: string;
  name_ar: string;
  icon: string | null;
}

export async function findAll(): Promise<DomainRecord[]> {
  const [rows] = await pool.query<DomainRecord[]>('SELECT * FROM domains ORDER BY id');
  return rows;
}

export async function findById(id: number): Promise<DomainRecord | null> {
  const [rows] = await pool.query<DomainRecord[]>('SELECT * FROM domains WHERE id = ? LIMIT 1', [id]);
  return rows[0] ?? null;
}
