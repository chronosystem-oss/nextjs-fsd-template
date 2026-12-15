/*
 * nextjs-fsd-template
 * remove-task.test.ts
 *
 * Created by Kimiharu Miyakoshi on 2026/12/11.
 * Copyright © 2003-2026 Chronosystem Co., Ltd.
 * SPDX-License-Identifier: MIT OR Apache-2.0
 */

import { describe, expect, it } from 'vitest'

import { TaskSchema, type Task } from '@/entities/task'
import { err, ok } from '@/shared/lib'

import { removeTask, undoRemove, type TaskRemover } from './remove-task'

const task = TaskSchema.parse({ id: 't1', title: 'Ship', createdAt: '2026-12-11T00:00:00.000Z' })

const fakeRemover = (online: boolean): TaskRemover & { store: Map<string, Task> } => {
  const store = new Map([[task.id, task]])
  return {
    store,
    async remove(id) {
      if (!online) return err('offline')
      store.delete(id)
      return ok(undefined)
    },
    async restore(t) {
      if (!online) return err('offline')
      store.set(t.id, t)
      return ok(t)
    },
  }
}

describe('signals', () => {
  it('ties remove to the caller and leaves undo to the request timeout', async () => {
    const seen: { remove?: AbortSignal | undefined; restore?: AbortSignal | undefined } = {}
    const port: TaskRemover = {
      remove: async (_id, signal) => ((seen.remove = signal), ok(undefined)),
      restore: async (t, signal) => ((seen.restore = signal), ok(t)),
    }
    const scope = new AbortController()
    await removeTask(port, task, scope.signal)
    await undoRemove(port, task)
    expect(seen).toEqual({ remove: scope.signal, restore: undefined })
  })
})

describe('removeTask', () => {
  it('removes and then restores the same task on undo', async () => {
    const port = fakeRemover(true)
    expect((await removeTask(port, task)).ok).toBe(true)
    expect(port.store.has('t1')).toBe(false)
    expect(await undoRemove(port, task)).toEqual({ ok: true, value: task })
    expect(port.store.get('t1')).toEqual(task)
  })

  it('reports offline without touching the store', async () => {
    const port = fakeRemover(false)
    expect(await removeTask(port, task)).toEqual({ ok: false, error: 'offline' })
    expect(port.store.has('t1')).toBe(true)
  })
})
