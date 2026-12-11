'use client'

import { createPortContext } from '@/shared/ui'

import type { TaskReader } from '../model/port'

export const { Provider: TaskReaderProvider, usePort: useTaskReader } = createPortContext<TaskReader>('TaskReader')
