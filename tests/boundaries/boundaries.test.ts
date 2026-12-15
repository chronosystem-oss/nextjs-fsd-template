/*
 * nextjs-fsd-template
 * boundaries.test.ts
 *
 * Created by Kimiharu Miyakoshi on 2026/12/11.
 * Copyright © 2003-2026 Chronosystem Co., Ltd.
 * SPDX-License-Identifier: MIT OR Apache-2.0
 */

import { rmSync, writeFileSync } from 'node:fs'

import { ESLint } from 'eslint'
import { describe, expect, it } from 'vitest'

// Import gates lint a virtual file at a real path. The type service cannot see virtual files,
// so this instance turns type information off; type-aware rules are tested on real files below.
const eslint = new ESLint({
  cwd: process.cwd(),
  overrideConfig: {
    languageOptions: { parserOptions: { projectService: false, project: null } },
    rules: { '@typescript-eslint/switch-exhaustiveness-check': 'off' },
  },
})
const typedEslint = new ESLint({ cwd: process.cwd() })

const errors = (results: ESLint.LintResult[]) =>
  (results[0]?.messages ?? []).filter((m) => m.severity === 2).map((m) => m.ruleId)

const errorsOf = async (filePath: string, code: string) => errors(await eslint.lintText(code, { filePath }))

// Writes a short-lived file inside the layers so the type service can load it.
async function typedErrorsOf(filePath: string, code: string) {
  writeFileSync(filePath, code)
  try {
    return errors(await typedEslint.lintFiles([filePath]))
  } finally {
    rmSync(filePath, { force: true })
  }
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
    'non-test file → app messages',
    'src/features/add-task/ui/x.tsx',
    "import en from '@/_app/i18n/messages/en.json'",
    'boundaries/dependencies',
  ],
  [
    'test file → app internals',
    'src/features/add-task/ui/x.test.tsx',
    "import { Providers } from '@/_app/providers/providers'",
    'boundaries/dependencies',
  ],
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
  ['enum', 'src/entities/task/model/x.ts', 'export enum Kind { A }', 'no-restricted-syntax'],
  [
    'UI → own adapter',
    'src/features/add-task/ui/x.tsx',
    "import { httpTaskCreator } from '../api/http-task-creator'",
    'no-restricted-imports',
  ],
  [
    'widget UI → own adapter',
    'src/widgets/task-list/ui/x.tsx',
    "import { httpTaskReader } from '../api/http-task-reader'",
    'no-restricted-imports',
  ],
  [
    'UI → own adapter via alias',
    'src/features/add-task/ui/x.tsx',
    "import { httpTaskCreator } from '@/features/add-task/api/http-task-creator'",
    'boundaries/dependencies',
  ],
  [
    'UI → own adapters entry',
    'src/features/add-task/ui/x.tsx',
    "import { httpTaskCreator } from '@/features/add-task/index.adapters'",
    'boundaries/dependencies',
  ],
  [
    'nested UI → own adapter',
    'src/features/add-task/ui/sub/x.tsx',
    "import { httpTaskCreator } from '../../api/http-task-creator'",
    'boundaries/dependencies',
  ],
  [
    'UI → HTTP client',
    'src/features/add-task/ui/x.tsx',
    "import { requestJson } from '@/shared/api'",
    'boundaries/dependencies',
  ],
  [
    'widget UI → feature adapter',
    'src/widgets/task-list/ui/x.tsx',
    "import { httpTaskCreator } from '@/features/add-task/index.adapters'",
    'boundaries/dependencies',
  ],
  [
    'page → adapter',
    'src/_pages/tasks/ui/x.tsx',
    "import { httpTaskReader } from '@/widgets/task-list/index.adapters'",
    'boundaries/dependencies',
  ],
  [
    'widget model → HTTP client',
    'src/widgets/task-list/model/x.ts',
    "import { requestJson } from '@/shared/api'",
    'boundaries/dependencies',
  ],
  [
    'feature model → adapter via alias',
    'src/features/add-task/model/x.ts',
    "import { httpTaskCreator } from '@/features/add-task/api/http-task-creator'",
    'boundaries/dependencies',
  ],
  [
    'server use case → global fetch',
    'src/_app/api-routes/use-cases/x.ts',
    'export const f = () => globalThis.fetch',
    'no-restricted-properties',
  ],
  [
    'server use case → Response (any name)',
    'src/_app/api-routes/use-cases/tasks-usecase.ts',
    'export const r = () => new Response(null)',
    'no-restricted-globals',
  ],
  [
    'cast into a value object',
    'src/features/add-task/model/x.ts',
    "import type { TaskTitle } from '@/entities/task'\nexport const t = 'x' as TaskTitle",
    '@typescript-eslint/consistent-type-assertions',
  ],
  [
    'server use case → HTTP',
    'src/_app/api-routes/use-cases/x-service.ts',
    'export const r = () => new Response(null)',
    'no-restricted-globals',
  ],
]

