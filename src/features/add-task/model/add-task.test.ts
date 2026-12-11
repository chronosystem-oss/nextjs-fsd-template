import { describe, expect, it } from 'vitest'

import type { Task } from '@/entities/task'
import { err, ok } from '@/shared/lib'

import { addTask, type TaskCreator } from './add-task'

const fakeCreator = (result: 'ok' | 'offline'): TaskCreator & { calls: string[] } => {
  const calls: string[] = []
  return {
    calls,
    async create(title) {
      calls.push(title)
      if (result === 'offline') return err('offline')
      const task: Task = { id: 't1', title, done: false, createdAt: '2026-12-11T00:00:00.000Z' }
      return ok(task)
    },
  }
}

describe('addTask', () => {
  it('saves a trimmed title', async () => {
    const port = fakeCreator('ok')
    const result = await addTask(port, '  Plan sprint ')
    expect(result.ok && result.value.title).toBe('Plan sprint')
    expect(port.calls).toEqual(['Plan sprint'])
  })

  it('does not call the port for an invalid title', async () => {
    const port = fakeCreator('ok')
    expect(await addTask(port, ' ')).toEqual({ ok: false, error: { kind: 'invalid', reason: 'empty' } })
    expect(port.calls).toEqual([])
  })

  it('reports a save failure', async () => {
    expect(await addTask(fakeCreator('offline'), 'Plan sprint')).toEqual({
      ok: false,
      error: { kind: 'save', reason: 'offline' },
    })
  })
})
