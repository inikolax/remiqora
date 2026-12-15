/**
 * The sampler's arithmetic, free of Web Audio (so it runs in a plain Node test): the pitch of a one-shot (YIN), the
 * playback rate of a note, which generated notes an instrument keeps, how a loop is cut into slices along the song,
 * and where a held note can loop inside a sample.
 */

export interface PitchResult {
  /** Fractional MIDI note (69 = A4 at 440 Hz). */
  midi: number
  /** 0..1: how sure the frames are of a periodic tone and of each other. Noise and drums stay low. */
  confidence: number
}

const MIN_HZ = 40
const MAX_HZ = 2000
/** YIN's threshold on the normalised difference: the first dip under it is the period (not a multiple of it). */
const YIN_THRESHOLD = 0.15

export const hzToMidi = (hz: number): number => 69 + 12 * Math.log2(hz / 440)

/** Playback rate that moves a sample recorded at `rootMidi` to `pitch`. */
export function noteRate(pitch: number, rootMidi: number): number {
  return 2 ** ((pitch - rootMidi) / 12)
}

/** Playback rate that fits a loop made at `loopBpm` to the song's tempo (its pitch moves with it in this version). */
export function loopRate(scoreTempo: number, loopBpm: number): number {
  return Math.max(1, scoreTempo) / Math.max(1, loopBpm)
}

/** Quarter notes in a bar of the meter: 4 in 4/4, 3 in 3/4 and in 6/8. */
export function quartersPerBar(meter: readonly [number, number]): number {
  return (meter[0] * 4) / meter[1]
}

/** How long `bars` bars of `beatsPerBar` quarters last at `tempo`, in seconds: the length a loop is asked for, and
 *  one pass of it in playback (a loop made at another tempo is played at the song's, so its bars last as long). */
export function loopPeriod(bars: number, tempo: number, beatsPerBar = 4): number {
  return (Math.max(1, bars) * Math.max(0.5, beatsPerBar) * 60) / Math.max(1, tempo)
}

/** One note of an instrument: where its audio sits in the instrument's file and the note it sounds. */
export interface Zone {
  /** Fractional MIDI note, as heard. */
  root: number
  /** Seconds from the start of the file. */
  start: number
  dur: number
}

/** The zone that plays a note: the nearest root, the lower one on a tie (a sample sounds better a little up than
 *  down). -1 when there is none. */
export function pickZone(roots: readonly number[], pitch: number): number {
  let best = -1
  let bestD = Infinity
  for (let i = 0; i < roots.length; i++) {
    const d = Math.abs(roots[i] - pitch)
    if (d < bestD - 1e-9 || (Math.abs(d - bestD) <= 1e-9 && best >= 0 && roots[i] < roots[best])) { best = i; bestD = d }
  }
  return best
}

export const ZONE_STEP = 3
export const MAX_ZONES = 16
/** Two octaves: what an instrument covers for an empty lane. */
const MIN_SPAN = 24
/** Semitones an instrument reaches past the lane's lowest and highest note. */
export const RANGE_MARGIN = 5

/** The middle of an instrument's natural register from the words it is made from: a bass sits low, a flute high. */
export function registerCentre(words = ''): number {
  const w = words.toLowerCase()
  if (/\b(sub|808|bass|basses|tuba|contrabass|double bass|cello|bassoon|baritone)\b|бас/.test(w)) return 40
  if (/\b(flute|piccolo|bells?|glockenspiel|glock|celesta|whistle|music box|chimes?)\b/.test(w)) return 74
  return 60
}

/** The range an instrument is built over: the lane's notes ±5 semitones, or two octaves around the sound's natural
 *  register for an empty lane (C3..C5 unless the words say bass or something high). */
export function buildRange(pitches: readonly number[], words = ''): { lo: number; hi: number } {
  let lo: number
  let hi: number
  if (pitches.length) {
    lo = Math.min(...pitches) - RANGE_MARGIN
    hi = Math.max(...pitches) + RANGE_MARGIN
  } else {
    const c = registerCentre(words)
    lo = c - MIN_SPAN / 2
    hi = c + MIN_SPAN / 2
  }
  return { lo: Math.max(12, Math.round(lo)), hi: Math.min(108, Math.round(hi)) }
}

