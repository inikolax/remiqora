import { TPQ, chordTick, scoreTicks } from './score/types.ts'
import type { Score } from './score/types.ts'
import { parseChord } from './score/theory.ts'
import type { MidiFileInfo } from './score/midiFile.ts'
import type { Zone } from './samplerMath.ts'

/**
 * The Sampler's data: a small multi-track project (instrument tracks of polyphonic notes, drum tracks of pad hits,
 * loop tracks of a library loop over a bar range), as plain JSON with a version, so it can be kept in the browser
 * and later inside an Editor project as a note clip. Free of Vue and Web Audio: it runs in a plain Node test.
 *
 * Time is in ticks, 24 to the quarter (the Notes editor's TPQ), whatever the meter: 6/8 is 72 ticks a bar like 3/4,
 * only its beat (the eighth, 12 ticks) differs.
 */

export const PROJECT_VERSION = 1
export const MAX_TRACKS = 12
export const MAX_BARS = 256
export const MAX_PADS = 8

export type MeterId = '4/4' | '3/4' | '6/8'
export const METERS: readonly MeterId[] = ['4/4', '3/4', '6/8']

export interface MeterInfo {
  /** Quarter notes in a bar (what a loop's length and the tempo count). */
  quarters: number
  ticksPerBar: number
  /** The counted beat: a quarter, an eighth in 6/8. */
  ticksPerBeat: number
  beats: number
}

export function meterInfo(m: MeterId): MeterInfo {
  if (m === '3/4') return { quarters: 3, ticksPerBar: 3 * TPQ, ticksPerBeat: TPQ, beats: 3 }
  if (m === '6/8') return { quarters: 3, ticksPerBar: 3 * TPQ, ticksPerBeat: TPQ / 2, beats: 6 }
  return { quarters: 4, ticksPerBar: 4 * TPQ, ticksPerBeat: TPQ, beats: 4 }
}

/** The nearest meter the Sampler has for any other ([5, 4] and [7, 8] become 4/4). */
export function meterFrom(m: readonly [number, number] | undefined | null): MeterId {
  if (!m) return '4/4'
  if (m[0] === 3 && m[1] === 4) return '3/4'
  if ((m[0] === 6 || m[0] === 12 || m[0] === 9) && m[1] === 8) return '6/8'
  return '4/4'
}

/** Seconds in one tick at a tempo (quarters a minute). */
export const secPerTick = (tempo: number): number => 60 / (Math.max(1, tempo) * TPQ)

// ---- grid ----

export type GridId = '1/4' | '1/8' | '1/16' | '1/8T' | '1/16T'
export const GRIDS: readonly GridId[] = ['1/4', '1/8', '1/16', '1/8T', '1/16T']
export const GRID_TICKS: Record<GridId, number> = { '1/4': TPQ, '1/8': TPQ / 2, '1/16': TPQ / 4, '1/8T': TPQ / 3, '1/16T': TPQ / 6 }

/** The nearest grid line. */
export const snapTick = (tick: number, step: number): number => Math.max(0, Math.round(tick / step) * step)
/** The grid line at or before. */
export const snapFloor = (tick: number, step: number): number => Math.max(0, Math.floor(tick / step + 1e-9) * step)

// ---- sounds ----

export type SynthPresetId = 'piano' | 'softKeys' | 'analogBass' | 'squareLead' | 'warmPad'
export const SYNTH_PRESETS: readonly SynthPresetId[] = ['piano', 'softKeys', 'analogBass', 'squareLead', 'warmPad']
export type Wave = 'sine' | 'triangle' | 'sawtooth' | 'square'
export const WAVES: readonly Wave[] = ['sine', 'triangle', 'sawtooth', 'square']

