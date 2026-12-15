// The Sampler's note clips inside the Editor: seconds and ticks at the clip's tempo, the roll's window, splitting,
// what a clip plays from a playhead to a cut, drum notes and pads, older MIDI clips without ids or a lane kind.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  EDITOR_TICKS_PER_BAR, barSecAt, barsFor, capVoices, clipBars, clipToEvents, clipToHits, drumPadOf, eventsToNotes, ghostEvents, hitsToNotes,
  newLaneSound, newNoteClip, planClip, planClipNotes, playheadTick, projectToNoteLanes, readLaneSound, resizeWindow, secToTicks, splitNotes,
  tickToTimeline, ticksToSec, windowBars, withSound,
} from '../src/audio/noteClips.ts'
import { newProject, newTrack } from '../src/audio/samplerProject.ts'
import type { DrumTrack, InstrumentTrack } from '../src/audio/samplerProject.ts'
import type { Clip } from '../src/audio/timelineTypes.ts'
import type { MidiNote } from '../src/audio/miniMidiPlayer.ts'

const near = (a: number, b: number, eps = 1e-6): void => assert.ok(Math.abs(a - b) < eps, `${a} != ${b}`)
const note = (n: number, startSec: number, durationSec: number, velocity = 0.8, id?: string): MidiNote =>
  ({ note: n, startSec, durationSec, velocity, channel: 0, ...(id ? { id } : {}) })

test('seconds and ticks at the clip tempo', () => {
  // a 4/4 bar at 90 BPM: 96 ticks, 240/90 s
  near(secToTicks(barSecAt(90), 90), 96)
  near(ticksToSec(96, 90), 240 / 90)
  for (const sec of [0, 0.123, 1.5, 7.77]) near(ticksToSec(secToTicks(sec, 133), 133), sec)
  // a missing tempo counts as 120
  near(secToTicks(0.5, 0), 24)
})

test('a new note clip: bars at the project tempo, warped so it follows a tempo change', () => {
  const c = newNoteClip(2, 4, 100, 'Keys')
  assert.equal(c.type, 'midi')
  assert.equal(c.warpEnabled, true)
  assert.equal(c.originalBpm, 100)
  near(c.trimEnd, 4 * 2.4)
  assert.equal(clipBars(c), 4)
  assert.equal(windowBars(c), 4)
})

test('the roll sees the clip window from tick 0; edits come back with the notes outside it kept', () => {
  const clip: Clip = {
    id: 'c', type: 'midi', sourceLabel: '', timelineStart: 0, trimStart: 2, trimEnd: 6, originalBpm: 120, warpEnabled: true,
    notes: [note(60, 0.5, 0.5, 0.5, 'a'), note(64, 2.5, 0.25, 1, 'b'), note(67, 6, 1, 0.5, 'c')],
  }
  const { events, aside } = clipToEvents(clip)
  assert.deepEqual(events, [{ id: 'b', pitch: 64, start: 24, dur: 12, vel: 127 }])
  assert.deepEqual(aside.map((n) => n.id), ['a', 'c'])
  const back = eventsToNotes(clip, [...events, { id: 'n', pitch: 72, start: 48, dur: 24, vel: 64 }], aside)
  assert.deepEqual(back.map((n) => [n.id, n.note, n.startSec, n.durationSec]), [['a', 60, 0.5, 0.5], ['b', 64, 2.5, 0.25], ['n', 72, 3, 0.5], ['c', 67, 6, 1]])
  near(back[2].velocity, 64 / 127)
})

test('an older MIDI clip (no note ids, no bars) still opens and keeps its ids stable', () => {
  const clip: Clip = { id: 'c', type: 'midi', sourceLabel: '', timelineStart: 0, trimStart: 0, trimEnd: 3, notes: [note(60, 0, 1), note(62, 4.5, 1)] }
  // no tempo: 120; the cap reaches the last note's end
  assert.equal(clipBars(clip), 3)
  const { events, aside } = clipToEvents(clip)
  assert.deepEqual(events.map((e) => e.id), ['m0'])
  assert.equal(aside.length, 1)
  assert.equal(eventsToNotes(clip, events, aside)[0].id, 'm0')
})

