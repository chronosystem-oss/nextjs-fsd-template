import { http, HttpResponse } from 'msw'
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

  it('accepts 204 for an empty schema', async () => {
    server.use(http.delete(URL, () => new HttpResponse(null, { status: 204 })))
    expect(await requestJson(URL, z.undefined(), { method: 'DELETE' })).toEqual({ ok: true, value: undefined })
  })
})
