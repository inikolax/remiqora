/**
 * Hands a file to the browser as a download: the one way the Editor and the Sampler page save files to disk.
 *
 * A switch for automated checks, with no UI: `localStorage['remiqora_editor_no_download'] = '1'` makes every such
 * export skip the download (no save dialogs while a script exports over and over). The Editor then saves its exports
 * to the library instead, so the checks can measure them there.
 */
export const NO_DOWNLOAD_KEY = 'remiqora_editor_no_download'

/** Whether downloads are switched off for automated checks. */
export function noDownloadMode(): boolean {
  try { return localStorage.getItem(NO_DOWNLOAD_KEY) === '1' } catch { return false }
}

/** Downloads the blob under `fileName`; false (and nothing happens) when downloads are switched off. */
export function downloadBlob(blob: Blob, fileName: string): boolean {
  if (noDownloadMode()) return false
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = fileName
  document.body.appendChild(a)
  a.click()
  a.remove()
  // a moment for the browser to take it before the URL goes
  setTimeout(() => URL.revokeObjectURL(url), 1500)
  return true
}
