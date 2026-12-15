/*
 * nextjs-fsd-template
 * tasks.spec.ts
 *
 * Created by Kimiharu Miyakoshi on 2026/12/11.
 * Copyright © 2003-2026 Chronosystem Co., Ltd.
 * SPDX-License-Identifier: MIT OR Apache-2.0
 */

import { expect, test } from '@playwright/test'

import { replyToList, SAMPLE } from './fixtures'

test.describe('normal', () => {
  test('lists tasks with a count and dates', async ({ page }) => {
    await replyToList(page, { body: SAMPLE })
    await page.goto('/en/tasks')
    await expect(page.getByRole('listitem')).toHaveCount(3)
    await expect(page.getByText('3 tasks')).toBeVisible()
    await expect(page.getByRole('listitem').first().locator('time')).toHaveText('Dec 11')
  })

  test('guides the user when there are no tasks', async ({ page }) => {
    await replyToList(page, { body: [] })
    await page.goto('/en/tasks')
    await expect(page.getByText('No tasks yet')).toBeVisible()
    await expect(page.getByText('Add your first task above.')).toBeVisible()
    await expect(page.getByRole('searchbox')).toBeHidden()
  })

  test('offers to clear a search that finds nothing', async ({ page }) => {
    await replyToList(page, { body: SAMPLE })
    await page.goto('/en/tasks')
    await page.getByRole('searchbox').fill('invoices')
    await expect(page.getByText('No tasks match “invoices”')).toBeVisible()
    await page.getByRole('button', { name: 'Clear search' }).click()
    await expect(page.getByRole('listitem')).toHaveCount(3)
    await expect(page.getByRole('searchbox')).toBeFocused()
  })
})

test.describe('loading', () => {
  test('shows a skeleton on first load', async ({ page }) => {
    await replyToList(page, 'hang')
    await page.goto('/en/tasks')
    await expect(page.getByRole('list', { name: 'Loading tasks' })).toHaveAttribute('aria-busy', 'true')
  })
})

test.describe('errors', () => {
  test('shows a blank-title error next to the field', async ({ page }) => {
    await replyToList(page, { body: SAMPLE })
    await page.goto('/en/tasks')
    await page.getByRole('button', { name: 'Add', exact: true }).click()
    await expect(page.getByLabel('New task')).toHaveAccessibleDescription('Enter a title.')
  })

  test('retries after a server failure', async ({ page }) => {
    await replyToList(page, { status: 500 })
    await page.goto('/en/tasks')
    await expect(page.getByRole('alert').filter({ hasText: 'Couldn’t load tasks' })).toBeVisible()
    await page.unroute('**/api/tasks')
    await replyToList(page, { body: SAMPLE })
    await page.getByRole('button', { name: 'Try again' }).click()
    await expect(page.getByRole('listitem')).toHaveCount(3)
  })

  test('shows offline when retrying after the connection drops', async ({ page, context }) => {
    await replyToList(page, { status: 500 })
    await page.goto('/en/tasks')
    await expect(page.getByRole('alert').filter({ hasText: 'Couldn’t load tasks' })).toBeVisible()
    // Stubbed routes answer even offline, so remove the stub before cutting the connection.
    await page.unroute('**/api/tasks')
    await context.setOffline(true)
    await page.getByRole('button', { name: 'Try again' }).click()
    await expect(page.getByRole('alert').filter({ hasText: 'You’re offline' })).toBeVisible()
  })

  test('says when the server is too slow and retries', async ({ page }) => {
    await replyToList(page, 'hang')
    await page.goto('/en/tasks')
    await expect(page.getByRole('alert').filter({ hasText: 'The server is taking too long' })).toBeVisible()
    await page.unroute('**/api/tasks')
    await replyToList(page, { body: SAMPLE })
    await page.getByRole('button', { name: 'Try again' }).click()
    await expect(page.getByRole('listitem')).toHaveCount(3)
  })

  test('says when the connection is lost', async ({ page }) => {
    await replyToList(page, 'offline')
    await page.goto('/en/tasks')
    await expect(page.getByRole('alert').filter({ hasText: 'You’re offline' })).toBeVisible()
  })
})

test.describe('notices', () => {
  test('adds a task, deletes it, and undoes the delete', async ({ page }) => {
    const title = `E2E ${test.info().project.name} ${Date.now()}`
    await page.goto('/en/tasks')
    await page.getByLabel('New task').fill(title)
    await page.getByRole('button', { name: 'Add', exact: true }).click()
    await expect(page.getByText('Task added')).toBeVisible()
    await expect(page.getByText(title)).toBeVisible()

    await page.getByRole('button', { name: `Delete: ${title}` }).click()
    await expect(page.getByText('Task deleted')).toBeVisible()
    await expect(page.getByText(title)).toBeHidden()
    await page.getByRole('button', { name: 'Undo' }).click()
    await expect(page.getByText(title)).toBeVisible()
  })
})

test('serves Japanese under /ja', async ({ page }) => {
  await replyToList(page, { body: SAMPLE })
  await page.goto('/ja/tasks')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('タスク')
  await expect(page.getByText('3 件')).toBeVisible()
  await expect(page.getByRole('listitem').first().locator('time')).toHaveText('12月11日')
})
