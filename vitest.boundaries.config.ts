/*
 * nextjs-fsd-template
 * vitest.boundaries.config.ts
 *
 * Created by Kimiharu Miyakoshi on 2026/12/11.
 * Copyright © 2003-2026 Chronosystem Co., Ltd.
 * SPDX-License-Identifier: MIT OR Apache-2.0
 */

import { defineConfig } from 'vitest/config'

// Runs ESLint over fixtures, which is slow: kept out of the unit test run.
export default defineConfig({
  test: {
    include: ['tests/boundaries/**/*.test.ts'],
    environment: 'node',
    testTimeout: 60_000,
  },
})
