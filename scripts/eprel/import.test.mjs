import { test } from 'node:test'
import assert from 'node:assert/strict'
const { codesOf, norm } = await import('./codes.mjs')
test('норма кода', () => assert.equal(norm('SMS 4HVI-33E/01'), 'SMS4HVI33E01'))
test('код с артикулом', () => assert.deepEqual(codesOf('DIN34321 7677052077'), ['DIN343217677052077', 'DIN34321']))
test('короткие отбрасываем', () => assert.deepEqual(codesOf('A1'), []))
