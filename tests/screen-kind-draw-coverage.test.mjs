/**
 * REGRESSION: every screen kind the factory law declares must have a draw function.
 * Root cause 2027-01-01: the working tree added "info" to SCREEN_KINDS in
 * specs/factory.t27 before app/page.js had a draw.info; the build died with
 * `draw[c.SCREEN_KINDS[i]] is not a function` (run 238a61b6ecb4, goodtime).
 * A spec may not name a screen kind the page template cannot draw.
 */
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { test } from 'node:test'
import { compile, load, ROOT } from '../factory/spec.mjs'

const page = readFileSync(join(ROOT, 'app', 'page.js'), 'utf8')
const table = page.slice(page.indexOf('const draw = {'))
compile(ROOT, 'factory')
const law = await load('factory')

test('every SCREEN_KINDS entry has a draw function in app/page.js', () => {
  for (const kind of law.SCREEN_KINDS) {
    assert.match(table, new RegExp(`(^|\\n)\\s{4}${kind}: `),
      `app/page.js has no draw function for the screen kind "${kind}" declared in specs/factory.t27`)
  }
})

test('the page header names exactly the supported screen kinds', () => {
  const line = page.match(/\* Supports screen kinds: (.+)\./)
  assert.ok(line, 'app/page.js must carry a "Supports screen kinds:" line')
  const named = line[1].split(',').map(s => s.trim()).sort()
  assert.deepEqual(named, [...law.SCREEN_KINDS].sort(),
    'the documented kinds and the declared SCREEN_KINDS must be the same list')
})
