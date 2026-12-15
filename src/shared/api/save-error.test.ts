/*
 * nextjs-fsd-template
 * save-error.test.ts
 *
 * Created by Kimiharu Miyakoshi on 2026/12/11.
 * Copyright © 2003-2026 Chronosystem Co., Ltd.
 * SPDX-License-Identifier: MIT OR Apache-2.0
 */

import { describe, expect, it } from 'vitest'

import type { SaveError } from '@/shared/lib'

import type { ApiError } from './http'
import { toSaveError } from './save-error'

const cases: [ApiError, SaveError][] = [
  [{ kind: 'offline' }, 'offline'],
  [{ kind: 'timeout' }, 'timeout'],
  [{ kind: 'cancelled' }, 'cancelled'],
  [{ kind: 'http', status: 500 }, 'failed'],
  [{ kind: 'invalid-response', issues: [] }, 'failed'],
]

describe('toSaveError', () => {
  it.each(cases)('maps %o to %s', (error, expected) => {
    expect(toSaveError(error)).toBe(expected)
  })
})
