/*
 * nextjs-fsd-template
 * app-config.ts
 *
 * Created by Kimiharu Miyakoshi on 2026/12/11.
 * Copyright © 2003-2026 Chronosystem Co., Ltd.
 * SPDX-License-Identifier: MIT OR Apache-2.0
 */

import type messages from './messages/en.json'
import type { routing } from './routing'

// English is the source of truth: a key missing here, or misspelled in t(), is a type error.
declare module 'next-intl' {
  interface AppConfig {
    Locale: (typeof routing.locales)[number]
    Messages: typeof messages
  }
}
