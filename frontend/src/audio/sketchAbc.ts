import { notesToAbc } from './abcWriter.ts'
import { barSecAt, planClip, planClipNotes } from './noteClips.ts'
import { heardNoteClips } from './laneFreeze.ts'
import type { Clip, TimelineProject } from './timelineTypes.ts'

/**
 * "Make a song from this melody": an Editor note clip (or its whole lane) as a score the singing engines read, in
 * YuE2's format. The melody is what the clip plays on the timeline (its window, its repeats, the project tempo); the
 * other instrument lanes' notes in the same span, when asked, become the accompaniment (chord symbols and the Ins
 * voice). Drums are left out. Counted from the bar at or before the start, so the score's bars are the Editor's.
 * Pure: runs in a plain Node test.
 */

export interface SketchOptions {
  /** The other instrument lanes' notes as the accompaniment. */
  withOtherLanes?: boolean
  /** Every clip of the clip's lane, not the clip alone. */
  wholeLane?: boolean
  title?: string
}

export interface Sketch {
  abc: string
  /** Bars the score spans. */
  bars: number
  /** Melody notes in it (0: nothing to sing). */
  notes: number
}

type Note = { note: number; startSec: number; durationSec: number; channel: number }

/** What the clips play in [from, to) as notes counted from `from`, on one channel. */
function notesIn(clips: readonly Clip[], bpm: number, from: number, to: number, channel: number): Note[] {
  const out: Note[] = []
  for (const c of clips) {
    if (c.type !== 'midi' || c.muted) continue
    for (const p of planClipNotes(planClip(c, bpm), from, to)) {
      out.push({ note: p.note, startSec: p.at - from, durationSec: p.held, channel })
    }
  }
  return out
}

export function sketchToAbc(project: TimelineProject, clipId: string, opts: SketchOptions = {}): Sketch | null {
  const lane = project.lanes.find((l) => l.clips.some((c) => c.id === clipId))
  const clip = lane?.clips.find((c) => c.id === clipId)
  if (!lane || !clip || clip.type !== 'midi') return null
  const bpm = project.bpm || 120
  const bar = barSecAt(bpm)
  const mine = opts.wholeLane ? lane.clips.filter((c) => c.type === 'midi' && !c.muted) : [clip]
  if (!mine.length) return null
  const end = (c: Clip): number => c.timelineStart + (c.trimEnd - c.trimStart) * (c.warpEnabled && c.originalBpm ? c.originalBpm / bpm : 1)
  const from = Math.floor(Math.min(...mine.map((c) => c.timelineStart)) / bar + 1e-6) * bar
  const to = Math.max(...mine.map(end))
  const melody = notesIn(mine, bpm, from, to, 0)
  const notes: Note[] = [...melody]
  if (opts.withOtherLanes) {
    let ch = 1
    for (const other of project.lanes) {
      if (other === lane || other.kind !== 'instrument' || other.settings?.muted) continue
      // a frozen track still sounds its notes: its kept note clips count, where its audio plays them
      const got = notesIn(heardNoteClips(other, bpm), bpm, from, to, ch)
      if (got.length) { notes.push(...got); ch = ch === 8 ? 10 : ch + 1 } // channel 9 (drums in General MIDI) is skipped
    }
  }
  const abc = notesToAbc(notes, { bpm, melodyChannel: 0, aligned: true, title: opts.title ?? '' })
  return { abc, bars: Math.max(1, Math.ceil((to - from) / bar - 1e-6)), notes: melody.length }
}
