// Repeating and linked note clips, the clip menu's helpers, the Editor's sketch as a score for the singing engines,
// and the small fixes around them (duplicate placement, snapping a clip's bar grid, lane names, the kept shaping).
import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  barSecAt, clipLoopSec, clipToEvents, eventsToNotes, keepsNotesWhole, linkedPatch, loopPatch, newLaneSound, newNoteClip,
  planClip, planClipNotes, playheadTick, rollClip, splitNotes, unrollNotes, withSound,
} from '../src/audio/noteClips.ts'
import { firstFreeStart, numberedName, snapNoteMove } from '../src/audio/timelineMath.ts'
import { sketchToAbc } from '../src/audio/sketchAbc.ts'
import { parseAbcToMidi } from '../src/audio/abcParser.ts'
import { barChord } from '../src/audio/abcWriter.ts'
import type { Clip, TimelineLane, TimelineProject } from '../src/audio/timelineTypes.ts'
import type { MidiNote } from '../src/audio/miniMidiPlayer.ts'
import type { ChannelSettings, MasterSettings } from '../src/audio/mixerEngine.ts'

const near = (a: number, b: number, eps = 1e-6): void => assert.ok(Math.abs(a - b) < eps, `${a} != ${b}`)
const note = (n: number, startSec: number, durationSec: number, id?: string): MidiNote =>
  ({ note: n, startSec, durationSec, velocity: 0.8, channel: 0, ...(id ? { id } : {}) })

/** A one-bar pattern at 120 BPM (a bar = 2 s): C at 0, E at 1 s. */
function loopClip(windowBars: number, over: Partial<Clip> = {}): Clip {
  const c = newNoteClip(0, 1, 120, 'x')
  return { ...c, notes: [note(60, 0, 0.5, 'a'), note(64, 1, 0.5, 'b')], loop: true, bars: 1, trimEnd: windowBars * 2, ...over }
}

test('unrollNotes: the pattern repeated over a span, cut at each pass, own ids', () => {
  const pattern = [note(60, 0, 0.5, 'a'), note(64, 1.5, 1, 'b'), note(67, 3, 1, 'out')]
  const got = unrollNotes(pattern, 2, 0, 6)
  assert.deepEqual(got.map((n) => n.startSec), [0, 1.5, 2, 3.5, 4, 5.5])
  // a note past the pattern's end is not part of it; one crossing the seam stops there
  assert.ok(got.every((n) => n.note !== 67))
  near(got[1].durationSec, 0.5)
  assert.equal(new Set(got.map((n) => n.id)).size, got.length)
  // a span from the middle of a pass
  assert.deepEqual(unrollNotes(pattern, 2, 3, 5).map((n) => n.startSec), [3.5, 4])
  assert.deepEqual(unrollNotes(pattern, 0, 0, 4), [])
})

test('planClipNotes with loopSec: the seam and a start in the middle of a period', () => {
  const c = loopClip(3)
  const plan = planClip(c, 120)
  near(plan.loopSec!, 2)
  assert.equal(clipLoopSec(c), 2)
  const all = planClipNotes(plan, 0)
  assert.deepEqual(all.map((n) => n.at), [0, 1, 2, 3, 4, 5])
  // a note at the seam is played once, not twice
  assert.equal(all.filter((n) => Math.abs(n.at - 2) < 1e-9).length, 1)
  // from the middle of the second pass: its E, then the third pass
  assert.deepEqual(planClipNotes(plan, 2.5).map((n) => n.at), [3, 4, 5])
  // a window that starts inside the pattern (cut on the left): the pattern stays where it was in time
  const cut = { ...c, trimStart: 1, timelineStart: 10 }
  assert.deepEqual(planClipNotes(planClip(cut, 120), 0).map((n) => [n.note, n.at]), [[64, 10], [60, 11], [64, 12], [60, 13], [64, 14]])
})

test('a repeating clip is played at another project tempo with the same pattern', () => {
  // at 60 BPM the 120 BPM clip is stretched twice: its 2 s bar becomes 4 s
  const plan = planClip(loopClip(2), 60)
  assert.deepEqual(planClipNotes(plan, 0).map((n) => n.at), [0, 2, 4, 6])
})