/** The notes to make an instrument from, for a lane's notes: every 3 semitones over buildRange (the lane's notes ±5,
 *  or two octaves for an empty lane), at most 16 notes (the step grows for a very wide lane). */
export function zoneRoots(pitches: readonly number[], words = ''): number[] {
  const { lo, hi } = buildRange(pitches, words)
  const step = Math.max(ZONE_STEP, Math.ceil((hi - lo) / (MAX_ZONES - 1)))
  const out: number[] = []
  for (let r = lo; out.length < MAX_ZONES; r += step) {
    out.push(r)
    if (r >= hi) break
  }
  return out
}

/** The notes to add so an instrument reaches a lane's notes: below its lowest and above its highest root, every 3
 *  semitones to 3 past the lane's end; none while every note is within 4 semitones of a root. At most 16 in all. */
export function extensionRoots(roots: readonly number[], pitches: readonly number[]): number[] {
  if (!roots.length || !pitches.length) return []
  const lo = Math.min(...roots)
  const hi = Math.max(...roots)
  const pLo = Math.min(...pitches)
  const pHi = Math.max(...pitches)
  const room = MAX_ZONES - roots.length
  const down: number[] = []
  const up: number[] = []
  if (pLo < lo - 4) for (let r = Math.round(lo) - ZONE_STEP; r > pLo - ZONE_STEP - 1e-9 && r >= 12; r -= ZONE_STEP) down.push(r)
  if (pHi > hi + 4) for (let r = Math.round(hi) + ZONE_STEP; r < pHi + ZONE_STEP + 1e-9 && r <= 108; r += ZONE_STEP) up.push(r)
  // the cap shares the room between both ends, nearest notes first
  const out: number[] = []
  for (let i = 0; out.length < room && (i < down.length || i < up.length); i++) {
    if (i < down.length && out.length < room) out.push(down[i])
    if (i < up.length && out.length < room) out.push(up[i])
  }
  return out.sort((a, b) => a - b)
}

/** The note the first variants of a new sound are made at: the middle of the range that will be built (so a bass is
 *  auditioned low, not at C4). */
export function variantNote(pitches: readonly number[], words = ''): number {
  const { lo, hi } = buildRange(pitches, words)
  return Math.round((lo + hi) / 2)
}

/** The median of the lane's notes, or C4. */
export function middleNote(pitches: readonly number[]): number {
  if (!pitches.length) return 60
  const s = [...pitches].sort((a, b) => a - b)
  return s[(s.length - 1) >> 1]
}

export interface LoopSlice {
  /** Song seconds at which the slice starts sounding. */
  at: number
  /** Where in the loop's buffer it starts, buffer seconds. */
  offset: number
  /** How long it sounds, song seconds. */
  dur: number
}

/** The loop tiled from bar 0 over [fromSec, toSec): one slice per pass, the first one entered mid-pass. */
export function loopSlices(fromSec: number, toSec: number, periodSec: number, rate: number): LoopSlice[] {
  const out: LoopSlice[] = []
  if (!(periodSec > 0) || !(toSec > fromSec)) return out
  for (let k = Math.floor(fromSec / periodSec + 1e-9); k * periodSec < toSec - 1e-9; k++) {
    const a = Math.max(k * periodSec, fromSec)
    const b = Math.min((k + 1) * periodSec, toSec)
    if (b - a < 1e-4) continue
    out.push({ at: a, offset: (a - k * periodSec) * rate, dur: b - a })
  }
  return out
}

