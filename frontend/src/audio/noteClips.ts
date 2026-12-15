import { TPQ } from './score/types.ts'
import { DEFAULT_PADS, defaultShaping, gmToPad, MAX_PADS, newId, padToGm, projectTicks, readDrumSound, readInstrumentSound, readShaping } from './samplerProject.ts'
import type { DrumSound, Hit, InstrumentSound, NoteEvent, SamplerProject, Shaping } from './samplerProject.ts'
import { stretchFactor } from './timelineTypes.ts'
import type { Clip } from './timelineTypes.ts'
import type { MidiNote } from './miniMidiPlayer.ts'

/**
 * The Sampler inside the Editor: instrument and drum lanes whose clips are note clips (`type: 'midi'`). The pure part:
 * a lane's sound as JSON, seconds <-> the roll's ticks, a note clip's window, splitting its notes, and the plan of what
 * a clip plays from a playhead to a cut. No Vue, no Web Audio: it runs in a plain Node test. The voices themselves are
 * in noteClipEngine.ts.
 *
 * A note clip keeps its notes in source seconds at `originalBpm` with `warpEnabled` on, like a warped audio clip: the
 * timeline's `stretchFactor` maps them onto the project tempo, so changing the BPM keeps them on the beat. The Editor
 * is 4/4, so a bar is 4 quarters.
 */

export type NoteLaneKind = 'instrument' | 'drums'
export const LANE_SOUND_VERSION = 1
/** Quarters in an Editor bar (the Editor is 4/4). */
export const EDITOR_BAR_QUARTERS = 4
export const EDITOR_TICKS_PER_BAR = EDITOR_BAR_QUARTERS * TPQ
/** A new note clip's length. */
export const NEW_CLIP_BARS = 4
export const MAX_CLIP_BARS = 256

// ---- a lane's sound ----

/** An instrument or drum lane's sound: the Sampler's sound reference and shaping, plus per-pad volume for a kit. */
export interface LaneSound {
  version: typeof LANE_SOUND_VERSION
  sound: InstrumentSound | DrumSound
  shaping: Shaping
  /** Drum lanes: per pad, dB. */
  padGains?: number[]
}

export function newLaneSound(kind: NoteLaneKind): LaneSound {
  const sound: InstrumentSound | DrumSound = kind === 'drums' ? { type: 'synthKit' } : { type: 'synth', preset: 'piano' }
  return { version: LANE_SOUND_VERSION, sound, shaping: defaultShaping(sound), ...(kind === 'drums' ? { padGains: Array(MAX_PADS).fill(0) } : {}) }
}

/** A stored lane sound read safely (a missing or odd one becomes the built-in piano or kit). */
export function readLaneSound(v: unknown, kind: NoteLaneKind): LaneSound {
  const o = v && typeof v === 'object' ? v as Record<string, unknown> : {}
  const sound = kind === 'drums' ? readDrumSound(o.sound) : readInstrumentSound(o.sound)
  const out: LaneSound = { version: LANE_SOUND_VERSION, sound, shaping: readShaping(o.shaping, sound) }
  if (kind === 'drums') {
    const g = Array.isArray(o.padGains) ? o.padGains : []
    out.padGains = Array.from({ length: MAX_PADS }, (_, i) => (Number.isFinite(g[i]) ? Math.max(-60, Math.min(6, Number(g[i]))) : 0))
  }
  return out
}

/** The URL of the library track a lane's sound plays, if any (built-in sounds have none). */
export const laneSoundUrl = (s: LaneSound | undefined): string | null => (s && 'url' in s.sound ? s.sound.url : null)

/** The sound a lane plays when its own cannot (a sample whose track was deleted, a legacy MIDI clip): built in. */
export function fallbackSound(kind: NoteLaneKind): InstrumentSound | DrumSound {
  return kind === 'drums' ? { type: 'synthKit' } : { type: 'synth', preset: 'piano' }
}

// ---- time ----

