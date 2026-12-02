#!/usr/bin/env node
// Blocks commits of catalog data, eval output, .env files, and obvious secrets.
// Used by the lefthook pre-commit hook; preserves the protections the repo
// previously enforced through .githooks/pre-commit.
import { execFileSync } from 'node:child_process'

const staged = execFileSync('git', ['diff', '--cached', '--name-only', '--diff-filter=ACM'], {
  encoding: 'utf8',
})
  .split('\n')
  .filter(Boolean)

if (staged.length === 0) process.exit(0)

const blockedPaths = /(^|\/)(catalog|eval\/results)(\/|$)|\.env$/
const pathHits = staged.filter(f => blockedPaths.test(f))
if (pathHits.length > 0) {
  console.error('pre-commit: refusing to commit catalog/eval-output/.env paths:')
  for (const hit of pathHits) console.error(`  ${hit}`)
  process.exit(1)
}

const secretPattern = /sk-[A-Za-z0-9]{10,}|AKIA[0-9A-Z]{16}|-----BEGIN [A-Z]+ PRIVATE KEY-----/
const diff = execFileSync('git', ['diff', '--cached', '-U0', '--', ...staged], {
  encoding: 'utf8',
  maxBuffer: 16 * 1024 * 1024,
})
const added = diff.split('\n').filter(line => line.startsWith('+') && !line.startsWith('+++'))
if (added.some(line => secretPattern.test(line))) {
  console.error('pre-commit: staged diff looks like it contains an API key or private key.')
  console.error('If this is a false positive, commit with --no-verify.')
  process.exit(1)
}
