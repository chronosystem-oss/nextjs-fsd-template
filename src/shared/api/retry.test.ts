/*
 * nextjs-fsd-template
 * retry.test.ts
 *
 * Created by Kimiharu Miyakoshi on 2026/12/11.
 * Copyright © 2003-2026 Chronosystem Co., Ltd.
 * SPDX-License-Identifier: MIT OR Apache-2.0
 */

import { describe, expect, it } from 'vitest'

import type { ApiError } from './http'
import { shouldRetry } from './retry'

const cases: [ApiError, boolean][] = [
  [{ kind: 'http', status: 503 }, true],
  [{ kind: 'http', status: 404 }, false],
  [{ kind: 'timeout' }, false],
  [{ kind: 'offline' }, false],
  [{ kind: 'cancelled' }, false],
  [{ kind: 'invalid-response', issues: [] }, false],
]

describe('shouldRetry', () => {
  it.each(cases)('first failure %o → %s', (error, expected) => {
    expect(shouldRetry(0, error)).toBe(expected)
  })

  it('stops after one automatic retry', () => {
    expect(shouldRetry(1, { kind: 'http', status: 503 })).toBe(false)
  })
})
