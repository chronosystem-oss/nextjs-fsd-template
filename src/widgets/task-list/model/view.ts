import { matchesQuery, type Task } from '@/entities/task'
import type { ApiError } from '@/shared/api'

// Every state the list can show; the view switches on `kind` with no fallthrough.
export type ListView =
  | { kind: 'loading' }
  | { kind: 'failed'; offline: boolean }
  | { kind: 'empty' }
  | { kind: 'no-match'; query: string }
  | { kind: 'ready'; tasks: Task[] }

export function toListView(data: Task[] | undefined, error: ApiError | null, query: string): ListView {
  if (error) return { kind: 'failed', offline: error.kind === 'offline' }
  if (!data) return { kind: 'loading' }
  if (data.length === 0) return { kind: 'empty' }
  const tasks = data.filter((task) => matchesQuery(task, query))
  return tasks.length === 0 ? { kind: 'no-match', query } : { kind: 'ready', tasks }
}
