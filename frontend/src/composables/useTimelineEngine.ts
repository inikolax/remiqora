/**
 * Thin orchestration layer around audio/timelineEngine.ts. Deliberately a
 * plain factory function (not a module-level singleton, not Pinia state) -
 * each call creates its own closures over the live Web Audio graph/playback
 * handle, so this must be instantiated once per EditorPage mount and torn
 * down in onBeforeUnmount, exactly mirroring MixerModal.vue's local
 * `let graph`/`let playback` pattern. Keeping this out of the Pinia store
 * (stores/editor.ts) is deliberate: a store update via HMR would otherwise
 * silently orphan connected AudioNodes with no disconnect() ever firing.
 */
import { getSharedAudioCtx } from './audioPlayback'
import { decodeStem, disconnectChannel, getChannelLevel, getReverbImpulse } from '../audio/mixerEngine'
import {
  applyLaneSettings,
  applyMasterSettings,
  buildLaneChannel,
  buildTimelineGraph,
  disconnectTimelineGraph,
  effectiveLaneGain,
  LIVE_SETTLE_SEC,
  primeDynamics,
  renderTimeline,
  scheduleTimeline,
} from '../audio/timelineEngine'
import type { ScheduledClip, TimelineGraph, TimelinePlaybackHandle } from '../audio/timelineEngine'
import type { BuiltChannel } from '../audio/mixerEngine'
import { clipBuffer, stretchFactor as clipStretchFactor } from '../audio/timelineTypes'
import type { TimelineProject } from '../audio/timelineTypes'
import { laneVoice } from '../audio/noteClipEngine'
import { clipLoopSec, holdsIn, laneSoundUrl } from '../audio/noteClips'
import { clickTimes, findJoins } from '../audio/timelineMath'
import { projectDuration } from '../audio/timelineTypes'

/** Options of a schedule or a render. */
export interface ScheduleOptions {
  /**
   * Whether any clip of the whole project is soloed. A stems export renders one lane at a time, so it computes this
   * over the project and passes it in; otherwise it is computed from the project given.
   */
  anyClipSolo?: boolean
}

/**
 * Where instrument and drum lanes get their sounds' audio: the Sampler's sound cache (stores/samplerSounds), so a
 * sound is decoded once for the Sampler page and the Editor alike. `buffer` answers now (null while loading or
 * gone), `load` waits.
 */
export interface LaneSoundSource {
  buffer(url: string): AudioBuffer | null
  load(url: string): Promise<AudioBuffer | null>
}

