/**
 * Pure arithmetic of the Editor's timeline, shared by the page, its clips, the live transport, the offline render
 * and the AI arranger's context mix, so they cannot disagree: clip fades, clip joins, the gain envelope of a clip,
 * the snapping grid, bars and beats, a project read from storage. No DOM, no Web Audio: unit-tested under Node.
 */
import type { ChannelSettings, MasterSettings } from './mixerEngine.ts'
import type { SnapResolution, TimelineProject } from './timelineTypes.ts'

// ---- fades ----

/** The micro-fade an unset clip edge gets, so a trim does not click (short enough not to be heard as a fade-in). */
export const EDGE_FADE_DEFAULT = 0.002
/** The shortest fade an edge gets (except where two pieces of one source join, or the edge is "bare"). */
export const EDGE_FADE_MIN = 0.002
/** The ramp at a loop seam: a clip cut by a pass's end, or a pass that starts inside a clip. */
export const SEAM_SEC = 0.004

/**
 * The fades a clip edge really plays, the one rule for the handles and the engine: an unset fade is the 2 ms
 * micro-fade, a set one at least that, a joined edge (see findJoins) none at all, a bare edge (`bareIn` / `bareOut`:
 * the source's own first sample, a frozen lane's audio's own end) none unless one was drawn, and fade-in + fade-out
 * never exceed the clip (both are scaled down together when they would).
 */
export function clipFades(
  fadeIn: number | undefined, fadeOut: number | undefined, duration: number, joinIn = false, joinOut = false, bareIn = false, bareOut = false,
): { fadeIn: number; fadeOut: number } {
  let fi = joinIn || (bareIn && !fadeIn) ? 0 : Math.max(EDGE_FADE_MIN, fadeIn || EDGE_FADE_DEFAULT)
  let fo = joinOut || (bareOut && !fadeOut) ? 0 : Math.max(EDGE_FADE_MIN, fadeOut || EDGE_FADE_DEFAULT)
  const d = Math.max(0, duration)
  if (fi + fo > d) {
    const k = fi + fo > 0 ? d / (fi + fo) : 0
    fi *= k
    fo *= k
  }
  return { fadeIn: fi, fadeOut: fo }
}

/** The longest a drawn fade may be with the other one as it is: together they fit in the clip. */
export function maxFade(duration: number, otherFade: number | undefined): number {
  return Math.max(0, duration - Math.max(0, otherFade || 0))
}

// ---- joins: two pieces of one source still back to back ----

export interface JoinItem {
  /** What the clip plays (a buffer or a URL with its stretch): pieces join only within one source. */
  key: unknown
  timelineStart: number
  trimStart: number
  trimEnd: number
  stretch: number
  /** The user's own fades: a drawn fade at a join is kept. */
  fadeInDuration?: number
  fadeOutDuration?: number
}

const JOIN_EPS = 1e-4

/**
 * Edges where a clip continues straight into the next piece of the same source (a knife cut not moved since):
 * clip i ends where clip j starts and its source ends where j's source starts. Those edges play no fade, so a cut
 * is not heard. Returns, per item, whether its start and its end are joined.
 */
export function findJoins(items: readonly JoinItem[]): { joinIn: boolean[]; joinOut: boolean[] } {
  const joinIn = items.map(() => false)
  const joinOut = items.map(() => false)
  for (let i = 0; i < items.length; i++) {
    const a = items[i]
    if (a.fadeOutDuration) continue
    const sf = a.stretch || 1
    const aEnd = a.timelineStart + (a.trimEnd - a.trimStart) * sf
    for (let j = 0; j < items.length; j++) {
      const b = items[j]
      if (i === j || joinIn[j] || b.fadeInDuration || b.key !== a.key || (b.stretch || 1) !== sf) continue
      if (Math.abs(aEnd - b.timelineStart) < JOIN_EPS && Math.abs(a.trimEnd - b.trimStart) * sf < JOIN_EPS) {
        joinOut[i] = true
        joinIn[j] = true
        break
      }
    }
  }
  return { joinIn, joinOut }
}

// ---- the gain envelope of one clip in one pass ----

export interface GainSpan {
  /** The clip on the timeline. */
  start: number
  end: number
  fadeIn: number
  fadeOut: number
  /** What this pass plays of it (timeline seconds): [from, to] inside [start, end]. */
  from: number
  to: number
}

