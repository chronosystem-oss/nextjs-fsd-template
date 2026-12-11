// @vitest-environment jsdom
import { renderHook } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { useLifecycleSignal } from './use-lifecycle-signal'

describe('useLifecycleSignal', () => {
  it('stays open while mounted and aborts on unmount', () => {
    const { result, unmount } = renderHook(() => useLifecycleSignal())
    const signal = result.current()
    expect(signal.aborted).toBe(false)
    unmount()
    expect(signal.aborted).toBe(true)
  })

  it('hands out an aborted signal after unmount, so late work never starts', () => {
    const { result, unmount } = renderHook(() => useLifecycleSignal())
    unmount()
    expect(result.current().aborted).toBe(true)
  })
})
