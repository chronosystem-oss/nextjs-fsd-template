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
- A slice's adapters are exported from `index.adapters.ts`, which only `src/_app` may import.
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
| Outside world (API, clock, storage) | Port interfaces | Adapters live in a slice's `api` segment. `ui` and `model` cannot import any `api` segment, `index.adapters.ts` or the `shared/api` runtime, by any path (`boundaries/dependencies`) |
| Incoming data | zod-validated types | Parsed at every route handler and API response |
| File size | 300 lines per file | `scripts/check-lines.mjs`. Exceptions need a reason, and the list may only shrink |

`tests/boundaries` lints deliberately wrong imports, so a rule that stops working fails `pnpm check`.

## Interfaces between layers

Every layer talks to the next through an interface. Adapters are chosen in one place, the composition root in
`src/_app/providers/providers.tsx`.

```mermaid
flowchart LR
    UI["Slice UI"] -- usePort --> Port["Port interface (slice model)"]
    Root["src/_app composition root"] -- Provider --> Port
    Adapter["Adapter (slice api)"] -. implements .-> Port
    Root -- chooses --> Adapter
```

| Boundary | Interface | Adapter | Test double |
| --- | --- | --- | --- |
| List widget → server | `TaskReader` (`widgets/task-list/model/port.ts`) | `httpTaskReader` | MSW, Playwright route stubs |
| Add task → server | `TaskCreator` (`features/add-task/model/add-task.ts`) | `httpTaskCreator` | Fake port in unit and component tests |
| Remove task → server | `TaskRemover` (`features/remove-task/model/remove-task.ts`) | `httpTaskRemover` | Fake port |
| Server use case → storage | `TaskStore` (`_app/api-routes/use-cases/task-service.ts`) | `memoryTaskStore` | Fake store |
| Server use case → time and ids | `Clock`, `IdGenerator` (`shared/lib/clock.ts`) | `systemClock`, `randomIds` | Fixed clock, sequential ids |
| Route handler → server use case | `TaskService` | `createTaskService(deps)` | Service tests with fakes |

- UI reads ports with `usePort` from context. It cannot import an adapter by any path (lint).
- A missing provider throws with the port's name, so a wiring mistake fails at once.
- Server use cases live in `src/_app/api-routes/use-cases/`. They return `Result`s and know nothing about HTTP: `Request`, `Response`, `fetch` (also through `globalThis`), `next/*` and `shared/api` fail lint there, whatever the file is called.

## Value objects

| Type | Made by | Guarantees |
| --- | --- | --- |
| `TaskTitle` | `parseTitle`, `TaskTitleSchema` | Trimmed, 1 to 120 characters |
| `TaskId` | `parseTaskId`, `TaskIdSchema` | Non-empty |
| `Task` | `TaskSchema`, `newTask` | Branded fields, UTC ISO timestamp |

They are zod branded types: a plain `string` does not type-check where a `TaskTitle` is expected, so unchecked input
cannot reach a port. Unit tests assert this with `@ts-expect-error` and `expectTypeOf`. Casts such as
`'x' as TaskTitle` fail lint (`consistent-type-assertions`) outside tests; `as const` stays allowed.

## Types instead of conventions

| Rule | Enforced by |
| --- | --- |
| No TypeScript `enum`; use string-literal unions or `as const` objects | `no-restricted-syntax` |
| A `switch` over a union lists every member, even when it has a `default` | `@typescript-eslint/switch-exhaustiveness-check` (type-aware) |
| Unreachable cases are type errors | `assertNever` in `default` |
| Message keys exist and placeholders match | next-intl `AppConfig` typing, plus a test comparing `en` and `ja` |
| Query errors are `ApiError` without casts | TanStack Query `Register` |
| HTTP failures map to `SaveError` in one place | `toSaveError` in `shared/api` |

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

## Async and cancellation

Async code follows the same ideas as Kotlin coroutines.

| Kotlin coroutines | This template |
| --- | --- |
| `suspend fun` | `async` functions returning `Promise<Result<…>>` |
| `viewModelScope` (cancelled when the screen goes away) | TanStack Query's `signal`: a read stops when its query is no longer needed |
| `Job.cancel()`, `CancellationException` | `AbortSignal`; the client maps it to `ApiError` `cancelled`, the server store rejects with `AbortError` |
| `withTimeout` | Every request aborts after `REQUEST_TIMEOUT_MS` (10 s) and reports `timeout` |
| `applicationScope` / `NonCancellable` for writes | Add, remove and undo are not tied to a component: leaving the screen or hiding the row does not drop them. Only the timeout bounds them |
| `StateFlow` | TanStack Query cache and `useReducer` state |

- Every port method takes an optional `signal`. Route handlers pass `request.signal` down to the store.
- When the client goes away mid-request, the route answers 499 instead of logging a 500 (`answer`).
- TanStack Query reverts a cancelled fetch, so the list keeps its data on screen.
- `NEXT_PUBLIC_REQUEST_TIMEOUT_MS` that is not a positive number falls back to 10 s (`parseTimeoutMs`).
- A timeout is shown at once with Try again. Only HTTP 5xx is retried automatically, once (`shouldRetry`).
- New `ApiError` kinds are type errors at every `switch` until they are handled.
- `src/_app/ports.test.ts` checks with `EveryMethodTakesSignal` that every async port accepts a signal. A port added without one fails `pnpm typecheck`.

## Tests

| Layer | Tool | Example in the template |
| --- | --- | --- |
| Entities and reducers | Vitest | Title validation, form reducer transitions, list view states |
| Use cases | Vitest with fake ports | Success and failure for add and remove |
| Adapters | Vitest with MSW | Parse failure, HTTP error, offline, timeout, cancelled, 204 |
| Screens | Playwright (Chromium and WebKit) | Every state of the sample screen |
| Server use cases | Vitest with a fake store, fixed clock and sequential ids | Create, restore and remove with every error |
| Components | Vitest, jsdom, Testing Library with a fake port | Add task form and remove button: success, field error, offline, missing provider, a write survives unmount |
| Messages | Vitest | Same keys and placeholders in every locale |
| Gates | Vitest running ESLint | Wrong imports, adapter imports by any path, casts, enums and non-exhaustive switches fail; allowed imports pass |

## Sample screen

The tasks screen shows every state a list screen needs.

| Group | States |
| --- | --- |
| Normal | With data, empty (with a next step), search finds nothing |
| Loading | First-load skeleton, button pending |
| Errors | Field error, load failed (retry), offline (retry), server too slow (retry) |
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
