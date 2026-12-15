import { parseAbcToMidi, keySignature } from './abcParser.ts'
import { barChord, detectKey, lengthText, spellNote } from './abcWriter.ts'
import { barSecAt, planClip, planClipNotes } from './noteClips.ts'
import { heardNoteClips } from './laneFreeze.ts'
import { parseKey } from './score/theory.ts'
import { TPQ } from './score/types.ts'
import { DEFAULT_PADS, padToGm } from './samplerProject.ts'
import type { TimelineLane, TimelineProject } from './timelineTypes.ts'
import type { MidiNote } from './miniMidiPlayer.ts'
import type { PartNote } from './partTemplates.ts'

/**
 * "Write a part" with the prompt assistant: what the part is written over (the chords of the other tracks bar by bar,
 * the melody, the key), the text the assistant gets, and the readers of what it answers: an ABC body (L:1/8, a bar
 * per `|`) for a pitched part, a grid of sixteenths per drum for drums. Pure: runs in a plain Node test.
 */

/** Bars the assistant writes at most (its reply grows with them; a longer part: write it again further on). */
export const MAX_ASSISTANT_BARS = 8

type Span = { note: number; start: number; end: number }

export { heardNoteClips }

/** What a lane's note clips play in [from, to) (timeline seconds), as spans in seconds from `from`. */
function laneSpans(lane: TimelineLane, bpm: number, from: number, to: number): Span[] {
  const out: Span[] = []
  for (const c of heardNoteClips(lane, bpm)) {
    if (c.muted) continue
    for (const p of planClipNotes(planClip(c, bpm), from, to)) out.push({ note: p.note, start: p.at - from, end: p.at - from + p.held })
  }
  return out
}

/** The song's key: the one chosen in the roll, else found from every instrument track's notes (frozen ones too). */
export function songKeyOf(project: TimelineProject): string {
  if (project.key && parseKey(project.key)) return project.key
  const bpm = project.bpm || 120
  const notes = project.lanes.filter((l) => l.kind === 'instrument').flatMap((l) => heardNoteClips(l, bpm)).flatMap((c) => c.notes ?? [])
  return detectKey(notes.map((n) => ({ note: n.note, start: n.startSec, end: n.startSec + n.durationSec })))
}

export interface PartContext {
  bpm: number
  bars: number
  key: string
  /** One chord a bar from the other instrument tracks ('' for a bar with no notes under it). */
  chords: string[]
  /** The other tracks' highest line (the melody), in ticks from the part's start; empty when there is none. */
  melody: PartNote[]
  /** The melody's track name. */
  melodyLane: string | null
}

/**
 * What a part on `laneId` from `fromSec` for `bars` bars is written over: the other instrument tracks (frozen ones
 * by their kept notes; drums, muted tracks and the lane itself left out), chords per bar and the highest track as the
 * melody.
 */
export function partContext(project: TimelineProject, laneId: string, fromSec: number, bars: number): PartContext {
  const bpm = project.bpm || 120
  const bar = barSecAt(bpm)
  const to = fromSec + bars * bar
  const all: Span[] = []
  let melody: Span[] = []
  let melodyLane: string | null = null
  let best = -Infinity
  for (const l of project.lanes) {
    if (l.id === laneId || l.kind !== 'instrument' || l.settings?.muted) continue
    const spans = laneSpans(l, bpm, fromSec, to)
    if (!spans.length) continue
    all.push(...spans)
    const mean = spans.reduce((a, s) => a + s.note, 0) / spans.length
    if (mean > best) { best = mean; melody = spans; melodyLane = l.name }
  }
  const chords = Array.from({ length: bars }, (_, b) => barChord(all, b * bar, (b + 1) * bar))
  const tick = (sec: number): number => Math.round((sec * bpm * TPQ) / 60)
  // the melody's top note at each onset
  const byStart = new Map<number, Span>()
  for (const s of melody) { const k = tick(s.start); const o = byStart.get(k); if (!o || s.note > o.note) byStart.set(k, s) }
  const mel: PartNote[] = [...byStart.entries()].sort((a, b) => a[0] - b[0]).map(([start, s]) => ({ pitch: s.note, start, dur: Math.max(1, tick(s.end) - start), vel: 96 }))
  return { bpm, bars, key: songKeyOf(project), chords, melody: mel, melodyLane }
}

