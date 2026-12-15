// "Write a part": the templates (bass from chords, drum beats, a second voice), what the assistant is given (chords
// per bar from the other tracks, frozen ones too), and the readers of its replies (ABC and a drum grid).
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { bassFromChords, chordRoot, drumPattern, fillChords, inKeyShare, partNotesToMidi, secondVoice, tonicChord } from '../src/audio/partTemplates.ts'
import { MAX_ASSISTANT_BARS, abcBars, guessRole, melodyAbc, padOf, parseDrumGrid, parsePitchedPart, partContext, partIdea, songKeyOf } from '../src/audio/partText.ts'
import { sketchToAbc } from '../src/audio/sketchAbc.ts'
import { newNoteClip } from '../src/audio/noteClips.ts'
import { TPQ } from '../src/audio/score/types.ts'
import type { Clip, TimelineLane, TimelineProject } from '../src/audio/timelineTypes.ts'

const BAR = 4 * TPQ
const settings = { volume: 1, pan: 0, muted: false, solo: false } as unknown as TimelineLane['settings']
/** A note clip at `start` (seconds, 120 BPM) with whole-note chords, one a bar. */
function chordClip(start: number, chords: number[][]): Clip {
  const c = newNoteClip(start, chords.length, 120, 'keys')
  c.notes = chords.flatMap((ch, b) => ch.map((p, i) => ({ id: `n${b}_${i}`, note: p, startSec: b * 2, durationSec: 2, velocity: 0.8, channel: 0 })))
  return c
}
function project(lanes: Partial<TimelineLane>[], key?: string): TimelineProject {
  return {
    version: 1, bpm: 120, pxPerSecond: 50, snapEnabled: true, master: {} as TimelineProject['master'], ...(key ? { key } : {}),
    lanes: lanes.map((l, i) => ({ id: `L${i}`, name: `lane ${i}`, clips: [], settings, kind: 'instrument', ...l }) as TimelineLane),
  }
}
const AM_F_C_G = [[57, 60, 64], [53, 57, 60], [48, 52, 55], [55, 59, 62]]

test('chordRoot and tonicChord read chord names and keys', () => {
  assert.deepEqual(chordRoot('Am'), { pc: 9, minor: true })
  assert.deepEqual(chordRoot('Ebmaj7'), { pc: 3, minor: false })
  assert.deepEqual(chordRoot('C#m7'), { pc: 1, minor: true })
  assert.equal(chordRoot('-'), null)
  assert.equal(tonicChord('Am'), 'Am')
  assert.equal(tonicChord('Ddor'), 'Dm')
  assert.equal(tonicChord('F'), 'F')
})

test('fillChords carries a chord over empty bars and falls back to the tonic chord', () => {
  assert.deepEqual(fillChords(['', 'F', '', 'G'], 4, 'C'), { chords: ['F', 'F', 'F', 'G'], found: true })
  assert.deepEqual(fillChords(['', ''], 2, 'Am'), { chords: ['Am', 'Am'], found: false })
})

test('bassFromChords: roots, octaves and a walk that leads to the next root', () => {
  const roots = bassFromChords(['Am', 'F'], 'roots')
  assert.deepEqual(roots.map((n) => [n.pitch, n.start]), [[33, 0], [33, 2 * TPQ], [41, BAR], [41, BAR + 2 * TPQ]])
  const oct = bassFromChords(['C'], 'octaves')
  assert.equal(oct.length, 8)
  assert.deepEqual([...new Set(oct.map((n) => n.pitch))], [36, 48])
  const walk = bassFromChords(['C', 'G'], 'walk')
  // C E G, then a step next to the next root G (43); the G bar walks on from it
  assert.deepEqual(walk.slice(0, 3).map((n) => n.pitch), [36, 40, 43])
  assert.equal(Math.abs(walk[3].pitch - 43), 1)
  assert.equal(walk[4].pitch, 43)
})

test('drumPattern: a house bar has four kicks and claps on two and four; fills end the phrase', () => {
  const one = drumPattern('house', 1)
  const kicks = one.filter((n) => n.pitch === 36).map((n) => n.start / (TPQ / 4))
  assert.deepEqual(kicks, [0, 4, 8, 12])
  assert.deepEqual(one.filter((n) => n.pitch === 39).map((n) => n.start / (TPQ / 4)), [4, 12])
  const four = drumPattern('rock', 4)
  const lastBar = four.filter((n) => n.start >= 3 * BAR)
  assert.ok(lastBar.some((n) => n.pitch === 45), 'a tom fill in the fourth bar')
  for (const s of ['hiphop', 'halftime'] as const) assert.ok(drumPattern(s, 2).length > 10)
})

