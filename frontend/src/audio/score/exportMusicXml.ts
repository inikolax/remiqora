/**
 * The score as MusicXML 4.0 (partwise) for notation programs: a Vocal part and an Instrument part, bar by bar, with
 * ties over barlines and over lengths no single note value can write, chord symbols and section names (rehearsal
 * marks) on the first part.
 */
import { T32, TPQ, barAt, barLength, barStart, chordTick, meterAt, sameMeter, type Note, type Score } from './types.ts'
import { parseChord, parseKey, spellPitch, type ChordInfo } from './theory.ts'
import { keySignature, writtenKey } from './exportMidi.ts'

/** Divisions per quarter: one tick is one division (24 a quarter), so nothing needs rounding, triplets included. */
const DIVISIONS = TPQ
const MIDDLE_C = 60

interface Value { dur: number; type: string; dot: boolean; triplet?: boolean }
/** Note values in divisions, longest first: a note of any other length is a tied chain of these. */
const VALUES: Value[] = [
  { dur: 32 * T32, type: 'whole', dot: false },
  { dur: 24 * T32, type: 'half', dot: true },
  { dur: 16 * T32, type: 'half', dot: false },
  { dur: 12 * T32, type: 'quarter', dot: true },
  { dur: 8 * T32, type: 'quarter', dot: false },
  { dur: 6 * T32, type: 'eighth', dot: true },
  { dur: 4 * T32, type: 'eighth', dot: false },
  { dur: 3 * T32, type: '16th', dot: true },
  { dur: 2 * T32, type: '16th', dot: false },
  { dur: T32, type: '32nd', dot: false },
]
/** Triplet values (3 in the time of 2): a half, quarter, eighth, sixteenth and 32nd triplet. */
const TRIPLETS: Value[] = [16, 8, 4, 2, 1].map((k, i) => ({ dur: (k * TPQ) / 12, type: ['half', 'quarter', 'eighth', '16th', '32nd'][i], dot: false, triplet: true }))

/** A span of one voice inside one bar: a note (pitch) or a rest (null), with the ties to its neighbours. */
interface Item {
  /** Ticks from the bar start. */
  at: number
  dur: number
  pitch: number | null
  tieStart: boolean
  tieStop: boolean
}

function esc(text: string): string {
  return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
}

/** The length as few note values that add up to it: a triplet value first when the length needs one. */
function splitDuration(dur: number): Value[] {
  const out: Value[] = []
  let left = dur
  while (left > 0 && left % T32 !== 0) {
    const t = TRIPLETS.find((x) => x.dur <= left && (left - x.dur) % T32 === 0) ?? TRIPLETS.find((x) => x.dur <= left)
    if (!t) { out.push({ dur: left, type: '64th', dot: false }); return out } // a sliver no value writes
    out.push(t)
    left -= t.dur
  }
  while (left > 0) {
    const v = VALUES.find((x) => x.dur <= left)!
    out.push(v)
    left -= v.dur
  }
  return out
}

const timeMod = (v: Value): string => (v.triplet ? '<time-modification><actual-notes>3</actual-notes><normal-notes>2</normal-notes></time-modification>' : '')

/** One voice cut into bars: every note split at barlines (tied), the gaps filled with rests. */
function voiceToBars(notes: Note[], score: Score, bars: number): Item[][] {
  const out: Item[][] = Array.from({ length: bars }, () => [])
  const sorted = [...notes].sort((a, b) => a.start - b.start)
  sorted.forEach((n, i) => {
    // monophonic: a note running into the next one is cut there
    const next = sorted[i + 1]
    const end = Math.min(n.start + n.dur, next ? next.start : Infinity)
    for (let t = n.start; t < end;) {
      const bar = barAt(score, t)
      const b0 = barStart(score, bar)
      const stop = Math.min(end, b0 + barLength(score, bar))
      if (bar < bars) out[bar].push({ at: t - b0, dur: stop - t, pitch: n.pitch, tieStart: stop < end, tieStop: t > n.start })
      t = stop
    }
  })
  out.forEach((items, bar) => {
    const barLen = barLength(score, bar)
    items.sort((a, b) => a.at - b.at)
    const filled: Item[] = []
    let pos = 0
    for (const it of items) {
      if (it.at > pos) filled.push({ at: pos, dur: it.at - pos, pitch: null, tieStart: false, tieStop: false })
      filled.push(it)
      pos = it.at + it.dur
    }
    if (pos < barLen) filled.push({ at: pos, dur: barLen - pos, pitch: null, tieStart: false, tieStop: false })
    items.splice(0, items.length, ...filled)
  })
  return out
}