/** The loudest `win` samples at or after `from`, by 10 ms blocks of energy: where the note is fully there. */
function loudestSpan(x: Float32Array, sr: number, from: number, win: number): number {
  const block = Math.max(1, Math.round(sr * 0.01))
  const nBlocks = Math.floor((x.length - from) / block)
  const span = Math.max(1, Math.round(win / block))
  if (nBlocks <= span) return from
  const e = new Float64Array(nBlocks)
  for (let b = 0; b < nBlocks; b++) {
    let s = 0
    const o = from + b * block
    for (let i = 0; i < block; i++) s += x[o + i] * x[o + i]
    e[b] = s
  }
  let sum = 0
  for (let b = 0; b < span; b++) sum += e[b]
  let best = sum
  let at = 0
  for (let b = span; b < nBlocks; b++) {
    sum += e[b] - e[b - span]
    if (sum > best) { best = sum; at = b - span + 1 }
  }
  return from + at * block
}

/** One YIN frame at `o`: [period in samples (interpolated), the dip's depth] or null for a silent frame. Also the
 *  pitch tracker's step (pitchTrack.ts). */
export function yinFrame(x: Float32Array, o: number, w: number, tauMin: number, tauMax: number, d: Float64Array): [number, number] | null {
  let energy = 0
  for (let i = 0; i < w; i++) energy += x[o + i] * x[o + i]
  if (energy / w < 1e-7) return null
  // the difference function, then its cumulative-mean normalisation (d[0] = 1)
  d[0] = 1
  let running = 0
  for (let tau = 1; tau <= tauMax; tau++) {
    let s = 0
    for (let i = 0; i < w; i++) {
      const v = x[o + i] - x[o + i + tau]
      s += v * v
    }
    running += s
    d[tau] = running > 0 ? (s * tau) / running : 1
  }
  let tau = -1
  for (let t = tauMin; t <= tauMax; t++) {
    if (d[t] < YIN_THRESHOLD) {
      while (t + 1 <= tauMax && d[t + 1] < d[t]) t++
      tau = t
      break
    }
  }
  if (tau < 0) {
    // no dip deep enough: the deepest one, which the confidence will mark as weak
    tau = tauMin
    for (let t = tauMin + 1; t <= tauMax; t++) if (d[t] < d[tau]) tau = t
  }
  let period = tau
  if (tau > tauMin && tau < tauMax) {
    const a = d[tau - 1]
    const b = d[tau]
    const c = d[tau + 1]
    const den = a - 2 * b + c
    if (Math.abs(den) > 1e-12) period = tau + Math.max(-1, Math.min(1, (a - c) / (2 * den)))
  }
  return [period, Math.max(0, Math.min(1, d[tau]))]
}

const median = (v: number[]): number => {
  const s = [...v].sort((a, b) => a - b)
  const m = s.length >> 1
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2
}

/**
 * The note a one-shot sounds, from a mono signal: YIN over several frames of its loudest stretch after the attack
 * (the first ~40 ms of a hit are noise, not pitch), 40 Hz-2 kHz, the median of the frames. The confidence is the
 * median dip depth scaled by how many frames agree within half a semitone, so noise and drums come out low.
 */
export function detectPitchCore(x: Float32Array, sampleRate: number): PitchResult | null {
  const sr = sampleRate
  const tauMax = Math.ceil(sr / MIN_HZ)
  const tauMin = Math.max(2, Math.floor(sr / MAX_HZ))
  const w = tauMax
  const frameLen = w + tauMax + 1
  if (x.length < frameLen) return null
  let skip = Math.round(sr * 0.04)
  if (x.length - skip < frameLen) skip = 0
  const win = Math.max(frameLen, Math.round(sr * 0.25))
  const start = loudestSpan(x, sr, skip, Math.min(win, x.length - skip))
  const end = Math.min(x.length, start + win)
  const room = end - start - frameLen
  const frames = room > 0 ? 9 : 1
  const d = new Float64Array(tauMax + 1)
  const midis: number[] = []
  const depths: number[] = []
  for (let f = 0; f < frames; f++) {
    const o = start + (frames > 1 ? Math.round((room * f) / (frames - 1)) : 0)
    const r = yinFrame(x, o, w, tauMin, tauMax, d)
    if (!r) continue
    midis.push(hzToMidi(sr / r[0]))
    depths.push(r[1])
  }
  if (!midis.length) return null
  const m = median(midis)
  const agree = midis.filter((v) => Math.abs(v - m) < 0.5).length / midis.length
  const confidence = Math.max(0, Math.min(1, (1 - median(depths)) * agree))
  // the median of the frames that agree: an octave slip in one frame does not pull the result
  const close = midis.filter((v) => Math.abs(v - m) < 0.5)
  return { midi: close.length ? median(close) : m, confidence }
}