/**
 * The gain breakpoints (timeline second, value) of a clip played from `from` to `to`: its fades, plus a SEAM_SEC
 * ramp from silence when the pass starts inside the clip and a ramp to silence when the pass cuts the clip before
 * its end (a loop's end). The caller sets the first value and ramps linearly through the rest.
 */
export function clipGainPoints(s: GainSpan): { t: number; v: number }[] {
  const { start, end, fadeIn, fadeOut, from, to } = s
  if (!(to > from)) return []
  const seamIn = from > start + 1e-6
  const seamOut = to < end - 1e-6
  const gain = (t: number): number => {
    let g = 1
    if (fadeIn > 0) g *= Math.min(1, Math.max(0, (t - start) / fadeIn))
    if (fadeOut > 0) g *= Math.min(1, Math.max(0, (end - t) / fadeOut))
    if (seamIn) g *= Math.min(1, Math.max(0, (t - from) / SEAM_SEC))
    if (seamOut) g *= Math.min(1, Math.max(0, (to - t) / SEAM_SEC))
    return g
  }
  const times = [from, to, start + fadeIn, end - fadeOut]
  if (seamIn) times.push(Math.min(to, from + SEAM_SEC))
  if (seamOut) times.push(Math.max(from, to - SEAM_SEC))
  const sorted = times.filter((t) => t >= from && t <= to).sort((a, b) => a - b)
  const out: { t: number; v: number }[] = []
  for (const t of sorted) {
    if (out.length && t - out[out.length - 1].t < 1e-9) continue
    out.push({ t, v: gain(t) })
  }
  return out
}

// ---- grid ----

export const SNAP_RESOLUTIONS: readonly SnapResolution[] = ['auto', 'bar', 'beat', '1/8', '1/16']

/** Seconds per 4/4 bar at a tempo (a missing tempo counts as 120). */
export function barSeconds(bpm: number): number {
  return (60 / (bpm || 120)) * 4
}

/**
 * The metronome's beats in [fromSec, untilSec) of the timeline (beat 0 at 0:00), each with whether it starts a bar
 * (the accented click). At most `max` of them, so an open-ended pass does not make thousands at once.
 */
export function clickTimes(fromSec: number, untilSec: number, bpm: number, beatsPerBar = 4, max = 4000): { sec: number; accent: boolean }[] {
  const beat = 60 / (bpm || 120)
  const out: { sec: number; accent: boolean }[] = []
  if (!(untilSec > fromSec)) return out
  for (let k = Math.max(0, Math.ceil(fromSec / beat - 1e-9)); out.length < max; k++) {
    const sec = k * beat
    if (sec >= untilSec - 1e-9) break
    out.push({ sec, accent: k % beatsPerBar === 0 })
  }
  return out
}

/**
 * The step clips snap to: a fixed note value of the project tempo, or ("auto") one that follows the zoom, in
 * seconds or in bars and beats as the ruler counts.
 */
export function snapStepSec(o: { resolution?: SnapResolution; rulerMode: 'time' | 'bars'; pxPerSecond: number; bpm: number }): number {
  const beat = barSeconds(o.bpm) / 4
  switch (o.resolution) {
    case 'bar': return beat * 4
    case 'beat': return beat
    case '1/8': return beat / 2
    case '1/16': return beat / 4
  }
  const pps = o.pxPerSecond
  if (o.rulerMode === 'time') {
    // The finest of these steps that still leaves 16 px between lines.
    for (const step of [0.1, 0.25, 0.5, 1, 5, 10]) if (step * pps >= 16) return step
    return 10
  }
  const beatPx = beat * pps
  if (beatPx >= 80) return beat / 4
  if (beatPx >= 40) return beat / 2
  if (beatPx >= 20) return beat
  return beat * 4
}

/** The step the grid lines are drawn at: the snap step, doubled until the lines are at least `minPx` apart. */
export function gridLineStep(step: number, pxPerSecond: number, minPx = 8): number {
  if (!(step > 0) || !(pxPerSecond > 0)) return step
  let s = step
  for (let i = 0; i < 16 && s * pxPerSecond < minPx; i++) s *= 2
  return s
}

/**
 * Where a dragged time lands. Magnet off: where it is. Magnet on: on an edge of another clip when one is within
 * `thresholdSec`, else on the nearest grid line.
 */
