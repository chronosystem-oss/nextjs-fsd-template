/*
 * nextjs-fsd-template
 * playwright.config.ts
 *
 * Created by Kimiharu Miyakoshi on 2026/12/11.
 * Copyright © 2003-2026 Chronosystem Co., Ltd.
 * SPDX-License-Identifier: MIT OR Apache-2.0
 */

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
    // A short request timeout lets the timeout state appear within the default expect timeout.
    env: { NEXT_PUBLIC_REQUEST_TIMEOUT_MS: '2000' },
    timeout: 180_000,
  },
})
