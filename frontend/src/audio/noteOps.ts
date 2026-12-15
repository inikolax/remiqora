/**
 * The piano roll's note tools, pure: a chord on each selected note (from the key), an arpeggio of a held chord, a
 * little human looseness, quantising to the grid, and where notes played live (from the computer keyboard or a MIDI
 * keyboard while recording) land in a note clip. Notes are the roll's events (ticks of the clip's window, TPQ 24); each
 * tool returns the new list and the ids to keep selected. No Vue, no Web Audio: tested under Node.
 */
import { newId } from './samplerProject.ts'
import type { NoteEvent } from './samplerProject.ts'
import { scaleStep } from './score/theory.ts'
import { clipBpm, clipLoopSec, secToTicks } from './noteClips.ts'
import { stretchFactor } from './timelineTypes.ts'
import type { Clip } from './timelineTypes.ts'

export interface NoteOpResult {
  events: NoteEvent[]
  /** The ids to keep selected (the result of the tool). */
  selected: string[]
  /** False when the tool had nothing to do (the list is the same). */
  changed: boolean
}

type MakeId = () => string
const defaultId: MakeId = () => newId('n')

const clampPitch = (p: number): number => Math.max(0, Math.min(127, p))

/** `n` steps of the key's scale up from `pitch` (a third is 2 steps, a fifth 4, a seventh 6). */
function stepsUp(pitch: number, key: string, n: number): number {
  let p = pitch
  for (let i = 0; i < n; i++) p = scaleStep(p, key, 1)
  return p
}

/**
 * A chord on every selected note: the note is the root, the third and fifth (and the seventh) are stacked from the
 * key's scale, so in C major a D gets F and A (D minor), a G with 'seventh' gets B, D and F. A note already there (same
 * pitch, same start) is not doubled. The root notes and the added ones stay selected.
 */
export function chordOn(events: readonly NoteEvent[], ids: readonly string[], key: string, kind: 'triad' | 'seventh', makeId: MakeId = defaultId): NoteOpResult {
  const sel = new Set(ids)
  const roots = events.filter((e) => sel.has(e.id))
  if (!roots.length) return { events: [...events], selected: [...ids], changed: false }
  const have = new Set(events.map((e) => `${e.pitch}@${e.start}`))
  const added: NoteEvent[] = []
  const steps = kind === 'seventh' ? [2, 4, 6] : [2, 4]
  for (const r of roots) {
    for (const s of steps) {
      const p = stepsUp(r.pitch, key, s)
      if (p > 127 || p <= r.pitch) continue
      const k = `${p}@${r.start}`
      if (have.has(k)) continue
      have.add(k)
      added.push({ id: makeId(), pitch: p, start: r.start, dur: r.dur, vel: r.vel })
    }
  }
  return { events: [...events, ...added], selected: [...roots.map((r) => r.id), ...added.map((a) => a.id)], changed: added.length > 0 }
}

/**
 * The selected notes that start together (a chord) played one after another at `stepTicks`, over and over until the
 * chord's end: 'up' low to high, 'down' high to low, 'updown' up and back without repeating the ends. A selected note
 * alone at its start is left as it is. The arpeggio's notes are selected.
 */
export function arpeggiate(events: readonly NoteEvent[], ids: readonly string[], stepTicks: number, dir: 'up' | 'down' | 'updown', makeId: MakeId = defaultId): NoteOpResult {
  const sel = new Set(ids)
  const step = Math.max(1, Math.round(stepTicks))
  const groups = new Map<number, NoteEvent[]>()
  for (const e of events) {
    if (!sel.has(e.id)) continue
    const g = groups.get(e.start)
    if (g) g.push(e)
    else groups.set(e.start, [e])
  }
  const gone = new Set<string>()
  const added: NoteEvent[] = []
  const kept: string[] = []
  for (const [start, g] of groups) {
    if (g.length < 2) { kept.push(g[0].id); continue }
    const asc = [...g].sort((a, b) => a.pitch - b.pitch)
    const order = dir === 'up' ? asc : dir === 'down' ? [...asc].reverse() : [...asc, ...asc.slice(1, -1).reverse()]
    const end = Math.max(...g.map((e) => e.start + e.dur))
    for (let k = 0, t = start; t < end; k++, t += step) {
      const n = order[k % order.length]
      added.push({ id: makeId(), pitch: n.pitch, start: t, dur: Math.min(step, end - t), vel: n.vel })
    }
    for (const e of g) gone.add(e.id)
  }
  if (!gone.size) return { events: [...events], selected: [...ids], changed: false }
  return { events: [...events.filter((e) => !gone.has(e.id)), ...added], selected: [...kept, ...added.map((a) => a.id)], changed: true }
}

