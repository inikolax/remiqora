import { hzToMidi, yinFrame } from './samplerMath.ts'

/**
 * "Notes from this audio", the quick way: one voice heard in the browser. The signal is low-passed and decimated
 * (a bass needs ~6 kHz, a voice ~12 kHz), YIN gives a pitch every 10 ms, an octave slip is folded back to the pitch
 * around it (the median of the frames near it), and the frames are cut into notes where the pitch moves or the sound
 * starts again. Drums get hits from their onsets, sorted by how low or high they sound. One note at a time: chords,
 * pads and a full mix come out wrong. Pure (no Web Audio): it runs in a plain Node test.
 *
 * The work runs as a generator that yields its progress, so the page can run it in slices with a pause between them
 * (the page stays responsive, and Cancel works); `trackPitch` runs it at once.
 */

export interface PitchFrame {
  /** Seconds from the start of the signal (the middle of the frame). */
  t: number
  /** Fractional MIDI note; NaN when the frame has no pitch (silence). */
  midi: number
  /** 0..1: how periodic the frame is (YIN's dip, inverted). */
  conf: number
  /** The frame's level (RMS, linear). */
  rms: number
}

export interface TrackOptions {
  /** Seconds between frames (10 ms). */
  hop?: number
  minHz?: number
  maxHz?: number
}

/** The pitch range to look in, by what the audio is: a bass stem low, a voice or a lead higher. */
export const PITCH_RANGES = {
  bass: { minHz: 35, maxHz: 260 },
  voice: { minHz: 80, maxHz: 1100 },
} as const

export interface DetectedNote {
  /** Integer MIDI note (drums: a General MIDI drum note). */
  note: number
  /** Seconds from the start of the signal. */
  startSec: number
  durationSec: number
  /** 0..1. */
  velocity: number
}

// ---- decimation ----

/** A windowed-sinc (Blackman) low-pass for decimating by `factor`. */
function lowpassTaps(factor: number): Float64Array {
  const half = 4 * factor
  const n = 2 * half + 1
  const fc = 0.45 / factor // a little under the new Nyquist
  const h = new Float64Array(n)
  let sum = 0
  for (let i = 0; i < n; i++) {
    const k = i - half
    const sinc = k === 0 ? 2 * fc : Math.sin(2 * Math.PI * fc * k) / (Math.PI * k)
    const w = 0.42 - 0.5 * Math.cos((2 * Math.PI * i) / (n - 1)) + 0.08 * Math.cos((4 * Math.PI * i) / (n - 1))
    h[i] = sinc * w
    sum += h[i]
  }
  for (let i = 0; i < n; i++) h[i] /= sum
  return h
}

/** The decimation factor that brings `sr` down to at least `targetSr` (1: no decimation). */
export const decimationFactor = (sr: number, targetSr: number): number => Math.max(1, Math.floor(sr / Math.max(1000, targetSr)))

/** The sample rate the tracker works at for a range: ten samples a period of its top note at least, 5.5 kHz at least. */
export const workRate = (maxHz: number): number => Math.max(5500, maxHz * 10)

/** `x` low-passed and decimated by an integer factor (`out` must hold ceil(x.length / factor) samples). */
function* decimateSteps(x: Float32Array, factor: number, out: Float32Array, slice: number): Generator<number, void> {
  if (factor <= 1) { out.set(x.subarray(0, out.length)); return }
  const h = lowpassTaps(factor)
  const half = (h.length - 1) >> 1
  const n = x.length
  for (let j = 0; j < out.length; j++) {
    const c = j * factor
    let s = 0
    const a = Math.max(0, c - half)
    const b = Math.min(n - 1, c + half)
    for (let i = a; i <= b; i++) s += x[i] * h[i - c + half]
    out[j] = s
    if (j % slice === slice - 1) yield j / out.length
  }
}

// ---- frames ----

interface FramePlan { w: number; tauMin: number; tauMax: number; hopS: number; count: number }

function planFrames(len: number, sr: number, o: Required<TrackOptions>): FramePlan {
  const tauMax = Math.ceil(sr / o.minHz)
  const tauMin = Math.max(2, Math.floor(sr / o.maxHz))
  // at least one period of the lowest note and 20 ms: a longer window holds the pitch steadier
  const w = Math.max(tauMax, Math.round(sr * 0.02))
  const hopS = Math.max(1, Math.round(sr * o.hop))
  const span = w + tauMax + 1
  const count = len >= span ? Math.floor((len - span) / hopS) + 1 : 0
  return { w, tauMin, tauMax, hopS, count }
}

const DEFAULTS: Required<TrackOptions> = { hop: 0.01, minHz: PITCH_RANGES.voice.minHz, maxHz: PITCH_RANGES.voice.maxHz }

