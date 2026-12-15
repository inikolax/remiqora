import { TPQ } from './score/types'
import { ECHO_TICKS, SYNTHS, meterInfo, previousPitch, secPerTick } from './samplerProject'
import type { Hit, KitPad, MeterId, NoteEvent, SamplerProject, Shaping, SynthPresetId, Track } from './samplerProject'
import { bakeLoop, findHoldLoop, loopRate, monoMix, noteRate, onsetIndex, pickZone } from './samplerMath'
import type { Zone } from './samplerMath'
import { dbToGain, limitToCeiling } from './samplerAudio'

/**
 * The Sampler's player: a plain description of tracks (notes or hits, a sound with its audio ready, shaping, gain,
 * pan) played into a destination node it is given, on any BaseAudioContext. The core is `scheduleSpan`: "these
 * tracks from tick t0 to t1, tick t0 at audio time T". A live transport calls it a little ahead of the clock
 * (timelineEngine.ts); an offline render calls it once for the whole song. Nothing here knows the page or a store.
 *
 * The graph: per track a strip (voices -> tone filter -> volume -> pan -> master, with sends to the track's echo
 * and to one shared reverb), the master through a safety limiter to the destination.
 */

// ---- the description ----

/** A sound with its audio decoded. */
export type ResolvedSound =
  | { type: 'synth'; preset: SynthPresetId }
  /** `slicer`: one audio cut into pieces (a zone per note, played as recorded: see slicePiece). */
  | { type: 'sample'; buffer: AudioBuffer; zones: Zone[]; slicer?: boolean }
  | { type: 'kit'; buffer: AudioBuffer; pads: KitPad[]; slicer?: boolean }
  | { type: 'synthKit' }

export interface MixLoop { buffer: AudioBuffer; bpm: number; bars: number; beatsPerBar: number; fromBar: number; toBar: number }

export interface MixTrack {
  id: string
  /** Linear, mute and solo already applied (0 = silent). */
  gain: number
  pan: number
  shaping: Shaping | null
  /** Null while its audio loads (the track is silent for that while). */
  sound: ResolvedSound | null
  notes: readonly NoteEvent[]
  hits: readonly Hit[]
  /** Per pad, linear. */
  padGains: readonly number[]
  loop: MixLoop | null
}

export interface MixDesc {
  tempo: number
  meter: MeterId
  /** Linear. */
  master: number
  tracks: MixTrack[]
}

/** What a sound reference turns into when its audio is there. */
export interface SoundResolver {
  instrument(t: Track & { kind: 'instrument' }): ResolvedSound | null
  drums(t: Track & { kind: 'drums' }): ResolvedSound | null
  loop(url: string): AudioBuffer | null
}

/** A project as the player takes it: solo and mute folded into each track's gain. */
export function describeMix(p: SamplerProject, r: SoundResolver, only?: string): MixDesc {
  const anySolo = p.tracks.some((t) => t.solo)
  const tracks: MixTrack[] = p.tracks.map((t) => {
    const audible = only ? t.id === only : anySolo ? t.solo : !t.mute
    const base: MixTrack = {
      id: t.id, gain: audible ? dbToGain(t.volume) : 0, pan: t.pan, shaping: null, sound: null, notes: [], hits: [], padGains: [], loop: null,
    }
    if (t.kind === 'instrument') return { ...base, shaping: t.shaping, sound: r.instrument(t), notes: t.notes }
    if (t.kind === 'drums') return { ...base, shaping: t.shaping, sound: r.drums(t), hits: t.hits, padGains: t.padGains.map(dbToGain) }
    const buf = t.loop ? r.loop(t.loop.url) : null
    return { ...base, loop: t.loop && buf ? { buffer: buf, bpm: t.loop.bpm, bars: t.loop.bars, beatsPerBar: t.loop.beatsPerBar, fromBar: t.fromBar, toBar: t.toBar } : null }
  })
  return { tempo: p.tempo, meter: p.meter, master: dbToGain(p.master), tracks }
}

// ---- shared pieces per context ----

const noiseCache = new WeakMap<BaseAudioContext, AudioBuffer>()
function noiseBuffer(ctx: BaseAudioContext): AudioBuffer {
  let b = noiseCache.get(ctx)
  if (!b) {
    b = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate)
    const d = b.getChannelData(0)
    let s = 12345
    for (let i = 0; i < d.length; i++) { s = (s * 1664525 + 1013904223) >>> 0; d[i] = s / 2 ** 31 - 1 }
    noiseCache.set(ctx, b)
  }
  return b
}

