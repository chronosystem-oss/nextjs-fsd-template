import type { Task, TaskId } from '@/entities/task'
import type { Result, SaveError } from '@/shared/lib'

export interface TaskRemover {
  remove(id: TaskId): Promise<Result<void, SaveError>>
  restore(task: Task): Promise<Result<Task, SaveError>>
}

export const removeTask = (port: TaskRemover, task: Task) => port.remove(task.id)

export const undoRemove = (port: TaskRemover, task: Task) => port.restore(task)