export const secToTicks = (sec: number, bpm: number): number => (sec * (bpm || 120) * TPQ) / 60
export const ticksToSec = (ticks: number, bpm: number): number => (ticks * 60) / ((bpm || 120) * TPQ)
export const barSecAt = (bpm: number): number => (EDITOR_BAR_QUARTERS * 60) / (bpm || 120)
/** The tempo a note clip's seconds are counted in. */
export const clipBpm = (clip: Pick<Clip, 'originalBpm'>): number => clip.originalBpm || 120

/** How many bars a note clip's content holds (the cap for its right edge). Older MIDI clips: up to their last note. */
export function clipBars(clip: Pick<Clip, 'bars' | 'originalBpm' | 'trimEnd' | 'notes'>): number {
  if (clip.bars && clip.bars > 0) return clip.bars
  const bar = barSecAt(clipBpm(clip))
  const last = Math.max(clip.trimEnd, ...(clip.notes ?? []).map((n) => n.startSec + n.durationSec))
  return Math.max(1, Math.ceil(last / bar - 1e-6))
}

/** A new empty note clip of `bars` bars at `start` (timeline seconds), counted at the project's tempo. */
export function newNoteClip(start: number, bars: number, projectBpm: number, label: string): Clip {
  const bpm = projectBpm || 120
  return {
    id: newId('c'), type: 'midi', sourceLabel: label, timelineStart: Math.max(0, start), trimStart: 0,
    trimEnd: bars * barSecAt(bpm), warpEnabled: true, originalBpm: bpm, notes: [], bars,
  }
}

// ---- the roll's view of a clip: its window in ticks ----

const velOut = (v: number): number => Math.max(1, Math.min(127, Math.round(v * 127)))
const velIn = (v: number): number => Math.max(1, Math.min(127, v)) / 127
const r6 = (x: number): number => Math.round(x * 1e6) / 1e6

/** The clip's window in ticks of its own tempo: [trimStart, trimEnd). The roll shows tick 0 at trimStart. */
export function clipWindow(clip: Pick<Clip, 'trimStart' | 'trimEnd' | 'originalBpm'>): { from: number; to: number } {
  const bpm = clipBpm(clip)
  return { from: secToTicks(clip.trimStart, bpm), to: secToTicks(clip.trimEnd, bpm) }
}

/** A note clip's notes as the roll's events (ticks from the window's start); notes outside the window stay aside. */
export function clipToEvents(clip: Pick<Clip, 'notes' | 'trimStart' | 'trimEnd' | 'originalBpm'>): { events: NoteEvent[]; aside: MidiNote[] } {
  const bpm = clipBpm(clip)
  const w = clipWindow(clip)
  const events: NoteEvent[] = []
  const aside: MidiNote[] = []
  ;(clip.notes ?? []).forEach((n, i) => {
    const s = secToTicks(n.startSec, bpm)
    if (s < w.from - 1e-6 || s >= w.to - 1e-6) { aside.push(n); return }
    events.push({
      id: n.id ?? `m${i}`, pitch: n.note, start: Math.round(s - w.from),
      dur: Math.max(1, Math.round(secToTicks(n.durationSec, bpm))), vel: velOut(n.velocity),
    })
  })
  return { events, aside }
}

/** The roll's events back into the clip's notes (with the notes that were aside), keeping the clip's channel. */
export function eventsToNotes(
  clip: Pick<Clip, 'trimStart' | 'originalBpm' | 'notes'>, events: readonly NoteEvent[], aside: readonly MidiNote[], channel = clip.notes?.[0]?.channel ?? 0,
): MidiNote[] {
  const bpm = clipBpm(clip)
  const from = secToTicks(clip.trimStart, bpm)
  const mine = events.map((e) => ({
    id: e.id, note: e.pitch, startSec: r6(ticksToSec(from + e.start, bpm)), durationSec: r6(ticksToSec(e.dur, bpm)),
    velocity: velIn(e.vel), channel,
  }))
  return [...aside, ...mine].sort((a, b) => a.startSec - b.startSec || a.note - b.note)
}