/** A room made in code: 2.4 s of stereo noise decaying, its highs dying faster than its lows (a one-pole low-pass
 *  closing along the tail), a short pre-delay. Seeded, so a render sounds the same every time. */
function impulseResponse(ctx: BaseAudioContext): AudioBuffer {
  const sr = ctx.sampleRate
  const len = Math.round(sr * 2.4)
  const ir = ctx.createBuffer(2, len, sr)
  const pre = Math.round(sr * 0.012)
  for (let c = 0; c < 2; c++) {
    const d = ir.getChannelData(c)
    let s = 977 + c * 7919
    let lp = 0
    for (let i = pre; i < len; i++) {
      s = (s * 1664525 + 1013904223) >>> 0
      const t = (i - pre) / sr
      const k = Math.min(0.95, 0.15 + t * 0.6)
      lp = lp * k + (s / 2 ** 31 - 1) * (1 - k)
      d[i] = lp * Math.exp(-t * 2.9) * (1 + (1 - k) * 2)
    }
  }
  return ir
}

// ---- the graph ----

interface Strip {
  input: GainNode
  filter: BiquadFilterNode
  vol: GainNode
  pan: StereoPannerNode
  echoSend: GainNode
  delay: DelayNode
  feedback: GainNode
  spaceSend: GainNode
}

/** Low-pass 0..1 as a frequency: 150 Hz .. 20 kHz on a log scale. */
export const cutoffHz = (v: number): number => 150 * (20000 / 150) ** Math.max(0, Math.min(1, v))

export class MixGraph {
  readonly ctx: BaseAudioContext
  readonly master: GainNode
  /** Live only: the master's level for a meter. */
  readonly analyser: AnalyserNode | null
  /** The metronome's clicks go here (past the tracks, before the master). */
  readonly clicks: GainNode
  private limiter: DynamicsCompressorNode
  private reverbIn: GainNode
  private strips = new Map<string, Strip>()
  private synced = false

  constructor(ctx: BaseAudioContext, dest: AudioNode, o: { meter?: boolean } = {}) {
    this.ctx = ctx
    this.master = ctx.createGain()
    // a safety limiter just under full scale: it only acts on a peak the mix would otherwise clip
    this.limiter = ctx.createDynamicsCompressor()
    this.limiter.threshold.value = -1.5
    this.limiter.knee.value = 0
    this.limiter.ratio.value = 20
    this.limiter.attack.value = 0.002
    this.limiter.release.value = 0.12
    this.master.connect(this.limiter).connect(dest)
    this.analyser = o.meter ? ctx.createAnalyser() : null
    if (this.analyser) { this.analyser.fftSize = 1024; this.limiter.connect(this.analyser) }
    this.clicks = ctx.createGain()
    this.clicks.connect(this.master)
    this.reverbIn = ctx.createGain()
    const conv = ctx.createConvolver()
    conv.buffer = impulseResponse(ctx)
    const wet = ctx.createGain()
    wet.gain.value = 0.7
    this.reverbIn.connect(conv).connect(wet).connect(this.master)
  }

  strip(id: string): GainNode | null {
    return this.strips.get(id)?.input ?? null
  }

  private makeStrip(): Strip {
    const ctx = this.ctx
    const s: Strip = {
      input: ctx.createGain(), filter: ctx.createBiquadFilter(), vol: ctx.createGain(), pan: ctx.createStereoPanner(),
      echoSend: ctx.createGain(), delay: ctx.createDelay(2), feedback: ctx.createGain(), spaceSend: ctx.createGain(),
    }
    s.filter.type = 'lowpass'
    s.input.connect(s.filter).connect(s.vol).connect(s.pan).connect(this.master)
    // the echo: fed after the volume (a muted track's echo goes silent too), into the pan so it sits with the track
    s.vol.connect(s.echoSend).connect(s.delay)
    s.delay.connect(s.feedback).connect(s.delay)
    s.delay.connect(s.pan)
    s.vol.connect(s.spaceSend).connect(this.reverbIn)
    return s
  }

