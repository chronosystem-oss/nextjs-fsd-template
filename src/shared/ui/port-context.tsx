/*
 * nextjs-fsd-template
 * port-context.tsx
 *
 * Created by Kimiharu Miyakoshi on 2026/12/11.
 * Copyright © 2003-2026 Chronosystem Co., Ltd.
 * SPDX-License-Identifier: MIT OR Apache-2.0
 */

'use client'

import { createContext, useContext, type ReactNode } from 'react'

// A typed slot for one port. Slices define the interface; the app layer plugs in the adapter.
export function createPortContext<Port>(name: string) {
  const Context = createContext<Port | null>(null)

  function Provider({ value, children }: { value: Port; children: ReactNode }) {
    return <Context.Provider value={value}>{children}</Context.Provider>
  }

  function usePort(): Port {
    const port = useContext(Context)
    if (port === null) throw new Error(`${name} is not provided. Wire it in src/_app/providers.`)
    return port
  }

  return { Provider, usePort }
}
