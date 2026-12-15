/*
 * nextjs-fsd-template
 * release.mjs
 *
 * Created by Kimiharu Miyakoshi on 2026/12/11.
 * Copyright © 2003-2026 Chronosystem Co., Ltd.
 * SPDX-License-Identifier: MIT OR Apache-2.0
 */

// Releases in two steps, because main only changes through pull requests:
//   pnpm release prepare <x.y.z>  bump package.json on release/v<x.y.z>, run the checks, open a PR
//   pnpm release publish          after the PR is merged: run the checks, tag main, create the GitHub Release
// Add --dry-run to either step to run the checks and print what would happen without changing anything.
import { spawnSync } from 'node:child_process'
import { readFileSync, writeFileSync } from 'node:fs'

import { branchOf, buildNotes, isNewer, parseMerges, parseVersion, summarizeTests, tagOf } from './release/lib.mjs'

const [step, ...rest] = process.argv.slice(2)
const dryRun = rest.includes('--dry-run')
const version = rest.find((arg) => !arg.startsWith('--'))

function run(command, args, { tee = false } = {}) {
  const result = spawnSync(command, args, { encoding: 'utf8', stdio: tee ? ['ignore', 'pipe', 'pipe'] : 'pipe' })
  const output = `${result.stdout ?? ''}${result.stderr ?? ''}`
  if (tee) process.stdout.write(output)
  if (result.status !== 0) fail(`${command} ${args.join(' ')} failed${tee ? '' : `:\n${output}`}`)
  return (result.stdout ?? '').trim()
}

// Steps that change the repository or GitHub; skipped in a dry run.
function change(label, command, args) {
  const shown = args.map((arg) => (arg.includes('\n') ? '<notes>' : arg)).join(' ')
  console.log(`${dryRun ? '[dry run] would run' : '→'} ${label}: ${command} ${shown}`)
  return dryRun ? '' : run(command, args)
}

function fail(message) {
  console.error(`release: ${message}`)
  process.exit(1)
}

const readPackage = () => JSON.parse(readFileSync('package.json', 'utf8'))

function assertCleanMain() {
  if (run('git', ['branch', '--show-current']) !== 'main') fail('switch to main first')
  if (run('git', ['status', '--porcelain'])) fail('commit or stash your changes first')
  run('git', ['fetch', '--quiet', '--tags', 'origin'])
  if (run('git', ['rev-parse', 'HEAD']) !== run('git', ['rev-parse', 'origin/main']))
    fail('main differs from origin/main; pull or push first')
}

function runChecks({ e2e }) {
  console.log('→ pnpm check')
  const check = run('pnpm', ['check'], { tee: true })
  if (!e2e) return { check, e2e: '' }
  console.log('→ pnpm e2e')
  return { check, e2e: run('pnpm', ['e2e'], { tee: true }) }
}

function prepare() {
  const current = readPackage().version
  if (!parseVersion(version)) fail(`give the new version as x.y.z (current ${current})`)
  if (!isNewer(version, current)) fail(`${version} is not newer than ${current}`)
  assertCleanMain()
  if (run('git', ['tag', '--list', tagOf(version)])) fail(`${tagOf(version)} already exists`)

  // Checks first, so a failure leaves main untouched instead of a half-made release branch.
  runChecks({ e2e: false })

  const branch = branchOf(version)
  change('branch', 'git', ['switch', '-c', branch])
  if (!dryRun) {
    const pkg = readPackage()
    writeFileSync('package.json', `${JSON.stringify({ ...pkg, version }, null, 2)}\n`)
  }
  console.log(`${dryRun ? '[dry run] would set' : '→ set'} package.json version ${current} → ${version}`)
  change('commit', 'git', ['commit', '--quiet', '-am', `Release ${version}`])
  change('push', 'git', ['push', '-u', 'origin', branch])
  const body = `Bumps the version to ${version}. After merging, run \`pnpm release publish\` on main.`
  const url = change('pull request', 'gh', [
    'pr',
    'create',
    '--base',
    'main',
    '--head',
    branch,
    '--title',
    `Release ${version}`,
    '--body',
    body,
  ])
  console.log(url || `done: merge the PR, then run pnpm release publish`)
}

function publish() {
  assertCleanMain()
  const current = readPackage().version
  const tag = tagOf(current)
  if (run('git', ['tag', '--list', tag])) fail(`${tag} already exists; run pnpm release prepare <next version> first`)

  const tags = run('git', ['tag', '--list', 'v*', '--sort=-v:refname']).split('\n').filter(Boolean)
  const previousTag = tags[0] ?? null
  const range = previousTag ? [`${previousTag}..HEAD`] : ['HEAD']
  const merges = parseMerges(run('git', ['log', '--first-parent', '--merges', '--format=%s%x1f%b%x1e', ...range]))

  const output = runChecks({ e2e: true })
  const tests = summarizeTests(output.check, output.e2e)
  if (!tests) fail('could not read the test counts; check the output above')

  // gh honours GH_REPO elsewhere; `repo view` needs it as an argument.
  const repoUrl = run('gh', [
    'repo',
    'view',
    ...(process.env.GH_REPO ? [process.env.GH_REPO] : []),
    '--json',
    'url',
    '--jq',
    '.url',
  ])
  const notes = buildNotes({ version: current, previousTag, merges, tests, repoUrl })
  if (dryRun) console.log(`[dry run] release notes for ${tag}:\n\n${notes}`)

  change('tag', 'git', ['tag', '-a', tag, '-m', `${readPackage().name} ${current}`])
  change('push tag', 'git', ['push', 'origin', tag])
  const url = change('release', 'gh', [
    'release',
    'create',
    tag,
    '--verify-tag',
    '--title',
    `${readPackage().name} ${current}`,
    '--notes',
    notes,
  ])
  console.log(url || 'done')
}

if (step === 'prepare') prepare()
else if (step === 'publish') publish()
else fail('usage: pnpm release prepare <x.y.z> [--dry-run] | pnpm release publish [--dry-run]')
