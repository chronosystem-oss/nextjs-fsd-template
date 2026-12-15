/*
 * nextjs-fsd-template
 * task.ts
 *
 * Created by Kimiharu Miyakoshi on 2026/12/11.
 * Copyright © 2003-2026 Chronosystem Co., Ltd.
 * SPDX-License-Identifier: MIT OR Apache-2.0
 */

import { z } from 'zod'

import { err, ok, type Result } from '@/shared/lib'

export const TITLE_MAX_LENGTH = 120

// Value objects: a branded type can only come from parsing, so unchecked strings cannot reach a port.
export const TaskIdSchema = z.string().min(1).brand<'TaskId'>()
export type TaskId = z.infer<typeof TaskIdSchema>

export const TaskTitleSchema = z.string().trim().min(1).max(TITLE_MAX_LENGTH).brand<'TaskTitle'>()
export type TaskTitle = z.infer<typeof TaskTitleSchema>

export const TaskSchema = z.object({
  id: TaskIdSchema,
  title: TaskTitleSchema,
  // Stored and sent in UTC; only the view formats it for the reader's locale.
  createdAt: z.iso.datetime(),
})
export type Task = z.infer<typeof TaskSchema>

export const TaskListSchema = z.array(TaskSchema)

export type TitleError = 'empty' | 'too-long'

export function parseTitle(raw: string): Result<TaskTitle, TitleError> {
  const trimmed = raw.trim()
  if (trimmed.length === 0) return err('empty')
  if (trimmed.length > TITLE_MAX_LENGTH) return err('too-long')
  return ok(TaskTitleSchema.parse(trimmed))
}

export function parseTaskId(raw: string): Result<TaskId, 'invalid-id'> {
  const parsed = TaskIdSchema.safeParse(raw)
  return parsed.success ? ok(parsed.data) : err('invalid-id')
}

export function newTask(id: TaskId, title: TaskTitle, now: Date): Task {
  return { id, title, createdAt: now.toISOString() }
}

export function matchesQuery(task: Task, query: string): boolean {
  const q = query.trim().toLocaleLowerCase()
  return q === '' || task.title.toLocaleLowerCase().includes(q)
}