test('the roll edits a repeating clip pattern; the window round trips', () => {
  const c = loopClip(4, { trimStart: 1 })
  const shown = rollClip(c)
  near(shown.trimStart, 0)
  near(shown.trimEnd, 2)
  const { events, aside } = clipToEvents(shown)
  assert.equal(events.length, 2)
  // a note moved in the pattern comes back in pattern time; the clip's window is untouched
  const moved = events.map((e) => (e.pitch === 64 ? { ...e, start: e.start + 24 } : e))
  const notes = eventsToNotes(shown, moved, aside)
  near(notes.find((n) => n.note === 64)!.startSec, 1.5)
  assert.equal(c.trimStart, 1)
  near(c.trimEnd, 8)
  // the roll's playhead wraps in the pattern
  near(playheadTick(c, 0, 120)!, 48) // timeline 0 = source 1 s = half a bar
  near(playheadTick(c, 3, 120)!, 0) // source 4 s = the third pass's start
  // a plain clip is shown as it is
  const plain = newNoteClip(0, 2, 120, 'y')
  assert.equal(rollClip(plain), plain)
})

test('repeat on/off fixes the pattern length', () => {
  const c = newNoteClip(0, 2, 120, 'x')
  assert.deepEqual(loopPatch(c, true), { loop: true, bars: 2 })
  assert.deepEqual(loopPatch({ ...c, loop: true }, false), { loop: false, bars: 2 })
})

test('linkedPatch: content goes to every linked copy, the window stays each clip own', () => {
  const a = { ...newNoteClip(0, 1, 120, 'a'), id: 'a', linkId: 'L' }
  const b = { ...newNoteClip(4, 1, 120, 'b'), id: 'b', linkId: 'L' }
  const c = { ...newNoteClip(8, 1, 120, 'c'), id: 'c' }
  const lanes = [{ clips: [a, c] }, { clips: [b] }]
  const notes = [note(60, 0, 1, 'n')]
  const edits = linkedPatch(lanes, 'a', { notes, timelineStart: 2, bars: 2 })
  assert.equal(edits.length, 2)
  assert.deepEqual(edits[0], { clipId: 'a', patch: { notes, timelineStart: 2, bars: 2 } })
  assert.equal(edits[1].clipId, 'b')
  assert.deepEqual(Object.keys(edits[1].patch).sort(), ['bars', 'notes'])
  // a copy of the notes, not the same array
  assert.notEqual(edits[1].patch.notes, notes)
  assert.deepEqual(edits[1].patch.notes, notes)
  // a window-only edit stays on the clip
  assert.equal(linkedPatch(lanes, 'a', { trimEnd: 1 }).length, 1)
  // an unlinked clip
  assert.equal(linkedPatch(lanes, 'c', { notes }).length, 1)
})

test('a cut of a repeating or linked clip keeps its notes whole; a plain one splits them', () => {
  const c = loopClip(4)
  assert.equal(keepsNotesWhole(c), true)
  assert.equal(keepsNotesWhole({ linkId: 'x' }), true)
  assert.equal(keepsNotesWhole({}), false)
  // the store's split: a repeating clip's two halves both keep the pattern; their windows meet at the cut
  const cut = 3
  const left = { ...c, trimEnd: cut }
  const right = { ...c, trimStart: cut, timelineStart: cut }
  const heard = [...planClipNotes(planClip(left, 120), 0), ...planClipNotes(planClip(right, 120), 0)].map((n) => n.at)
  assert.deepEqual(heard, planClipNotes(planClip(c, 120), 0).map((n) => n.at))
  // a plain clip's notes are divided
  const [l, r] = splitNotes([note(60, 0, 0.5), note(64, 3.5, 0.5)], cut)
  assert.equal(l.length, 1)
  assert.equal(r.length, 1)
})

test('Ctrl+D: the first free place at or after the end, on the grid', () => {
  const taken = [{ start: 0, end: 2 }, { start: 2, end: 4 }, { start: 5, end: 6 }]
  assert.equal(firstFreeStart(taken, 2, 1), 4)
  assert.equal(firstFreeStart(taken, 2, 2), 6)
  // on a 1 s grid from 4.3: 5 is taken until 6
  assert.equal(firstFreeStart([{ start: 0, end: 4.3 }, { start: 5, end: 6 }], 4.3, 0.5, 1), 6)
  // the grid counts from the clip's content origin
  near(firstFreeStart([], 4.3, 1, 2, 0.5), 4.5)
  assert.equal(firstFreeStart([], 3, 1), 3)
})

