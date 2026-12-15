/*
 * nextjs-fsd-template
 * routing.ts
 *
 * Created by Kimiharu Miyakoshi on 2026/12/11.
 * Copyright © 2003-2026 Chronosystem Co., Ltd.
 * SPDX-License-Identifier: MIT OR Apache-2.0
 */

import { defineRouting } from 'next-intl/routing'

import { DEFAULT_LOCALE, LOCALES } from '@/shared/config'

export const routing = defineRouting({ locales: LOCALES, defaultLocale: DEFAULT_LOCALE })
