/*
 * nextjs-fsd-template
 * providers.tsx
 *
 * Created by Kimiharu Miyakoshi on 2026/12/11.
 * Copyright © 2003-2026 Chronosystem Co., Ltd.
 * SPDX-License-Identifier: MIT OR Apache-2.0
 */

'use client'

import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { useState, type ReactNode } from 'react'
import { Toaster } from 'sonner'

import { TaskCreatorProvider } from '@/features/add-task'
import { httpTaskCreator } from '@/features/add-task/index.adapters'
import { TaskRemoverProvider } from '@/features/remove-task'
import { httpTaskRemover } from '@/features/remove-task/index.adapters'
import { shouldRetry } from '@/shared/api'
import { TOAST_DURATION_MS } from '@/shared/config'
import { CheckIcon } from '@/shared/ui'
import { TaskReaderProvider } from '@/widgets/task-list'
import { httpTaskReader } from '@/widgets/task-list/index.adapters'

// Toasts look the same on every screen: dark, bottom center, fixed duration.
const toastClasses = {
  toast: '!rounded-xl !border-0 !bg-ink !text-white !shadow-[0_8px_24px_rgba(0,0,0,0.18)] !text-sm !font-sans',
  actionButton: '!bg-transparent !text-accent-on-dark !font-semibold !text-sm !h-11 !px-3',
}

// Composition root: the only place that chooses adapters for the slices' ports.
function Ports({ children }: { children: ReactNode }) {
  return (
    <TaskReaderProvider value={httpTaskReader}>
      <TaskCreatorProvider value={httpTaskCreator}>
        <TaskRemoverProvider value={httpTaskRemover}>{children}</TaskRemoverProvider>
      </TaskCreatorProvider>
    </TaskReaderProvider>
  )
}

export function Providers({ children }: { children: ReactNode }) {
  const [client] = useState(
    () =>
      new QueryClient({
        // Always try the request, so losing the connection shows the offline state instead of a stuck skeleton.
        defaultOptions: { queries: { retry: shouldRetry, networkMode: 'always' } },
      }),
  )
  return (
    <QueryClientProvider client={client}>
      <Ports>{children}</Ports>
      <Toaster
        position="bottom-center"
        duration={TOAST_DURATION_MS}
        icons={{ success: <CheckIcon className="text-success" /> }}
        toastOptions={{ classNames: toastClasses }}
      />
    </QueryClientProvider>
  )
}
