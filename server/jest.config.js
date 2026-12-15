/** Jest config for the PCT API server (TypeScript via ts-jest). */
module.exports = {
  preset: 'ts-jest',
  testEnvironment: 'node',
  testMatch: ['**/src/**/*.test.ts'],
  // Fixed test settings, so the tests never need (or read) server/.env.
  setupFiles: ['<rootDir>/jest.env.js'],
  clearMocks: true,
};
