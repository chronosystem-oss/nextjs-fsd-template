import type { z } from 'zod'

import { err, ok, type Result } from '@/shared/lib'

export type ApiError =
  { kind: 'offline' } | { kind: 'http'; status: number } | { kind: 'invalid-response'; issues: string[] }

// Every response is parsed at the edge, so callers only ever see validated types.
export async function requestJson<S extends z.ZodType>(
  input: string,
  schema: S,
  init: RequestInit = {},
): Promise<Result<z.infer<S>, ApiError>> {
  let response: Response
  try {
    const headers = new Headers(init.headers)
    if (!headers.has('content-type')) headers.set('content-type', 'application/json')
    response = await fetch(input, { ...init, headers })
  } catch {
    return err({ kind: 'offline' })
  }
  if (!response.ok) return err({ kind: 'http', status: response.status })
  if (response.status === 204) return parse(schema, undefined)
  let body: unknown
  try {
    body = await response.json()
  } catch {
    return err({ kind: 'invalid-response', issues: ['body is not JSON'] })
  }
  return parse(schema, body)
}

function parse<S extends z.ZodType>(schema: S, body: unknown): Result<z.infer<S>, ApiError> {
  const parsed = schema.safeParse(body)
  if (parsed.success) return ok(parsed.data)
  return err({ kind: 'invalid-response', issues: parsed.error.issues.map((i) => i.message) })
}
