// ACE Music V1 Flash's own server, through the backend's proxy (/api/acemusic/*). The queue (/api/jobs) makes the
// takes; the page talks to the engine directly only to write a score without audio ("Notes only") and to listen to a
// take while it is being made.
import { apiFetch, apiJson } from './http'

const BASE = '/api/acemusic/api'
/** The engine's sample rate: the pcm endpoint and the "audio" events count frames at it. */
export const AM_RATE = 48000
/** The most frames one pcm request may ask for (32 s). */
export const AM_PCM_MAX = 1536000

export interface AmEvent {
  seq?: number
  /** metadata, lm_progress, abc, abc_final, dit, decoder, audio, status, error... */
  event?: string
  /** abc / abc_final: the score so far, or the finished one. */
  text?: string
  /** audio: frames available so far. */
  end?: number
  stage?: string
  tokens?: number
  message?: string
  [k: string]: unknown
}
export interface AmEventsPage {
  events: AmEvent[]
  /** created, queued, running, pausing, paused, complete, failed, stopped */
  status: string
}

export const engineInfo = () => apiFetch<{ readiness?: string; [k: string]: unknown }>(`${BASE}/info`)

export async function createSession(body: Record<string, unknown>): Promise<string> {
  const res = await apiJson<{ id?: string | number }>(`${BASE}/sessions`, body)
  if (res?.id == null) throw new Error('ACE Music did not return a song id')
  return String(res.id)
}

export const sessionEvents = (id: string, since: number) =>
  apiFetch<AmEventsPage>(`${BASE}/sessions/${encodeURIComponent(id)}/events?since=${since}`)

export const stopSession = (id: string) => apiJson<unknown>(`${BASE}/sessions/${encodeURIComponent(id)}/stop`, {})

/** The finished session's score, without the training layout's closing tag. */
export async function sessionScore(id: string): Promise<string> {
  const res = await apiJson<{ abc?: string }>(`${BASE}/sessions/${encodeURIComponent(id)}/score`, {})
  return cleanAbc(res?.abc ?? '')
}

export const cleanAbc = (abc: string): string => abc.replace(/<\/abc>\s*$/i, '').trim()

/** Raw float32 little-endian stereo interleaved frames [start, end) of the song. */
export async function sessionPcm(id: string, start: number, end: number, signal?: AbortSignal): Promise<Float32Array> {
  const resp = await fetch(`${BASE}/sessions/${encodeURIComponent(id)}/pcm?start=${start}&end=${end}`, { signal })
  if (!resp.ok) throw new Error(`HTTP ${resp.status}`)
  return new Float32Array(await resp.arrayBuffer())
}

export interface AmExample { id: string; language: string; family: string; style: string; caption: string; lyrics: string }
/** The engine's own 200 example songs (the backend reads them from its install; the engine need not run). */
export const loadExamples = (): Promise<AmExample[]> =>
  apiFetch<{ examples: AmExample[] }>('/api/engines/ace_music/examples').then((r) => r.examples ?? [])

/** A song's notes: the backend switches the GPU to SheetSage2, transcribes and unloads it (30-90 s). */
export function transcribeSong(file: File): Promise<{ abc: string; seconds: number }> {
  const form = new FormData()
  form.append('file', file)
  return apiFetch('/api/engines/ace_music/transcribe', { method: 'POST', body: form })
}