  /** Brings the strips in line with the description: new tracks get one, gone ones are taken down, the rest follow
   *  their volume, pan and shaping (smoothly: a change during playback does not click). */
  sync(desc: MixDesc): void {
    const now = this.ctx.currentTime
    let fresh = false
    const set = (p: AudioParam, v: number): void => {
      // a new strip starts at its values; a change to a live one glides there
      if (fresh) { p.value = v; return }
      if (Math.abs(p.value - v) < 1e-6) return
      p.setTargetAtTime(v, now, 0.015)
    }
    fresh = !this.synced
    set(this.master.gain, desc.master)
    this.synced = true
    const seen = new Set<string>()
    for (const t of desc.tracks) {
      seen.add(t.id)
      let s = this.strips.get(t.id)
      fresh = !s
      if (!s) { s = this.makeStrip(); this.strips.set(t.id, s) }
      const sh = t.shaping
      set(s.vol.gain, t.gain)
      set(s.pan.pan, Math.max(-1, Math.min(1, t.pan)))
      set(s.filter.frequency, cutoffHz(sh?.cutoff ?? 1))
      set(s.filter.Q, 0.5 + (sh?.resonance ?? 0) * 11)
      set(s.echoSend.gain, (sh?.echo ?? 0) * 0.7)
      set(s.feedback.gain, 0.2 + (sh?.echo ?? 0) * 0.35)
      set(s.delay.delayTime, Math.min(2, ECHO_TICKS[sh?.echoTime ?? '1/8'] * secPerTick(desc.tempo)))
      set(s.spaceSend.gain, (sh?.space ?? 0) * 0.9)
    }
    for (const [id, s] of this.strips) {
      if (seen.has(id)) continue
      s.vol.gain.setTargetAtTime(0, now, 0.02)
      const gone = s
      setTimeout(() => { for (const n of Object.values(gone)) (n as AudioNode).disconnect() }, 3000)
      this.strips.delete(id)
    }
  }

  dispose(): void {
    for (const s of this.strips.values()) for (const n of Object.values(s)) (n as AudioNode).disconnect()
    this.strips.clear()
    this.master.disconnect()
    this.limiter.disconnect()
    this.analyser?.disconnect()
  }
}

// ---- voices ----

/** One scheduled sound: its sources, its gain (to fade it on a stop) and when it ends on the audio clock. */
export interface Voice { nodes: AudioScheduledSourceNode[]; gain: GainNode; end: number }

const mtof = (m: number): number => 440 * 2 ** ((m - 69) / 12)
/** A sample at full scale played at a mid velocity sits near the synths' loudness. */
const SAMPLE_LEVEL = 0.42
const SYNTH_LEVEL = 0.32
const velGain = (vel: number): number => 0.2 + 0.8 * Math.max(1, Math.min(127, vel)) / 127

/** A gain envelope: up over `attack`, held to the note's end, then a release; returns when it has died away. */
function envelope(g: GainNode, peak: number, when: number, held: number, attack: number, release: number, sustain = 1, decay = 0): number {
  const att = Math.max(0.002, Math.min(attack, held * 0.9))
  const level = peak * Math.min(1, att / Math.max(0.002, attack))
  const p = g.gain
  p.setValueAtTime(0, when)
  p.linearRampToValueAtTime(level, when + att)
  const noteEnd = when + Math.max(held, att + 0.005)
  if (sustain < 1 && decay > 0) p.setTargetAtTime(level * sustain, when + att, decay / 3)
  p.setTargetAtTime(0, noteEnd, Math.max(0.005, release / 4))
  return noteEnd + release
}

// ---- where a piece of a sound file really starts ----

// Older kits and instruments were saved with the engine's leading silence in each piece (a kick 21 ms, a clap 64 ms
// late): the onset of each piece is found once per buffer and playback starts there (samplerMath.onsetIndex).
const onsetCache = new WeakMap<AudioBuffer, Map<string, number>>()
/** Seconds to skip at the start of the piece [start, start + dur) of a buffer: its leading silence. */
export function onsetSkip(buf: AudioBuffer, start: number, dur: number): number {
  let m = onsetCache.get(buf)
  if (!m) { m = new Map(); onsetCache.set(buf, m) }
  const key = `${start}:${dur}`
  const have = m.get(key)
  if (have != null) return have
  const sr = buf.sampleRate
  const a = Math.max(0, Math.min(buf.length, Math.round(start * sr)))
  const n = Math.max(0, Math.min(buf.length - a, Math.round(dur * sr)))
  let skip = 0
  if (n > 0) {
    const chans: Float32Array[] = []
    for (let c = 0; c < buf.numberOfChannels; c++) chans.push(buf.getChannelData(c).subarray(a, a + n))
    // never more than half the piece: a piece that is mostly a slow swell keeps its swell
    skip = Math.min(onsetIndex(monoMix(chans), sr), Math.floor(n / 2)) / sr
  }
  m.set(key, skip)
  return skip
}
/** A zone moved to where its note really starts. */
function tightZone(buf: AudioBuffer, z: Zone): Zone {
  const skip = onsetSkip(buf, z.start, z.dur)
  return skip > 0 ? { root: z.root, start: z.start + skip, dur: z.dur - skip } : z
}

