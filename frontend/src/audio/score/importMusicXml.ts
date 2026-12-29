/**
 * MusicXML (from MuseScore, Finale, Sibelius, Dorico, or our own export) as a score. `readMusicXml` reads the text
 * into measures and lists the voices to choose from; `musicXmlToScore` makes one of them the vocal and another the
 * instrument.
 *
 * What the score holds comes through: notes at their sounding pitch (transposing instruments too), ties joined,
 * triplets, every meter change, the first key and tempo, chord symbols, and rehearsal marks that name a part of a song.
 * Repeats, endings and D.C. / D.S. are written out as they are played. A pickup becomes a whole bar that starts with a
 * rest (as in the ABC import). The words are returned as lyrics text: a note here has no syllable of its own. What
 * cannot be held is counted in `dropped`, for the message to the user.
 */
import { TICKS_PER_WHOLE, TPQ, barStart, metersFromBars, newId, sameMeter, sectionTypeFromTag, slotAt } from './types.ts'
import type { ChordSlot, Meter, Note, Score, Section, SectionType } from './types.ts'
import { keyFrom, parseChord, parseKey, pcName, relativeKey, transposeChord } from './theory.ts'
import type { Mode } from './theory.ts'
import { detectKey } from '../abcWriter.ts'
import { maxOf, minOf } from './num.ts'
import { defaultMidiParts } from './midi.ts'
import type { MidiPart } from './midi.ts'
import { bestOctaveShift, rangeOf } from './checks.ts'
import { abcToScore } from './parse.ts'
import { scoreToAbc } from './write.ts'
import { child, childrenOf, numOf, parseXml, textOf } from './xmlLite.ts'
import type { XmlNode } from './xmlLite.ts'
import { MusicXmlError } from './musicXmlFile.ts'

/** Limits for files made to be huge: bars once the repeats are written out, notes read, and one bar's length. */
const MAX_BARS = 2000
const MAX_EVENTS = 100_000
const MAX_BAR_TICKS = 8 * TICKS_PER_WHOLE
const MAX_LYRICS = 20_000

/** A voice of a part as the import dialog lists it. */
export interface MusicXmlPart extends MidiPart {
  /** 1, 2... when the part has several voices (a choir staff, a piano), else null. */
  voiceNo: number | null
  /** Notes with a syllable under them. */
  syllables: number
}

interface Syllable { number: string; text: string; /** The word goes on in the next syllable. */ open: boolean }
interface Ev { at: number; dur: number; pitch: number; tieStart: boolean; tieStop: boolean; lyrics?: Syllable[] }
interface Voice { events: Ev[] }
interface KeySig { fifths: number; mode: Mode | null }
interface Harmony { at: number; name: string }
interface PartMeasure { voices: Map<string, Voice>; harmony: Harmony[]; key: KeySig | null }
interface Ending { nums: number[] }
interface Measure {
  parts: PartMeasure[]
  /** Ticks the notes and rests fill (0 when nothing says). */
  len: number
  /** Ticks of the time signature; null without one (senza misura). */
  nominal: number | null
  meter: Meter
  forward: boolean
  backward: boolean
  times: number | null
  ending: Ending | null
  segno: boolean
  coda: boolean
  toCoda: boolean
  fine: boolean
  daCapo: boolean
  dalSegno: boolean
  marks: string[]
}
interface Row { part: number; voice: string; grace: number; micro: number }

export interface MusicXmlInfo {
  title: string
  parts: MusicXmlPart[]
  /** The first tempo in quarters a minute; null when the file has none. */
  tempo: number | null
  /** The file is laid out like our own export: a part "Vocal" and a part "Instrument". */
  own: boolean
  measures: Measure[]
  rows: Row[]
  tempoChanges: number
  /** Chord symbols that name no chord. */
  badChords: number
  /** Dynamics, slurs, articulations and the like are in the file. */
  expression: boolean
  /** "D.C." or "D.S." is only written as words. */
  wordJumps: boolean
}

// ---- reading ----

const MODES: Record<string, Mode> = {
  major: 'major', ionian: 'major', minor: 'minor', aeolian: 'minor', dorian: 'dorian', phrygian: 'phrygian', lydian: 'lydian', mixolydian: 'mixolydian', locrian: 'locrian',
}
const STEP_PC: Record<string, number> = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }
const clean = (s: string, max = 60): string => s.replace(/\s+/g, ' ').trim().slice(0, max)

/** A bar of this many ticks as a meter, in the beat of `den` when it fits; rounded up to a length a meter can have. */
function meterOf(ticks: number, den = 4): Meter {
  const t = Math.max(1, Math.min(MAX_BAR_TICKS, Math.ceil(ticks - 1e-3)))
  for (const step of [6, 12, 24]) {
    const len = Math.ceil(t / step) * step
    for (const d of [den, 4, 8, 16]) {
      const beat = TICKS_PER_WHOLE / d
      if (len % beat === 0 && len / beat <= 32) return [len / beat, d]
    }
  }
  return [4, 4]
}

