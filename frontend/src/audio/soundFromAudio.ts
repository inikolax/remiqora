import { barSecAt } from './noteClips.ts'
import { padToGm } from './samplerProject.ts'
import type { Slice, Zone } from './samplerMath.ts'
import { stretchFactor } from './timelineTypes.ts'
import type { Clip } from './timelineTypes.ts'
import type { MidiNote } from './miniMidiPlayer.ts'

/**
 * "A sound from any audio" in the Editor: the piece of an audio clip a new sound is made of (the looped range where
 * it lies on the clip, else the whole clip), in the clip's source seconds and back on the timeline; the zones of a
 * slicer instrument; the notes that replay the pieces where they were. Pure: no Vue, no Web Audio.
 */

/** A piece of an audio clip, on the timeline and in its source audio. */
export interface AudioRegion {
  /** Timeline seconds. */
  tlStart: number
  tlEnd: number
  /** Seconds of the clip's source audio. */
  srcStart: number
  srcEnd: number
  /** Timeline seconds per source second (the clip's warp). */
  sf: number
  /** The looped range made it (not the whole clip). */
  fromLoop: boolean
}

/** Shorter than this, a piece is not worth a sound. */
export const MIN_REGION_SEC = 0.05

/**
 * The piece of an audio clip a sound is made from: the looped range where it overlaps the clip (by at least
 * MIN_REGION_SEC), else the whole clip; cut to the source's length when it is known. Null for a note clip or one too
 * short.
 */
export function audioRegion(
  clip: Pick<Clip, 'type' | 'timelineStart' | 'trimStart' | 'trimEnd' | 'warpEnabled' | 'originalBpm'>,
  bpm: number,
  loop?: { start: number; end: number; enabled: boolean } | null,
  sourceDur?: number,
): AudioRegion | null {
  if (clip.type === 'midi') return null
  const sf = stretchFactor(clip, bpm) || 1
  const srcEndMax = sourceDur != null ? Math.min(clip.trimEnd, sourceDur) : clip.trimEnd
  const c0 = clip.timelineStart
  const c1 = c0 + (srcEndMax - clip.trimStart) * sf
  if (c1 - c0 < MIN_REGION_SEC) return null
  let a = c0
  let b = c1
  let fromLoop = false
  if (loop?.enabled) {
    const la = Math.max(c0, loop.start)
    const lb = Math.min(c1, loop.end)
    if (lb - la >= MIN_REGION_SEC) { a = la; b = lb; fromLoop = true }
  }
  return { tlStart: a, tlEnd: b, srcStart: clip.trimStart + (a - c0) / sf, srcEnd: clip.trimStart + (b - c0) / sf, sf, fromLoop }
}

/** Seconds of the region's audio (from its start) as a timeline second. */
export const regionToTimeline = (r: AudioRegion, sec: number): number => r.tlStart + sec * r.sf

/** The grid of "By the grid": a beat, an eighth, a sixteenth. */
export type SliceStep = 'beat' | '1/8' | '1/16'
export const SLICE_STEPS: readonly SliceStep[] = ['beat', '1/8', '1/16']
const STEP_BEATS: Record<SliceStep, number> = { beat: 1, '1/8': 0.5, '1/16': 0.25 }

/**
 * The project's grid over the region (`step` at `bpm`, its lines where the timeline has them) in seconds of the
 * region's audio: the step and where the first line falls, for samplerMath.gridSlices.
 */
export function regionGrid(r: AudioRegion, bpm: number, step: SliceStep): { stepSec: number; firstSec: number } {
  const stepTl = (STEP_BEATS[step] * 60) / (bpm || 120)
  const firstTl = Math.ceil(r.tlStart / stepTl - 1e-6) * stepTl - r.tlStart
  return { stepSec: stepTl / r.sf, firstSec: firstTl / r.sf }
}

/** Pieces a kit can take (one a pad); more become a slicer instrument. */
export const MAX_KIT_SLICES = 8
/** A slicer's first note: C2 (36), then one note a piece upwards. */
export const SLICER_ROOT = 36
/** Up to G9 (127). */
export const MAX_SLICER_ZONES = 128 - SLICER_ROOT

/** A slicer instrument's zones: piece i is note 36 + i, at its place in the one file (not normalised). */
export function slicerZones(slices: readonly Slice[]): Zone[] {
  return slices.slice(0, MAX_SLICER_ZONES).map((s, i) => ({ root: SLICER_ROOT + i, start: s.start, dur: s.dur }))
}

/** Where a note clip that replays the region starts (the bar at or before it) and how many bars it takes. */
export function replayClipSpan(r: AudioRegion, bpm: number): { start: number; bars: number } {
  const bar = barSecAt(bpm)
  const start = Math.floor(r.tlStart / bar + 1e-6) * bar
  return { start, bars: Math.max(1, Math.ceil((r.tlEnd - start) / bar - 1e-6)) }
}

const r6 = (x: number): number => Math.round(x * 1e6) / 1e6

/**
 * The notes that replay the pieces on their places, for a note clip starting at `clipStart` (timeline seconds) at the
 * project tempo: piece i at full velocity, as long as the piece. `kit`: drum notes of pads 0..7 (General MIDI, on
 * channel 10); else notes 36 + i of a slicer.
 */
export function replayNotes(slices: readonly Slice[], r: AudioRegion, clipStart: number, kit: boolean): MidiNote[] {
  return slices.slice(0, kit ? MAX_KIT_SLICES : MAX_SLICER_ZONES).map((s, i) => ({
    id: `s${i}`,
    note: kit ? padToGm(i) : SLICER_ROOT + i,
    startSec: r6(regionToTimeline(r, s.start) - clipStart),
    durationSec: r6(s.dur * r.sf),
    velocity: 1,
    channel: kit ? 9 : 0,
  }))
}
