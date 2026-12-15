// Run with `node --test tests/` from frontend/ (Node strips the types; no test runner to install).
import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  MAX_ZONES, acceptRetry, acceptRoot, bakeLoop, detectPitchCore, dropDuplicates, findLoopPoints, newRoots, pitchClassMatch, rangeTriedCovers, retryAsks, extensionRoots,
  loopPeriod, loopRate, loopSlices, midiLabel, middleNote, noteRate, pickZone, quartersPerBar, widestHole, zoneHoles, zoneRoots,
} from '../src/audio/samplerMath.ts'

const SR = 44100

/** A decaying tone, as a one-shot would be. */
function tone(hz: number, sec: number, wave: (phase: number) => number): Float32Array {
  const x = new Float32Array(Math.round(sec * SR))
  for (let i = 0; i < x.length; i++) {
    const t = i / SR
    x[i] = 0.6 * Math.exp(-t * 1.2) * wave((hz * t) % 1)
  }
  return x
}

// a seeded generator, so a failure repeats
function noise(seed: number): () => number {
  let s = seed >>> 0
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0
    return s / 2 ** 31 - 1
  }
}

test('sine at 220 Hz is A3 (57)', () => {
  const r = detectPitchCore(tone(220, 1.5, (p) => Math.sin(2 * Math.PI * p)), SR)
  assert.ok(r)
  assert.ok(Math.abs(r.midi - 57) <= 0.1, `midi ${r.midi}`)
  assert.ok(r.confidence > 0.8, `confidence ${r.confidence}`)
})

test('sawtooth at middle C with a noisy 30 ms attack is 60', () => {
  const x = tone(261.63, 2, (p) => 2 * p - 1)
  const rnd = noise(7)
  for (let i = 0; i < Math.round(0.03 * SR); i++) x[i] = 0.9 * rnd()
  const r = detectPitchCore(x, SR)
  assert.ok(r)
  assert.ok(Math.abs(r.midi - 60) <= 0.2, `midi ${r.midi}`)
  assert.ok(r.confidence > 0.6, `confidence ${r.confidence}`)
})

test('white noise has a low confidence', () => {
  const rnd = noise(42)
  const x = new Float32Array(SR * 2)
  for (let i = 0; i < x.length; i++) x[i] = 0.5 * rnd()
  const r = detectPitchCore(x, SR)
  assert.ok(!r || r.confidence < 0.4, `confidence ${r?.confidence}`)
})

test('silence gives no note', () => {
  assert.equal(detectPitchCore(new Float32Array(SR), SR), null)
})

test('a note an octave above the root plays at twice the speed', () => {
  assert.equal(noteRate(69, 57), 2)
  assert.equal(noteRate(57, 57), 1)
  assert.ok(Math.abs(noteRate(60, 57) - 2 ** (3 / 12)) < 1e-12)
  // a root 12 cents sharp: the same pitch plays slightly slower
  assert.ok(noteRate(57, 57.12) < 1)
})

test('a loop is fitted to the song tempo', () => {
  assert.equal(loopRate(120, 60), 2)
  assert.equal(loopRate(90, 90), 1)
  // 2 bars at 120 = 4 s, whatever the loop was made at
  assert.equal(loopPeriod(2, 120), 4)
})

test('loop slices start mid-pass and tile to the end', () => {
  // 4 s passes, a loop made at 60 played at 120 (rate 2), from 5 s to 13 s
  const s = loopSlices(5, 13, 4, 2)
  assert.deepEqual(s.map((x) => [x.at, x.offset, x.dur]), [[5, 2, 3], [8, 0, 4], [12, 0, 1]])
  assert.deepEqual(loopSlices(0, 4, 4, 1).map((x) => x.at), [0])
  assert.deepEqual(loopSlices(3, 3, 4, 1), [])
})

test('note labels with cents', () => {
  assert.deepEqual(midiLabel(57.12), { name: 'A3', cents: 12 })
  assert.deepEqual(midiLabel(59.9), { name: 'C4', cents: -10 })
})