/** A mono mix of the channels. */
export function monoMix(channels: Float32Array[]): Float32Array {
  if (channels.length === 1) return channels[0]
  const n = channels[0]?.length ?? 0
  const out = new Float32Array(n)
  for (const c of channels) for (let i = 0; i < n; i++) out[i] += c[i] / channels.length
  return out
}

/** "A3 +12 cents": a fractional MIDI note as a name and the cents off it. */
export function midiLabel(midi: number): { name: string; cents: number } {
  const n = Math.round(midi)
  const NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B']
  return { name: `${NAMES[((n % 12) + 12) % 12]}${Math.floor(n / 12) - 1}`, cents: Math.round((midi - n) * 100) }
}

/** Keeps one zone per note: a root within half a semitone of one already kept is dropped. The input order is the
 *  preference (put the zones nearest their target first); the result is sorted by root. */
export function dropDuplicates<T extends { root: number }>(zones: readonly T[]): T[] {
  const kept: T[] = []
  for (const z of zones) if (!kept.some((k) => Math.abs(k.root - z.root) <= 0.5)) kept.push(z)
  return kept.sort((a, b) => a.root - b.root)
}

/** One zone per note, the cleaner one kept: roots within half a semitone of each other are one note, and of those
 *  the one with the higher `clean` (pitch confidence) stays. Sorted by root. */
export function dedupeCleaner<T extends { root: number; clean?: number }>(zones: readonly T[]): T[] {
  const byClean = [...zones].sort((a, b) => (b.clean ?? 0) - (a.clean ?? 0))
  return dropDuplicates(byClean)
}

/** Zones more than `slack` semitones outside [lo, hi] are dropped (a note that landed an octave off, far away). */
export function dropFarZones<T extends { root: number }>(zones: readonly T[], lo: number, hi: number, slack = 6): T[] {
  return zones.filter((z) => z.root >= lo - slack && z.root <= hi + slack)
}

/** A hole in an instrument's range: no kept root between `from` and `to` (exclusive), wider than the limit. */
export interface RangeHole { from: number; to: number }

/**
 * The stretches of [lo, hi] with no root for more than `maxGap` semitones: between two neighbouring roots, and from
 * each end of the range to the nearest root (an edge counts as a hole when the nearest root is more than maxGap/2
 * inside it, as a note there is stretched that far).
 */
export function rangeHoles(roots: readonly number[], lo: number, hi: number, maxGap = 4): RangeHole[] {
  const rs = [...roots].filter((r) => r > lo - 7 && r < hi + 7).sort((a, b) => a - b)
  if (!rs.length) return hi > lo ? [{ from: lo - 1, to: hi + 1 }] : []
  const out: RangeHole[] = []
  if (rs[0] - lo > maxGap / 2) out.push({ from: lo - maxGap / 2 - 1e-9, to: rs[0] })
  for (let i = 1; i < rs.length; i++) if (rs[i] - rs[i - 1] > maxGap) out.push({ from: rs[i - 1], to: rs[i] })
  if (hi - rs[rs.length - 1] > maxGap / 2) out.push({ from: rs[rs.length - 1], to: hi + maxGap / 2 + 1e-9 })
  return out
}

/** The note asked to fill a hole: its middle (within the range). */
export function holeTarget(h: RangeHole, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, Math.round((Math.max(h.from, lo) + Math.min(h.to, hi)) / 2)))
}

/** The names asked for a hole: its middle, then the same pitch class an octave up and down (C0..C8). */
export function holeAsks(target: number): number[] {
  return [target, target + 12, target - 12].filter((n) => n >= 12 && n <= 108)
}

