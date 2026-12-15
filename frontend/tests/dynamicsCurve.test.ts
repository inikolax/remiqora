// The browsers' DynamicsCompressorNode static curve and the mixer's settings: a neutral strip and the master limiter
// below its threshold are unity gain (the node's automatic makeup gain taken off).
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { compressorCurve, compressorGain, hardKneeMakeup, stripKnee } from '../src/audio/dynamicsCurve.ts'

const db = (g: number): number => 20 * Math.log10(g)

test('the old neutral strip (ratio 1, 30 dB knee) was not unity: up to +0.23 dB of makeup', () => {
  const quiet = db(compressorGain(-24, 30, 1, -30))
  const mid = db(compressorGain(-24, 30, 1, -6))
  assert.ok(quiet > 0.2 && quiet < 0.25, `quiet ${quiet}`)
  assert.ok(mid > 0.03 && mid < 0.1, `mid ${mid}`)
})

test('a neutral strip compressor (ratio 1, hard knee) is unity at every level and any threshold', () => {
  for (const thr of [-60, -24, -6, 0]) {
    for (const level of [-60, -30, -12, -6, -1, 0, 3]) {
      const g = db(compressorGain(thr, stripKnee(1), 1, level))
      assert.ok(Math.abs(g) < 1e-6, `thr ${thr} level ${level}: ${g} dB`)
    }
  }
  assert.equal(stripKnee(4), 30)
})

test('the master limiter adds +1.14 dB of makeup; its trim makes it unity below the threshold', () => {
  const c = compressorCurve(-2, 0, 20)
  assert.ok(Math.abs(db(c.makeup) - 1.14) < 1e-6, `makeup ${db(c.makeup)}`)
  assert.ok(Math.abs(c.makeup - hardKneeMakeup(-2, 20)) < 1e-9)
  for (const level of [-40, -12, -6.02, -2.5]) {
    const g = db(compressorGain(-2, 0, 20, level) / hardKneeMakeup(-2, 20))
    assert.ok(Math.abs(g) < 1e-6, `level ${level}: ${g} dB`)
  }
  // above it, it still limits
  assert.ok(db(compressorGain(-2, 0, 20, 0) / hardKneeMakeup(-2, 20)) < -1.8)
  assert.equal(hardKneeMakeup(0, 20), 1)
  assert.equal(hardKneeMakeup(-10, 1), 1)
})
