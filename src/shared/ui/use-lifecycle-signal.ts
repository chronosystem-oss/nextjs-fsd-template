'use client'

import { useCallback, useEffect, useRef } from 'react'

// A signal that aborts when the component unmounts: the React counterpart of a coroutine scope
// such as viewModelScope. Work started with it stops when the user leaves.
export function useLifecycleSignal(): () => AbortSignal {
  const controller = useRef<AbortController | null>(null)
  useEffect(() => {
    const current = new AbortController()
    controller.current = current
    return () => current.abort()
  }, [])
  return useCallback(() => controller.current?.signal ?? AbortSignal.abort(), [])
}
