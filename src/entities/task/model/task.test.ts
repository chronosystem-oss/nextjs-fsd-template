import { describe, expect, it } from 'vitest'

import { matchesQuery, parseTitle, TaskSchema, TITLE_MAX_LENGTH } from './task'

const task = { id: '1', title: 'Write release notes', done: false, createdAt: '2026-12-11T00:00:00.000Z' }

describe('parseTitle', () => {
  it('trims surrounding spaces', () => {
    expect(parseTitle('  Ship it  ')).toEqual({ ok: true, value: 'Ship it' })
  })
  it('rejects blank titles', () => {
    expect(parseTitle('   ')).toEqual({ ok: false, error: 'empty' })
  })
  it('rejects titles over the limit', () => {
    expect(parseTitle('a'.repeat(TITLE_MAX_LENGTH + 1))).toEqual({ ok: false, error: 'too-long' })
  })
})

describe('TaskSchema', () => {
  it('accepts a valid task', () => {
    expect(TaskSchema.safeParse(task).success).toBe(true)
  })
  it('rejects a non-UTC timestamp', () => {
    expect(TaskSchema.safeParse({ ...task, createdAt: '2026-12-11 09:00' }).success).toBe(false)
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
