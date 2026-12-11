import { defineRouting } from 'next-intl/routing'

// English first: the main market is the US and other English-speaking regions.
export const routing = defineRouting({ locales: ['en', 'ja'], defaultLocale: 'en' })
