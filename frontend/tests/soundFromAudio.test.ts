// Batch 3 of the Editor additions: a sound from any audio (onsets, grid pieces, the region of a clip, slicer zones,
// the notes that replay the pieces), freezing a lane to audio, sound variations.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { detectOnsets, gridSlices, slicesFromStarts } from '../src/audio/samplerMath.ts'
import {
  MAX_SLICER_ZONES, SLICER_ROOT, audioRegion, regionGrid, regionToTimeline, replayClipSpan, replayNotes, slicerZones,
} from '../src/audio/soundFromAudio.ts'
import { freezeOrigin, freezeSpan, readFrozen, unfreezeClips } from '../src/audio/laneFreeze.ts'
import { VARIATION_KEYS, variedCaption } from '../src/audio/soundVariations.ts'
import { newNoteClip, padName, planClipNotes, planClip } from '../src/audio/noteClips.ts'
import { padToGm } from '../src/audio/samplerProject.ts'
import type { Clip } from '../src/audio/timelineTypes.ts'

const SR = 44100

/** Decaying noise bursts (drum-like hits) at the given seconds, over `sec` of silence; optional steady hum under them. */
function hits(at: number[], sec: number, o: { hum?: number; amp?: number[] } = {}): Float32Array {
  const x = new Float32Array(Math.round(sec * SR))
  let s = 12345
  for (let i = 0; i < x.length; i++) x[i] = (o.hum ?? 0) * Math.sin((2 * Math.PI * 110 * i) / SR)
  at.forEach((t, k) => {
    const a = Math.round(t * SR)
    for (let i = a; i < x.length; i++) {
      s = (s * 1664525 + 1013904223) >>> 0
      x[i] += (o.amp?.[k] ?? 0.8) * Math.exp(-((i - a) / SR) * 30) * (s / 2 ** 31 - 1)
    }
  })
  return x
}

test('detectOnsets finds each hit to within 3 ms, not the decays', () => {
  const at = [0.1, 0.35, 0.6, 0.85]
  const got = detectOnsets(hits(at, 1.2), SR)
  assert.equal(got.length, at.length)
  got.forEach((g, i) => assert.ok(Math.abs(g - at[i]) < 0.003, `${g} vs ${at[i]}`))
})

test('detectOnsets: a quieter hit on a loud tail, under a steady hum, still counts (the hum itself: a sound at 0)', () => {
  const at = [0.1, 0.17, 0.5]
  const got = detectOnsets(hits(at, 0.9, { hum: 0.05, amp: [0.9, 0.4, 0.7] }), SR)
  assert.equal(got.length, 4)
  assert.equal(got[0], 0)
  got.slice(1).forEach((g, i) => assert.ok(Math.abs(g - at[i]) < 0.004, `${g} vs ${at[i]}`))
})

test('detectOnsets: hits closer than the gap are one; silence has none; a sound at the very start is a hit at 0', () => {
  assert.equal(detectOnsets(hits([0.2, 0.22], 0.6), SR, { minGapSec: 0.05 }).length, 1)
  assert.deepEqual(detectOnsets(new Float32Array(SR), SR), [])
  const tone = new Float32Array(SR / 2).map((_, i) => 0.5 * Math.sin((2 * Math.PI * 220 * i) / SR))
  assert.deepEqual(detectOnsets(tone, SR), [0])
})

test('slicesFromStarts: each piece lasts to the next start; out-of-range and repeated starts dropped', () => {
  assert.deepEqual(slicesFromStarts([0.5, 0, 0.5, 2, -1], 1), [{ start: 0, dur: 0.5 }, { start: 0.5, dur: 0.5 }])
})

test('gridSlices: pieces on the grid, the first line where it falls; a sliver at either end joins its neighbour', () => {
  assert.deepEqual(gridSlices(2, 0.5).map((s) => s.start), [0, 0.5, 1, 1.5])
  const off = gridSlices(1.1, 0.5, 0.3)
  assert.deepEqual(off.map((s) => +s.start.toFixed(6)), [0, 0.3, 0.8])
  assert.ok(Math.abs(off.reduce((a, s) => a + s.dur, 0) - 1.1) < 1e-9)
  // a 4 ms piece at the start goes into the next one
  assert.deepEqual(gridSlices(1, 0.5, 0.004).map((s) => +s.start.toFixed(6)), [0, 0.504])
  assert.deepEqual(gridSlices(0, 0.5), [])
})