// ---- holding a long note ----

type Held = { buffer: AudioBuffer; start: number; end: number; root: number }
// the loop of each zone of a sample, found and baked once (null: that zone cannot hold)
const holdCache = new WeakMap<AudioBuffer, Map<number, Held | null>>()
function ownHold(buf: AudioBuffer, zones: readonly Zone[], zi: number): Held | null {
  let m = holdCache.get(buf)
  if (!m) { m = new Map(); holdCache.set(buf, m) }
  if (m.has(zi)) return m.get(zi) ?? null
  const zone = tightZone(buf, zones[zi])
  const sr = buf.sampleRate
  const a = Math.round(zone.start * sr)
  const n = Math.min(buf.length - a, Math.round(zone.dur * sr))
  let r: Held | null = null
  if (n > 0) {
    const chans: Float32Array[] = []
    for (let c = 0; c < buf.numberOfChannels; c++) chans.push(buf.getChannelData(c).subarray(a, a + n))
    const lp = findHoldLoop(monoMix(chans), sr, zone.root)
    if (lp) {
      const out = new AudioBuffer({ numberOfChannels: buf.numberOfChannels, length: lp.end, sampleRate: sr })
      chans.forEach((ch, c) => out.getChannelData(c).set(bakeLoop(ch, lp)))
      r = { buffer: out, start: lp.start / sr, end: lp.end / sr, root: zone.root }
    }
  }
  m.set(zi, r)
  return r
}

/** How far (semitones) a zone that cannot hold borrows the loop of a neighbour that can, repitched. */
const HOLD_BORROW = 7

/** The loop a note of zone `zi` holds with: its own, else the nearest zone's within 7 semitones (repitched), or null. */
function heldZone(buf: AudioBuffer, zones: readonly Zone[], zi: number): Held | null {
  const own = ownHold(buf, zones, zi)
  if (own) return own
  const near = zones.map((z, i) => ({ i, d: Math.abs(z.root - zones[zi].root) })).filter((x) => x.i !== zi && x.d <= HOLD_BORROW).sort((a, b) => a.d - b.d)
  for (const x of near) {
    const h = ownHold(buf, zones, x.i)
    if (h) return h
  }
  return null
}

/** Which notes "Hold long notes" can hold on this sample: every zone, only some, or none. */
export function holdCoverage(buf: AudioBuffer, zones: readonly Zone[]): 'all' | 'some' | 'none' {
  if (!zones.length) return 'none'
  const n = zones.filter((_, i) => !!heldZone(buf, zones, i)).length
  return n === zones.length ? 'all' : n ? 'some' : 'none'
}

/** Whether "Hold long notes" can work on this sample at all (some zone can hold). */
export function canHold(buf: AudioBuffer, zones: readonly Zone[]): boolean {
  return holdCoverage(buf, zones) !== 'none'
}

function sampleVoice(ctx: BaseAudioContext, out: AudioNode, s: { buffer: AudioBuffer; zones: Zone[] }, pitch: number, when: number, held: number, vel: number, sh: Shaping, from: number | null): Voice | null {
  const zi = pickZone(s.zones.map((z) => z.root), pitch)
  if (zi < 0) return null
  const zone = tightZone(s.buffer, s.zones[zi])
  const hold = sh.hold ? heldZone(s.buffer, s.zones, zi) : null
  // a borrowed loop plays at its own zone's root
  const root = hold ? hold.root : zone.root
  const rate = noteRate(pitch, root)
  const src = ctx.createBufferSource()
  const g = ctx.createGain()
  const peak = SAMPLE_LEVEL * velGain(vel)
  let end: number
  if (hold) {
    src.buffer = hold.buffer
    src.loop = true
    src.loopStart = hold.start
    src.loopEnd = hold.end
    end = envelope(g, peak, when, held, sh.attack, sh.release)
    src.start(when, 0)
  } else {
    src.buffer = s.buffer
    const natural = Math.max(0.01, Math.min(zone.dur, s.buffer.duration - zone.start)) / rate
    end = Math.min(envelope(g, peak, when, held, sh.attack, sh.release), when + natural)
    src.start(when, zone.start, natural * rate)
  }
  if (from != null && sh.glide > 0) {
    src.playbackRate.setValueAtTime(noteRate(from, root), when)
    src.playbackRate.linearRampToValueAtTime(rate, when + sh.glide)
  } else src.playbackRate.value = rate
  src.connect(g).connect(out)
  src.stop(end + 0.02)
  return { nodes: [src], gain: g, end }
}

