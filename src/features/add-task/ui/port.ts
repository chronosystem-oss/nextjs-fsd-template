'use client'

import { createPortContext } from '@/shared/ui'

import type { TaskCreator } from '../model/add-task'

export const { Provider: TaskCreatorProvider, usePort: useTaskCreator } = createPortContext<TaskCreator>('TaskCreator')