/** A note made for a hole fills it only when it is the asked note in some octave and lands strictly inside it. */
export function acceptInHole(h: RangeHole, asked: number, heard: PitchResult | null): number | null {
  const root = acceptRoot(asked, heard)
  return root != null && root > h.from + 0.5 && root < h.to - 0.5 ? root : null
}

/** The widest stretch between two neighbouring roots of an instrument when it is over `minGap` semitones (notes in it
 *  are stretched far from a recorded one), or null. */
export function widestHole(roots: readonly number[], minGap = 5): RangeHole | null {
  const rs = [...roots].sort((a, b) => a - b)
  let best: RangeHole | null = null
  for (let i = 1; i < rs.length; i++) {
    if (rs[i] - rs[i - 1] > minGap && (!best || rs[i] - rs[i - 1] > best.to - best.from)) best = { from: rs[i - 1], to: rs[i] }
  }
  return best
}

/** The new roots an extension really adds: those more than a semitone from every root the instrument has. */
export function newRoots(existing: readonly number[], made: readonly number[]): number[] {
  return made.filter((r) => existing.every((e) => Math.abs(e - r) > 1))
}

/** Whether "Extend" was already tried for this lane range without gain: the range tried covers the lane's notes. */
export function rangeTriedCovers(tried: readonly [number, number] | null | undefined, pitches: readonly number[]): boolean {
  if (!tried || !pitches.length) return false
  return Math.min(...pitches) >= tried[0] && Math.max(...pitches) <= tried[1]
}

// ---- which generated notes an instrument keeps ----
//
// The engine names a note well but not always its octave: a bass asked for A2 may sound A1 on one seed and A2 on
// the next, so one offset for the whole instrument does not hold. Each note is judged alone: it is kept wherever it
// lands as long as it is the asked note in SOME octave (its heard root is used), and holes left between the kept
// notes are asked again an octave up and down.

/** The pitch class of `heard` is the one of `asked`, within half a semitone, in any octave. */
export function pitchClassMatch(asked: number, heard: number): boolean {
  const d = heard - asked
  return Math.abs(d - 12 * Math.round(d / 12)) <= 0.5
}

/** A detected pitch this sure is a note (below it: noise, a drum, a chord). */
export const CLEAR_PITCH = 0.5

/** The root a generated note is kept at, or null: unclear, or another note than the one asked. */
export function acceptRoot(asked: number, heard: PitchResult | null): number | null {
  if (!heard || heard.confidence < CLEAR_PITCH) return null
  return pitchClassMatch(asked, heard.midi) ? heard.midi : null
}

/** How far a wanted root may be from a kept one and still count as covered. */
export const HOLE_RADIUS = 3.5

/** The wanted roots no kept root covers (none within 3.5 semitones). */
export function zoneHoles(wanted: readonly number[], kept: readonly number[], radius = HOLE_RADIUS): number[] {
  return wanted.filter((w) => !kept.some((k) => Math.abs(k - w) <= radius))
}

/** The names asked again for a hole: an octave up, then an octave down, within C0..C8. */
export function retryAsks(hole: number): number[] {
  return [hole + 12, hole - 12].filter((n) => n >= 12 && n <= 108)
}

/** A retry fills the hole only when it lands near it (the right note and close to the wanted octave). */
export function acceptRetry(hole: number, asked: number, heard: PitchResult | null, radius = HOLE_RADIUS): number | null {
  const root = acceptRoot(asked, heard)
  return root != null && Math.abs(root - hole) <= radius ? root : null
}

// ---- holding a long note: a loop inside the sample's steady part ----

export interface LoopPoints {
  /** Sample index where the loop starts (inclusive). */
  start: number
  /** Sample index where it ends (exclusive): playback jumps from end to start. */
  end: number
  /** Crossfade length in samples, baked in before `end` (see bakeLoop). */
  xfade: number
  /** A fading stretch evened out: the factor the loop's end is brought up by (1 = none). */
  gainEnd?: number
}

function rms(x: Float32Array, a: number, n: number): number {
  let s = 0
  for (let i = 0; i < n; i++) s += x[a + i] * x[a + i]
  return Math.sqrt(s / Math.max(1, n))
}

