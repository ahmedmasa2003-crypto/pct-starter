/** Jest config for the PCT API server (TypeScript via ts-jest). */
module.exports = {
  preset: 'ts-jest',
  testEnvironment: 'node',
  testMatch: ['**/src/**/*.test.ts'],
  clearMocks: true,
};
