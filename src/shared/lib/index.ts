/*
 * nextjs-fsd-template
 * index.ts
 *
 * Created by Kimiharu Miyakoshi on 2026/12/11.
 * Copyright © 2003-2026 Chronosystem Co., Ltd.
 * SPDX-License-Identifier: MIT OR Apache-2.0
 */

export { assertNever } from './assert-never'
export { randomIds, systemClock, type Clock, type IdGenerator } from './clock'
export type { EveryMethodTakesSignal } from './port-signal'
export { err, ok, type Result } from './result'
export type { SaveError } from './save-error'
