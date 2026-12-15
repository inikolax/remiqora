// The Sampler's project data: ticks and grid, reading a stored project, drum helpers, Notes and MIDI both ways.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  GRID_TICKS, PROJECT_VERSION, chordVoicing, copyBar, gmToPad, meterFrom, meterInfo, newProject, newTrack, padToGm, parseProject,
  previousPitch, projectFromMidi, projectFromScore, projectToMidi, readProject, repeatBarToEnd, secPerTick, serializeProject, snapFloor, snapTick,
  soundRegister,
} from '../src/audio/samplerProject.ts'
import type { DrumTrack, Hit, InstrumentTrack } from '../src/audio/samplerProject.ts'
import { readMidiFile } from '../src/audio/score/midiFile.ts'
import type { Score } from '../src/audio/score/types.ts'

test('meters: ticks a bar and the counted beat', () => {
  assert.deepEqual(meterInfo('4/4'), { quarters: 4, ticksPerBar: 96, ticksPerBeat: 24, beats: 4 })
  assert.deepEqual(meterInfo('3/4'), { quarters: 3, ticksPerBar: 72, ticksPerBeat: 24, beats: 3 })
  // 6/8 lasts like 3/4 but counts eighths
  assert.deepEqual(meterInfo('6/8'), { quarters: 3, ticksPerBar: 72, ticksPerBeat: 12, beats: 6 })
  assert.equal(meterFrom([6, 8]), '6/8')
  assert.equal(meterFrom([3, 4]), '3/4')
  assert.equal(meterFrom([7, 8]), '4/4')
  assert.equal(meterFrom(undefined), '4/4')
})

test('grid steps and snapping', () => {
  assert.equal(GRID_TICKS['1/16'], 6)
  assert.equal(GRID_TICKS['1/8T'], 8)
  assert.equal(GRID_TICKS['1/16T'], 4)
  assert.equal(snapTick(10, 6), 12)
  assert.equal(snapTick(8, 6), 6)
  assert.equal(snapFloor(11.9, 6), 6)
  assert.equal(snapFloor(12, 6), 12)
  assert.equal(snapTick(-3, 6), 0)
  // 120 quarters a minute: a quarter is half a second
  assert.ok(Math.abs(secPerTick(120) * 24 - 0.5) < 1e-12)
})

test('a new project: one instrument track, 8 bars at 110 in A minor', () => {
  const p = newProject('Piano')
  assert.equal(p.version, PROJECT_VERSION)
  assert.equal(p.tracks.length, 1)
  assert.equal(p.tracks[0].kind, 'instrument')
  assert.deepEqual([p.bars, p.tempo, p.meter, p.key], [8, 110, '4/4', 'Am'])
})

test('a project survives being stored and read back', () => {
  const p = newProject('Keys', 'Song')
  const ins = p.tracks[0] as InstrumentTrack
  ins.notes = [{ id: 'a', pitch: 60, start: 0, dur: 12, vel: 90 }]
  const dr = newTrack('drums', 'Drums') as DrumTrack
  dr.hits = [{ id: 'h', pad: 2, start: 6, vel: 100 }]
  p.tracks.push(dr, newTrack('loop', 'Loop', 8))
  const back = parseProject(serializeProject(p))
  assert.deepEqual(back, p)
})

test('a broken or odd project is read safely', () => {
  assert.equal(parseProject('not json'), null)
  assert.equal(parseProject('{"title":"x"}'), null)
  const p = readProject({
    version: 99, tempo: 9999, bars: -4, meter: '5/4', loop: { from: 7, to: 2, on: true },
    tracks: [
      { kind: 'instrument', name: 'A', notes: [{ pitch: 200, start: -5, dur: 0, vel: 900 }, { start: 1 }], sound: { type: 'sample', url: 'x', zones: [] } },
      { kind: 'drums', hits: [{ pad: 12, start: 3 }], padGains: [99] },
      { kind: 'mystery' },
    ],
  })
  assert.ok(p)
  assert.equal(p.version, PROJECT_VERSION)
  assert.equal(p.tempo, 300)
  assert.equal(p.bars, 1)
  assert.equal(p.meter, '4/4')
  assert.deepEqual(p.loop, { on: true, from: 0, to: 1 })
  assert.equal(p.tracks.length, 2)
  const ins = p.tracks[0] as InstrumentTrack
  // a sample without notes falls back to the piano
  assert.deepEqual(ins.sound, { type: 'synth', preset: 'piano' })
  assert.equal(ins.notes.length, 1)
  assert.deepEqual([ins.notes[0].pitch, ins.notes[0].start, ins.notes[0].dur, ins.notes[0].vel], [127, 0, 1, 127])
  const dr = p.tracks[1] as DrumTrack
  assert.equal(dr.hits[0].pad, 7)
  assert.equal(dr.padGains[0], 6)
  assert.equal(dr.padGains.length, 8)
})

const hit = (pad: number, start: number): Hit => ({ id: `${pad}-${start}`, pad, start, vel: 100 })

test('a bar repeated to the end replaces what the later bars had', () => {
  const hits = [hit(0, 0), hit(1, 48), hit(2, 100)]
  const out = repeatBarToEnd(hits, 0, 96, 3)
  assert.deepEqual(out.map((h) => [h.pad, h.start]), [[0, 0], [1, 48], [0, 96], [1, 144], [0, 192], [1, 240]])
})

