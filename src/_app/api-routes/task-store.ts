/*
 * nextjs-fsd-template
 * task-store.ts
 *
 * Created by Kimiharu Miyakoshi on 2026/12/11.
 * Copyright © 2003-2026 Chronosystem Co., Ltd.
 * SPDX-License-Identifier: MIT OR Apache-2.0
 */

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
