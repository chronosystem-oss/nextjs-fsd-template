import { defineConfig, devices } from '@playwright/test'

const PORT = Number(process.env.PORT ?? 3501)

export default defineConfig({
  testDir: 'tests/e2e',
  use: { baseURL: `http://localhost:${PORT}` },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
    { name: 'webkit', use: { ...devices['Desktop Safari'] } },
  ],
  webServer: {
    command: `pnpm build && PORT=${PORT} pnpm start`,
    url: `http://localhost:${PORT}/en/tasks`,
    reuseExistingServer: false,
    timeout: 180_000,
  },
})
