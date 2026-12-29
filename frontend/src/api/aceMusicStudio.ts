// ACE Music's tools for finished songs (backend/app/api/routes_ace_music_studio.py): another voice for a song, its words
// with their times, and its separation into parts. Each is started, polled and cancelled the same way; one runs at a time.
import { apiFetch, apiJson } from './http'

export type StudioKind = 'voice_change' | 'words' | 'split'
export type StudioStatus =
  | 'starting' | 'loading' | 'uploading' | 'separating' | 'recognising' | 'converting' | 'mixing' | 'saving' | 'ready' | 'error' | 'cancelled'

export interface StudioPrep {
  id: string
  status: StudioStatus
  /** 0..1 within the step, from 0 again at every step; null when the step says nothing. */
  progress: number | null
  error: string | null
  /** What went wrong as a word, beside the text; absent on an older backend. */
  code?: string | null
  track_id: number
  /** A new voice: the track it made, once it is ready. */
  new_track_id?: number | null
}
/** A task as GET /active lists it: what a reloaded page picks up again. */
export type ActivePrep = Pick<StudioPrep, 'id' | 'track_id' | 'status' | 'progress' | 'new_track_id'> & { kind: string }

export interface StudioModel {
  id: string
  kind: 'svc' | 'asr' | 'sep'
  bytes: number
  license: string
  noncommercial: boolean
  unclear: boolean
  /** A separation: the parts it gives, as its catalog names them. */
  stems: string[] | null
  installed: boolean
  default: boolean
  /** What it is downloaded as (POST /api/engines/parts/{part}/download), and the last download; no part: only the
   *  Models page has it. */
  part?: string | null
  download?: { status: 'running' | 'done' | 'failed' | 'cancelled'; done: number; total: number; error: string | null } | null
}
export interface StudioInfo {
  models: StudioModel[]
  /** The languages whose words can be recognised: code -> English name. */
  languages: Record<string, string>
}

export interface VoiceChangeRequest {
  track_id: number
  /** Without a start the engine takes the loudest passage. */
  reference: { track_id: number; start?: number; end?: number }
  pitch_shift: -12 | 0 | 12
  model?: string
  title?: string
}
export interface WordsRequest { track_id: number; language?: string; force?: boolean }
export interface SplitRequest { track_id: number; model: string; force?: boolean }
export type StudioRequest = VoiceChangeRequest | WordsRequest | SplitRequest

export interface HeardWord { word: string; start: number; end: number }
export interface HeardLine { start: number; end: number; text: string; words: HeardWord[] }
/** matched: most of the line was recognised; partial: less of it, its times may be off; estimated: nothing of it, it is
 *  placed between its neighbours; missing: no place either; tag: a section tag or an empty line. */
export type LineState = 'matched' | 'partial' | 'estimated' | 'missing' | 'tag'
export interface LyricsLine {
  /** 0-based, as utils/songChange linesOf numbers them. */
  line: number
  text: string
  sung: boolean
  start: number | null
  end: number | null
  score: number
  state: LineState
}
export interface TrackWords {
  /** English name of the language heard. */
  language: string | null
  model: string | null
  created_at: string
  heard: HeardLine[]
  /** null: the track has no lyrics of its own. `fits` false: other words are sung. */
  lyrics: { fits: boolean; sung: number; matched: number; lines: LyricsLine[] } | null
}

export interface TrackSplit {
  model: string
  license: string
  noncommercial: boolean
  unclear: boolean
  created_at: string
  /** It has all four parts the Editor works with. */
  usable_as_stems: boolean
  stems: Record<string, string>
}

const BASE = '/api/ace-music'
const PATH: Record<StudioKind, string> = { voice_change: 'voice-change', words: 'words', split: 'split' }
const at = (kind: StudioKind, id: string): string => `${BASE}/${PATH[kind]}/${encodeURIComponent(id)}`

export const getStudio = (): Promise<StudioInfo> => apiFetch<StudioInfo>(`${BASE}/studio`)
export const getActive = (): Promise<ActivePrep[]> => apiFetch<{ jobs: ActivePrep[] }>(`${BASE}/active`).then((r) => r.jobs ?? [])
export const startStudio = (kind: StudioKind, req: StudioRequest): Promise<StudioPrep> => apiJson<StudioPrep>(`${BASE}/${PATH[kind]}`, req)
export const studioPrep = (kind: StudioKind, id: string): Promise<StudioPrep> => apiFetch<StudioPrep>(at(kind, id))
export const cancelStudio = (kind: StudioKind, id: string): Promise<StudioPrep> => apiFetch<StudioPrep>(`${at(kind, id)}/cancel`, { method: 'POST' })

export const trackWords = (trackId: number): Promise<TrackWords> => apiFetch<TrackWords>(`${BASE}/words-track/${trackId}`)

const split = (trackId: number, model: string): string => `${BASE}/split-track/${trackId}/${encodeURIComponent(model)}`
export const trackSplits = (trackId: number): Promise<TrackSplit[]> => apiFetch<{ splits: TrackSplit[] }>(`${BASE}/split-track/${trackId}`).then((r) => r.splits ?? [])
export const adoptSplit = (trackId: number, model: string): Promise<unknown> => apiFetch(`${split(trackId, model)}/use`, { method: 'POST' })
export const deleteSplit = (trackId: number, model: string): Promise<unknown> => apiFetch(split(trackId, model), { method: 'DELETE' })
