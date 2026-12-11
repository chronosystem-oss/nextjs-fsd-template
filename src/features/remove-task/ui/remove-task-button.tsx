'use client'

import { useQueryClient } from '@tanstack/react-query'
import { useTranslations } from 'next-intl'
import { useState } from 'react'
import { toast } from 'sonner'

import { taskKeys, type Task } from '@/entities/task'
import { Button, TrashIcon, useLifecycleSignal } from '@/shared/ui'

import { useTaskRemover } from './port'
import { removeTask, undoRemove } from '../model/remove-task'

export function RemoveTaskButton({ task }: { task: Task }) {
  const t = useTranslations('tasks')
  const queryClient = useQueryClient()
  const remover = useTaskRemover()
  const lifecycle = useLifecycleSignal()
  const [pending, setPending] = useState(false)
  const refresh = () => queryClient.invalidateQueries({ queryKey: taskKeys.all })

  async function onClick() {
    setPending(true)
    const result = await removeTask(remover, task, lifecycle())
    if (!result.ok) {
      if (result.error === 'cancelled') return
      setPending(false)
      return void toast.error(t(`errors.${result.error}`))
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
