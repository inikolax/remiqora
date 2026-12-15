const MAX_LEN = 120
/** Names Windows will not take for a file, with or without an extension. */
const RESERVED = /^(con|prn|aux|nul|com[1-9]|lpt[1-9])$/i

/**
 * A title as a file name: what Windows and macOS refuse (\ / : * ? " < > | and control characters) becomes "_",
 * dots and spaces at the ends go, the length is cut to ~120 characters (not inside a character). Cyrillic and every
 * other script stay as they are. An empty result is `fallback`.
 */
export function safeFileBase(title: string, fallback = 'track'): string {
  // eslint-disable-next-line no-control-regex
  let s = (title || '').replace(/[\\/:*?"<>|\u0000-\u001f\u007f]+/g, '_').replace(/\s+/g, ' ').trim()
  const chars = Array.from(s)
  if (chars.length > MAX_LEN) s = chars.slice(0, MAX_LEN).join('')
  s = s.replace(/^[.\s]+|[.\s]+$/g, '')
  if (!s || /^_+$/.test(s)) s = fallback
  return RESERVED.test(s) ? `${s}_` : s
}

/** The name of a downloaded file: the title the screen shows, then the real extension (no dot needed). */
export function downloadFileName(title: string, ext: string, artist = '', fallback = 'track'): string {
  // as the server did ("artist - title"): no artist, no " - "
  const who = (artist || '').trim()
  const base = safeFileBase(who ? `${who} - ${title}` : title, fallback)
  return `${base}.${ext.replace(/^\./, '').toLowerCase()}`
}
