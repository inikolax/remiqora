import { onScopeDispose, ref } from 'vue'
import { encodeWav } from '../audio/wavEncoder'
import { VOICE_MAX_S, VOICE_MIN_S } from '../utils/studio'

export type MicState = 'idle' | 'asking' | 'recording' | 'saving'
/** denied: the browser (or the system) gave no microphone; short: less than a voice needs; failed: nothing usable came. */
export type MicError = 'denied' | 'short' | 'failed'

/**
 * A voice from the microphone, as a WAV file: the server takes no webm, so what the browser recorded is decoded here and
 * written again. It stops by itself after VOICE_MAX_S. The microphone is let go on every way out: a stop, a failure, a
 * window closed while the browser still asks.
 */
export function useMicRecorder(onFile: (file: File) => void) {
  const state = ref<MicState>('idle')
  const error = ref<MicError | null>(null)
  const seconds = ref(0)
  /** 0..1, how loud it is now. */
  const level = ref(0)

  /** Bumped by every start and every way out: what an older one still waits for is dropped. */
  let turn = 0
  let stream: MediaStream | null = null
  let context: AudioContext | null = null
  let recorder: MediaRecorder | null = null
  let timer: ReturnType<typeof setInterval> | null = null

  function release(): void {
    if (timer) clearInterval(timer)
    timer = null
    for (const track of stream?.getTracks() ?? []) track.stop()
    stream = null
    void context?.close().catch(() => undefined)
    context = null
    level.value = 0
  }
  /** Gives the recording up. */
  function drop(): void {
    turn++
    const rec = recorder
    recorder = null
    if (rec && rec.state !== 'inactive') rec.stop()
    release()
    state.value = 'idle'
    seconds.value = 0
  }

  async function start(): Promise<void> {
    drop()
    const me = ++turn
    error.value = null
    state.value = 'asking'
    try {
      // the browser's cleaning is made for speech: it eats held notes
      const got = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } })
      if (me !== turn) { for (const track of got.getTracks()) track.stop(); return }
      stream = got
    } catch {
      if (me === turn) { error.value = 'denied'; state.value = 'idle' }
      return
    }
    try {
      const parts: Blob[] = []
      const rec = new MediaRecorder(stream, { audioBitsPerSecond: 256_000 })
      recorder = rec
      rec.addEventListener('dataavailable', (e) => { if (e.data.size) parts.push(e.data) })
      rec.addEventListener('stop', () => { if (me === turn) void save(new Blob(parts, { type: rec.mimeType }), me) })
      // unplugged, or taken away in the browser's own bar
      stream.getTracks()[0]?.addEventListener('ended', () => { if (me === turn) stop() })
      context = new AudioContext()
      const meter = context.createAnalyser()
      meter.fftSize = 1024
      context.createMediaStreamSource(stream).connect(meter)
      const wave = new Float32Array(meter.fftSize)
      rec.start()
      const from = performance.now()
      state.value = 'recording'
      timer = setInterval(() => {
        seconds.value = Math.min(VOICE_MAX_S, (performance.now() - from) / 1000)
        meter.getFloatTimeDomainData(wave)
        level.value = Math.min(1, wave.reduce((m, x) => Math.max(m, Math.abs(x)), 0))
        if (seconds.value >= VOICE_MAX_S) stop()
      }, 60)
    } catch {
      if (me !== turn) return
      drop()
      error.value = 'failed'
    }
  }

  /** "Done": what was sung becomes the file. */
  function stop(): void {
    if (state.value !== 'recording') return
    if (seconds.value < VOICE_MIN_S) { drop(); error.value = 'short'; return }
    state.value = 'saving'
    recorder?.stop()
  }
  async function save(blob: Blob, me: number): Promise<void> {
    recorder = null
    release()
    const decoder = new AudioContext()
    try {
      const wav = encodeWav(await decoder.decodeAudioData(await blob.arrayBuffer()))
      if (me !== turn) return
      onFile(new File([wav], 'voice.wav', { type: 'audio/wav' }))
    } catch {
      if (me === turn) { error.value = 'failed'; state.value = 'idle' }
    } finally {
      void decoder.close().catch(() => undefined)
    }
  }

  onScopeDispose(drop)
  return { state, error, seconds, level, start, stop, drop }
}
