import { TaskListSchema } from '@/entities/task'
import { requestJson } from '@/shared/api'
import { TASKS_URL } from '@/shared/config'

import type { TaskReader } from '../model/port'

export const httpTaskReader: TaskReader = {
  list: (signal) => requestJson(TASKS_URL, TaskListSchema, signal ? { signal } : {}),
}
