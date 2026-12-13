import { computed, reactive } from 'vue'
import { AM_PCM_MAX, AM_RATE, sessionEvents, sessionPcm } from '../api/aceMusic'
import { usePlayerStore } from '../stores/player'

/**
 * "Listen while it is made": the audio of an ACE Music take that is ready so far, played with Web Audio while the
 * engine writes the rest. ACE Music renders the song window by window (about 30 s each); every second the song's
 * events say how many frames exist, the new frames are fetched (raw float32 stereo, at most 32 s a request) and
 * scheduled right after the ones already queued. When the song is finished and everything is played, it stops.
 *
 * One take at a time for the whole page (module state): starting another stops the first, and the bottom player
 * starting a track stops it too.
 */
const state = reactive({
  /** The take row's key that listens, or null. */
  key: null as string | null,
  /** Waiting for audio (none yet, or played up to the end of what exists). */
  waiting: false,
  /** Seconds of the song received so far. */
  received: 0,
})

let ctx: AudioContext | null = null
let timer: ReturnType<typeof setTimeout> | null = null
let abort: AbortController | null = null
let run = 0

function stop(): void {
  run++
  if (timer) clearTimeout(timer)
  timer = null
  abort?.abort()
  abort = null
  void ctx?.close().catch(() => undefined)
  ctx = null
  state.key = null
  state.waiting = false
  state.received = 0
}

async function start(key: string, sessionId: string): Promise<void> {
  stop()
  const me = run
  const player = usePlayerStore()
  player.pause()
  // the element says it paused a moment later: the check below must not take it for the player starting
  player.playing = false
  state.key = key
  state.waiting = true
  ctx = new AudioContext()
  abort = new AbortController()
  let since = 0
  let available = 0
  let fetched = 0
  let nextAt = 0
  let finished = false
  let failures = 0

  const tick = async (): Promise<void> => {
    if (me !== run || !ctx) return
    // the bottom player took over
    if (player.playing) { stop(); return }
    try {
      if (!finished) {
        const page = await sessionEvents(sessionId, since)
        for (const ev of page.events ?? []) {
          if (typeof ev.seq === 'number') since = Math.max(since, ev.seq)
          if (ev.event === 'audio' && typeof ev.end === 'number') available = Math.max(available, ev.end)
        }
        finished = ['complete', 'failed', 'stopped'].includes(page.status)
      }
      if (me !== run || !ctx) return
      while (fetched < available && me === run && ctx) {
        const end = Math.min(available, fetched + AM_PCM_MAX)
        const pcm = await sessionPcm(sessionId, fetched, end, abort?.signal)
        if (me !== run || !ctx) return
        const frames = Math.floor(pcm.length / 2)
        if (!frames) break
        const buf = ctx.createBuffer(2, frames, AM_RATE)
        const l = buf.getChannelData(0)
        const r = buf.getChannelData(1)
        for (let i = 0; i < frames; i++) { l[i] = pcm[2 * i]; r[i] = pcm[2 * i + 1] }
        const src = ctx.createBufferSource()
        src.buffer = buf
        src.connect(ctx.destination)
        // right after what is queued; after a gap (the engine was slower than playback) a little ahead of now
        nextAt = Math.max(nextAt, ctx.currentTime + 0.15)
        src.start(nextAt)
        nextAt += buf.duration
        fetched += frames
        state.received = fetched / AM_RATE
      }
      failures = 0
    } catch {
      if (me !== run) return
      if (++failures > 10) { stop(); return }
    }
    if (me !== run || !ctx) return
    state.waiting = nextAt <= ctx.currentTime + 0.05
    // the song is over and all of it has played
    if (finished && fetched >= available && ctx.currentTime >= nextAt) { stop(); return }
    timer = setTimeout(() => void tick(), 1000)
  }
  await tick()
}

export function useAceMusicLive() {
  return {
    listeningKey: computed(() => state.key),
    waiting: computed(() => state.waiting),
    received: computed(() => state.received),
    start,
    stop,
    toggle: (key: string, sessionId: string): Promise<void> => (state.key === key ? Promise.resolve(stop()) : start(key, sessionId)),
  }
}
