/*
 * nextjs-fsd-template
 * view.test.ts
 *
 * Created by Kimiharu Miyakoshi on 2026/12/11.
 * Copyright © 2003-2026 Chronosystem Co., Ltd.
 * SPDX-License-Identifier: MIT OR Apache-2.0
 */

import { describe, expect, it } from 'vitest'

import { TaskSchema, type Task } from '@/entities/task'
import type { ApiError } from '@/shared/api'

import { toListView, type ListView } from './view'

const task: Task = TaskSchema.parse({ id: '1', title: 'Ship', createdAt: '2026-12-11T00:00:00.000Z' })

const cases: [string, Task[] | undefined, ApiError | null, string, ListView][] = [
  ['loading', undefined, null, '', { kind: 'loading' }],
  ['offline', undefined, { kind: 'offline' }, '', { kind: 'failed', reason: 'offline' }],
  ['timeout', undefined, { kind: 'timeout' }, '', { kind: 'failed', reason: 'timeout' }],
  ['http error', [task], { kind: 'http', status: 500 }, '', { kind: 'failed', reason: 'failed' }],
  ['bad response', undefined, { kind: 'invalid-response', issues: [] }, '', { kind: 'failed', reason: 'failed' }],
  ['stray cancelled error before data', undefined, { kind: 'cancelled' }, '', { kind: 'loading' }],
  ['stray cancelled error keeps data', [task], { kind: 'cancelled' }, '', { kind: 'ready', tasks: [task] }],
  ['empty', [], null, '', { kind: 'empty' }],
  ['no match', [task], null, 'zzz', { kind: 'no-match', query: 'zzz' }],
  ['ready', [task], null, 'sh', { kind: 'ready', tasks: [task] }],
]

describe('toListView', () => {
  it.each(cases)('%s', (_name, data, error, query, expected) => {
    expect(toListView(data, error, query)).toEqual(expected)
  })
})
