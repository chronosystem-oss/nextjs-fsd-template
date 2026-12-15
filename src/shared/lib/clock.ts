/*
 * nextjs-fsd-template
 * clock.ts
 *
 * Created by Kimiharu Miyakoshi on 2026/12/11.
 * Copyright © 2003-2026 Chronosystem Co., Ltd.
 * SPDX-License-Identifier: MIT OR Apache-2.0
 */

// Ports for time and identity, so tests can pin both.
export interface Clock {
  now(): Date
}

export interface IdGenerator {
  next(): string
}

export const systemClock: Clock = { now: () => new Date() }

export const randomIds: IdGenerator = { next: () => crypto.randomUUID() }
