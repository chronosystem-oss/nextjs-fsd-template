/*
 * nextjs-fsd-template
 * task.test.ts
 *
 * Created by Kimiharu Miyakoshi on 2026/12/11.
 * Copyright © 2003-2026 Chronosystem Co., Ltd.
 * SPDX-License-Identifier: MIT OR Apache-2.0
 */

import { describe, expect, expectTypeOf, it } from 'vitest'

import {
  matchesQuery,
  newTask,
  parseTaskId,
  parseTitle,
  TaskSchema,
  TITLE_MAX_LENGTH,
  type TaskId,
  type TaskTitle,
} from './task'

const task = TaskSchema.parse({ id: '1', title: 'Write release notes', createdAt: '2026-12-11T00:00:00.000Z' })

describe('parseTitle', () => {
  it('trims surrounding spaces', () => {
    expect(parseTitle('  Ship it  ')).toEqual({ ok: true, value: 'Ship it' })
  })
  it('accepts exactly the limit', () => {
    expect(parseTitle('a'.repeat(TITLE_MAX_LENGTH)).ok).toBe(true)
  })
  it('rejects blank titles', () => {
    expect(parseTitle('   ')).toEqual({ ok: false, error: 'empty' })
  })
  it('rejects titles over the limit', () => {
    expect(parseTitle('a'.repeat(TITLE_MAX_LENGTH + 1))).toEqual({ ok: false, error: 'too-long' })
  })
  it('returns a branded title, not a plain string', () => {
    const result = parseTitle('Ship')
    if (!result.ok) throw new Error('expected ok')
    expectTypeOf(result.value).toEqualTypeOf<TaskTitle>()
    expectTypeOf<string>().not.toEqualTypeOf<TaskTitle>()
  })
})

describe('parseTaskId', () => {
  it('accepts a non-empty id', () => {
    expect(parseTaskId('abc')).toEqual({ ok: true, value: 'abc' })
  })
  it('rejects an empty id', () => {
    expect(parseTaskId('')).toEqual({ ok: false, error: 'invalid-id' })
  })
})

describe('newTask', () => {
  it('stamps the creation time in UTC', () => {
    const id = parseTaskId('t1')
    const title = parseTitle('Ship')
    if (!id.ok || !title.ok) throw new Error('expected ok')
    expect(newTask(id.value, title.value, new Date(Date.UTC(2026, 11, 11, 9)))).toEqual({
      id: 't1',
      title: 'Ship',
      createdAt: '2026-12-11T09:00:00.000Z',
    })
  })
})

describe('TaskSchema', () => {
  it('accepts a valid task', () => {
    expect(TaskSchema.safeParse(task).success).toBe(true)
  })
  it('rejects a non-UTC timestamp', () => {
    expect(TaskSchema.safeParse({ ...task, createdAt: '2026-12-11 09:00' }).success).toBe(false)
  })
  it('rejects a blank title from the server', () => {
    expect(TaskSchema.safeParse({ ...task, title: '  ' }).success).toBe(false)
  })
  it('brands the id', () => {
    expectTypeOf(task.id).toEqualTypeOf<TaskId>()
  })
})

describe('matchesQuery', () => {
  it('matches case-insensitively', () => {
    expect(matchesQuery(task, 'RELEASE')).toBe(true)
  })
  it('matches everything for an empty query', () => {
    expect(matchesQuery(task, '  ')).toBe(true)
  })
  it('excludes non-matching tasks', () => {
    expect(matchesQuery(task, 'invoice')).toBe(false)
  })
})
