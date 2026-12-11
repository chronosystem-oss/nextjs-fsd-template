import 'server-only'

import type { Task, TaskId } from '@/entities/task'

import type { TaskStore } from './use-cases/task-service'

// In-memory adapter for the sample. Replace with a real database adapter per product.
const tasks = new Map<TaskId, Task>()

export const memoryTaskStore: TaskStore = {
  list: async (signal) => {
    signal?.throwIfAborted()
    return [...tasks.values()].sort((a, b) => b.createdAt.localeCompare(a.createdAt))
  },
  put: async (task, signal) => {
    signal?.throwIfAborted()
    tasks.set(task.id, task)
  },
  remove: async (id, signal) => {
    signal?.throwIfAborted()
    return tasks.delete(id)
  },
}
