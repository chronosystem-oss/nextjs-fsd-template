# Architecture

[日本語](architecture.ja.md)

This template starts a web product with clear boundaries from the first commit.
Layers follow [Feature-Sliced Design](https://feature-sliced.design/) (FSD). The boundaries are enforced by
[eslint-plugin-boundaries](https://www.jsboundaries.dev/) and by tests, not by documentation alone.

## Scope

| Included | Not included (add per product) |
| --- | --- |
| Layer layout and boundary lint | Authentication |
| Gate tests that prove each rule fails on a bad import | Database |
| Per-layer test examples | A full design system |
| Local gate (`pnpm check`) | Deployment scripts |
| One sample screen that covers every UI state | |

## Layers

```mermaid
flowchart TD
    route["app/ and proxy.ts (Next.js routes)"] --> app
    app["src/_app (providers, i18n, styles, API route handlers)"] --> pages
    pages["src/_pages (screens)"] --> widgets
    widgets["src/widgets (large screen blocks)"] --> features
    features["src/features (user actions: use cases, adapters, UI)"] --> entities
    entities["src/entities (business rules, types, schemas)"] --> shared
    shared["src/shared (UI kit, HTTP client, utilities, config)"]
```

- Imports flow downward only. Upward imports and imports between two slices of the same layer fail lint.
- Outside a slice, import only its `index.ts`, or `index.server.ts` for server-only code.
- Route files in `app/` only re-export from `src/_pages` or `src/_app`.

### Placement with Next.js

This follows the [FSD guide for Next.js](https://feature-sliced.design/docs/guides/tech/with-nextjs).

| Path | Contents |
| --- | --- |
| `app/` (root) | Next.js routes only |
| `proxy.ts` (root) | Locale routing. Next.js 16 requires the proxy (formerly middleware) at the root |
| `src/_app/` | FSD app layer |
| `src/_pages/` | FSD pages layer. The underscore keeps Next.js from treating it as the Pages Router |
| `src/widgets`, `src/features`, `src/entities`, `src/shared` | Standard FSD layers |

## Gates

| Gate | What may cross | Enforced by |
| --- | --- | --- |
| Layer direction | Imports to lower layers | `boundaries/dependencies` |
| Slice public entry | What `index.ts` exports | `boundaries/dependencies` (`fileInternalPath`) |
| Files outside the layers | Nothing | `boundaries/no-unknown-files` |
| Server and client | JSON-serializable props only | Client component props are plain DTO types |
| Server-only code | Nothing | `import 'server-only'`; `next build` fails if the client imports it |
| Outside world (API, clock, storage) | Port interfaces | Adapters live in a slice's `api` segment. Use cases in `model` and entities cannot import `shared/api` or `../api` |
| Incoming data | zod-validated types | Parsed at every route handler and API response |
| File size | 300 lines per file | `scripts/check-lines.mjs`. Exceptions need a reason, and the list may only shrink |

`tests/boundaries` lints deliberately wrong imports, so a rule that stops working fails `pnpm check`.

## Unidirectional data flow

```mermaid
flowchart LR
    V[View] -- action --> R[reducer]
    R -- new state --> V
    V -- command --> E[use case]
    E -- result action --> R
```

- State changes only through `dispatch(action)`.
- Reducers are pure functions, tested with Vitest.
- States are discriminated unions. `switch` ends with `assertNever`, so a missing case is a type error.
- Server data lives in TanStack Query, not in a store. Screen state uses `useReducer`.

## Tests

| Layer | Tool | Example in the template |
| --- | --- | --- |
| Entities and reducers | Vitest | Title validation, form reducer transitions, list view states |
| Use cases | Vitest with fake ports | Success and failure for add and remove |
| Adapters | Vitest with MSW | Parse failure, HTTP error, offline, 204 |
| Screens | Playwright (Chromium and WebKit) | Every state of the sample screen |
| Gates | Vitest running ESLint | Wrong imports fail, allowed imports pass |

## Sample screen

The tasks screen shows every state a list screen needs.

| Group | States |
| --- | --- |
| Normal | With data, empty (with a next step), search finds nothing |
| Loading | First-load skeleton, button pending |
| Errors | Field error, load failed (retry), offline (retry) |
| Notices | Saved toast, delete toast with Undo |

Design rules: 44px touch targets, text contrast of at least 4.5:1, state shown by text and an icon rather than color alone,
dates right-aligned with tabular numbers, toasts at the bottom center for 5 seconds.

## Local gate

GitHub Actions is not used. Run the gate locally before opening a pull request.

```text
pnpm check = format → lint (including boundaries) → typecheck → unit tests → gate tests → line limit
pnpm e2e   = build, start and run Playwright (for UI changes)
```

## Versions

Checked against npm on 2026-12-11.

| Package | Version | Note |
| --- | --- | --- |
| next, eslint-config-next | 16.5.1 | |
| react, react-dom | 19.3.1 | |
| next-intl | 4.17.1 | English is the default locale, Japanese second |
| typescript | 7.0.2 for `tsc`, 6.0.2 for lint | typescript-eslint and eslint-config-next need `<6.1.0`, so `typescript` is aliased to `@typescript/typescript6` and type checking runs on `@typescript/native` |
| eslint | 10.16.0 | |
| eslint-plugin-boundaries | 7.4.5 | |
| vitest, msw, @playwright/test | 5.1.2, 3.0.10, 1.65.2 | |
| zod, @tanstack/react-query | 4.6.7, 5.108.7 | |
| tailwindcss, sonner | 4.3.5, 2.0.8 | |

pnpm 12 refuses packages published less than a day ago (`minimumReleaseAge`). Keep that policy; pick the previous release
when the latest is too new.

## Starting a product

1. Click "Use this template" on GitHub.
2. Rename the package in `package.json` and the title in `README.md`.
3. Replace the sample `tasks` slices with your own, keeping the gate tests green.
4. Run `pnpm check` and `pnpm e2e`.