/** <time>: "3+2" and several pairs are added up; null for senza misura or a broken one. */
function readMeter(time: XmlNode): { ticks: number; meter: Meter } | null {
  const beats = childrenOf(time, 'beats').map((b) => b.text.split('+').reduce((a, x) => a + Number(x), 0))
  const types = childrenOf(time, 'beat-type').map((b) => Number(b.text))
  if (!beats.length || beats.length !== types.length) return null
  let ticks = 0
  for (let i = 0; i < beats.length; i++) {
    if (!(beats[i] > 0 && [1, 2, 4, 8, 16, 32].includes(types[i]))) return null
    ticks += (beats[i] * TICKS_PER_WHOLE) / types[i]
  }
  if (ticks > MAX_BAR_TICKS) return null
  const den = types.length === 1 && types[0] >= 2 && types[0] <= 16 ? types[0] : Math.max(4, Math.min(16, ...types))
  const meter = meterOf(ticks, den)
  return { ticks: (meter[0] * TICKS_PER_WHOLE) / meter[1], meter }
}

const SUFFIX: Record<string, string> = {
  major: '', minor: 'm', augmented: 'aug', diminished: 'dim', dominant: '7', 'major-seventh': 'maj7', 'minor-seventh': 'm7',
  'diminished-seventh': 'dim7', 'augmented-seventh': 'aug7', 'half-diminished': 'm7b5', 'major-minor': 'mmaj7',
  'major-sixth': '6', 'minor-sixth': 'm6', 'dominant-ninth': '9', 'major-ninth': 'maj9', 'minor-ninth': 'm9',
  'dominant-11th': '11', 'major-11th': 'maj11', 'minor-11th': 'm11', 'dominant-13th': '13', 'major-13th': 'maj13', 'minor-13th': 'm13',
  'suspended-second': 'sus2', 'suspended-fourth': 'sus4', power: '5',
}
/** A chord suffix as our own export writes it into <kind text>; other programs' ("△7", "mi7") go by the kind. */
const PLAIN_SUFFIX = /^(maj|min|m|dim|aug|sus|add|no|[#b]?\d{1,2}|[()])*$/

function rootName(h: XmlNode | undefined, step: string, alter: string): string | null {
  const s = textOf(h, step).toUpperCase()
  if (!Object.hasOwn(STEP_PC, s)) return null
  const a = Math.round(numOf(h, alter) ?? 0)
  return a === 0 ? s : a === 1 ? `${s}#` : a === -1 ? `${s}b` : pcName(STEP_PC[s] + a)
}

/** The name of a <harmony>; '' for "no chord", null when it cannot be named (a numeral, an unknown kind). */
function chordName(h: XmlNode): string | null {
  const kindEl = child(h, 'kind')
  const kind = kindEl?.text.trim() ?? ''
  if (kind === 'none') return ''
  const root = rootName(child(h, 'root'), 'root-step', 'root-alter')
  if (!root) return null
  const text = (kindEl?.attrs.text ?? '').trim()
  const known = Object.hasOwn(SUFFIX, kind) ? SUFFIX[kind] : null
  const own = PLAIN_SUFFIX.test(text) ? parseChord(root + text) : null
  let suffix: string
  if (known == null) {
    if (!own || !text) return null
    suffix = text
  } else {
    const same = own?.pcs.join() === parseChord(root + known)?.pcs.join()
    suffix = same && (text || !known) ? text : known
  }
  for (const d of childrenOf(h, 'degree')) {
    const value = numOf(d, 'degree-value')
    if (!value || value < 1 || value > 13) continue
    const alter = numOf(d, 'degree-alter') ?? 0
    const sign = alter > 0 ? '#' : alter < 0 ? 'b' : ''
    const type = textOf(d, 'degree-type')
    if (type === 'add') suffix += /\d/.test(suffix) && sign ? sign + value : `add${sign}${value}`
    else if (type === 'alter' && sign) suffix += sign + value
    else if (type === 'subtract') suffix += `no${value}`
  }
  const bass = child(h, 'bass') ? rootName(child(h, 'bass'), 'bass-step', 'bass-alter') : null
  const name = root + suffix + (bass ? `/${bass}` : '')
  return parseChord(name) ? name : null
}

const UNIT_QUARTERS: Record<string, number> = { long: 16, breve: 8, whole: 4, half: 2, quarter: 1, eighth: 0.5, '16th': 0.25, '32nd': 0.125 }
function metronomeBpm(m: XmlNode): number | null {
  const per = Number(textOf(m, 'per-minute').match(/\d+(\.\d+)?/)?.[0])
  const unit = UNIT_QUARTERS[textOf(m, 'beat-unit')]
  if (!per || !unit) return null
  const dots = childrenOf(m, 'beat-unit-dot').length
  return per * unit * (dots ? 2 - Math.pow(0.5, dots) : 1)
}

function readLyrics(note: XmlNode): Syllable[] | undefined {
  const out: Syllable[] = []
  for (const l of childrenOf(note, 'lyric')) {
    let text = ''
    let open = false
    for (const c of l.children) {
      if (c.name === 'syllabic') open = /begin|middle/.test(c.text)
      // two syllables sung on one note
      else if (c.name === 'elision') text += ' '
      else if (c.name === 'text') text += c.text
    }
    text = clean(text, 200)
    if (text) out.push({ number: l.attrs.number ?? '1', text, open })
  }
  return out.length ? out : undefined
}

const tempoOk = (v: number | null): v is number => v != null && v >= 10 && v <= 600

/** Every part's measures in order, from either layout (score-partwise, score-timewise). */
function partMeasures(root: XmlNode): Map<string, XmlNode[]> {
  const out = new Map<string, XmlNode[]>()
  if (root.name === 'score-partwise') {
    for (const p of childrenOf(root, 'part')) out.set(p.attrs.id ?? `#${out.size}`, childrenOf(p, 'measure'))
    return out
  }
  childrenOf(root, 'measure').forEach((m, i) => {
    for (const p of childrenOf(m, 'part')) {
      const id = p.attrs.id ?? ''
      if (!out.has(id)) out.set(id, [])
      const list = out.get(id)!
      while (list.length < i) list.push({ ...p, children: [] })
      list.push(p)
    }
  })
  return out
}

export function readMusicXml(text: string): MusicXmlInfo {
  let root: XmlNode
  try { root = parseXml(text) } catch (e) {
    // not XML at all, or XML cut short
    throw new MusicXmlError(/^\s*\uFEFF?\s*</.test(text) ? 'broken' : 'notMusicXml', String(e))
  }
  if (root.name !== 'score-partwise' && root.name !== 'score-timewise') throw new MusicXmlError('notMusicXml', `<${root.name}>`)

  const byPart = [...partMeasures(root).entries()]
  const count = maxOf(byPart, ([, ms]) => ms.length, 0)
  if (count > MAX_BARS) throw new MusicXmlError('tooBig', 'too many measures')
  const declared = new Map(childrenOf(child(root, 'part-list'), 'score-part').map((p) => [p.attrs.id ?? '', p]))

  const measures: Measure[] = Array.from({ length: count }, () => ({
    parts: [], len: 0, nominal: null, meter: [4, 4] as Meter, forward: false, backward: false, times: null, ending: null,
    segno: false, coda: false, toCoda: false, fine: false, daCapo: false, dalSegno: false, marks: [],
  }))
  const endingStart: (number[] | undefined)[] = []
  const endingStop: boolean[] = []
  /** The time signatures by measure (null: senza misura): the first part that has one there says it. */
  const times: ({ ticks: number; meter: Meter } | null | undefined)[] = []
  /** The whole-bar rests of each measure: some programs write them as long as a 4/4 bar in any meter. */
  const restLen: number[] = new Array(count).fill(0)
  const tempos: { m: number; at: number; bpm: number }[] = []
  const rows: Row[] = []
  const stats: { drums: number; syllables: number; notes: { start: number; end: number; pitch: number }[] }[] = []
  const info = { badChords: 0, expression: false, wordJumps: false }
  let events = 0

  byPart.forEach(([, list], part) => {
    let divisions = 1
    /** Semitones and the shift of the key signature from the written part to the sounding one, by staff. */
    const transpose = new Map<string, { semis: number; fifths: number | null }>()
    const shiftOf = (staff: string): { semis: number; fifths: number | null } => transpose.get(staff) ?? transpose.get('') ?? { semis: 0, fifths: 0 }
    const rowOf = new Map<string, number>()
    const row = (voice: string): number => {
      let r = rowOf.get(voice)
      if (r == null) {
        r = rows.length
        rowOf.set(voice, r)
        rows.push({ part, voice, grace: 0, micro: 0 })
        stats.push({ drums: 0, syllables: 0, notes: [] })
      }
      return r
    }
    for (let mi = 0; mi < count; mi++) {
      const m = measures[mi]
      const pm: PartMeasure = { voices: new Map(), harmony: [], key: null }
      m.parts.push(pm)
      let pos = 0
      let onset = 0
      const ticks = (n: XmlNode, name = 'duration'): number => {
        const v = ((numOf(n, name) ?? 0) * TPQ) / divisions
        return Math.max(-MAX_BAR_TICKS, Math.min(MAX_BAR_TICKS, v))
      }
      const reach = (): void => { if (pos > m.len) m.len = Math.min(pos, MAX_BAR_TICKS) }
      const sound = (s: XmlNode): boolean => {
        const a = s.attrs
        if (a.segno != null) m.segno = true
        if (a.coda != null) m.coda = true
        if (a.tocoda != null) m.toCoda = true
        if (a.fine != null) m.fine = true
        if (a.dacapo === 'yes') m.daCapo = true
        if (a.dalsegno != null) m.dalSegno = true
        const bpm = a.tempo ? Number(a.tempo) : null
        if (tempoOk(bpm)) { tempos.push({ m: mi, at: pos, bpm }); return true }
        return false
      }
      for (const el of list[mi]?.children ?? []) {
        if (el.name === 'note') {
          if (++events > MAX_EVENTS * 4) throw new MusicXmlError('tooBig', 'too many notes')
          const voice = textOf(el, 'voice') || '1'
          const pitch = child(el, 'pitch')
          if (child(el, 'grace')) { if (pitch) rows[row(voice)].grace++; continue }
          const dur = Math.max(0, ticks(el))
          if (!child(el, 'chord')) { onset = pos; pos += dur }
          const rest = child(el, 'rest')
          if (rest?.attrs.measure === 'yes') { restLen[mi] = Math.max(restLen[mi], dur); continue }
          reach()
          if (rest || child(el, 'cue') || dur <= 0) continue
          if (child(el, 'unpitched')) { stats[row(voice)].drums++; continue }
          if (!pitch) continue
          const step = textOf(pitch, 'step').toUpperCase()
          const octave = numOf(pitch, 'octave')
          if (!Object.hasOwn(STEP_PC, step) || octave == null) continue
          const r = row(voice)
          const alter = numOf(pitch, 'alter') ?? 0
          if (!Number.isInteger(alter)) rows[r].micro++
          const p = Math.round((octave + 1) * 12 + STEP_PC[step] + alter + shiftOf(textOf(el, 'staff') || '1').semis)
          if (p < 0 || p > 127 || onset >= MAX_BAR_TICKS) continue
          const notations = child(el, 'notations')
          if (notations?.children.some((n) => /^(slur|articulations|ornaments|technical|dynamics|arpeggiate|glissando|slide|fermata)$/.test(n.name))) info.expression = true
          const ties = childrenOf(el, 'tie').length ? childrenOf(el, 'tie') : childrenOf(notations, 'tied')
          const lyrics = readLyrics(el)
          const ev: Ev = {
            at: onset, dur, pitch: p, tieStart: ties.some((t) => t.attrs.type === 'start'), tieStop: ties.some((t) => t.attrs.type === 'stop'),
            ...(lyrics ? { lyrics } : {}),
          }
          let v = pm.voices.get(voice)
          if (!v) { v = { events: [] }; pm.voices.set(voice, v) }
          v.events.push(ev)
          if (lyrics) stats[r].syllables++
        } else if (el.name === 'backup') pos = Math.max(0, pos - Math.max(0, ticks(el)))
        else if (el.name === 'forward') { pos += Math.max(0, ticks(el)); reach() }
        else if (el.name === 'attributes') {
          const d = numOf(el, 'divisions')
          if (d && d > 0) divisions = d
          for (const tr of childrenOf(el, 'transpose')) {
            const chromatic = numOf(tr, 'chromatic') ?? 0
            const diatonic = numOf(tr, 'diatonic')
            transpose.set(tr.attrs.number ?? '', {
              semis: Math.round(chromatic) + 12 * Math.round(numOf(tr, 'octave-change') ?? 0),
              fifths: chromatic % 12 === 0 ? 0 : diatonic == null ? null : 7 * chromatic - 12 * diatonic,
            })
          }
          const key = child(el, 'key')
          const fifths = numOf(key, 'fifths')
          if (fifths != null && Number.isInteger(fifths) && Math.abs(fifths) <= 7) {
            const by = shiftOf(key?.attrs.number ?? '1')
            let f = fifths + (by.fifths ?? 7 * by.semis)
            // the same key written with fewer signs
            if (by.fifths == null || Math.abs(f) > 7) { f = ((f % 12) + 12) % 12; if (f > 6) f -= 12 }
            pm.key = { fifths: f, mode: MODES[textOf(key, 'mode').toLowerCase()] ?? null }
          }
          const time = child(el, 'time')
          if (time && times[mi] === undefined) times[mi] = readMeter(time)
        } else if (el.name === 'harmony') {
          const name = chordName(el)
          if (name == null) info.badChords++
          else if (name) {
            const at = pos + ticks(el, 'offset')
            pm.harmony.push({ at: Math.max(0, at), name: transposeBy(name, shiftOf(textOf(el, 'staff') || '1').semis) })
          }
        } else if (el.name === 'direction') {
          const s = child(el, 'sound')
          const timed = s ? sound(s) : false
          for (const type of childrenOf(el, 'direction-type')) {
            for (const d of type.children) {
              if (d.name === 'rehearsal') { const t = clean(d.text, 40); if (t && !m.marks.includes(t)) m.marks.push(t) }
              else if (d.name === 'metronome' && !timed) { const bpm = metronomeBpm(d); if (tempoOk(bpm)) tempos.push({ m: mi, at: pos, bpm }) }
              else if (d.name === 'dynamics' || d.name === 'wedge') info.expression = true
              else if (d.name === 'words' && /^\s*(d\.\s?[cs]\.|da capo|dal segno)/i.test(d.text)) info.wordJumps = true
            }
          }
        } else if (el.name === 'sound') sound(el)
        else if (el.name === 'barline') {
          const rep = child(el, 'repeat')
          if (rep?.attrs.direction === 'forward') m.forward = true
          else if (rep?.attrs.direction === 'backward') {
            // a repeat sign written on the left of a bar closes the bar before it
            const to = el.attrs.location === 'left' && mi > 0 ? measures[mi - 1] : m
            to.backward = true
            const n = Number(rep.attrs.times)
            if (Number.isInteger(n) && n > 1) to.times = Math.max(to.times ?? 0, Math.min(n, 50))
          }
          const end = child(el, 'ending')
          if (end) {
            if (end.attrs.type === 'start') {
              const nums = ((end.attrs.number ?? '').match(/\d+/g) ?? end.text.match(/\d+/g) ?? []).map(Number).filter((n) => n > 0 && n <= 50)
              endingStart[mi] ??= nums
            } else endingStop[mi] = true
          }
        }
      }
    }
  })
  if (measures.some((m) => m.daCapo || m.dalSegno)) info.wordJumps = false

  // meters and lengths
  let time: { ticks: number; meter: Meter } | null = { ticks: TICKS_PER_WHOLE, meter: [4, 4] }
  measures.forEach((m, i) => {
    if (times[i] !== undefined) time = times[i]!
    m.nominal = time?.ticks ?? null
    m.meter = time?.meter ?? [4, 4]
    m.len = Math.max(m.len, m.nominal == null || restLen[i] <= m.nominal ? Math.min(restLen[i], MAX_BAR_TICKS) : 0)
    // nothing in the bar, or full but for the rounding of its tuplets
    if (m.nominal != null && (m.len === 0 || Math.abs(m.len - m.nominal) < 3)) m.len = m.nominal
    if (m.len === 0) m.len = TICKS_PER_WHOLE
  })
  // endings: from their start to their stop, or to the repeat sign that closes them
  let open: Ending | null = null
  measures.forEach((m, i) => {
    if (endingStart[i]) open = { nums: endingStart[i]! }
    m.ending = open
    if (open && (endingStop[i] || m.backward)) open = null
  })

  // the voices, in the order of the parts
  let start = 0
  const starts = measures.map((m) => { const s = start; start += m.len; return s })
  const own = byPart.length === 2 && ['Vocal', 'Instrument'].every((n, i) => textOf(declared.get(byPart[i][0]), 'part-name') === n)
  measures.forEach((m, i) => rows.forEach((r, k) => {
    for (const e of m.parts[r.part]?.voices.get(r.voice)?.events ?? []) stats[k].notes.push({ start: starts[i] + e.at, end: starts[i] + e.at + e.dur, pitch: e.tieStop ? -1 : e.pitch })
  }))
  const parts: MusicXmlPart[] = []
  const keptRows: Row[] = []
  byPart.forEach(([id], part) => {
    const mine = rows.map((r, k) => ({ r, s: stats[k] })).filter(({ r, s }) => r.part === part && (s.notes.length || s.drums))
      .sort((a, b) => a.r.voice.localeCompare(b.r.voice, 'en', { numeric: true }))
    const decl = declared.get(id)
    const name = clean(textOf(decl, 'part-name')) || clean(textOf(child(decl, 'score-instrument'), 'instrument-name')) || `Part ${part + 1}`
    const channels = childrenOf(decl, 'midi-instrument').map((x) => numOf(x, 'midi-channel'))
    const drumPart = channels.length > 0 && channels.every((c) => c === 10)
    mine.forEach(({ r, s }, v) => {
      const heads = s.notes.filter((n) => n.pitch >= 0)
      const isDrums = drumPart || !heads.length
      const sorted = [...s.notes].sort((a, b) => a.start - b.start)
      let overlaps = 0
      let lastEnd = -Infinity
      for (const n of sorted) { if (n.start < lastEnd - 0.5) overlaps++; lastEnd = Math.max(lastEnd, n.end) }
      const channel = isDrums ? 9 : 0
      parts.push({
        index: keptRows.length, track: part, channel, name, voiceNo: mine.length > 1 ? v + 1 : null,
        noteCount: heads.length || s.drums, lo: heads.length ? minOf(heads, (n) => n.pitch) : 0, hi: maxOf(heads, (n) => n.pitch, 0),
        mean: heads.length ? heads.reduce((a, n) => a + n.pitch, 0) / heads.length : 0,
        polyphony: overlaps ? 2 : 1, overlap: s.notes.length ? overlaps / s.notes.length : 0, isDrums, syllables: s.syllables,
      })
      keptRows.push(r)
    })
  })

  tempos.sort((a, b) => a.m - b.m || a.at - b.at)
  let tempoChanges = 0
  for (let i = 1; i < tempos.length; i++) if (Math.abs(tempos[i].bpm - tempos[i - 1].bpm) > 0.5) tempoChanges++
  return {
    title: clean(textOf(child(root, 'work'), 'work-title') || textOf(root, 'movement-title'), 120),
    parts, tempo: tempos[0]?.bpm ?? null, own, measures, rows: keptRows, tempoChanges, ...info,
  }
}

/** A chord of a transposing part at its sounding pitch. */
const transposeBy = (name: string, semis: number): string => (semis % 12 ? transposeChord(name, semis) : name)

/**
 * The voices taken by default: our own export as it was; else the voice with the most syllables under it is the
 * vocal, or the one the MIDI import would take, and the instrument is the only other voice or the MIDI import's pick.
 */
export function defaultMusicXmlParts(info: MusicXmlInfo): { vocal: number | null; ins: number | null } {
  const melodic = info.parts.filter((p) => !p.isDrums)
  if (info.own) return { vocal: melodic.find((p) => p.track === 0)?.index ?? null, ins: melodic.find((p) => p.track === 1)?.index ?? null }
  const sung = [...melodic].sort((a, b) => b.syllables - a.syllables)[0]
  const vocal = sung?.syllables ? sung.index : defaultMidiParts(info.parts).vocal
  const rest = melodic.filter((p) => p.index !== vocal)
  if (rest.length <= 1) return { vocal, ins: rest[0]?.index ?? null }
  // of the others, not another singer when there is a player
  const players = rest.filter((p) => !p.syllables)
  const pool = players.length ? players : rest
  const { vocal: a, ins: b } = defaultMidiParts(pool)
  const mean = (i: number | null): number => pool.find((p) => p.index === i)?.mean ?? -1
  return { vocal, ins: mean(a) >= mean(b) ? a : b }
}

// ---- the order the measures are played in ----

/** The measures as played: repeats, endings, D.C. and D.S. (al Fine, al Coda) followed. When the signs do not add up
 *  (a bar would never be played, or no end), the bars as written, `failed`. */
function playOrder(ms: Measure[]): { order: number[]; failed: boolean } {
  const written = ms.map((_, i) => i)
  // the last number of each run of endings: how many times it is played, and the ending taken after a D.C.
  const last: number[] = new Array(ms.length).fill(0)
  for (let i = ms.length - 1; i >= 0; i--) {
    const e = ms[i].ending
    if (e) last[i] = Math.max(...e.nums, ms[i + 1]?.ending ? last[i + 1] : 0, 1)
  }
  for (let i = 1; i < ms.length; i++) if (ms[i].ending && ms[i - 1].ending) last[i] = Math.max(last[i], last[i - 1])
  const segno = ms.findIndex((m) => m.segno)
  // the coda is where the jump lands: the last sign (a "To Coda" may carry one too)
  const coda = ms.map((m) => m.coda).lastIndexOf(true)
  const order: number[] = []
  let failed = false
  let from = 0
  let pass = 1
  let jumped = false
  let i = 0
  while (i < ms.length) {
    const m = ms[i]
    if (m.forward && from !== i && !jumped) { from = i; pass = 1 }
    if (m.ending && m.ending.nums.length && !m.ending.nums.includes(jumped ? last[i] : pass)) {
      i++
      if (!ms[i]?.ending) { from = i; pass = 1 }
      continue
    }
    if (order.push(i) > MAX_BARS) return { order: written, failed: true }
    if (jumped && m.fine) break
    if (jumped && m.toCoda && coda > i) { i = coda; continue }
    const next = ms[i + 1]?.ending
    const closes = !!m.ending && next !== m.ending
    // an ending with another after it goes back even without its repeat sign
    if (!jumped && (m.backward || (closes && next))) {
      const total = Math.max(m.times ?? 2, last[i])
      if (pass < total) { pass++; i = from; continue }
      from = i + 1
      pass = 1
    } else if (closes && !next) { from = i + 1; pass = 1 }
    if (!jumped && (m.daCapo || m.dalSegno)) {
      const to = m.daCapo ? 0 : segno
      if (to >= 0) { jumped = true; i = to; continue }
      failed = true
    }
    i++
  }
  if (new Set(order).size < ms.length) return { order: written, failed: true }
  return { order, failed }
}

// ---- the score ----

export interface MusicXmlImportOptions {
  /** Index into `info.parts`; null for none. Default: `defaultMusicXmlParts`. */
  vocalPart?: number | null
  insPart?: number | null
  /** Quarters a minute (the file's own by default, or 120). */
  tempo?: number
  /** Move the whole vocal part by octaves into this written range (see `MidiImportOptions.fitOctave`). */
  fitOctave?: 'male' | 'female' | [number, number] | null
}

/** What the score could not hold, by count; 0 or false when there was none of it. */
export interface MusicXmlDropped {
  /** Notes of chords under the top one. */
  chordNotes: number
  grace: number
  /** Quarter tones moved to a semitone. */
  microtones: number
  /** Notes moved to the nearest step the notes can hold (1/32 and triplets). */
  rounded: number
  tempoChanges: number
  keyChanges: number
  badChords: number
  /** Rehearsal marks that name no part of a song ("A", "12"). */
  marks: string[]
  expression: boolean
  /** Repeat signs that could not be followed: the bars are as written. */
  repeats: boolean
}

export interface MusicXmlImportResult {
  score: Score
  /** The vocal part's words with section tags; '' when it has none. */
  lyrics: string
  /** Repeats or jumps were written out. */
  expanded: boolean
  /** The song starts with a pickup: its bar was filled up with a rest. */
  pickup: boolean
  dropped: MusicXmlDropped
  /** Semitones the vocal part was moved by (`fitOctave`). */
  octaveShift: number
}

interface Bar { len: number; meter: Meter; segs: { m: number; at: number; visit: number }[] }

/** The bars of the score from the measures as played: a short first bar is filled up with a rest in front, two halves
 *  of one bar (cut by a repeat sign) are joined, any other odd bar gets a meter of its own length. */
function layBars(ms: Measure[], order: number[]): { bars: Bar[]; pickup: boolean } {
  const visits = new Map<number, number>()
  const bars: Bar[] = []
  let pickup = false
  for (let k = 0; k < order.length; k++) {
    const m = ms[order[k]]
    const seg = (i: number, at: number): Bar['segs'][number] => {
      const visit = visits.get(order[i]) ?? 0
      visits.set(order[i], visit + 1)
      return { m: order[i], at, visit }
    }
    const full = m.nominal
    if (full != null && m.len === full) { bars.push({ len: full, meter: m.meter, segs: [seg(k, 0)] }); continue }
    if (full != null && m.len < full) {
      if (k === 0) {
        pickup = true
        bars.push({ len: full, meter: m.meter, segs: [seg(k, full - m.len)] })
        continue
      }
      const n = k + 1 < order.length ? ms[order[k + 1]] : null
      if (!n) { bars.push({ len: full, meter: m.meter, segs: [seg(k, 0)] }); continue }
      if (n.nominal === full && Math.abs(m.len + n.len - full) < 1) {
        bars.push({ len: full, meter: m.meter, segs: [seg(k, 0), seg(k + 1, m.len)] })
        k++
        continue
      }
    }
    const meter = meterOf(m.len, m.meter[1])
    bars.push({ len: (meter[0] * TICKS_PER_WHOLE) / meter[1], meter, segs: [seg(k, 0)] })
  }
  return { bars, pickup }
}

/** A major key's tonic by its place on the circle of fifths (C 0, G 1, F -1). */
function fifthName(f: number): string {
  const letters = 'FCGDAEB'
  const n = f + 1
  const signs = Math.floor(n / 7)
  return letters[((n % 7) + 7) % 7] + (signs > 0 ? '#'.repeat(signs) : 'b'.repeat(-signs))
}
const MODE_FIFTHS: Record<Mode, number> = { major: 0, lydian: 1, mixolydian: -1, dorian: -2, minor: -3, phrygian: -4, locrian: -5 }

const CJK = /[\u3040-\u30ff\u3400-\u9fff]/

/** The words as lines: a new one after a rest of a beat, at the end of a sentence and when it gets long; a tag and an
 *  empty line at each section. */
function lyricsText(syl: { tick: number; text: string; open: boolean }[], notes: Note[], sections: { tick: number; tag: string }[]): string {
  if (!syl.length) return ''
  const blocks: { tag: string; lines: string[] }[] = [{ tag: '', lines: [] }]
  let line = ''
  let open = false
  let s = 0
  let n = 0
  let prevEnd = 0
  const flush = (): void => { if (line.trim()) blocks[blocks.length - 1].lines.push(line.trim()); line = '' }
  for (const x of syl) {
    while (n < notes.length && notes[n].start < x.tick) { prevEnd = notes[n].start + notes[n].dur; n++ }
    while (s < sections.length && sections[s].tick <= x.tick) { flush(); open = false; blocks.push({ tag: sections[s].tag, lines: [] }); s++ }
    if (line && !open && (x.tick - prevEnd >= TPQ || /[.!?…]["'”»)]*$/.test(line) || line.length > 80 || (line.length > 40 && /[,;:]$/.test(line)))) flush()
    if (line && !open && !(CJK.test(line.slice(-1)) && CJK.test(x.text[0]))) line += ' '
    line += x.text
    open = x.open
  }
  flush()
  for (; s < sections.length; s++) blocks.push({ tag: sections[s].tag, lines: [] })
  return blocks.filter((b) => b.tag || b.lines.length).map((b) => [...(b.tag ? [`[${b.tag}]`] : []), ...b.lines].join('\n')).join('\n\n').slice(0, MAX_LYRICS)
}

export function musicXmlToScore(info: MusicXmlInfo, opts: MusicXmlImportOptions = {}): MusicXmlImportResult {
  const defaults = defaultMusicXmlParts(info)
  const vocalPart = opts.vocalPart !== undefined ? opts.vocalPart : defaults.vocal
  const insPart = opts.insPart !== undefined ? opts.insPart : defaults.ins
  const chosen = [vocalPart, insPart].flatMap((i) => (i != null && info.rows[i] ? [info.rows[i]] : []))
  if (!chosen.length) throw new MusicXmlError('empty')

  const ms = info.measures
  const { order, failed } = playOrder(ms)
  const { bars, pickup } = layBars(ms, order)
  const map = metersFromBars(bars.map((b) => b.meter), [4, 4])
  const base = bars.map((_, i) => barStart(map, i))
  const total = barStart(map, bars.length)
  const segs = bars.flatMap((b, i) => b.segs.map((s) => ({ ...s, tick: base[i] + s.at, bar: i, end: base[i] + b.len })))

  let rounded = 0
  const readVoice = (index: number | null): { notes: Note[]; chordNotes: number; syl: { tick: number; text: string; open: boolean }[] } => {
    const r = index != null ? info.rows[index] : undefined
    if (!r) return { notes: [], chordNotes: 0, syl: [] }
    const list: { pitch: number; from: number; to: number }[] = []
    const syl: { tick: number; text: string; open: boolean }[] = []
    const tied = new Map<number, (typeof list)[number]>()
    let count = 0
    for (const s of segs) {
      const evs = ms[s.m].parts[r.part]?.voices.get(r.voice)?.events
      if (!evs) continue
      if ((count += evs.length) > MAX_EVENTS) throw new MusicXmlError('tooBig', 'too many notes')
      for (const e of [...evs].sort((a, b) => a.at - b.at)) {
        const from = s.tick + e.at
        const to = Math.min(s.end, from + e.dur)
        if (to <= from) continue
        const before = e.tieStop ? tied.get(e.pitch) : undefined
        let note = before && Math.abs(before.to - from) < 0.5 ? before : null
        if (note) note.to = to
        else { note = { pitch: e.pitch, from, to }; list.push(note) }
        if (e.tieStart) tied.set(e.pitch, note)
        else tied.delete(e.pitch)
        if (e.lyrics && note.from === from) {
          // the verse of this time through, else the first one
          const l = e.lyrics.find((x) => x.number === String(s.visit + 1)) ?? e.lyrics[0]
          syl.push({ tick: Math.round(from), text: l.text, open: l.open })
        }
      }
    }
    // one line: the top note at each onset, to its end or the next onset
    const grid = list.map((n) => {
      const start = Math.round(n.from)
      const end = Math.max(start + 1, Math.round(n.to))
      if (Math.abs(n.from - start) > 0.01 || Math.abs(n.to - end) > 0.01) rounded++
      return { pitch: n.pitch, start, end }
    }).sort((a, b) => a.start - b.start || b.pitch - a.pitch)
    const tops = grid.filter((n, i) => i === 0 || grid[i - 1].start !== n.start)
    const notes = tops.map((n, i) => ({ id: newId(), pitch: n.pitch, start: n.start, dur: Math.min(n.end, tops[i + 1]?.start ?? total) - n.start }))
      .filter((n) => n.dur > 0)
    return { notes, chordNotes: grid.length - tops.length, syl }
  }
  const v = readVoice(vocalPart)
  const ins = readVoice(insPart)

  // the key of the chosen part (at its sounding pitch); without a mode, the notes say whether it is the minor one
  const part = chosen[0].part
  const keys = ms.flatMap((m) => m.parts[part]?.key ?? [])
  const heard = [...v.notes, ...ins.notes].map((n) => ({ note: n.pitch, start: n.start, end: n.start + n.dur }))
  let key = detectKey(heard)
  if (keys[0]) {
    const { fifths, mode } = keys[0]
    const major = keyFrom(fifthName(fifths), 'major')
    const found = parseKey(key)
    const minor = keyFrom(fifthName(fifths + 3), 'minor')
    if (mode) key = keyFrom(fifthName(fifths - MODE_FIFTHS[mode]), mode)
    else key = found?.mode === 'minor' && found.tonic === parseKey(relativeKey(major))?.tonic ? minor : major
  }
  const keyChanges = keys.filter((k, i) => i > 0 && k.fifths !== keys[i - 1].fifths).length

  // chord symbols: the chosen parts', else the first part that has any
  const withChords = [...chosen.map((r) => r.part), ...(ms[0]?.parts.map((_, i) => i) ?? [])].find((p) => ms.some((m) => m.parts[p]?.harmony.length))
  const byTick = new Map<number, string>()
  if (withChords != null) {
    for (const s of segs) {
      for (const h of ms[s.m].parts[withChords]?.harmony ?? []) {
        byTick.set(Math.min(s.end - 1, Math.round(s.tick + h.at)), h.name)
        if (byTick.size > MAX_EVENTS / 10) throw new MusicXmlError('tooBig', 'too many chords')
      }
    }
  }
  const chords: ChordSlot[] = [...byTick].sort((a, b) => a[0] - b[0]).map(([tick, name]) => ({ ...slotAt(map, tick), name }))

  // sections from rehearsal marks; a jump into the middle of one starts it again
  const unknown = new Set<string>()
  const markOf = ms.map((m): { type: SectionType; text: string } | null => {
    let out: { type: SectionType; text: string } | null = null
    for (const text of m.marks) {
      const type = sectionTypeFromTag(text)
      if (type) out ??= { type, text }
      else unknown.add(text)
    }
    return out
  })
  const inForce: number[] = []
  markOf.forEach((k, i) => inForce.push(k ? i : (inForce[i - 1] ?? -1)))
  const sections: Section[] = []
  let current = -1
  for (const s of segs) {
    const f = inForce[s.m]
    if (f < 0 || (f === current && !markOf[s.m])) continue
    current = f
    const mark = markOf[f]!
    // a mark on the second half of a joined bar (a pickup into the section) counts from the next bar
    const startBar = s.tick > base[s.bar] && s.bar + 1 < bars.length && s.bar > 0 ? s.bar + 1 : s.bar
    const prev = sections[sections.length - 1]
    if (prev && prev.startBar === startBar) sections.pop()
    sections.push({ id: newId('s'), type: mark.type, startBar, bars: 0, ...(mark.text !== mark.type ? { label: mark.text } : {}) })
  }
  // the song's pickup belongs to the section it leads into
  if (pickup && sections[0]?.startBar === 1) sections[0].startBar = 0
  sections.forEach((s, i) => { s.bars = (sections[i + 1]?.startBar ?? bars.length) - s.startBar })

  const octaveShift = opts.fitOctave ? bestOctaveShift(v.notes.map((n) => n.pitch), rangeOf(opts.fitOctave)) : 0
  let score: Score = {
    key,
    tempo: Math.max(20, Math.min(300, Math.round(opts.tempo ?? info.tempo ?? 120))),
    meter: map.meter,
    meters: map.meters,
    unit: 16,
    bars: bars.length,
    sections,
    chords,
    voices: { vocal: octaveShift ? v.notes.map((n) => ({ ...n, pitch: n.pitch + octaveShift })) : v.notes, ins: ins.notes },
    ...(info.title ? { title: info.title } : {}),
  }

  // the engine sings the ABC: notes the ABC has to round are shown as it will hold them
  const back = abcToScore(scoreToAbc(score)).score
  if (back.bars === score.bars && sameMeter(back.meter, score.meter)) {
    const settle = (mine: Note[], theirs: Note[]): Note[] => {
      if (mine.length !== theirs.length) { rounded += Math.abs(mine.length - theirs.length); return theirs }
      return mine.map((n, i) => {
        const b = theirs[i]
        if (b.start === n.start && b.dur === n.dur) return n
        rounded++
        return { ...n, start: b.start, dur: b.dur }
      })
    }
    score = { ...score, unit: back.unit, voices: { vocal: settle(score.voices.vocal, back.voices.vocal), ins: settle(score.voices.ins, back.voices.ins) } }
  }

  const tagOf = (s: Section): string => s.label ?? s.type[0].toUpperCase() + s.type.slice(1)
  return {
    score,
    lyrics: lyricsText(v.syl, v.notes, sections.map((s) => ({ tick: base[s.startBar], tag: tagOf(s).replace(/[[\]]/g, '') }))),
    expanded: order.length > ms.length,
    pickup,
    octaveShift,
    dropped: {
      chordNotes: v.chordNotes + ins.chordNotes,
      grace: chosen.reduce((a, r) => a + r.grace, 0),
      microtones: chosen.reduce((a, r) => a + r.micro, 0),
      rounded: Math.min(rounded, v.notes.length + ins.notes.length),
      tempoChanges: info.tempoChanges,
      keyChanges,
      badChords: info.badChords,
      marks: [...unknown],
      expression: info.expression,
      repeats: failed || info.wordJumps,
    },
  }
}
