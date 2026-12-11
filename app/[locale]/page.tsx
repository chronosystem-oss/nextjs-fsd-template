import { hasLocale } from 'next-intl'
import { notFound } from 'next/navigation'

import { redirect, routing } from '@/_app'

export default async function Home({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params
  if (!hasLocale(routing.locales, locale)) notFound()
  redirect({ href: '/tasks', locale })
}
