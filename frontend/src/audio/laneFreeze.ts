import { clipEnd, stretchFactor } from './timelineTypes.ts'
import type { Clip, TimelineLane } from './timelineTypes.ts'

/**
 * "Freeze to audio": an instrument or drum lane plays its notes as one rendered audio clip (lighter on the computer);
 * its note clips are kept on the lane (`frozen`) and "Unfreeze" puts them back. Pure: no Vue, no Web Audio.
 */

/** What a frozen lane keeps: its note clips, and where the audio of them started (timeline seconds). */
export interface FrozenLane {
  clips: Clip[]
  at: number
  /** The audio clip the freeze made (its moves carry the notes along on Unfreeze). */
  clipId?: string
}

/** A stored `frozen` read safely: null when it is not one (the lane then simply is not frozen). */
export function readFrozen(v: unknown): FrozenLane | null {
  if (!v || typeof v !== 'object') return null
  const o = v as Record<string, unknown>
  if (!Array.isArray(o.clips) || !Number.isFinite(o.at)) return null
  const clips = o.clips.filter((c): c is Clip => !!c && typeof c === 'object' && typeof (c as Clip).id === 'string' && Number.isFinite((c as Clip).timelineStart))
  return { clips, at: Number(o.at), ...(typeof o.clipId === 'string' ? { clipId: o.clipId } : {}) }
}

/** The span a lane's freeze renders: from its first heard clip's start to its last one's end; null when none is heard. */
export function freezeSpan(lane: Pick<TimelineLane, 'clips'>, bpm: number): { start: number; end: number } | null {
  const heard = lane.clips.filter((c) => !c.muted)
  if (!heard.length) return null
  const start = Math.min(...heard.map((c) => c.timelineStart))
  const end = Math.max(...heard.map((c) => clipEnd(c, bpm)))
  return end - start > 1e-3 ? { start, end } : null
}

/**
 * Where the frozen audio's own start is now on the timeline: its clip's start less what was trimmed off its left edge
 * (a trim keeps the notes where they were; a move takes them along). The first audio clip of the lane when the freeze's
 * own clip is gone (cut in pieces and its first piece deleted, say); null when the lane has no audio left.
 */
export function freezeOrigin(lane: Pick<TimelineLane, 'clips' | 'frozen'>, bpm: number): number | null {
  const audio = lane.clips.filter((c) => c.type !== 'midi')
  const own = audio.find((c) => c.id === lane.frozen?.clipId)
  const c = own ?? [...audio].sort((a, b) => (a.timelineStart - a.trimStart * stretchFactor(a, bpm)) - (b.timelineStart - b.trimStart * stretchFactor(b, bpm)))[0]
  return c ? c.timelineStart - c.trimStart * stretchFactor(c, bpm) : null
}

/** The note clips back, moved by as much as the frozen audio was moved (`origin` = freezeOrigin; null: not moved). */
export function unfreezeClips(frozen: FrozenLane, origin: number | null): Clip[] {
  const shift = origin == null ? 0 : origin - frozen.at
  return frozen.clips.map((c) => ({ ...c, timelineStart: Math.max(0, c.timelineStart + shift) }))
}

/**
 * The note clips a lane plays now: its own, or a frozen lane's kept ones where its audio plays them (what the chords
 * of "the other tracks" are read from: a frozen track still sounds its notes).
 */
export function heardNoteClips(lane: Pick<TimelineLane, 'clips' | 'frozen'>, bpm: number): Clip[] {
  if (lane.frozen) return unfreezeClips(lane.frozen, freezeOrigin(lane, bpm)).filter((c) => c.type === 'midi')
  return lane.clips.filter((c) => c.type === 'midi')
}
