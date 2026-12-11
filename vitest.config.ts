import { fileURLToPath } from 'node:url'

import { defineConfig } from 'vitest/config'

// Model and adapter tests run in Node; component tests opt into jsdom per file.
export default defineConfig({
  oxc: { jsx: { runtime: 'automatic' } },
  resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
  test: {
    include: ['src/**/*.test.{ts,tsx}', 'scripts/**/*.test.mjs'],
    environment: 'node',
  },
})
