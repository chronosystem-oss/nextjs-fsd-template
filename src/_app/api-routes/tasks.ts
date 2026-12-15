/*
 * nextjs-fsd-template
 * tasks.ts
 *
 * Created by Kimiharu Miyakoshi on 2026/12/11.
 * Copyright © 2003-2026 Chronosystem Co., Ltd.
 * SPDX-License-Identifier: MIT OR Apache-2.0
 */

import 'server-only'

import { z } from 'zod'

import { assertNever, randomIds, systemClock } from '@/shared/lib'

import { createTaskService, type CreateError, type RemoveError, type RestoreError } from './use-cases/task-service'
import { answer } from './answer'
import { memoryTaskStore } from './task-store'

// HTTP adapter: parses requests, calls the use case, maps each result to a status code.
const service = createTaskService({ store: memoryTaskStore, clock: systemClock, ids: randomIds })

const CreateBody = z.object({ title: z.string() })
type Params = { params: Promise<{ id: string }> }

const problem = (status: number, detail: string) => Response.json({ detail }, { status })

async function readJson(request: Request): Promise<unknown> {
  try {
    return await request.json()
  } catch {
    return undefined
  }
}

function statusOf(error: CreateError | RestoreError | RemoveError): number {
  switch (error.kind) {
    case 'invalid-title':
      return 422
    case 'invalid-id':
    case 'invalid-task':
    case 'id-mismatch':
      return 400
    case 'not-found':
      return 404
    default:
      return assertNever(error)
  }
}

const fail = (error: CreateError | RestoreError | RemoveError) =>
  problem(statusOf(error), 'reason' in error ? error.reason : error.kind)

export const listTasksRoute = (request: Request) =>
  answer(request, async () => Response.json(await service.list(request.signal)))

export const createTaskRoute = (request: Request) => answer(request, () => createTask(request))

async function createTask(request: Request) {
  const body = CreateBody.safeParse(await readJson(request))
  if (!body.success) return problem(400, 'title is required')
  const result = await service.create(body.data.title, request.signal)
  return result.ok ? Response.json(result.value, { status: 201 }) : fail(result.error)
}

export const restoreTaskRoute = (request: Request, { params }: Params) =>
  answer(request, async () => {
    const result = await service.restore((await params).id, await readJson(request), request.signal)
    return result.ok ? Response.json(result.value) : fail(result.error)
  })

export const deleteTaskRoute = (request: Request, { params }: Params) =>
  answer(request, async () => {
    const result = await service.remove((await params).id, request.signal)
    return result.ok ? new Response(null, { status: 204 }) : fail(result.error)
  })
