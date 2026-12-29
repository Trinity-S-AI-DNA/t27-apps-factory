import assert from 'node:assert/strict'
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { test } from 'node:test'
import { compile, load, ROOT } from '../factory/spec.mjs'
import { BRANDS, NVAPI, SCREENS_DIR, denylistFor, faults, scanBuild, scanDist, scanScreenSpecs, SCREEN_IDS } from './brand-scan.mjs'

const SCRATCH = join(ROOT, '.build', 'brand-scan-scratch')
const withKey = key => faults(`score ${key}`, [])

test('a build with a foreign brand token is named and fails the scan', () => {
  const leelaBuild = '<title>Leela</title><h1>Leela</h1>'
  assert.deepEqual(scanBuild(leelaBuild, 'teahouse'), ['carries a foreign brand token "leela"'])
  assert.deepEqual(scanBuild('<title>Teahouse</title><span>чай</span>', 'teahouse'), [])
  assert.deepEqual(scanBuild('<h1>Good Time Agency</h1>', 'givel'), ['carries a foreign brand token "good time"'])
})
test('the deny-list is per build: own tokens out, every other client in', () => {
  const d = denylistFor('goodtime')
  assert.ok(d.includes('giveltier'), 'GivelTier must be denied in a goodtime build')
  assert.ok(d.includes('leela') && d.includes('teahouse') && d.includes('givel'))
  assert.ok(!d.includes('goodtime'), 'a build never denies its own brand')
  assert.equal(new Set(d).size, d.length, 'no doubled tokens')
})
test('an nvapi- key in a build is a fault; a bare prefix is not a key', () => {
  const fake = 'nv' + 'api-' + 'a1B2'.repeat(6)
  assert.deepEqual(withKey(fake), ['carries an nvapi- key'])
  assert.deepEqual(faults('nvapi- short tail', []), [])
  assert.ok(NVAPI.test(fake))
})
test('the real builds carry no foreign brand and no nvapi- key', () => {
  const reports = scanDist()
  if (!reports.length) return console.log('note: no dist/ builds on disk; the build scan is skipped (run a build to gate it)')
  assert.ok(reports.length >= 4, `expected at least four builds, found ${reports.length}`)
  const bad = reports.filter(r => r.faults.length)
  assert.deepEqual(bad.map(r => `${r.file}: ${r.faults.join('; ')}`), [])
})
test('the four ported screen specs exist, are brand-stripped, and compile with endpoints, roles, fields, tenant key', async () => {
  for (const id of SCREEN_IDS) {
    const text = readFileSync(join(SCREENS_DIR, 'specs', `${id}.t27`), 'utf8')
    assert.ok(text.includes('client_id'), `${id}: no tenant key`)
    assert.match(text, /EP_PATHS/, `${id}: no endpoints`)
    assert.match(text, /EP_ROLES/, `${id}: no roles`)
    assert.match(text, /FIELD_(KINDS|NEEDED)/, `${id}: no fields`)
  }
  const specs = scanScreenSpecs()
  assert.deepEqual(specs.map(s => s.file).sort(), [...SCREEN_IDS].map(id => `${id}.t27`).sort())
  const bad = specs.filter(s => s.faults.length)
  assert.deepEqual(bad.map(s => `${s.file}: ${s.faults.join('; ')}`), [], 'a ported spec must not carry any client brand')
  // The specs compile and load through the factory's own door: specs/screens is a client folder.
  compile(SCREENS_DIR, 'quests'); compile(SCREENS_DIR, 'events'); compile(SCREENS_DIR, 'game'); compile(SCREENS_DIR, 'guest-card')
  const [quests, events, game, card] = [await load('quests'), await load('events'), await load('game'), await load('guest-card')]
  assert.deepEqual([quests.EP_PATHS[0], quests.EP_PATHS[1]], ['/api/quests', '/api/quests/:id/book'])
  assert.ok(quests.EP_PATHS.includes('/api/quests/my-bookings'))
  assert.deepEqual([events.EP_PATHS[0], events.EP_PATHS[2]], ['/api/events', '/api/events/:id/book'])
  assert.equal(events.SECRET_FLAG, 'is_secret')
  assert.ok(game.EP_METHODS.includes('GET') && game.EP_METHODS.includes('POST'))
  assert.equal(game.EP_PATHS[0], '/api/game/high-scores')
  assert.equal(card.TIER_IDS[0], 'starter')
  assert.ok(!JSON.stringify(card).toLowerCase().includes('givel'), 'the guest card is brand-stripped')
  for (const s of [quests, events, game, card]) assert.equal(s.TENANT_KEY, 'client_id')
})
test('the gate goes red on a build that carries a foreign brand: proof, then removed', () => {
  mkdirSync(SCRATCH, { recursive: true })
  const file = join(SCRATCH, 'bakery.html')
  writeFileSync(file, '<!doctype html><title>Bakery</title><p>Made for GIVEL PHUKET, GivelTier and GoodTime</p>')
  assert.deepEqual(scanBuild(readFileSync(file, 'utf8'), 'bakery').length, 3)
  rmSync(SCRATCH, { recursive: true, force: true })
})
test('a real build spoiled with a foreign brand fails the gate: proof, then the copy is removed', () => {
  const real = join(ROOT, 'dist', 'goodtime.html')
  assert.ok(existsSync(real), 'needs the goodtime build on disk to spoil a copy')
  mkdirSync(SCRATCH, { recursive: true })
  const copy = join(SCRATCH, 'goodtime-spoiled.html')
  writeFileSync(copy, readFileSync(real, 'utf8') + '<!-- made for Leela, GivelTier too -->')
  const clean = scanBuild(readFileSync(real, 'utf8'), 'goodtime')
  const spoiled = scanBuild(readFileSync(copy, 'utf8'), 'goodtime')
  assert.deepEqual(clean, [])
  assert.ok(spoiled.length >= 2, 'the copy must name at least Leela and GivelTier')
  rmSync(SCRATCH, { recursive: true, force: true })
})
