// Speech from text (backend/app/api/routes_speech.py): Supertonic 3 on the processor, ten built-in voices, no cloning.
import { apiFetch, apiJson } from './http'

export type SpeechReason = 'engine_missing' | 'engine_without_speech' | 'model_missing'
export type SpeechStatus = 'queued' | 'starting' | 'running' | 'saving' | 'done' | 'failed' | 'cancelled'

export interface SpeechJob {
  id: string
  status: SpeechStatus
  /** 0..1, by the pieces the text is cut into. */
  progress: number
  chunks_done: number
  chunks_total: number
  error: string | null
  track_id: number | null
  title: string
  voice: string
  language: string
}

export interface SpeechInfo {
  speech: boolean
  speech_reason: SpeechReason | null
  voices: string[]
  languages: string[]
  max_text: number
  speed: { min: number; max: number; default: number }
  license: { name: string; url: string }
  /** The text being read now, whoever asked for it. */
  job: SpeechJob | null
}

export interface SpeechRequest { text: string; voice: string; language: string; speed?: number; title?: string }

export const getSpeech = () => apiFetch<SpeechInfo>('/api/speech')
export const startSpeech = (body: SpeechRequest) => apiJson<SpeechJob>('/api/speech', body)
export const speechJob = (id: string) => apiFetch<SpeechJob>(`/api/speech/jobs/${encodeURIComponent(id)}`)
export const cancelSpeech = (id: string) => apiFetch<SpeechJob>(`/api/speech/jobs/${encodeURIComponent(id)}/cancel`, { method: 'POST' })
