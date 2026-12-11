import { z } from 'zod'

import { err, ok, type Result } from '@/shared/lib'

export const TITLE_MAX_LENGTH = 120

export const TaskSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1).max(TITLE_MAX_LENGTH),
  done: z.boolean(),
  // Stored and sent in UTC; only the view formats it for the reader's locale.
  createdAt: z.iso.datetime(),
})
export type Task = z.infer<typeof TaskSchema>

export const TaskListSchema = z.array(TaskSchema)

export type TitleError = 'empty' | 'too-long'

export function parseTitle(raw: string): Result<string, TitleError> {
  const title = raw.trim()
  if (title.length === 0) return err('empty')
  if (title.length > TITLE_MAX_LENGTH) return err('too-long')
  return ok(title)
}

export function matchesQuery(task: Task, query: string): boolean {
  const q = query.trim().toLocaleLowerCase()
  return q === '' || task.title.toLocaleLowerCase().includes(q)
}
