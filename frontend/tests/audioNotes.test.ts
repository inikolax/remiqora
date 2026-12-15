// "Notes from this audio", the quick way: the pitch tracker, the notes cut from its frames, drum hits, and the notes
// placed as a note clip under the audio clip (its window, warp and the magnet).
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { PITCH_RANGES, drumHits, fixOctaves, noteScore, runInSlices, segmentNotes, trackPitch, trackPitchSteps } from '../src/audio/pitchTrack.ts'
import { audioNotesToClip, firstFreeStart } from '../src/audio/noteClips.ts'

const SR = 44100
const hz = (m: number): number => 440 * 2 ** ((m - 69) / 12)

/** Notes as a signal: a few harmonics, a short attack and release, silence between. */
function render(notes: { note: number; startSec: number; durationSec: number }[], total: number, o: { vibrato?: number; glideTo?: number[] } = {}): Float32Array {
  const x = new Float32Array(Math.ceil(total * SR))
  notes.forEach((n, k) => {
    const a = Math.round(n.startSec * SR)
    const len = Math.round(n.durationSec * SR)
    let ph = 0
    for (let i = 0; i < len && a + i < x.length; i++) {
      const t = i / SR
      let m = n.note
      if (o.vibrato) m += o.vibrato * Math.sin(2 * Math.PI * 5.5 * t)
      const g = o.glideTo?.[k]
      if (g != null && t > n.durationSec - 0.08) m += (g - n.note) * ((t - (n.durationSec - 0.08)) / 0.08)
      ph += (2 * Math.PI * hz(m)) / SR
      const env = Math.min(1, t / 0.01, (n.durationSec - t) / 0.02)
      x[a + i] += 0.3 * env * (Math.sin(ph) + 0.5 * Math.sin(2 * ph) + 0.25 * Math.sin(3 * ph))
    }
  })
  return x
}

test('trackPitch hears a sine at its note', () => {
  const x = render([{ note: 69, startSec: 0.1, durationSec: 0.6 }], 1)
  const frames = trackPitch(x, SR)
  const voiced = frames.filter((f) => Number.isFinite(f.midi) && f.conf > 0.8)
  assert.ok(voiced.length > 40)
  const mid = voiced[voiced.length >> 1].midi
  assert.ok(Math.abs(mid - 69) < 0.2, `heard ${mid}`)
})

test('trackPitch finds a low bass note in the bass range', () => {
  const x = render([{ note: 31, startSec: 0.05, durationSec: 0.8 }], 1) // G1, 49 Hz
  const notes = segmentNotes(trackPitch(x, SR, PITCH_RANGES.bass))
  assert.equal(notes.length, 1)
  assert.equal(notes[0].note, 31)
})

test('segmentNotes cuts a melody into its notes, the same note struck again too', () => {
  const want = [
    { note: 69, startSec: 0.2, durationSec: 0.25 }, { note: 72, startSec: 0.5, durationSec: 0.25 },
    { note: 72, startSec: 0.8, durationSec: 0.25 }, { note: 76, startSec: 1.1, durationSec: 0.5 },
  ]
  const got = segmentNotes(trackPitch(render(want, 2), SR))
  assert.deepEqual(got.map((n) => n.note), [69, 72, 72, 76])
  const s = noteScore(got, want)
  assert.equal(s.recall, 1)
  assert.equal(s.precision, 1)
})

test('segmentNotes keeps a vibrato as one note and drops a blip under 60 ms', () => {
  const x = render([{ note: 67, startSec: 0.1, durationSec: 0.8 }, { note: 79, startSec: 1.2, durationSec: 0.04 }], 1.5, { vibrato: 0.4 })
  const got = segmentNotes(trackPitch(x, SR))
  assert.deepEqual(got.map((n) => n.note), [67])
})

test('fixOctaves folds a frame an octave off back to the line around it', () => {
  const line = Array(30).fill(60)
  line[12] = 48
  line[20] = 72.1
  const fixed = fixOctaves(line)
  assert.equal(fixed[12], 60)
  assert.ok(Math.abs(fixed[20] - 60.1) < 1e-9)
})

