/*
 * nextjs-fsd-template
 * form.test.ts
 *
 * Created by Kimiharu Miyakoshi on 2026/12/11.
 * Copyright © 2003-2026 Chronosystem Co., Ltd.
 * SPDX-License-Identifier: MIT OR Apache-2.0
 */

import { describe, expect, it } from 'vitest'

import { formReducer, initialForm, titleErrorOf, type FormState } from './form'

describe('formReducer', () => {
  it('moves editing → submitting → editing on save', () => {
    const typed = formReducer(initialForm, { type: 'typed', title: 'Ship' })
    const submitting = formReducer(typed, { type: 'submitted' })
    expect(submitting).toEqual({ kind: 'submitting', title: 'Ship' })
    expect(formReducer(submitting, { type: 'saved' })).toEqual(initialForm)
  })

  it('ignores typing and double submit while submitting', () => {
    const submitting: FormState = { kind: 'submitting', title: 'Ship' }
    expect(formReducer(submitting, { type: 'typed', title: 'x' })).toBe(submitting)
    expect(formReducer(submitting, { type: 'submitted' })).toBe(submitting)
  })

  it('keeps the title and shows the error on failure', () => {
    const failed = formReducer(
      { kind: 'submitting', title: '' },
      { type: 'failed', error: { kind: 'invalid', reason: 'empty' } },
    )
    expect(titleErrorOf(failed)).toBe('empty')
  })

  it('clears the error once the user types again', () => {
    const failed: FormState = { kind: 'editing', title: '', error: { kind: 'save', reason: 'offline' } }
    expect(formReducer(failed, { type: 'typed', title: 'a' })).toEqual({ kind: 'editing', title: 'a', error: null })
  })
})
