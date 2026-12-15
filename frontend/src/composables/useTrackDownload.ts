import { ref } from 'vue'
import { useSettingsStore } from '../stores/settings'
import { downloadFileName } from '../utils/downloadName'

export type DownloadFormat = 'mp3' | 'flac' | 'wav'
export const DOWNLOAD_FORMATS: DownloadFormat[] = ['mp3', 'flac', 'wav']

const KEY = 'remiqora.downloadFormat'

function readStored(): DownloadFormat {
  try {
    const v = localStorage.getItem(KEY)
    if (v && (DOWNLOAD_FORMATS as string[]).includes(v)) return v as DownloadFormat
  } catch {
    // storage blocked: the default
  }
  return 'mp3'
}

/** The format the Download buttons use; remembered between visits. Shared, so every button shows the same one. */
export const downloadFormat = ref<DownloadFormat>(readStored())

export function setDownloadFormat(format: DownloadFormat): void {
  downloadFormat.value = format
  try {
    localStorage.setItem(KEY, format)
  } catch {
    // not remembered, still used for this session
  }
}

function clickLink(href: string, name?: string): void {
  const a = document.createElement('a')
  a.href = href
  if (name) a.download = name
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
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
  // the artist question is a courtesy: a settings failure still downloads, just without asking
  try {
    await useSettingsStore().ensureArtist()
  } catch {
    // no artist tag this time
  }
  const href = `/api/tracks/${trackId}/download?format=${format}`
  // the same artist the server writes into the tags (the app-wide setting, empty if skipped)
  const name = downloadFileName(title, format, useSettingsStore().artist)
  try {
    const res = await fetch(href)
    if (!res.ok) throw new Error(String(res.status))
    const url = URL.createObjectURL(await res.blob())
    clickLink(url, name)
    setTimeout(() => URL.revokeObjectURL(url), 60_000)
  } catch {
    clickLink(href, name)
  }
}
