/*
 * nextjs-fsd-template
 * add-task-form.tsx
 *
 * Created by Kimiharu Miyakoshi on 2026/12/11.
 * Copyright © 2003-2026 Chronosystem Co., Ltd.
 * SPDX-License-Identifier: MIT OR Apache-2.0
 */

'use client'

import { useQueryClient } from '@tanstack/react-query'
import { useTranslations } from 'next-intl'
import { useId, useReducer, type FormEvent } from 'react'
import { toast } from 'sonner'

import { taskKeys, TITLE_MAX_LENGTH } from '@/entities/task'
import { AlertIcon, Button } from '@/shared/ui'

import { addTask } from '../model/add-task'
import { formReducer, initialForm } from '../model/form'
import { useTaskCreator } from './port'

export function AddTaskForm() {
  const t = useTranslations('tasks')
  const queryClient = useQueryClient()
  const creator = useTaskCreator()
  const [state, dispatch] = useReducer(formReducer, initialForm)
  const errorId = useId()
  const error = state.kind === 'editing' ? state.error : null
  const pending = state.kind === 'submitting'

  async function onSubmit(event: FormEvent) {
    event.preventDefault()
    dispatch({ type: 'submitted' })
    // A write outlives the form (like applicationScope): leaving the page must not drop the task.
    const result = await addTask(creator, state.title)
    if (!result.ok) return dispatch({ type: 'failed', error: result.error })
    await queryClient.invalidateQueries({ queryKey: taskKeys.all })
    dispatch({ type: 'saved' })
    toast.success(t('saved'))
  }

  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col gap-1.5">
      <div className="flex gap-2">
        <input
          aria-label={t('newTask')}
          placeholder={t('newTask')}
          value={state.title}
          readOnly={pending}
          onChange={(e) => dispatch({ type: 'typed', title: e.target.value })}
          aria-invalid={error?.kind === 'invalid' || undefined}
          aria-describedby={error ? errorId : undefined}
          className={`h-11 min-w-0 flex-1 rounded-[10px] border bg-white px-3.5 text-[15px] text-ink outline-none placeholder:text-subtle focus:ring-3 ${
            error ? 'border-danger focus:ring-danger/25' : 'border-field focus:border-accent focus:ring-accent/25'
          }`}
        />
        <Button type="submit" pending={pending}>
          {pending ? t('adding') : t('add')}
        </Button>
      </div>
      {error && (
        <p id={errorId} role="alert" className="flex items-center gap-1.5 text-[13px] text-danger">
          <AlertIcon />
          {error.kind === 'invalid'
            ? t(`errors.${error.reason}`, { max: TITLE_MAX_LENGTH })
            : error.reason !== 'cancelled' && t(`errors.${error.reason}`)}
        </p>
      )}
    </form>
  )
}
