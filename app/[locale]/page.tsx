/*
 * nextjs-fsd-template
 * page.tsx
 *
 * Created by Kimiharu Miyakoshi on 2026/12/11.
 * Copyright © 2003-2026 Chronosystem Co., Ltd.
 * SPDX-License-Identifier: MIT OR Apache-2.0
 */

import { hasLocale } from 'next-intl'
import { notFound } from 'next/navigation'

import { redirect, routing } from '@/_app'

export default async function Home({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params
  if (!hasLocale(routing.locales, locale)) notFound()
  redirect({ href: '/tasks', locale })
}