/** Notes (ticks) as an ABC body in L:1/8 in the key: the top note at each eighth, a bar per `|`. */
export function melodyAbc(notes: readonly PartNote[], bars: number, key: string): string {
  const eighth = TPQ / 2
  const slots = bars * 8
  const at: (number | null)[] = Array(slots).fill(null)
  const held: boolean[] = Array(slots).fill(false)
  for (const n of notes) {
    const s = Math.round(n.start / eighth)
    const e = Math.max(s + 1, Math.round((n.start + n.dur) / eighth))
    if (s < 0 || s >= slots) continue
    if (at[s] == null || (at[s] as number) < n.pitch) at[s] = n.pitch
    for (let i = s + 1; i < Math.min(slots, e); i++) held[i] = true
  }
  const sig = keySignature(key)
  const flats = Object.values(sig).some((v) => v < 0)
  const out: string[] = []
  for (let b = 0; b < bars; b++) {
    const acc: Record<string, number> = {}
    let bar = ''
    let i = b * 8
    while (i < (b + 1) * 8) {
      const p = at[i]
      let len = 1
      while (i + len < (b + 1) * 8 && at[i + len] == null && (p == null ? !held[i + len] : held[i + len])) len++
      if (p == null) bar += `z${lengthText(len)} `
      else {
        const tok = spellNote(p, (l, o) => acc[l + o] ?? sig[l] ?? 0, flats)
        const m = /^(\^|_|=)?([A-Ga-g])([',]*)/.exec(tok)
        if (m?.[1]) {
          let oct = m[2] === m[2].toUpperCase() ? 4 : 5
          for (const c of m[3]) oct += c === "'" ? 1 : -1
          acc[m[2].toUpperCase() + oct] = m[1] === '^' ? 1 : m[1] === '_' ? -1 : 0
        }
        bar += `${tok}${lengthText(len)} `
      }
      i += len
    }
    out.push(bar.trim())
  }
  return out.map((b) => `${b} |`).join(' ')
}

export type PartRole = 'bass' | 'melody' | 'chords'

/**
 * The part a track most likely wants, for "Write a part": from its sound and its name first (a bass sound or a track
 * called "Bass" asks for a bass, "Pad" or "Piano" for chords, "Lead" for a melody), from how low its notes are only
 * when neither says. Russian and English names.
 */
export function guessRole(o: { name?: string; soundName?: string; preset?: string | null; pitches?: readonly number[] }): PartRole {
  const words = `${o.preset ?? ''} ${o.soundName ?? ''} ${o.name ?? ''}`.toLowerCase()
  if (/bass|бас(?!с)|808|sub\b/.test(words)) return 'bass'
  if (/pad|chord|keys|piano|organ|string|пэд|пад|аккорд|клавиш|пиан|орган|струн/.test(words)) return 'chords'
  if (/lead|melod|vocal|voice|flute|лид|мелод|голос|флейт/.test(words)) return 'melody'
  const ps = o.pitches ?? []
  if (!ps.length) return 'melody'
  return ps.reduce((a, p) => a + p, 0) / ps.length >= 52 ? 'melody' : 'bass'
}

/** The text the assistant's "notes-part" task gets (at most 4000 characters). */
export function partIdea(ctx: PartContext, o: { kind: 'pitched' | 'drums'; role?: PartRole; request: string; pads?: readonly string[] }): string {
  // a drum part is one bar the Editor repeats: its count of bars is not asked
  const lines = [o.kind === 'drums' ? `BPM ${Math.round(ctx.bpm)}.` : `BPM ${Math.round(ctx.bpm)}. ${ctx.bars} bars of 4/4. Key ${ctx.key}.`]
  if (o.kind === 'pitched' && ctx.chords.some((c) => c)) lines.push(`Chords: | ${ctx.chords.map((c) => c || '-').join(' | ')} |`)
  if (o.kind === 'pitched' && ctx.melody.length && o.role !== 'melody') {
    const m = melodyAbc(ctx.melody, ctx.bars, ctx.key)
    if (m.length < 1800) lines.push(`Melody (ABC, L:1/8): ${m}`)
  }
  if (o.kind === 'drums') lines.push(`Drums: ${(o.pads ?? DEFAULT_PADS).join(', ')}.`)
  lines.push(`Part: ${o.kind === 'drums' ? 'drums' : o.role ?? 'melody'}.`)
  const req = o.request.replace(/\s+/g, ' ').trim()
  if (req) lines.push(`Request: ${req}`)
  return lines.join('\n').slice(0, 4000)
}

export class PartParseError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'PartParseError'
  }
}