test('splitting a note clip: a note across the cut is shortened, the right part keeps the later notes', () => {
  const [left, right] = splitNotes([note(60, 0, 1, 1, 'a'), note(62, 1.5, 1, 1, 'b'), note(64, 2, 0.5, 1, 'c')], 2)
  assert.deepEqual(left.map((n) => [n.id, n.startSec, n.durationSec]), [['a', 0, 1], ['b', 1.5, 0.5]])
  assert.deepEqual(right.map((n) => [n.id, n.startSec, n.durationSec]), [['cr', 2, 0.5]])
})

const plain = (notes: MidiNote[], o: Partial<Clip> = {}) => planClip({
  id: 'c', type: 'midi', sourceLabel: '', timelineStart: 10, trimStart: 0, trimEnd: 4, notes, ...o,
} as Clip, 120)

test('what a clip plays: a note under the playhead starts with what is left, the cut and the window end hold', () => {
  const c = plain([note(60, 0, 1), note(62, 1, 2), note(64, 3.5, 2), note(65, 5, 1)])
  // from 11.5 (half-way through the second note) to 13.8
  const p = planClipNotes(c, 11.5, 13.8)
  assert.deepEqual(p.map((x) => x.note), [62, 64])
  near(p[0].at, 11.5); near(p[0].held, 1.5)
  // the last one starts at 13.5, held to the cut at 13.8 (not to its own end)
  near(p[1].at, 13.5); near(p[1].held, 0.3)
  // without a cut: the window ends at 14
  near(planClipNotes(c, 13, Infinity)[0].held, 0.5)
  // the glide comes from the note before, also when that one is not played
  assert.equal(p[0].prev, 60)
})

test('notes before the window are not played, and the stretch follows the project tempo', () => {
  const trimmed = plain([note(60, 0, 1), note(62, 1, 1)], { trimStart: 1, trimEnd: 4 })
  assert.deepEqual(planClipNotes(trimmed, 0).map((x) => [x.note, x.at]), [[62, 10]])
  // counted at 120, played at 60: everything twice as long
  const slow = planClip({ id: 'c', type: 'midi', sourceLabel: '', timelineStart: 0, trimStart: 0, trimEnd: 4, originalBpm: 120, warpEnabled: true, notes: [note(60, 1, 0.5)] }, 60)
  const p = planClipNotes(slow, 0)
  near(p[0].at, 2); near(p[0].held, 1)
})

test('a MIDI clip of an older project, cut on the left, keeps the rest of a held note; a note clip does not', () => {
  const cut = { trimStart: 1, trimEnd: 4 }
  const [held] = planClipNotes(plain([note(60, 0, 4)], cut), 0)
  near(held.at, 10); near(held.held, 3)
  assert.deepEqual(planClipNotes(plain([note(60, 0, 4)], { ...cut, bars: 2 }), 0), [])
})

test('voices are capped', () => {
  const many = Array.from({ length: 10 }, (_, i) => note(60 + i, 0, 2))
  assert.equal(capVoices(planClipNotes(plain(many), 0), 4).length, 4)
  // in turn, they all fit
  const seq = Array.from({ length: 10 }, (_, i) => note(60, i * 0.4, 0.1))
  assert.equal(capVoices(planClipNotes(plain(seq, { trimEnd: 10 }), 0), 1, 0.1).length, 10)
})

test('drum notes and pads, both ways; a note with no pad is kept aside', () => {
  assert.equal(drumPadOf(36), 0)
  assert.equal(drumPadOf(42), 2)
  assert.equal(drumPadOf(81), null)
  const clip: Clip = {
    id: 'd', type: 'midi', sourceLabel: '', timelineStart: 0, trimStart: 0, trimEnd: 2, originalBpm: 120,
    notes: [{ ...note(36, 0, 0.1, 1, 'k'), channel: 9 }, { ...note(38, 0.5, 0.1, 1, 's'), channel: 9 }, { ...note(81, 1, 0.1, 1, 't'), channel: 9 }],
  }
  const { hits, aside } = clipToHits(clip)
  assert.deepEqual(hits.map((h) => [h.id, h.pad, h.start]), [['k', 0, 0], ['s', 1, 24]])
  assert.deepEqual(aside.map((n) => n.id), ['t'])
  const back = hitsToNotes(clip, [...hits, { id: 'h', pad: 2, start: 36, vel: 100 }], aside)
  assert.deepEqual(back.map((n) => [n.note, n.startSec, n.channel]), [[36, 0, 9], [38, 0.5, 9], [42, 0.75, 9], [81, 1, 9]])
})

