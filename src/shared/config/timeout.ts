/*
 * nextjs-fsd-template
 * timeout.ts
 *
 * Created by Kimiharu Miyakoshi on 2026/12/11.
 * Copyright © 2003-2026 Chronosystem Co., Ltd.
 * SPDX-License-Identifier: MIT OR Apache-2.0
 */

export const DEFAULT_REQUEST_TIMEOUT_MS = 10_000

// A typo in the env must not make AbortSignal.timeout throw: anything but a positive number falls back.
export function parseTimeoutMs(raw: string | undefined): number {
  const ms = Number(raw)
  return raw !== undefined && raw.trim() !== '' && Number.isFinite(ms) && ms > 0 ? ms : DEFAULT_REQUEST_TIMEOUT_MS
}
