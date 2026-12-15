/*
 * nextjs-fsd-template
 * remove-task.ts
 *
 * Created by Kimiharu Miyakoshi on 2026/12/11.
 * Copyright © 2003-2026 Chronosystem Co., Ltd.
 * SPDX-License-Identifier: MIT OR Apache-2.0
 */

import type { Task, TaskId } from '@/entities/task'
import type { Result, SaveError } from '@/shared/lib'

export interface TaskRemover {
  remove(id: TaskId, signal?: AbortSignal): Promise<Result<void, SaveError>>
  restore(task: Task, signal?: AbortSignal): Promise<Result<Task, SaveError>>
}

export const removeTask = (port: TaskRemover, task: Task, signal?: AbortSignal) => port.remove(task.id, signal)

// Undo runs after the row is gone, so it is not tied to the row's lifetime: only the request timeout applies.
export const undoRemove = (port: TaskRemover, task: Task) => port.restore(task)
