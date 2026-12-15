/*
 * nextjs-fsd-template
 * remove-task-button.tsx
 *
 * Created by Kimiharu Miyakoshi on 2026/12/11.
 * Copyright © 2003-2026 Chronosystem Co., Ltd.
 * SPDX-License-Identifier: MIT OR Apache-2.0
 */

'use client'

import { useQueryClient } from '@tanstack/react-query'
import { useTranslations } from 'next-intl'
import { useState } from 'react'
import { toast } from 'sonner'

import { taskKeys, type Task } from '@/entities/task'
import { Button, TrashIcon } from '@/shared/ui'

import { useTaskRemover } from './port'
import { removeTask, undoRemove } from '../model/remove-task'

export function RemoveTaskButton({ task }: { task: Task }) {
  const t = useTranslations('tasks')
  const queryClient = useQueryClient()
  const remover = useTaskRemover()
  const [pending, setPending] = useState(false)
  const refresh = () => queryClient.invalidateQueries({ queryKey: taskKeys.all })

  async function onClick() {
    setPending(true)
    // A write outlives the row (like applicationScope): a search that hides the row must not undo the click.
    const result = await removeTask(remover, task)
    if (!result.ok) {
      setPending(false)
      // Nothing cancels this write, so `cancelled` has no copy to show.
      if (result.error !== 'cancelled') toast.error(t(`errors.${result.error}`))
      return
    }
    // Stay pending until the row is gone, so a second click cannot send a second DELETE.
    await refresh()
    toast(t('removed'), {
      action: {
        label: t('undo'),
        onClick: async () => {
          const restored = await undoRemove(remover, task)
          if (!restored.ok && restored.error !== 'cancelled') toast.error(t(`errors.${restored.error}`))
          await refresh()
        },
      },
    })
  }

  return (
    <Button variant="icon" pending={pending} onClick={onClick} aria-label={`${t('remove')}: ${task.title}`}>
      <TrashIcon size={18} />
    </Button>
  )
}
