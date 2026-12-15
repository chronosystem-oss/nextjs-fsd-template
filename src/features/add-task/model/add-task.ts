/*
 * nextjs-fsd-template
 * add-task.ts
 *
 * Created by Kimiharu Miyakoshi on 2026/12/11.
 * Copyright © 2003-2026 Chronosystem Co., Ltd.
 * SPDX-License-Identifier: MIT OR Apache-2.0
 */

import { parseTitle, type Task, type TaskTitle, type TitleError } from '@/entities/task'
import { err, type Result, type SaveError } from '@/shared/lib'

// Port: the use case states what it needs; the api segment supplies an adapter.
export interface TaskCreator {
  create(title: TaskTitle, signal?: AbortSignal): Promise<Result<Task, SaveError>>
}

export type AddTaskError = { kind: 'invalid'; reason: TitleError } | { kind: 'save'; reason: SaveError }

export async function addTask(
  port: TaskCreator,
  rawTitle: string,
  signal?: AbortSignal,
): Promise<Result<Task, AddTaskError>> {
  const title = parseTitle(rawTitle)
  if (!title.ok) return err({ kind: 'invalid', reason: title.error })
  const saved = await port.create(title.value, signal)
  if (!saved.ok) return err({ kind: 'save', reason: saved.error })
  return saved
}
