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
  role?: UserRole;
}

export interface UserFilters {
  search?: string;
  role?: UserRole;
  institutionId?: number;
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

export async function findAll(filters: UserFilters = {}): Promise<UserRecord[]> {
  const conditions: string[] = [];
  const params: (string | number)[] = [];

  if (filters.search) {
    conditions.push('(full_name LIKE ? OR email LIKE ?)');
    params.push(`%${filters.search}%`, `%${filters.search}%`);
  }
  if (filters.role) {
    conditions.push('role = ?');
    params.push(filters.role);
  }
  if (filters.institutionId !== undefined) {
    conditions.push('institution_id = ?');
    params.push(filters.institutionId);
  }

  const where = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
  const [rows] = await pool.query<UserRecord[]>(
    `SELECT * FROM users ${where} ORDER BY created_at DESC`,
    params,
  );
  return rows;
}

export async function count(filters: UserFilters = {}): Promise<number> {
  const rows = await findAll(filters);
  return rows.length;
}

export async function create(input: CreateUserInput): Promise<UserRecord> {
  const [result] = await pool.query<ResultSetHeader>(
    'INSERT INTO users (full_name, email, password_hash, institution_id, role) VALUES (?, ?, ?, ?, ?)',
    [input.fullName, input.email, input.passwordHash, input.institutionId, input.role ?? 'student'],
  );
  const created = await findById(result.insertId);
  if (!created) {
    throw new Error('Failed to load the user that was just created');
  }
  return created;
}

interface ProfileUpdateInput {
  fullName?: string;
  bio?: string | null;
  language?: UserLanguage;
  institutionId?: number | null;
}

export async function updateProfile(id: number, input: ProfileUpdateInput): Promise<UserRecord | null> {
  const current = await findById(id);
  if (!current) return null;

  await pool.query(
    'UPDATE users SET full_name = ?, bio = ?, language = ?, institution_id = ? WHERE id = ?',
    [
      input.fullName ?? current.full_name,
      input.bio === undefined ? current.bio : input.bio,
      input.language ?? current.language,
      input.institutionId === undefined ? current.institution_id : input.institutionId,
      id,
    ],
  );
  return findById(id);
}

export async function updatePasswordHash(id: number, passwordHash: string): Promise<void> {
  await pool.query('UPDATE users SET password_hash = ? WHERE id = ?', [passwordHash, id]);
}

export async function updateStatus(id: number, status: UserStatus): Promise<void> {
  await pool.query('UPDATE users SET status = ? WHERE id = ?', [status, id]);
}

export async function updateRole(id: number, role: UserRole): Promise<void> {
  await pool.query('UPDATE users SET role = ? WHERE id = ?', [role, id]);
}

export async function remove(id: number): Promise<void> {
  await pool.query('DELETE FROM users WHERE id = ?', [id]);
}