test('the magnet puts a note clip bar grid on the grid, not its cut edge', () => {
  const o = { magnet: true, step: 2, candidates: [] as number[], thresholdSec: 0.05 }
  // a clip cut 0.5 s into its first bar: its bar 1 is 0.5 s before its edge
  near(snapNoteMove(3.7, 4, 0.5, o), 4.5) // its bar 1 at 3.2 goes to 4
  near(snapNoteMove(2.3, 4, 0.5, o), 2.5) // its bar 1 at 1.8 goes to 2
  // a clip edge near another clip still wins
  near(snapNoteMove(6.02, 4, 0.5, { ...o, candidates: [6] }), 6)
  near(snapNoteMove(3.7, 4, 0.5, { ...o, magnet: false }), 3.7)
  // never before 0:00
  assert.ok(snapNoteMove(0.1, 4, 0.5, o) >= 0)
})

test('lane names: numbered when taken', () => {
  assert.equal(numberedName('Drums', ['Track 1']), 'Drums')
  assert.equal(numberedName('Барабаны', ['Барабаны']), 'Барабаны 2')
  assert.equal(numberedName('Барабаны', ['барабаны', 'Барабаны 2']), 'Барабаны 3')
})

test('another sound keeps what the user set in the shared shaping, and only that', () => {
  const ls = newLaneSound('instrument')
  const set = { ...ls, shaping: { ...ls.shaping, release: 1.7, echo: 0.4, octave: -1, space: 0.5 } }
  const pad = withSound(set, { type: 'synth', preset: 'warmPad' })
  assert.equal(pad.shaping.release, 1.7)
  assert.equal(pad.shaping.echo, 0.4)
  assert.equal(pad.shaping.octave, -1)
  assert.equal(pad.shaping.space, 0.5)
  // an attack left at the piano's own value takes the pad's own
  const fresh = withSound(ls, { type: 'synth', preset: 'warmPad' })
  assert.notEqual(fresh.shaping.attack, ls.shaping.attack)
  assert.equal(pad.shaping.attack, fresh.shaping.attack)
  // the synth's wave comes with the new synth
  assert.equal(pad.shaping.wave, fresh.shaping.wave)
})

// ---- the sketch as a score ----

const ch = (): ChannelSettings => ({}) as ChannelSettings
function lane(id: string, kind: 'instrument' | 'drums', clips: Clip[]): TimelineLane {
  return { id, name: id, kind, clips, settings: ch() }
}
function project(lanes: TimelineLane[], bpm = 120): TimelineProject {
  return { version: 1, lanes, master: {} as MasterSettings, pxPerSecond: 50, bpm, snapEnabled: true }
}

test('sketchToAbc: counted from the clip bar, notes in bars, drums left out', () => {
  // a clip at bar 3 (4 s at 120 BPM) whose melody starts on its first beat
  const mel = { ...newNoteClip(4, 2, 120, 'm'), id: 'm', notes: [note(60, 0, 0.5), note(62, 0.5, 0.5), note(64, 2, 1)] }
  const drums = { ...newNoteClip(4, 2, 120, 'd'), id: 'd', notes: [note(36, 0, 0.1), note(38, 0.5, 0.1)] }
  const sk = sketchToAbc(project([lane('mel', 'instrument', [mel]), lane('dr', 'drums', [drums])]), 'm', { title: 'Sketch' })!
  assert.ok(sk)
  assert.equal(sk.bars, 2)
  assert.equal(sk.notes, 3)
  assert.match(sk.abc, /^T:Sketch$/m)
  const back = parseAbcToMidi(sk.abc, 120)
  // no drum notes in the score
  assert.ok(back.every((n) => n.note !== 36 && n.note !== 38))
  const sung = back.filter((n) => n.channel === back[0].channel).map((n) => [n.note, +n.startSec.toFixed(3)])
  assert.deepEqual(sung, [[60, 0], [62, 0.5], [64, 2]])
})

