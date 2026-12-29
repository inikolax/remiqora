import { T32, TPQ, barAt, barLength, barStart, chordTick, meterAt, sameMeter } from './types.ts'
import type { Note, Score, VoiceId } from './types'
import { parseKey, spellPitch } from './theory.ts'

/**
 * A Score as ABC in YuE2's own layout, the one it follows best:
 *
 *   X:1 / T: / M: / L:1/16 / Q:1/4=95 / V: Vocal ... / V: Ins ... / K:Dm
 *   % verse
 *   V: Vocal
 *   "Dm"A4A4A4A4|"Gm"G4B4B4z2D2|...      four bars a line, a chord symbol where each chord starts
 *   V: Ins
 *   Z4|                                  whole-bar rests when the instrument is silent
 *
 * Lines break at section borders (a section's last line may hold fewer than four bars) and the section's name is
 * a comment before its first line. Lengths are split the way YuE2 splits them (14 sixteenths = 12 + 2, tied when it
 * is a note), accidentals are written against the key signature and the accidentals already in the bar, no spaces.
 * The comment holds only the section's type (labels are not kept in the ABC), and ABC marks only where a section
 * starts: bars left between sections join the section before them when the text is read back.
 *
 * A meter change inside the song is written as ACE Music writes it: lines break at the bar it starts at too, and that
 * line of each voice opens with its own "M:7/8" line under the "V:" line. Triplets are written "(3" a group, on beats
 * from the bar start (see `planBar`); every bar adds up to its own length, whatever has to be rounded.
 */

export interface WriteOptions {
  /** T: (the score's own title by default). */
  title?: string
}

/**
 * The layout of one bar: its cut points (note starts and ends, chord symbols, the edges and slots of triplet groups)
 * and the triplet groups. A group covers a quarter, an eighth or a sixteenth from the bar start and is written "(3"
 * (three in the time of two): a plain one holds three equal slots (triplet eighths in a quarter, sixteenths in an
 * eighth, thirty-seconds in a sixteenth; a note over two of them is tied); a free one holds whatever its points cut
 * it into, each piece written at 3/2 of its length, and is written "(3:2:n" when it is not three pieces. Points that
 * neither the straight 1/32 grid nor a group can hold (quintuplets, say) are rounded from the bar start.
 */
interface Group { a: number; len: number; /** Equal slots (a plain group), or none (a free one). */ slot?: number }
interface BarPlan {
  b0: number
  b1: number
  points: number[]
  groups: Group[]
  /** Some point is neither on the straight grid nor in a group: it is rounded (to 1/32, the finer L). */
  rounded: boolean
}

function groupsIn(b0: number, a: number, len: number, points: number[], nested = false): Group[] | null {
  const ps = points.filter((p) => p > a && p < a + len)
  if (ps.every((p) => (p - b0) % T32 === 0)) return []
  const canGroup = len === TPQ || len === TPQ / 2 || len === TPQ / 4
  if (canGroup && ps.every((p) => (p - a) % (len / 3) === 0)) return [{ a, len, slot: len / 3 }]
  const h = len / 2
  if (canGroup && len > TPQ / 4) {
    // each half on its own: straight, or plain groups (the form every ABC reader knows)
    const l = groupsIn(b0, a, h, points, true)
    const r = l && groupsIn(b0, a + h, h, points, true)
    if (l && r) return [...l, ...r]
  }
  // triplet and straight steps mixed: one free group over the whole window (pieces on the 1/32-triplet grid)
  if (canGroup && ps.every((p) => (p - a) % 2 === 0)) return [{ a, len }]
  if (nested) return null
  if (canGroup && len > TPQ / 4) return [...groupsIn(b0, a, h, points)!, ...groupsIn(b0, a + h, h, points)!]
  return [] // rounded
}

function planBar(score: Score, bar: number, notes: Note[], chordTicks: number[]): BarPlan {
  const b0 = barStart(score, bar)
  const b1 = b0 + barLength(score, bar)
  const cuts = new Set<number>([b0, b1])
  for (const n of notes) {
    cuts.add(Math.max(b0, n.start))
    cuts.add(Math.min(b1, n.start + n.dur))
  }
  for (const t of chordTicks) if (t > b0 && t < b1) cuts.add(t)
  const points = [...cuts]
  // windows from the bar start: quarters, then what is left of the bar in eighths, sixteenths and the rest
  const groups: Group[] = []
  let w = b0
  while (w < b1) {
    const left = b1 - w
    const len = left >= TPQ ? TPQ : left >= TPQ / 2 ? TPQ / 2 : left >= TPQ / 4 ? TPQ / 4 : left
    groups.push(...groupsIn(b0, w, len, points)!)
    w += len
  }
  // each group's edges (and a plain group's slots) are cuts of their own
  for (const g of groups) {
    cuts.add(g.a)
    cuts.add(g.a + g.len)
    if (g.slot) for (let t = g.a + g.slot; t < g.a + g.len; t += g.slot) cuts.add(t)
  }
  const inGroup = (p: number): boolean => groups.some((g) => p >= g.a && p <= g.a + g.len)
  const rounded = points.some((p) => (p - b0) % T32 !== 0 && !inGroup(p))
  return { b0, b1, points: [...cuts].sort((x, y) => x - y), groups, rounded }
}

