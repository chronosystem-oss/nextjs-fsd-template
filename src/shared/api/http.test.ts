/*
 * nextjs-fsd-template
 * http.test.ts
 *
 * Created by Kimiharu Miyakoshi on 2026/12/11.
 * Copyright © 2003-2026 Chronosystem Co., Ltd.
 * SPDX-License-Identifier: MIT OR Apache-2.0
 */

import { delay, http, HttpResponse } from 'msw'
import { setupServer } from 'msw/node'
import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest'
import { z } from 'zod'

import { requestJson } from './http'

const URL = 'http://localhost/api/thing'
const Thing = z.object({ id: z.string() })
const server = setupServer()

beforeAll(() => server.listen({ onUnhandledFrame: 'error' }))
afterEach(() => server.resetHandlers())
afterAll(() => server.close())

describe('requestJson', () => {
  it('returns the parsed body', async () => {
    server.use(http.get(URL, () => HttpResponse.json({ id: 'a' })))
    expect(await requestJson(URL, Thing)).toEqual({ ok: true, value: { id: 'a' } })
  })

  it('rejects a body that does not match the schema', async () => {
    server.use(http.get(URL, () => HttpResponse.json({ id: 1 })))
    const result = await requestJson(URL, Thing)
    expect(!result.ok && result.error.kind).toBe('invalid-response')
  })

  it('reports an HTTP failure with its status', async () => {
    server.use(http.get(URL, () => new HttpResponse(null, { status: 503 })))
    expect(await requestJson(URL, Thing)).toEqual({ ok: false, error: { kind: 'http', status: 503 } })
  })

  it('reports a network failure as offline', async () => {
    server.use(http.get(URL, () => HttpResponse.error()))
    expect(await requestJson(URL, Thing)).toEqual({ ok: false, error: { kind: 'offline' } })
  })

  it('gives up after the timeout', async () => {
    server.use(http.get(URL, async () => (await delay('infinite'), HttpResponse.json({ id: 'a' }))))
    expect(await requestJson(URL, Thing, { timeoutMs: 50 })).toEqual({ ok: false, error: { kind: 'timeout' } })
  })

  it('reports cancelled when the caller aborts', async () => {
    server.use(http.get(URL, async () => (await delay('infinite'), HttpResponse.json({ id: 'a' }))))
    const scope = new AbortController()
    const pending = requestJson(URL, Thing, { signal: scope.signal })
    scope.abort()
    expect(await pending).toEqual({ ok: false, error: { kind: 'cancelled' } })
  })

  it('reports cancelled for a signal aborted before the request starts', async () => {
    const scope = new AbortController()
    scope.abort()
    expect(await requestJson(URL, Thing, { signal: scope.signal, timeoutMs: 1 })).toEqual({
      ok: false,
      error: { kind: 'cancelled' },
    })
  })

  it('accepts 204 for an empty schema', async () => {
    server.use(http.delete(URL, () => new HttpResponse(null, { status: 204 })))
    expect(await requestJson(URL, z.undefined(), { method: 'DELETE' })).toEqual({ ok: true, value: undefined })
  })
})
