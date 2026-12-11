import { fileURLToPath } from 'node:url'

import nextVitals from 'eslint-config-next/core-web-vitals'
import nextTypescript from 'eslint-config-next/typescript'
import boundaries from 'eslint-plugin-boundaries'
import { defineConfig, globalIgnores } from 'eslint/config'

// Feature-Sliced Design layers, top to bottom. A layer may import only the layers below it.
const LAYERS = ['route', 'app', 'page', 'widget', 'feature', 'entity', 'shared']
const below = (type) => LAYERS.slice(LAYERS.indexOf(type) + 1)
// shared has no slices, so its segments may use each other.
const allowedFrom = (type) => (type === 'route' ? ROUTE_TARGETS : type === 'shared' ? ['shared'] : below(type))
// Layers whose files are private behind index.ts (and index.server.ts for server-only code).
const ENTRY_GUARDED = ['app', 'page', 'widget', 'feature', 'entity', 'shared']
// Route files only re-export pages and wire the app layer (FSD guide for Next.js).
const ROUTE_TARGETS = ['app', 'page']
const EXT = '{ts,tsx,mts,cts,js,jsx,mjs,cjs}'
const PUBLIC_ENTRY = '!index{,.server}.{ts,tsx}'

// Every source file is inside a layer; anything else fails boundaries/no-unknown-files.
const architectureFiles = [`**/*.${EXT}`]
const toolingFiles = [`*.config.${EXT}`, 'scripts/**', 'tests/**']
const transport = ['@/shared/api', '@/shared/api/*', '**/shared/api', '**/shared/api/*']

export default defineConfig([
  ...nextVitals,
  ...nextTypescript,
  {
    files: architectureFiles,
    ignores: toolingFiles,
    plugins: { boundaries },
    settings: {
      'boundaries/root-path': fileURLToPath(new URL('.', import.meta.url)),
      'boundaries/elements': [
        { type: 'route', pattern: 'app' },
        { type: 'app', pattern: 'src/_app' },
        { type: 'page', pattern: 'src/_pages/*', capture: ['slice'] },
        { type: 'widget', pattern: 'src/widgets/*', capture: ['slice'] },
        { type: 'feature', pattern: 'src/features/*', capture: ['slice'] },
        { type: 'entity', pattern: 'src/entities/*', capture: ['slice'] },
        { type: 'shared', pattern: 'src/shared/*', capture: ['slice'] },
      ].map((element) => ({ ...element, partialMatch: false })),
      // Next.js requires proxy.ts at the root: it is a route file, not a folder element.
      'boundaries/files': [{ pattern: `{proxy,instrumentation}.${EXT}`, category: 'route' }],
      'import/resolver': { typescript: { project: './tsconfig.json' } },
    },
    rules: {
      '@typescript-eslint/no-explicit-any': 'error',
      'boundaries/no-unknown-files': 'error',
      'boundaries/no-unknown-dependencies': 'error',
      'boundaries/dependencies': [
        'error',
        {
          default: 'disallow',
          checkInternals: true,
          policies: [
            ...LAYERS.map((type) => ({
              from: { element: { type } },
              allow: { to: { element: { types: { anyOf: allowedFrom(type) } } } },
            })),
            {
              from: { file: { categories: 'route' } },
              allow: { to: { element: { types: { anyOf: ROUTE_TARGETS } } } },
            },
            // Outside a slice, only its public entry may be imported.
            ...[{ element: { types: { anyOf: LAYERS } } }, { file: { categories: 'route' } }].map((from) => ({
              from,
              disallow: { to: { element: { types: { anyOf: ENTRY_GUARDED }, fileInternalPath: PUBLIC_ENTRY } } },
              message: 'Import a slice through its public index.ts (or index.server.ts).',
            })),
            // Global styles are imported once by the root layout.
            {
              from: { element: { type: 'route' } },
              allow: { to: { element: { type: 'app', fileInternalPath: 'styles/*.css' } } },
            },
            // Last match wins: files inside one slice may import each other freely.
            { allow: { dependency: { relationship: { to: 'internal' } } } },
          ],
        },
      ],
    },
  },
  {
    // Entities hold pure rules: no React, no framework, no transport.
    files: [`src/entities/**/*.${EXT}`],
    ignores: ['**/*.test.*'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: ['react', 'react-dom', 'next', 'next/*', 'next-intl', 'sonner', '@tanstack/*'],
              message: 'Entities are framework-free rules and types.',
            },
            { group: transport, message: 'Entities hold no transport. Put adapters in an api segment.' },
          ],
        },
      ],
    },
  },
  {
    // Use cases talk to the outside world only through ports.
    files: [`src/features/*/model/**/*.${EXT}`],
    ignores: ['**/*.test.*'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: ['react', 'react-dom', 'next', 'next/*', 'next-intl', 'sonner', '@tanstack/*'],
              message: 'Use cases are framework-free.',
            },
            { group: [...transport, '../api', '../api/*'], message: 'Depend on a port, not on an adapter.' },
            { group: ['../ui', '../ui/*'], message: 'Models must not import UI.' },
          ],
        },
      ],
    },
  },
  globalIgnores([
    '.next/**',
    'out/**',
    'test-results/**',
    'playwright-report/**',
    'next-env.d.ts',
    'tests/boundaries/fixtures/**',
  ]),
])
