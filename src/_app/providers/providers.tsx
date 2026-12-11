'use client'

import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { useState, type ReactNode } from 'react'
import { Toaster } from 'sonner'

import { TOAST_DURATION_MS } from '@/shared/config'
import { CheckIcon } from '@/shared/ui'

// Toasts look the same on every screen: dark, bottom center, fixed duration.
const toastClasses = {
  toast: '!rounded-xl !border-0 !bg-ink !text-white !shadow-[0_8px_24px_rgba(0,0,0,0.18)] !text-sm !font-sans',
  actionButton: '!bg-transparent !text-accent-on-dark !font-semibold !text-sm !h-11 !px-3',
}

export function Providers({ children }: { children: ReactNode }) {
  const [client] = useState(
    () =>
      new QueryClient({
        // Always try the request, so losing the connection shows the offline state instead of a stuck skeleton.
        defaultOptions: { queries: { retry: 1, networkMode: 'always' } },
      }),
  )
  return (
    <QueryClientProvider client={client}>
      {children}
      <Toaster
        position="bottom-center"
        duration={TOAST_DURATION_MS}
        icons={{ success: <CheckIcon className="text-success" /> }}
        toastOptions={{ unstyled: false, classNames: toastClasses }}
      />
    </QueryClientProvider>
  )
}
