// Songs made online with the user's own ACE Music API key (backend/app/api/routes_online_music.py). The key only goes in:
// no answer ever holds it, and it is not to be kept, shown or logged on this side either.
import { apiFetch, apiJson } from './http'

/** sending: the order is on its way; unconfirmed: whether it arrived is not known; waiting: ordered, being made;
 *  stopped: ordered, nobody waits for it now. */
export type OnlineStatus = 'sending' | 'unconfirmed' | 'waiting' | 'downloading' | 'saving' | 'stopped' | 'done' | 'failed'

export interface OnlineJob {
  id: string
  status: OnlineStatus
  error: string | null
  /** What went wrong as a word, where the backend has one. */
  code?: string | null
  track_id: number | null
  /** Seconds since 1970. */
  created: number
  model: string
  title: string
  /** null: not known, the answer to the order was lost. */
  billed: boolean | null
  warnings: string[]
  can_resume: boolean
}

export interface OnlineInfo {
  enabled: boolean
  key_set: boolean
  prices_url: string
  keys_url: string
  terms_url: string
  duration: { min: number; max: number }
  max_style: number
  max_count: number
  models: { id: string; label: string; notes: boolean }[]
  jobs: OnlineJob[]
}

export interface OnlineOrder {
  model: string
  style: string
  lyrics: string
  instrumental: boolean
  duration: number | null
  title: string
  count: number
  /** The user pressed the button that says the songs are paid for. */
  confirm_billing: true
}

const BASE = '/api/online-music'
const song = (id: string): string => `${BASE}/songs/${encodeURIComponent(id)}`
export const getOnline = () => apiFetch<OnlineInfo>(BASE)
export const setOnlineEnabled = (enabled: boolean) => apiJson<OnlineInfo>(`${BASE}/settings`, { enabled }, 'PUT')
/** `checked`: the service was reached and knows the key; else it is kept unchecked. */
export const saveOnlineKey = (key: string) => apiJson<{ key_set: boolean; checked: boolean }>(`${BASE}/key`, { key }, 'PUT')
export const deleteOnlineKey = () => apiFetch<{ key_set: boolean }>(`${BASE}/key`, { method: 'DELETE' })
export const orderSongs = (body: OnlineOrder) => apiJson<{ jobs: OnlineJob[] }>(`${BASE}/songs`, body)
export const stopSong = (id: string) => apiFetch<OnlineJob>(`${song(id)}/stop`, { method: 'POST' })
export const resumeSong = (id: string) => apiFetch<OnlineJob>(`${song(id)}/resume`, { method: 'POST' })
export const forgetSong = (id: string) => apiFetch<{ ok: boolean }>(song(id), { method: 'DELETE' })
