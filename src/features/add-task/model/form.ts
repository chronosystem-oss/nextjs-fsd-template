/*
 * nextjs-fsd-template
 * form.ts
 *
 * Created by Kimiharu Miyakoshi on 2026/12/11.
 * Copyright © 2003-2026 Chronosystem Co., Ltd.
 * SPDX-License-Identifier: MIT OR Apache-2.0
 */

import type { TitleError } from '@/entities/task'
import { assertNever } from '@/shared/lib'

import type { AddTaskError } from './add-task'

// UDF: the form changes only through dispatch(action); the reducer stays pure.
export type FormState =
  { kind: 'editing'; title: string; error: AddTaskError | null } | { kind: 'submitting'; title: string }

export type FormAction =
  { type: 'typed'; title: string } | { type: 'submitted' } | { type: 'saved' } | { type: 'failed'; error: AddTaskError }

export const initialForm: FormState = { kind: 'editing', title: '', error: null }

export function formReducer(state: FormState, action: FormAction): FormState {
  switch (action.type) {
    case 'typed':
      return state.kind === 'submitting' ? state : { kind: 'editing', title: action.title, error: null }
    case 'submitted':
      return state.kind === 'submitting' ? state : { kind: 'submitting', title: state.title }
    case 'saved':
      return initialForm
    case 'failed':
      return { kind: 'editing', title: state.title, error: action.error }
    default:
      return assertNever(action)
  }
}

export function titleErrorOf(state: FormState): TitleError | null {
  return state.kind === 'editing' && state.error?.kind === 'invalid' ? state.error.reason : null
}
