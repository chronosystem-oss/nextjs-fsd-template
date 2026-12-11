'use client'

import { useLocale, useTranslations } from 'next-intl'
import { useMemo } from 'react'

import { RemoveTaskButton } from '@/features/remove-task'
import { assertNever } from '@/shared/lib'
import { Button, CloudAlertIcon, ListIcon, OfflineIcon, SearchIcon, SkeletonList, StateMessage } from '@/shared/ui'

import type { ListView } from '../model/view'

type Props = { view: ListView; onRetry: () => void; onClear: () => void }

export function ListBody({ view, onRetry, onClear }: Props) {
  const t = useTranslations('tasks')
  const locale = useLocale()
  // Stored in UTC; shown in the reader's own time zone and language.
  const date = useMemo(() => new Intl.DateTimeFormat(locale, { month: 'short', day: 'numeric' }), [locale])

  switch (view.kind) {
    case 'loading':
      return <SkeletonList label={t('loading')} />
    case 'failed':
      return (
        <StateMessage
          role="alert"
          icon={view.offline ? <OfflineIcon size={28} /> : <CloudAlertIcon size={28} />}
          title={view.offline ? t('offline') : t('loadFailed')}
          hint={view.offline ? t('offlineHint') : t('loadHint')}
          action={<Button onClick={onRetry}>{t('retry')}</Button>}
        />
      )
    case 'empty':
      return <StateMessage icon={<ListIcon size={28} />} title={t('empty')} hint={t('emptyHint')} />
    case 'no-match':
      return (
        <StateMessage
          icon={<SearchIcon size={28} />}
          title={t('noMatch', { query: view.query })}
          action={
            <Button variant="plain" onClick={onClear}>
              {t('clearSearch')}
            </Button>
          }
        />
      )
    case 'ready':
      return (
        <ul className="rounded-xl border border-line bg-white">
          {view.tasks.map((task, i) => (
            <li
              key={task.id}
              className={`flex min-h-13 items-center gap-3 pr-1 pl-4 ${i > 0 ? 'border-t border-line' : ''}`}
            >
              <span className="min-w-0 flex-1 truncate text-[15px] text-ink">{task.title}</span>
              <time dateTime={task.createdAt} className="min-w-16 text-right text-[13px] text-muted tabular-nums">
                {date.format(new Date(task.createdAt))}
              </time>
              <RemoveTaskButton task={task} />
            </li>
          ))}
        </ul>
      )
    default:
      return assertNever(view)
  }
}
