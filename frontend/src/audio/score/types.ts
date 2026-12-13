/**
 * The note editor's data model: one YuE2 score (two monophonic voices, sections, a chord per bar) in plain,
 * immutable objects. Every edit returns a new Score, so undo is a list of Scores.
 *
 * Time is counted in ticks from the start of the first bar, 24 a quarter: a 1/32 note (the finest straight step the
 * ABC writes, L:1/32) is 3 ticks and a triplet eighth or sixteenth (8 and 4 ticks) is a whole number too. Bars can
 * change meter inside the song (ACE Music writes 9/8, 7/8, 3/4 bars into a 4/4 song): `barStart` and `barAt` turn
 * bars into ticks and back.
 */

/** Ticks in a quarter note. */
export const TPQ = 24
/** Ticks in a whole note. */
export const TICKS_PER_WHOLE = TPQ * 4
/** Ticks in a 1/32 note: the finest straight step (L:1/32). */
export const T32 = TICKS_PER_WHOLE / 32

export type SectionType = 'intro' | 'verse' | 'pre-chorus' | 'chorus' | 'bridge' | 'interlude' | 'outro'
export const SECTION_TYPES: readonly SectionType[] = ['intro', 'verse', 'pre-chorus', 'chorus', 'bridge', 'interlude', 'outro']

/** Typical length of a new section, in bars. */
export const DEFAULT_SECTION_BARS: Record<SectionType, number> = {
  intro: 4, verse: 8, 'pre-chorus': 4, chorus: 8, bridge: 4, interlude: 4, outro: 4,
}

export type VoiceId = 'vocal' | 'ins'
export const VOICES: readonly VoiceId[] = ['vocal', 'ins']

export interface Note {
  id: string
  /** MIDI note number (60 = middle C). */
  pitch: number
  /** Ticks from the start of the score. */
  start: number
  /** Ticks, at least 1. */
  dur: number
}

export interface Section {
  id: string
  type: SectionType
  /** What the user calls it ("Chorus 2"); YuE2's own scores have none. */
  label?: string
  /** First bar, 0-based. */
  startBar: number
  bars: number
}

export interface ChordSlot {
  /** 0-based bar. */
  bar: number
  /** Where in the bar, in beats of that bar's meter (0 = bar start, 2 = the middle of a 4/4 bar). Fractions happen
   *  (YuE2 sometimes puts a chord on the last beat of an intro's first bar). */
  beat: number
  /** As written: "Dm", "C/E", "F#m7b5". */
  name: string
}

export type Meter = [number, number]

/** The meter from a bar on (until the next change). */
export interface MeterChange {
  /** 0-based bar, at least 1 (bar 0 has the score's own `meter`). */
  bar: number
  meter: Meter
}

export interface Score {
  /** ABC K: value, normalised: tonic + mode suffix ("Dm", "C", "D#m", "Ador", "Gmix"). */
  key: string
  /** Quarter notes per minute. */
  tempo: number
  /** The meter of the first bar (of the whole song when `meters` is empty). */
  meter: Meter
  /** Meter changes inside the song: sorted by bar, each bar >= 1 and each meter other than the one before it. */
  meters?: MeterChange[]
  /** L: of the written ABC: 1/16 or 1/32. */
  unit: 16 | 32
  /** Length of the score in bars. */
  bars: number
  /** Sorted by startBar, not overlapping; bars between sections are allowed. */
  sections: Section[]
  /** Sorted by bar, then beat. */
  chords: ChordSlot[]
  /** Each voice is sorted by start and monophonic (notes do not overlap). */
  voices: { vocal: Note[]; ins: Note[] }
  /** T: of the ABC. */
  title?: string
}

/** What bar arithmetic needs of a score: its first meter and the changes. */
export type MeterMap = Pick<Score, 'meter' | 'meters'>

/** Ticks in one bar of the meter. */
export function ticksPerBar(meter: Meter): number {
  return Math.max(1, Math.round((meter[0] * TICKS_PER_WHOLE) / meter[1]))
}

/** Ticks in one beat of the meter (a quarter in 4/4, an eighth in 6/8). */
export function ticksPerBeat(meter: Meter): number {
  return TICKS_PER_WHOLE / meter[1]
}

export const sameMeter = (a: Meter, b: Meter): boolean => a[0] === b[0] && a[1] === b[1]

/** The meter of a bar (bars past the end keep the last meter). */
export function meterAt(score: MeterMap, bar: number): Meter {
  let m = score.meter
  for (const c of score.meters ?? []) {
    if (c.bar > bar) break
    m = c.meter
  }
  return m
}

/** Ticks in a bar. */
export function barLength(score: MeterMap, bar: number): number {
  return ticksPerBar(meterAt(score, bar))
}

/** The tick a bar starts at (bars past the end go on in the last meter). */
export function barStart(score: MeterMap, bar: number): number {
  const ch = score.meters ?? []
  if (!ch.length || bar <= 0) return bar * ticksPerBar(score.meter)
  let t = 0
  let from = 0
  let tpb = ticksPerBar(score.meter)
  for (const c of ch) {
    if (c.bar >= bar) break
    t += (c.bar - from) * tpb
    from = c.bar
    tpb = ticksPerBar(c.meter)
  }
  return t + (bar - from) * tpb
}

