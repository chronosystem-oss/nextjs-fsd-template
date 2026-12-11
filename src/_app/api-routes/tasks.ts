import 'server-only'

import { z } from 'zod'

import { parseTitle, TaskSchema, type Task } from '@/entities/task'

import { taskStore } from './task-store'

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

export function listTasksRoute() {
  return Response.json(taskStore.list())
}

export async function createTaskRoute(request: Request) {
  const body = CreateBody.safeParse(await readJson(request))
  if (!body.success) return problem(400, 'title is required')
  const title = parseTitle(body.data.title)
  if (!title.ok) return problem(422, title.error)
  const task: Task = { id: crypto.randomUUID(), title: title.value, done: false, createdAt: new Date().toISOString() }
  taskStore.put(task)
  return Response.json(task, { status: 201 })
}

export async function restoreTaskRoute(request: Request, { params }: Params) {
  const { id } = await params
  const task = TaskSchema.safeParse(await readJson(request))
  if (!task.success || task.data.id !== id) return problem(400, 'invalid task')
  taskStore.put(task.data)
  return Response.json(task.data)
}

export async function deleteTaskRoute(_request: Request, { params }: Params) {
  const { id } = await params
  return taskStore.remove(id) ? new Response(null, { status: 204 }) : problem(404, 'not found')
}
