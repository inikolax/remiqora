/**
 * Generalized N-lane Web Audio engine for the timeline editor, built on the
 * same per-channel effect chain as mixerEngine.ts (buildChannel/
 * applyChannelSettings, exported from there for reuse here) - the mixer's
 * own buildMixGraph/STEM_NAMES stay fixed at exactly 4 stems and are
 * untouched; this module is the arbitrary-lane-count counterpart.
 */
import { applyChannelSettings, buildChannel, defaultChannelSettings, defaultMasterSettings, disconnectChannel, effectTailSeconds, getReverbImpulse } from './mixerEngine'
import type { BuiltChannel, ChannelSettings, MasterSettings } from './mixerEngine'

export interface TimelineGraph {
  ctx: BaseAudioContext
  lanes: BuiltChannel[]
  master: BuiltChannel
}

export function buildTimelineGraph(ctx: BaseAudioContext, laneCount: number, impulse: AudioBuffer): TimelineGraph {
  const master = buildChannel(ctx, true, impulse)
  master.output.connect(ctx.destination)
  const graph: TimelineGraph = { ctx, lanes: [], master }
  for (let i = 0; i < laneCount; i++) graph.lanes.push(buildLaneChannel(graph, impulse))
  return graph
}

/** A new lane channel feeding the graph's master. The caller places it in `graph.lanes`. */
export function buildLaneChannel(graph: TimelineGraph, impulse: AudioBuffer): BuiltChannel {
  const ch = buildChannel(graph.ctx, false, impulse)
  ch.output.connect(graph.master.input)
  return ch
}

export function effectiveLaneGain(settings: ChannelSettings, anySolo: boolean): number {
  if (settings.muted) return 0
  if (anySolo && !settings.solo) return 0
  return settings.volume
}

export function applyLaneSettings(graph: TimelineGraph, laneIndex: number, settings: ChannelSettings, effectiveVolume: number): void {
  applyChannelSettings(graph.lanes[laneIndex], settings, effectiveVolume)
}

export function applyMasterSettings(graph: TimelineGraph, settings: MasterSettings): void {
  applyChannelSettings(graph.master, settings, settings.volume)
}

/** Must be called when the editor closes/navigates away, same discipline as
 * mixerEngine's disconnectMixGraph - otherwise the processing graph (silent
 * but allocated) stays alive across repeated open/close cycles. */
export function disconnectTimelineGraph(graph: TimelineGraph): void {
  for (const ch of graph.lanes) disconnectChannel(ch)
  disconnectChannel(graph.master)
}

import type { MidiNote } from './miniMidiPlayer'
import { legacyVoice, prepareNoteClip } from './noteClipEngine'
import type { LaneVoice, NotePump } from './noteClipEngine'
import type { Voice } from './samplerEngine'
import { clipFades, clipGainPoints } from './timelineMath'

export interface ScheduledClip {
  laneIndex: number
  type?: 'audio' | 'midi'
  buffer?: AudioBuffer
  notes?: MidiNote[]
  timelineStart: number
  trimStart: number
  trimEnd: number
  fadeInDuration?: number
  fadeOutDuration?: number
  stretchFactor?: number
  instrument?: OscillatorType
  /** A note clip's sound (instrument or drum lane); missing on a legacy MIDI clip, which gets a plain synth. */
  voice?: LaneVoice
  /** A note clip that repeats its notes [0, loopSec) (source seconds) across its window. */
  loopSec?: number
  /** A note begun before the window sounds from its edge (noteClips holdsIn). */
  holdIn?: boolean
  /** The clip's start (end) continues the previous (next) piece of the same source: no fade there (findJoins). */
  joinIn?: boolean
  joinOut?: boolean
  /** An unset fade at the start (end) is none: the source's first sample, a frozen lane's audio's own end. */
  bareIn?: boolean
  bareOut?: boolean
}

/**
 * A note clip into its lane, live or offline: the one path both use (noteClipEngine.prepareNoteClip), so the
 * transport and the export play the same notes with the same sound. Notes cut by `untilSec` (a loop's end) are held
 * up to it and then released through their own envelope, so a loop seam does not click there.
 */
