// The files a finished song can be saved as besides the song itself: its separated parts, its words with their times,
// its settings; and the check of an archive before it is made.
import { ApiError, apiFetch, apiJson } from './http'
import type { DownloadFormat, ExportCheck } from '../utils/downloads'
import type { Recipe } from '../utils/recipe'

/** null where there is nothing (404) and on an older backend; other failures are thrown. */
async function orNull<T>(ask: Promise<T>): Promise<T | null> {
  try {
    return await ask
  } catch (e) {
    if (e instanceof ApiError && (e.status === 404 || e.status === 405)) return null
    throw e
  }
}
export const wordsFileUrl = (id: number, format: 'lrc' | 'srt'): string => `/api/ace-music/words-track/${id}/file?format=${format}`
export const recipeUrl = (id: number): string => `/api/tracks/${id}/recipe`
export const songFileUrl = (id: number, format: DownloadFormat, stem?: string): string =>
  `/api/tracks/${id}/download?format=${format}${stem ? `&stem=${encodeURIComponent(stem)}` : ''}`

/** What will not get into the archive; null on a backend that does not say it beforehand. */
export function checkExport(ids: number[], format: DownloadFormat, stems: readonly string[] = []): Promise<ExportCheck | null> {
  return orNull(apiJson<ExportCheck>('/api/tracks/export/check', { ids, format, stems }))
}

/** Reads a settings file; nothing is made or stored. */
export function importRecipe(file: File): Promise<Recipe> {
  const form = new FormData()
  form.append('file', file)
  return apiFetch<Recipe>('/api/tracks/recipe/import', { method: 'POST', body: form })
}
