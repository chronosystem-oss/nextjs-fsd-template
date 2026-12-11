'use client'

import { useQueryClient } from '@tanstack/react-query'
import { useTranslations } from 'next-intl'
import { useState } from 'react'
import { toast } from 'sonner'

import { taskKeys, type Task } from '@/entities/task'
import { Button, TrashIcon } from '@/shared/ui'

import { httpTaskRemover } from '../api/http-task-remover'
import { removeTask, undoRemove } from '../model/remove-task'

export function RemoveTaskButton({ task }: { task: Task }) {
  const t = useTranslations('tasks')
  const queryClient = useQueryClient()
  const [pending, setPending] = useState(false)
  const refresh = () => queryClient.invalidateQueries({ queryKey: taskKeys.all })

  async function onClick() {
    setPending(true)
    const result = await removeTask(httpTaskRemover, task)
    if (!result.ok) {
      setPending(false)
      return void toast.error(t(`errors.${result.error}`))
    }
    // Stay pending until the row is gone, so a second click cannot send a second DELETE.
    await refresh()
    toast(t('removed'), {
      action: {
        label: t('undo'),
        onClick: async () => {
          const restored = await undoRemove(httpTaskRemover, task)
          if (!restored.ok) toast.error(t(`errors.${restored.error}`))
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