test('secondVoice goes a third or a sixth below, in the key', () => {
  const mel = [{ pitch: 72, start: 0, dur: TPQ, vel: 100 }, { pitch: 76, start: TPQ, dur: TPQ, vel: 100 }]
  assert.deepEqual(secondVoice(mel, 'C', 'thirdBelow').map((n) => n.pitch), [69, 72])
  assert.deepEqual(secondVoice(mel, 'C', 'sixthBelow').map((n) => n.pitch), [64, 67])
  assert.equal(inKeyShare(secondVoice(mel, 'Am', 'thirdBelow').map((n) => n.pitch), 'Am'), 1)
})

test('partNotesToMidi counts ticks at the tempo', () => {
  const m = partNotesToMidi([{ pitch: 40, start: TPQ, dur: TPQ / 2, vel: 127 }], 120, 0)
  assert.deepEqual([m[0].startSec, m[0].durationSec, m[0].velocity], [0.5, 0.25, 1])
})

test('partContext reads chords per bar from the other tracks, frozen ones by their kept notes', () => {
  const keys = chordClip(0, AM_F_C_G)
  const p = project([
    { id: 'bass', name: 'Bass', clips: [] },
    // frozen: the lane plays an audio clip; its notes are kept and still give the chords
    { id: 'keys', name: 'Keys', clips: [{ id: 'au', type: 'audio', sourceUrl: '/x', sourceLabel: 'k', timelineStart: 0, trimStart: 0, trimEnd: 8 }], frozen: { clips: [keys], at: 0, clipId: 'au' } },
    { id: 'drums', name: 'Drums', kind: 'drums', clips: [chordClip(0, [[36], [36], [36], [36]])] },
  ])
  const ctx = partContext(p, 'bass', 0, 4)
  assert.deepEqual(ctx.chords, ['Am', 'F', 'C', 'G'])
  assert.equal(ctx.melodyLane, 'Keys')
  assert.equal(songKeyOf(p).length > 0, true)
  // the bass lane itself and drums are not read
  const none = partContext(project([{ id: 'bass', clips: [chordClip(0, AM_F_C_G)] }]), 'bass', 0, 4)
  assert.deepEqual(none.chords, ['', '', '', ''])
})

test('sketchToAbc counts a frozen lane\'s chords too', () => {
  const mel = newNoteClip(0, 2, 120, 'm')
  mel.notes = [{ id: 'a', note: 72, startSec: 0, durationSec: 2, velocity: 0.8, channel: 0 }, { id: 'b', note: 72, startSec: 2, durationSec: 2, velocity: 0.8, channel: 0 }]
  const keys = chordClip(0, [[53, 57, 60], [53, 57, 60]])
  const p = project([
    { id: 'mel', clips: [mel] },
    { id: 'keys', clips: [{ id: 'au', type: 'audio', sourceUrl: '/x', sourceLabel: 'k', timelineStart: 0, trimStart: 0, trimEnd: 4 }], frozen: { clips: [keys], at: 0, clipId: 'au' } },
  ])
  const sk = sketchToAbc(p, mel.id, { withOtherLanes: true })!
  assert.match(sk.abc, /"F"/)
})

test('partIdea says the tempo, bars, key, chords, melody and the request', () => {
  const p = project([{ id: 'bass', clips: [] }, { id: 'keys', clips: [chordClip(0, AM_F_C_G)] }], 'Am')
  const ctx = partContext(p, 'bass', 0, 4)
  const idea = partIdea(ctx, { kind: 'pitched', role: 'bass', request: 'тёплый   бас' })
  assert.match(idea, /^BPM 120\. 4 bars of 4\/4\. Key Am\./)
  assert.match(idea, /Chords: \| Am \| F \| C \| G \|/)
  assert.match(idea, /Melody \(ABC, L:1\/8\): /)
  assert.match(idea, /Part: bass\.\nRequest: тёплый бас$/)
  const drums = partIdea(ctx, { kind: 'drums', request: '' })
  assert.match(drums, /^BPM 120\.\nDrums: kick, snare, closed hat/)
  assert.ok(!/Key|bars|Chords/.test(drums))
  assert.equal(MAX_ASSISTANT_BARS, 8)
})

