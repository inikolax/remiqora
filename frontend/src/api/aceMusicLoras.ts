// The LoRA files ACE Music can use (backend/app/api/routes_ace_music_loras.py): Remiqora's own folder, which takes
// uploads, and the files earlier songs were made with.
import { ApiError, apiFetch } from './http'

/** The part of ACE Music a LoRA is for: dit makes the sound, lm writes the melody and how the words are sung. */
export type LoraKind = 'dit' | 'lm'
export interface AmLora {
  name: string
  path: string
  /** null: the file does not say. */
  kind: LoraKind | null
  size: number
  /** folder: in Remiqora's folder (can be deleted here); used: somewhere else on this computer. */
  source: 'folder' | 'used'
  last_scale: number | null
}
export interface AmLoraList { folder: string; max_bytes: number; max_scale: number; loras: AmLora[] }

const BASE = '/api/ace-music/loras'
export const listLoras = (): Promise<AmLoraList> => apiFetch<AmLoraList>(BASE)
export async function deleteLora(path: string): Promise<void> {
  await apiFetch(`${BASE}?path=${encodeURIComponent(path)}`, { method: 'DELETE' })
}
/** Copies a file into the folder. (XMLHttpRequest: fetch does not say how much of an upload has gone.) */
export function uploadLora(file: File, config: File | null, opts: { signal: AbortSignal; onProgress: (share: number) => void }): Promise<AmLora> {
  const form = new FormData()
  form.append('file', file)
  if (config) form.append('config', config)
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest()
    const stop = (): void => xhr.abort()
    opts.signal.addEventListener('abort', stop, { once: true })
    xhr.upload.onprogress = (e) => { if (e.lengthComputable && e.total) opts.onProgress(e.loaded / e.total) }
    xhr.onload = () => {
      let body: { detail?: unknown } | null = null
      try { body = JSON.parse(xhr.responseText) as { detail?: unknown } } catch { /* no JSON: the status says it */ }
      if (xhr.status >= 200 && xhr.status < 300 && body) resolve(body as unknown as AmLora)
      else reject(new ApiError(typeof body?.detail === 'string' ? body.detail : `HTTP ${xhr.status}`, xhr.status))
    }
    xhr.onerror = () => reject(new ApiError('Failed to fetch', 0))
    xhr.onabort = () => reject(new DOMException('aborted', 'AbortError'))
    xhr.onloadend = () => opts.signal.removeEventListener('abort', stop)
    xhr.open('POST', BASE)
    xhr.send(form)
  })
}
