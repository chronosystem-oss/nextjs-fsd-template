import 'server-only'

import type { Task, TaskId } from '@/entities/task'

import type { TaskStore } from './task-service'

// In-memory adapter for the sample. Replace with a real database adapter per product.
const tasks = new Map<TaskId, Task>()

export const memoryTaskStore: TaskStore = {
  list: async () => [...tasks.values()].sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
  put: async (task) => void tasks.set(task.id, task),
  remove: async (id) => tasks.delete(id),
}
