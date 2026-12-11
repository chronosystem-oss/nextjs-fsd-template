import { z } from 'zod'

import { TaskSchema } from '@/entities/task'
import { requestJson, toSaveError } from '@/shared/api'
import { TASKS_URL } from '@/shared/config'

import type { TaskRemover } from '../model/remove-task'

const taskUrl = (id: string) => `${TASKS_URL}/${encodeURIComponent(id)}`

export const httpTaskRemover: TaskRemover = {
  async remove(id, signal) {
    const result = await requestJson(taskUrl(id), z.undefined(), { method: 'DELETE', ...(signal && { signal }) })
    return result.ok ? result : { ok: false, error: toSaveError(result.error) }
  },
  // Undo puts the same task back, keeping its id and creation time.
  async restore(task, signal) {
    const result = await requestJson(taskUrl(task.id), TaskSchema, {
      method: 'PUT',
      body: JSON.stringify(task),
      ...(signal && { signal }),
    })
    return result.ok ? result : { ok: false, error: toSaveError(result.error) }
  },
}
