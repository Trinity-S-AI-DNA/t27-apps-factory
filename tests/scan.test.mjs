import assert from 'node:assert/strict'
import { test } from 'node:test'
import { faults } from './scan.mjs'
test('the scanner sees a key and a hidden character, and lets text pass', () => {
  assert.equal(faults('gh' + 'p_' + 'a1B2'.repeat(9)).length, 1)
  assert.equal(faults('a' + String.fromCharCode(0x200b) + 'b').length, 1)
  assert.deepEqual(faults('plain text'), [])
})