/** The pitch range a part's notes are folded into, by its role. */
export const ROLE_RANGES: Record<PartRole, [number, number]> = { bass: [28, 55], melody: [57, 84], chords: [48, 76] }

/** Bars written in an ABC body: the pieces between `|` that hold a note or a rest. */
export function abcBars(body: string): number {
  return body.split('|').filter((b) => /[A-Ga-gzx]/.test(b.replace(/"[^"]*"/g, ''))).length
}

/** The ABC body of an assistant's reply: fences, header fields, chord symbols, comments and words around it left out. */
export function abcBody(text: string): { body: string; unit: string | null; key: string | null } {
  let unit: string | null = null
  let key: string | null = null
  const body: string[] = []
  for (const raw of text.replace(/```[a-z]*/gi, '\n').split(/\r?\n/)) {
    const line = raw.replace(/%.*$/, '').trim()
    if (!line) continue
    const field = /^([A-Za-z])\s*:\s*(.*)$/.exec(line)
    if (field) {
      if (field[1] === 'L') unit = field[2].trim()
      else if (field[1] === 'K') key = field[2].trim()
      continue
    }
    // a line of words, not notes
    const bare = line.replace(/"[^"]*"/g, '')
    if (!line.includes('|') && (/[a-z]{4,}/.test(bare) || !/^[A-Ga-gzZx^_=,'0-9/ \t[\]()<>.\-~:]*$/.test(bare))) continue
    body.push(line.replace(/"[^"]*"/g, '').replace(/\[V:[^\]]*\]/g, ''))
  }
  return { body: body.join(' ').replace(/\|\]|\|\||:\||\|:/g, '|'), unit, key }
}

export interface ParsedPart {
  notes: MidiNote[]
  /** Bars the reply had (it may differ from the bars asked: the part then is cut or shorter). */
  barsWritten: number
}

/**
 * A pitched part from the assistant's ABC: read as notes at the project tempo, cut at `bars`, each note moved by
 * octaves into `range`. Throws PartParseError when nothing can be read.
 */
export function parsePitchedPart(text: string, o: { bpm: number; bars: number; key: string; range: [number, number] }): ParsedPart {
  const { body, unit, key } = abcBody(text)
  if (!body.trim() || !/[A-Ga-g]/.test(body)) throw new PartParseError('no notes in the reply')
  const k = key && parseKey(key) ? key : o.key
  const abc = `X:1\nM:4/4\nL:${unit && /^1\/\d+$/.test(unit) ? unit : '1/8'}\nQ:1/4=${Math.round(o.bpm)}\nK:${k}\n${body}\n`
  let notes: MidiNote[]
  try {
    notes = parseAbcToMidi(abc, o.bpm)
  } catch {
    throw new PartParseError('the notes could not be read')
  }
  const end = o.bars * barSecAt(o.bpm)
  const [lo, hi] = o.range
  const out: MidiNote[] = []
  for (const n of notes) {
    if (!(n.startSec < end - 1e-6) || !Number.isFinite(n.note)) continue
    let p = n.note
    while (p < lo) p += 12
    while (p > hi) p -= 12
    out.push({ id: `w${out.length}`, note: p, startSec: Math.round(n.startSec * 1e6) / 1e6, durationSec: Math.round(Math.max(0.02, Math.min(n.durationSec, end - n.startSec)) * 1e6) / 1e6, velocity: 0.75, channel: 0 })
  }
  if (!out.length) throw new PartParseError('no notes in the reply')
  return { notes: out, barsWritten: abcBars(body) }
}

/** Drum names the assistant may use, to the pads (DEFAULT_PADS order). */
const DRUM_ALIASES: [RegExp, number][] = [
  [/^(kick|bass ?drum|bd|kick ?drum)$/i, 0],
  [/^(snare|snare ?drum|sd|sn)$/i, 1],
  [/^(closed ?hat|closed ?hi-?hat|hi-?hat|hihat|hat|hh|ch|closed)$/i, 2],
  [/^(open ?hat|open ?hi-?hat|oh|open)$/i, 3],
  [/^(clap|hand ?clap|cp)$/i, 4],
  [/^(low ?tom|tom|toms|lt|floor ?tom)$/i, 5],
  [/^(rim|rimshot|rim ?shot|rs|side ?stick)$/i, 6],
  [/^(crash|cymbal|crash ?cymbal|cr|ride)$/i, 7],
]

/** A drum's name as a pad: one of the kit's own names, or a usual drum name. */
export function padOf(name: string, padNames: readonly string[] = DEFAULT_PADS): number | null {
  const n = name.trim().replace(/[*_`]/g, '').toLowerCase()
  const own = padNames.findIndex((p) => p.toLowerCase() === n)
  if (own >= 0) return own
  for (const [re, pad] of DRUM_ALIASES) if (re.test(n)) return pad
  return null
}

export interface ParsedGrid {
  /** Hits as part notes (General MIDI drums, ticks). */
  notes: PartNote[]
  /** Bars the part has once whole bars are repeated (the fewest of the lines; under `bars` when a line is cut short). */
  barsWritten: number
}

/**
 * A drum part from the assistant's grid: one line a drum, "kick: x... x... x... x...", 16 steps a bar (the assistant
 * writes one bar, repeated over the part); x a hit, X a loud one, o a soft one, anything else a rest. Throws
 * PartParseError when no line can be read.
 */
export function parseDrumGrid(text: string, bars: number, padNames: readonly string[] = DEFAULT_PADS): ParsedGrid {
  const notes: PartNote[] = []
  let barsWritten = Infinity
  let lines = 0
  const step = TPQ / 4
  for (const raw of text.replace(/```[a-z]*/gi, '\n').split(/\r?\n/)) {
    const m = /^\s*[-*•]?\s*[*_`]*([A-Za-z][A-Za-z \-]*?)[*_`]*\s*[:=]\s*`?([xXoO.\-_|0-9 ]+?)`?\s*$/.exec(raw)
    if (!m) continue
    const pad = padOf(m[1], padNames)
    if (pad == null) continue
    // four beats with one a step long or short: each beat is 4 steps (the assistant's server does the same)
    let groups = m[2].trim().split(/[\s|]+/).filter((g) => g.length > 0)
    if (groups.length === 4 && groups.some((g) => g.length !== 4) && groups.every((g) => g.length >= 3 && g.length <= 5)) {
      groups = groups.map((g) => (g + '....').slice(0, 4))
    }
    let steps = groups.join('')
    if (!steps.length) continue
    lines++
    // a line of 8 steps is in eighths: each step doubled with a rest (the assistant's server does the same)
    if (steps.length === 8) steps = steps.split('').map((c) => `${c}.`).join('')
    // a step or two too many or too few in a one-bar line: it is one bar
    if (steps.length % 16 && steps.length < 19) steps = (steps + '.'.repeat(16)).slice(0, 16)
    // whole bars for a longer part: they are repeated
    if (steps.length % 16 === 0 && steps.length < bars * 16) steps = steps.repeat(Math.ceil((bars * 16) / steps.length))
    barsWritten = Math.min(barsWritten, bars, Math.floor(steps.length / 16))
    for (let i = 0; i < Math.min(steps.length, bars * 16); i++) {
      const c = steps[i]
      const vel = c === 'X' || c === 'O' ? 120 : c === 'x' || /[1-9]/.test(c) ? 100 : c === 'o' ? 76 : 0
      if (vel) notes.push({ pitch: padToGm(pad), start: i * step, dur: step, vel })
    }
  }
  if (!lines || !notes.length) throw new PartParseError('no drum lines in the reply')
  return { notes: notes.sort((a, b) => a.start - b.start || a.pitch - b.pitch), barsWritten: Number.isFinite(barsWritten) ? barsWritten : 0 }
}