test('melodyAbc writes the top line in eighths, a bar per |', () => {
  const abc = melodyAbc([{ pitch: 69, start: 0, dur: TPQ, vel: 1 }, { pitch: 72, start: TPQ, dur: 3 * TPQ, vel: 1 }], 2, 'Am')
  assert.equal(abc, 'A2 c6 | z8 |')
  assert.equal(abcBars(abc), 2)
})

test('parsePitchedPart reads ABC around words and fences, cuts extra bars and folds octaves', () => {
  const reply = 'Here is the bass:\n```\nL:1/8\nA,2 A,2 E,2 A,2 | F,4 C4 | C,8 | G,8 | A,8 |\n```'
  const r = parsePitchedPart(reply, { bpm: 120, bars: 4, key: 'Am', range: [28, 55] })
  assert.equal(r.barsWritten, 5)
  assert.deepEqual(r.notes.map((n) => n.note), [45, 45, 52, 45, 53, 48, 48, 55]) // A, (57) and C (60) folded down an octave
  assert.ok(r.notes.every((n) => n.startSec < 8))
  assert.throws(() => parsePitchedPart('I cannot write music.', { bpm: 120, bars: 4, key: 'C', range: [28, 55] }), /no notes/)
})

test('parsePitchedPart reads accidentals and the key the reply names', () => {
  const r = parsePitchedPart('K:G\nF2 ^c2 _B2 =F2 |', { bpm: 120, bars: 1, key: 'C', range: [48, 84] })
  assert.deepEqual(r.notes.map((n) => n.note), [66, 73, 70, 65])
})

test('parseDrumGrid reads pads by their names, repeats a one-bar line, cuts at the bars', () => {
  const reply = 'Kick: x...x...x...x...|x...x...x...x...\nhi-hat: ..x...x...x...x.\n**Snare**: ....X.......X...|....x.......x...\nbanjo: x...'
  const g = parseDrumGrid(reply, 2)
  assert.equal(g.barsWritten, 2)
  assert.equal(parseDrumGrid("kick: x...x...x...x...|x...x...x...x...|x...", 4).barsWritten, 2)
  const at = (gm: number): number[] => g.notes.filter((n) => n.pitch === gm).map((n) => n.start / (TPQ / 4))
  assert.deepEqual(at(36), [0, 4, 8, 12, 16, 20, 24, 28])
  assert.deepEqual(at(42), [2, 6, 10, 14, 18, 22, 26, 30])
  assert.deepEqual(at(38), [4, 12, 20, 28])
  assert.equal(g.notes.find((n) => n.pitch === 38)!.vel, 120)
  // a step short in a one-bar line, in groups of four: still a bar, repeated
  const short = parseDrumGrid('kick: x... x... x... x..', 2)
  assert.deepEqual(short.notes.map((n) => n.start / (TPQ / 4)), [0, 4, 8, 12, 16, 20, 24, 28])
  const beats = parseDrumGrid('kick: x... x.... x.. x...', 1)
  assert.deepEqual(beats.notes.map((n) => n.start / (TPQ / 4)), [0, 4, 8, 12])
  assert.equal(padOf('Open Hi-Hat'), 3)
  assert.equal(padOf('Shaker'), null)
  assert.throws(() => parseDrumGrid('no drums here', 2), /no drum lines/)
})

test('guessRole: the sound and the name first, the notes\' height only when neither says', () => {
  assert.equal(guessRole({ preset: 'analogBass', name: 'Instrument', pitches: [70, 72] }), 'bass')
  assert.equal(guessRole({ name: 'Бас 2', pitches: [72] }), 'bass')
  assert.equal(guessRole({ soundName: 'Warm pad' }), 'chords')
  assert.equal(guessRole({ name: 'Пианино' }), 'chords')
  assert.equal(guessRole({ name: 'Lead synth', pitches: [40] }), 'melody')
  assert.equal(guessRole({ name: 'Instrument', pitches: [36, 40] }), 'bass')
  assert.equal(guessRole({ name: 'Instrument', pitches: [64, 67] }), 'melody')
})

test('parseDrumGrid reads a line of 8 steps as eighths', () => {
  const g = parseDrumGrid('kick: x.x.x.x.\nsnare: ..x...x.', 1)
  const kicks = g.notes.filter((n) => n.pitch === 36).map((n) => n.start / (TPQ / 4))
  assert.deepEqual(kicks, [0, 4, 8, 12])
})
