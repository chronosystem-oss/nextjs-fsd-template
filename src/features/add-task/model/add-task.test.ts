/*
 * nextjs-fsd-template
 * add-task.test.ts
 *
 * Created by Kimiharu Miyakoshi on 2026/12/11.
 * Copyright © 2003-2026 Chronosystem Co., Ltd.
 * SPDX-License-Identifier: MIT OR Apache-2.0
 */

import { describe, expect, it } from 'vitest'

import { newTask, parseTaskId } from '@/entities/task'
import { err, ok } from '@/shared/lib'

import { addTask, type TaskCreator } from './add-task'

const fakeCreator = (
  result: 'ok' | 'offline',
): TaskCreator & { calls: string[]; signals: (AbortSignal | undefined)[] } => {
  const calls: string[] = []
  const signals: (AbortSignal | undefined)[] = []
  return {
    calls,
    signals,
    async create(title, signal) {
      calls.push(title)
      signals.push(signal)
      if (result === 'offline') return err('offline')
      const id = parseTaskId('t1')
      if (!id.ok) throw new Error('bad fixture')
      return ok(newTask(id.value, title, new Date(Date.UTC(2026, 11, 11))))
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

  it('passes the caller signal to the port', async () => {
    const port = fakeCreator('ok')
    const scope = new AbortController()
    await addTask(port, 'Ship', scope.signal)
    expect(port.signals).toEqual([scope.signal])
  })

  it('only accepts validated titles at the port', () => {
    const port = fakeCreator('ok')
    // @ts-expect-error a plain string must go through parseTitle first
    void port.create('unchecked')
  })
})
