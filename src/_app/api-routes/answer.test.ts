/*
 * nextjs-fsd-template
 * answer.test.ts
 *
 * Created by Kimiharu Miyakoshi on 2026/12/11.
 * Copyright © 2003-2026 Chronosystem Co., Ltd.
 * SPDX-License-Identifier: MIT OR Apache-2.0
 */

import { describe, expect, it } from 'vitest'

import { answer, CLIENT_CLOSED } from './answer'

const URL = 'http://localhost/api/tasks'

describe('answer', () => {
  it('returns the handler response', async () => {
    const response = await answer(new Request(URL), async () => new Response(null, { status: 204 }))
    expect(response.status).toBe(204)
  })

  it('answers 499 when the client aborted', async () => {
    const scope = new AbortController()
    scope.abort()
    const response = await answer(new Request(URL, { signal: scope.signal }), async () => {
      throw scope.signal.reason
    })
    expect(response.status).toBe(CLIENT_CLOSED)
  })

  it('rethrows a real failure', async () => {
    await expect(
      answer(new Request(URL), async () => {
        throw new Error('disk full')
      }),
    ).rejects.toThrow('disk full')
  })
})
