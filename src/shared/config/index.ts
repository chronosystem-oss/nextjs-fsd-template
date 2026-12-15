/*
 * nextjs-fsd-template
 * index.ts
 *
 * Created by Kimiharu Miyakoshi on 2026/12/11.
 * Copyright © 2003-2026 Chronosystem Co., Ltd.
 * SPDX-License-Identifier: MIT OR Apache-2.0
 */

export { DEFAULT_LOCALE, LOCALES, type Locale } from './locales'
import { parseTimeoutMs } from './timeout'

export const API_BASE = '/api'
export const TASKS_URL = `${API_BASE}/tasks`
// Toast timing is shared so every screen dismisses notices the same way.
export const TOAST_DURATION_MS = 5_000
// Every request gives up after this long, so no screen waits forever. Overridable for e2e runs.
export const REQUEST_TIMEOUT_MS = parseTimeoutMs(process.env.NEXT_PUBLIC_REQUEST_TIMEOUT_MS)
