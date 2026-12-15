/*
 * nextjs-fsd-template
 * task-service.test.ts
 *
 * Created by Kimiharu Miyakoshi on 2026/12/11.
 * Copyright © 2003-2026 Chronosystem Co., Ltd.
 * SPDX-License-Identifier: MIT OR Apache-2.0
 */

import { describe, expect, it } from 'vitest'

import type { Task, TaskId } from '@/entities/task'
import type { Clock, IdGenerator } from '@/shared/lib'

import { createTaskService, type TaskStore } from './task-service'

const fixedClock: Clock = { now: () => new Date(Date.UTC(2026, 11, 11, 9)) }
const sequentialIds = (): IdGenerator => {
  let n = 0
  return { next: () => `id-${++n}` }
}
const fakeStore = (): TaskStore & { tasks: Map<TaskId, Task> } => {
  const tasks = new Map<TaskId, Task>()
  return {
    tasks,
    list: async (signal) => (signal?.throwIfAborted(), [...tasks.values()]),
    put: async (task, signal) => {
      signal?.throwIfAborted()
      tasks.set(task.id, task)
    },
    remove: async (id, signal) => (signal?.throwIfAborted(), tasks.delete(id)),
  }
}
const setup = (ids: IdGenerator = sequentialIds()) => {
  const store = fakeStore()
  return { store, service: createTaskService({ store, clock: fixedClock, ids }) }
}

describe('create', () => {
  it('stores a task with a generated id and the clock time', async () => {
    const { store, service } = setup()
    const result = await service.create('  Ship  ')
    expect(result).toEqual({ ok: true, value: { id: 'id-1', title: 'Ship', createdAt: '2026-12-11T09:00:00.000Z' } })
    expect(store.tasks.size).toBe(1)
  })

  it('rejects an invalid title without storing', async () => {
    const { store, service } = setup()
    expect(await service.create('')).toEqual({ ok: false, error: { kind: 'invalid-title', reason: 'empty' } })
    expect(store.tasks.size).toBe(0)
  })

  it('rejects an empty generated id', async () => {
    const { service } = setup({ next: () => '' })
    expect(await service.create('Ship')).toEqual({ ok: false, error: { kind: 'invalid-id' } })
  })
})

describe('cancellation', () => {
  it('stops before writing when the request is gone', async () => {
    const { store, service } = setup()
    const gone = AbortSignal.abort()
    await expect(service.create('Ship', gone)).rejects.toMatchObject({ name: 'AbortError' })
    expect(store.tasks.size).toBe(0)
  })

  it('passes the signal to every store call', async () => {
    const { service } = setup()
    const gone = AbortSignal.abort()
    await expect(service.list(gone)).rejects.toMatchObject({ name: 'AbortError' })
    await expect(service.remove('a', gone)).rejects.toMatchObject({ name: 'AbortError' })
  })
})

describe('restore', () => {
  const body = { id: 'a', title: 'Ship', createdAt: '2026-12-11T09:00:00.000Z' }

  it('puts the same task back', async () => {
    const { store, service } = setup()
    expect((await service.restore('a', body)).ok).toBe(true)
    expect(store.tasks.get('a' as TaskId)).toEqual(body)
  })

  it('rejects a body that is not a task', async () => {
    const { service } = setup()
    expect(await service.restore('a', { id: 'a' })).toEqual({ ok: false, error: { kind: 'invalid-task' } })
  })

  it('rejects a body for another id', async () => {
    const { service } = setup()
    expect(await service.restore('b', body)).toEqual({ ok: false, error: { kind: 'id-mismatch' } })
  })
})

describe('remove', () => {
  it('removes an existing task', async () => {
    const { service } = setup()
    const created = await service.create('Ship')
    if (!created.ok) throw new Error('expected ok')
    expect(await service.remove(created.value.id)).toEqual({ ok: true, value: undefined })
  })

  it('reports a missing task', async () => {
    const { service } = setup()
    expect(await service.remove('nope')).toEqual({ ok: false, error: { kind: 'not-found' } })
  })

  it('rejects an empty id', async () => {
    const { service } = setup()
    expect(await service.remove('')).toEqual({ ok: false, error: { kind: 'invalid-id' } })
  })
})