function scheduleMidiClip(ctx: BaseAudioContext, dest: AudioNode, clip: ScheduledClip, playFromSec: number, ctxStartTime: number, untilSec: number): NotePump | null {
  const voice = clip.voice ?? legacyVoice(clip.instrument)
  return prepareNoteClip(ctx, dest, {
    timelineStart: clip.timelineStart, trimStart: clip.trimStart, trimEnd: clip.trimEnd, notes: clip.notes, stretch: clip.stretchFactor || 1,
    ...(clip.loopSec ? { loopSec: clip.loopSec } : {}), ...(clip.holdIn ? { holdIn: true } : {}),
  }, voice, playFromSec, ctxStartTime, untilSec)
}

/**
 * An audio clip into `dest`, live or offline (the offline render plays from 0 at audio time 0): the part of it in
 * [playFromSec, untilSec), with its fades (timelineMath.clipFades: none at a join, together never longer than the
 * clip) and the seam ramps of clipGainPoints. Null when nothing of it sounds.
 */
function scheduleAudioClip(
  ctx: BaseAudioContext, dest: AudioNode, clip: ScheduledClip, playFromSec: number, ctxStartTime: number, untilSec: number,
): { src: AudioBufferSourceNode; gain: GainNode; end: number } | null {
  const buffer = clip.buffer
  if (!buffer) return null
  const sf = clip.stretchFactor || 1.0
  const clipDur = (clip.trimEnd - clip.trimStart) * sf
  const clipEnd = clip.timelineStart + clipDur
  if (clipDur <= 0 || clipEnd <= playFromSec || clip.timelineStart >= untilSec) return null
  const from = Math.max(playFromSec, clip.timelineStart)
  // A negative offset is a RangeError in AudioBufferSourceNode.start(), which would abort scheduling half-way and
  // leave already-started sources unstoppable; a duration past the buffer is cut to it.
  const offset = Math.min(Math.max(0, clip.trimStart * sf + (from - clip.timelineStart)), Math.max(0, buffer.duration - 0.001))
  const to = Math.min(clipEnd, untilSec, from + Math.max(0, buffer.duration - offset))
  if (to - from <= 0) return null
  const { fadeIn, fadeOut } = clipFades(clip.fadeInDuration, clip.fadeOutDuration, clipDur, clip.joinIn, clip.joinOut, clip.bareIn, clip.bareOut)
  const toCtx = (t: number) => ctxStartTime + (t - playFromSec)
  const src = ctx.createBufferSource()
  src.buffer = buffer
  const gain = ctx.createGain()
  const points = clipGainPoints({ start: clip.timelineStart, end: clipEnd, fadeIn, fadeOut, from, to })
  points.forEach((p, i) => {
    if (i === 0) gain.gain.setValueAtTime(p.v, toCtx(p.t))
    else gain.gain.linearRampToValueAtTime(p.v, toCtx(p.t))
  })
  src.connect(gain)
  gain.connect(dest)
  src.start(toCtx(from), offset, to - from)
  return { src, gain, end: to }
}

export interface TimelinePlaybackHandle {
  /** Stops the pass: a few milliseconds' fade, then the sources stop (no click on a pause, seek or edit). */
  stop(): void
  /** Makes the voices of the notes starting before this context time (the live transport does it by itself). */
  advance(untilCtxTime: number): void
}

/**
 * How far ahead of the audio clock a pass makes its notes' voices, and how often it looks. Longer than the second a
 * hidden window's timers are held back to, so playback goes on there.
 */
const NOTES_AHEAD_SEC = 3
const NOTES_EVERY_MS = 250
/** The same for an offline render, which stops this often to make the next ones. */
const RENDER_STEP_SEC = 1

/** How long a stopped pass takes to fall silent. */
const STOP_FADE_SEC = 0.006

