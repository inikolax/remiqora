// The Editor timeline's shared arithmetic: fades, joins after a cut, the gain envelope with loop seams, the
// magnet, bars and beats, the default loop, a stored project read safely, the recovery copy.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  EDGE_FADE_DEFAULT, EDGE_FADE_MIN, SEAM_SEC, barBeat, clipFades, clipGainPoints, defaultLoopEnd, findJoins, gridLineStep, maxFade,
  normalizeProject, readRecovery, recoveryIsNewer, recoveryText, snapMove, snapStepSec, snapTime,
} from '../src/audio/timelineMath.ts'
import type { JoinItem } from '../src/audio/timelineMath.ts'

const near = (a: number, b: number, eps = 1e-9): void => assert.ok(Math.abs(a - b) < eps, `${a} != ${b}`)

test('fades: unset edges get the micro-fade, joined edges none, and the two never exceed the clip', () => {
  assert.deepEqual(clipFades(undefined, undefined, 10), { fadeIn: EDGE_FADE_DEFAULT, fadeOut: EDGE_FADE_DEFAULT })
  assert.deepEqual(clipFades(0.001, 2, 10), { fadeIn: EDGE_FADE_MIN, fadeOut: 2 })
  assert.deepEqual(clipFades(3, 3, 10, true, false), { fadeIn: 0, fadeOut: 3 })
  // drawn over the whole clip from both sides: scaled to fit together
  const f = clipFades(8, 8, 10)
  near(f.fadeIn + f.fadeOut, 10)
  near(f.fadeIn, 5)
  // the handles' cap follows the same rule
  assert.equal(maxFade(10, 7), 3)
  assert.equal(maxFade(10, 12), 0)
  assert.equal(maxFade(10, undefined), 10)
})

test('joins: two pieces of a knife cut back to back play no fade at the cut', () => {
  const buf = {}
  const left: JoinItem = { key: buf, timelineStart: 2, trimStart: 0, trimEnd: 3, stretch: 1 }
  const right: JoinItem = { key: buf, timelineStart: 5, trimStart: 3, trimEnd: 6, stretch: 1 }
  // listed in any order
  const j = findJoins([right, left])
  assert.deepEqual(j.joinIn, [true, false])
  assert.deepEqual(j.joinOut, [false, true])
  // moved apart, another source, a gap in the source or a drawn fade: no join
  assert.deepEqual(findJoins([left, { ...right, timelineStart: 5.1 }]).joinOut, [false, false])
  assert.deepEqual(findJoins([left, { ...right, key: {} }]).joinOut, [false, false])
  assert.deepEqual(findJoins([left, { ...right, trimStart: 3.5 }]).joinOut, [false, false])
  assert.deepEqual(findJoins([{ ...left, fadeOutDuration: 0.5 }, right]).joinOut, [false, false])
  // stretched pieces: positions in timeline seconds, trims in source seconds
  const a: JoinItem = { key: buf, timelineStart: 0, trimStart: 0, trimEnd: 2, stretch: 1.5 }
  const b: JoinItem = { key: buf, timelineStart: 3, trimStart: 2, trimEnd: 4, stretch: 1.5 }
  assert.deepEqual(findJoins([a, b]).joinOut, [true, false])
})

