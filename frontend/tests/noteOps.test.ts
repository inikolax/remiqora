// The piano roll's comforts: chords, arpeggios, humanise, quantise, notes played live into a clip, the computer
// keyboard's keys, the metronome's beats.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { arpeggiate, chordOn, humanize, mulberry32, placeTake, quantize, rollTickAt } from '../src/audio/noteOps.ts'
import type { NoteEvent } from '../src/audio/samplerProject.ts'
import { keyboardNote, octaveKey } from '../src/utils/editorKeys.ts'
import { clickTimes } from '../src/audio/timelineMath.ts'
import { newNoteClip } from '../src/audio/noteClips.ts'

const ids = (): (() => string) => { let i = 0; return () => `x${++i}` }
const ev = (id: string, pitch: number, start: number, dur = 24, vel = 100): NoteEvent => ({ id, pitch, start, dur, vel })

test('chordOn stacks the key\'s thirds on each selected note', () => {
  const r = chordOn([ev('a', 62, 0), ev('b', 67, 96)], ['a'], 'C', 'triad', ids())
  assert.ok(r.changed)
  const at0 = r.events.filter((e) => e.start === 0).map((e) => e.pitch).sort((a, b) => a - b)
  assert.deepEqual(at0, [62, 65, 69]) // D F A
  assert.equal(r.events.filter((e) => e.start === 96).length, 1, 'unselected note untouched')
  assert.deepEqual(new Set(r.selected), new Set(['a', 'x1', 'x2']))
  const g7 = chordOn([ev('g', 55, 0)], ['g'], 'C', 'seventh', ids())
  assert.deepEqual(g7.events.map((e) => e.pitch).sort((a, b) => a - b), [55, 59, 62, 65]) // G B D F
  // in A minor a C gets E and G; a note already there is not doubled
  const am = chordOn([ev('c', 60, 0), ev('e', 64, 0)], ['c'], 'Am', 'triad', ids())
  assert.deepEqual(am.events.map((e) => e.pitch).sort((a, b) => a - b), [60, 64, 67])
  assert.equal(chordOn([ev('a', 60, 0)], [], 'C', 'triad').changed, false)
})

test('arpeggiate plays a chord one note after another until its end', () => {
  const chord = [ev('c', 60, 0, 96), ev('e', 64, 0, 96), ev('g', 67, 0, 96)]
  const up = arpeggiate(chord, ['c', 'e', 'g'], 24, 'up', ids())
  assert.deepEqual(up.events.map((e) => [e.pitch, e.start, e.dur]), [[60, 0, 24], [64, 24, 24], [67, 48, 24], [60, 72, 24]])
  assert.equal(up.selected.length, 4)
  const down = arpeggiate(chord, ['c', 'e', 'g'], 24, 'down', ids())
  assert.deepEqual(down.events.map((e) => e.pitch), [67, 64, 60, 67])
  const ud = arpeggiate([...chord.map((e) => ({ ...e, dur: 120 }))], ['c', 'e', 'g'], 24, 'updown', ids())
  assert.deepEqual(ud.events.map((e) => e.pitch), [60, 64, 67, 64, 60])
  // a lone note is left alone
  const lone = arpeggiate([ev('a', 60, 0)], ['a'], 24, 'up')
  assert.equal(lone.changed, false)
})

test('humanize is seeded and small; quantize moves starts to the grid', () => {
  const notes = Array.from({ length: 20 }, (_, i) => ev(`n${i}`, 60, 24 * i + 12, 12, 100))
  const a = humanize(notes, notes.map((n) => n.id), { timingTicks: 1, velSpread: 10 }, mulberry32(7))
  const b = humanize(notes, notes.map((n) => n.id), { timingTicks: 1, velSpread: 10 }, mulberry32(7))
  assert.deepEqual(a.events, b.events)
  for (const [i, e] of a.events.entries()) {
    assert.ok(Math.abs(e.start - notes[i].start) <= 1)
    assert.ok(Math.abs(e.vel - 100) <= 10)
  }
  assert.ok(a.changed)
  const q = quantize([ev('a', 60, 5), ev('b', 60, 20), ev('c', 60, 30)], ['a', 'b'], 12)
  assert.deepEqual(q.events.map((e) => e.start), [0, 24, 30])
  const half = quantize([ev('a', 60, 4)], ['a'], 12, 0.5)
  assert.equal(half.events[0].start, 2)
})

test('notes played live land in the clip: snapped, at least a step long, folded into a repeating pattern', () => {
  const clip = newNoteClip(2, 1, 120, 'x') // one bar at 120 BPM from 2 s: a bar = 2 s = 96 ticks
  assert.equal(rollTickAt(clip, 3, 120), 48)
  const loopClip = { ...clip, loop: true, bars: 1, trimEnd: 8 }
  assert.equal(rollTickAt(loopClip, 5, 120), 48) // 3 s into the clip: the second pass, half a bar in
  const placed = placeTake([{ pitch: 60, start: 13, end: 14, vel: 90 }, { pitch: 62, start: -30, end: -10, vel: 90 }], { step: 6, snap: true, maxTicks: 384 }, ids())
  assert.deepEqual(placed.map((e) => [e.pitch, e.start, e.dur]), [[60, 12, 6]])
  const free = placeTake([{ pitch: 60, start: 13, end: 40, vel: 90 }], { step: 6, snap: false, maxTicks: 384 }, ids())
  assert.deepEqual(free.map((e) => [e.start, e.dur]), [[13, 27]])
  const looped = placeTake([{ pitch: 60, start: 100, end: 130, vel: 90 }, { pitch: 64, start: 90, end: 120, vel: 90 }], { step: 6, snap: true, loopTicks: 96, maxTicks: 384 }, ids())
  assert.deepEqual(looped.map((e) => [e.start, e.dur]), [[6, 30], [90, 6]])
})

test('the computer keyboard plays by physical key; Z and X move the octave', () => {
  assert.equal(keyboardNote('KeyA', 60), 60)
  assert.equal(keyboardNote('KeyW', 60), 61)
  assert.equal(keyboardNote('KeyJ', 60), 71)
  assert.equal(keyboardNote('KeyK', 60), 72)
  assert.equal(keyboardNote('KeyQ', 60), null)
  assert.equal(keyboardNote('KeyK', 120), null)
  assert.equal(octaveKey('KeyZ'), -1)
  assert.equal(octaveKey('KeyX'), 1)
  assert.equal(octaveKey('KeyA'), 0)
})

test('the metronome clicks on the beats, the first of each bar accented', () => {
  const c = clickTimes(0.9, 4, 120)
  assert.deepEqual(c.map((x) => x.sec), [1, 1.5, 2, 2.5, 3, 3.5])
  assert.deepEqual(c.map((x) => x.accent), [false, false, true, false, false, false])
  assert.equal(clickTimes(0, 1e9, 120).length, 4000)
  assert.deepEqual(clickTimes(3, 3, 120), [])
})
