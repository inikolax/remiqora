// Onset trimming of generated hits and notes, the range an instrument is built over, its holes, and the hold loop
// fallback for a sound with no steady part.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  acceptInHole, bakeLoop, buildRange, dedupeCleaner, dropFarZones, findHoldLoop, findLoopPoints, holeAsks, holeTarget, onsetIndex,
  rangeHoles, registerCentre, trimToOnset, variantNote, zoneRoots,
} from '../src/audio/samplerMath.ts'

const SR = 44100

/** `lead` seconds of silence, then a decaying 200 Hz tone. */
function hit(lead: number, sec = 0.5, decay = 8): Float32Array {
  const x = new Float32Array(Math.round((lead + sec) * SR))
  const a = Math.round(lead * SR)
  for (let i = a; i < x.length; i++) { const t = (i - a) / SR; x[i] = Math.sin(2 * Math.PI * 200 * t + 0.3) * Math.exp(-t * decay) }
  return x
}

test('a hit with 52 ms of leading silence starts 2 ms before its onset', () => {
  const at = onsetIndex(hit(0.052), SR)
  assert.ok(Math.abs(at - Math.round(0.05 * SR)) <= 2, `${at}`)
})

test('a hit that starts at its first sample keeps it, and gets a 1 ms fade-in', () => {
  const x = hit(0)
  assert.equal(onsetIndex(x, SR), 0)
  const [y] = trimToOnset([x], SR)
  assert.equal(y.length, x.length)
  assert.equal(y[0], 0)
  assert.ok(Math.abs(y[100]) <= Math.abs(x[100]))
})

test('trimming is the same rule for every channel and idempotent', () => {
  const l = hit(0.021)
  const r = hit(0.021)
  const once = trimToOnset([l, r], SR)
  assert.equal(once[0].length, once[1].length)
  const twice = trimToOnset(once, SR)
  assert.ok(Math.abs(twice[0].length - once[0].length) <= Math.round(0.0025 * SR))
  // the attack (the first loud sample) is at about 2 ms after the trim
  const first = once[0].findIndex((v) => Math.abs(v) > 0.03)
  assert.ok(first >= Math.round(0.0015 * SR) && first <= Math.round(0.0025 * SR), `${first}`)
})

test('silence has its onset at 0', () => {
  assert.equal(onsetIndex(new Float32Array(1000), SR), 0)
})

test('the build range: lane notes ±5, two octaves around the register for an empty lane', () => {
  assert.deepEqual(buildRange([60, 72]), { lo: 55, hi: 77 })
  assert.deepEqual(buildRange([]), { lo: 48, hi: 72 })
  assert.deepEqual(buildRange([], 'deep sub bass'), { lo: 28, hi: 52 })
  assert.equal(registerCentre('warm electric piano'), 60)
  assert.equal(registerCentre('soft flute'), 74)
  // every root inside the range
  const r = zoneRoots([60, 72])
  assert.ok(r.every((x) => x >= 55 && x <= 80))
})

test('the variants are auditioned in the middle of the range that will be built', () => {
  assert.equal(variantNote([60, 72]), 66)
  assert.equal(variantNote([]), 60)
  assert.equal(variantNote([], 'analog bass'), 40)
})

test('holes: gaps of more than 4 semitones and uncovered ends', () => {
  // the strings case: a 15-semitone hole between 72 and 87
  const roots = [53.97, 57.04, 59.94, 63, 64.04, 66.02, 69.05, 71.97, 87.06, 90.1]
  const h = rangeHoles(roots, 54, 90)
  assert.equal(h.length, 1)
  assert.ok(Math.abs(h[0].from - 71.97) < 1e-9 && Math.abs(h[0].to - 87.06) < 1e-9)
  assert.equal(holeTarget(h[0], 54, 90), 80)
  assert.deepEqual(holeAsks(80), [80, 92, 68])
  // nothing kept at the top of the range
  assert.equal(rangeHoles([48, 51, 54], 48, 66).length, 1)
  assert.deepEqual(rangeHoles([48, 51, 54, 57], 48, 57), [])
  assert.equal(rangeHoles([], 48, 72).length, 1)
})

test('a note for a hole counts only when it is the asked note and lands inside it', () => {
  const h = { from: 72, to: 87 }
  assert.equal(acceptInHole(h, 80, { midi: 80.1, confidence: 0.9 }), 80.1)
  // the right note an octave off lands outside the hole
  assert.equal(acceptInHole(h, 80, { midi: 92, confidence: 0.9 }), null)
  // asked an octave up, it landed in the hole: kept
  assert.equal(acceptInHole(h, 92, { midi: 80, confidence: 0.9 }), 80)
  assert.equal(acceptInHole(h, 80, { midi: 81.5, confidence: 0.9 }), null)
})

test('far zones are dropped and a duplicate keeps the clearer note', () => {
  const z = dropFarZones([{ root: 40 }, { root: 50 }, { root: 60 }, { root: 79 }], 48, 72)
  assert.deepEqual(z.map((x) => x.root), [50, 60])
  const d = dedupeCleaner([{ root: 60, clean: 0.6, id: 'a' }, { root: 60.3, clean: 0.9, id: 'b' }, { root: 63, clean: 0.5, id: 'c' }])
  assert.deepEqual(d.map((x) => x.id), ['b', 'c'])
})

/** A tone that dies away like an electric piano: no steady part, but loud enough for a while. */
function decaying(hz: number, sec: number, rate: number): Float32Array {
  const x = new Float32Array(Math.round(sec * SR))
  for (let i = 0; i < x.length; i++) { const t = i / SR; x[i] = (Math.sin(2 * Math.PI * hz * t) + 0.3 * Math.sin(4 * Math.PI * hz * t)) * Math.exp(-t * rate) * Math.min(1, t / 0.005) }
  return x
}

test('a decaying note with no steady part still gets a hold loop, evened out', () => {
  const x = decaying(523.25, 2, 6)
  assert.equal(findLoopPoints(x, SR, 72), null)
  const p = findHoldLoop(x, SR, 72)
  assert.ok(p, 'a loop')
  assert.ok(p!.gainEnd! > 1)
  // after baking, the loop's end is about as loud as its start
  const y = bakeLoop(x, p!)
  const n = p!.xfade
  const rmsAt = (a: number) => { let s = 0; for (let i = 0; i < n; i++) s += y[a + i] ** 2; return Math.sqrt(s / n) }
  const ratio = rmsAt(p!.end - 2 * n) / rmsAt(p!.start)
  assert.ok(ratio > 0.8 && ratio < 1.25, `${ratio}`)
})

test('a note gone within 0.3 s cannot be held', () => {
  assert.equal(findHoldLoop(decaying(523.25, 1, 40), SR, 72), null)
})
