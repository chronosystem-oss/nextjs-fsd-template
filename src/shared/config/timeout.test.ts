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