/** A built-in sound made in code. */
export interface SynthRef { type: 'synth'; preset: SynthPresetId }
/** A sound from the library: an instrument (notes of one sound in one file) or a plain one-shot (one zone). */
export interface SampleRef {
  type: 'sample'
  trackId: number | null
  url: string
  title: string
  kind: 'instrument' | 'oneshot'
  zones: Zone[]
  /** What it was made from, to make more notes of it ("Extend to the track's range"). */
  caption?: string
  seed?: number
  model?: string
  /** A range "Extend" already tried without getting a new note: not offered again for it. */
  tried?: [number, number]
  /** A variation of the sound ("brighter"…: samplerSounds VARIATIONS), made with the same seed. */
  variation?: string
  /** One audio cut into pieces, a zone a note (36, 37…): each note plays exactly its own piece as recorded. */
  slicer?: boolean
}
export interface KitPad { name: string; start: number; dur: number }
/** A drum kit from the library: its hits laid one after another in one file. */
export interface KitRef {
  type: 'kit'
  trackId: number | null
  url: string
  title: string
  pads: KitPad[]
  caption?: string
  seed?: number
  model?: string
  variation?: string
  /** Cut from one audio: each pad plays its piece as recorded (not normalised, not trimmed). */
  slicer?: boolean
}
/** The built-in kit made in code. */
export interface SynthKitRef { type: 'synthKit' }
export type InstrumentSound = SynthRef | SampleRef
export type DrumSound = KitRef | SynthKitRef

export interface LoopRef {
  trackId: number | null
  url: string
  title: string
  /** The tempo it was made at; it plays at the project's (its pitch moves with it). */
  bpm: number
  bars: number
  /** Quarter notes in its bar. */
  beatsPerBar: number
}

export type EchoTime = '1/8' | '1/4' | '3/16'
export const ECHO_TIMES: readonly EchoTime[] = ['1/8', '3/16', '1/4']
export const ECHO_TICKS: Record<EchoTime, number> = { '1/8': TPQ / 2, '3/16': (TPQ * 3) / 4, '1/4': TPQ }

/** How a track's sound is shaped in the player. */
export interface Shaping {
  /** Seconds, 0..2. */
  attack: number
  /** Seconds, 0.02..4. */
  release: number
  /** Loop the steady part of a sample under a long note (samples only; it can click on some sounds). */
  hold: boolean
  /** Low-pass, 0..1 (1 = open). */
  cutoff: number
  /** 0..1. */
  resonance: number
  /** Echo send, 0..1. */
  echo: number
  echoTime: EchoTime
  /** Reverb send, 0..1. */
  space: number
  /** -2..2. */
  octave: number
  /** Cents, -100..100 (50 = a quarter tone). */
  fine: number
  /** Seconds a note slides from the one before, 0 = off. */
  glide: number
  /** Built-in synth sounds: the oscillator, and the second one's detune in cents. */
  wave: Wave
  detune: number
}

export interface SynthPreset {
  wave: Wave
  /** Second oscillator: its wave, octave, level. */
  wave2: Wave
  oct2: number
  mix2: number
  detune: number
  attack: number
  /** Seconds to fall to the sustain level. */
  decay: number
  sustain: number
  release: number
  /** Low-pass at this many times the note's frequency, opening by `filterEnv` at the attack. */
  cutoffMul: number
  filterEnv: number
  level: number
}

export const SYNTHS: Record<SynthPresetId, SynthPreset> = {
  piano: { wave: 'triangle', wave2: 'sine', oct2: 1, mix2: 0.18, detune: 0, attack: 0.004, decay: 1.6, sustain: 0.15, release: 0.25, cutoffMul: 2, filterEnv: 4, level: 0.9 },
  softKeys: { wave: 'sine', wave2: 'triangle', oct2: 1, mix2: 0.25, detune: 4, attack: 0.01, decay: 0.9, sustain: 0.35, release: 0.35, cutoffMul: 6, filterEnv: 1, level: 0.9 },
  analogBass: { wave: 'sawtooth', wave2: 'square', oct2: -1, mix2: 0.35, detune: 7, attack: 0.005, decay: 0.35, sustain: 0.6, release: 0.12, cutoffMul: 3, filterEnv: 5, level: 0.75 },
  squareLead: { wave: 'square', wave2: 'sawtooth', oct2: 0, mix2: 0.4, detune: 10, attack: 0.01, decay: 0.3, sustain: 0.75, release: 0.2, cutoffMul: 8, filterEnv: 2, level: 0.45 },
  warmPad: { wave: 'sawtooth', wave2: 'sawtooth', oct2: 0, mix2: 0.8, detune: 14, attack: 0.7, decay: 1.2, sustain: 0.8, release: 1.4, cutoffMul: 4, filterEnv: 0.5, level: 0.45 },
}