test('runInSlices gives progress, can be cancelled, and returns what the steps return', async () => {
  const x = render([{ note: 60, startSec: 0, durationSec: 3 }], 3)
  const seen: number[] = []
  const frames = await runInSlices(trackPitchSteps(x, SR), { onProgress: (p) => seen.push(p), sliceMs: 1 })
  assert.ok(frames && frames.length > 200)
  assert.ok(seen.length > 1 && seen.every((p, i) => i === 0 || p >= seen[i - 1]))
  const stopped = await runInSlices(trackPitchSteps(x, SR), { cancelled: () => true, sliceMs: 0 })
  assert.equal(stopped, null)
})

test('drumHits sorts hits into kick, snare and hat', () => {
  const x = new Float32Array(SR)
  const hit = (at: number, f: number, noise: boolean): void => {
    let seed = 1
    for (let i = 0; i < SR * 0.1; i++) {
      const env = Math.exp(-i / (SR * 0.03))
      seed = (seed * 16807) % 2147483647
      const v = noise ? (seed / 2147483647 - 0.5) * 2 : Math.sin((2 * Math.PI * f * i) / SR)
      x[Math.round(at * SR) + i] += 0.6 * env * v
    }
  }
  hit(0.1, 55, false)
  hit(0.4, 0, true)
  const hp = new Float32Array(SR)
  hit(0.7, 0, true)
  // the last hit high-passed (a hat): the difference of the noise
  for (let i = Math.round(0.7 * SR); i < Math.round(0.8 * SR); i++) hp[i] = x[i] - x[i - 1]
  for (let i = Math.round(0.7 * SR); i < Math.round(0.8 * SR); i++) x[i] = hp[i]
  const got = drumHits(x, SR)
  assert.deepEqual(got.map((h) => h.note), [36, 38, 42])
})

test('audioNotesToClip keeps the window, follows the warp and starts on the bar', () => {
  // the audio clip plays source 2..6 s from timeline 9 s, warped from 60 to 120 BPM (twice as fast)
  const audio = { timelineStart: 9, trimStart: 2, trimEnd: 6, warpEnabled: true, originalBpm: 60 }
  const notes = [
    { note: 60, startSec: 1, durationSec: 0.5, velocity: 0.8 }, // before the window
    { note: 62, startSec: 2, durationSec: 1, velocity: 0.8 },
    { note: 64, startSec: 5.5, durationSec: 2, velocity: 0.8 }, // held past the end: cut
  ]
  const c = audioNotesToClip(notes, audio, 120)!
  assert.equal(c.timelineStart, 8) // the bar at or before 9 s (a bar is 2 s)
  assert.equal(c.originalBpm, 120)
  assert.deepEqual(c.notes!.map((n) => [n.note, n.startSec, n.durationSec]), [[62, 1, 0.5], [64, 2.75, 0.25]])
  assert.equal(c.bars, 2)
})

test('audioNotesToClip quantises to the magnet step (a beat at most) and puts drums on channel 10', () => {
  const audio = { timelineStart: 0, trimStart: 0, trimEnd: 4 }
  const q = audioNotesToClip([{ note: 60, startSec: 0.27, durationSec: 0.2, velocity: 1 }], audio, 120, { quantize: true, gridSec: 0.125 })!
  assert.deepEqual([q.notes![0].startSec, q.notes![0].durationSec], [0.25, 0.25])
  const coarse = audioNotesToClip([{ note: 60, startSec: 0.6, durationSec: 0.2, velocity: 1 }], audio, 120, { quantize: true, gridSec: 2 })!
  assert.equal(coarse.notes![0].startSec, 0.5)
  const d = audioNotesToClip([{ note: 36, startSec: 0.5, durationSec: 0.2, velocity: 1 }], audio, 120, { drums: true })!
  assert.equal(d.notes![0].channel, 9)
  assert.equal(audioNotesToClip([{ note: 60, startSec: 9, durationSec: 1, velocity: 1 }], audio, 120), null)
})

test('firstFreeStart: the spot asked for, else after what is in the way, on the step', () => {
  assert.equal(firstFreeStart([], 4, 8), 4)
  assert.equal(firstFreeStart([{ start: 6, end: 10 }], 4, 8, 2), 10)
  assert.equal(firstFreeStart([{ start: 6, end: 9 }, { start: 10, end: 13 }], 4, 4, 2), 14)
  assert.equal(firstFreeStart([{ start: 0, end: 2 }], 4, 4), 4)
})
