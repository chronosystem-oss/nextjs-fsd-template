import type messages from './messages/en.json'
import type { routing } from './routing'

// English is the source of truth: a key missing here, or misspelled in t(), is a type error.
declare module 'next-intl' {
  interface AppConfig {
    Locale: (typeof routing.locales)[number]
    Messages: typeof messages
  }
}
