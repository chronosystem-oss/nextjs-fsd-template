import { z } from 'zod'

import { TaskSchema } from '@/entities/task'
import { requestJson, type ApiError } from '@/shared/api'
import { TASKS_URL } from '@/shared/config'

import type { SaveError, TaskRemover } from '../model/remove-task'

const toSaveError = (e: ApiError): SaveError => (e.kind === 'offline' ? 'offline' : 'failed')
const taskUrl = (id: string) => `${TASKS_URL}/${encodeURIComponent(id)}`

export const httpTaskRemover: TaskRemover = {
  async remove(id) {
    const result = await requestJson(taskUrl(id), z.undefined(), { method: 'DELETE' })
    return result.ok ? result : { ok: false, error: toSaveError(result.error) }
  },
  // Undo puts the same task back, keeping its id and creation time.
  async restore(task) {
    const result = await requestJson(taskUrl(task.id), TaskSchema, { method: 'PUT', body: JSON.stringify(task) })
    return result.ok ? result : { ok: false, error: toSaveError(result.error) }
  },
}
