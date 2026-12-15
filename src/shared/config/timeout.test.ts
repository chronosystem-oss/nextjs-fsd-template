/*
 * nextjs-fsd-template
 * timeout.test.ts
 *
 * Created by Kimiharu Miyakoshi on 2026/12/11.
 * Copyright © 2003-2026 Chronosystem Co., Ltd.
 * SPDX-License-Identifier: MIT OR Apache-2.0
 */

import { describe, expect, it } from 'vitest'

import { DEFAULT_REQUEST_TIMEOUT_MS, parseTimeoutMs } from './timeout'

describe('parseTimeoutMs', () => {
  it('reads a positive number', () => {
    expect(parseTimeoutMs('2000')).toBe(2000)
  })

  it.each([undefined, '', ' ', 'abc', '0', '-5', 'Infinity'])('falls back for %j', (raw) => {
    expect(parseTimeoutMs(raw)).toBe(DEFAULT_REQUEST_TIMEOUT_MS)
  })
})
