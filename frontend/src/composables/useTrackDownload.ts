import { computed, ref } from 'vue'
import { ApiError } from '../api/http'
import { useFeaturesStore } from '../stores/features'
import { useSettingsStore } from '../stores/settings'
import { isFormat, offeredFormats, usableFormat } from '../utils/downloads'
import type { DownloadFormat } from '../utils/downloads'
import { downloadFileName } from '../utils/downloadName'

export { DOWNLOAD_FORMATS, FORMAT_LABEL } from '../utils/downloads'
export type { DownloadFormat } from '../utils/downloads'

const KEY = 'remiqora.downloadFormat'

function readStored(): DownloadFormat {
  try {
    const v = localStorage.getItem(KEY)
    if (isFormat(v)) return v
  } catch {
    // storage blocked: the default
  }
  return 'mp3'
}
const chosen = ref<DownloadFormat>(readStored())

/** The formats this computer can make. */
export const downloadFormats = computed<DownloadFormat[]>(() => offeredFormats(useFeaturesStore().features.export_formats))
/** The format the Download buttons use; remembered between visits. Shared, so every button shows the same one. */
export const downloadFormat = computed<DownloadFormat>(() => {
  const features = useFeaturesStore()
  return features.loaded ? usableFormat(chosen.value, features.features.export_formats) : chosen.value
})

export function setDownloadFormat(format: DownloadFormat): void {
  chosen.value = format
  try {
    localStorage.setItem(KEY, format)
  } catch {
    // not remembered, still used for this session
  }
}

function clickLink(href: string, name?: string): void {
  const a = document.createElement('a')
  a.href = href
  if (name !== undefined) a.download = name
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
}

/** Lets the browser take a file of the backend itself: for what is too large to pass through the page's memory. */
export const linkDownload = (href: string): void => clickLink(href, '')

/** Fetches a file and saves it under `name`. A refusal is thrown (ApiError with the backend's text). */
export async function saveFile(href: string, name: string, signal?: AbortSignal): Promise<void> {
  const res = await fetch(href, { signal })
  if (!res.ok) {
    const body = (await res.json().catch(() => null)) as { detail?: unknown } | null
    throw new ApiError(typeof body?.detail === 'string' ? body.detail : `HTTP ${res.status}`, res.status)
  }
  const url = URL.createObjectURL(await res.blob())
  clickLink(url, name)
  setTimeout(() => URL.revokeObjectURL(url), 60_000)
}

/** Asks for the artist's name once if it is not set; skipping it, or a failure, still downloads. */
export async function artistForFile(): Promise<string> {
  const settings = useSettingsStore()
  await settings.ensureArtist().catch(() => false)
  return settings.artist
}

/**
 * Downloads a saved track through the server, which writes the tags (title, artist, lyrics, the
 * AI-generated marks) into a copy, converted to `format` (the remembered one by default). The artist name is
 * asked for once, if it is not set yet; skipping the question still downloads the track, just without an artist tag.
 *
 * `title` is the name the screen shows for the track; the file is saved under it. The server names the copy after
 * the stored title (often the whole style prompt) in its Content-Disposition header, and a header's file name beats
 * the link's `download` attribute, so the copy is fetched and saved from memory under the right name. If that
 * fails, the plain link is used: the file arrives under the server's name, and a failed conversion (the server
 * answers 503) shows up as a failed download in the browser.
 */
export async function downloadSavedTrack(trackId: number, title: string, format: DownloadFormat = downloadFormat.value): Promise<void> {
  const href = `/api/tracks/${trackId}/download?format=${format}`
  // the same artist the server writes into the tags (the app-wide setting, empty if skipped)
  const name = downloadFileName(title, format, await artistForFile())
  try {
    await saveFile(href, name)
  } catch {
    clickLink(href, name)
  }
}