/** A drum clip's notes as the drum grid's hits (General MIDI notes to pads); notes with no pad stay aside. */
export function clipToHits(clip: Pick<Clip, 'notes' | 'trimStart' | 'trimEnd' | 'originalBpm'>): { hits: Hit[]; aside: MidiNote[] } {
  const { events, aside } = clipToEvents(clip)
  const hits: Hit[] = []
  const byId = new Map((clip.notes ?? []).map((n, i) => [n.id ?? `m${i}`, n]))
  for (const e of events) {
    const pad = gmToPad(e.pitch)
    if (pad == null) { const n = byId.get(e.id); if (n) aside.push(n); continue }
    hits.push({ id: e.id, pad, start: e.start, vel: e.vel })
  }
  return { hits, aside }
}

/** A drum hit sounds for a sixteenth in the note data (only its start matters to the player). */
export const HIT_TICKS = TPQ / 4

export function hitsToNotes(clip: Pick<Clip, 'trimStart' | 'originalBpm' | 'notes'>, hits: readonly Hit[], aside: readonly MidiNote[]): MidiNote[] {
  const events: NoteEvent[] = hits.map((h) => ({ id: h.id, pitch: padToGm(h.pad), start: h.start, dur: HIT_TICKS, vel: h.vel }))
  // drums on channel 10 (9 counted from 0), as General MIDI has them
  return eventsToNotes(clip, events, aside, 9)
}

/** The bars the window must have for events reaching `endTick` (window ticks): at least what it has. */
export function barsFor(endTick: number, haveBars: number): number {
  return Math.min(MAX_CLIP_BARS, Math.max(haveBars, Math.ceil(endTick / EDITOR_TICKS_PER_BAR - 1e-9)))
}

/** The patch that gives a note clip's window `bars` bars (its content cap grows with it). */
export function resizeWindow(clip: Pick<Clip, 'trimStart' | 'originalBpm' | 'bars' | 'trimEnd' | 'notes'>, bars: number): Pick<Clip, 'trimEnd' | 'bars'> {
  const bar = barSecAt(clipBpm(clip))
  const trimEnd = r6(clip.trimStart + Math.max(1, bars) * bar)
  return { trimEnd, bars: Math.max(clipBars(clip), Math.ceil(trimEnd / bar - 1e-6)) }
}

// ---- splitting ----

/**
 * A note clip's notes cut at `cutSec` (source seconds): the left part keeps the notes that start before the cut, the
 * ones crossing it shortened to end there; the right part keeps the notes from the cut on. Each note keeps its time,
 * because each part keeps the clip's source seconds (only its trim window moves).
 */
export function splitNotes(notes: readonly MidiNote[], cutSec: number): [MidiNote[], MidiNote[]] {
  const left: MidiNote[] = []
  const right: MidiNote[] = []
  for (const n of notes) {
    if (n.startSec < cutSec - 1e-9) left.push({ ...n, durationSec: Math.min(n.durationSec, r6(cutSec - n.startSec)) })
    else right.push({ ...n, ...(n.id ? { id: `${n.id}r` } : {}) })
  }
  return [left, right]
}

// ---- what a clip plays ----

export interface PlannedNote {
  /** MIDI note (instrument) or General MIDI drum note. */
  note: number
  /** 1..127. */
  vel: number
  /** Timeline second it starts (at or after the playhead). */
  at: number
  /** Seconds it is held (cut at the clip's end and at the pass's cut). */
  held: number
  /** The note sounding before it in the clip, for a glide. */
  prev: number | null
}

/**
 * The part of a clip the player needs: its window on the timeline and its notes; `loopSec` (source seconds) when the
 * clip repeats its content [0, loopSec) across the window; `holdIn` when a note begun before the window sounds from
 * its edge (a MIDI clip of an older project, see holdsIn).
 */
export type PlanClip = Pick<Clip, 'timelineStart' | 'trimStart' | 'trimEnd' | 'notes'> & { stretch: number; loopSec?: number; holdIn?: boolean }

