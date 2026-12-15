/*
 * nextjs-fsd-template
 * task-list.tsx
 *
 * Created by Kimiharu Miyakoshi on 2026/12/11.
 * Copyright © 2003-2026 Chronosystem Co., Ltd.
 * SPDX-License-Identifier: MIT OR Apache-2.0
 */

'use client'

import { useQuery } from '@tanstack/react-query'
import { useTranslations } from 'next-intl'
import { useRef, useState } from 'react'

import { taskKeys } from '@/entities/task'
import { AddTaskForm } from '@/features/add-task'
import { SearchIcon } from '@/shared/ui'

import { useTaskReader } from './port'
import { toListView } from '../model/view'
import { ListBody } from './list-body'

export function TaskList() {
  const t = useTranslations('tasks')
  const [query, setQuery] = useState('')
  const searchRef = useRef<HTMLInputElement>(null)
  const reader = useTaskReader()
  const tasks = useQuery({
    queryKey: taskKeys.all,
    // TanStack Query expects a throw; the thrown value is the typed ApiError.
    queryFn: async ({ signal }) => {
      const result = await reader.list(signal)
      if (!result.ok) throw result.error
      return result.value
    },
  })
  const view = toListView(tasks.data, tasks.error, query)
  // The count is the stored total; it stays put while a search narrows the rows.
  const total = view.kind === 'loading' || view.kind === 'failed' ? null : (tasks.data?.length ?? null)

  return (
    <section className="flex flex-col gap-4">
      <header className="flex items-baseline justify-between">
        <h1 className="text-[28px] font-bold tracking-[-0.02em] text-ink">{t('title')}</h1>
        {total !== null && <span className="text-[13px] text-muted tabular-nums">{t('count', { count: total })}</span>}
      </header>
      <AddTaskForm />
      {view.kind !== 'empty' && (
        <div className="relative flex items-center">
          <SearchIcon className="pointer-events-none absolute left-3 text-subtle" />
          <input
            ref={searchRef}
            type="search"
            aria-label={t('search')}
            placeholder={t('search')}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="h-11 w-full rounded-[10px] bg-fill pr-3 pl-[34px] text-[15px] text-ink outline-none placeholder:text-subtle focus:ring-2 focus:ring-accent"
          />
        </div>
      )}
      <ListBody
        view={view}
        onRetry={() => void tasks.refetch()}
        onClear={() => {
          setQuery('')
          // The Clear button disappears with the message: keep focus where the user was searching.
          searchRef.current?.focus()
        }}
      />
    </section>
  )
}
