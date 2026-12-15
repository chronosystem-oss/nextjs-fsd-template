/*
 * nextjs-fsd-template
 * port.ts
 *
 * Created by Kimiharu Miyakoshi on 2026/12/11.
 * Copyright © 2003-2026 Chronosystem Co., Ltd.
 * SPDX-License-Identifier: MIT OR Apache-2.0
 */

import type { Task } from '@/entities/task'
import type { ApiError } from '@/shared/api'
import type { Result } from '@/shared/lib'

// Port: how the list widget reads tasks. The app layer plugs in the HTTP adapter.
export interface TaskReader {
  list(signal?: AbortSignal): Promise<Result<Task[], ApiError>>
}