/**
 * The tracker as steps: decimation, then the frames; yields its progress (0..1) every so often and returns the
 * frames. `x` is mono at `sr`.
 */
export function* trackPitchSteps(x: Float32Array, sr: number, opts: TrackOptions = {}): Generator<number, PitchFrame[]> {
  const o = { ...DEFAULTS, ...opts }
  const factor = decimationFactor(sr, workRate(o.maxHz))
  const ds = new Float32Array(Math.ceil(x.length / factor))
  const dsr = sr / factor
  // decimation is about a tenth of the work
  for (const p of decimateSteps(x, factor, ds, 20000)) yield p * 0.1
  const plan = planFrames(ds.length, dsr, o)
  const d = new Float64Array(plan.tauMax + 1)
  const frames: PitchFrame[] = []
  const per = Math.max(1, Math.round(4e6 / (plan.w * plan.tauMax))) // ~4M multiply-adds a slice
  for (let f = 0; f < plan.count; f++) {
    const at = f * plan.hopS
    let e = 0
    for (let i = 0; i < plan.w; i++) e += ds[at + i] * ds[at + i]
    const rms = Math.sqrt(e / plan.w)
    const r = rms > 1e-4 ? yinFrame(ds, at, plan.w, plan.tauMin, plan.tauMax, d) : null
    const t = (at + (plan.w + plan.tauMax) / 2) / dsr
    if (r) {
      const hz = dsr / r[0]
      frames.push({ t, midi: hz >= o.minHz * 0.97 && hz <= o.maxHz * 1.03 ? hzToMidi(hz) : NaN, conf: 1 - r[1], rms })
    } else frames.push({ t, midi: NaN, conf: 0, rms })
    if (f % per === per - 1) yield 0.1 + 0.9 * (f / plan.count)
  }
  return frames
}

/** Runs a generator of steps to its end at once. */
export function runSteps<T>(g: Generator<number, T>): T {
  for (;;) { const r = g.next(); if (r.done) return r.value }
}

/** The pitch every `hop` seconds over a mono signal (at once; the page runs trackPitchSteps in slices). */
export function trackPitch(x: Float32Array, sr: number, opts: TrackOptions = {}): PitchFrame[] {
  return runSteps(trackPitchSteps(x, sr, opts))
}

/**
 * Runs steps in slices of about `sliceMs`, with a pause for the page between them; `onProgress` gets 0..1, and
 * `cancelled()` returning true stops it (the promise then resolves to null).
 */
export async function runInSlices<T>(
  g: Generator<number, T>, o: { onProgress?: (p: number) => void; cancelled?: () => boolean; sliceMs?: number } = {},
): Promise<T | null> {
  const slice = o.sliceMs ?? 30
  const now = (): number => (typeof performance !== 'undefined' ? performance.now() : Date.now())
  let t0 = now()
  for (;;) {
    const r = g.next()
    if (r.done) return r.value
    if (now() - t0 >= slice) {
      o.onProgress?.(r.value)
      await new Promise((res) => setTimeout(res, 0))
      if (o.cancelled?.()) return null
      t0 = now()
    }
  }
}

// ---- frames to notes ----

export interface SegmentOptions {
  /** Shorter notes are dropped (60 ms). */
  minDurSec?: number
  /** Frames less sure than this have no pitch (0.5). */
  confMin?: number
  /** Frames quieter than this (dB under full scale) are silence (-45). */
  rmsGateDb?: number
  /** A note ends where the pitch moves this far from it (semitones) for a while (0.7). */
  splitSemitones?: number
}

const median = (v: number[]): number => {
  const s = [...v].sort((a, b) => a - b)
  const m = s.length >> 1
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2
}
const dbOf = (rms: number): number => 20 * Math.log10(Math.max(1e-9, rms))

/**
 * Octave slips folded back: a voiced frame an octave (or two) away from the median of the voiced frames around it
 * (±`radius` frames) is moved by those octaves. YIN slips mostly an octave down (a dip at twice the period).
 */
export function fixOctaves(midi: readonly number[], radius = 15): number[] {
  const out = [...midi]
  const voiced: number[] = []
  midi.forEach((m, i) => { if (Number.isFinite(m)) voiced.push(i) })
  for (let k = 0; k < voiced.length; k++) {
    const near: number[] = []
    for (let j = Math.max(0, k - radius); j <= Math.min(voiced.length - 1, k + radius); j++) {
      // only frames close in time: a rest of a second starts a new phrase
      if (Math.abs(voiced[j] - voiced[k]) <= radius * 3) near.push(midi[voiced[j]])
    }
    if (near.length < 5) continue
    const med = median(near)
    const m = midi[voiced[k]]
    const oct = Math.round((m - med) / 12)
    if (oct !== 0 && Math.abs(m - 12 * oct - med) < 2.5) out[voiced[k]] = m - 12 * oct
  }
  return out
}

