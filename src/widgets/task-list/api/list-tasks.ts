import { TaskListSchema } from '@/entities/task'
import { requestJson } from '@/shared/api'
import { TASKS_URL } from '@/shared/config'

// TanStack Query expects a throw; the thrown value is the typed ApiError.
export async function fetchTasks() {
  const result = await requestJson(TASKS_URL, TaskListSchema)
  if (!result.ok) throw result.error
  return result.value
}
