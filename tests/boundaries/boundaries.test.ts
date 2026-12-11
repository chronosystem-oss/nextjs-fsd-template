import { ESLint } from 'eslint'
import { describe, expect, it } from 'vitest'

// Each case lints a virtual file at a real path, so the gate is tested exactly as `pnpm lint` runs it.
const eslint = new ESLint({ cwd: process.cwd() })

async function errorsOf(filePath: string, code: string) {
  const [result] = await eslint.lintText(code, { filePath })
  return (result?.messages ?? []).filter((m) => m.severity === 2).map((m) => m.ruleId)
}

const blocked: [string, string, string, string][] = [
  [
    'entity → feature (upward)',
    'src/entities/task/model/x.ts',
    "import { AddTaskForm } from '@/features/add-task'",
    'boundaries/dependencies',
  ],
  [
    'shared → entity (upward)',
    'src/shared/lib/x.ts',
    "import { parseTitle } from '@/entities/task'",
    'boundaries/dependencies',
  ],
  [
    'feature → feature (same layer)',
    'src/features/add-task/model/x.ts',
    "import { RemoveTaskButton } from '@/features/remove-task'",
    'boundaries/dependencies',
  ],
  [
    'widget → feature internals',
    'src/widgets/task-list/ui/x.ts',
    "import { addTask } from '@/features/add-task/model/add-task'",
    'boundaries/dependencies',
  ],
  [
    'route → widget (skips pages)',
    'app/[locale]/x/page.tsx',
    "import { TaskList } from '@/widgets/task-list'",
    'boundaries/dependencies',
  ],
  ['proxy → feature', 'proxy.ts', "import { AddTaskForm } from '@/features/add-task'", 'boundaries/dependencies'],
  ['entity → react', 'src/entities/task/model/x.ts', "import { useState } from 'react'", 'no-restricted-imports'],
  [
    'use case → adapter',
    'src/features/add-task/model/x.ts',
    "import { requestJson } from '@/shared/api'",
    'no-restricted-imports',
  ],
  ['file outside the layers', 'src/misc/x.ts', 'export const x = 1', 'boundaries/no-unknown-files'],
  [
    'use case → adapter (relative)',
    'src/features/add-task/model/x.ts',
    "import { requestJson } from '../../../shared/api'",
    'no-restricted-imports',
  ],
  [
    'use case → own adapter',
    'src/features/add-task/model/x.ts',
    "import { httpTaskCreator } from '../api/http-task-creator'",
    'no-restricted-imports',
  ],
  ['use case → toast', 'src/features/add-task/model/x.ts', "import { toast } from 'sonner'", 'no-restricted-imports'],
  [
    'entity → transport',
    'src/entities/task/model/x.ts',
    "import { requestJson } from '@/shared/api'",
    'no-restricted-imports',
  ],
  [
    '.js file upward',
    'src/entities/task/model/x.js',
    "import { AddTaskForm } from '@/features/add-task'",
    'boundaries/dependencies',
  ],
  [
    '.jsx file upward',
    'src/entities/task/model/x.jsx',
    "import { AddTaskForm } from '@/features/add-task'",
    'boundaries/dependencies',
  ],
  [
    '.mts file upward',
    'src/entities/task/model/x.mts',
    "import { AddTaskForm } from '@/features/add-task'",
    'boundaries/dependencies',
  ],
  [
    'proxy → page internals',
    'proxy.ts',
    "import { TasksPage } from '@/_pages/tasks/ui/tasks-page'",
    'boundaries/dependencies',
  ],
  [
    'route → app internals',
    'app/[locale]/x/page.tsx',
    "import { taskStore } from '@/_app/api-routes/task-store'",
    'boundaries/dependencies',
  ],
  ['root file outside the layers', 'lib/x.ts', 'export const x = 1', 'boundaries/no-unknown-files'],
]

const allowed: [string, string, string][] = [
  ['feature → entity index', 'src/features/add-task/model/x.ts', "import { parseTitle } from '@/entities/task'"],
  ['widget → feature index', 'src/widgets/task-list/ui/x.ts', "import { AddTaskForm } from '@/features/add-task'"],
  ['page → widget index', 'src/_pages/tasks/ui/x.ts', "import { TaskList } from '@/widgets/task-list'"],
  ['route → page index', 'app/[locale]/x/page.tsx', "export { TasksPage as default } from '@/_pages/tasks'"],
  ['route → app server entry', 'app/api/x/route.ts', "export { listTasksRoute as GET } from '@/_app/index.server'"],
  ['shared → shared', 'src/shared/ui/x.ts', "import { assertNever } from '@/shared/lib'"],
  ['inside a slice', 'src/features/add-task/ui/x.ts', "import { addTask } from '../model/add-task'"],
]

describe('architecture gates', () => {
  it.each(blocked)('blocks %s', async (_name, file, code, rule) => {
    expect(await errorsOf(file, `${code}\nexport {}\n`)).toContain(rule)
  })

  it.each(allowed)('allows %s', async (_name, file, code) => {
    expect(await errorsOf(file, `${code}\nexport {}\n`)).toEqual([])
  })
})