function pitchXml(pitch: number, key: string): string {
  const s = spellPitch(pitch, key)
  return `<pitch><step>${s.letter}</step>${s.alter ? `<alter>${s.alter}</alter>` : ''}<octave>${s.octave}</octave></pitch>`
}

/** The note or rest as one or more <note> elements (several when its length needs ties). */
function itemXml(it: Item, key: string, wholeBar: boolean): string[] {
  if (it.pitch == null) {
    // a bar of silence is written as a whole-measure rest, whatever the meter
    if (wholeBar) return [`<note><rest measure="yes"/><duration>${it.dur}</duration></note>`]
    return splitDuration(it.dur).map((v) =>
      `<note><rest/><duration>${v.dur}</duration><type>${v.type}</type>${v.dot ? '<dot/>' : ''}${timeMod(v)}</note>`)
  }
  const pieces = splitDuration(it.dur)
  return pieces.map((v, i) => {
    const start = it.tieStart || i < pieces.length - 1
    const stop = it.tieStop || i > 0
    const ties = (stop ? '<tie type="stop"/>' : '') + (start ? '<tie type="start"/>' : '')
    const tied = (stop ? '<tied type="stop"/>' : '') + (start ? '<tied type="start"/>' : '')
    return `<note>${pitchXml(it.pitch!, key)}<duration>${v.dur}</duration>${ties}<type>${v.type}</type>${v.dot ? '<dot/>' : ''}${timeMod(v)}` +
      `${tied ? `<notations>${tied}</notations>` : ''}</note>`
  })
}

const KIND_BY_QUALITY: Record<string, Record<string, string>> = {
  maj: { '': 'major', '6': 'major-sixth', '7': 'dominant', '9': 'dominant-ninth', '11': 'dominant-11th', '13': 'dominant-13th', maj7: 'major-seventh', maj9: 'major-ninth' },
  min: { '': 'minor', '6': 'minor-sixth', '7': 'minor-seventh', '9': 'minor-ninth', maj7: 'major-minor', '7b5': 'half-diminished', '7♭5': 'half-diminished' },
  dim: { '': 'diminished', '7': 'diminished-seventh' },
  aug: { '': 'augmented', '7': 'augmented-seventh' },
  sus2: { '': 'suspended-second' },
  sus4: { '': 'suspended-fourth', '7': 'suspended-fourth' },
  '5': { '': 'power' },
}

function stepAlter(name: string): { step: string; alter: number } {
  return { step: name[0], alter: name[1] === '#' ? 1 : name[1] === 'b' ? -1 : 0 }
}

