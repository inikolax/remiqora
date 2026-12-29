// ACE Music's singer by reference (backend/app/api/routes_ace_music_voice.py): a new song is sung with a voice like the
// one of a library track. The backend prepares a clip of that track (up to 20 s); the page polls the preparation and
// shows the words of the clip for correction. Beside it: the sounds by reference prepared before (a take prepares its
// own), and the plan of a song without its music.
import { apiFetch, apiJson } from './http'

export type VoicePrepStatus =
  | 'starting' | 'loading' | 'uploading' | 'separating' | 'recognising' | 'encoding' | 'ready' | 'error' | 'cancelled'

/** What is asked: without `start` the engine picks the passage, without `lyrics` it recognises the words. */
export interface VoiceRequest { track_id: number; start?: number; lyrics?: string }

export interface VoicePrep {
  id: string
  status: VoicePrepStatus
  /** 0..1 when the step reports it. */
  progress: number | null
  error: string | null
  track_id: number
  /** The passage as used once it is ready; what was asked before that. */
  start: number | null
  end: number | null
  lyrics: string | null
}

/** A singer prepared before. */
export interface SavedVoice { id: number; track_id: number; title: string; start: number; end: number; lyrics: string; used_at: string }

const BASE = '/api/ace-music'

export const startVoice = (req: VoiceRequest): Promise<VoicePrep> => apiJson<VoicePrep>(`${BASE}/voice`, req)
export const voicePrep = (id: string): Promise<VoicePrep> => apiFetch<VoicePrep>(`${BASE}/voice/${encodeURIComponent(id)}`)
export const cancelVoice = (id: string): Promise<VoicePrep> => apiFetch<VoicePrep>(`${BASE}/voice/${encodeURIComponent(id)}/cancel`, { method: 'POST' })
export const listVoices = (): Promise<SavedVoice[]> => apiFetch<{ voices: SavedVoice[] }>(`${BASE}/voices`).then((r) => r.voices ?? [])
/** A sound prepared before. */
export type SavedStyle = Omit<SavedVoice, 'lyrics'>
export const listStyles = (): Promise<SavedStyle[]> => apiFetch<{ styles: SavedStyle[] }>(`${BASE}/styles`).then((r) => r.styles ?? [])
export const deleteStyle = (id: number): Promise<unknown> => apiFetch(`${BASE}/styles/${id}`, { method: 'DELETE' })

export interface PlanRequest {
  caption: string
  lyrics?: string
  seed?: number
  duration?: number
  bpm?: number
  keyscale?: string
  timesignature?: number
  language?: string
}
export interface PlanPrep {
  id: string
  status: 'starting' | 'loading' | 'planning' | 'ready' | 'error' | 'cancelled'
  progress: number | null
  error: string | null
  /** The seed the plan was written with: the song is made with it. */
  seed: number
  /** null until it is ready; a field the engine left open is null too. */
  plan: Record<string, unknown> | null
}
export const startPlan = (req: PlanRequest): Promise<PlanPrep> => apiJson<PlanPrep>(`${BASE}/plan`, req)
export const planPrep = (id: string): Promise<PlanPrep> => apiFetch<PlanPrep>(`${BASE}/plan/${encodeURIComponent(id)}`)
export const cancelPlan = (id: string): Promise<PlanPrep> => apiFetch<PlanPrep>(`${BASE}/plan/${encodeURIComponent(id)}/cancel`, { method: 'POST' })

export const deleteVoice = (id: number): Promise<unknown> => apiFetch(`${BASE}/voices/${id}`, { method: 'DELETE' })