/**
 * The notes a note clip plays from `playFromSec` up to `untilSec` (timeline seconds), sorted by start. A note
 * already sounding at the playhead starts there with what is left of it; notes outside the clip's window are left
 * out; everything is cut at the clip's end and at `untilSec`.
 */
export function planClipNotes(clip: PlanClip, playFromSec: number, untilSec = Infinity): PlannedNote[] {
  const sf = clip.stretch || 1
  const ws = clip.trimStart * sf
  const we = clip.trimEnd * sf
  const clipEndSec = clip.timelineStart + (we - ws)
  const own = clip.loopSec && clip.loopSec > 0 ? unrollNotes(clip.notes ?? [], clip.loopSec, clip.trimStart, clip.trimEnd) : (clip.notes ?? [])
  const notes = [...own].sort((a, b) => a.startSec - b.startSec)
  const out: PlannedNote[] = []
  let prev: number | null = null
  for (const n of notes) {
    const s = n.startSec * sf
    const e = s + Math.max(0, n.durationSec) * sf
    const before = prev
    if (s >= ws - 1e-9 && s < we) prev = n.note
    if (e <= ws || s >= we || (s < ws - 1e-9 && !clip.holdIn)) continue
    const t0 = clip.timelineStart + Math.max(0, s - ws)
    const t1 = Math.min(clip.timelineStart + (e - ws), clipEndSec, untilSec)
    if (t1 <= playFromSec || t0 >= untilSec) continue
    const at = Math.max(t0, playFromSec)
    const held = t1 - at
    if (held <= 1e-4) continue
    out.push({ note: n.note, vel: velOut(n.velocity), at, held, prev: before })
  }
  return out
}

/** At most `max` voices at once (with `tail` seconds of release counted): notes past that are dropped. */
export function capVoices(plan: readonly PlannedNote[], max: number, tail = 0.3): PlannedNote[] {
  const ends: number[] = []
  const out: PlannedNote[] = []
  for (const p of plan) {
    for (let i = ends.length - 1; i >= 0; i--) if (ends[i] <= p.at) ends.splice(i, 1)
    if (ends.length >= max) continue
    ends.push(p.at + p.held + tail)
    out.push(p)
  }
  return out
}

/** The drum pad a planned drum note plays, or null (a General MIDI note with no pad). */
export const drumPadOf = (note: number): number | null => gmToPad(note)

/** A MIDI clip made before 0.9 (it has no bars): cut on the left, it still plays what is left of a held note. */
export const holdsIn = (clip: Pick<Clip, 'bars'>): boolean => clip.bars == null

/** The clip window and stretch the planner takes, from an Editor clip at the project tempo. */
export function planClip(clip: Clip, projectBpm: number): PlanClip {
  const loopSec = clipLoopSec(clip)
  return {
    timelineStart: clip.timelineStart, trimStart: clip.trimStart, trimEnd: clip.trimEnd, notes: clip.notes, stretch: stretchFactor(clip, projectBpm),
    ...(loopSec ? { loopSec } : {}), ...(holdsIn(clip) ? { holdIn: true } : {}),
  }
}

/**
 * Other clips' notes where they sound under `target`, in the target's window ticks (the roll's faint "other tracks").
 * Notes outside their own clip's window, or not overlapping the target's time, are left out.
 */
export function ghostEvents(target: Clip, others: readonly Clip[], projectBpm: number): { pitch: number; start: number; dur: number }[] {
  const tsf = stretchFactor(target, projectBpm) || 1
  const tb = clipBpm(target)
  const w0 = target.timelineStart
  const w1 = w0 + (target.trimEnd - target.trimStart) * tsf
  const out: { pitch: number; start: number; dur: number }[] = []
  for (const c of others) {
    if (c.type !== 'midi' || c.muted || !c.notes) continue
    const sf = stretchFactor(c, projectBpm) || 1
    const ws = c.trimStart * sf
    const we = c.trimEnd * sf
    const period = clipLoopSec(c)
    for (const n of period ? unrollNotes(c.notes, period, c.trimStart, c.trimEnd) : c.notes) {
      const s = n.startSec * sf
      if (s < ws - 1e-9 || s >= we) continue
      const t0 = c.timelineStart + (s - ws)
      const t1 = Math.min(t0 + n.durationSec * sf, c.timelineStart + (we - ws))
      if (t1 <= w0 || t0 >= w1) continue
      const a = secToTicks((Math.max(t0, w0) - w0) / tsf, tb)
      const b = secToTicks((Math.min(t1, w1) - w0) / tsf, tb)
      out.push({ pitch: n.note, start: Math.round(a), dur: Math.max(1, Math.round(b - a)) })
    }
  }
  return out
}

