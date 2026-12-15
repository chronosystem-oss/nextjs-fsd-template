/*
 * nextjs-fsd-template
 * tasks-page.tsx
 *
 * Created by Kimiharu Miyakoshi on 2026/12/11.
 * Copyright © 2003-2026 Chronosystem Co., Ltd.
 * SPDX-License-Identifier: MIT OR Apache-2.0
 */

import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { hasLocale } from 'next-intl'
import { getTranslations, setRequestLocale } from 'next-intl/server'

import { LOCALES } from '@/shared/config'
import { TaskList } from '@/widgets/task-list'

type Props = { params: Promise<{ locale: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params
  if (!hasLocale(LOCALES, locale)) notFound()
  const t = await getTranslations({ locale, namespace: 'tasks' })
  return { title: t('title') }
}

export async function TasksPage({ params }: Props) {
  const { locale } = await params
  if (!hasLocale(LOCALES, locale)) notFound()
  setRequestLocale(locale)
  return (
    <main className="mx-auto w-full max-w-[640px] px-5 py-8 sm:px-12 sm:py-10">
      <TaskList />
    </main>
  )
}