function synthVoice(ctx: BaseAudioContext, out: AudioNode, preset: SynthPresetId, pitch: number, when: number, held: number, vel: number, sh: Shaping, from: number | null): Voice {
  const p = SYNTHS[preset]
  const f = mtof(pitch)
  const g = ctx.createGain()
  const filter = ctx.createBiquadFilter()
  filter.type = 'lowpass'
  filter.Q.value = 0.7
  const base = Math.min(18000, f * p.cutoffMul)
  // the filter opens at the strike and settles: a piano's brightness fading with the note
  filter.frequency.setValueAtTime(Math.min(18000, base * (1 + p.filterEnv)), when)
  filter.frequency.setTargetAtTime(base, when + 0.005, Math.max(0.02, p.decay / 3))
  filter.connect(g).connect(out)
  // a piano's higher keys die faster
  const decay = preset === 'piano' ? p.decay * Math.max(0.35, 1 - (pitch - 60) * 0.02) : p.decay
  const end = envelope(g, SYNTH_LEVEL * p.level * velGain(vel), when, held, sh.attack, sh.release, p.sustain, decay)
  // the main oscillator stays on the note; the second one is detuned symmetrically (two voices at +d and -d, each at
  // half its level), so the heard pitch does not move with "Detune"
  const o1 = ctx.createOscillator()
  o1.type = sh.wave
  const k2 = 2 ** p.oct2
  const m2 = ctx.createGain()
  const spread = sh.detune > 0 ? [sh.detune, -sh.detune] : [0]
  m2.gain.value = p.mix2 / spread.length
  const added = spread.map((d) => { const o = ctx.createOscillator(); o.type = p.wave2; o.detune.value = d; return o })
  for (const [o, k] of [[o1, 1] as const, ...added.map((o) => [o, k2] as const)]) {
    if (from != null && sh.glide > 0) {
      o.frequency.setValueAtTime(mtof(from) * k, when)
      o.frequency.exponentialRampToValueAtTime(f * k, when + sh.glide)
    } else o.frequency.setValueAtTime(f * k, when)
    o.start(when)
    o.stop(end + 0.02)
  }
  o1.connect(filter)
  m2.connect(filter)
  for (const o of added) o.connect(m2)
  return { nodes: [o1, ...added], gain: g, end }
}

/** The built-in kit, made in code: a sine sweep kick, noise snares and hats, a clap of three bursts, a tom, a rim, a
 *  crash. `tune` is a frequency ratio (the track's octave and fine tune). */