const BASE_SHAPING: Shaping = {
  attack: 0.005, release: 0.15, hold: false, cutoff: 1, resonance: 0, echo: 0, echoTime: '1/8', space: 0.12,
  octave: 0, fine: 0, glide: 0, wave: 'triangle', detune: 0,
}

/** The shaping a sound starts with (and "Reset" goes back to): a synth's own envelope and oscillators. */
export function defaultShaping(sound: InstrumentSound | DrumSound | null): Shaping {
  if (sound?.type === 'synth') {
    const p = SYNTHS[sound.preset]
    return { ...BASE_SHAPING, attack: p.attack, release: p.release, wave: p.wave, detune: p.detune }
  }
  if (sound?.type === 'kit' || sound?.type === 'synthKit') return { ...BASE_SHAPING, attack: 0, release: 0.05, space: 0.08 }
  return { ...BASE_SHAPING }
}

// ---- drums ----

/** The pads of a kit, in this order (the words go into the prompt, so they stay English). */
export const DEFAULT_PADS = ['kick', 'snare', 'closed hat', 'open hat', 'clap', 'low tom', 'rim', 'crash'] as const

/** General MIDI drum notes to the kit's pads (by index); a note with no pad of its own is left out. */
const GM_TO_PAD: Record<number, number> = {
  35: 0, 36: 0, 38: 1, 40: 1, 42: 2, 44: 2, 46: 3, 39: 4, 41: 5, 43: 5, 45: 5, 47: 5, 48: 5, 50: 5, 37: 6,
  49: 7, 52: 7, 55: 7, 57: 7, 51: 7, 53: 7, 59: 7,
}
const PAD_TO_GM = [36, 38, 42, 46, 39, 45, 37, 49]
export const gmToPad = (note: number): number | null => GM_TO_PAD[note] ?? null
export const padToGm = (pad: number): number => PAD_TO_GM[pad] ?? 36

// ---- the project ----

export interface NoteEvent {
  id: string
  /** Integer MIDI note. */
  pitch: number
  start: number
  dur: number
  /** 1..127. */
  vel: number
}
export interface Hit { id: string; pad: number; start: number; vel: number }

interface TrackBase {
  id: string
  name: string
  /** dB, -60..+6. */
  volume: number
  /** -1..1. */
  pan: number
  mute: boolean
  solo: boolean
}
export interface InstrumentTrack extends TrackBase { kind: 'instrument'; sound: InstrumentSound; shaping: Shaping; notes: NoteEvent[] }
export interface DrumTrack extends TrackBase { kind: 'drums'; sound: DrumSound; shaping: Shaping; padGains: number[]; hits: Hit[] }
export interface LoopTrack extends TrackBase { kind: 'loop'; loop: LoopRef | null; fromBar: number; toBar: number }
export type Track = InstrumentTrack | DrumTrack | LoopTrack
export type TrackKind = Track['kind']

export interface SamplerProject {
  version: number
  title: string
  tempo: number
  meter: MeterId
  /** The Notes editor's key form: "Am", "C", "F#m". */
  key: string
  bars: number
  /** The bar range played over and over (end exclusive). */
  loop: { on: boolean; from: number; to: number }
  metronome: boolean
  /** Master volume, dB. */
  master: number
  tracks: Track[]
}

let seq = 0
export function newId(prefix = 't'): string {
  seq = (seq + 1) % 1e6
  return `${prefix}${Date.now().toString(36)}${seq.toString(36)}${Math.floor(Math.random() * 1296).toString(36)}`
}

/** The pitch in the middle of a sound's range, where an empty piano roll opens: a sample's notes, a bass an octave
 *  and more below middle C, any other built-in sound at middle C. */
export function soundRegister(sound: InstrumentSound | DrumSound | LoopRef | null | undefined): number {
  if (sound && 'type' in sound && sound.type === 'sample' && sound.zones.length) {
    const roots = sound.zones.map((z) => z.root)
    return Math.round((Math.min(...roots) + Math.max(...roots)) / 2)
  }
  if (sound && 'type' in sound && sound.type === 'synth' && sound.preset === 'analogBass') return 43
  return 60
}