/** Whether a bar needs L:1/32: a group's piece whose 3/2 length is not a whole 1/16, or points to round. */
const needs32 = (plan: BarPlan): boolean =>
  plan.rounded || plan.groups.some((g) => plan.points.some((p) => p >= g.a && p <= g.a + g.len && (p - g.a) % 4 !== 0))

/** The chords of the score by tick. */
function chordMap(score: Score): Map<number, string> {
  const m = new Map<number, string>()
  for (const c of score.chords) m.set(chordTick(c, score), c.name)
  return m
}

/** The notes of one voice, bar by bar. */
function notesByBar(score: Score, notes: Note[]): Note[][] {
  const out: Note[][] = Array.from({ length: score.bars }, () => [])
  for (const n of notes) {
    const first = barAt(score, n.start)
    const last = Math.min(score.bars - 1, barAt(score, n.start + n.dur - 1))
    for (let b = first; b <= last; b++) out[b].push(n)
  }
  return out
}

/** Every bar's plan, for both voices (the vocal's with the chord symbols). */
function planScore(score: Score): { vocal: BarPlan[]; ins: BarPlan[] } {
  const chordTicks = [...chordMap(score).keys()]
  const vocal = notesByBar(score, score.voices.vocal)
  const ins = notesByBar(score, score.voices.ins)
  return {
    vocal: vocal.map((ns, b) => planBar(score, b, ns, chordTicks)),
    ins: ins.map((ns, b) => planBar(score, b, ns, [])),
  }
}

/** The L: the score is written with: its own unit, or 1/32 when a note sits off the 1/16 grid, a triplet group holds
 *  a piece only 1/32 can write (triplet eighths and sixteenths are written in either unit) or a bar has points to
 *  round (they are rounded to the finer grid). */
export function effectiveUnit(score: Score): 16 | 32 {
  return unitFor(score, planScore(score))
}

function unitFor(score: Score, plans: { vocal: BarPlan[]; ins: BarPlan[] }): 16 | 32 {
  if (score.unit === 32) return 32
  const odd = (t: number): boolean => {
    const rel = t - barStart(score, barAt(score, t))
    return rel % T32 === 0 && rel % (2 * T32) !== 0
  }
  const offGrid = [...score.voices.vocal, ...score.voices.ins].some((n) => odd(n.start) || odd(n.start + n.dur)) ||
    score.chords.some((c) => odd(chordTick(c, score)))
  return offGrid || [...plans.vocal, ...plans.ins].some(needs32) ? 32 : 16
}

/** Lengths YuE2 writes in one piece: 1, 2, 3, 4, 6, 8, 12, 16, 24, 32... (plain and dotted values). */
const PIECES = [128, 96, 64, 48, 32, 24, 16, 12, 8, 6, 4, 3, 2, 1]
function splitLength(units: number): number[] {
  const out: number[] = []
  let left = units
  while (left > 0) {
    const p = PIECES.find((x) => x <= left)!
    out.push(p)
    left -= p
  }
  return out
}

const lenText = (units: number): string => (units === 1 ? '' : String(units))

const ACC: Record<number, string> = { [-2]: '__', [-1]: '_', 0: '=', 1: '^', 2: '^^' }