function synthHit(ctx: BaseAudioContext, out: AudioNode, pad: number, when: number, level: number, tune: number): Voice {
  const g = ctx.createGain()
  g.connect(out)
  const nodes: AudioScheduledSourceNode[] = []
  const tone = (type: OscillatorType, f0: number, f1: number, sweep: number, decay: number, amp: number): void => {
    const o = ctx.createOscillator()
    const og = ctx.createGain()
    o.type = type
    o.frequency.setValueAtTime(f0 * tune, when)
    o.frequency.exponentialRampToValueAtTime(Math.max(20, f1 * tune), when + sweep)
    og.gain.setValueAtTime(amp, when)
    og.gain.exponentialRampToValueAtTime(0.0001, when + decay)
    o.connect(og).connect(g)
    o.start(when)
    o.stop(when + decay + 0.02)
    nodes.push(o)
  }
  const noise = (type: BiquadFilterType, freq: number, q: number, decay: number, amp: number, at = 0): void => {
    const n = ctx.createBufferSource()
    n.buffer = noiseBuffer(ctx)
    n.loop = true
    const f = ctx.createBiquadFilter()
    f.type = type
    f.frequency.value = Math.min(18000, freq * tune)
    f.Q.value = q
    const ng = ctx.createGain()
    ng.gain.setValueAtTime(0.0001, when + at)
    ng.gain.exponentialRampToValueAtTime(amp, when + at + 0.002)
    ng.gain.exponentialRampToValueAtTime(0.0001, when + at + decay)
    n.connect(f).connect(ng).connect(g)
    n.start(when + at)
    n.stop(when + at + decay + 0.02)
    nodes.push(n)
  }
  let end = when + 0.5
  switch (pad) {
    case 0: tone('sine', 150, 45, 0.12, 0.45, 1); end = when + 0.47; break
    case 1: noise('highpass', 1000, 0.7, 0.2, 0.55); tone('triangle', 185, 160, 0.05, 0.12, 0.5); end = when + 0.22; break
    case 2: noise('highpass', 7000, 0.7, 0.05, 0.35); end = when + 0.07; break
    case 3: noise('highpass', 6500, 0.7, 0.38, 0.3); end = when + 0.4; break
    case 4: for (const at of [0, 0.011, 0.022]) noise('bandpass', 1200, 1.4, at < 0.02 ? 0.01 : 0.18, 0.7, at); end = when + 0.22; break
    case 5: tone('sine', 140, 85, 0.25, 0.45, 0.85); end = when + 0.47; break
    case 6: tone('triangle', 1700, 1500, 0.02, 0.04, 0.6); noise('bandpass', 3000, 2, 0.03, 0.3); end = when + 0.06; break
    default: noise('highpass', 4500, 0.5, 1.3, 0.3); end = when + 1.32
  }
  g.gain.value = level
  return { nodes, gain: g, end }
}

// ---- a sliced audio (a slicer instrument or a kit cut from a loop) ----

/** A piece of a sliced audio plays at the level it was recorded (a slice is never normalised on its own). */
const SLICE_LEVEL = 1
/** Seconds a piece fades in and out over. The pieces lie back to back in one file, so a piece fading out reads on
 *  into the next one while that one fades in: the two linear ramps add up to the recording itself, with no dip. */
export const SLICE_XFADE = 0.002

/**
 * One piece [start, start + dur) of a sliced audio, held `held` seconds (at most the piece), at `rate` (1 = as
 * recorded). No onset trimming, no sustain loop: the piece is played where it was cut, so the pieces put back on
 * their places replay the original.
 */
function slicePiece(ctx: BaseAudioContext, out: AudioNode, buffer: AudioBuffer, start: number, dur: number, when: number, held: number, peak: number, rate: number): Voice {
  const len = Math.max(SLICE_XFADE, Math.min(held, dur / rate))
  const src = ctx.createBufferSource()
  src.buffer = buffer
  src.playbackRate.value = rate
  const g = ctx.createGain()
  g.gain.setValueAtTime(0, when)
  g.gain.linearRampToValueAtTime(peak, when + SLICE_XFADE)
  g.gain.setValueAtTime(peak, when + len)
  g.gain.linearRampToValueAtTime(0, when + len + SLICE_XFADE)
  const end = when + len + SLICE_XFADE
  src.connect(g).connect(out)
  src.start(when, Math.max(0, start))
  src.stop(end + 0.005)
  return { nodes: [src], gain: g, end }
}

function kitHit(ctx: BaseAudioContext, out: AudioNode, s: { buffer: AudioBuffer; pads: KitPad[] }, pad: number, when: number, level: number, tune: number): Voice | null {
  const p = s.pads[pad]
  if (!p) return null
  const src = ctx.createBufferSource()
  src.buffer = s.buffer
  src.playbackRate.value = tune
  const g = ctx.createGain()
  g.gain.setValueAtTime(0, when)
  g.gain.linearRampToValueAtTime(level, when + 0.001)
  src.connect(g).connect(out)
  // from the hit's real start: an older kit kept the engine's leading silence in each pad
  const skip = onsetSkip(s.buffer, p.start, p.dur)
  const dur = (p.dur - skip) / tune
  src.start(when, p.start + skip, p.dur - skip)
  src.stop(when + dur + 0.02)
  return { nodes: [src], gain: g, end: when + dur }
}