/** The playhead (timeline seconds) as a tick of the clip's window, or null outside it. */
export function playheadTick(clip: Clip, sec: number, projectBpm: number): number | null {
  const sf = stretchFactor(clip, projectBpm) || 1
  const into = (sec - clip.timelineStart) / sf
  if (into < 0 || into > clip.trimEnd - clip.trimStart) return null
  const period = clipLoopSec(clip)
  // a repeating clip's roll shows its pattern: the playhead wraps in it
  if (period) return secToTicks(posMod(clip.trimStart + into, period), clipBpm(clip))
  return secToTicks(into, clipBpm(clip))
}

/** A tick of the clip's window (of its pattern, when it repeats: its first pass in the window) as timeline seconds. */
export function tickToTimeline(clip: Clip, tick: number, projectBpm: number): number {
  const sf = stretchFactor(clip, projectBpm) || 1
  const period = clipLoopSec(clip)
  if (period) {
    let src = ticksToSec(tick, clipBpm(clip))
    src += Math.ceil((clip.trimStart - src) / period - 1e-9) * period
    return clip.timelineStart + (src - clip.trimStart) * sf
  }
  return clip.timelineStart + ticksToSec(tick, clipBpm(clip)) * sf
}

/** Whole bars in a note clip's window (at least 1). */
export function windowBars(clip: Pick<Clip, 'trimStart' | 'trimEnd' | 'originalBpm'>): number {
  return Math.max(1, Math.ceil((clip.trimEnd - clip.trimStart) / barSecAt(clipBpm(clip)) - 1e-6))
}

const soundKey = (s: InstrumentSound | DrumSound): string => ('url' in s ? s.url : s.type === 'synth' ? `synth:${s.preset}` : s.type)

/** A sound's name as its menu shows it (`t` is the UI's translate): a new lane takes it until the user names the lane. */
export function soundName(sound: InstrumentSound | DrumSound, t: (key: string) => string): string {
  if (sound.type === 'synth') return t(`sampler.synth.${sound.preset}`)
  if (sound.type === 'synthKit') return t('sampler.synth.kit')
  return sound.title || t('sampler.sound.untitled')
}

/** The pads' keys under `sampler.pads` (the order of DEFAULT_PADS). */
export const PAD_KEYS = ['kick', 'snare', 'closedHat', 'openHat', 'clap', 'lowTom', 'rim', 'crash'] as const

/**
 * A drum pad's name as the grid and menus show it: a kit's own name for it (a kit cut from a loop names its pieces),
 * a stock pad name ("closed hat") in the UI's language, the built-in kit's in the order of DEFAULT_PADS.
 */
export function padName(sound: DrumSound | null | undefined, i: number, t: (key: string) => string): string {
  const own = sound?.type === 'kit' ? sound.pads[i]?.name?.trim() : ''
  const stock = own ? (DEFAULT_PADS as readonly string[]).indexOf(own) : i
  if (own && stock < 0) return own
  return t(`sampler.pads.${PAD_KEYS[stock] ?? PAD_KEYS[i] ?? 'kick'}`)
}

/** Shaping fields every sound has: a value the user set is carried to the next sound. */
const SHARED_SHAPING = ['attack', 'release', 'cutoff', 'resonance', 'octave', 'fine', 'glide', 'echo', 'echoTime', 'space'] as const