export function useTimelineEngine(sounds?: LaneSoundSource) {
  let graph: TimelineGraph | null = null
  /** Lane id for each entry of graph.lanes, in the same order. */
  let graphLaneIds: string[] = []
  /** Scheduled passes: the one playing and, while looping, the next one. */
  let passes: TimelinePlaybackHandle[] = []
  let seekToken = 0
  /**
   * Context time from which every channel's compressors are settled (a new channel's start up into silence, see
   * timelineEngine.primeDynamics): playback does not start before it, so the first notes are not faded in.
   */
  let settledAt = 0
  /** The metronome: clicks scheduled with every live pass (never in a render). */
  let metronome = false
  let clickBus: GainNode | null = null
  /** Clicks not tied to a pass (the count-in before a recording). */
  let looseClicks: OscillatorNode[] = []

  /** Clicks at the given context times, straight to the speakers (not through the master: no compressor pumping). */
  function scheduleClicks(ctx: BaseAudioContext, at: { when: number; accent: boolean }[]): OscillatorNode[] {
    if (!clickBus || clickBus.context !== ctx) {
      clickBus = ctx.createGain()
      clickBus.gain.value = 0.9
      clickBus.connect(ctx.destination)
    }
    const nodes: OscillatorNode[] = []
    for (const c of at) {
      const when = Math.max(ctx.currentTime, c.when)
      const o = ctx.createOscillator()
      const g = ctx.createGain()
      o.frequency.value = c.accent ? 1500 : 1000
      g.gain.setValueAtTime(0.0001, when)
      g.gain.exponentialRampToValueAtTime(c.accent ? 0.32 : 0.2, when + 0.002)
      g.gain.exponentialRampToValueAtTime(0.0001, when + 0.04)
      o.connect(g).connect(clickBus)
      o.start(when)
      o.stop(when + 0.05)
      nodes.push(o)
    }
    return nodes
  }
  function stopClicks(nodes: OscillatorNode[]): void {
    for (const o of nodes) { try { o.stop() } catch { /* ended */ } }
  }
  /** A pass with the metronome's clicks of [fromSec, untilSec) when it is on; stopping it stops them too. */
  function withClicks(h: TimelinePlaybackHandle, project: TimelineProject, fromSec: number, untilSec: number, ctxStart: number): TimelinePlaybackHandle {
    if (!metronome || !graph) return h
    // an open-ended pass clicks to the end of the project (the transport stops there)
    // (and 32 bars on, for a recording that runs past it)
    const until = Number.isFinite(untilSec) ? untilSec : Math.max(fromSec, projectDuration(project)) + 32 * 4 * (60 / (project.bpm || 120))
    const ctx = graph.ctx
    let left = clickTimes(fromSec, until, project.bpm || 120).map((c) => ({ when: ctxStart + (c.sec - fromSec), accent: c.accent }))
    let nodes: OscillatorNode[] = []
    // a few seconds of clicks at a time, like the notes (timelineEngine): hundreds waiting would weigh on the audio
    const more = (): void => {
      const till = ctx.currentTime + 3
      const now = left.filter((c) => c.when < till)
      left = left.slice(now.length)
      if (now.length) nodes = [...nodes.slice(-32), ...scheduleClicks(ctx, now)]
      if (!left.length) clearInterval(timer)
    }
    const timer = setInterval(more, 250)
    more()
    return { advance: h.advance, stop() { clearInterval(timer); h.stop(); stopClicks(nodes) } }
  }
  function setMetronome(on: boolean): void {
    metronome = on
  }
  /**
   * One bar of clicks (the count-in before a recording) from context time `at`; returns when the bar ends. Stopped by
   * stop().
   */
  function countIn(bpm: number, at: number, beatsPerBar = 4): number {
    const ctx = getSharedAudioCtx()
    const beat = 60 / (bpm || 120)
    stopClicks(looseClicks)
    looseClicks = scheduleClicks(ctx, Array.from({ length: beatsPerBar }, (_, i) => ({ when: at + i * beat, accent: i === 0 })))
    return at + beatsPerBar * beat
  }

  function settle(g: TimelineGraph, channels: BuiltChannel[]): void {
    if (!channels.length) return
    const until = g.ctx.currentTime + LIVE_SETTLE_SEC
    primeDynamics(g, channels, until)
    // a suspended context's clock stands still: the wait then counts from when it runs
    settledAt = Math.max(settledAt, until)
  }

  /**
   * Brings graph.lanes in line with the project's lanes. Channels are kept per
   * lane id and the master is built once, so adding, removing or reordering a
   * lane during playback leaves the sources already playing on their route.
   * Only the channels of removed lanes are torn down.
   */
  function ensureGraph(laneIds: string[]): TimelineGraph {
    const ctx = getSharedAudioCtx()
    if (!graph) {
      graph = buildTimelineGraph(ctx, 0, getReverbImpulse(ctx.sampleRate))
      graphLaneIds = []
      settledAt = 0
      settle(graph, [graph.master])
    }
    if (laneIds.length === graphLaneIds.length && laneIds.every((id, i) => id === graphLaneIds[i])) return graph
    const g = graph
    const byId = new Map(graphLaneIds.map((id, i) => [id, g.lanes[i]]))
    const fresh: BuiltChannel[] = []
    g.lanes = laneIds.map((id) => {
      const ch = byId.get(id)
      if (!ch) {
        const made = buildLaneChannel(g, getReverbImpulse(ctx.sampleRate))
        fresh.push(made)
        return made
      }
      byId.delete(id) // a repeated id gets its own channel
      return ch
    })
    settle(g, fresh)
    for (const ch of byId.values()) disconnectChannel(ch)
    graphLaneIds = [...laneIds]
    return g
  }

  function applySettings(project: TimelineProject): void {
    if (!graph) return
    const anySolo = project.lanes.some((l) => l.settings.solo)
    project.lanes.forEach((lane, i) => applyLaneSettings(graph!, i, lane.settings, effectiveLaneGain(lane.settings, anySolo)))
    applyMasterSettings(graph, project.master)
  }

  /**
   * Decodes every source the project references. A source that 404s or does
   * not decode is left out of the map (and logged) instead of failing the whole
   * load, so a project with one deleted track still opens; the clip shows as
   * missing and the rest plays.
   */
  async function decodeAll(project: TimelineProject): Promise<Map<string, AudioBuffer>> {
    const urls = new Set<string>()
    for (const lane of project.lanes) for (const clip of lane.clips) if (clip.sourceUrl) urls.add(clip.sourceUrl)
    const list = [...urls]
    const results = await Promise.allSettled(list.map((u) => decodeStem(u)))
    const buffers = new Map<string, AudioBuffer>()
    results.forEach((r, i) => {
      if (r.status === 'fulfilled') buffers.set(list[i], r.value)
      else console.warn(`editor: could not load ${list[i]}`, r.reason)
    })
    return buffers
  }

  function toScheduledClips(project: TimelineProject, buffers: Map<string, AudioBuffer>, opts: ScheduleOptions = {}): ScheduledClip[] {
    const clips: ScheduledClip[] = []
    const anySolo = opts.anyClipSolo ?? project.lanes.some(lane => lane.clips.some(c => c.solo))

    project.lanes.forEach((lane, laneIndex) => {
      const laneClips: ScheduledClip[] = []

      for (const clip of lane.clips) {
        if (clip.muted) continue
        if (anySolo && !clip.solo) continue

        // Same formula the UI draws with (originalBpm / projectBpm). The engine
        // multiplies source-domain trim offsets by this to address the stretched buffer.
        const stretchFactor = clipStretchFactor(clip, project.bpm)
        
        if (clip.type === 'midi') {
          // an instrument or drum lane plays its own sound; a legacy MIDI clip on an audio lane keeps its plain synth
          const voice = sounds ? laneVoice(lane, (url) => sounds.buffer(url)) : null
          laneClips.push({
            ...(voice ? { voice } : {}),
            laneIndex,
            type: 'midi',
            notes: clip.notes || [],
            timelineStart: clip.timelineStart,
            trimStart: clip.trimStart,
            trimEnd: clip.trimEnd,
            fadeInDuration: clip.fadeInDuration,
            fadeOutDuration: clip.fadeOutDuration,
            stretchFactor,
            instrument: clip.instrument as OscillatorType,
            ...(clip.loop ? { loopSec: clipLoopSec(clip) } : {}),
            ...(holdsIn(clip) ? { holdIn: true } : {}),
          })
          continue
        }

        // The factor must be the one the chosen buffer carries: while a stretched
        // buffer is still being built this is the source buffer with factor 1.
        const chosen = clipBuffer(clip, project.bpm, buffers)
        if (chosen) {
          laneClips.push({
            laneIndex,
            type: 'audio',
            buffer: chosen.buffer,
            timelineStart: clip.timelineStart,
            trimStart: clip.trimStart,
            trimEnd: clip.trimEnd,
            fadeInDuration: clip.fadeInDuration,
            fadeOutDuration: clip.fadeOutDuration,
            stretchFactor: chosen.sf,
            // An edge that is the source's own first sample needs no fade (nothing is cut there), nor the end of a
            // frozen lane's audio (its render rang out to silence): an unset fade there is none.
            ...(clip.trimStart <= 1e-6 ? { bareIn: true } : {}),
            ...(lane.frozen?.clipId === clip.id && clip.trimEnd * chosen.sf >= chosen.buffer.duration - 1e-3 ? { bareOut: true } : {}),
          })
        }
      }

      // Two pieces of one source still back to back (a cut not moved since) play no fade where they meet, so the
      // cut is not heard as a dip.
      const audio = laneClips.filter((c) => c.type === 'audio')
      const joins = findJoins(audio.map((c) => ({ ...c, key: c.buffer, stretch: c.stretchFactor || 1 })))
      audio.forEach((c, i) => {
        if (joins.joinIn[i]) c.joinIn = true
        if (joins.joinOut[i]) c.joinOut = true
      })

      // Auto-crossfade overlapping clips in this lane
      laneClips.sort((a, b) => a.timelineStart - b.timelineStart)
      for (let i = 0; i < laneClips.length - 1; i++) {
        const c1 = laneClips[i]
        const c2 = laneClips[i + 1]
        const c1End = c1.timelineStart + (c1.trimEnd - c1.trimStart) * (c1.stretchFactor || 1.0)
        
        if (c1End > c2.timelineStart) {
          const overlap = c1End - c2.timelineStart
          // Apply crossfade if user hasn't explicitly set a custom fade duration
          if (c1.fadeOutDuration == null) c1.fadeOutDuration = overlap
          if (c2.fadeInDuration == null) c2.fadeInDuration = overlap
        }
      }

      clips.push(...laneClips)
    })
    return clips
  }

  /**
   * Schedules playback from `fromSec`, cut at `untilSec` (a loop's end). Resolves
   * with the context time the audio starts at (the transport clock's
   * reference), or null when a newer play/seek/stop superseded this call.
   */
  /** Waits for the audio of every lane sound in the project (a gone one resolves to null and plays a built-in sound). */
  async function loadLaneSounds(project: TimelineProject): Promise<void> {
    if (!sounds) return
    const urls = new Set<string>()
    for (const lane of project.lanes) {
      const url = lane.kind === 'instrument' || lane.kind === 'drums' ? laneSoundUrl(lane.sound) : null
      if (url) urls.add(url)
    }
    await Promise.all([...urls].map((u) => sounds.load(u)))
  }

  /** `notBefore`: a context time the audio must not start before (the end of a count-in). */
  async function play(project: TimelineProject, buffers: Map<string, AudioBuffer>, fromSec: number, onEnded: () => void, untilSec = Infinity, notBefore = 0): Promise<number | null> {
    const g = ensureGraph(project.lanes.map((l) => l.id))
    const token = ++seekToken
    // a lane's sample must be decoded before its notes are scheduled, or they would play the stand-in piano
    await Promise.all([(g.ctx as AudioContext).resume(), loadLaneSounds(project)])
    if (token !== seekToken || !graph) return null // superseded by a newer play/seek, or torn down meanwhile
    stopPasses()
    applySettings(project)
    // a graph that has only just started processing waits for its compressors (else the first ~200 ms fade in)
    const startAt = Math.max((graph.ctx as AudioContext).currentTime + 0.05, settledAt, notBefore)
    passes = [withClicks(scheduleTimeline(graph, toScheduledClips(project, buffers), fromSec, startAt, onEnded, untilSec), project, fromSec, untilSec, startAt)]
    return startAt
  }

  /**
   * Schedules one more loop pass ([fromSec, untilSec) of the timeline) to start
   * at `ctxStartTime`, the moment the pass before it ends, so the wrap has no gap.
   * Keeps the two newest passes; older ones have finished by then.
   */
  function queuePass(project: TimelineProject, buffers: Map<string, AudioBuffer>, fromSec: number, untilSec: number, ctxStartTime: number): void {
    if (!graph) return
    passes.push(withClicks(scheduleTimeline(graph, toScheduledClips(project, buffers), fromSec, ctxStartTime, () => {}, untilSec), project, fromSec, untilSec, ctxStartTime))
    while (passes.length > 2) passes.shift()!.stop()
  }

  function stopPasses(): void {
    for (const p of passes) p.stop()
    passes = []
  }

  function stop(): void {
    seekToken++ // invalidate any in-flight play()
    stopPasses()
    stopClicks(looseClicks)
    looseClicks = []
  }

  function teardown(): void {
    stop()
    if (graph) disconnectTimelineGraph(graph)
    graph = null
    try { clickBus?.disconnect() } catch { /* gone */ }
    clickBus = null
    graphLaneIds = []
  }

  async function render(project: TimelineProject, buffers: Map<string, AudioBuffer>, totalDurationSec: number, opts: ScheduleOptions = {}): Promise<AudioBuffer> {
    const sampleRate = getSharedAudioCtx().sampleRate
    await loadLaneSounds(project)
    const clips = toScheduledClips(project, buffers, opts)
    const laneSettings = project.lanes.map((l) => l.settings)
    return renderTimeline(clips, laneSettings, project.master, totalDurationSec, sampleRate)
  }

  /** A lane's channel input (for an audition through the lane's own strip), building the graph if needed. */
  function laneInput(project: TimelineProject, laneId: string): AudioNode | null {
    const g = ensureGraph(project.lanes.map((l) => l.id))
    applySettings(project)
    const i = project.lanes.findIndex((l) => l.id === laneId)
    return i >= 0 ? g.lanes[i]?.input ?? null : null
  }

  function getLaneLevel(laneIndex: number): { peak: number; clipping: boolean; peakL: number; peakR: number } {
    if (!graph || !graph.lanes[laneIndex]) return { peak: 0, clipping: false, peakL: 0, peakR: 0 }
    return getChannelLevel(graph.lanes[laneIndex])
  }

  function getMasterLevel(): { peak: number; clipping: boolean; peakL: number; peakR: number } {
    if (!graph) return { peak: 0, clipping: false, peakL: 0, peakR: 0 }
    return getChannelLevel(graph.master)
  }

  return { ensureGraph, applySettings, decodeAll, toScheduledClips, loadLaneSounds, laneInput, play, queuePass, stop, teardown, render, getLaneLevel, getMasterLevel, setMetronome, countIn }
}
