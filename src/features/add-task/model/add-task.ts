import { parseTitle, type Task, type TitleError } from '@/entities/task'
import { err, type Result } from '@/shared/lib'

export type SaveError = 'offline' | 'failed'

// Port: the use case states what it needs; the api segment supplies an adapter.
export interface TaskCreator {
  create(title: string): Promise<Result<Task, SaveError>>
}

export type AddTaskError = { kind: 'invalid'; reason: TitleError } | { kind: 'save'; reason: SaveError }

export async function addTask(port: TaskCreator, rawTitle: string): Promise<Result<Task, AddTaskError>> {
  const title = parseTitle(rawTitle)
  if (!title.ok) return err({ kind: 'invalid', reason: title.error })
  const saved = await port.create(title.value)
  if (!saved.ok) return err({ kind: 'save', reason: saved.error })
  return saved
}