/** Normalised cross-correlation of x[a..a+n) and x[b..b+n). */
function ncc(x: Float32Array, a: number, b: number, n: number): number {
  let ab = 0, aa = 0, bb = 0
  for (let i = 0; i < n; i++) { const u = x[a + i]; const v = x[b + i]; ab += u * v; aa += u * u; bb += v * v }
  return aa > 0 && bb > 0 ? ab / Math.sqrt(aa * bb) : 0
}

/**
 * Where a sample can loop to hold a note: a stretch in its middle-to-late part, its length a whole number of periods
 * of the detected pitch (any length near 0.3 s when there is none), the end chosen where the audio before it looks
 * most like the audio before the start (so the crossfade joins like with like). Null when the sound is too short,
 * fades too much over the stretch (a plucked note: holding it would make a pulse) or no end matches well enough.
 */
export function findLoopPoints(x: Float32Array, sr: number, pitchMidi: number | null, o: { xfadeSec?: number; minCorr?: number } = {}): LoopPoints | null {
  const xfade = Math.round(sr * (o.xfadeSec ?? 0.04))
  // the audible part: up to where it falls 40 dB under its peak
  let peak = 0
  for (let i = 0; i < x.length; i++) { const v = Math.abs(x[i]); if (v > peak) peak = v }
  if (peak <= 0) return null
  let len = x.length
  while (len > 0 && Math.abs(x[len - 1]) < peak * 0.01) len--
  if (len < sr * 0.35) return null
  const start = Math.max(xfade, Math.round(len * 0.4))
  const period = pitchMidi != null ? sr / (440 * 2 ** ((pitchMidi - 69) / 12)) : 0
  const minLen = Math.round(sr * 0.12)
  const maxEnd = Math.round(len * 0.9)
  if (maxEnd - start < minLen) return null
  const candidates: number[] = []
  if (period > 1) {
    for (let k = Math.max(1, Math.ceil(minLen / period)); start + k * period <= maxEnd; k++) {
      const e = Math.round(start + k * period)
      for (let d = -2; d <= 2; d++) candidates.push(e + d)
      if (candidates.length > 600) break
    }
  } else {
    for (let e = start + minLen; e <= maxEnd; e += Math.max(1, Math.round(sr / 4000))) candidates.push(e)
  }
  let best = -1
  let bestC = -Infinity
  for (const e of candidates) {
    if (e - xfade < start || e > len) continue
    // the audio just before the end is crossfaded into the audio just before the start
    const c = ncc(x, start - xfade, e - xfade, xfade)
    if (c > bestC) { bestC = c; best = e }
  }
  if (best < 0 || bestC < (o.minCorr ?? 0.8)) return null
  // a stretch that dies away is not a steady part
  const a = rms(x, start, xfade)
  const b = rms(x, best - xfade, xfade)
  if (a <= 0 || b / a < 0.5) return null
  return { start, end: best, xfade }
}

/** Peak of x[a..b). */
function peakIn(x: Float32Array, a = 0, b = x.length): number {
  let p = 0
  for (let i = a; i < b; i++) { const v = Math.abs(x[i]); if (v > p) p = v }
  return p
}

/**
 * Where a hold loop can sit when findLoopPoints finds no steady part (an electric piano, a plucked string): the
 * loudest stretch after the attack, with a longer crossfade, a looser match and the decay over the loop evened out
 * (`gainEnd`, see bakeLoop) so it does not pulse. Null when the sound is too short to loop: it falls 40 dB under
 * its peak within 0.3 s.
 */