/**
 * The frames as notes: voiced runs (sure enough and loud enough), cut where the pitch moves `splitSemitones` from the
 * note for 3 frames or more, or where the level dips and rises again (the same note sung again); a note's pitch is the
 * median of its frames; notes under `minDurSec` are dropped; gaps of a frame or two inside a note are bridged.
 */
export function segmentNotes(frames: readonly PitchFrame[], opts: SegmentOptions = {}): DetectedNote[] {
  const minDur = opts.minDurSec ?? 0.06
  const confMin = opts.confMin ?? 0.5
  const gate = opts.rmsGateDb ?? -45
  const split = opts.splitSemitones ?? 0.7
  if (frames.length < 2) return []
  const hop = (frames[frames.length - 1].t - frames[0].t) / (frames.length - 1) || 0.01
  const loud = frames.map((f) => f.rms).sort((a, b) => a - b)[Math.floor(frames.length * 0.95)] ?? 0
  const relGate = dbOf(loud) - 40
  let pitch = frames.map((f) => (Number.isFinite(f.midi) && f.conf >= confMin && dbOf(f.rms) >= Math.max(gate, relGate) ? f.midi : NaN))
  pitch = fixOctaves(pitch)
  // a 5-frame median inside voiced runs: a frame's jitter does not cut a note
  const smooth = pitch.map((m, i) => {
    if (!Number.isFinite(m)) return m
    const w: number[] = []
    for (let j = Math.max(0, i - 2); j <= Math.min(pitch.length - 1, i + 2); j++) if (Number.isFinite(pitch[j])) w.push(pitch[j])
    return median(w)
  })
  // bridge a gap of one or two frames between frames of the same pitch
  for (let i = 1; i < smooth.length - 1; i++) {
    if (Number.isFinite(smooth[i])) continue
    let j = i
    while (j < smooth.length && !Number.isFinite(smooth[j]) && j - i < 3) j++
    if (j - i <= 2 && j < smooth.length && Number.isFinite(smooth[i - 1]) && Number.isFinite(smooth[j]) && Math.abs(smooth[i - 1] - smooth[j]) < 0.5) {
      for (let k = i; k < j; k++) smooth[k] = smooth[i - 1]
      i = j
    }
  }

  const notes: DetectedNote[] = []
  let start = -1
  let vals: number[] = []
  let peak = 0
  let dip = Infinity
  const close = (end: number): void => {
    if (start < 0) return
    const dur = (end - start) * hop
    if (dur >= minDur - 1e-9 && vals.length) {
      const rmsPeak = Math.max(...frames.slice(start, end).map((f) => f.rms))
      notes.push({
        note: Math.round(median(vals)), startSec: Math.max(0, frames[start].t - hop / 2), durationSec: dur,
        velocity: Math.max(0.2, Math.min(1, 1 + dbOf(rmsPeak) / 40)),
      })
    }
    start = -1
    vals = []
  }
  /** The median of the voiced frames in [a, b). */
  const medianOf = (a: number, b: number): number => {
    const v: number[] = []
    for (let j = Math.max(0, a); j < Math.min(smooth.length, b); j++) if (Number.isFinite(smooth[j])) v.push(smooth[j])
    return v.length ? median(v) : NaN
  }
  const ahead = Math.max(3, Math.round(minDur / hop))
  for (let i = 0; i < smooth.length; i++) {
    const m = smooth[i]
    if (!Number.isFinite(m)) { close(i); continue }
    if (start < 0) { start = i; vals = [m]; peak = frames[i].rms; dip = Infinity; continue }
    // the note's pitch over its last 300 ms (past its first 50 ms, where a glide comes in): a vibrato (a cycle is
    // ~180 ms) stays around it
    const cur = median((vals.length > 10 ? vals.slice(5) : vals).slice(-30))
    // the pitch moved: a new note when the frames ahead (as long as the shortest note) stay away from it, so a
    // vibrato swinging out and back does not cut the note
    if (Math.abs(m - cur) > split) {
      const next = medianOf(i, i + ahead)
      if (Number.isFinite(next) && Math.abs(next - cur) > split) {
        // a glide into the new note starts it where the pitch began to leave the old one
        const dir = Math.sign(next - cur)
        let b = i
        while (b - 1 > start + 1 && Number.isFinite(smooth[b - 1]) && (smooth[b - 1] - cur) * dir > 0.3) b--
        const back = i - b
        if (back > 0) vals = vals.slice(0, Math.max(1, vals.length - back))
        // what came before was too short for a note (a glide in from silence): the new note starts there
        if ((b - start) * hop >= minDur - 1e-9) { close(b); start = b }
        vals = smooth.slice(b, i + 1)
        peak = frames[i].rms
        dip = Infinity
        continue
      }
    }
    // the same note struck again: the level fell under half its peak and comes back up past twice the low
    const r = frames[i].rms
    if (r < peak * 0.5) dip = Math.min(dip, r)
    if (Number.isFinite(dip) && r > dip * 2 && r > peak * 0.6 && (i - start) * hop >= minDur) {
      close(i); start = i; vals = [m]; peak = r; dip = Infinity; continue
    }
    peak = Math.max(peak, r)
    vals.push(m)
  }
  close(smooth.length)
  return notes
}

