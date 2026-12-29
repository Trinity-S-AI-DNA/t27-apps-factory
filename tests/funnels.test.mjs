/** Lane 3 — FUNNELS: parse each partner-onboarding spec, walk every legal move,
 *  refuse every move that is not in the move table, and assert all four funnels
 *  reach `live`. Also runs each spec's own t27 tests. */
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { test } from 'node:test'

const ROOT = join(fileURLToPath(new URL('..', import.meta.url)))
const T27C = process.env.T27C || join(homedir(), '.t27-crew/tools/t27c')
const FUNNELS = ['givel', 'goodtime', 'leela', 'teahouse']
const specPath = id => join(ROOT, 'funnels', `${id}.t27`)

// ---- Parsing: the spec text is the machine-readable artifact, so the test reads it ----
function constString(text, name) {
  const m = text.match(new RegExp(`pub const ${name} : str = "([^"]*)";`))
  assert.ok(m, `missing pub const ${name} : str`)
  return m[1]
}
function constU32(text, name) {
  const m = text.match(new RegExp(`pub const ${name} : u32 = (\\d+);`))
  assert.ok(m, `missing pub const ${name} : u32`)
  return Number(m[1])
}
function constBool(text, name) {
  const m = text.match(new RegExp(`pub const ${name} : bool = (true|false);`))
  assert.ok(m, `missing pub const ${name} : bool`)
  return m[1] === 'true'
}
function constArray(text, name) {
  const m = text.match(new RegExp(`pub const ${name} : \\[\\d+\\][A-Za-z_0-9]+ = \\[([^\\]]*)\\];`, 's'))
  assert.ok(m, `missing pub const ${name} array`)
  return m[1].split(',').map(s => s.trim()).filter(Boolean)
}
function parseSpec(id) {
  const text = readFileSync(specPath(id), 'utf8')
  const states = new Map()
  for (const m of text.matchAll(/pub const (ST_[A-Z_0-9]+) : u8 = (\d+);/g)) states.set(m[1], Number(m[2]))
  const strings = new Map()   // NAME -> value, for every string constant
  for (const m of text.matchAll(/pub const (EV_[A-Z_0-9]+|ROLE_[A-Z_0-9]+) : str = "([^"]*)";/g)) strings.set(m[1], m[2])
  const literals = new Map([...strings.values()].map(v => [v, v]))  // a literal names a constant's value
  const resolve = (tok, table) => {
    const v = tok.replace(/^"|"$/g, '')
    if (table.has(v)) return table.get(v)
    assert.fail(`unresolved move-table token "${tok}" in ${id}`)
  }
  const from = constArray(text, 'MOVE_FROM').map(t => resolve(t, states))
  const event = constArray(text, 'MOVE_EVENT').map(t => resolve(t, literals))
  const to = constArray(text, 'MOVE_TO').map(t => resolve(t, states))
  const role = constArray(text, 'MOVE_ROLE').map(t => resolve(t, strings))
  const count = constU32(text, 'MOVE_COUNT')
  for (const arr of [from, event, to, role])
    assert.equal(arr.length, count, 'every move-table column must have MOVE_COUNT rows')
  const moves = from.map((f, i) => ({ from: f, event: event[i], to: to[i], role: role[i] }))
  assert.equal(new Set(moves.map(m => `${m.from}|${m.event}|${m.role}`)).size, moves.length, 'the move table must not list the same move twice')
  const transition = (from, event, role) => {
    for (const m of moves) if (m.from === from && m.event === event && m.role === role) return m.to
    return states.get('ST_ILLEGAL')
  }
  return { id, text, states, strings, moves, transition, CLIENT_ID: constString(text, 'CLIENT_ID'), INVITE_BY_MS: constU32(text, 'INVITE_BY_MS'), TERMS_TIMEOUT_MS: constU32(text, 'TERMS_TIMEOUT_MS'), LISTING_TIMEOUT_MS: constU32(text, 'LISTING_TIMEOUT_MS'), TERMS_ACCEPTED: constBool(text, 'TERMS_ACCEPTED') }
}

const LEGAL_PATH = [
  ['SEND_INVITE', 'owner', 'ST_TERMS'],
  ['ACCEPT_TERMS', 'partner', 'ST_LISTING'],
  ['DECLARE_LISTING', 'owner', 'ST_LIVE'],
]

