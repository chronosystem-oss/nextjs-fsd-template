import { defineConfig } from 'vitest/config'

// Runs ESLint over fixtures, which is slow: kept out of the unit test run.
export default defineConfig({
  test: {
    include: ['tests/boundaries/**/*.test.ts'],
    environment: 'node',
    testTimeout: 60_000,
  },
})