export function newTrack(kind: TrackKind, name: string, bars = 8): Track {
  const base = { id: newId('k'), name, volume: kind === 'loop' ? -6 : 0, pan: 0, mute: false, solo: false }
  if (kind === 'drums') {
    const sound: DrumSound = { type: 'synthKit' }
    return { ...base, kind, sound, shaping: defaultShaping(sound), padGains: DEFAULT_PADS.map(() => 0), hits: [] }
  }
  if (kind === 'loop') return { ...base, kind, loop: null, fromBar: 0, toBar: bars }
  const sound: InstrumentSound = { type: 'synth', preset: 'piano' }
  return { ...base, kind, sound, shaping: defaultShaping(sound), notes: [] }
}

export function newProject(trackName = 'Instrument', title = ''): SamplerProject {
  return {
    version: PROJECT_VERSION, title, tempo: 110, meter: '4/4', key: 'Am', bars: 8,
    loop: { on: false, from: 0, to: 4 }, metronome: false, master: 0, tracks: [newTrack('instrument', trackName)],
  }
}

export const projectTicks = (p: Pick<SamplerProject, 'bars' | 'meter'>): number => p.bars * meterInfo(p.meter).ticksPerBar

export const isEmptyProject = (p: SamplerProject): boolean => p.tracks.every((t) =>
  t.kind === 'instrument' ? !t.notes.length : t.kind === 'drums' ? !t.hits.length : !t.loop)

// ---- reading a stored project safely ----

const num = (v: unknown, d: number, lo = -Infinity, hi = Infinity): number => {
  const n = Number(v)
  return Number.isFinite(n) ? Math.max(lo, Math.min(hi, n)) : d
}
const str = (v: unknown, d = ''): string => (typeof v === 'string' ? v : d)
const obj = (v: unknown): Record<string, unknown> => (v && typeof v === 'object' && !Array.isArray(v) ? v as Record<string, unknown> : {})

function readZones(v: unknown): Zone[] {
  return Array.isArray(v) ? v.map(obj).filter((z) => Number.isFinite(z.root) && Number.isFinite(z.start) && Number(z.dur) > 0)
    .map((z) => ({ root: Number(z.root), start: Number(z.start), dur: Number(z.dur) })) : []
}

export function readShaping(v: unknown, sound: InstrumentSound | DrumSound): Shaping {
  const o = obj(v)
  const d = defaultShaping(sound)
  return {
    attack: num(o.attack, d.attack, 0, 2), release: num(o.release, d.release, 0.02, 4), hold: o.hold === true,
    cutoff: num(o.cutoff, d.cutoff, 0, 1), resonance: num(o.resonance, d.resonance, 0, 1), echo: num(o.echo, d.echo, 0, 1),
    echoTime: (ECHO_TIMES as readonly string[]).includes(str(o.echoTime)) ? o.echoTime as EchoTime : d.echoTime,
    space: num(o.space, d.space, 0, 1), octave: Math.round(num(o.octave, 0, -2, 2)), fine: num(o.fine, 0, -100, 100),
    glide: num(o.glide, 0, 0, 1), wave: (WAVES as readonly string[]).includes(str(o.wave)) ? o.wave as Wave : d.wave,
    detune: num(o.detune, d.detune, 0, 50),
  }
}

export function readInstrumentSound(v: unknown): InstrumentSound {
  const o = obj(v)
  if (o.type === 'sample' && typeof o.url === 'string') {
    const zones = readZones(o.zones)
    if (zones.length) {
      const tried = Array.isArray(o.tried) && o.tried.length === 2 ? [num(o.tried[0], 0), num(o.tried[1], 0)] as [number, number] : undefined
      return {
        type: 'sample', trackId: Number.isFinite(o.trackId) ? Number(o.trackId) : null, url: o.url, title: str(o.title),
        kind: o.kind === 'oneshot' ? 'oneshot' : 'instrument', zones,
        ...(typeof o.caption === 'string' ? { caption: o.caption } : {}), ...(Number.isFinite(o.seed) ? { seed: Number(o.seed) } : {}),
        ...(typeof o.model === 'string' ? { model: o.model } : {}), ...(tried ? { tried } : {}),
        ...(typeof o.variation === 'string' ? { variation: o.variation } : {}), ...(o.slicer === true ? { slicer: true } : {}),
      }
    }
  }
  const preset = (SYNTH_PRESETS as readonly string[]).includes(str(o.preset)) ? o.preset as SynthPresetId : 'piano'
  return { type: 'synth', preset }
}