export function findHoldLoop(x: Float32Array, sr: number, pitchMidi: number | null): LoopPoints | null {
  const steady = findLoopPoints(x, sr, pitchMidi)
  if (steady) return steady
  const peak = peakIn(x)
  if (peak <= 0) return null
  let len = x.length
  while (len > 0 && Math.abs(x[len - 1]) < peak * 0.01) len--
  if (len < sr * 0.3) return null
  const xfade = Math.round(sr * 0.08)
  // past the attack: from the peak on, then the loudest 0.25 s
  let peakAt = 0
  for (let i = 0; i < len; i++) if (Math.abs(x[i]) === peak) { peakAt = i; break }
  const from = Math.max(xfade, peakAt + Math.round(sr * 0.03))
  if (len - from < sr * 0.2) return null
  const start = Math.max(xfade, loudestSpan(x.subarray(0, len), sr, from, Math.round(sr * 0.25)))
  const period = pitchMidi != null ? sr / (440 * 2 ** ((pitchMidi - 69) / 12)) : 0
  const minLen = Math.round(sr * 0.12)
  const maxEnd = Math.min(len, start + Math.round(sr * 0.6))
  if (maxEnd - start < minLen) return null
  let best = -1
  let bestC = -Infinity
  const step = period > 1 ? period : Math.max(1, Math.round(sr / 4000))
  for (let k = Math.ceil(minLen / step); start + k * step <= maxEnd; k++) {
    const e0 = Math.round(start + k * step)
    for (let d = period > 1 ? -2 : 0; d <= (period > 1 ? 2 : 0); d++) {
      const e = e0 + d
      if (e - xfade < start || e > len) continue
      const c = ncc(x, start - xfade, e - xfade, xfade)
      if (c > bestC) { bestC = c; best = e }
    }
  }
  if (best < 0 || bestC < 0.3) return null
  const a = rms(x, start, xfade)
  const b = rms(x, best - xfade, xfade)
  if (a <= 0 || b <= 0) return null
  return { start, end: best, xfade, gainEnd: Math.min(8, a / b) }
}

/**
 * Where a hit or a note really starts: the first sample within 30 dB of the piece's peak, backed off 2 ms so the
 * attack is kept whole. 0 for silence.
 */
export function onsetIndex(x: Float32Array, sr: number, o: { thresholdDb?: number; backoffSec?: number } = {}): number {
  const peak = peakIn(x)
  if (peak <= 0) return 0
  const th = peak * 10 ** ((o.thresholdDb ?? -30) / 20)
  let i = 0
  while (i < x.length && Math.abs(x[i]) < th) i++
  return Math.max(0, i - Math.round(sr * (o.backoffSec ?? 0.002)))
}

/** The channels cut to their common onset with a 1 ms fade-in (the same rule for every hit and note). */
export function trimToOnset(channels: Float32Array[], sr: number): Float32Array[] {
  const at = onsetIndex(monoMix(channels), sr)
  const fade = Math.max(1, Math.round(sr * 0.001))
  return channels.map((c) => {
    const out = c.slice(Math.min(at, Math.max(0, c.length - 1)))
    for (let i = 0; i < Math.min(fade, out.length); i++) out[i] *= i / fade
    return out
  })
}

/**
 * The sample up to the loop's end with the crossfade baked in: over the last `xfade` samples before `end` the audio
 * fades into the copy of what comes before `start`, so the jump from end to start lands on the same waveform. With
 * `gainEnd` the loop is first brought up along its length to that factor at its end (a fading part made even).
 */
export function bakeLoop(x: Float32Array, p: LoopPoints): Float32Array {
  const out = x.slice(0, p.end)
  const g = p.gainEnd ?? 1
  // a geometric ramp: a sound fades exponentially, so this keeps it level all along the loop (the factor is measured
  // between the windows at the loop's start and end, so it reaches `gainEnd` one window before the end)
  if (g !== 1) {
    const span = Math.max(1, p.end - p.xfade - p.start)
    for (let i = p.start; i < p.end; i++) out[i] *= g ** ((i - p.start) / span)
  }
  for (let i = 0; i < p.xfade; i++) {
    const k = (i + 1) / p.xfade
    // equal-power: the two parts are correlated but not identical
    const g1 = Math.cos((k * Math.PI) / 2)
    const g2 = Math.sin((k * Math.PI) / 2)
    const j = p.end - p.xfade + i
    out[j] = out[j] * g1 + x[p.start - p.xfade + i] * g2
  }
  return out
}

