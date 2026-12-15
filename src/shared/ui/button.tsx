/*
 * nextjs-fsd-template
 * button.tsx
 *
 * Created by Kimiharu Miyakoshi on 2026/12/11.
 * Copyright © 2003-2026 Chronosystem Co., Ltd.
 * SPDX-License-Identifier: MIT OR Apache-2.0
 */

import type { ButtonHTMLAttributes } from 'react'

type Variant = 'primary' | 'plain' | 'icon'
type Props = ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant; pending?: boolean }

const LOOK: Record<Variant, string> = {
  primary:
    'min-w-22 px-[18px] bg-accent text-white font-semibold hover:bg-accent-hover disabled:bg-accent-soft disabled:hover:bg-accent-soft',
  plain: 'px-4 text-accent font-medium hover:bg-fill disabled:text-subtle',
  icon: 'w-11 rounded-lg text-muted hover:bg-fill hover:text-ink disabled:opacity-40',
}

// Every button is at least 44px tall: the minimum touch target.
export function Button({ variant = 'primary', pending = false, disabled, className = '', children, ...rest }: Props) {
  return (
    <button
      type="button"
      {...rest}
      disabled={disabled || pending}
      aria-busy={pending || undefined}
      className={`inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-[10px] text-[15px] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${LOOK[variant]} ${className}`}
    >
      {pending && variant === 'primary' && (
        <span
          aria-hidden="true"
          className="size-3.5 animate-spin rounded-full border-2 border-white/45 border-t-white"
        />
      )}
      {children}
    </button>
  )
}
