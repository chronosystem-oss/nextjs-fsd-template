import { TaskSchema } from '@/entities/task'
import { requestJson } from '@/shared/api'
import { TASKS_URL } from '@/shared/config'

import type { TaskCreator } from '../model/add-task'

export const httpTaskCreator: TaskCreator = {
  async create(title) {
    const result = await requestJson(TASKS_URL, TaskSchema, { method: 'POST', body: JSON.stringify({ title }) })
    if (result.ok) return result
    return { ok: false, error: result.error.kind === 'offline' ? 'offline' : 'failed' }
  },
}
