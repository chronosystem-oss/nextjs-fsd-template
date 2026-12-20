# nextjs-fsd-template

[日本語](README.ja.md)

A Next.js template that starts every web product with the same architecture:
[Feature-Sliced Design](https://feature-sliced.design/) layers, enforced by
[eslint-plugin-boundaries](https://www.jsboundaries.dev/) and tests from the first commit.

![The sample tasks screen](docs/images/tasks-en.png)

## Stack

Next.js 16 (App Router) · React 19 · TypeScript (strict) · next-intl (en, ja) · TanStack Query · zod ·
Tailwind CSS · Vitest · MSW · Playwright (Chromium, WebKit) · pnpm

## Layout

```text
app/            Next.js routes only. They re-export from src/_pages or src/_app.
proxy.ts        Locale routing (Next.js 16 proxy).
src/_app/       App layer: providers, i18n, global styles, API route handlers.
src/_pages/     Pages layer (underscored so Next.js does not treat it as the Pages Router).
src/widgets/    Large screen blocks.
src/features/   User actions: use cases (model), adapters (api) and UI.
                Widgets also keep their own adapters in an api segment.
src/entities/   Business rules, types and schemas.
src/shared/     UI kit, HTTP adapter, utilities, config.
```

Imports flow downward only. Outside a slice, import only its `index.ts` (or `index.server.ts` for server-only code).
Adapters are exported from `index.adapters.ts`, which only `src/_app` may import.

| Gate                                                        | Enforced by                                           |
| ----------------------------------------------------------- | ----------------------------------------------------- |
| Layer direction, no cross-slice import                      | `boundaries/dependencies`                             |
| Public entry of a slice                                     | `boundaries/dependencies` (`fileInternalPath`)        |
| Files outside the layers                                    | `boundaries/no-unknown-files`                         |
| Entities hold no framework or transport                     | `no-restricted-imports`                               |
| Use cases depend on ports, not on HTTP                      | `boundaries/dependencies`, `no-restricted-imports`    |
| External data is validated                                  | zod at every route handler and API response           |
| UI depends on port interfaces, adapters wired in `src/_app` | `boundaries/dependencies` and port contexts           |
| Value objects come from parse functions, not casts          | `consistent-type-assertions`                          |
| No `enum`; every union `switch` is exhaustive               | `no-restricted-syntax`, `switch-exhaustiveness-check` |
| Files stay small (300 lines)                                | `scripts/check-lines.mjs`                             |

`tests/boundaries` lints deliberately wrong imports, so a gate that stops working fails the check.

See [docs/architecture.md](docs/architecture.md) for the gates, data flow, tests and versions.

## Commands

```sh
pnpm install
pnpm dev        # http://localhost:3500/en/tasks
pnpm check      # publish check (needs gitleaks), format, lint, typecheck, unit tests, gate tests, line limit
pnpm e2e        # build, start and run Playwright
```

Run `pnpm check` (and `pnpm e2e` for UI changes) before opening a pull request. `lefthook install` once runs `pnpm check` before every push.

## Releasing

main changes only through pull requests, so a release takes two steps:

```sh
pnpm release prepare 0.2.0   # on main: bump package.json on release/v0.2.0, run pnpm check, open a PR
pnpm release publish         # on main after merging: run pnpm check and pnpm e2e, tag v0.2.0, create the GitHub Release
```

The release notes list the pull requests merged since the previous tag and the test counts.
Add `--dry-run` to either step to run the checks and print what would happen without changing anything.

## License

Licensed under either of [Apache License, Version 2.0](LICENSE-APACHE) or [MIT license](LICENSE-MIT) at your option.
