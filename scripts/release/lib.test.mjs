/*
 * nextjs-fsd-template
 * lib.test.mjs
 *
 * Created by Kimiharu Miyakoshi on 2026/12/11.
 * Copyright © 2003-2026 Chronosystem Co., Ltd.
 * SPDX-License-Identifier: MIT OR Apache-2.0
 */

import { describe, expect, it } from 'vitest'

import { branchOf, buildNotes, isNewer, parseMerges, parseVersion, summarizeTests, tagOf } from './lib.mjs'

describe('versions', () => {
  it('reads x.y.z only', () => {
    expect(parseVersion('0.2.10')).toEqual([0, 2, 10])
    for (const bad of ['v0.2.0', '0.2', '01.2.3', '0.2.0-rc.1', '', undefined]) expect(parseVersion(bad)).toBeNull()
  })

  it.each([
    ['0.1.1', '0.1.0', true],
    ['0.2.0', '0.1.9', true],
    ['1.0.0', '0.9.9', true],
    ['0.1.10', '0.1.9', true],
    ['0.1.0', '0.1.0', false],
    ['0.0.9', '0.1.0', false],
    ['nope', '0.1.0', false],
  ])('%s is newer than %s: %s', (next, current, expected) => {
    expect(isNewer(next, current)).toBe(expected)
  })

  it('names the tag and the branch', () => {
    expect(tagOf('0.2.0')).toBe('v0.2.0')
    expect(branchOf('0.2.0')).toBe('release/v0.2.0')
  })
})

describe('parseMerges', () => {
  it('reads PR numbers and titles from merge commits', () => {
    const log =
      'Merge pull request #2 from org/docs\x1fShow the sample screen\n\x1e\n' +
      'Merge pull request #1 from org/feat\x1fTyped domain\n\nmore text\x1e\n' +
      'Merge branch main\x1f\x1e'
    expect(parseMerges(log)).toEqual([
      { number: 2, title: 'Show the sample screen' },
      { number: 1, title: 'Typed domain' },
    ])
  })

  it('returns nothing for an empty log', () => {
    expect(parseMerges('')).toEqual([])
  })
})

describe('summarizeTests', () => {
  const check = '\x1b[32m      Tests  90 passed (90)\n      Tests  51 passed (51)\ncheck-lines: 82 files, 0 over 300\n'

  it('reads every count', () => {
    expect(summarizeTests(check, '  22 passed (12.3s)')).toEqual({ unit: 90, gates: 51, over: 0, limit: 300, e2e: 22 })
  })

  it('refuses output from a run that did not finish', () => {
    expect(summarizeTests('      Tests  90 passed (90)\n', '  22 passed')).toBeNull()
    expect(summarizeTests(check, '  3 failed')).toBeNull()
  })
})

describe('buildNotes', () => {
  const tests = { unit: 90, gates: 51, over: 0, limit: 300, e2e: 22 }

  it('lists the merged PRs, the diff link and the checks', () => {
    const notes = buildNotes({
      version: '0.2.0',
      previousTag: 'v0.1.0',
      merges: [{ number: 3, title: 'Add a release script' }],
      tests,
      repoUrl: 'https://github.com/o/r',
    })
    expect(notes).toContain('- Add a release script (#3)')
    expect(notes).toContain('https://github.com/o/r/compare/v0.1.0...v0.2.0')
    expect(notes).toContain('90 unit tests, 51 gate tests passed; 0 files over 300 lines')
    expect(notes).toContain('| 22 passed |')
  })

  it('leaves out the version bump PR', () => {
    const merges = [
      { number: 4, title: 'Release 0.2.0' },
      { number: 3, title: 'Add a release script' },
    ]
    const notes = buildNotes({ version: '0.2.0', previousTag: 'v0.1.0', merges, tests, repoUrl: 'u' })
    expect(notes).not.toContain('#4')
    expect(notes).toContain('(#3)')
  })

  it('says so when nothing was merged and there is no previous tag', () => {
    const notes = buildNotes({ version: '0.1.0', previousTag: null, merges: [], tests, repoUrl: 'u' })
    expect(notes).toContain('No pull requests merged')
    expect(notes).not.toContain('Full diff')
  })
})