const allowed: [string, string, string][] = [
  ['feature → entity index', 'src/features/add-task/model/x.ts', "import { parseTitle } from '@/entities/task'"],
  ['widget → feature index', 'src/widgets/task-list/ui/x.ts', "import { AddTaskForm } from '@/features/add-task'"],
  ['page → widget index', 'src/_pages/tasks/ui/x.ts', "import { TaskList } from '@/widgets/task-list'"],
  ['route → page index', 'app/[locale]/x/page.tsx', "export { TasksPage as default } from '@/_pages/tasks'"],
  ['route → app server entry', 'app/api/x/route.ts', "export { listTasksRoute as GET } from '@/_app/index.server'"],
  ['shared → shared', 'src/shared/ui/x.ts', "import { assertNever } from '@/shared/lib'"],
  ['test file → app messages', 'src/features/add-task/ui/x.test.tsx', "import en from '@/_app/i18n/messages/en.json'"],
  [
    'app → adapters entry',
    'src/_app/providers/x.tsx',
    "import { httpTaskReader } from '@/widgets/task-list/index.adapters'",
  ],
  ['api segment → HTTP client', 'src/features/add-task/api/x.ts', "import { requestJson } from '@/shared/api'"],
  ['server use case → Result', 'src/_app/api-routes/use-cases/x.ts', "import { ok } from '@/shared/lib'"],
  ['port → transport error type', 'src/widgets/task-list/model/x.ts', "import type { ApiError } from '@/shared/api'"],
  ['const assertion', 'src/entities/task/model/x.ts', "export const k = ['a'] as const"],
  ['inside a slice', 'src/features/add-task/ui/x.ts', "import { addTask } from '../model/add-task'"],
]

describe('architecture gates', () => {
  it.each(blocked)('blocks %s', async (_name, file, code, rule) => {
    expect(await errorsOf(file, `${code}\nexport {}\n`)).toContain(rule)
  })

  it.each(allowed)('allows %s', async (_name, file, code) => {
    expect(await errorsOf(file, `${code}\nexport {}\n`)).toEqual([])
  })

  const union = "type K = 'a' | 'b'\nexport function f(k: K) {\n  switch (k) {\n"
  const GATE_FILE = 'src/entities/task/model/__gate-switch.ts'

  it('blocks a switch that skips a union member, even with a default', async () => {
    const code = `${union}    case 'a':\n      return 1\n    default:\n      return 0\n  }\n}\n`
    expect(await typedErrorsOf(GATE_FILE, code)).toContain('@typescript-eslint/switch-exhaustiveness-check')
  })

  it('allows a switch that lists every union member', async () => {
    const code = `${union}    case 'a':\n      return 1\n    case 'b':\n      return 2\n  }\n}\n`
    expect(await typedErrorsOf(GATE_FILE, code)).toEqual([])
  })
})