export function scheduleTimeline(
  graph: TimelineGraph,
  clips: ScheduledClip[],
  playFromSec: number,
  ctxStartTime: number,
  onEnded: () => void,
  /** Timeline second where this pass stops (a loop's end); clips are cut there. */
  untilSec = Infinity,
): TimelinePlaybackHandle {
  const ctx = graph.ctx
  const sources: AudioScheduledSourceNode[] = []
  const nodes: AudioNode[] = []
  // one gain per lane for the whole pass, so stopping it can fade every clip and note out at once
  const outs = new Map<number, GainNode>()
  const outFor = (laneIndex: number): GainNode => {
    let g = outs.get(laneIndex)
    if (!g) {
      g = ctx.createGain()
      g.connect(graph.lanes[laneIndex].input)
      outs.set(laneIndex, g)
    }
    return g
  }
  let lastEnd = -Infinity
  let lastSrc: AudioScheduledSourceNode | null = null
  const pumps: NotePump[] = []
  /** Note voices made and not over yet. */
  let voices: Voice[] = []

  for (const clip of clips) {
    if (!graph.lanes[clip.laneIndex]) continue
    if (clip.type === 'midi') {
      const played = scheduleMidiClip(ctx, outFor(clip.laneIndex), clip, playFromSec, ctxStartTime, untilSec)
      if (!played) continue
      pumps.push(played)
      nodes.push(...played.nodes)
      continue
    }
    const played = scheduleAudioClip(ctx, outFor(clip.laneIndex), clip, playFromSec, ctxStartTime, untilSec)
    if (!played) continue
    sources.push(played.src)
    nodes.push(played.gain)
    if (played.end > lastEnd) {
      lastEnd = played.end
      lastSrc = played.src
    }
  }

  let endWired = false
  const advance = (untilCtxTime: number): void => {
    const now = ctx.currentTime
    // voices that have rung out leave the graph
    voices = voices.filter((v) => {
      if (v.end + 0.1 > now) return true
      for (const n of v.nodes) n.disconnect()
      v.gain.disconnect()
      return false
    })
    for (const p of pumps) {
      if (p.done) continue
      const made = p.advance(untilCtxTime)
      for (const v of made) voices.push(v)
      if (p.done && made.length && p.lastEnd > lastEnd) {
        lastEnd = p.lastEnd
        lastSrc = made[made.length - 1].nodes[0] ?? lastSrc
      }
    }
    if (!endWired && pumps.every((p) => p.done)) {
      endWired = true
      if (lastSrc) lastSrc.onended = () => onEnded()
    }
  }
  let timer: ReturnType<typeof setInterval> | null = null
  if (typeof AudioContext !== 'undefined' && ctx instanceof AudioContext) {
    advance(ctx.currentTime + NOTES_AHEAD_SEC)
    if (pumps.length) {
      timer = setInterval(() => {
        advance(ctx.currentTime + NOTES_AHEAD_SEC)
        if (timer && endWired && !voices.length) { clearInterval(timer); timer = null }
      }, NOTES_EVERY_MS)
    }
  }

  return {
    advance,
    stop() {
      if (timer) { clearInterval(timer); timer = null }
      for (const v of voices) { sources.push(...v.nodes); nodes.push(v.gain) }
      voices = []
      const now = ctx.currentTime
      const at = now + STOP_FADE_SEC
      for (const g of outs.values()) {
        try {
          g.gain.cancelScheduledValues(now)
          g.gain.setValueAtTime(g.gain.value, now)
          g.gain.linearRampToValueAtTime(0, at)
        } catch {}
      }
      for (const src of sources) {
        src.onended = null
        try { src.stop(at) } catch {}
      }
      // disconnected once the fade has played
      setTimeout(() => {
        for (const src of sources) { try { src.disconnect() } catch {} }
        for (const n of nodes) { try { n.disconnect() } catch {} }
        for (const g of outs.values()) { try { g.disconnect() } catch {} }
      }, (STOP_FADE_SEC + 0.05) * 1000)
    },
  }
}

// Export renders past the last clip so note releases, reverb and delay can ring out, then
// cuts the file 50 ms after the tail drops below -80 dBFS. A tail still sounding
// at the end of the render is faded instead: briefly when only a quiet
// residue is left, and over seconds when it is still loud, which is what a
// long feedback delay cut at the cap looks like (2 s at 0.95 feedback is
// about -7 dB after 30 s and needs minutes to reach -80 dB).
const MAX_EXPORT_TAIL_SEC = 30
/** The longest a note's release counts for (a 4 s release on a pad). */
const MAX_NOTE_TAIL_SEC = 6
/** Every render rings out at least this long after the last clip (a release, a clip fade cut by the edge). */
const MIN_EXPORT_TAIL_SEC = 0.3
const TAIL_SILENCE = 1e-4
/** Silence kept after the last audible sample. */
const TAIL_PAD_SEC = 0.05
const TAIL_FADE_SEC = 0.05
/** Peak over the last 100 ms above which a cut tail counts as loud (-40 dBFS). */
const LOUD_TAIL = 1e-2
const LOUD_TAIL_FADE_SEC = 3