test('a lane sound: new, read back safely, another sound keeps the shared shaping', () => {
  const ins = newLaneSound('instrument')
  assert.equal(ins.version, 1)
  assert.deepEqual(ins.sound, { type: 'synth', preset: 'piano' })
  const kit = readLaneSound({ sound: { type: 'nope' }, padGains: [3, 'x', 99] }, 'drums')
  assert.deepEqual(kit.sound, { type: 'synthKit' })
  assert.deepEqual(kit.padGains, [3, 0, 6, 0, 0, 0, 0, 0])
  assert.deepEqual(readLaneSound(null, 'instrument').sound, { type: 'synth', preset: 'piano' })
  const shaped = { ...ins, shaping: { ...ins.shaping, cutoff: 0.3 } }
  assert.equal(withSound(shaped, { type: 'synth', preset: 'piano' }).shaping.cutoff, 0.3)
  // the tone the user set goes with the lane to another sound
  assert.equal(withSound(shaped, { type: 'synth', preset: 'warmPad' }).shaping.cutoff, 0.3)
})

test('the window grows a bar at a time from the roll', () => {
  const c = newNoteClip(0, 4, 120, 'x')
  assert.equal(barsFor(4 * EDITOR_TICKS_PER_BAR, 4), 4)
  assert.equal(barsFor(4 * EDITOR_TICKS_PER_BAR + 1, 4), 5)
  const p = resizeWindow(c, 5)
  near(p.trimEnd, 10)
  assert.equal(p.bars, 5)
})

test('the playhead in the roll, the roll ruler on the timeline, other tracks underneath', () => {
  const c = newNoteClip(4, 4, 120, 'x')
  assert.equal(playheadTick(c, 3, 120), null)
  near(playheadTick(c, 5, 120)!, 48)
  near(tickToTimeline(c, 48, 120), 5)
  // at 60 BPM the warped clip is twice as long on the timeline
  near(playheadTick(c, 6, 60)!, 48)
  const other: Clip = { ...newNoteClip(5, 2, 120, 'y'), notes: [note(50, 0, 0.5), note(52, 2, 0.5)] }
  assert.deepEqual(ghostEvents(c, [other], 120), [{ pitch: 50, start: 48, dur: 24 }, { pitch: 52, start: 144, dur: 24 }])
  // a clip later than this one's end is not under it
  assert.deepEqual(ghostEvents(c, [{ ...other, timelineStart: 12 }], 120), [])
})

test('a Sampler project as Editor lanes: one note clip each, empty tracks left out', () => {
  const p = newProject('Keys')
  p.tempo = 100
  const ins = p.tracks[0] as InstrumentTrack
  ins.notes = [{ id: 'a', pitch: 60, start: 0, dur: 24, vel: 127 }]
  const dr = newTrack('drums', 'Drums') as DrumTrack
  dr.hits = [{ id: 'h', pad: 1, start: 24, vel: 127 }]
  p.tracks.push(dr, newTrack('instrument', 'Empty'), newTrack('loop', 'Loop'))
  const lanes = projectToNoteLanes(p, 120, 4)
  assert.deepEqual(lanes.map((l) => [l.name, l.kind]), [['Keys', 'instrument'], ['Drums', 'drums']])
  const c = lanes[0].clips[0]
  assert.equal(c.timelineStart, 4)
  assert.equal(c.originalBpm, 120)
  assert.equal(c.bars, 8)
  assert.deepEqual(c.notes!.map((n) => [n.note, n.startSec, n.durationSec]), [[60, 0, 0.5]])
  assert.deepEqual(lanes[1].clips[0].notes!.map((n) => [n.note, n.startSec, n.channel]), [[38, 0.5, 9]])
  assert.equal(lanes[1].sound.padGains?.length, 8)
})
