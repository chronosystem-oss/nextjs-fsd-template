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

import type { TaskCreator } from '../model/add-task'

export const { Provider: TaskCreatorProvider, usePort: useTaskCreator } = createPortContext<TaskCreator>('TaskCreator')