export function exportTailSeconds(laneSettings: ChannelSettings[], masterSettings: MasterSettings, noteTailSec = 0): number {
  const anySolo = laneSettings.some((s) => s.solo)
  const audible = laneSettings.filter((s) => effectiveLaneGain(s, anySolo) > 0)
  const laneTail = Math.max(0, ...audible.map(effectTailSeconds))
  const notes = Math.min(MAX_NOTE_TAIL_SEC, Math.max(0, noteTailSec))
  return Math.min(MAX_EXPORT_TAIL_SEC, Math.max(MIN_EXPORT_TAIL_SEC, notes + laneTail + effectTailSeconds(masterSettings)))
}

/** How long the note clips' last notes sound past their clip's end: the longest release in use, a drum's ring. */
export function noteTailSeconds(clips: readonly ScheduledClip[]): number {
  let tail = 0
  for (const c of clips) {
    if (c.type !== 'midi') continue
    if (c.voice?.kind === 'drums') tail = Math.max(tail, 1.5) // the built-in crash rings 1.3 s; a kit's pad up to its length
    else if (c.voice) tail = Math.max(tail, c.voice.shaping.release * 1.5 + 0.05) // an exponential release (tc release/4) is -50 dB by then
    else tail = Math.max(tail, 0.3)
  }
  return tail
}

// ---- the dynamics nodes' start-up ----
// Every lane strip, the master strip and the master limiter have a DynamicsCompressorNode (unity gain when neutral:
// see dynamicsCurve.ts). In Chromium it starts
// "fully compressed" (its detector at 0) and releases from there, so a fresh graph fades the first ~200 ms in, and
// each one delays its output by a fixed 6 ms look-ahead (three in a row: ~18 ms). The export renders a silent
// pre-roll so they settle and cuts it off together with the measured delay; live playback waits for a fresh graph.

/** Seconds of silence an offline render plays before the song, cut off afterwards (whole frames at any rate). */
const PREROLL_SEC = 0.75
/** How long a live graph needs after it starts processing before its compressors are settled. */
export const LIVE_SETTLE_SEC = 0.25

/** Every compressor of a graph (lane strips, master strip, limiter). */
function compressorsOf(graph: TimelineGraph, channels: BuiltChannel[] = [...graph.lanes, graph.master]): DynamicsCompressorNode[] {
  return channels.flatMap((ch) => [ch.comp, ...(ch.limiterComp ? [ch.limiterComp] : [])])
}

/**
 * Lets the compressors of new channels settle quickly: a very short release until `untilCtxTime`, then their own.
 * The detector then climbs out of its start-up state within a few milliseconds of processing.
 */
export function primeDynamics(graph: TimelineGraph, channels: BuiltChannel[], untilCtxTime: number): void {
  for (const c of compressorsOf(graph, channels)) {
    const own = c.release.value
    try {
      c.release.cancelScheduledValues(0)
      c.release.setValueAtTime(0.001, 0)
      c.release.setValueAtTime(own, Math.max(untilCtxTime, graph.ctx.currentTime))
    } catch { /* an older engine without automation on it: the wait alone settles it */ }
  }
}

const latencyCache = new Map<number, Promise<number>>()

/**
 * Frames by which the strip chain (lane strip -> master strip -> limiter) delays its output at `sampleRate`,
 * measured once by rendering an impulse through a default graph (after a settled pre-roll).
 */
export function graphLatencyFrames(sampleRate: number): Promise<number> {
  let p = latencyCache.get(sampleRate)
  if (!p) {
    p = (async () => {
      const pre = Math.round(PREROLL_SEC * sampleRate)
      const ctx = new OfflineAudioContext(2, pre + Math.round(0.25 * sampleRate), sampleRate)
      const graph = buildTimelineGraph(ctx, 1, getReverbImpulse(sampleRate))
      applyLaneSettings(graph, 0, defaultChannelSettings(), 1)
      applyMasterSettings(graph, defaultMasterSettings())
      const probe = ctx.createBuffer(1, 1, sampleRate)
      probe.getChannelData(0)[0] = 0.5
      const src = ctx.createBufferSource()
      src.buffer = probe
      src.connect(graph.lanes[0].input)
      src.start(pre / sampleRate)
      const out = (await ctx.startRendering()).getChannelData(0)
      let at = pre
      for (let i = pre; i < out.length; i++) if (Math.abs(out[i]) > Math.abs(out[at])) at = i
      return Math.max(0, at - pre)
    })()
    // a failed probe is tried again next time
    p.catch(() => latencyCache.delete(sampleRate))
    latencyCache.set(sampleRate, p)
  }
  return p
}

