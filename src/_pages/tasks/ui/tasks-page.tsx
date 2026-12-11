import type { Metadata } from 'next'
import { getTranslations, setRequestLocale } from 'next-intl/server'

import { TaskList } from '@/widgets/task-list'

type Props = { params: Promise<{ locale: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: 'tasks' })
  return { title: t('title') }
}

export async function TasksPage({ params }: Props) {
  const { locale } = await params
  setRequestLocale(locale)
  return (
    <main className="mx-auto w-full max-w-[640px] px-5 py-8 sm:px-12 sm:py-10">
      <TaskList />
    </main>
  )
}
