/*
 * nextjs-fsd-template
 * http-task-reader.ts
 *
 * Created by Kimiharu Miyakoshi on 2026/12/11.
 * Copyright © 2003-2026 Chronosystem Co., Ltd.
 * SPDX-License-Identifier: MIT OR Apache-2.0
 */

import { TaskListSchema } from '@/entities/task'
import { requestJson } from '@/shared/api'
import { TASKS_URL } from '@/shared/config'

import type { TaskReader } from '../model/port'

export const httpTaskReader: TaskReader = {
  list: (signal) => requestJson(TASKS_URL, TaskListSchema, signal && { signal }),
}
