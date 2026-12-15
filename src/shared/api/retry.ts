/*
 * nextjs-fsd-template
 * retry.ts
 *
 * Created by Kimiharu Miyakoshi on 2026/12/11.
 * Copyright © 2003-2026 Chronosystem Co., Ltd.
 * SPDX-License-Identifier: MIT OR Apache-2.0
 */

import { assertNever } from '@/shared/lib'

import type { ApiError } from './http'

const MAX_AUTOMATIC_RETRIES = 1

// Retry silently only when another attempt is likely to succeed soon. A timeout already made the user wait,
// so it surfaces at once with a Try again button.
export function shouldRetry(failureCount: number, error: ApiError): boolean {
  if (failureCount >= MAX_AUTOMATIC_RETRIES) return false
  switch (error.kind) {
    case 'http':
      return error.status >= 500
    case 'offline':
    case 'timeout':
    case 'cancelled':
    case 'invalid-response':
      return false
    default:
      return assertNever(error)
  }
}
