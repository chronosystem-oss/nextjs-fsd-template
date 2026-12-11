import { assertNever, type SaveError } from '@/shared/lib'

import type { ApiError } from './http'

export function toSaveError(error: ApiError): SaveError {
  switch (error.kind) {
    case 'offline':
      return 'offline'
    case 'http':
    case 'invalid-response':
      return 'failed'
    default:
      return assertNever(error)
  }
}