test('gain envelope: fades as drawn, a ramp in when a pass starts inside a clip, a ramp out where a loop cuts it', () => {
  // the whole clip
  const whole = clipGainPoints({ start: 1, end: 5, fadeIn: 0.5, fadeOut: 1, from: 1, to: 5 })
  assert.deepEqual(whole.map((p) => p.t), [1, 1.5, 4, 5])
  assert.deepEqual(whole.map((p) => p.v), [0, 1, 1, 0])
  // joined edges: full gain to the very end
  const joined = clipGainPoints({ start: 1, end: 5, fadeIn: 0, fadeOut: 0, from: 1, to: 5 })
  assert.deepEqual(joined.map((p) => p.v), [1, 1])
  // a pass that starts at 2 (inside, past the fade-in): from silence over SEAM_SEC
  const inside = clipGainPoints({ start: 1, end: 5, fadeIn: 0.5, fadeOut: 0, from: 2, to: 5 })
  assert.equal(inside[0].t, 2)
  assert.equal(inside[0].v, 0)
  near(inside[1].t, 2 + SEAM_SEC)
  near(inside[1].v, 1)
  // a loop that ends at 3: down to silence over SEAM_SEC before the cut
  const cut = clipGainPoints({ start: 1, end: 5, fadeIn: 0, fadeOut: 0, from: 1, to: 3 })
  assert.deepEqual(cut.map((p) => p.v), [1, 1, 0])
  near(cut[1].t, 3 - SEAM_SEC)
  assert.equal(cut[2].t, 3)
  // nothing to play
  assert.deepEqual(clipGainPoints({ start: 1, end: 5, fadeIn: 0, fadeOut: 0, from: 3, to: 3 }), [])
})

test('magnet: on, a moved clip always lands on the grid unless an edge is close; off, it lands where dropped', () => {
  const o = { magnet: true, step: 0.5, candidates: [10], thresholdSec: 0.2 }
  near(snapMove(1.3, 2, o), 1.5)
  near(snapMove(1.2, 2, o), 1)
  // its end meets the neighbour's start
  near(snapMove(7.9, 2, o), 8)
  // its start meets the neighbour's edge
  near(snapMove(10.1, 2, o), 10)
  near(snapMove(1.3, 2, { ...o, magnet: false }), 1.3)
  assert.equal(snapMove(-1, 2, { ...o, magnet: false }), 0)
  // a trimmed edge likewise
  near(snapTime(3.26, o), 3.5)
  near(snapTime(9.85, o), 10)
  near(snapTime(3.26, { ...o, magnet: false }), 3.26)
})

test('grid: fixed note values of the tempo, or from the zoom; lines thinned out when too dense', () => {
  // 120 BPM: a bar is 2 s, a beat 0.5 s
  near(snapStepSec({ resolution: 'bar', rulerMode: 'bars', pxPerSecond: 40, bpm: 120 }), 2)
  near(snapStepSec({ resolution: 'beat', rulerMode: 'time', pxPerSecond: 40, bpm: 120 }), 0.5)
  near(snapStepSec({ resolution: '1/8', rulerMode: 'bars', pxPerSecond: 40, bpm: 120 }), 0.25)
  near(snapStepSec({ resolution: '1/16', rulerMode: 'bars', pxPerSecond: 40, bpm: 120 }), 0.125)
  // auto as before: a beat of 20 px is a beat, of 10 px a bar
  near(snapStepSec({ resolution: 'auto', rulerMode: 'bars', pxPerSecond: 40, bpm: 120 }), 0.5)
  near(snapStepSec({ rulerMode: 'bars', pxPerSecond: 20, bpm: 120 }), 2)
  near(snapStepSec({ rulerMode: 'time', pxPerSecond: 40, bpm: 120 }), 0.5)
  // 1/16 at 10 px/s is 1.25 px: drawn every 1 s (8 px or more)
  near(gridLineStep(0.125, 10), 1)
  near(gridLineStep(0.5, 40), 0.5)
})

test('bars and beats, and the default loop in whole bars', () => {
  assert.equal(barBeat(0, 120), '1.1')
  assert.equal(barBeat(0.5, 120), '1.2')
  assert.equal(barBeat(2, 120), '2.1')
  assert.equal(barBeat(7.99, 120), '4.4')
  near(defaultLoopEnd(9, 120), 10)
  near(defaultLoopEnd(10, 120), 10)
  near(defaultLoopEnd(0, 120), 8)
  near(defaultLoopEnd(0.5, 120), 2)
})

