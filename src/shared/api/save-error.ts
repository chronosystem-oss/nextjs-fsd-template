/*
 * nextjs-fsd-template
 * save-error.ts
 *
 * Created by Kimiharu Miyakoshi on 2026/12/11.
 * Copyright © 2003-2026 Chronosystem Co., Ltd.
 * SPDX-License-Identifier: MIT OR Apache-2.0
 */

import { assertNever, type SaveError } from '@/shared/lib'

import type { ApiError } from './http'

export function toSaveError(error: ApiError): SaveError {
  switch (error.kind) {
    case 'offline':
      return 'offline'
    case 'timeout':
      return 'timeout'
    case 'cancelled':
      return 'cancelled'
    case 'http':
    case 'invalid-response':
      return 'failed'
    default:
      return assertNever(error)
  }
}