test('a note plays from the nearest zone, the lower one on a tie', () => {
  const roots = [48, 51, 54, 57]
  assert.equal(pickZone(roots, 50), 1)
  assert.equal(pickZone(roots, 49), 0)
  // 52.5 is 1.5 from both 51 and 54: the lower
  assert.equal(pickZone(roots, 52.5), 1)
  assert.equal(pickZone(roots, 20), 0)
  assert.equal(pickZone(roots, 90), 3)
  // fractional (heard) roots and an unsorted list
  assert.equal(pickZone([60.1, 56.95, 63.02], 58.5), 1)
  assert.equal(pickZone([], 60), -1)
})

test('an empty lane gets C3..C5 every 3 semitones', () => {
  assert.deepEqual(zoneRoots([]), [48, 51, 54, 57, 60, 63, 66, 69, 72])
})

test('a lane range is extended by 5 semitones each side', () => {
  // E2..G5: 35..84 with the margins
  const r = zoneRoots([40, 79])
  assert.equal(r[0], 35)
  assert.ok(r[r.length - 1] >= 84 - 3)
  assert.ok(r.length <= MAX_ZONES)
})

test('a narrow lane is built over its notes ±5, not two octaves around something else', () => {
  // C4..C5: G3..F5
  const r = zoneRoots([60, 72])
  assert.equal(r[0], 55)
  assert.ok(r[r.length - 1] >= 77 && r[r.length - 1] <= 79)
})

test('a very wide lane is capped at 16 notes and still covered', () => {
  const r = zoneRoots([24, 100])
  assert.ok(r.length <= MAX_ZONES, `${r.length} notes`)
  // the step grows past 3 rather than leaving the ends out
  assert.ok(r[1] - r[0] > 3)
  assert.ok(r[0] <= 21 && r[r.length - 1] >= 103)
})

test('the instrument is extended only when notes are more than 4 semitones out', () => {
  const roots = [48, 51, 54, 57, 60, 63, 66, 69, 72]
  assert.deepEqual(extensionRoots(roots, [45, 76]), [])
  assert.deepEqual(extensionRoots(roots, [43, 60]), [42, 45])
  assert.deepEqual(extensionRoots(roots, [60, 80]), [75, 78, 81])
  // the whole stays within 16 notes
  assert.equal(extensionRoots(roots, [20, 100]).length, MAX_ZONES - roots.length)
})

test('the variants are made at the lane\'s middle note, C4 for an empty lane', () => {
  assert.equal(middleNote([]), 60)
  assert.equal(middleNote([55, 72, 60]), 60)
})

test('a loop lasts its bars in the song\'s meter', () => {
  assert.equal(quartersPerBar([4, 4]), 4)
  assert.equal(quartersPerBar([3, 4]), 3)
  assert.equal(quartersPerBar([6, 8]), 3)
  // 2 bars of 3/4 at 90 = 6 quarters = 4 s; 4 bars of 6/8 at 120 = 12 quarters = 6 s
  assert.equal(loopPeriod(2, 90, quartersPerBar([3, 4])), 4)
  assert.equal(loopPeriod(4, 120, quartersPerBar([6, 8])), 6)
  assert.equal(loopPeriod(2, 120), 4)
})

test('a note is kept in any octave when its pitch class is the one asked', () => {
  assert.equal(pitchClassMatch(45, 45.1), true)
  // a bass asked A2 (45) sounding A1
  assert.equal(pitchClassMatch(45, 33.05), true)
  assert.equal(pitchClassMatch(60, 84.3), true)
  assert.equal(pitchClassMatch(60, 67), false)
  assert.equal(pitchClassMatch(60, 72.7), false)
  // the heard root is used, wherever it landed
  assert.equal(acceptRoot(45, { midi: 33.05, confidence: 0.9 }), 33.05)
  assert.equal(acceptRoot(45, { midi: 46, confidence: 0.9 }), null)
  // unclear: dropped
  assert.equal(acceptRoot(45, { midi: 45, confidence: 0.2 }), null)
  assert.equal(acceptRoot(45, null), null)
})

test('holes: wanted roots with no kept note within 3.5 semitones', () => {
  // the real bass: notes landed an octave up or down, so 36..48 has gaps
  const wanted = [36, 39, 42, 45, 48, 51, 54, 57]
  const kept = [36.1, 48, 60.05]
  // a neighbour 3 semitones away covers a root; 42 and 54 are 6 from the nearest
  assert.deepEqual(zoneHoles(wanted, kept), [42, 54])
  assert.deepEqual(zoneHoles([60], [63.4]), [])
  assert.deepEqual(zoneHoles([60], [63.6]), [60])
})

