import type { Task } from '@/entities/task'
import type { Result } from '@/shared/lib'

export type SaveError = 'offline' | 'failed'

export interface TaskRemover {
  remove(id: string): Promise<Result<void, SaveError>>
  restore(task: Task): Promise<Result<Task, SaveError>>
}

export const removeTask = (port: TaskRemover, task: Task) => port.remove(task.id)

export const undoRemove = (port: TaskRemover, task: Task) => port.restore(task)
