/*
 * nextjs-fsd-template
 * messages.test.ts
 *
 * Created by Kimiharu Miyakoshi on 2026/12/11.
 * Copyright © 2003-2026 Chronosystem Co., Ltd.
 * SPDX-License-Identifier: MIT OR Apache-2.0
 */

import { describe, expect, it } from 'vitest'

import en from './messages/en.json'
import ja from './messages/ja.json'

const keysOf = (value: unknown, prefix = ''): string[] =>
  typeof value === 'object' && value !== null
    ? Object.entries(value).flatMap(([key, child]) => keysOf(child, prefix ? `${prefix}.${key}` : key))
    : [prefix]

const placeholdersOf = (text: string) => [...text.matchAll(/\{(\w+)/g)].map((m) => m[1]).sort()

const lookup = (messages: unknown, key: string): unknown =>
  key.split('.').reduce<unknown>((node, part) => (node as Record<string, unknown>)[part], messages)

describe('messages', () => {
  it('has the same keys in every locale', () => {
    expect(keysOf(ja).sort()).toEqual(keysOf(en).sort())
  })

  it('uses the same placeholders in every locale', () => {
    for (const key of keysOf(en)) {
      expect(placeholdersOf(String(lookup(ja, key))), key).toEqual(placeholdersOf(String(lookup(en, key))))
    }
  })
})
