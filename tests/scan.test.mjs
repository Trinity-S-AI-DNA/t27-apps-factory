import assert from 'node:assert/strict'
import { test } from 'node:test'
import { faults } from './scan.mjs'
test('the scanner sees a key, an nvapi key, a hidden character, and a deny-listed client name', () => {
  assert.equal(faults('gh' + 'p_' + 'a1B2'.repeat(9)).length, 1)
  assert.equal(faults('nv' + 'api-' + 'a1B2'.repeat(6)).length, 1)
  assert.equal(faults('a' + String.fromCharCode(0x200b) + 'b').length, 1)
  assert.equal(faults('Built for Acme Private Co', ['acme private co']).length, 1)
  assert.deepEqual(faults('plain text', ['acme private co']), [])
})