export function readDrumSound(v: unknown): DrumSound {
  const o = obj(v)
  if (o.type === 'kit' && typeof o.url === 'string' && Array.isArray(o.pads)) {
    const pads = o.pads.map(obj).filter((p) => Number.isFinite(p.start) && Number(p.dur) > 0).slice(0, MAX_PADS)
      .map((p) => ({ name: str(p.name), start: Number(p.start), dur: Number(p.dur) }))
    if (pads.length) {
      return {
        type: 'kit', trackId: Number.isFinite(o.trackId) ? Number(o.trackId) : null, url: o.url, title: str(o.title), pads,
        ...(typeof o.caption === 'string' ? { caption: o.caption } : {}), ...(Number.isFinite(o.seed) ? { seed: Number(o.seed) } : {}),
        ...(typeof o.model === 'string' ? { model: o.model } : {}),
        ...(typeof o.variation === 'string' ? { variation: o.variation } : {}), ...(o.slicer === true ? { slicer: true } : {}),
      }
    }
  }
  return { type: 'synthKit' }
}

const readNote = (v: unknown): NoteEvent | null => {
  const o = obj(v)
  if (!Number.isFinite(o.pitch) || !Number.isFinite(o.start)) return null
  return { id: str(o.id) || newId('n'), pitch: Math.round(num(o.pitch, 60, 0, 127)), start: Math.round(num(o.start, 0, 0)), dur: Math.round(num(o.dur, 6, 1)), vel: Math.round(num(o.vel, 100, 1, 127)) }
}
const readHit = (v: unknown): Hit | null => {
  const o = obj(v)
  if (!Number.isFinite(o.pad) || !Number.isFinite(o.start)) return null
  return { id: str(o.id) || newId('h'), pad: Math.round(num(o.pad, 0, 0, MAX_PADS - 1)), start: Math.round(num(o.start, 0, 0)), vel: Math.round(num(o.vel, 100, 1, 127)) }
}

export function readTrack(v: unknown, bars: number): Track | null {
  const o = obj(v)
  const base = {
    id: str(o.id) || newId('k'), name: str(o.name, 'Track'), volume: num(o.volume, 0, -60, 6), pan: num(o.pan, 0, -1, 1),
    mute: o.mute === true, solo: o.solo === true,
  }
  if (o.kind === 'instrument') {
    const sound = readInstrumentSound(o.sound)
    const notes = Array.isArray(o.notes) ? o.notes.map(readNote).filter((n): n is NoteEvent => !!n) : []
    return { ...base, kind: 'instrument', sound, shaping: readShaping(o.shaping, sound), notes }
  }
  if (o.kind === 'drums') {
    const sound = readDrumSound(o.sound)
    const g = Array.isArray(o.padGains) ? o.padGains : []
    const hits = Array.isArray(o.hits) ? o.hits.map(readHit).filter((h): h is Hit => !!h) : []
    return { ...base, kind: 'drums', sound, shaping: readShaping(o.shaping, sound), padGains: DEFAULT_PADS.map((_, i) => num(g[i], 0, -30, 6)), hits }
  }
  if (o.kind === 'loop') {
    const l = obj(o.loop)
    const loop: LoopRef | null = typeof l.url === 'string' && Number(l.bpm) > 0 && Number(l.bars) > 0
      ? { trackId: Number.isFinite(l.trackId) ? Number(l.trackId) : null, url: l.url, title: str(l.title), bpm: Number(l.bpm), bars: Number(l.bars), beatsPerBar: num(l.beatsPerBar, 4, 1, 12) }
      : null
    const fromBar = Math.round(num(o.fromBar, 0, 0, bars - 1))
    return { ...base, kind: 'loop', loop, fromBar, toBar: Math.round(num(o.toBar, bars, fromBar + 1, bars)) }
  }
  return null
}

/** A stored project made safe: anything missing or broken gets its default; a newer version is read as far as it
 *  can be. Null when it is not a project at all. */
