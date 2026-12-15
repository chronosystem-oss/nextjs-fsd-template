/*
 * nextjs-fsd-template
 * proxy.ts
 *
 * Created by Kimiharu Miyakoshi on 2026/12/11.
 * Copyright © 2003-2026 Chronosystem Co., Ltd.
 * SPDX-License-Identifier: MIT OR Apache-2.0
 */

import createMiddleware from 'next-intl/middleware'

import { routing } from '@/_app'

export default createMiddleware(routing)

export const config = {
  // Skip API routes, Next.js internals and files with an extension.
  matcher: '/((?!api|_next|_vercel|.*\\..*).*)',
}
