/*
 * nextjs-fsd-template
 * http-task-creator.ts
 *
 * Created by Kimiharu Miyakoshi on 2026/12/11.
 * Copyright © 2003-2026 Chronosystem Co., Ltd.
 * SPDX-License-Identifier: MIT OR Apache-2.0
 */

import { TaskSchema } from '@/entities/task'
import { requestJson, toSaveError } from '@/shared/api'
import { TASKS_URL } from '@/shared/config'

import type { TaskCreator } from '../model/add-task'

export const httpTaskCreator: TaskCreator = {
  async create(title, signal) {
    const result = await requestJson(TASKS_URL, TaskSchema, {
      method: 'POST',
      body: JSON.stringify({ title }),
      ...(signal && { signal }),
    })
    return result.ok ? result : { ok: false, error: toSaveError(result.error) }
  },
}
