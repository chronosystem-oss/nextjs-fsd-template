/*
 * nextjs-fsd-template
 * eslint.config.mjs
 *
 * Created by Kimiharu Miyakoshi on 2026/12/11.
 * Copyright © 2003-2026 Chronosystem Co., Ltd.
 * SPDX-License-Identifier: MIT OR Apache-2.0
 */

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
      'boundaries/files': [
        { pattern: `{proxy,instrumentation}.${EXT}`, category: 'route' },
        { pattern: `**/*.test.${EXT}`, category: 'test' },
      ],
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
            // Adapters are wired only by the composition root in src/_app.
            {
              from: { element: { type: 'app' } },
              allow: {
                to: { element: { types: { anyOf: ['widget', 'feature'] }, fileInternalPath: 'index.adapters.ts' } },
              },
            },
            // Global styles are imported once by the root layout.
            {
              from: { element: { type: 'route' } },
              allow: { to: { element: { type: 'app', fileInternalPath: 'styles/*.css' } } },
            },
            // Component tests render with the real messages, so missing copy fails the test.
            {
              from: { file: { categories: 'test' } },
              allow: { to: { element: { type: 'app', fileInternalPath: 'i18n/messages/*.json' } } },
            },
            // Last match wins: files inside one slice may import each other freely.
            { allow: { dependency: { relationship: { to: 'internal' } } } },
            // ...except that UI and models reach adapters only through a port, never by import.
            {
              from: { element: { types: { anyOf: ['widget', 'feature'] }, fileInternalPath: '{ui,model}/**' } },
              disallow: {
                to: {
                  element: { types: { anyOf: ['widget', 'feature'] }, fileInternalPath: '{api/**,index.adapters.ts}' },
                },
              },
              message: 'Depend on the port; adapters are wired in src/_app.',
            },
            ...[
              { element: { types: { anyOf: ['widget', 'feature'] }, fileInternalPath: '{ui,model}/**' } },
              { element: { type: 'entity' } },
            ].map((from) => ({
              from,
              // A port may name the transport's error type; only runtime imports are banned.
              disallow: {
                dependency: { kind: 'value' },
                to: { element: { type: 'shared', captured: { slice: 'api' } } },
              },
              message: 'Only api segments use the HTTP client.',
            })),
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
  {
    // Type-aware rules for every source file in the layers.
    files: [`**/*.{ts,tsx,mts,cts}`],
    ignores: toolingFiles,
    languageOptions: {
      parserOptions: { projectService: true, tsconfigRootDir: fileURLToPath(new URL('.', import.meta.url)) },
    },
    rules: {
      // A switch over a union lists every member, so adding one is a type error at each switch.
      '@typescript-eslint/switch-exhaustiveness-check': [
        'error',
        { considerDefaultExhaustiveForUnions: false, requireDefaultForNonUnion: false },
      ],
      'no-restricted-syntax': [
        'error',
        {
          selector: 'TSEnumDeclaration',
          message: 'Use a union of string literals or an `as const` object instead of enum.',
        },
      ],
    },
  },
  {
    // UI depends on port interfaces; adapters are plugged in only by the app layer's composition root.
    files: [`src/{features,widgets}/*/ui/**/*.${EXT}`],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            { group: ['../api', '../api/*'], message: 'Use the port from context; wire adapters in src/_app.' },
          ],
        },
      ],
    },
  },
  {
    // Server use cases know nothing about HTTP; route handlers translate results to responses.
    files: [`src/_app/api-routes/use-cases/**/*.${EXT}`],
    ignores: ['**/*.test.*'],
    rules: {
      'no-restricted-globals': [
        'error',
        { name: 'Response', message: 'Return a Result; the route handler builds the response.' },
        { name: 'Request', message: 'Take parsed values, not the HTTP request.' },
        { name: 'fetch', message: 'Reach the outside world through a port.' },
      ],
      'no-restricted-properties': [
        'error',
        ...['globalThis', 'window', 'self'].map((object) => ({
          object,
          property: 'fetch',
          message: 'Reach the outside world through a port.',
        })),
      ],
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            { group: ['next', 'next/*'], message: 'Server use cases are framework-free.' },
            { group: transport, message: 'Reach the outside world through a port.' },
          ],
        },
      ],
    },
  },
  {
    // Branded values come only from their parse functions; a cast would skip the check.
    files: [`**/*.{ts,tsx,mts,cts}`],
    ignores: [...toolingFiles, '**/*.test.*'],
    rules: {
      '@typescript-eslint/consistent-type-assertions': ['error', { assertionStyle: 'never' }],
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