/**
 * A lane sound with another sound chosen. The same sound keeps its shaping. Another one starts from its own shaping,
 * but every shared field the user changed (attack, release, tone, resonance, octave, fine tune, glide, echo, room)
 * is kept; "hold" is kept from sample to sample; the synth's wave and detune come with the new synth.
 */
export function withSound(ls: LaneSound, sound: InstrumentSound | DrumSound): LaneSound {
  if (soundKey(sound) === soundKey(ls.sound)) return { ...ls, sound, shaping: ls.shaping }
  const oldDefault = defaultShaping(ls.sound)
  const shaping: Shaping = { ...defaultShaping(sound) }
  const keep = shaping as unknown as Record<string, unknown>
  const from = ls.shaping as unknown as Record<string, unknown>
  const was = oldDefault as unknown as Record<string, unknown>
  for (const k of SHARED_SHAPING) if (from[k] !== undefined && from[k] !== was[k]) keep[k] = from[k]
  if (sound.type === 'sample' && ls.sound.type === 'sample') shaping.hold = ls.shaping.hold
  return { ...ls, sound, shaping }
}

// ---- repeating content and linked copies ----

const posMod = (x: number, m: number): number => ((x % m) + m) % m

/** A repeating note clip's period in source seconds (its `bars` at its own tempo), or 0 when it does not repeat. */
export function clipLoopSec(clip: Pick<Clip, 'loop' | 'bars' | 'originalBpm' | 'trimEnd' | 'notes'>): number {
  return clip.loop ? clipBars(clip) * barSecAt(clipBpm(clip)) : 0
}

/**
 * The notes of a pattern [0, periodSec) repeated over [fromSrc, toSrc) (source seconds): each pass a copy with its
 * own id (`id~k`), a note cut where its pass ends. Notes outside the pattern are left out.
 */
export function unrollNotes(notes: readonly MidiNote[], periodSec: number, fromSrc: number, toSrc: number): MidiNote[] {
  if (!(periodSec > 0) || !(toSrc > fromSrc)) return []
  const pattern = notes.filter((n) => n.startSec >= -1e-9 && n.startSec < periodSec - 1e-9)
  const out: MidiNote[] = []
  const k0 = Math.floor(fromSrc / periodSec + 1e-9)
  const k1 = Math.ceil(toSrc / periodSec - 1e-9)
  for (let k = Math.max(0, k0); k < k1; k++) {
    for (const [i, n] of pattern.entries()) {
      const start = r6(n.startSec + k * periodSec)
      const dur = Math.min(n.durationSec, periodSec - n.startSec)
      if (start + dur <= fromSrc + 1e-9 || start >= toSrc - 1e-9) continue
      out.push({ ...n, id: `${n.id ?? `m${i}`}~${k}`, startSec: start, durationSec: r6(dur) })
    }
  }
  return out.sort((a, b) => a.startSec - b.startSec || a.note - b.note)
}

/**
 * The clip as the roll edits it: a repeating clip's pattern [0, bars) (whatever its window on the timeline), any
 * other clip as it is. clipToEvents / eventsToNotes / clipToHits take this in place of the clip.
 */
export function rollClip<T extends Pick<Clip, 'loop' | 'bars' | 'originalBpm' | 'trimStart' | 'trimEnd' | 'notes'>>(clip: T): T {
  const period = clipLoopSec(clip)
  return period ? { ...clip, trimStart: 0, trimEnd: r6(period) } : clip
}

/** Turning "Repeat the content" on or off: on fixes `bars` (the pattern stays what the clip holds now). */
export function loopPatch(clip: Pick<Clip, 'loop' | 'bars' | 'originalBpm' | 'trimEnd' | 'notes'>, on: boolean): Pick<Clip, 'loop' | 'bars'> {
  return on ? { loop: true, bars: clipBars(clip) } : { loop: false, bars: clipBars(clip) }
}

/** What linked copies share: the content, never the window, the place or the fades. */
const LINKED_FIELDS = ['notes', 'bars', 'loop', 'originalBpm', 'warpEnabled', 'instrument'] as const