export function readProject(v: unknown): SamplerProject | null {
  const o = obj(v)
  if (!Array.isArray(o.tracks)) return null
  const bars = Math.round(num(o.bars, 8, 1, MAX_BARS))
  const loop = obj(o.loop)
  const from = Math.round(num(loop.from, 0, 0, bars - 1))
  const tracks = o.tracks.map((t) => readTrack(t, bars)).filter((t): t is Track => !!t).slice(0, MAX_TRACKS)
  return {
    version: PROJECT_VERSION, title: str(o.title), tempo: num(o.tempo, 110, 30, 300),
    meter: (METERS as readonly string[]).includes(str(o.meter)) ? o.meter as MeterId : '4/4',
    key: str(o.key, 'Am') || 'Am', bars,
    loop: { on: loop.on === true, from, to: Math.round(num(loop.to, Math.min(bars, from + 4), from + 1, bars)) },
    metronome: o.metronome === true, master: num(o.master, 0, -60, 6), tracks,
  }
}

export const serializeProject = (p: SamplerProject): string => JSON.stringify(p)
export function parseProject(text: string | null | undefined): SamplerProject | null {
  if (!text) return null
  try { return readProject(JSON.parse(text)) } catch { return null }
}

// ---- drum helpers ----

/** The hits of one bar copied into every later bar of the project (those bars' own hits are replaced). */
export function repeatBarToEnd(hits: readonly Hit[], bar: number, ticksPerBar: number, bars: number): Hit[] {
  const a = bar * ticksPerBar
  const src = hits.filter((h) => h.start >= a && h.start < a + ticksPerBar)
  const kept = hits.filter((h) => h.start < a + ticksPerBar)
  const out = [...kept]
  for (let b = bar + 1; b < bars; b++) for (const h of src) out.push({ ...h, id: newId('h'), start: h.start - a + b * ticksPerBar })
  return out.sort((x, y) => x.start - y.start || x.pad - y.pad)
}

/** The hits of bar `from` copied over bar `to` (its own hits replaced). */
export function copyBar(hits: readonly Hit[], from: number, to: number, ticksPerBar: number): Hit[] {
  if (from === to) return [...hits]
  const a = from * ticksPerBar
  const b = to * ticksPerBar
  const src = hits.filter((h) => h.start >= a && h.start < a + ticksPerBar)
  const out = hits.filter((h) => h.start < b || h.start >= b + ticksPerBar)
  for (const h of src) out.push({ ...h, id: newId('h'), start: h.start - a + b })
  return out.sort((x, y) => x.start - y.start || x.pad - y.pad)
}

/** The previous note of a track for a glide: the latest one starting before this one (by start, then pitch). */
export function previousPitch(notes: readonly NoteEvent[], n: NoteEvent): number | null {
  let best: NoteEvent | null = null
  for (const m of notes) if (m.start < n.start && (!best || m.start > best.start)) best = m
  return best ? best.pitch : null
}

// ---- from the Notes editor ----

/** A chord as the Notes editor plays it: the bass note (a slash chord's) in octave 2, the chord over C3. */
export function chordVoicing(name: string): number[] {
  const c = parseChord(name)
  if (!c) return []
  const root = 48 + c.root
  const out = c.bassPc != null ? [36 + c.bassPc] : []
  for (const pc of c.pcs) out.push(root + ((pc - c.root + 12) % 12))
  return out
}

export interface TrackNames { melody: string; instrument: string; chords: string }

/** The Notes score as a project: the vocal as "Melody", the instrument as "Instrument", the chords row as a
 *  polyphonic "Chords" track (each chord until the next, at most a bar); tempo, key, meter and length copied. Empty
 *  voices give no track; an empty score one instrument track. */
export function projectFromScore(score: Score, names: TrackNames): SamplerProject {
  const meter = meterFrom(score.meter)
  const total = scoreTicks(score)
  const tpb = meterInfo(meter).ticksPerBar
  const p = newProject(names.instrument, score.title?.trim() ?? '')
  p.tempo = Math.max(30, Math.min(300, Math.round(score.tempo) || 110))
  p.key = score.key || 'Am'
  p.meter = meter
  p.bars = Math.max(1, Math.min(MAX_BARS, Math.ceil(total / tpb)))
  p.loop = { on: false, from: 0, to: Math.min(p.bars, 4) }
  const tracks: Track[] = []
  const voice = (name: string, notes: { pitch: number; start: number; dur: number }[], vel: number, preset: SynthPresetId): void => {
    if (!notes.length) return
    const t = newTrack('instrument', name, p.bars) as InstrumentTrack
    t.sound = { type: 'synth', preset }
    t.shaping = defaultShaping(t.sound)
    t.notes = notes.map((n) => ({ id: newId('n'), pitch: n.pitch, start: n.start, dur: Math.max(1, n.dur), vel }))
    tracks.push(t)
  }
  voice(names.melody, score.voices.vocal, 100, 'squareLead')
  voice(names.instrument, score.voices.ins, 84, 'piano')
  const chordNotes: { pitch: number; start: number; dur: number }[] = []
  const cs = score.chords
  for (let i = 0; i < cs.length; i++) {
    const start = chordTick(cs[i], score)
    const next = i + 1 < cs.length ? chordTick(cs[i + 1], score) : Infinity
    const end = Math.min(next, start + tpb, total)
    if (end <= start) continue
    for (const pitch of chordVoicing(cs[i].name)) chordNotes.push({ pitch, start, dur: end - start })
  }
  voice(names.chords, chordNotes, 64, 'warmPad')
  p.tracks = tracks.length ? tracks : [newTrack('instrument', names.instrument, p.bars)]
  return p
}

