import { describe, expect, it } from 'vitest'

import type { Task } from '@/entities/task'

import { toListView } from './view'

const task: Task = { id: '1', title: 'Ship', done: false, createdAt: '2026-12-11T00:00:00.000Z' }

describe('toListView', () => {
  it.each([
    ['loading', undefined, null, '', { kind: 'loading' }],
    ['offline', undefined, { kind: 'offline' } as const, '', { kind: 'failed', offline: true }],
    ['http error', [task], { kind: 'http', status: 500 } as const, '', { kind: 'failed', offline: false }],
    ['empty', [], null, '', { kind: 'empty' }],
    ['no match', [task], null, 'zzz', { kind: 'no-match', query: 'zzz' }],
    ['ready', [task], null, 'sh', { kind: 'ready', tasks: [task] }],
  ])('%s', (_name, data, error, query, expected) => {
    expect(toListView(data, error, query)).toEqual(expected)
  })
})