export function snapTime(value: number, o: { magnet: boolean; step: number; candidates: readonly number[]; thresholdSec: number }): number {
  if (!o.magnet) return value
  let best = value
  let bestDist = o.thresholdSec
  for (const c of o.candidates) {
    const d = Math.abs(c - value)
    if (d < bestDist) {
      bestDist = d
      best = c
    }
  }
  if (best !== value || bestDist < o.thresholdSec) return best
  return o.step > 0 ? Math.round(value / o.step) * o.step : value
}

/**
 * Where a moved clip starts. Magnet on: its start or its end meets another clip's edge when one is close, else its
 * start lands on the grid. Magnet off: where it was dropped.
 */
export function snapMove(start: number, duration: number, o: { magnet: boolean; step: number; candidates: readonly number[]; thresholdSec: number }): number {
  if (!o.magnet) return Math.max(0, start)
  let best: number | null = null
  let bestDist = o.thresholdSec
  for (const c of o.candidates) {
    const ds = Math.abs(c - start)
    if (ds < bestDist) { bestDist = ds; best = c }
    const de = Math.abs(c - (start + duration))
    if (de < bestDist) { bestDist = de; best = c - duration }
  }
  if (best != null) return Math.max(0, best)
  return Math.max(0, o.step > 0 ? Math.round(start / o.step) * o.step : start)
}

/**
 * Where a moved note clip starts: as snapMove, but off any clip edge it is the clip's bar grid that lands on the grid
 * (its content origin `start - offset`, offset = trimStart x stretch), so a clip cut off the beat keeps its notes on
 * the beat.
 */
export function snapNoteMove(start: number, duration: number, offset: number, o: { magnet: boolean; step: number; candidates: readonly number[]; thresholdSec: number }): number {
  if (!o.magnet) return Math.max(0, start)
  const edge = snapMove(start, duration, { ...o, step: 0 })
  if (Math.abs(edge - Math.max(0, start)) > 1e-9) return edge
  if (!(o.step > 0)) return Math.max(0, start)
  let s = Math.round((start - offset) / o.step) * o.step + offset
  if (s < 0) s += Math.ceil(-s / o.step - 1e-9) * o.step
  return s
}

/**
 * The first start at or after `from` where a clip of `duration` fits on a lane without overlapping `taken`
 * ([start, end) intervals). With a grid step, starts are put on the grid (the content origin `start - offset` on it).
 */
export function firstFreeStart(taken: readonly { start: number; end: number }[], from: number, duration: number, step = 0, offset = 0): number {
  const onGrid = (t: number): number => (step > 0 ? Math.ceil((t - offset) / step - 1e-9) * step + offset : t)
  const spans = [...taken].sort((a, b) => a.start - b.start)
  let s = onGrid(Math.max(0, from))
  for (let guard = 0; guard < spans.length + 2; guard++) {
    const hit = spans.find((x) => s < x.end - 1e-6 && s + duration > x.start + 1e-6)
    if (!hit) return s
    s = onGrid(hit.end)
  }
  return s
}

/** `base`, or "base 2", "base 3"…: the first one no other lane has (letter case aside). */
export function numberedName(base: string, taken: readonly string[]): string {
  const used = new Set(taken.map((n) => n.trim().toLowerCase()))
  if (!used.has(base.trim().toLowerCase())) return base
  for (let n = 2; ; n++) if (!used.has(`${base} ${n}`.toLowerCase())) return `${base} ${n}`
}

/** "bar.beat" (both from 1) of a timeline second in 4/4. */
export function barBeat(sec: number, bpm: number): string {
  const beat = barSeconds(bpm) / 4
  const beats = Math.floor(Math.max(0, sec) / beat + 1e-6)
  return `${Math.floor(beats / 4) + 1}.${(beats % 4) + 1}`
}

/** The loop a first click on "Loop" sets: from 0 over the whole project in whole bars (4 bars when empty). */
export function defaultLoopEnd(totalDuration: number, bpm: number): number {
  const bar = barSeconds(bpm)
  return totalDuration > 0.1 ? Math.max(1, Math.ceil(totalDuration / bar - 1e-6)) * bar : 4 * bar
}

// ---- a project read from storage ----

export interface ProjectDefaults {
  channel: () => ChannelSettings
  master: () => MasterSettings
  id: () => string
}

