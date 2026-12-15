/*
 * nextjs-fsd-template
 * port.ts
 *
 * Created by Kimiharu Miyakoshi on 2026/12/11.
 * Copyright © 2003-2026 Chronosystem Co., Ltd.
 * SPDX-License-Identifier: MIT OR Apache-2.0
 */

'use client'

import { createPortContext } from '@/shared/ui'

import type { TaskReader } from '../model/port'

export const { Provider: TaskReaderProvider, usePort: useTaskReader } = createPortContext<TaskReader>('TaskReader')
