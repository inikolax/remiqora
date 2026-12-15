import { test } from 'node:test'
import assert from 'node:assert/strict'
import { soundRange } from '../src/audio/soundRange.ts'

test('a sound made lower than its track: the notes far above its last root are stretched', () => {
  const r = soundRange([50, 55, 60, 65, 72], [52, 79])
  assert.deepEqual(r?.clean, [[50, 76]])
  assert.deepEqual(r?.stretched, [[77, 79]])
  assert.equal(r?.keys[0].midi, 36)
  assert.equal(r?.keys.length, 49)
})

test('a hole between roots is stretched in its middle', () => {
  const r = soundRange([48, 72], [50, 70])
  assert.deepEqual(r?.clean, [[48, 52], [68, 72]])
  assert.deepEqual(r?.stretched, [[53, 67]])
})

test('a built-in sound plays the whole track cleanly; without notes there is nothing to show', () => {
  assert.deepEqual(soundRange(null, [40, 64])?.clean, [[40, 64]])
  assert.deepEqual(soundRange(null, [40, 64])?.stretched, [])
  assert.equal(soundRange(null, []), null)
})

test('a sound without track notes shows its own range; the ends of the keyboard hold', () => {
  assert.deepEqual(soundRange([60, 64], [])?.clean, [[60, 64]])
  for (const p of [0, 3, 120, 127]) {
    const k = soundRange(null, [p])?.keys ?? []
    assert.ok(k.length >= 40 && k[0].midi >= 0 && k[k.length - 1].midi <= 127)
    assert.ok(k.some((x) => x.midi === p && x.state === 'clean'))
  }
})
