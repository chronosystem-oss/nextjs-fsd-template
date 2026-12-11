import type { Task, TaskId } from '@/entities/task'
import type { Result, SaveError } from '@/shared/lib'

export interface TaskRemover {
  remove(id: TaskId, signal?: AbortSignal): Promise<Result<void, SaveError>>
  restore(task: Task, signal?: AbortSignal): Promise<Result<Task, SaveError>>
}

export const removeTask = (port: TaskRemover, task: Task, signal?: AbortSignal) => port.remove(task.id, signal)

// Undo runs after the row is gone, so it is not tied to the row's lifetime: only the request timeout applies.
export const undoRemove = (port: TaskRemover, task: Task) => port.restore(task)