test('a hole is asked an octave up, then down, and kept only near it', () => {
  assert.deepEqual(retryAsks(39), [51, 27])
  assert.deepEqual(retryAsks(100), [88])
  assert.deepEqual(retryAsks(20), [32])
  // asked an octave up, the model went down onto the hole: kept
  assert.equal(acceptRetry(39, 51, { midi: 39.1, confidence: 0.8 }), 39.1)
  // asked an octave up and it went there: no use for the hole
  assert.equal(acceptRetry(39, 51, { midi: 51, confidence: 0.8 }), null)
  // another note altogether
  assert.equal(acceptRetry(39, 51, { midi: 40, confidence: 0.8 }), null)
})

test('duplicates are dropped, the first (nearest) kept', () => {
  const z = dropDuplicates([{ root: 88, id: 'a' }, { root: 76.2, id: 'b' }, { root: 88.3, id: 'c' }, { root: 61, id: 'd' }])
  assert.deepEqual(z.map((x) => x.id), ['d', 'b', 'a'])
  assert.deepEqual(dropDuplicates([{ root: 60 }, { root: 60.6 }]).map((x) => x.root), [60, 60.6])
})

test('an extension that adds no new note cannot help', () => {
  // the bass again: asked for new roots but landing on ones it has
  assert.deepEqual(newRoots([33, 36, 39], [33.4, 36.9]), [])
  assert.deepEqual(newRoots([33, 36, 39], [42, 39.5]), [42])
  // that range is then not offered again, a wider one is
  assert.equal(rangeTriedCovers([50, 64], [52, 60]), true)
  assert.equal(rangeTriedCovers([50, 64], [48, 60]), false)
  assert.equal(rangeTriedCovers(undefined, [52]), false)
})

/** A steady tone: a sustained saw with a short attack, as a pad or an organ. */
function steady(hz: number, sec: number): Float32Array {
  const x = new Float32Array(Math.round(sec * SR))
  for (let i = 0; i < x.length; i++) {
    const t = i / SR
    const env = Math.min(1, t / 0.02) * (t > sec - 0.1 ? (sec - t) / 0.1 : 1)
    x[i] = 0.5 * env * (2 * ((hz * t) % 1) - 1)
  }
  return x
}

test('a steady tone gets a loop a whole number of periods long', () => {
  const hz = 220
  const x = steady(hz, 1.5)
  const p = findLoopPoints(x, SR, 57)
  assert.ok(p, 'a loop')
  const periods = (p.end - p.start) / (SR / hz)
  assert.ok(Math.abs(periods - Math.round(periods)) < 0.05, `periods ${periods}`)
  assert.ok(p.start >= x.length * 0.35 && p.end <= x.length * 0.95)
  // the jump from the end back to the start lands on the same waveform
  const y = bakeLoop(x, p)
  assert.equal(y.length, p.end)
  const jump = Math.abs(y[p.end - 1] - y[p.start - 1])
  assert.ok(jump < 0.02, `jump ${jump}`)
})

test('a plucked note that dies away gets no loop', () => {
  const x = tone(220, 1.5, (ph) => 2 * ph - 1).map((v, i) => v * Math.exp(-(i / SR) * 4))
  assert.equal(findLoopPoints(x, SR, 57), null)
})

test('noise gets no loop, nor does a sound too short to hold', () => {
  const rnd = noise(3)
  const x = new Float32Array(SR)
  for (let i = 0; i < x.length; i++) x[i] = 0.5 * rnd()
  assert.equal(findLoopPoints(x, SR, null), null)
  assert.equal(findLoopPoints(steady(220, 0.2), SR, 57), null)
})

test('widestHole: the gap an instrument still has after its build, when over 5 semitones', () => {
  // the measured build: roots 56, 58, 61, 64, 66, 67, 70, 79 leave 70..79 (9 semitones)
  assert.deepEqual(widestHole([56, 58, 61, 64, 66, 67, 70, 79]), { from: 70, to: 79 })
  assert.equal(widestHole([60, 63, 66, 69, 72]), null)
  assert.equal(widestHole([60]), null)
})
