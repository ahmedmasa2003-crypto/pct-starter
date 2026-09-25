import type { ResultSetHeader, RowDataPacket } from 'mysql2';

import { pool } from '../config/db';

export type UserRole = 'student' | 'admin' | 'client';
export type UserStatus = 'active' | 'suspended';
export type UserLanguage = 'en' | 'ar';

export interface UserRecord extends RowDataPacket {
  id: number;
  full_name: string;
  email: string;
  password_hash: string;
  role: UserRole;
  bio: string | null;
  language: UserLanguage;
  institution_id: number | null;
  status: UserStatus;
  created_at: Date;
}

interface CreateUserInput {
  fullName: string;
  email: string;
  passwordHash: string;
  institutionId: number | null;
}

export async function findByEmail(email: string): Promise<UserRecord | null> {
  const [rows] = await pool.query<UserRecord[]>('SELECT * FROM users WHERE email = ? LIMIT 1', [
    email,
  ]);
  return rows[0] ?? null;
}

export async function findById(id: number): Promise<UserRecord | null> {
  const [rows] = await pool.query<UserRecord[]>('SELECT * FROM users WHERE id = ? LIMIT 1', [id]);
  return rows[0] ?? null;
}

export async function create(input: CreateUserInput): Promise<UserRecord> {
  const [result] = await pool.query<ResultSetHeader>(
    'INSERT INTO users (full_name, email, password_hash, institution_id) VALUES (?, ?, ?, ?)',
    [input.fullName, input.email, input.passwordHash, input.institutionId],
  );
  const created = await findById(result.insertId);
  if (!created) {
    throw new Error('Failed to load the user that was just created');
  }
  return created;
}