/** A note of a track at `when`, held `held` seconds. */
export function playNote(ctx: BaseAudioContext, out: AudioNode, t: Pick<MixTrack, 'sound' | 'shaping'>, pitch: number, when: number, held: number, vel: number, from: number | null = null): Voice | null {
  const sh = t.shaping
  if (!t.sound || !sh) return null
  const shift = sh.octave * 12 + sh.fine / 100
  const p = pitch + shift
  const f = from != null ? from + shift : null
  if (t.sound.type === 'synth') return synthVoice(ctx, out, t.sound.preset, p, when, held, vel, sh, f)
  if (t.sound.type === 'sample' && t.sound.slicer) {
    // a slicer: each note plays exactly its own piece (no neighbour's piece stretched to it), at the recorded pitch;
    // the octave and fine tune move the whole of it
    const zone = t.sound.zones.find((z) => z.root === Math.round(pitch))
    return zone ? slicePiece(ctx, out, t.sound.buffer, zone.start, zone.dur, when, held, SLICE_LEVEL * velGain(vel), 2 ** (shift / 12)) : null
  }
  if (t.sound.type === 'sample') return sampleVoice(ctx, out, t.sound, p, when, held, vel, sh, f)
  return null
}

/** A drum hit of a track at `when`. */
export function playHit(ctx: BaseAudioContext, out: AudioNode, t: Pick<MixTrack, 'sound' | 'shaping' | 'padGains'>, pad: number, when: number, vel: number): Voice | null {
  const sh = t.shaping
  if (!t.sound || !sh) return null
  const tune = 2 ** ((sh.octave * 12 + sh.fine / 100) / 12)
  const level = 0.6 * velGain(vel) * (t.padGains[pad] ?? 1)
  if (t.sound.type === 'synthKit') return synthHit(ctx, out, pad, when, level, tune)
  if (t.sound.type === 'kit' && t.sound.slicer) {
    // a kit cut from a loop: the piece as recorded, its whole length (the next hit takes over where it was cut)
    const p = t.sound.pads[pad]
    return p ? slicePiece(ctx, out, t.sound.buffer, p.start, p.dur, when, p.dur / tune, SLICE_LEVEL * velGain(vel) * (t.padGains[pad] ?? 1), tune) : null
  }
  if (t.sound.type === 'kit') return kitHit(ctx, out, t.sound, pad, when, level, tune)
  return null
}

// ---- the core: a span of the song ----

export interface SpanOptions {
  fromTick: number
  /** Exclusive: notes and hits starting before it are scheduled. */
  toTick: number
  /** The audio time at which `fromTick` sounds. */
  at: number
  /** Notes held past this tick are cut there (the end of a looped range or of the song). */
  cutTick?: number
  /** Playback starts or jumps here: a loop already under way at `fromTick` is entered mid-pass. */
  entering?: boolean
}

/**
 * Schedules everything that starts in [fromTick, toTick) into the graph's strips, `fromTick` at audio time `at`;
 * returns the voices (to stop them early). Loop tracks: each pass of the loop that starts in the span, plus, when
 * `entering`, the rest of the pass already under way.
 */
export function scheduleSpan(graph: MixGraph, desc: MixDesc, o: SpanOptions): Voice[] {
  const ctx = graph.ctx
  const spt = secPerTick(desc.tempo)
  const cut = o.cutTick ?? Infinity
  const at = (tick: number): number => o.at + (tick - o.fromTick) * spt
  const voices: Voice[] = []
  const push = (v: Voice | null): void => { if (v) voices.push(v) }
  for (const t of desc.tracks) {
    const out = graph.strip(t.id)
    if (!out || t.gain <= 0) continue
    if (t.notes.length && t.sound && t.shaping) {
      const glide = t.shaping.glide > 0
      for (const n of t.notes) {
        if (n.start < o.fromTick || n.start >= o.toTick || n.start >= cut) continue
        const end = Math.min(n.start + n.dur, cut)
        push(playNote(ctx, out, t, n.pitch, at(n.start), (end - n.start) * spt, n.vel, glide ? previousPitch(t.notes, n) : null))
      }
    }
    if (t.hits.length && t.sound) {
      for (const h of t.hits) {
        if (h.start < o.fromTick || h.start >= o.toTick || h.start >= cut) continue
        push(playHit(ctx, out, t, h.pad, at(h.start), h.vel))
      }
    }
    if (t.loop) voices.push(...scheduleLoop(ctx, out, t.loop, desc, o, at, spt))
  }
  return voices
}

