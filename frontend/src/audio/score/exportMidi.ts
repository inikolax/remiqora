/**
 * The score as a Standard MIDI File (format 1) for a DAW: a conductor track (tempo, time and key signature, section
 * markers, chord names), then the vocal and the instrument voice, one channel each.
 */
import { TPQ, barStart, chordTick, type Note, type Score } from './types.ts'
import { keyFrom, parseKey } from './theory.ts'

/** Pulses per quarter. The score's tick (a 1/96 note) is 20 of them: exact, and a resolution every DAW shows cleanly. */
const PPQ = 480
const PULSES_PER_TICK = PPQ / TPQ
const VELOCITY = 90
/** GM program 53 ("Voice Oohs", 0-based): a sung line that sounds like a voice, not a piano, when previewed. */
const VOCAL_PROGRAM = 53
const INS_PROGRAM = 0

interface Ev {
  /** In pulses. */
  at: number
  /** Order within one moment: setup metas, then note-offs, then note-ons (a repeated pitch must end before it starts). */
  rank: number
  bytes: number[]
}

/** A variable-length quantity: 7 bits a byte, the high bit set on all but the last. */
function vlq(n: number): number[] {
  let v = Math.max(0, Math.round(n))
  const out = [v & 0x7f]
  while ((v >>= 7) > 0) out.unshift((v & 0x7f) | 0x80)
  return out
}

function meta(type: number, data: number[]): number[] {
  return [0xff, type, ...vlq(data.length), ...data]
}

function textMeta(type: number, text: string): number[] {
  return meta(type, [...new TextEncoder().encode(text)])
}

const FLAT_TONICS = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B']
const SHARP_TONICS = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B']

/**
 * The key as a file writes it: one past seven sharps or flats is respelled on its enharmonic tonic (D# major is
 * E♭ major, F♭ major is E major), so the signature and the spelling of the notes are of the same key.
 */
export function writtenKey(key: string): string {
  const k = parseKey(key)
  if (!k || Math.abs(k.fifths) <= 7) return key
  return keyFrom((k.fifths > 7 ? FLAT_TONICS : SHARP_TONICS)[k.tonic], k.mode)
}

/**
 * Key signature as MIDI wants it: sharps (+) or flats (-) from -7 to 7 and minor or not. Modes take their relative
 * major's accidentals with mi = 0. More than seven (D# major) is written as the same key with flats.
 */
export function keySignature(key: string): { fifths: number; minor: boolean } {
  const k = parseKey(writtenKey(key)) ?? parseKey('C')!
  let fifths = k.fifths
  while (fifths > 7) fifths -= 12
  while (fifths < -7) fifths += 12
  return { fifths, minor: k.mode === 'minor' }
}

/** One MTrk chunk from unsorted events; the End of Track sits at the last event. */
function trackChunk(events: Ev[]): number[] {
  const sorted = events.map((e, i) => ({ e, i })).sort((a, b) => a.e.at - b.e.at || a.e.rank - b.e.rank || a.i - b.i)
  const body: number[] = []
  let last = 0
  for (const { e } of sorted) {
    body.push(...vlq(e.at - last), ...e.bytes)
    last = e.at
  }
  body.push(0, ...meta(0x2f, []))
  const n = body.length
  return [0x4d, 0x54, 0x72, 0x6b, (n >>> 24) & 0xff, (n >>> 16) & 0xff, (n >>> 8) & 0xff, n & 0xff, ...body]
}

function conductorEvents(score: Score): Ev[] {
  const ev: Ev[] = []
  const add = (at: number, bytes: number[]): void => { ev.push({ at, rank: 0, bytes }) }
  if (score.title) add(0, textMeta(0x03, score.title))
  const uspq = Math.round(60000000 / Math.max(1, score.tempo))
  add(0, meta(0x51, [(uspq >> 16) & 0xff, (uspq >> 8) & 0xff, uspq & 0xff]))
  // a time signature at the start and at each change; cc = clocks a click (the meter's beat, 24 clocks to the
  // quarter: 12 in 7/8), bb = 8 thirty-seconds a quarter
  const timeSig = (bar: number, [num, den]: [number, number]): void =>
    add(barPulses(score, bar), meta(0x58, [num, Math.round(Math.log2(den)), Math.max(1, Math.round(96 / den)), 8]))
  timeSig(0, score.meter)
  for (const c of score.meters ?? []) if (c.bar < score.bars) timeSig(c.bar, c.meter)
  const sig = keySignature(score.key)
  add(0, meta(0x59, [sig.fifths & 0xff, sig.minor ? 1 : 0]))
  for (const s of score.sections) add(barPulses(score, s.startBar), textMeta(0x06, s.label || s.type))
  for (const c of score.chords) add(chordTick(c, score) * PULSES_PER_TICK, textMeta(0x01, c.name))
  return ev
}

function barPulses(score: Score, bar: number): number {
  return barStart(score, bar) * PULSES_PER_TICK
}

function noteEvents(notes: Note[], channel: number, program: number, name: string): Ev[] {
  const ev: Ev[] = [
    { at: 0, rank: 0, bytes: textMeta(0x03, name) },
    { at: 0, rank: 0, bytes: [0xc0 | channel, program] },
  ]
  const sorted = [...notes].sort((a, b) => a.start - b.start)
  sorted.forEach((n, i) => {
    // monophonic: a note that runs into the next one is cut where the next starts, so no pitch is on twice
    const next = sorted[i + 1]
    const end = Math.min(n.start + n.dur, next ? next.start : Infinity)
    if (end <= n.start) return
    const pitch = Math.max(0, Math.min(127, Math.round(n.pitch)))
    ev.push({ at: n.start * PULSES_PER_TICK, rank: 2, bytes: [0x90 | channel, pitch, VELOCITY] })
    ev.push({ at: end * PULSES_PER_TICK, rank: 1, bytes: [0x80 | channel, pitch, 0] })
  })
  return ev
}

/** The score as a format 1 Standard MIDI File: conductor, "Vocal" (channel 0), "Instrument" (channel 1). */
export function scoreToMidi(score: Score): Uint8Array {
  const tracks = [
    conductorEvents(score),
    noteEvents(score.voices.vocal, 0, VOCAL_PROGRAM, 'Vocal'),
    noteEvents(score.voices.ins, 1, INS_PROGRAM, 'Instrument'),
  ]
  const head = [0x4d, 0x54, 0x68, 0x64, 0, 0, 0, 6, 0, 1, 0, tracks.length, (PPQ >> 8) & 0xff, PPQ & 0xff]
  return new Uint8Array([...head, ...tracks.flatMap(trackChunk)])
}
