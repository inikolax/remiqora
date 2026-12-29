// Editing a library track with ACE Music (backend/app/api/routes_ace_music_voice.py): what the engine knows of the track,
// and the preparation of one it did not make. The change itself is a job (request.retake, stores/songChange.ts).
import { apiFetch, apiJson } from './http'

/** `engine_song`: ACE Music made it, it is edited as it is; `prepared`: nothing has to be encoded first. `caption` and
 *  `lyrics`: what the engine is told the track is (the title when nothing describes it). */
export interface EditTrack { track_id: number; engine_song: boolean; prepared: boolean; caption: string; lyrics: string }

export type EditPrepStatus = 'starting' | 'loading' | 'uploading' | 'encoding' | 'ready' | 'error' | 'cancelled'
export interface EditPrep { id: string; status: EditPrepStatus; progress: number | null; error: string | null; track_id: number }

const BASE = '/api/ace-music'

export const editTrack = (id: number): Promise<EditTrack> => apiFetch<EditTrack>(`${BASE}/edit-track/${id}`)
export const startEditPrep = (trackId: number): Promise<EditPrep> => apiJson<EditPrep>(`${BASE}/edit`, { track_id: trackId })
export const editPrep = (id: string): Promise<EditPrep> => apiFetch<EditPrep>(`${BASE}/edit/${encodeURIComponent(id)}`)
export const cancelEditPrep = (id: string): Promise<EditPrep> => apiFetch<EditPrep>(`${BASE}/edit/${encodeURIComponent(id)}/cancel`, { method: 'POST' })
