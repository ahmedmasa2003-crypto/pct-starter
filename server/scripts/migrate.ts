import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

import type { RowDataPacket } from 'mysql2';

import { pool } from '../src/config/db';

// Relative to where the command is run (the server folder, both with tsx and
// from the compiled dist/), so the same file works in development and online.
const MIGRATIONS_DIR = join(process.cwd(), 'migrations');

interface MigrationRow extends RowDataPacket {
  name: string;
}

async function ensureMigrationsTable(): Promise<void> {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS schema_migrations (
      name VARCHAR(255) PRIMARY KEY,
      applied_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
  `);
}

async function getAppliedMigrations(): Promise<Set<string>> {
  const [rows] = await pool.query<MigrationRow[]>('SELECT name FROM schema_migrations');
  return new Set(rows.map((row) => row.name));
}

async function run(): Promise<void> {
  await ensureMigrationsTable();
  const applied = await getAppliedMigrations();

  const files = readdirSync(MIGRATIONS_DIR)
    .filter((file) => file.endsWith('.sql'))
    .sort();

  for (const file of files) {
    if (applied.has(file)) {
      continue;
    }
    const sql = readFileSync(join(MIGRATIONS_DIR, file), 'utf8');
    console.log(`Applying migration: ${file}`);
    await pool.query(sql);
    await pool.query('INSERT INTO schema_migrations (name) VALUES (?)', [file]);
  }

  console.log('Migrations up to date.');
  await pool.end();
}

run().catch((error: unknown) => {
  console.error('Migration failed:', error);
  process.exit(1);
});
