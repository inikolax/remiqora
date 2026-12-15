import { TPQ } from './score/types.ts'
import { parseKey, scalePitchClasses, scaleStep, snapToScale } from './score/theory.ts'
import { padToGm } from './samplerProject.ts'
import type { MidiNote } from './miniMidiPlayer.ts'

/**
 * "Write a part" without a model: a bass line from the chords, a drum beat, a second voice under a melody. All in
 * ticks of a 4/4 bar (TPQ a quarter) from the part's first bar. Pure: runs in a plain Node test.
 */

export interface PartNote {
  pitch: number
  /** Ticks from the part's start. */
  start: number
  dur: number
  /** 1..127. */
  vel: number
}

export type BassStyle = 'roots' | 'octaves' | 'walk'
export type DrumStyle = 'house' | 'rock' | 'hiphop' | 'halftime'
export type VoiceStyle = 'thirdBelow' | 'sixthBelow'
export const BASS_STYLES: readonly BassStyle[] = ['roots', 'octaves', 'walk']
export const DRUM_STYLES: readonly DrumStyle[] = ['house', 'rock', 'hiphop', 'halftime']
export const VOICE_STYLES: readonly VoiceStyle[] = ['thirdBelow', 'sixthBelow']

const BAR = 4 * TPQ
const STEP = TPQ / 4
const pcOf = (n: number): number => ((n % 12) + 12) % 12
const NAMES = ['C', 'C#', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B']

/** A chord symbol's root and whether it is minor ("Am", "C#", "Ebm", "F#m7" → its triad). */
export function chordRoot(name: string): { pc: number; minor: boolean } | null {
  const m = /^([A-G])([#b♯♭]?)(m(?!aj))?/.exec((name || '').trim())
  if (!m) return null
  const base = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }[m[1]] ?? 0
  const acc = m[2] === '#' || m[2] === '♯' ? 1 : m[2] === 'b' || m[2] === '♭' ? -1 : 0
  return { pc: pcOf(base + acc), minor: !!m[3] }
}

/** The key's tonic chord ("Am" for A minor or A dorian, "C" for C major or C lydian). */
export function tonicChord(key: string): string {
  const k = parseKey(key) ?? parseKey('C')!
  return NAMES[k.tonic] + (k.minorLike ? 'm' : '')
}

/**
 * Chords for every bar: a bar with none takes the one before it (the first ones the first chord found). With no chord
 * at all, every bar is the key's tonic chord and `found` is false (the page says so).
 */
export function fillChords(chords: readonly string[], bars: number, key: string): { chords: string[]; found: boolean } {
  const firstFound = chords.find((c) => !!chordRoot(c))
  if (!firstFound) return { chords: Array(bars).fill(tonicChord(key)), found: false }
  const out: string[] = []
  let last = firstFound
  for (let b = 0; b < bars; b++) {
    const c = chords[b]
    if (c && chordRoot(c)) last = c
    out.push(last)
  }
  return { chords: out, found: true }
}

/** The bass note of a root: between A1 (33) and G#2 (44). */
const bassRoot = (pc: number): number => 33 + pcOf(pc - 9)

/**
 * A bass line from one chord a bar. roots: the root on beats one and three; octaves: eighth notes, root and its
 * octave; walk: quarter notes, root - third - fifth - a step leading to the next bar's root.
 */
export function bassFromChords(chords: readonly string[], style: BassStyle): PartNote[] {
  const out: PartNote[] = []
  chords.forEach((name, b) => {
    const c = chordRoot(name)
    if (!c) return
    const r = bassRoot(c.pc)
    const at = b * BAR
    if (style === 'roots') {
      out.push({ pitch: r, start: at, dur: 2 * TPQ - 2, vel: 100 }, { pitch: r, start: at + 2 * TPQ, dur: 2 * TPQ - 2, vel: 90 })
    } else if (style === 'octaves') {
      for (let i = 0; i < 8; i++) out.push({ pitch: i % 2 ? r + 12 : r, start: at + (i * TPQ) / 2, dur: TPQ / 2 - 2, vel: i % 2 ? 84 : 104 })
    } else {
      const next = chordRoot(chords[b + 1] ?? name) ?? c
      const nr = bassRoot(next.pc)
      const third = r + (c.minor ? 3 : 4)
      const fifth = r + 7
      // the last beat leads to the next root by a step from above or below, whichever is nearer the fifth
      const approach = Math.abs(nr + 1 - fifth) < Math.abs(nr - 1 - fifth) ? nr + 1 : nr - 1
      ;[r, third, fifth, approach].forEach((p, i) => out.push({ pitch: p, start: at + i * TPQ, dur: TPQ - 2, vel: i === 0 ? 104 : 88 }))
    }
  })
  return out
}

/** The pads of the built-in kit by name, as General MIDI notes. */
const PAD = { kick: padToGm(0), snare: padToGm(1), hat: padToGm(2), open: padToGm(3), clap: padToGm(4), tom: padToGm(5), rim: padToGm(6), crash: padToGm(7) }

/** One bar of a style: pad → the sixteenth steps it plays (0..15) and how hard. */
const BEATS: Record<DrumStyle, { pad: keyof typeof PAD; steps: number[]; vel: number }[]> = {
  house: [
    { pad: 'kick', steps: [0, 4, 8, 12], vel: 112 }, { pad: 'clap', steps: [4, 12], vel: 100 },
    { pad: 'hat', steps: [2, 6, 10, 14], vel: 90 }, { pad: 'open', steps: [14], vel: 70 },
  ],
  rock: [
    { pad: 'kick', steps: [0, 8, 10], vel: 112 }, { pad: 'snare', steps: [4, 12], vel: 108 },
    { pad: 'hat', steps: [0, 2, 4, 6, 8, 10, 12, 14], vel: 84 },
  ],
  hiphop: [
    { pad: 'kick', steps: [0, 7, 10], vel: 112 }, { pad: 'snare', steps: [4, 12], vel: 106 },
    { pad: 'hat', steps: [0, 2, 4, 6, 8, 10, 12, 14, 15], vel: 78 },
  ],
  halftime: [
    { pad: 'kick', steps: [0, 3, 10], vel: 112 }, { pad: 'snare', steps: [8], vel: 110 },
    { pad: 'hat', steps: [0, 2, 4, 6, 8, 10, 12, 14], vel: 80 },
  ],
}

/** A drum beat of `bars` bars; every fourth bar (and the last) ends with a short fill, the first bar opens with a crash. */
export function drumPattern(style: DrumStyle, bars: number): PartNote[] {
  const out: PartNote[] = []
  for (let b = 0; b < bars; b++) {
    const at = b * BAR
    const fill = bars > 1 && (b % 4 === 3 || b === bars - 1)
    for (const row of BEATS[style]) {
      for (const s of row.steps) {
        if (fill && s >= 12 && row.pad !== 'hat') continue
        out.push({ pitch: PAD[row.pad], start: at + s * STEP, dur: STEP, vel: s % 4 === 0 ? row.vel : row.vel - 8 })
      }
    }
    if (fill) for (const [s, p] of [[12, 'snare'], [13, 'snare'], [14, 'tom'], [15, 'tom']] as const) out.push({ pitch: PAD[p], start: at + s * STEP, dur: STEP, vel: 96 + s })
    if (b === 0) out.push({ pitch: PAD.crash, start: at, dur: STEP, vel: 100 })
  }
  return out.sort((a, b) => a.start - b.start || a.pitch - b.pitch)
}

/**
 * A second voice under a melody, in the key: each note a third (two steps of the scale) or a sixth (five steps)
 * below it, so the voices move together and stay in the key.
 */
export function secondVoice(notes: readonly PartNote[], key: string, style: VoiceStyle): PartNote[] {
  const steps = style === 'thirdBelow' ? 2 : 5
  return notes.map((n) => {
    let p = snapToScale(n.pitch, key, 'down')
    for (let i = 0; i < steps; i++) p = scaleStep(p, key, -1)
    return { ...n, pitch: p, vel: Math.max(1, Math.round(n.vel * 0.85)) }
  })
}

/** Part notes as a note clip's notes at the project tempo (seconds from the clip's start). */
export function partNotesToMidi(notes: readonly PartNote[], bpm: number, channel = 0): MidiNote[] {
  const sec = (ticks: number): number => Math.round(((ticks * 60) / ((bpm || 120) * TPQ)) * 1e6) / 1e6
  return [...notes]
    .sort((a, b) => a.start - b.start || a.pitch - b.pitch)
    .map((n, i) => ({ id: `p${i}`, note: n.pitch, startSec: sec(n.start), durationSec: sec(Math.max(1, n.dur)), velocity: Math.max(1, Math.min(127, n.vel)) / 127, channel }))
}

/** The share of the notes (by count) whose pitch is in the key's scale; 1 for no notes. Drums are not asked. */
export function inKeyShare(pitches: readonly number[], key: string): number {
  if (!pitches.length) return 1
  const scale = scalePitchClasses(key)
  return pitches.filter((p) => scale.includes(pcOf(p))).length / pitches.length
}
