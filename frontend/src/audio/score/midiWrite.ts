import { TPQ, barStart } from './types'
import type { Note, Score } from './types'

/**
 * A score as a Standard MIDI File (format 1, PPQ 480): a conductor track (tempo, meter, key, title, section markers),
 * then "Vocal" (channel 0) and "Instrument" (channel 1). `score.tempo` is quarter notes per minute in every meter
 * (a quarter is 24 ticks, as in the editor's player), so a 6/8 song at 100 writes 100 quarters per minute too.
 */

const PPQ = 480
/** MIDI ticks in one score tick (24 to the quarter). */
const MIDI_PER_TICK = PPQ / TPQ
const VELOCITY = 90

/** The key signature byte pair (sharps, minor) for the keys a MIDI file can say: major and minor only. */
const FIFTHS: Record<string, number> = {
  Cb: -7, Gb: -6, Db: -5, Ab: -4, Eb: -3, Bb: -2, F: -1, C: 0, G: 1, D: 2, A: 3, E: 4, B: 5, 'F#': 6, 'C#': 7,
}
const FIFTHS_MINOR: Record<string, number> = {
  Abm: -7, Ebm: -6, Bbm: -5, Fm: -4, Cm: -3, Gm: -2, Dm: -1, Am: 0, Em: 1, Bm: 2, 'F#m': 3, 'C#m': 4, 'G#m': 5, 'D#m': 6, 'A#m': 7,
}
const ENHARMONIC: Record<string, string> = { 'D#': 'Eb', 'G#': 'Ab', 'A#': 'Bb', 'Gb': 'F#', 'Db': 'C#', 'Cb': 'B' }

function keySignature(key: string): [number, number] | null {
  const k = key.trim()
  if (k in FIFTHS) return [FIFTHS[k], 0]
  if (k in FIFTHS_MINOR) return [FIFTHS_MINOR[k], 1]
  // the same key spelled the other way ("Ebm" from "D#m")
  const minor = /m$/.test(k)
  const root = minor ? k.slice(0, -1) : k
  const alt = ENHARMONIC[root]
  if (alt) {
    const a = alt + (minor ? 'm' : '')
    if (a in FIFTHS) return [FIFTHS[a], 0]
    if (a in FIFTHS_MINOR) return [FIFTHS_MINOR[a], 1]
  }
  return null
}

function vlq(n: number): number[] {
  let v = Math.max(0, Math.round(n))
  const out = [v & 0x7f]
  while ((v >>= 7) > 0) out.unshift((v & 0x7f) | 0x80)
  return out
}
const u16 = (n: number): number[] => [(n >> 8) & 0xff, n & 0xff]
const u32 = (n: number): number[] => [(n >>> 24) & 0xff, (n >>> 16) & 0xff, (n >>> 8) & 0xff, n & 0xff]
const text = (s: string): number[] => [...new TextEncoder().encode(s)]

interface Ev { tick: number; order: number; bytes: number[] }

function meta(type: number, body: number[]): number[] {
  return [0xff, type, ...vlq(body.length), ...body]
}

/** Events (sorted by time; at one time note-offs go first) as a track chunk with its end-of-track. */
function chunk(events: Ev[]): number[] {
  const sorted = events.map((e, i) => ({ e, i })).sort((a, b) => a.e.tick - b.e.tick || a.e.order - b.e.order || a.i - b.i)
  const body: number[] = []
  let last = 0
  for (const { e } of sorted) {
    body.push(...vlq(e.tick - last), ...e.bytes)
    last = e.tick
  }
  body.push(...vlq(0), ...meta(0x2f, []))
  return [...text('MTrk'), ...u32(body.length), ...body]
}

function voiceTrack(name: string, channel: number, program: number, notes: Note[]): number[] {
  const ev: Ev[] = [
    { tick: 0, order: 0, bytes: meta(0x03, text(name)) },
    { tick: 0, order: 1, bytes: [0xc0 | channel, program] },
  ]
  for (const n of notes) {
    const pitch = Math.max(0, Math.min(127, Math.round(n.pitch)))
    const on = n.start * MIDI_PER_TICK
    ev.push({ tick: on, order: 3, bytes: [0x90 | channel, pitch, VELOCITY] })
    ev.push({ tick: on + Math.max(1, n.dur) * MIDI_PER_TICK, order: 2, bytes: [0x80 | channel, pitch, 0] })
  }
  return chunk(ev)
}

export function scoreToMidiFile(score: Score): Uint8Array<ArrayBuffer> {
  const ev: Ev[] = []
  if (score.title?.trim()) ev.push({ tick: 0, order: 0, bytes: meta(0x03, text(score.title.trim())) })
  const uspq = Math.max(1, Math.min(0xffffff, Math.round(60_000_000 / Math.max(1, score.tempo))))
  ev.push({ tick: 0, order: 1, bytes: meta(0x51, [(uspq >> 16) & 0xff, (uspq >> 8) & 0xff, uspq & 0xff]) })
  // clocks per click: the beat (the meter's denominator note) in MIDI clocks, 24 to the quarter; one at each change
  const timeSig = (bar: number, [num, den]: [number, number]): void => {
    ev.push({ tick: barStart(score, bar) * MIDI_PER_TICK, order: 1, bytes: meta(0x58, [num, Math.round(Math.log2(den)), Math.round(96 / den), 8]) })
  }
  timeSig(0, score.meter)
  for (const c of score.meters ?? []) if (c.bar < score.bars) timeSig(c.bar, c.meter)
  const ks = keySignature(score.key)
  if (ks) ev.push({ tick: 0, order: 1, bytes: meta(0x59, [ks[0] & 0xff, ks[1]]) })
  for (const s of score.sections) {
    const label = s.label?.trim() || s.type
    ev.push({ tick: barStart(score, s.startBar) * MIDI_PER_TICK, order: 4, bytes: meta(0x06, text(label)) })
  }
  const parts = [
    chunk(ev),
    voiceTrack('Vocal', 0, 52, score.voices.vocal),
    voiceTrack('Instrument', 1, 0, score.voices.ins),
  ]
  const head = [...text('MThd'), ...u32(6), ...u16(1), ...u16(parts.length), ...u16(PPQ)]
  return Uint8Array.from([...head, ...parts.flat()])
}