const audioClip = (o: Partial<Clip> = {}): Clip => ({ id: 'a', type: 'audio', sourceUrl: 'u', sourceLabel: 'Loop', timelineStart: 4, trimStart: 1, trimEnd: 9, ...o })

test('audioRegion: the looped range where it overlaps the clip, mapped into the source', () => {
  const r = audioRegion(audioClip(), 120, { start: 6, end: 20, enabled: true }, 20)!
  assert.deepEqual(r, { tlStart: 6, tlEnd: 12, srcStart: 3, srcEnd: 9, sf: 1, fromLoop: true })
  // a warped clip: 2 source seconds a timeline second at half the tempo
  const w = audioRegion(audioClip({ warpEnabled: true, originalBpm: 60 }), 120, { start: 6, end: 8, enabled: true })!
  assert.equal(w.sf, 0.5)
  assert.deepEqual([w.srcStart, w.srcEnd], [5, 9])
  assert.equal(regionToTimeline(w, 2), 7)
})

test('audioRegion: the whole clip when the loop is off, elsewhere or a sliver; cut to the source; none for a note clip', () => {
  assert.equal(audioRegion(audioClip(), 120, { start: 6, end: 8, enabled: false })!.fromLoop, false)
  assert.deepEqual(audioRegion(audioClip(), 120, { start: 0, end: 2, enabled: true }), { tlStart: 4, tlEnd: 12, srcStart: 1, srcEnd: 9, sf: 1, fromLoop: false })
  assert.equal(audioRegion(audioClip(), 120, { start: 11.99, end: 30, enabled: true })!.fromLoop, false)
  assert.equal(audioRegion(audioClip(), 120, null, 5)!.srcEnd, 5)
  assert.equal(audioRegion({ ...audioClip(), type: 'midi' }, 120), null)
})

test('regionGrid: the timeline grid in the region\'s own seconds', () => {
  const r = audioRegion(audioClip({ timelineStart: 4.1, trimStart: 0, trimEnd: 4 }), 120)!
  // 120 BPM: an eighth is 0.25 s; the next line after 4.1 is 4.25
  const g = regionGrid(r, 120, '1/8')
  assert.equal(g.stepSec, 0.25)
  assert.ok(Math.abs(g.firstSec - 0.15) < 1e-9)
  const w = audioRegion(audioClip({ timelineStart: 4, trimStart: 0, trimEnd: 4, warpEnabled: true, originalBpm: 60 }), 120)!
  assert.equal(regionGrid(w, 120, 'beat').stepSec, 1)
})

test('slicerZones: piece i is note 36 + i where it lies in the file; at most up to note 127', () => {
  const z = slicerZones([{ start: 0, dur: 0.2 }, { start: 0.2, dur: 0.3 }])
  assert.deepEqual(z, [{ root: 36, start: 0, dur: 0.2 }, { root: 37, start: 0.2, dur: 0.3 }])
  assert.equal(slicerZones(Array.from({ length: 200 }, (_, i) => ({ start: i, dur: 1 }))).length, MAX_SLICER_ZONES)
  assert.equal(SLICER_ROOT + MAX_SLICER_ZONES - 1, 127)
})

test('replayNotes put the pieces back where they were, and play through the clip as heard', () => {
  const r = audioRegion(audioClip({ timelineStart: 4.5, trimStart: 0, trimEnd: 1.5 }), 120)!
  const slices = [{ start: 0, dur: 0.5 }, { start: 0.5, dur: 1 }]
  const span = replayClipSpan(r, 120)
  assert.deepEqual(span, { start: 4, bars: 1 })
  const kit = replayNotes(slices, r, span.start, true)
  assert.deepEqual(kit.map((n) => [n.note, n.startSec, n.durationSec, n.channel]), [[padToGm(0), 0.5, 0.5, 9], [padToGm(1), 1, 1, 9]])
  const notes = replayNotes(slices, r, span.start, false)
  assert.deepEqual(notes.map((n) => n.note), [36, 37])
  const clip = { ...newNoteClip(span.start, span.bars, 120, 'x'), notes }
  const plan = planClipNotes(planClip(clip, 120), 0)
  assert.deepEqual(plan.map((p) => [p.note, p.at, +p.held.toFixed(6), p.vel]), [[36, 4.5, 0.5, 127], [37, 5, 1, 127]])
})