test('a bar copied over another', () => {
  const hits = [hit(0, 0), hit(1, 24), hit(3, 200)]
  const out = copyBar(hits, 0, 2, 96)
  assert.deepEqual(out.map((h) => [h.pad, h.start]), [[0, 0], [1, 24], [0, 192], [1, 216]])
  assert.equal(copyBar(hits, 1, 1, 96).length, 3)
})

test('General MIDI drums map to the pads and back', () => {
  assert.equal(gmToPad(36), 0)
  assert.equal(gmToPad(35), 0)
  assert.equal(gmToPad(38), 1)
  assert.equal(gmToPad(42), 2)
  assert.equal(gmToPad(46), 3)
  assert.equal(gmToPad(49), 7)
  assert.equal(gmToPad(81), null)
  for (let p = 0; p < 8; p++) assert.equal(gmToPad(padToGm(p)), p)
})

test('a glide starts from the note before', () => {
  const ns = [{ id: 'a', pitch: 60, start: 0, dur: 6, vel: 1 }, { id: 'b', pitch: 64, start: 12, dur: 6, vel: 1 }, { id: 'c', pitch: 67, start: 24, dur: 6, vel: 1 }]
  assert.equal(previousPitch(ns, ns[0]), null)
  assert.equal(previousPitch(ns, ns[2]), 64)
})

test('chords are voiced as in Notes', () => {
  assert.deepEqual(chordVoicing('Am'), [57, 60, 64])
  assert.deepEqual(chordVoicing('C/E'), [40, 48, 52, 55])
  assert.deepEqual(chordVoicing('nope'), [])
})

test('the Notes score becomes Melody, Instrument and Chords tracks', () => {
  const score: Score = {
    key: 'Dm', tempo: 96, meter: [4, 4], unit: 16, bars: 2, sections: [],
    chords: [{ bar: 0, beat: 0, name: 'Dm' }, { bar: 1, beat: 2, name: 'A' }],
    voices: { vocal: [{ id: 'v', pitch: 62, start: 0, dur: 24 }], ins: [] },
    title: 'Song',
  }
  const p = projectFromScore(score, { melody: 'Melody', instrument: 'Instrument', chords: 'Chords' })
  assert.deepEqual([p.tempo, p.key, p.meter, p.bars, p.title], [96, 'Dm', '4/4', 2, 'Song'])
  assert.deepEqual(p.tracks.map((t) => t.name), ['Melody', 'Chords'])
  const chords = p.tracks[1] as InstrumentTrack
  // a chord lasts until the next, at most a bar: Dm the first bar, A to the song's end
  const dm = chords.notes.filter((n) => n.start === 0)
  assert.deepEqual(dm.map((n) => n.pitch), [50, 53, 57])
  assert.ok(dm.every((n) => n.dur === 96))
  const a = chords.notes.filter((n) => n.start === 144)
  assert.ok(a.every((n) => n.dur === 48))
})

test('MIDI out and back in: notes, drums, tempo, meter, key', () => {
  const p = newProject('Bass', 'Round trip')
  p.tempo = 128
  p.meter = '3/4'
  p.key = 'Em'
  const ins = p.tracks[0] as InstrumentTrack
  ins.notes = [{ id: 'a', pitch: 40, start: 0, dur: 24, vel: 100 }, { id: 'b', pitch: 43, start: 36, dur: 12, vel: 64 }]
  const dr = newTrack('drums', 'Kit') as DrumTrack
  dr.hits = [hit(0, 0), hit(1, 24), hit(2, 48)]
  p.tracks.push(dr, newTrack('loop', 'Loop'))
  const info = readMidiFile(projectToMidi(p))
  assert.equal(info.tempoBpm, 128)
  assert.deepEqual(info.meter, [3, 4])
  assert.equal(info.key, 'Em')
  const q = projectFromMidi(info, { drums: 'Drums', channel: (n) => `Channel ${n}` })
  assert.equal(q.meter, '3/4')
  assert.deepEqual(q.tracks.map((t) => [t.kind, t.name]), [['instrument', 'Bass'], ['drums', 'Kit']])
  const qi = q.tracks[0] as InstrumentTrack
  assert.deepEqual(qi.notes.map((n) => [n.pitch, n.start, n.dur, n.vel]), [[40, 0, 24, 100], [43, 36, 12, 64]])
  // a low part gets the bass
  assert.deepEqual(qi.sound, { type: 'synth', preset: 'analogBass' })
  const qd = q.tracks[1] as DrumTrack
  assert.deepEqual(qd.hits.map((h) => [h.pad, h.start]), [[0, 0], [1, 24], [2, 48]])
  assert.equal(q.bars, 1)
})

test('a MIDI file with many parts keeps at most twelve tracks', () => {
  const notes = Array.from({ length: 15 }, (_, i) => ({ note: 60, beat: i, beats: 1, startSec: 0, durationSec: 0, velocity: 0.8, channel: i === 9 ? 10 : i, track: i }))
  const q = projectFromMidi({ notes, trackNames: [], tempoBpm: 100, durationSec: 0 }, { drums: 'Drums', channel: (n) => `Channel ${n}` })
  assert.equal(q.tracks.length, 12)
})

test('soundRegister: an empty roll opens in the sound\'s range', () => {
  const zones = [56, 64, 72].map((root, i) => ({ root, start: i, dur: 1 }))
  assert.equal(soundRegister({ type: 'sample', trackId: 1, url: 'u', title: 't', kind: 'instrument', zones }), 64)
  assert.equal(soundRegister({ type: 'synth', preset: 'analogBass' }), 43)
  assert.equal(soundRegister({ type: 'synth', preset: 'piano' }), 60)
  assert.equal(soundRegister(null), 60)
})