const isObj = (x: unknown): x is Record<string, unknown> => typeof x === 'object' && x !== null && !Array.isArray(x)
const num = (x: unknown, fallback: number): number => (typeof x === 'number' && Number.isFinite(x) ? x : fallback)

/** `raw` over `defaults`, one level of nested objects merged too (eq, comp, filter…), extra fields kept. */
function overDefaults<T extends object>(defaults: T, raw: unknown): T {
  if (!isObj(raw)) return defaults
  const out: Record<string, unknown> = { ...raw }
  for (const [k, v] of Object.entries(defaults)) {
    if (!(k in raw) || raw[k] === undefined || raw[k] === null) out[k] = v
    else if (isObj(v)) out[k] = isObj(raw[k]) ? { ...v, ...(raw[k] as object) } : v
  }
  return out as T
}

/**
 * A stored project made safe to open: missing lanes, master, tempo and lane settings filled in, clips given their
 * required fields, lanes and clips that are not objects dropped. Fields it does not know are kept as they are.
 */
export function normalizeProject(raw: unknown, d: ProjectDefaults): TimelineProject {
  const src = isObj(raw) ? raw : {}
  const lanes = (Array.isArray(src.lanes) ? src.lanes : []).filter(isObj).map((lane) => {
    const clips = (Array.isArray(lane.clips) ? lane.clips : []).filter(isObj).map((c) => {
      const trimStart = Math.max(0, num(c.trimStart, 0))
      return {
        ...c,
        id: typeof c.id === 'string' && c.id ? c.id : d.id(),
        sourceLabel: typeof c.sourceLabel === 'string' ? c.sourceLabel : '',
        timelineStart: Math.max(0, num(c.timelineStart, 0)),
        trimStart,
        trimEnd: Math.max(trimStart, num(c.trimEnd, trimStart)),
      }
    })
    return {
      ...lane,
      id: typeof lane.id === 'string' && lane.id ? lane.id : d.id(),
      name: typeof lane.name === 'string' ? lane.name : '',
      clips,
      settings: overDefaults(d.channel(), lane.settings),
    }
  })
  const out: Record<string, unknown> = {
    ...src,
    version: 1,
    lanes,
    master: overDefaults(d.master(), src.master),
    pxPerSecond: num(src.pxPerSecond, 0) > 0 ? src.pxPerSecond : 40,
    bpm: num(src.bpm, 0) >= 20 && num(src.bpm, 0) <= 999 ? src.bpm : 120,
    snapEnabled: typeof src.snapEnabled === 'boolean' ? src.snapEnabled : true,
  }
  const loop = src.loopRegion
  if (!isObj(loop) || !Number.isFinite(loop.start) || !Number.isFinite(loop.end)) delete out.loopRegion
  if (src.snapResolution !== undefined && !SNAP_RESOLUTIONS.includes(src.snapResolution as SnapResolution)) delete out.snapResolution
  return out as unknown as TimelineProject
}

// ---- the recovery copy of unsaved changes ----

export interface RecoveryCopy {
  /** When it was written (ms since 1970). */
  at: number
  name: string
  project: TimelineProject
}

/** Recovery copies larger than this are not kept (localStorage holds a few MB per site). */
export const RECOVERY_MAX_CHARS = 2_000_000

/** The stored text of a copy, or null when it is too big to keep. */
export function recoveryText(copy: RecoveryCopy): string | null {
  const text = JSON.stringify(copy)
  return text.length > RECOVERY_MAX_CHARS ? null : text
}

/** A stored copy read back, or null when it is missing or not a copy. */
export function readRecovery(text: string | null): RecoveryCopy | null {
  if (!text) return null
  try {
    const x = JSON.parse(text) as unknown
    if (!isObj(x) || typeof x.at !== 'number' || !isObj(x.project)) return null
    return { at: x.at, name: typeof x.name === 'string' ? x.name : '', project: x.project as unknown as TimelineProject }
  } catch {
    return null
  }
}

/** A copy is offered back when it was written after the project was last saved (or the save time is unknown). */
export function recoveryIsNewer(copy: RecoveryCopy, savedAtIso: string | null | undefined): boolean {
  const saved = savedAtIso ? Date.parse(savedAtIso) : NaN
  return !Number.isFinite(saved) || copy.at > saved
}