/** A small seeded random generator (mulberry32): the same seed gives the same numbers. */
export function mulberry32(seed: number): () => number {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/**
 * The notes loosened a little, as a player would: each start moved by up to `timingTicks` either way (never before
 * 0) and each velocity by up to `velSpread`. The roll keeps whole ticks (1 tick = a 96th of a bar).
 */
export function humanize(events: readonly NoteEvent[], ids: readonly string[], o: { timingTicks: number; velSpread: number }, rng: () => number): NoteOpResult {
  const sel = new Set(ids)
  let changed = false
  const out = events.map((e) => {
    if (!sel.has(e.id)) return e
    const dt = Math.round((rng() * 2 - 1) * o.timingTicks)
    const dv = Math.round((rng() * 2 - 1) * o.velSpread)
    const start = Math.max(0, e.start + dt)
    const vel = Math.max(1, Math.min(127, e.vel + dv))
    if (start === e.start && vel === e.vel) return e
    changed = true
    return { ...e, start, vel }
  })
  return { events: out, selected: [...ids], changed }
}

/** The selected notes' starts moved to the nearest grid line (`strength` 1 = all the way); lengths are kept. */
export function quantize(events: readonly NoteEvent[], ids: readonly string[], step: number, strength = 1): NoteOpResult {
  const sel = new Set(ids)
  const g = Math.max(1, step)
  let changed = false
  const out = events.map((e) => {
    if (!sel.has(e.id)) return e
    const target = Math.round(e.start / g) * g
    const start = Math.max(0, Math.round(e.start + (target - e.start) * Math.max(0, Math.min(1, strength))))
    if (start === e.start) return e
    changed = true
    return { ...e, start }
  })
  return { events: out, selected: [...ids], changed }
}

// ---- notes played live into a clip ----

/**
 * A timeline second as a tick of what the roll edits: the clip's window counted from its start (may be past its end or
 * before it), or, for a repeating clip, the place in its pattern (wrapped).
 */
export function rollTickAt(clip: Pick<Clip, 'timelineStart' | 'trimStart' | 'trimEnd' | 'originalBpm' | 'warpEnabled' | 'loop' | 'bars' | 'notes'>, sec: number, projectBpm: number): number {
  const sf = stretchFactor(clip, projectBpm) || 1
  const into = (sec - clip.timelineStart) / sf
  const period = clipLoopSec(clip)
  if (period) return secToTicks((((clip.trimStart + into) % period) + period) % period, clipBpm(clip))
  return secToTicks(into, clipBpm(clip))
}

/** A note as it was played: start and end ticks (rollTickAt of the key's press and release), velocity 1..127. */
export interface PlayedNote { pitch: number; start: number; end: number; vel: number }

/**
 * Played notes as roll events: the start on the grid when `snap` is on, the length from the key's hold (at least one
 * grid step), whole ticks. Notes starting before 0 are left out. A repeating clip (`loopTicks`) gets its notes folded
 * into the pattern and cut at its end; any other clip may grow, up to `maxTicks`.
 */
export function placeTake(played: readonly PlayedNote[], o: { step: number; snap: boolean; loopTicks?: number; maxTicks: number }, makeId: MakeId = defaultId): NoteEvent[] {
  const step = Math.max(1, o.step)
  const out: NoteEvent[] = []
  for (const p of played) {
    const len = Math.max(step, Math.round(p.end - p.start))
    let start = o.snap ? Math.round(p.start / step) * step : Math.round(p.start)
    if (start < 0) continue
    let cap = o.maxTicks
    if (o.loopTicks && o.loopTicks > 0) {
      start = ((start % o.loopTicks) + o.loopTicks) % o.loopTicks
      cap = o.loopTicks
    }
    if (start >= cap) continue
    out.push({ id: makeId(), pitch: clampPitch(Math.round(p.pitch)), start, dur: Math.max(1, Math.min(len, cap - start)), vel: Math.max(1, Math.min(127, Math.round(p.vel))) })
  }
  return out
}
