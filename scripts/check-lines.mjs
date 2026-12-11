// Fails when a source file grows past the line limit. Split it by feature or use case instead.
import { readFileSync, readdirSync, statSync } from 'node:fs'
import { join, relative } from 'node:path'

const LIMIT = 300
const ROOTS = ['app', 'src', 'scripts', 'tests']
// Exceptions need a reason. This list may only shrink.
const EXCEPTIONS = new Map([])

const files = []
const walk = (dir) => {
  for (const name of readdirSync(dir)) {
    const path = join(dir, name)
    if (statSync(path).isDirectory()) walk(path)
    else if (/\.(ts|tsx|mjs|css)$/.test(name)) files.push(path)
  }
}
ROOTS.forEach((root) => walk(root))

const over = files
  .map((path) => ({ path: relative('.', path), lines: readFileSync(path, 'utf8').split('\n').length }))
  .filter(({ path, lines }) => lines > LIMIT && !EXCEPTIONS.has(path))

for (const { path, lines } of over) console.error(`${path}: ${lines} lines (limit ${LIMIT})`)
console.log(`check-lines: ${files.length} files, ${over.length} over ${LIMIT}`)
process.exit(over.length > 0 ? 1 : 0)
