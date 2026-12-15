/*
 * nextjs-fsd-template
 * remove-task-button.test.tsx
 *
 * Created by Kimiharu Miyakoshi on 2026/12/11.
 * Copyright © 2003-2026 Chronosystem Co., Ltd.
 * SPDX-License-Identifier: MIT OR Apache-2.0
 */

// @vitest-environment jsdom
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { NextIntlClientProvider } from 'next-intl'
import { afterEach, describe, expect, it } from 'vitest'

import messages from '@/_app/i18n/messages/en.json'
import { newTask, parseTaskId, parseTitle, type Task, type TaskId } from '@/entities/task'
import { ok } from '@/shared/lib'

import type { TaskRemover } from '../model/remove-task'
import { TaskRemoverProvider } from './port'
import { RemoveTaskButton } from './remove-task-button'

afterEach(cleanup)

function sampleTask(): Task {
  const id = parseTaskId('t1')
  const title = parseTitle('Ship it')
  if (!id.ok || !title.ok) throw new Error('bad fixture')
  return newTask(id.value, title.value, new Date(Date.UTC(2026, 11, 11)))
}

// A remover whose DELETE stays open until the test finishes it.
function slowRemover() {
  const removed: TaskId[] = []
  let received: AbortSignal | undefined
  let finish: () => void = () => {}
  const port: TaskRemover = {
    remove: (id, signal) => {
      received = signal
      return new Promise((resolve) => {
        finish = () => {
          removed.push(id)
          resolve(ok(undefined))
        }
      })
    },
    restore: async (task) => ok(task),
  }
  return { port, removed, signal: () => received, finish: () => finish() }
}

function renderButton(port: TaskRemover, task: Task) {
  return render(
    <NextIntlClientProvider locale="en" messages={messages}>
      <QueryClientProvider client={new QueryClient()}>
        <TaskRemoverProvider value={port}>
          <RemoveTaskButton task={task} />
        </TaskRemoverProvider>
      </QueryClientProvider>
    </NextIntlClientProvider>,
  )
}

describe('RemoveTaskButton', () => {
  it('finishes the delete when the row unmounts mid-request', async () => {
    const task = sampleTask()
    const remover = slowRemover()
    const { unmount } = renderButton(remover.port, task)
    fireEvent.click(screen.getByRole('button', { name: 'Delete: Ship it' }))
    unmount()
    expect(remover.signal()?.aborted ?? false).toBe(false)
    remover.finish()
    await waitFor(() => expect(remover.removed).toEqual([task.id]))
  })
})