function scheduleLoop(ctx: BaseAudioContext, out: AudioNode, l: MixLoop, desc: MixDesc, o: SpanOptions, at: (tick: number) => number, spt: number): Voice[] {
  const tpb = meterInfo(desc.meter).ticksPerBar
  const a = l.fromBar * tpb
  const b = Math.min(l.toBar * tpb, o.cutTick ?? Infinity)
  const pass = Math.max(1, Math.round(l.bars * l.beatsPerBar * TPQ))
  const rate = loopRate(desc.tempo, l.bpm)
  const voices: Voice[] = []
  if (b <= a) return voices
  const piece = (s: number, from: number): void => {
    const e = Math.min(s + pass, b)
    if (e <= from) return
    const offset = (from - s) * spt * rate
    if (offset >= l.buffer.duration) return
    const when = at(from)
    const dur = (e - from) * spt
    const src = ctx.createBufferSource()
    src.buffer = l.buffer
    src.playbackRate.value = rate
    const g = ctx.createGain()
    // 3 ms fades at both ends against clicks at the seams
    const fade = Math.min(0.003, dur / 4)
    g.gain.setValueAtTime(0, when)
    g.gain.linearRampToValueAtTime(1, when + fade)
    g.gain.setValueAtTime(1, when + dur - fade)
    g.gain.linearRampToValueAtTime(0, when + dur)
    src.connect(g).connect(out)
    src.start(when, offset)
    src.stop(when + dur + 0.005)
    voices.push({ nodes: [src], gain: g, end: when + dur })
  }
  // the passes starting in the span
  const k0 = Math.max(0, Math.ceil((o.fromTick - a) / pass - 1e-9))
  for (let k = k0; a + k * pass < Math.min(o.toTick, b); k++) piece(a + k * pass, a + k * pass)
  // the pass already under way where playback enters
  if (o.entering && o.fromTick > a && o.fromTick < b) {
    const s = a + Math.floor((o.fromTick - a) / pass) * pass
    if (s < o.fromTick) piece(s, o.fromTick)
  }
  return voices
}

/** Fades voices out now and stops them (a stop, or a jump). */
export function silence(ctx: BaseAudioContext, voices: readonly Voice[]): void {
  const now = ctx.currentTime
  for (const v of voices) {
    if (v.end < now) continue
    try {
      v.gain.gain.cancelScheduledValues(now)
      v.gain.gain.setTargetAtTime(0, now, 0.01)
    } catch { /* already gone */ }
    for (const n of v.nodes) { try { n.stop(now + 0.06) } catch { /* not started or ended */ } }
  }
}

/** Lets a held voice go now through a release of `release` seconds (a key let go). */
export function releaseVoice(ctx: BaseAudioContext, v: Voice, release: number): void {
  const now = ctx.currentTime
  if (v.end < now) return
  const r = Math.max(0.02, release)
  try {
    const p = v.gain.gain
    p.cancelScheduledValues(now)
    p.setValueAtTime(p.value, now)
    p.setTargetAtTime(0, now, r / 4)
  } catch { /* already gone */ }
  for (const n of v.nodes) { try { n.stop(now + r + 0.05) } catch { /* not started or ended */ } }
  v.end = now + r
}

/** A metronome click at `when`. */
export function click(graph: MixGraph, when: number, accent: boolean): void {
  const ctx = graph.ctx
  const o = ctx.createOscillator()
  const g = ctx.createGain()
  o.frequency.value = accent ? 1500 : 1000
  g.gain.setValueAtTime(0.0001, when)
  g.gain.exponentialRampToValueAtTime(accent ? 0.3 : 0.18, when + 0.002)
  g.gain.exponentialRampToValueAtTime(0.0001, when + 0.04)
  o.connect(g).connect(graph.clicks)
  o.start(when)
  o.stop(when + 0.05)
}

// ---- offline ----

export const RENDER_RATE = 44100
/** Seconds after the song for the last notes, the echoes and the room to die away. */
export const RENDER_TAIL = 2.5

/** The mix of `ticks` ticks rendered offline: 44.1 kHz stereo, turned down under -1 dBFS if a peak would pass it. */
export async function renderMix(desc: MixDesc, ticks: number): Promise<AudioBuffer> {
  const sec = ticks * secPerTick(desc.tempo) + RENDER_TAIL
  const ctx = new OfflineAudioContext(2, Math.ceil(sec * RENDER_RATE), RENDER_RATE)
  const graph = new MixGraph(ctx, ctx.destination)
  graph.sync(desc)
  scheduleSpan(graph, desc, { fromTick: 0, toTick: ticks, at: 0, cutTick: ticks, entering: true })
  const buf = await ctx.startRendering()
  limitToCeiling(buf)
  return buf
}