/**
 * An edit of one clip as the edits of every clip linked to it: the clip gets the whole patch, each linked copy the
 * content part of it (notes, bars, repeat, tempo). Notes are copied, so the clips do not share one array.
 */
export function linkedPatch(
  lanes: readonly { clips: readonly Pick<Clip, 'id' | 'linkId'>[] }[], clipId: string, patch: Partial<Clip>,
): { clipId: string; patch: Partial<Clip> }[] {
  const out: { clipId: string; patch: Partial<Clip> }[] = [{ clipId, patch }]
  const self = lanes.flatMap((l) => l.clips).find((c) => c.id === clipId)
  if (!self?.linkId) return out
  const shared: Partial<Clip> = {}
  for (const k of LINKED_FIELDS) {
    if (!(k in patch)) continue
    const v = patch[k]
    ;(shared as Record<string, unknown>)[k] = k === 'notes' && Array.isArray(v) ? (v as MidiNote[]).map((n) => ({ ...n })) : v
  }
  if (!Object.keys(shared).length) return out
  for (const l of lanes) for (const c of l.clips) if (c.id !== clipId && c.linkId === self.linkId) out.push({ clipId: c.id, patch: { ...shared } })
  return out
}

/** Whether a cut, trim or erase of this clip moves its window only (its notes stay whole): repeating or linked. */
export const keepsNotesWhole = (clip: Pick<Clip, 'loop' | 'linkId'>): boolean => !!clip.loop || !!clip.linkId

// ---- notes heard in an audio clip, as a note clip ----

/**
 * Notes found in an audio clip's source (`notes` in the source file's seconds) as a note clip under it: only the notes
 * inside its window [trimStart, trimEnd) are kept (cut at its end), placed where the clip plays them on the timeline
 * (its warp counted), the clip starting at the bar at or before the audio clip and lasting to its end. With
 * `quantize`, starts and ends go to `gridSec` (a beat at most, so a coarse magnet does not pile notes together).
 * Drums go on channel 10 (9 counted from 0). Null when no note is left.
 */
export function audioNotesToClip(
  notes: readonly { note: number; startSec: number; durationSec: number; velocity: number }[],
  audio: Pick<Clip, 'timelineStart' | 'trimStart' | 'trimEnd' | 'warpEnabled' | 'originalBpm'>,
  projectBpm: number,
  o: { gridSec?: number; quantize?: boolean; label?: string; drums?: boolean } = {},
): Clip | null {
  const bpm = projectBpm || 120
  const sf = stretchFactor(audio, bpm) || 1
  const bar = barSecAt(bpm)
  const start = Math.floor(audio.timelineStart / bar + 1e-6) * bar
  const end = audio.timelineStart + (audio.trimEnd - audio.trimStart) * sf
  const bars = Math.max(1, Math.min(MAX_CLIP_BARS, Math.ceil((end - start) / bar - 1e-6)))
  const grid = o.quantize && o.gridSec && o.gridSec > 0 ? Math.min(o.gridSec, bar / EDITOR_BAR_QUARTERS) : 0
  const q = (x: number): number => (grid ? Math.round(x / grid) * grid : x)
  const out: MidiNote[] = []
  const seen = new Set<string>()
  for (const n of [...notes].sort((a, b) => a.startSec - b.startSec)) {
    if (n.startSec < audio.trimStart - 1e-9 || n.startSec >= audio.trimEnd) continue
    const srcEnd = Math.min(n.startSec + n.durationSec, audio.trimEnd)
    let s = audio.timelineStart + (n.startSec - audio.trimStart) * sf - start
    let e = audio.timelineStart + (srcEnd - audio.trimStart) * sf - start
    if (grid) { s = q(s); e = Math.max(s + grid, q(e)) }
    if (o.drums) e = s + ticksToSec(HIT_TICKS, bpm)
    if (s < 0 || s >= bars * bar - 1e-9) continue
    const key = `${n.note}@${Math.round(s * 1000)}`
    if (seen.has(key)) continue
    seen.add(key)
    out.push({
      id: `a${out.length}`, note: n.note, startSec: r6(s), durationSec: r6(Math.max(0.01, Math.min(e, bars * bar) - s)),
      velocity: Math.max(0.05, Math.min(1, n.velocity)), channel: o.drums ? 9 : 0,
    })
  }
  if (!out.length) return null
  // a note held into the next one of the same pitch (quantised onto it) is cut there
  for (let i = 0; i < out.length; i++) {
    const nx = out.find((m, j) => j > i && m.note === out[i].note && m.startSec > out[i].startSec)
    if (nx && out[i].startSec + out[i].durationSec > nx.startSec) out[i].durationSec = r6(nx.startSec - out[i].startSec)
  }
  return { ...newNoteClip(start, bars, bpm, o.label ?? ''), notes: out }
}