test('sketchToAbc: aligned keeps off-beat notes off the beat', () => {
  // the melody starts an eighth after the bar: no grid shift may pull it to the bar line
  const mel = { ...newNoteClip(0, 1, 120, 'm'), id: 'm', notes: [note(67, 0.25, 0.25), note(69, 0.75, 0.25), note(71, 1.25, 0.5)] }
  const sk = sketchToAbc(project([lane('mel', 'instrument', [mel])]), 'm')!
  const back = parseAbcToMidi(sk.abc, 120)
  assert.deepEqual(back.map((n) => +n.startSec.toFixed(3)), [0.25, 0.75, 1.25])
})

test('sketchToAbc: other instrument lanes give the chords; a repeating clip sings every pass', () => {
  const mel = { ...newNoteClip(0, 1, 120, 'm'), id: 'm', loop: true, bars: 1, trimEnd: 4, notes: [note(64, 0, 1), note(67, 1, 1)] }
  const chordNotes = [note(48, 0, 2), note(52, 0, 2), note(55, 0, 2), note(45, 2, 2), note(48, 2, 2), note(52, 2, 2)]
  const pad = { ...newNoteClip(0, 2, 120, 'p'), id: 'p', notes: chordNotes }
  const p = project([lane('mel', 'instrument', [mel]), lane('pad', 'instrument', [pad])])
  const without = sketchToAbc(p, 'm', { withOtherLanes: false })!
  const withChords = sketchToAbc(p, 'm', { withOtherLanes: true })!
  assert.equal(without.notes, 4)
  assert.equal(without.bars, 2)
  assert.ok(!/"C"/.test(without.abc))
  assert.match(withChords.abc, /"C"/)
  assert.match(withChords.abc, /"Am"/)
  // the bar's chord as the writer names it
  assert.equal(barChord([{ note: 48, start: 0, end: 4 }, { note: 52, start: 0, end: 4 }, { note: 55, start: 0, end: 4 }], 0, 4), 'C')
  // the whole lane: every clip of it, from the first one's bar
  const mel2 = { ...newNoteClip(6, 1, 120, 'm2'), id: 'm2', notes: [note(72, 0, 1)] }
  const two = project([lane('mel', 'instrument', [mel, mel2])])
  const lane2 = sketchToAbc(two, 'm2', { wholeLane: true })!
  assert.equal(lane2.notes, 5)
  assert.equal(lane2.bars, 4)
  assert.equal(sketchToAbc(two, 'nope'), null)
})

test('audibleDuration: an export ends at the last clip that is heard', async () => {
  const { audibleDuration, projectDuration } = await import('../src/audio/timelineTypes.ts')
  const settings = (over: Partial<ChannelSettings> = {}): ChannelSettings =>
    ({ volume: 1, pan: 0, muted: false, solo: false, ...over } as ChannelSettings)
  const audio = (start: number, len: number, over: Partial<Clip> = {}): Clip =>
    ({ id: `c${start}`, sourceUrl: 'x', sourceLabel: 'x', timelineStart: start, trimStart: 0, trimEnd: len, originalBpm: 120, ...over })
  const lane = (clips: Clip[], over: Partial<ChannelSettings> = {}): TimelineLane =>
    ({ id: crypto.randomUUID(), name: 'L', clips, settings: settings(over) } as TimelineLane)
  const project = (lanes: TimelineLane[]): TimelineProject =>
    ({ version: 1, lanes, master: {} as MasterSettings, pxPerSecond: 50, bpm: 120, snapEnabled: true })
  // a muted clip far to the right
  const p1 = project([lane([audio(0, 10), audio(60, 5, { muted: true })])])
  near(projectDuration(p1), 65)
  near(audibleDuration(p1), 10)
  // a muted lane, a lane left out by another's solo, a lane at zero volume
  near(audibleDuration(project([lane([audio(0, 10)]), lane([audio(0, 40)], { muted: true })])), 10)
  near(audibleDuration(project([lane([audio(0, 10)], { solo: true }), lane([audio(0, 40)])])), 10)
  near(audibleDuration(project([lane([audio(0, 10)]), lane([audio(0, 40)], { volume: 0 })])), 10)
  // a soloed clip leaves the rest out
  near(audibleDuration(project([lane([audio(0, 10, { solo: true }), audio(20, 10)])])), 10)
  near(audibleDuration(project([lane([audio(0, 10, { muted: true })])])), 0)
})
