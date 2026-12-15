/*
 * nextjs-fsd-template
 * add-task-form.test.tsx
 *
 * Created by Kimiharu Miyakoshi on 2026/12/11.
 * Copyright © 2003-2026 Chronosystem Co., Ltd.
 * SPDX-License-Identifier: MIT OR Apache-2.0
 */

// @vitest-environment jsdom
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { NextIntlClientProvider } from 'next-intl'
import type { ReactNode } from 'react'
import { afterEach, describe, expect, it } from 'vitest'

import messages from '@/_app/i18n/messages/en.json'
import { newTask, parseTaskId, type TaskTitle } from '@/entities/task'
import { err, ok } from '@/shared/lib'

import type { TaskCreator } from '../model/add-task'
import { AddTaskForm } from './add-task-form'
import { TaskCreatorProvider } from './port'

afterEach(cleanup)

const fakeCreator = (online = true): TaskCreator & { titles: TaskTitle[] } => {
  const titles: TaskTitle[] = []
  return {
    titles,
    async create(title) {
      titles.push(title)
      const id = parseTaskId('t1')
      if (!online || !id.ok) return err('offline')
      return ok(newTask(id.value, title, new Date(Date.UTC(2026, 11, 11))))
    },
  }
}

function renderForm(port: TaskCreator | null) {
  const wrap = (children: ReactNode) => (
    <NextIntlClientProvider locale="en" messages={messages}>
      <QueryClientProvider client={new QueryClient()}>
        {port ? <TaskCreatorProvider value={port}>{children}</TaskCreatorProvider> : children}
      </QueryClientProvider>
    </NextIntlClientProvider>
  )
  return render(wrap(<AddTaskForm />))
}

const field = () => screen.getByLabelText('New task') as HTMLInputElement

describe('AddTaskForm', () => {
  it('sends a validated title through the port and clears the field', async () => {
    const port = fakeCreator()
    renderForm(port)
    fireEvent.change(field(), { target: { value: '  Ship it ' } })
    fireEvent.click(screen.getByRole('button', { name: 'Add' }))
    await waitFor(() => expect(field().value).toBe(''))
    expect(port.titles).toEqual(['Ship it'])
  })

  it('shows the field error and never calls the port for a blank title', async () => {
    const port = fakeCreator()
    renderForm(port)
    fireEvent.click(screen.getByRole('button', { name: 'Add' }))
    expect(await screen.findByRole('alert')).toHaveProperty('textContent', 'Enter a title.')
    expect(port.titles).toEqual([])
  })

  it('keeps the title and explains when offline', async () => {
    renderForm(fakeCreator(false))
    fireEvent.change(field(), { target: { value: 'Ship it' } })
    fireEvent.click(screen.getByRole('button', { name: 'Add' }))
    expect(await screen.findByRole('alert')).toHaveProperty('textContent', expect.stringContaining('offline'))
    expect(field().value).toBe('Ship it')
  })

  it('finishes the save when the form unmounts mid-request', async () => {
    let received: AbortSignal | undefined
    let finish: () => void = () => {}
    const port: TaskCreator = {
      create: (title, signal) => {
        received = signal
        return new Promise((resolve) => {
          const id = parseTaskId('t1')
          if (id.ok) finish = () => resolve(ok(newTask(id.value, title, new Date(Date.UTC(2026, 11, 11)))))
        })
      },
    }
    const { unmount } = renderForm(port)
    fireEvent.change(field(), { target: { value: 'Ship it' } })
    fireEvent.click(screen.getByRole('button', { name: 'Add' }))
    await waitFor(() => expect(screen.getByRole('button', { name: 'Adding…' })).toBeDefined())
    unmount()
    expect(received?.aborted ?? false).toBe(false)
    finish()
  })

  it('fails loudly when the port is not wired', () => {
    expect(() => renderForm(null)).toThrow('TaskCreator is not provided')
  })
})