/**
 * Where a new clip of `lenSec` goes on a lane: at `at` when nothing is there, else at the first free spot after it
 * (the end of a clip in the way, as many times as needed). `clips` are the lane's clips with their timeline spans.
 */
export function firstFreeStart(clips: readonly { start: number; end: number }[], at: number, lenSec: number, stepSec = 0): number {
  const spans = [...clips].sort((a, b) => a.start - b.start)
  const up = (x: number): number => (stepSec > 0 ? Math.ceil(x / stepSec - 1e-6) * stepSec : x)
  let s = Math.max(0, at)
  for (let guard = 0; guard <= spans.length; guard++) {
    const hit = spans.find((c) => c.start < s + lenSec - 1e-6 && c.end > s + 1e-6)
    if (!hit) return s
    s = up(hit.end)
  }
  return s
}

// ---- a Sampler project (from Notes or a MIDI file) as Editor lanes ----

export interface NoteLaneSpec { name: string; kind: NoteLaneKind; sound: LaneSound; clips: Clip[] }

/**
 * The instrument and drum tracks of a Sampler project as Editor lanes, one note clip each, the clip at `startSec`
 * counted at `bpm` (the Editor project's tempo). Empty tracks and loop tracks are left out. The clip is as many
 * 4/4 bars as the project lasts (a 3/4 or 6/8 song is counted in quarters).
 */
export function projectToNoteLanes(p: SamplerProject, bpm: number, startSec: number): NoteLaneSpec[] {
  const bars = Math.max(1, Math.min(MAX_CLIP_BARS, Math.ceil(projectTicks(p) / EDITOR_TICKS_PER_BAR - 1e-9)))
  const out: NoteLaneSpec[] = []
  for (const tr of p.tracks) {
    let notes: MidiNote[]
    if (tr.kind === 'instrument') {
      notes = tr.notes.map((n) => ({ id: n.id, note: n.pitch, startSec: r6(ticksToSec(n.start, bpm)), durationSec: r6(ticksToSec(n.dur, bpm)), velocity: velIn(n.vel), channel: 0 }))
    } else if (tr.kind === 'drums') {
      notes = tr.hits.map((h) => ({ id: h.id, note: padToGm(h.pad), startSec: r6(ticksToSec(h.start, bpm)), durationSec: r6(ticksToSec(HIT_TICKS, bpm)), velocity: velIn(h.vel), channel: 9 }))
    } else continue
    if (!notes.length) continue
    const last = Math.max(...notes.map((n) => n.startSec + n.durationSec))
    const clipBarsN = Math.max(bars, Math.ceil(last / barSecAt(bpm) - 1e-6))
    const clip = { ...newNoteClip(startSec, clipBarsN, bpm, tr.name), notes }
    const sound: LaneSound = tr.kind === 'drums'
      ? { version: LANE_SOUND_VERSION, sound: tr.sound, shaping: tr.shaping, padGains: [...tr.padGains] }
      : { version: LANE_SOUND_VERSION, sound: tr.sound, shaping: tr.shaping }
    out.push({ name: tr.name, kind: tr.kind, sound, clips: [clip] })
  }
  return out
}