// ---- MIDI files ----

export interface MidiImportNames { drums: string; channel: (n: number) => string }

/** A MIDI file as a project: one track per track + channel of the file in the file's order (channel 10 as a
 *  drum track, its notes mapped to the kit's pads by their General MIDI numbers), at most 12 tracks. */
export function projectFromMidi(info: MidiFileInfo, names: MidiImportNames, title = ''): SamplerProject {
  const meter = meterFrom(info.meter)
  const tpb = meterInfo(meter).ticksPerBar
  const p = newProject(names.channel(1), title)
  p.tempo = Math.max(30, Math.min(300, Math.round(info.tempoBpm) || 120))
  if (info.key) p.key = info.key
  p.meter = meter
  const groups = new Map<string, MidiFileInfo['notes']>()
  for (const n of info.notes) {
    const k = `${n.track}:${n.channel}`
    let g = groups.get(k)
    if (!g) { g = []; groups.set(k, g) }
    g.push(n)
  }
  let last = 0
  const tracks: Track[] = []
  const ordered = [...groups.values()].sort((a, b) => a[0].track - b[0].track || a[0].channel - b[0].channel)
  for (const g of ordered) {
    if (tracks.length >= MAX_TRACKS) break
    const first = g[0]
    const named = info.trackNames[first.track]?.trim()
    if (first.channel === 9) {
      const t = newTrack('drums', named || names.drums) as DrumTrack
      for (const n of g) {
        const pad = gmToPad(n.note)
        if (pad == null) continue
        const start = Math.round(n.beat * TPQ)
        t.hits.push({ id: newId('h'), pad, start, vel: Math.max(1, Math.min(127, Math.round(n.velocity * 127))) })
        last = Math.max(last, start + 1)
      }
      if (t.hits.length) tracks.push(t)
      continue
    }
    const t = newTrack('instrument', named || names.channel(first.channel + 1)) as InstrumentTrack
    t.notes = g.map((n) => {
      const start = Math.round(n.beat * TPQ)
      const dur = Math.max(1, Math.round(n.beats * TPQ))
      last = Math.max(last, start + dur)
      return { id: newId('n'), pitch: Math.max(0, Math.min(127, n.note)), start, dur, vel: Math.max(1, Math.min(127, Math.round(n.velocity * 127))) }
    })
    // a low part sounds better on the bass than on the piano
    const mean = t.notes.reduce((s, n) => s + n.pitch, 0) / t.notes.length
    if (mean < 48) { t.sound = { type: 'synth', preset: 'analogBass' }; t.shaping = defaultShaping(t.sound) }
    tracks.push(t)
  }
  p.bars = Math.max(1, Math.min(MAX_BARS, Math.ceil(last / tpb)))
  p.loop = { on: false, from: 0, to: Math.min(p.bars, 4) }
  if (tracks.length) p.tracks = tracks
  return p
}

const PPQ = 480
const MIDI_PER_TICK = PPQ / TPQ