/** A <harmony> for the chord name, or '' when it is not a chord. Unmapped extensions are kind "other" with the text. */
function harmonyXml(name: string, offset: number): string {
  const c: ChordInfo | null = parseChord(name)
  if (!c) return ''
  const root = stepAlter(c.rootName)
  const kind = KIND_BY_QUALITY[c.quality]?.[c.ext] ?? 'other'
  // what follows the root as written ("m7", "sus4"): shown by the program as it is
  const text = name.trim().replace(/^[A-G][#♯b♭]?/, '').replace(/\/[A-G][#♯b♭]?$/, '')
  let xml = `<harmony><root><root-step>${root.step}</root-step>${root.alter ? `<root-alter>${root.alter}</root-alter>` : ''}</root>`
  xml += `<kind text="${esc(text)}">${kind}</kind>`
  if (c.bass) {
    const b = stepAlter(c.bass)
    xml += `<bass><bass-step>${b.step}</bass-step>${b.alter ? `<bass-alter>${b.alter}</bass-alter>` : ''}</bass>`
  }
  if (offset) xml += `<offset>${offset}</offset>`
  return xml + '</harmony>'
}

interface PartOpts {
  id: string
  name: string
  clef: 'G' | 'F'
  items: Item[][]
  /** Tempo, chords and rehearsal marks go on the first part only. */
  score?: Score
}

function partXml(score: Score, opts: PartOpts): string {
  // past seven sharps or flats the key is respelled: the notes are spelled in the key the signature shows
  const key = writtenKey(score.key)
  const sig = keySignature(key)
  const mode = parseKey(key)?.mode ?? 'major'
  const out: string[] = [`<part id="${opts.id}">`]
  opts.items.forEach((items, bar) => {
    out.push(`<measure number="${bar + 1}">`)
    const m = meterAt(score, bar)
    const time = `<time><beats>${m[0]}</beats><beat-type>${m[1]}</beat-type></time>`
    if (bar === 0) {
      out.push(`<attributes><divisions>${DIVISIONS}</divisions><key><fifths>${sig.fifths}</fifths><mode>${mode}</mode></key>` +
        time + `<clef><sign>${opts.clef}</sign><line>${opts.clef === 'G' ? 2 : 4}</line></clef></attributes>`)
    } else if (!sameMeter(m, meterAt(score, bar - 1))) out.push(`<attributes>${time}</attributes>`)
    const barLen = barLength(score, bar)
    if (opts.score) {
      if (bar === 0) {
        out.push(`<direction placement="above"><direction-type><metronome><beat-unit>quarter</beat-unit>` +
          `<per-minute>${score.tempo}</per-minute></metronome></direction-type><sound tempo="${score.tempo}"/></direction>`)
      }
      for (const s of score.sections) {
        if (s.startBar === bar) {
          out.push(`<direction placement="above"><direction-type><rehearsal>${esc(s.label || s.type)}</rehearsal></direction-type></direction>`)
        }
      }
    }
    const chords = opts.score ? score.chords.filter((c) => c.bar === bar).map((c) => ({ name: c.name, at: chordTick(c, score) - barStart(score, bar) })).sort((a, b) => a.at - b.at) : []
    items.forEach((it) => {
      // a chord goes before the note or rest it falls in, with an offset when it is not at its start
      for (const c of chords) {
        if (c.at >= it.at && c.at < it.at + it.dur) out.push(harmonyXml(c.name, c.at - it.at))
      }
      out.push(...itemXml(it, key, items.length === 1 && it.pitch == null && it.dur === barLen))
    })
    out.push('</measure>')
  })
  out.push('</part>')
  return out.join('\n')
}

/** The score as MusicXML 4.0 partwise: P1 "Vocal", P2 "Instrument". */
export function scoreToMusicXml(score: Score): string {
  const all = [...score.voices.vocal, ...score.voices.ins]
  const lastEnd = all.reduce((m, n) => Math.max(m, n.start + n.dur), 0)
  // the score's own length, longer when notes run past it
  const bars = Math.max(1, score.bars, lastEnd > 0 ? barAt(score, lastEnd - 1) + 1 : 0)
  const ins = score.voices.ins
  const low = ins.filter((n) => n.pitch < MIDDLE_C).length
  const insClef = ins.length && low * 2 > ins.length ? 'F' : 'G'
  const parts = [
    { id: 'P1', name: 'Vocal' },
    { id: 'P2', name: 'Instrument' },
  ]
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<!DOCTYPE score-partwise PUBLIC "-//Recordare//DTD MusicXML 4.0 Partwise//EN" "http://www.musicxml.org/dtds/partwise.dtd">',
    '<score-partwise version="4.0">',
    ...(score.title ? [`<work><work-title>${esc(score.title)}</work-title></work>`] : []),
    '<part-list>',
    ...parts.map((p) => `<score-part id="${p.id}"><part-name>${p.name}</part-name></score-part>`),
    '</part-list>',
    partXml(score, { id: 'P1', name: 'Vocal', clef: 'G', items: voiceToBars(score.voices.vocal, score, bars), score }),
    partXml(score, { id: 'P2', name: 'Instrument', clef: insClef, items: voiceToBars(ins, score, bars) }),
    '</score-partwise>',
    '',
  ].join('\n')
}
