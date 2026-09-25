import mysql from 'mysql2/promise';

import { env } from './env';

// A shared connection pool — reused by every repository instead of opening a
// new MySQL connection per request.
export const pool = mysql.createPool({
  host: env.DB_HOST,
  port: env.DB_PORT,
  user: env.DB_USER,
  password: env.DB_PASSWORD,
  database: env.DB_NAME,
  waitForConnections: true,
  connectionLimit: 10,
});
