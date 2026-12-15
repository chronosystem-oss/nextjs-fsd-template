/*
 * nextjs-fsd-template
 * port-signal.ts
 *
 * Created by Kimiharu Miyakoshi on 2026/12/11.
 * Copyright © 2003-2026 Chronosystem Co., Ltd.
 * SPDX-License-Identifier: MIT OR Apache-2.0
 */

// True when every method of a port accepts an AbortSignal, so callers can always cancel it.
type TakesSignal<F> = F extends (...args: infer A) => unknown ? (AbortSignal extends A[number] ? true : false) : true

export type EveryMethodTakesSignal<Port> = false extends { [K in keyof Port]-?: TakesSignal<Port[K]> }[keyof Port]
  ? false
  : true
