import createMiddleware from 'next-intl/middleware'

import { routing } from '@/_app'

export default createMiddleware(routing)

export const config = {
  // Skip API routes, Next.js internals and files with an extension.
  matcher: '/((?!api|_next|_vercel|.*\\..*).*)',
}
