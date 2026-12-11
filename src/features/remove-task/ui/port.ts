'use client'

import { createPortContext } from '@/shared/ui'

import type { TaskRemover } from '../model/remove-task'

export const { Provider: TaskRemoverProvider, usePort: useTaskRemover } = createPortContext<TaskRemover>('TaskRemover')