const noteClip = (id: string, start: number, o: Partial<Clip> = {}): Clip => ({ ...newNoteClip(start, 2, 120, id), id, ...o })

test('freezeSpan: from the first heard clip to the last one\'s end; muted clips do not count', () => {
  const lane = { clips: [noteClip('a', 8), noteClip('b', 2), noteClip('c', 20, { muted: true })] }
  assert.deepEqual(freezeSpan(lane, 120), { start: 2, end: 12 })
  assert.equal(freezeSpan({ clips: [noteClip('c', 1, { muted: true })] }, 120), null)
  assert.equal(freezeSpan({ clips: [] }, 120), null)
})

test('unfreeze: the notes move as far as the frozen audio moved; a left trim does not move them', () => {
  const frozen = { clips: [noteClip('a', 2), noteClip('b', 8)], at: 2, clipId: 'f' }
  const audio = (o: Partial<Clip>): Clip => ({ id: 'f', type: 'audio', sourceUrl: 'u', sourceLabel: '', timelineStart: 2, trimStart: 0, trimEnd: 10, warpEnabled: true, originalBpm: 120, ...o })
  assert.deepEqual(unfreezeClips(frozen, freezeOrigin({ clips: [audio({})], frozen }, 120)).map((c) => c.timelineStart), [2, 8])
  assert.deepEqual(unfreezeClips(frozen, freezeOrigin({ clips: [audio({ timelineStart: 5 })], frozen }, 120)).map((c) => c.timelineStart), [5, 11])
  // trimmed 1 s off its left edge: it starts later, its audio did not move
  assert.deepEqual(unfreezeClips(frozen, freezeOrigin({ clips: [audio({ timelineStart: 3, trimStart: 1 })], frozen }, 120)).map((c) => c.timelineStart), [2, 8])
  // its clip deleted: nothing to follow
  assert.equal(freezeOrigin({ clips: [], frozen }, 120), null)
  assert.deepEqual(unfreezeClips(frozen, null).map((c) => c.timelineStart), [2, 8])
  // the note clips themselves come back whole
  assert.deepEqual(unfreezeClips(frozen, 2)[0].notes, frozen.clips[0].notes)
})

test('readFrozen keeps a stored freeze and drops a broken one', () => {
  assert.equal(readFrozen(null), null)
  assert.equal(readFrozen({ clips: 'x', at: 1 }), null)
  const ok = readFrozen({ clips: [noteClip('a', 1), { junk: true }], at: 1, clipId: 'f' })!
  assert.deepEqual([ok.clips.length, ok.at, ok.clipId], [1, 1, 'f'])
})

test('variedCaption adds the variation\'s words to the sound\'s own', () => {
  assert.equal(variedCaption('warm electric piano', 'brighter'), 'warm electric piano, bright, crisp')
  assert.equal(variedCaption('  soft  pad, ', 'darker'), 'soft pad, dark, warm, muffled')
  assert.equal(variedCaption('808 kit', 'louder'), '808 kit')
  assert.equal(variedCaption('', 'shorter'), 'short, staccato, quick decay')
  assert.deepEqual(VARIATION_KEYS, ['brighter', 'softer', 'shorter', 'darker'])
})

test('padName: a kit\'s own names for its pieces, stock names in the UI\'s language', () => {
  const t = (k: string) => `T(${k})`
  assert.equal(padName({ type: 'synthKit' }, 2, t), 'T(sampler.pads.closedHat)')
  const kit = { type: 'kit' as const, trackId: 1, url: 'u', title: 'k', pads: [{ name: 'Slice 1', start: 0, dur: 1 }, { name: 'snare', start: 1, dur: 1 }] }
  assert.equal(padName(kit, 0, t), 'Slice 1')
  assert.equal(padName(kit, 1, t), 'T(sampler.pads.snare)')
  assert.equal(padName(kit, 5, t), 'T(sampler.pads.lowTom)')
})