/** The bar a tick is in (ticks past the end go on in the last meter; negative ticks give bar 0). */
export function barAt(score: MeterMap, tick: number): number {
  const ch = score.meters ?? []
  if (!ch.length) return Math.max(0, Math.floor(tick / ticksPerBar(score.meter)))
  let t = 0
  let from = 0
  let tpb = ticksPerBar(score.meter)
  for (const c of ch) {
    const end = t + (c.bar - from) * tpb
    if (tick < end) break
    t = end
    from = c.bar
    tpb = ticksPerBar(c.meter)
  }
  return Math.max(0, from + Math.floor((tick - t) / tpb))
}

/** The meter of every bar of the score, one entry a bar. */
export function barMeters(score: MeterMap & { bars: number }): Meter[] {
  const out: Meter[] = []
  let m = score.meter
  let i = 0
  const ch = score.meters ?? []
  for (let b = 0; b < score.bars; b++) {
    while (i < ch.length && ch[i].bar <= b) m = ch[i++].meter
    out.push(m)
  }
  return out
}

/** `meter` and `meters` from one meter a bar (the inverse of `barMeters`); an empty list keeps `first`. */
export function metersFromBars(perBar: Meter[], first: Meter): MeterMap {
  if (!perBar.length) return { meter: first, meters: [] }
  const meters: MeterChange[] = []
  for (let b = 1; b < perBar.length; b++) if (!sameMeter(perBar[b], perBar[b - 1])) meters.push({ bar: b, meter: perBar[b] })
  return { meter: perBar[0], meters }
}

/** The bar and the beat (in that bar's meter) of a tick. */
export function slotAt(score: MeterMap, tick: number): { bar: number; beat: number } {
  const bar = barAt(score, tick)
  return { bar, beat: (tick - barStart(score, bar)) / ticksPerBeat(meterAt(score, bar)) }
}

/** Total length of the score in ticks. */
export function scoreTicks(score: MeterMap & { bars: number }): number {
  return barStart(score, score.bars)
}

/** Seconds per tick at the score's tempo. */
export function secPerTick(score: Pick<Score, 'tempo'>): number {
  return 60 / (Math.max(1, score.tempo) * TPQ)
}

/** The chord's position in ticks from the start of the score. */
export function chordTick(chord: ChordSlot, score: MeterMap): number {
  return barStart(score, chord.bar) + Math.round(chord.beat * ticksPerBeat(meterAt(score, chord.bar)))
}

let seq = 0
/** A fresh id for a note or a section ("n1a", "s1b"...): unique within this page. */
export function newId(prefix = 'n'): string {
  seq++
  return prefix + seq.toString(36)
}

export function emptyScore(opts: Partial<Pick<Score, 'key' | 'tempo' | 'meter' | 'unit' | 'bars' | 'title'>> = {}): Score {
  return {
    key: opts.key ?? 'C',
    tempo: opts.tempo ?? 100,
    meter: opts.meter ?? [4, 4],
    meters: [],
    unit: opts.unit ?? 16,
    bars: opts.bars ?? 0,
    sections: [],
    chords: [],
    voices: { vocal: [], ins: [] },
    ...(opts.title != null ? { title: opts.title } : {}),
  }
}

/** All notes of both voices with their voice. */
export function allNotes(score: Score): { voice: VoiceId; note: Note }[] {
  return [
    ...score.voices.vocal.map((note) => ({ voice: 'vocal' as const, note })),
    ...score.voices.ins.map((note) => ({ voice: 'ins' as const, note })),
  ]
}

/** The voice a note id lives in, or null. */
export function voiceOf(score: Score, id: string): VoiceId | null {
  if (score.voices.vocal.some((n) => n.id === id)) return 'vocal'
  if (score.voices.ins.some((n) => n.id === id)) return 'ins'
  return null
}

/** The section the bar is in, or null. */
export function sectionAt(score: Score, bar: number): Section | null {
  return score.sections.find((s) => bar >= s.startBar && bar < s.startBar + s.bars) ?? null
}

/** A section type from a lyrics tag or an ABC comment: "Verse 2", "pre chorus", "Припев", "Final Chorus", "hook". */
export function sectionTypeFromTag(tag: string): SectionType | null {
  const t = tag.toLowerCase().replace(/[\[\]()]/g, '').replace(/[\s_]*\d+\s*$/, '').replace(/ё/g, 'е').trim()
  if (!t) return null
  if (/^(pre[\s-]?chorus|prechorus|build[\s-]?up|пред[\s-]?припев|перед\s*припевом)/.test(t)) return 'pre-chorus'
  if (/^(post[\s-]?chorus)/.test(t)) return 'chorus'
  if (/(^|\s)(chorus|hook|refrain|припев|рефрен|хук)(?![\p{L}\p{N}_])/u.test(t) || /припев|рефрен/.test(t)) return 'chorus'
  if (/^(verse|куплет|стих)/.test(t)) return 'verse'
  if (/^(intro|вступление|интро|начало)/.test(t)) return 'intro'
  if (/^(bridge|бридж|мост|переход)/.test(t)) return 'bridge'
  if (/^(interlude|instrumental|inst|solo|break|проигрыш|соло|инструментал|брейк)/.test(t)) return 'interlude'
  if (/^(outro|ending|end|coda|fade|концовка|аутро|финал|кода|окончание|завершение)/.test(t)) return 'outro'
  return null
}
