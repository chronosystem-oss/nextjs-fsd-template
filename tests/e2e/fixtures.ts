/*
 * nextjs-fsd-template
 * fixtures.ts
 *
 * Created by Kimiharu Miyakoshi on 2026/12/11.
 * Copyright © 2003-2026 Chronosystem Co., Ltd.
 * SPDX-License-Identifier: MIT OR Apache-2.0
 */

import type { Page } from '@playwright/test'

export const SAMPLE = [
  { id: 'a', title: 'Write release notes for 2.4', done: false, createdAt: '2026-12-11T09:00:00.000Z' },
  { id: 'b', title: 'Review onboarding copy', done: false, createdAt: '2026-12-10T09:00:00.000Z' },
  { id: 'c', title: 'Plan Q1 roadmap', done: false, createdAt: '2026-12-09T09:00:00.000Z' },
]

type ListReply = { body: unknown } | { status: number } | 'offline' | 'hang'

// Replaces only the list request, so each state can be shown without touching the server's data.
export async function replyToList(page: Page, reply: ListReply) {
  await page.route('**/api/tasks', async (route) => {
    if (route.request().method() !== 'GET') return route.fallback()
    if (reply === 'offline') return route.abort('internetdisconnected')
    if (reply === 'hang') return
    if ('status' in reply) return route.fulfill({ status: reply.status })
    return route.fulfill({ json: reply.body })
  })
}
