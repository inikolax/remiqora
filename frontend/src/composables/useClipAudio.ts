import { reactive } from 'vue'
import { claimPlayback } from './audioPlayback'

/**
 * A short listen of a passage: one <audio> for the page, playing `src` from a second to a second (the singer's clip in
 * the ACE Music form, a track in the singer's window). Starting it pauses the bottom player and the other way round
 * (claimPlayback).
 */
const state = reactive({
  /** What plays, by the caller's key; null when nothing does. */
  key: null as string | null,
  /** Seconds in the source. */
  time: 0,
})

let audio: HTMLAudioElement | null = null
let until: number | null = null
let ticker: ReturnType<typeof setInterval> | null = null

function ended(): void {
  if (ticker) clearInterval(ticker)
  ticker = null
  state.key = null
}
function element(): HTMLAudioElement {
  if (audio) return audio
  audio = new Audio()
  audio.preload = 'metadata'
  // a pause that comes late, from the source before the one that plays now, is not this one's
  audio.addEventListener('pause', () => { if (audio?.paused) ended() })
  audio.addEventListener('ended', ended)
  return audio
}

function stop(): void {
  audio?.pause()
  ended()
}

function play(key: string, src: string, from = 0, to: number | null = null): void {
  const el = element()
  if (ticker) clearInterval(ticker)
  until = to
  state.key = key
  state.time = from
  if (!el.src.endsWith(src)) el.src = src
  if (el.readyState >= 1) el.currentTime = from
  else el.addEventListener('loadedmetadata', () => { if (state.key === key) el.currentTime = from }, { once: true })
  claimPlayback(el)
  void el.play().catch(() => { if (state.key === key) ended() })
  // timeupdate comes four times a second: too coarse for the end of a phrase
  ticker = setInterval(() => {
    if (el.readyState < 1 || el.seeking) return
    state.time = el.currentTime
    if (until != null && el.currentTime >= until) stop()
  }, 50)
}

/** For a caller that only silences it. */
export const stopClip = (): void => stop()

export function useClipAudio() {
  return {
    clip: state,
    play,
    stop,
    toggle: (key: string, src: string, from = 0, to: number | null = null): void => { if (state.key === key) stop(); else play(key, src, from, to) },
  }
}
