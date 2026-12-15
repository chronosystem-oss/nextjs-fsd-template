/*
 * nextjs-fsd-template
 * task-service.ts
 *
 * Created by Kimiharu Miyakoshi on 2026/12/11.
 * Copyright © 2003-2026 Chronosystem Co., Ltd.
 * SPDX-License-Identifier: MIT OR Apache-2.0
 */

import { newTask, parseTaskId, parseTitle, TaskSchema, type Task, type TaskId, type TitleError } from '@/entities/task'
import { err, ok, type Clock, type IdGenerator, type Result } from '@/shared/lib'

// Server use cases. They know nothing about HTTP: route handlers map these results to responses.
// Every store call takes the request's signal: when the client goes away, the work stops,
// and the store rejects with an AbortError, as a coroutine throws CancellationException.
export interface TaskStore {
  list(signal?: AbortSignal): Promise<Task[]>
  put(task: Task, signal?: AbortSignal): Promise<void>
  remove(id: TaskId, signal?: AbortSignal): Promise<boolean>
}

export type TaskServiceDeps = { store: TaskStore; clock: Clock; ids: IdGenerator }

export type CreateError = { kind: 'invalid-title'; reason: TitleError } | { kind: 'invalid-id' }
export type RestoreError = { kind: 'invalid-task' } | { kind: 'id-mismatch' }
export type RemoveError = { kind: 'invalid-id' } | { kind: 'not-found' }

export function createTaskService({ store, clock, ids }: TaskServiceDeps) {
  return {
    list: (signal?: AbortSignal) => store.list(signal),

    async create(rawTitle: string, signal?: AbortSignal): Promise<Result<Task, CreateError>> {
      const title = parseTitle(rawTitle)
      if (!title.ok) return err({ kind: 'invalid-title', reason: title.error })
      const id = parseTaskId(ids.next())
      if (!id.ok) return err({ kind: 'invalid-id' })
      const task = newTask(id.value, title.value, clock.now())
      await store.put(task, signal)
      return ok(task)
    },

    // Undo puts the same task back, keeping its id and creation time.
    async restore(rawId: string, body: unknown, signal?: AbortSignal): Promise<Result<Task, RestoreError>> {
      const task = TaskSchema.safeParse(body)
      if (!task.success) return err({ kind: 'invalid-task' })
      if (task.data.id !== rawId) return err({ kind: 'id-mismatch' })
      await store.put(task.data, signal)
      return ok(task.data)
    },

    async remove(rawId: string, signal?: AbortSignal): Promise<Result<void, RemoveError>> {
      const id = parseTaskId(rawId)
      if (!id.ok) return err({ kind: 'invalid-id' })
      return (await store.remove(id.value, signal)) ? ok(undefined) : err({ kind: 'not-found' })
    },
  }
}

export type TaskService = ReturnType<typeof createTaskService>
