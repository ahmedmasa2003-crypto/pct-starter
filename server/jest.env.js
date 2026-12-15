// Test-only settings, loaded by Jest before every test file (see jest.config.js).
//
// The tests replace the database with fakes, so these values never reach a real
// MySQL server — they only satisfy the start-up check in src/config/env.ts.
// They are set before dotenv runs, and dotenv never overrides a value that is
// already set, so the tests never read a developer's own server/.env. That is
// why `npm test` works straight after `npm install`, without creating .env.
Object.assign(process.env, {
  NODE_ENV: 'test',
  DB_HOST: 'localhost',
  DB_PORT: '3306',
  DB_USER: 'pct_test',
  DB_PASSWORD: 'not-used-by-the-tests',
  DB_NAME: 'pct_test',
  JWT_SECRET: 'test-only-secret-used-by-jest-and-nowhere-else',
  JWT_EXPIRES_IN: '24h',
  CORS_ORIGIN: 'http://localhost:8081',
});