// ---- drums: hits sorted by their sound ----

/** General MIDI drums the quick way names: kick, snare, closed hat. */
const GM_KICK = 36
const GM_SNARE = 38
const GM_HAT = 42

/**
 * A drum stem's hits as General MIDI drums: an onset (a jump of the level in 5 ms blocks) is a kick when its first
 * 40 ms are mostly under ~150 Hz, a closed hat when mostly over ~5 kHz, else a snare. Rough: one sound at a time.
 */
export function drumHits(x: Float32Array, sr: number, o: { minGapSec?: number } = {}): DetectedNote[] {
  const block = Math.max(1, Math.round(sr * 0.005))
  const nb = Math.floor(x.length / block)
  if (nb < 4) return []
  const e = new Float64Array(nb)
  for (let b = 0; b < nb; b++) {
    let s = 0
    for (let i = 0; i < block; i++) { const v = x[b * block + i]; s += v * v }
    e[b] = Math.sqrt(s / block)
  }
  const loud = [...e].sort((a, b) => a - b)[Math.floor(nb * 0.98)] || 1e-9
  const gap = Math.max(1, Math.round((o.minGapSec ?? 0.06) / 0.005))
  // one-pole filters for the bands
  const lowA = Math.exp((-2 * Math.PI * 150) / sr)
  const highA = Math.exp((-2 * Math.PI * 5000) / sr)
  const out: DetectedNote[] = []
  let last = -gap
  for (let b = 2; b < nb; b++) {
    const before = Math.max(e[b - 1], e[b - 2], loud * 0.02)
    if (e[b] < loud * 0.08 || e[b] < before * 2 || b - last < gap) continue
    // a rise over a few blocks counts once, at its loudest block's start
    let p = b
    while (p + 1 < nb && e[p + 1] > e[p] && p - b < 3) p++
    last = b
    const a0 = b * block
    const n = Math.min(x.length - a0, Math.round(sr * 0.04))
    let lp = 0
    let hpPrev = 0
    let hpIn = 0
    let lowE = 0
    let highE = 0
    let all = 0
    for (let i = 0; i < n; i++) {
      const v = x[a0 + i]
      lp = (1 - lowA) * v + lowA * lp
      const hp = highA * (hpPrev + v - hpIn)
      hpPrev = hp
      hpIn = v
      lowE += lp * lp
      highE += hp * hp
      all += v * v
    }
    const low = lowE / (all || 1)
    const high = highE / (all || 1)
    const note = low > 0.5 ? GM_KICK : high > 0.35 ? GM_HAT : GM_SNARE
    out.push({ note, startSec: a0 / sr, durationSec: 0.125, velocity: Math.max(0.3, Math.min(1, e[p] / loud)) })
  }
  return out
}

// ---- scoring (the tests and the measurements) ----

/** Note-level precision and recall: a detected note matches a reference one starting within `onsetSec` with the
 *  pitch within `pitchSemitones`, each reference note matched once. */
export function noteScore(
  got: readonly { note: number; startSec: number }[], want: readonly { note: number; startSec: number }[],
  o: { onsetSec?: number; pitchSemitones?: number } = {},
): { precision: number; recall: number; matched: number } {
  const tol = o.onsetSec ?? 0.05
  const pt = o.pitchSemitones ?? 0.5
  const used = new Set<number>()
  let matched = 0
  for (const g of got) {
    let best = -1
    let bestD = Infinity
    want.forEach((w, i) => {
      if (used.has(i) || Math.abs(w.note - g.note) > pt) return
      const d = Math.abs(w.startSec - g.startSec)
      if (d <= tol && d < bestD) { best = i; bestD = d }
    })
    if (best >= 0) { used.add(best); matched++ }
  }
  return { precision: got.length ? matched / got.length : 0, recall: want.length ? matched / want.length : 0, matched }
}