for (const id of FUNNELS) {
  const spec = parseSpec(id)
  const st = name => spec.states.get(name)

  test(`${id}: the move table is well-formed and every row is a legal move`, () => {
    assert.equal(spec.CLIENT_ID, id, `${id} spec must carry its own client_id`)
    for (const m of spec.moves) {
      assert.ok([...spec.states.values()].includes(m.from), `${id}: from-state ${m.from} must be defined`)
      assert.ok([...spec.states.values()].includes(m.to), `${id}: to-state ${m.to} must be defined`)
      assert.ok([...spec.strings.values()].includes(m.role), `${id}: role ${m.role} must be defined`)
      assert.ok([...spec.strings.values()].includes(m.event), `${id}: event ${m.event} must be defined`)
    }
    assert.equal(spec.moves.length, 7, `${id}: the onboarding machine has seven legal moves`)
  })

  test(`${id}: walks invite -> terms -> first listing -> live`, () => {
    let s = st('ST_INVITE')
    const seen = [s]
    for (const [event, role, to] of LEGAL_PATH) {
      const next = spec.transition(s, event, role)
      assert.equal(next, st(to), `${id}: ${event} from ${s} must reach ${to}`)
      seen.push(next)
      s = next
    }
    assert.deepEqual(seen, ['ST_INVITE', 'ST_TERMS', 'ST_LISTING', 'ST_LIVE'].map(st), `${id} path states`)
    assert.equal(s, st('ST_LIVE'), `${id} must reach live`)
  })

  test(`${id}: refuses every move that is not in the move table`, () => {
    const illegal = [
      ['ST_INVITE', 'GO_LIVE', 'owner'],          // skip terms and the listing
      ['ST_INVITE', 'SEND_INVITE', 'partner'],     // only the owner may invite
      ['ST_TERMS', 'SEND_INVITE', 'owner'],        // cannot re-invite from terms
      ['ST_LISTING', 'ACCEPT_TERMS', 'partner'],   // terms were already accepted
      ['ST_LIVE', 'DECLARE_LISTING', 'owner'],     // live is terminal
      ['ST_DECLINED', 'SEND_INVITE', 'owner'],     // declined is terminal
      ['ST_EXPIRED', 'GO_LIVE', 'owner'],          // expired is terminal
    ]
    for (const [from, event, role] of illegal)
      assert.equal(spec.transition(st(from), event, role), st('ST_ILLEGAL'), `${id}: ${event} from ${from} must be refused`)
    for (const terminal of ['ST_LIVE', 'ST_DECLINED', 'ST_EXPIRED'])
      for (const m of spec.moves) assert.notEqual(m.from, st(terminal), `${id}: terminal ${terminal} must have no outgoing move`)
    assert.equal(spec.transition(st('ST_INVITE'), 'SEND_INVITE', 'owner'), st('ST_TERMS'), `${id}: the invite row itself must be legal`)
  })

  test(`${id}: carries timeouts, INVITE_BY and the terms acceptance flag, with no other client's brand`, () => {
    assert.ok(spec.INVITE_BY_MS > 0, `${id}: INVITE_BY_MS must be set`)
    assert.ok(spec.TERMS_TIMEOUT_MS > 0, `${id}: TERMS_TIMEOUT_MS must be set`)
    assert.ok(spec.LISTING_TIMEOUT_MS > 0, `${id}: LISTING_TIMEOUT_MS must be set`)
    assert.equal(spec.TERMS_ACCEPTED, false, `${id}: the terms flag must start unset`)
    for (const other of FUNNELS) if (other !== id) assert.ok(!new RegExp(`\\b${other}\\b`).test(spec.text), `${id} spec must not name ${other}`)
  })

  test(`${id}: passes its own t27 tests`, () => {
    const said = execFileSync(T27C, ['test-report', specPath(id)], { encoding: 'utf8' })
    const n = name => Number(said.match(new RegExp(`^\\s*${name}\\s+(\\d+)`, 'm'))?.[1] ?? NaN)
    assert.equal(n('FAIL'), 0, `${id} t27 report:\n${said}`)
    assert.equal(n('pass'), n('tests'), `${id} t27 report:\n${said}`)
    assert.ok(n('tests') >= 4, `${id} should carry at least four tests`)
  })
}
