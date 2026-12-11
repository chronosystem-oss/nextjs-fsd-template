import 'server-only'

import type { Task } from '@/entities/task'

// In-memory store for the sample. Replace with a real adapter per product.
const tasks = new Map<string, Task>()

export const taskStore = {
  list: () => [...tasks.values()].sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
  put: (task: Task) => void tasks.set(task.id, task),
  remove: (id: string) => tasks.delete(id),
}
