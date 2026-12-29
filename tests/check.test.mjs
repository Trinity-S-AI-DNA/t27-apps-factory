/** The door of the factory: a sound client passes, and each way to spoil it is named. */
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { before, test } from 'node:test'
import { marks } from '../factory/build.mjs'
import { check } from '../factory/check.mjs'
import { renderGraph, validateGraph } from '../factory/graph.mjs'
import { redact } from '../factory/new.mjs'
import { compile, load, ROOT, testSpec } from '../factory/spec.mjs'

let law, client, words
const EXAMPLES = join(ROOT, 'examples')
before(async () => {
  compile(ROOT, 'factory'); compile(EXAMPLES, 'teahouse')
  law = await load('factory'); client = { ...(await load('teahouse')) }
  words = JSON.parse(readFileSync(join(EXAMPLES, 'words/teahouse.ru.json'), 'utf8'))
})
const at = (row, i, v) => row.map((x, n) => (n === i ? v : x))

test('the law of the factory holds in its own tests', () => {
  const r = testSpec(ROOT, 'factory')
  assert.deepEqual([r.fail, r.pass === r.tests, r.tests >= 10], [0, true, true])
})
test('the core constellation, ECSM gate, harness capacity and ladder policy hold in .t27', async () => {
  compile(ROOT, 'factory_core')
  const core = await load('factory_core')
  const r = testSpec(ROOT, 'factory_core')
  assert.deepEqual([r.fail, r.pass === r.tests, r.tests >= 7], [0, true, true])
  assert.equal(core.T27C_VERSION, '0.5.2')
  assert.equal(core.CORE_AGENTS + core.CORE_AGENTS * core.SUB_AGENTS_PER_CORE, core.HOUSE_TOTAL_CAPACITY)
  for (const repo of ['t27', 't27-ecsm-core', 't27-agents-harness', 't27os-ladder', 't27-ui-kit', 't27-particle-emitter', 't27-god-mode', 't27-apps-factory'])
    assert.ok(core.CORE_REPOS.includes(repo), `missing core repo ${repo}`)
})
test('factory_graph.t27 is valid and docs/GRAPH.md has no drift', async () => {
  compile(ROOT, 'factory_graph')
  const g = await load('factory_graph')
  const r = testSpec(ROOT, 'factory_graph')
  assert.deepEqual([r.fail, r.pass === r.tests, r.tests >= 3], [0, true, true])
  assert.deepEqual(validateGraph(g), [])
  assert.equal(readFileSync(join(ROOT, 'docs', 'GRAPH.md'), 'utf8'), renderGraph(g))
})
test('builder_gate.t27 enforces tool gate and OPEN TRACE redaction', async () => {
  compile(ROOT, 'builder_gate')
  const gate = await load('builder_gate')
  const r = testSpec(ROOT, 'builder_gate')
  assert.deepEqual([r.fail, r.pass === r.tests, r.tests >= 2], [0, true, true])
  assert.equal(gate.toolAllowed(true, false, true, true), true)
  assert.equal(gate.toolAllowed(true, true, true, true), false)
  const fakeKey = 'nv' + 'api-' + 'A'.repeat(22)
  const clean = redact(`${fakeKey} user@example.com 203.0.113.10 /Users/alice/src`)
  assert.doesNotMatch(clean, /nvapi-|user@example\.com|203\.0\.113\.10|\/Users\/alice/)
  assert.match(clean, /<REDACTED_KEY>.*<REDACTED_EMAIL>.*<REDACTED_IP>.*\/Users\/<USER>/)
})
test('a sound client can be built', () => assert.deepEqual(check(client, law, words, marks(), 3), []))
test('every way to spoil a client is refused by name', () => {
  const spoil = [
    [{ NEVER: [] }, /never be said/],
    [{ SCREEN_KINDS: ['story', 'objects', 'shop'] }, /no screen of the kind "shop"/],
    [{ SCREEN_TABS: ['Home', 'Teas'] }, /SCREEN_TABS has 2 rows/],
    [{ SLIDE_WORDS: ['A word that is far too long to read', 'Slow down'] }, /too long or empty/],
    [{ MARK: 'dragon' }, /no mark "dragon"/],
    [{ OBJ_OPENS: 'home' }, /OBJ_OPENS/],
    [{ OBJ_FIELD: 'people' }, /OBJ_FIELD/],
    [{ FIELD_NEEDED: at(client.FIELD_NEEDED, 4, false) }, /must ask how to answer/],
    [{ FIELD_PICKS: at(client.FIELD_PICKS, 1, 'One') }, /two answers/],
    [{ FIELD_IF: at(client.FIELD_IF, 1, 'what=coffee') }, /nobody can give/],
    [{ FIELD_IF: at(client.FIELD_IF, 0, 'people=One') }, /does not stand before it/],
    [{ SEND: 'Order' }, /no Russian for "Order"/],
    [{ NEVER: ['kettle'] }, /says "kettle"/],
    [{ SCREEN_KINDS: ['story', 'objects', 'board'] }, /needs the client's own function/],
  ]
  for (const [change, why] of spoil)
    assert.match(check({ ...client, ...change }, law, words, marks(), 3).join('\n'), why)
  assert.match(check(client, law, words, marks(), 2).join('\n'), /three tests/)
})
