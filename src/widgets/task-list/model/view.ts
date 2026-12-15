/*
 * nextjs-fsd-template
 * view.ts
 *
 * Created by Kimiharu Miyakoshi on 2026/12/11.
 * Copyright © 2003-2026 Chronosystem Co., Ltd.
 * SPDX-License-Identifier: MIT OR Apache-2.0
 */

import { matchesQuery, type Task } from '@/entities/task'
import type { ApiError } from '@/shared/api'
import { assertNever } from '@/shared/lib'

export type LoadFailure = 'offline' | 'timeout' | 'failed'

// Every state the list can show; the view switches on `kind` with no fallthrough.
export type ListView =
  | { kind: 'loading' }
  | { kind: 'failed'; reason: LoadFailure }
  | { kind: 'empty' }
  | { kind: 'no-match'; query: string }
  | { kind: 'ready'; tasks: Task[] }

// TanStack Query reverts a cancelled fetch instead of storing its error; if one slips through, it is not a failure.
function failureOf(error: ApiError): LoadFailure | null {
  switch (error.kind) {
    case 'cancelled':
      return null
    case 'offline':
    case 'timeout':
      return error.kind
    case 'http':
    case 'invalid-response':
      return 'failed'
    default:
      return assertNever(error)
  }
}

export function toListView(data: Task[] | undefined, error: ApiError | null, query: string): ListView {
  const failure = error && failureOf(error)
  if (failure) return { kind: 'failed', reason: failure }
  if (!data) return { kind: 'loading' }
  if (data.length === 0) return { kind: 'empty' }
  const tasks = data.filter((task) => matchesQuery(task, query))
  return tasks.length === 0 ? { kind: 'no-match', query } : { kind: 'ready', tasks }
}