test('a stored project: gaps filled, junk dropped, unknown fields kept', () => {
  let n = 0
  const d = {
    channel: () => ({ volume: 1, muted: false, solo: false, pan: 0, eq: { low: 0, mid: 0, high: 0 } }) as never,
    master: () => ({ volume: 1, eq: { low: 0, mid: 0, high: 0 } }) as never,
    id: () => `id${++n}`,
  }
  const p = normalizeProject({
    lanes: [
      { name: 'A', settings: { volume: 0.5, eq: { low: 3 } }, clips: [{ sourceUrl: 'u', trimEnd: 4 }, 7, null], custom: 'x' },
      'junk',
      { id: 'L2' },
    ],
    bpm: 'fast',
    future: { keep: true },
    snapResolution: 'weird',
  }, d) as unknown as Record<string, any>
  assert.equal(p.version, 1)
  assert.equal(p.bpm, 120)
  assert.equal(p.pxPerSecond, 40)
  assert.equal(p.snapEnabled, true)
  assert.deepEqual(p.future, { keep: true })
  assert.equal('snapResolution' in p, false)
  assert.equal(p.lanes.length, 2)
  const [a, b] = p.lanes
  assert.equal(a.custom, 'x')
  assert.equal(a.settings.volume, 0.5)
  assert.deepEqual(a.settings.eq, { low: 3, mid: 0, high: 0 })
  assert.equal(a.settings.pan, 0)
  assert.equal(a.clips.length, 1)
  assert.deepEqual({ ...a.clips[0], id: 'x' }, { id: 'x', sourceUrl: 'u', sourceLabel: '', timelineStart: 0, trimStart: 0, trimEnd: 4 })
  assert.equal(b.id, 'L2')
  assert.equal(b.name, '')
  assert.deepEqual(b.clips, [])
  assert.equal(b.settings.volume, 1)
  assert.equal(p.master.volume, 1)
  // nothing at all
  const empty = normalizeProject(null, d) as unknown as Record<string, any>
  assert.deepEqual(empty.lanes, [])
  // a sound project passes unchanged
  const good = { version: 1, lanes: [], master: { volume: 0.8, eq: { low: 1, mid: 2, high: 3 } }, pxPerSecond: 55, bpm: 96, snapEnabled: false, snapResolution: 'beat', loopRegion: { start: 1, end: 3, enabled: true } }
  assert.deepEqual(normalizeProject(good, d), good)
})

test('the recovery copy: written, read back, too big skipped, offered only when newer than the save', () => {
  const copy = { at: Date.parse('2026-12-15T10:00:00Z'), name: 'Song', project: { version: 1, lanes: [] } as never }
  const text = recoveryText(copy)
  assert.ok(text)
  assert.deepEqual(readRecovery(text), copy)
  assert.equal(readRecovery('{oops'), null)
  assert.equal(readRecovery(null), null)
  assert.equal(readRecovery('{"at":1}'), null)
  const big = { ...copy, project: { version: 1, lanes: [], blob: 'x'.repeat(2_100_000) } as never }
  assert.equal(recoveryText(big), null)
  assert.equal(recoveryIsNewer(copy, '2026-12-15T09:59:00Z'), true)
  assert.equal(recoveryIsNewer(copy, '2026-12-15T10:01:00Z'), false)
  assert.equal(recoveryIsNewer(copy, null), true)
})

test('fades: a bare edge (the source\'s first sample, a frozen render\'s end) plays none unless one was drawn', () => {
  assert.ok(EDGE_FADE_DEFAULT <= 0.0025, 'the micro-fade stays about 2 ms')
  assert.deepEqual(clipFades(undefined, undefined, 10, false, false, true, true), { fadeIn: 0, fadeOut: 0 })
  assert.deepEqual(clipFades(undefined, undefined, 10, false, false, true, false), { fadeIn: 0, fadeOut: EDGE_FADE_DEFAULT })
  // a drawn fade on a bare edge is the user's: kept
  assert.deepEqual(clipFades(1, undefined, 10, false, false, true, true), { fadeIn: 1, fadeOut: 0 })
})
