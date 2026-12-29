// What a song can be downloaded as, without the page: the formats with their sizes, the order and the limit of an
// archive, and the backend's refusals in the app's words.

export type DownloadFormat = 'mp3' | 'm4a' | 'opus' | 'flac' | 'wav' | 'ogg'
/** In the order of the lists. */
export const DOWNLOAD_FORMATS: DownloadFormat[] = ['mp3', 'm4a', 'opus', 'flac', 'wav', 'ogg']
/** What a backend that does not say its formats can do. */
const OLD_FORMATS: DownloadFormat[] = ['mp3', 'flac', 'wav']
export const FORMAT_LABEL: Record<DownloadFormat, string> = { mp3: 'MP3', m4a: 'M4A', opus: 'Opus', flac: 'FLAC', wav: 'WAV', ogg: 'Ogg' }
export const isFormat = (v: unknown): v is DownloadFormat => (DOWNLOAD_FORMATS as unknown[]).includes(v)

/** The formats this computer makes (features.export_formats). */
export function offeredFormats(known: readonly string[] | undefined): DownloadFormat[] {
  return DOWNLOAD_FORMATS.filter((f) => (known ?? OLD_FORMATS).includes(f))
}
/** The ones it cannot make; none when the backend does not say. */
export const missingFormats = (known: readonly string[] | undefined): DownloadFormat[] => (known ? DOWNLOAD_FORMATS.filter((f) => !known.includes(f)) : [])
/** The remembered format where it can be made, else the first that can. */
export const usableFormat = (wanted: DownloadFormat, known: readonly string[] | undefined): DownloadFormat => {
  const offered = offeredFormats(known)
  return offered.includes(wanted) || !offered.length ? wanted : offered[0]
}

/** Kilobits a second as the backend writes them (tagging.py). FLAC, WAV and Ogg depend on the song: typical values. */
const KBPS: Record<DownloadFormat, number> = { mp3: 320, m4a: 256, opus: 192, flac: 950, wav: 1536, ogg: 256 }
const ROUGH: DownloadFormat[] = ['flac', 'wav', 'ogg']
export interface SizeGuess { mb: number; rough: boolean }
/** Megabytes of `seconds` of sound, rounded to what can honestly be said; null when the length is not known. */
export function sizeGuess(format: DownloadFormat, seconds: number | null | undefined): SizeGuess | null {
  if (!seconds || !(seconds > 0) || !Number.isFinite(seconds)) return null
  const raw = (KBPS[format] * 1000 * seconds) / 8 / 1e6
  const rough = ROUGH.includes(format)
  const step = raw < 1 ? 0.1 : rough && raw >= 10 ? 5 : 1
  return { mb: Math.max(0.1, Math.round(Math.round(raw / step) * step * 10) / 10), rough }
}

/** The most songs one archive takes (track_export.MAX_TRACKS). */
export const ARCHIVE_MAX = 200
/** The ticked songs in the order of the list on screen; ones the list does not show go last, as they were ticked. */
export function archiveOrder(ids: readonly number[], screen: readonly number[]): number[] {
  const at = new Map(screen.map((id, i) => [id, i]))
  const place = (id: number): number => at.get(id) ?? Infinity
  return [...new Set(ids)].map((id, i) => ({ id, i })).sort((a, b) => (place(a.id) === place(b.id) ? a.i - b.i : place(a.id) - place(b.id))).map((x) => x.id)
}
export function archiveUrl(ids: readonly number[], format: DownloadFormat, opts: { stems?: readonly string[]; album?: string } = {}): string {
  const q = new URLSearchParams({ ids: ids.join(','), format })
  if (opts.stems?.length) q.set('stems', opts.stems.join(','))
  const album = opts.album?.trim()
  if (album) q.set('album', album)
  return `/api/tracks/export.zip?${q}`
}

/** One thing that will not get into an archive, as the backend says it before the archive is made; with a `stem` (or the
 *  code no_stems) it is about the parts alone, the song itself goes in. */
export interface ExportProblem { id: number; title: string; reason: string; code: string; stem?: string | null }
/** `ok`: the songs that go in. */
export interface ExportCheck { ok: number[]; problems: ExportProblem[] }
/** The voice and the music apart, as the archive is asked for them. */
export const ARCHIVE_PARTS = ['vocals', 'instrumental']
const REASONS: Record<string, string> = { track_not_found: 'deleted', audio_missing: 'file', no_encoder: 'format', ffmpeg_missing: 'format' }
const aboutParts = (p: ExportProblem): boolean => !!p.stem || p.code === 'no_stems'
/** The key (downloadDialog.reasons.*) for a problem; 'other' when it is not known. */
export const reasonKey = (p: ExportProblem): string => (aboutParts(p) ? 'stem' : REASONS[p.code] ?? 'other')
/** One line a song and a reason: both parts missing is said once. */
export function problemLines(problems: readonly ExportProblem[]): { id: number; title: string; key: string }[] {
  const seen = new Set<string>()
  return problems.map((p) => ({ id: p.id, title: p.title, key: reasonKey(p) })).filter((x) => !seen.has(`${x.id}:${x.key}`) && !!seen.add(`${x.id}:${x.key}`))
}
/** The songs of a check that have the voice and the music apart. */
export const withParts = (c: ExportCheck): number[] => c.ok.filter((id) => !c.problems.some((p) => p.id === id && aboutParts(p)))
