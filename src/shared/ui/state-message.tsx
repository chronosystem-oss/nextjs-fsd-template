/*
 * nextjs-fsd-template
 * state-message.tsx
 *
 * Created by Kimiharu Miyakoshi on 2026/12/11.
 * Copyright © 2003-2026 Chronosystem Co., Ltd.
 * SPDX-License-Identifier: MIT OR Apache-2.0
 */

import type { ReactNode } from 'react'

type Props = { icon: ReactNode; title: string; hint?: string; action?: ReactNode; role?: 'alert' | 'status' }

// One layout for every empty, no-result and failure state, so screens read alike.
export function StateMessage({ icon, title, hint, action, role }: Props) {
  return (
    <div
      role={role}
      className="flex flex-col items-center gap-2 rounded-xl border border-line bg-white px-6 py-10 text-center"
    >
      <span className="flex size-14 items-center justify-center rounded-full bg-canvas text-muted">{icon}</span>
      <p className="mt-1 text-[17px] font-semibold text-ink">{title}</p>
      {hint && <p className="text-sm text-muted">{hint}</p>}
      {action}
    </div>
  )
}