function vlq(n: number): number[] {
  let v = Math.max(0, Math.round(n))
  const out = [v & 0x7f]
  while ((v >>= 7) > 0) out.unshift((v & 0x7f) | 0x80)
  return out
}
const u16 = (n: number): number[] => [(n >> 8) & 0xff, n & 0xff]
const u32 = (n: number): number[] => [(n >>> 24) & 0xff, (n >>> 16) & 0xff, (n >>> 8) & 0xff, n & 0xff]
const text = (s: string): number[] => [...new TextEncoder().encode(s)]
const meta = (type: number, body: number[]): number[] => [0xff, type, ...vlq(body.length), ...body]
interface Ev { tick: number; order: number; bytes: number[] }
function chunk(events: Ev[]): number[] {
  const sorted = events.map((e, i) => ({ e, i })).sort((a, b) => a.e.tick - b.e.tick || a.e.order - b.e.order || a.i - b.i)
  const body: number[] = []
  let last = 0
  for (const { e } of sorted) { body.push(...vlq(e.tick - last), ...e.bytes); last = e.tick }
  body.push(...vlq(0), ...meta(0x2f, []))
  return [...text('MTrk'), ...u32(body.length), ...body]
}

const FIFTHS: Record<string, [number, number]> = {
  C: [0, 0], G: [1, 0], D: [2, 0], A: [3, 0], E: [4, 0], B: [5, 0], 'F#': [6, 0], F: [-1, 0], Bb: [-2, 0], Eb: [-3, 0], Ab: [-4, 0], Db: [-5, 0], Gb: [-6, 0],
  Am: [0, 1], Em: [1, 1], Bm: [2, 1], 'F#m': [3, 1], 'C#m': [4, 1], 'G#m': [5, 1], 'D#m': [6, 1], Dm: [-1, 1], Gm: [-2, 1], Cm: [-3, 1], Fm: [-4, 1], Bbm: [-5, 1], Ebm: [-6, 1],
}

/** The project as a Standard MIDI File (format 1, PPQ 480): a conductor track, then one track per instrument or
 *  drum track (drums on channel 10 with General MIDI notes); loop tracks have no notes and are left out. Muted
 *  tracks are written too: a MIDI file is the notes, not the mix. */
export function projectToMidi(p: SamplerProject): Uint8Array<ArrayBuffer> {
  const cond: Ev[] = []
  if (p.title.trim()) cond.push({ tick: 0, order: 0, bytes: meta(0x03, text(p.title.trim())) })
  const uspq = Math.max(1, Math.min(0xffffff, Math.round(60_000_000 / Math.max(1, p.tempo))))
  cond.push({ tick: 0, order: 1, bytes: meta(0x51, [(uspq >> 16) & 0xff, (uspq >> 8) & 0xff, uspq & 0xff]) })
  const [num, den] = p.meter.split('/').map(Number)
  cond.push({ tick: 0, order: 1, bytes: meta(0x58, [num, Math.round(Math.log2(den)), Math.round(96 / den), 8]) })
  const ks = FIFTHS[p.key]
  if (ks) cond.push({ tick: 0, order: 1, bytes: meta(0x59, [ks[0] & 0xff, ks[1]]) })
  const parts = [chunk(cond)]
  let channel = 0
  for (const t of p.tracks) {
    if (t.kind === 'loop') continue
    let ch = 9
    if (t.kind === 'instrument') {
      // channel 10 is the drums'
      if (channel === 9) channel++
      ch = channel % 16
      channel++
    }
    const ev: Ev[] = [{ tick: 0, order: 0, bytes: meta(0x03, text(t.name)) }]
    if (t.kind === 'instrument') {
      ev.push({ tick: 0, order: 1, bytes: [0xc0 | ch, t.sound.type === 'synth' && t.sound.preset === 'analogBass' ? 38 : 0] })
      for (const n of t.notes) {
        const on = n.start * MIDI_PER_TICK
        ev.push({ tick: on, order: 3, bytes: [0x90 | ch, n.pitch, n.vel] })
        ev.push({ tick: on + Math.max(1, n.dur) * MIDI_PER_TICK, order: 2, bytes: [0x80 | ch, n.pitch, 0] })
      }
    } else {
      for (const h of t.hits) {
        const on = h.start * MIDI_PER_TICK
        const note = padToGm(h.pad)
        ev.push({ tick: on, order: 3, bytes: [0x99, note, h.vel] })
        ev.push({ tick: on + MIDI_PER_TICK * 3, order: 2, bytes: [0x89, note, 0] })
      }
    }
    parts.push(chunk(ev))
  }
  const head = [...text('MThd'), ...u32(6), ...u16(1), ...u16(parts.length), ...u16(PPQ)]
  return Uint8Array.from([...head, ...parts.flat()])
}
