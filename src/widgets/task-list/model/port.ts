import type { Task } from '@/entities/task'
import type { ApiError } from '@/shared/api'
import type { Result } from '@/shared/lib'

// Port: how the list widget reads tasks. The app layer plugs in the HTTP adapter.
export interface TaskReader {
  list(signal?: AbortSignal): Promise<Result<Task[], ApiError>>
}