/** One past the last sample above `threshold` in any channel, or 0. */
export function audibleLength(channels: Float32Array[], threshold: number): number {
  let end = 0
  for (const data of channels) {
    for (let i = data.length - 1; i >= end; i--) {
      if (Math.abs(data[i]) > threshold) {
        end = i + 1
        break
      }
    }
  }
  return end
}

function trimTail(buf: AudioBuffer, contentFrames: number): AudioBuffer {
  if (buf.length <= contentFrames) return buf
  const channels = Array.from({ length: buf.numberOfChannels }, (_, c) => buf.getChannelData(c))
  const audible = audibleLength(channels, TAIL_SILENCE)
  const end = Math.min(buf.length, Math.max(contentFrames, audible + Math.round(TAIL_PAD_SEC * buf.sampleRate)))
  if (audible >= buf.length) {
    const window = Math.min(Math.round(0.1 * buf.sampleRate), buf.length)
    let lastPeak = 0
    for (const data of channels) {
      for (let i = buf.length - window; i < buf.length; i++) lastPeak = Math.max(lastPeak, Math.abs(data[i]))
    }
    const loud = lastPeak > LOUD_TAIL
    const fade = Math.min(Math.round((loud ? LOUD_TAIL_FADE_SEC : TAIL_FADE_SEC) * buf.sampleRate), buf.length - contentFrames)
    for (const data of channels) {
      for (let i = 0; i < fade; i++) {
        const x = (i + 1) / fade
        // The long fade falls evenly in dB (to -60 dB, then 0 on the last
        // sample) so it does not stay loud and drop off at the very end.
        data[buf.length - fade + i] *= loud ? (x < 1 ? Math.pow(10, -3 * x) : 0) : 1 - x
      }
    }
    return buf
  }
  if (end >= buf.length) return buf
  const out = new AudioBuffer({ numberOfChannels: buf.numberOfChannels, length: end, sampleRate: buf.sampleRate })
  channels.forEach((data, c) => out.copyToChannel(data.subarray(0, end), c))
  return out
}

/**
 * The song offline, sample-accurate: timeline 0 is the file's first sample at full level. The graph plays a silent
 * pre-roll first (its compressors settle) and the render is cut after it and after the chain's measured delay; it
 * runs on past the last clip for the longest note release and effect tail in use, then trailing silence is cut to
 * 50 ms.
 */
export async function renderTimeline(
  clips: ScheduledClip[],
  laneSettings: ChannelSettings[],
  masterSettings: MasterSettings,
  totalDurationSec: number,
  sampleRate: number,
): Promise<AudioBuffer> {
  const latency = await graphLatencyFrames(sampleRate)
  const pre = Math.round(PREROLL_SEC * sampleRate)
  const contentFrames = Math.max(1, Math.ceil(totalDurationSec * sampleRate))
  const tailFrames = Math.ceil(exportTailSeconds(laneSettings, masterSettings, noteTailSeconds(clips)) * sampleRate)
  const ctx = new OfflineAudioContext(2, pre + latency + contentFrames + tailFrames, sampleRate)
  const graph = buildTimelineGraph(ctx, laneSettings.length, getReverbImpulse(sampleRate))
  const anySolo = laneSettings.some((s) => s.solo)
  laneSettings.forEach((s, i) => applyLaneSettings(graph, i, s, effectiveLaneGain(s, anySolo)))
  applyMasterSettings(graph, masterSettings)
  // the same scheduling as live playback, the start of the song after the pre-roll
  const pass = scheduleTimeline(graph, clips, 0, pre / sampleRate, () => {})
  if (typeof ctx.suspend === 'function') {
    pass.advance(2 * RENDER_STEP_SEC)
    for (let t = RENDER_STEP_SEC; t < ctx.length / sampleRate; t += RENDER_STEP_SEC) {
      void ctx.suspend(t).then(() => { pass.advance(t + 2 * RENDER_STEP_SEC); return ctx.resume() })
    }
  } else pass.advance(Infinity) // Firefox cannot pause an offline render
  const rendered = await ctx.startRendering()
  const length = contentFrames + tailFrames
  const out = new AudioBuffer({ numberOfChannels: rendered.numberOfChannels, length, sampleRate })
  for (let c = 0; c < rendered.numberOfChannels; c++) out.copyToChannel(rendered.getChannelData(c).subarray(pre + latency, pre + latency + length), c)
  return trimTail(out, contentFrames)
}