export function scoreToAbc(score: Score, opts: WriteOptions = {}): string {
  const plans = planScore(score)
  const unit = unitFor(score, plans)
  const tpu = (32 / unit) * T32 // ticks per unit of L
  const sig = (parseKey(score.key) ?? parseKey('C')!).signature

  const head = [
    'X:1',
    `T:${(opts.title ?? score.title ?? '').replace(/[\r\n]/g, ' ')}`,
    `M:${score.meter[0]}/${score.meter[1]}`,
    `L:1/${unit}`,
    `Q:1/4=${Math.max(1, Math.round(score.tempo))}`,
    'V: Vocal clef=treble name="Vocal Melody" snm="Vocal"',
    'V: Ins clef=treble name="Ins Melody" snm="Inst."',
    `K:${score.key}`,
  ]

  // chords by tick, for the vocal voice
  const chordAt = chordMap(score)

  const renderBar = (plan: BarPlan, notes: Note[], withChords: boolean): string => {
    const { b0, b1, points, groups } = plan
    const barAcc: Record<string, number> = {}
    const spell = (pitch: number): string => {
      const s = spellPitch(pitch, score.key)
      const lk = s.letter + s.octave
      const now = barAcc[lk] ?? sig[s.letter] ?? 0
      let acc = ''
      if (now !== s.alter) {
        acc = ACC[s.alter] ?? ''
        barAcc[lk] = s.alter
      }
      let name = s.octave >= 5 ? s.letter.toLowerCase() : s.letter
      if (s.octave > 5) name += "'".repeat(s.octave - 5)
      if (s.octave < 4) name += ','.repeat(4 - s.octave)
      return acc + name
    }
    // the pieces of each stretch between two points: in a group at 3/2 of its length, elsewhere straight; lengths
    // are counted from the window's start and rounded there, so a bar always adds up to its length
    const segs: { from: number; note: Note | undefined; pieces: number[]; group: Group | undefined }[] = []
    for (let i = 0; i < points.length - 1; i++) {
      const from = points[i]
      const to = points[i + 1]
      const group = groups.find((g) => from >= g.a && from < g.a + g.len)
      const at = (t: number): number => group ? Math.round(((t - group.a) * 3) / 2 / tpu) : Math.round((t - b0) / tpu)
      const units = at(to) - at(from)
      const note = notes.find((n) => n.start <= from && n.start + n.dur >= to)
      segs.push({ from, note, pieces: units > 0 ? splitLength(units) : [], group })
    }
    let out = ''
    let open: Group | undefined
    for (let i = 0; i < segs.length; i++) {
      const { from, note, pieces, group } = segs[i]
      if (withChords && chordAt.has(from)) out += `"${chordAt.get(from)}"`
      if (!pieces.length) continue // rounded away
      if (group && group !== open) {
        const n = segs.reduce((k, s) => k + (s.group === group ? s.pieces.length : 0), 0)
        out += n === 3 ? '(3' : `(3:2:${n}`
      }
      open = group
      if (!note) {
        out += pieces.map((u) => 'z' + lenText(u)).join('')
        continue
      }
      const tok = spell(note.pitch)
      const next = segs.slice(i + 1).find((s) => s.pieces.length)
      const continues = next ? next.note === note : note.start + note.dur > b1
      out += pieces.map((u, k) => tok + lenText(u) + (k < pieces.length - 1 || continues ? '-' : '')).join('')
    }
    return out + '|'
  }

  const voiceLine = (voice: VoiceId, from: number, to: number, bars: Note[][], barPlans: BarPlan[]): string => {
    let line = ''
    let silent = 0
    const flush = (): void => {
      if (silent) line += silent === 1 ? 'Z|' : `Z${silent}|`
      silent = 0
    }
    for (let b = from; b < to; b++) {
      // a bar with nothing in it (no notes, and in the vocal no chord) is a whole-bar rest, as YuE2 writes it
      const b0 = barStart(score, b)
      const b1 = b0 + barLength(score, b)
      const hasChord = voice === 'vocal' && [...chordAt.keys()].some((t) => t >= b0 && t < b1)
      if (!bars[b].length && !hasChord) { silent++; continue }
      flush()
      line += renderBar(barPlans[b], bars[b], voice === 'vocal')
    }
    flush()
    return line
  }

  const vocalBars = notesByBar(score, score.voices.vocal)
  const insBars = notesByBar(score, score.voices.ins)

  // lines: four bars each, broken at section borders and meter changes
  const borders = new Set<number>([0, score.bars])
  for (const s of score.sections) {
    if (s.startBar < score.bars) borders.add(Math.max(0, s.startBar))
    if (s.startBar + s.bars < score.bars) borders.add(s.startBar + s.bars)
  }
  const meterLine = new Map<number, string>()
  for (const c of score.meters ?? []) {
    if (c.bar <= 0 || c.bar >= score.bars || sameMeter(c.meter, meterAt(score, c.bar - 1))) continue
    borders.add(c.bar)
    meterLine.set(c.bar, `M:${c.meter[0]}/${c.meter[1]}`)
  }
  const edges = [...borders].sort((a, b) => a - b)
  const body: string[] = []
  for (let e = 0; e < edges.length - 1; e++) {
    const a = edges[e]
    const b = edges[e + 1]
    const section = score.sections.find((s) => s.startBar === a)
    if (section) body.push(`% ${section.type}`)
    for (let x = a; x < b; x += 4) {
      const y = Math.min(b, x + 4)
      const m = x === a ? meterLine.get(x) : undefined
      body.push('V: Vocal', ...(m ? [m] : []), voiceLine('vocal', x, y, vocalBars, plans.vocal))
      body.push('V: Ins', ...(m ? [m] : []), voiceLine('ins', x, y, insBars, plans.ins))
    }
  }
  return [...head, ...body].join('\n') + '\n'
}