// ---- cutting any audio into pieces ("Slice into pads") ----

/** A piece of an audio, in seconds from its start. */
export interface Slice { start: number; dur: number }

/**
 * Where the hits of an audio start, in seconds (sorted): the moments its level jumps. The level is measured in 10 ms
 * windows every 5 ms; a window louder than the two last ones that do not overlap it by more than a threshold (10 dB
 * at sensitivity 0, 2 dB at 1; 6 dB at the default 0.5) and above a gate (36 dB under the loudest window) starts a
 * hit, found then to the sample in the audio itself (the first sample clearly above what was sounding before, 1 ms
 * early). Hits closer than
 * `minGapSec` to the one before are one hit. A sound already playing at the very start counts as a hit at 0.
 */
export function detectOnsets(x: Float32Array, sr: number, o: { minGapSec?: number; sensitivity?: number } = {}): number[] {
  const hop = Math.max(1, Math.round(sr * 0.005))
  const win = hop * 2
  if (x.length < win) return []
  const frames = Math.floor((x.length - win) / hop) + 1
  const env = new Float64Array(frames)
  for (let f = 0; f < frames; f++) {
    let s = 0
    const a = f * hop
    for (let i = a; i < a + win; i++) s += x[i] * x[i]
    env[f] = Math.sqrt(s / win)
  }
  let top = 0
  for (const e of env) if (e > top) top = e
  if (top <= 1e-9) return []
  const gate = top * 10 ** (-36 / 20)
  const sens = Math.max(0, Math.min(1, o.sensitivity ?? 0.5))
  const jump = 10 ** ((10 - 8 * sens) / 20)
  const minGap = Math.max(1, Math.round((o.minGapSec ?? 0.05) * sr))
  const out: number[] = []
  let last = -Infinity
  for (let f = 0; f < frames; f++) {
    if (env[f] < gate) continue
    // the windows that end where this one starts (a window half over the hit would hide its jump)
    const before = Math.max(f > 1 ? env[f - 2] : 0, f > 2 ? env[f - 3] : 0)
    if (env[f] < before * jump) continue
    // to the sample: the first one clearly above the level before, from where the hit can have started
    const a = Math.max(0, (f - 2) * hop)
    const b = Math.min(x.length, f * hop + win)
    let peak = 0
    for (let i = a; i < b; i++) { const v = Math.abs(x[i]); if (v > peak) peak = v }
    const th = Math.max(peak * 0.3, before * Math.SQRT2 * 1.5)
    let at = a
    while (at < b && Math.abs(x[at]) < th) at++
    // a sound already playing in the first few ms: a hit at 0
    at = at <= hop ? 0 : at - Math.round(sr * 0.001)
    if (at - last < minGap) continue
    out.push(at / sr)
    last = at
  }
  return out
}

/** Pieces from their starts (seconds, any order) over an audio of `durSec`: each lasts to the next start. */
export function slicesFromStarts(starts: readonly number[], durSec: number): Slice[] {
  const s = [...new Set(starts.filter((x) => x >= 0 && x < durSec - 1e-6).map((x) => Math.round(x * 1e6) / 1e6))].sort((a, b) => a - b)
  return s.map((start, i) => ({ start, dur: (i + 1 < s.length ? s[i + 1] : durSec) - start }))
}

/**
 * Pieces of `stepSec` each over an audio of `durSec`, the first grid line at `firstSec` (where the timeline's grid
 * falls in it): [0, first), [first, first + step)… A piece shorter than a quarter of the step (10 ms at most) at either
 * end is joined to its neighbour.
 */
export function gridSlices(durSec: number, stepSec: number, firstSec = 0): Slice[] {
  if (!(durSec > 0) || !(stepSec > 0)) return []
  const tiny = Math.min(0.01, stepSec / 4)
  const starts = [0]
  for (let t = ((firstSec % stepSec) + stepSec) % stepSec; t < durSec - tiny; t += stepSec) {
    if (t - starts[starts.length - 1] >= tiny) starts.push(t)
  }
  return slicesFromStarts(starts, durSec)
}
