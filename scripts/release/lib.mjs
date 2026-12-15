/*
 * nextjs-fsd-template
 * lib.mjs
 *
 * Created by Kimiharu Miyakoshi on 2026/12/11.
 * Copyright © 2003-2026 Chronosystem Co., Ltd.
 * SPDX-License-Identifier: MIT OR Apache-2.0
 */

// Pure parts of the release script, kept apart so they can be unit tested.

const SEMVER = /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/

export function parseVersion(text) {
  const match = SEMVER.exec(text ?? '')
  return match ? match.slice(1, 4).map(Number) : null
}

export function isNewer(next, current) {
  const [a, b] = [parseVersion(next), parseVersion(current)]
  if (!a || !b) return false
  for (let i = 0; i < 3; i++) if (a[i] !== b[i]) return a[i] > b[i]
  return false
}

export const tagOf = (version) => `v${version}`
export const branchOf = (version) => `release/v${version}`

// `git log --first-parent --merges --format=%s%x1f%b%x1e`: GitHub puts the PR title on the body's first line.
export function parseMerges(log) {
  return log
    .split('\x1e')
    .map((entry) => entry.trim())
    .filter(Boolean)
    .flatMap((entry) => {
      const [subject, body = ''] = entry.split('\x1f')
      const number = /^Merge pull request #(\d+)/.exec(subject)?.[1]
      const title = body.trim().split('\n')[0]?.trim()
      return number && title ? [{ number: Number(number), title }] : []
    })
}

const stripAnsi = (text) => text.replace(/\x1b\[[0-9;]*m/g, '')

// Reads the counts from `pnpm check` and `pnpm e2e`; a missing count means the run did not finish.
export function summarizeTests(checkOutput, e2eOutput) {
  const check = stripAnsi(checkOutput)
  const vitest = [...check.matchAll(/Tests\s+(\d+) passed/g)].map((m) => Number(m[1]))
  const lines = /check-lines: (\d+) files, (\d+) over (\d+)/.exec(check)
  const e2e = /(\d+) passed/.exec(stripAnsi(e2eOutput))
  if (vitest.length !== 2 || !lines || !e2e) return null
  return { unit: vitest[0], gates: vitest[1], over: Number(lines[2]), limit: Number(lines[3]), e2e: Number(e2e[1]) }
}

export function buildNotes({ version, previousTag, merges, tests, repoUrl }) {
  // The version bump PR from `release prepare` is not a change worth listing.
  const listed = merges.filter(({ title }) => !/^Release \d+\.\d+\.\d+$/.test(title))
  const changes = listed.length
    ? listed.map(({ number, title }) => `- ${title} (#${number})`).join('\n')
    : '- No pull requests merged since the previous release'
  const compare = previousTag ? `\n\nFull diff: ${repoUrl}/compare/${previousTag}...${tagOf(version)}` : ''
  return `## Changes

${changes}${compare}

## Checks (local)

| Command | Result |
| --- | --- |
| \`pnpm check\` (format, lint, typecheck, unit, gates, line limit) | ${tests.unit} unit tests, ${tests.gates} gate tests passed; ${tests.over} files over ${tests.limit} lines |
| \`pnpm e2e\` (Chromium and WebKit) | ${tests.e2e} passed |
`
}
