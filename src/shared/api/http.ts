/*
 * nextjs-fsd-template
 * http.ts
 *
 * Created by Kimiharu Miyakoshi on 2026/12/11.
 * Copyright © 2003-2026 Chronosystem Co., Ltd.
 * SPDX-License-Identifier: MIT OR Apache-2.0
 */

import type { z } from 'zod'

import { REQUEST_TIMEOUT_MS } from '@/shared/config'
import { err, ok, type Result } from '@/shared/lib'

export type ApiError =
  | { kind: 'offline' }
  | { kind: 'timeout' }
  | { kind: 'cancelled' }
  | { kind: 'http'; status: number }
  | { kind: 'invalid-response'; issues: string[] }

export type RequestOptions = Omit<RequestInit, 'signal'> & {
  // The caller's scope: aborting it cancels the request, like cancelling a coroutine's Job.
  signal?: AbortSignal
  timeoutMs?: number
}

// Every response is parsed at the edge, so callers only ever see validated types.
export async function requestJson<S extends z.ZodType>(
  input: string,
  schema: S,
  { signal, timeoutMs = REQUEST_TIMEOUT_MS, ...init }: RequestOptions = {},
): Promise<Result<z.infer<S>, ApiError>> {
  const timeout = AbortSignal.timeout(timeoutMs)
  const combined = signal ? AbortSignal.any([signal, timeout]) : timeout
  // Cancellation wins over timeout: a caller that left does not care that the server was slow.
  const failure = (): ApiError =>
    signal?.aborted ? { kind: 'cancelled' } : timeout.aborted ? { kind: 'timeout' } : { kind: 'offline' }

  let response: Response
  try {
    const headers = new Headers(init.headers)
    if (!headers.has('content-type')) headers.set('content-type', 'application/json')
    response = await fetch(input, { ...init, headers, signal: combined })
  } catch {
    return err(failure())
  }
  if (!response.ok) return err({ kind: 'http', status: response.status })
  if (response.status === 204) return parse(schema, undefined)
  let body: unknown
  try {
    body = await response.json()
  } catch {
    return err(combined.aborted ? failure() : { kind: 'invalid-response', issues: ['body is not JSON'] })
  }
  return parse(schema, body)
}

function parse<S extends z.ZodType>(schema: S, body: unknown): Result<z.infer<S>, ApiError> {
  const parsed = schema.safeParse(body)
  if (parsed.success) return ok(parsed.data)
  return err({ kind: 'invalid-response', issues: parsed.error.issues.map((i) => i.message) })
}
