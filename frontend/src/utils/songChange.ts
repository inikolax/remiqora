// "Change the song" (ACE Music 0.4.3), the parts without a page: the passage and the ticked lines of the lyrics become
// request.retake of a job, what the engine would refuse is said before it is sent, and a finished change says where its
// joins are, so they can be heard next to the original.
import type { AceMusicReason, Features } from '../api/system'
import { bpmFromText } from './bpmFromText'

export type ChangeAction = 'replace' | 'insert' | 'cut' | 'end' | 'variation'
export const CHANGE_ACTIONS: ChangeAction[] = ['replace', 'insert', 'cut', 'end', 'variation']

/** The engine's own limits (backend/app/ace_music_options.py), seconds and characters. */
export const STEP_S = 0.08
export const MAX_SONG_S = 600
export const MAX_TEXT = 4096
/** New music needs some music before it: from here on the engine has something to go on from. */
export const OPENING_S = 3
/** The shortest part the window lets one choose or ask for. */
export const MIN_PART_S = 0.5

/** What the engine knows of the song, or is told before the change: its text as the backend reads it. */
export interface ChangeSource { trackId: number; caption: string; lyrics: string; duration: number }

export interface ChangeDraft {
  action: ChangeAction
  /** The passage, seconds. An insert goes in at `from`, a new end starts there. */
  from: number
  to: number
  /** The song's lyrics as the user has them (typed here for a track that came without). */
  lyrics: string
  /** What the engine is told the song is; empty: as it was. */
  caption: string
  /** The lines sung in the passage (0-based, the first and the last one), null when none is ticked. */
  lines: [number, number] | null
  /** New words of ticked lines, by line. An empty one leaves the song. */
  edits: Record<number, string>
  /** The line sung after the part, chosen by hand (0-based); -1: not said; null: the one after the ticked lines. */
  after: number | null
  /** Replace: seconds of the new part, null = as long as it was. */
  length: number | null
  insertLength: number
  /** Insert: new words, and the line they come after (-1: before the first one; null: not chosen). */
  withWords: boolean
  words: string
  afterLine: number | null
  /** Cut: the ticked lines leave the lyrics too. */
  dropLines: boolean
  /** New end: the first line that is sung again (null: the words stay as they are) and the words from there. */
  endLine: number | null
  endWords: string
  /** New end: the length of the whole song, null = as the words need. */
  total: number | null
  /** Variation: above 0, up to 1; lower stays closer to the song. */
  strength: number
  /** Variation: the hiss filter, null = as the song has it. */
  hissyfilter: number | null
  takes: number
  seed: number | null
}

export function newDraft(p: { at?: number | null; duration?: number; lyrics?: string; caption?: string } = {}): ChangeDraft {
  const dur = p.duration || 0
  const width = Math.min(15, dur / 3 || 15)
  // (whole seconds where the user has not pointed at a place)
  const third = dur > 9 ? Math.floor(dur / 3) : dur / 3
  const from = r2(Math.max(0, Math.min(p.at != null && p.at > 0 ? Math.round(p.at * 10) / 10 : third, Math.max(0, dur - width))))
  return {
    action: 'replace', from, to: r2(from + width), lyrics: p.lyrics ?? '', caption: p.caption ?? '', lines: null, edits: {}, after: null, length: null,
    insertLength: 8, withWords: false, words: '', afterLine: null, dropLines: false, endLine: null, endWords: '', total: null,
    strength: 0.35, hissyfilter: null, takes: 1, seed: null,
  }
}

const r2 = (n: number): number => Math.round(n * 100) / 100

// ---------------------------------------------------------------- the lyrics by lines

/** The lyrics as the backend cleans and the engine numbers them. */
export const linesOf = (lyrics: string): string[] => {
  const text = lyrics.replace(/\r\n?/g, '\n').trim()
  return text ? text.split('\n') : []
}
/** A line of section tags alone, as the engine reads one. */
const TAGS = /^(?:\[\d{1,2}:\d{2}\]\s*)*(?:\[[^\]]+\]\s*)+$/
export const isTag = (line: string): boolean => TAGS.test(line.trim())
export const isSung = (line: string): boolean => !!line.trim() && !isTag(line)
export const tagText = (line: string): string => line.trim().replace(/^\[|\]$/g, '')
const nextSung = (lines: string[], from: number): number | null => {
  for (let i = Math.max(0, from); i < lines.length; i++) if (isSung(lines[i])) return i
  return null
}
export const inPart = (d: Pick<ChangeDraft, 'lines'>, i: number): boolean => !!d.lines && i >= d.lines[0] && i <= d.lines[1]

/** A click on a line's box. The part is one piece of the song, so its lines are one run: a line further off takes those
 *  between along; one taken off in the middle ends the run above it. */
export function tickLine(range: [number, number] | null, i: number, lines: string[]): [number, number] | null {
  if (!range) return [i, i]
  const [a, b] = range
  if (i < a) return [i, b]
  if (i > b) return [a, i]
  if (i === a) {
    const next = nextSung(lines, a + 1)
    return next != null && next <= b ? [next, b] : null
  }
  let end = i - 1
  while (end > a && !isSung(lines[end])) end--
  return [a, end]
}

/** The first line of the song's end sung from line `i`: its section tag goes with it. */
export function tailStart(lines: string[], i: number): number {
  let at = i
  while (at > 0 && !isSung(lines[at - 1])) at--
  return at
}
export const tailWords = (lines: string[], i: number): string => lines.slice(tailStart(lines, i)).join('\n').trim()

/** The lyrics after the change and the line (1-based, in them) sung right after the part: 0 = not known, undefined = the
 *  song has no words, or nothing follows. */
export function changedLyrics(d: ChangeDraft): { lyrics: string; next: number | undefined } {
  const lines = linesOf(d.lyrics)
  const sung = lines.some(isSung)
  const all = lines.join('\n')
  /** Where each old line went: its index in the new lyrics, null when it is gone. */
  const place: (number | null)[] = []
  const out: string[] = []
  const put = (text: string): void => { for (const l of text.trim().split(/\r?\n/)) out.push(l.trimEnd()) }

  if (d.action === 'variation') return { lyrics: all, next: undefined }
  if (d.action === 'end') {
    if (d.endLine == null) return { lyrics: all, next: undefined }
    const head = lines.slice(0, tailStart(lines, d.endLine)).join('\n').trimEnd()
    return { lyrics: [head, d.endWords.replace(/\r\n?/g, '\n').trim()].filter(Boolean).join('\n\n'), next: undefined }
  }
  if (d.action === 'cut') {
    if (!d.dropLines || !d.lines) return { lyrics: all, next: undefined }
    const gone = lines.map((l, i) => inPart(d, i) && isSung(l))
    // a section that lost all its lines loses its tag too
    lines.forEach((l, i) => {
      if (!isTag(l)) return
      let lost = false
      let kept = false
      for (let k = i + 1; k < lines.length && !isTag(lines[k]); k++) if (isSung(lines[k])) { if (gone[k]) lost = true; else kept = true }
      if (lost && !kept) gone[i] = true
    })
    for (let i = 0; i < lines.length; i++) if (!gone[i] && (lines[i].trim() || (out.length && out[out.length - 1].trim()))) out.push(lines[i])
    return { lyrics: out.join('\n').trim(), next: undefined }
  }

  const words = d.action === 'insert' && d.withWords ? d.words.trim() : ''
  const first = nextSung(lines, 0)
  // no words before it: the new ones are sung first, under the first section's tag
  const insertAt = !words ? null : first == null ? lines.length : d.afterLine == null ? null : d.afterLine < 0 ? first : d.afterLine + 1
  for (let i = 0; i <= lines.length; i++) {
    if (i === insertAt) put(words)
    if (i === lines.length) break
    const edited = d.action === 'replace' && inPart(d, i) && isSung(lines[i])
    const text = edited ? (d.edits[i] ?? lines[i]) : lines[i]
    if (edited && !text.trim()) { place.push(null); continue }
    place.push(out.length)
    out.push(edited ? text.trim() : text)
  }
  let lead = 0
  while (lead < out.length && !out[lead].trim()) lead++
  const lyrics = out.join('\n').trim()
  if (!sung && !words) return { lyrics, next: undefined }
  const total = lyrics ? lyrics.split('\n').length : 0
  const follows = followingLine(d)
  if (follows === 'unknown') return { lyrics, next: 0 }
  const to = follows == null ? null : place[follows]
  return { lyrics, next: to == null ? total + 1 : to - lead + 1 }
}

/** The line (0-based, in the song's lyrics) sung after the part; null: no words follow; 'unknown': not said. */
export function followingLine(d: ChangeDraft): number | null | 'unknown' {
  const lines = linesOf(d.lyrics)
  if (d.action === 'insert') {
    if (!lines.some(isSung)) return null
    return d.afterLine == null ? 'unknown' : nextSung(lines, d.afterLine + 1)
  }
  if (d.after != null) return d.after < 0 ? 'unknown' : d.after
  return d.lines ? nextSung(lines, d.lines[1] + 1) : 'unknown'
}

// ---------------------------------------------------------------- the request

export interface RetakeRequest {
  track_id: number
  seconds?: number; until?: number; length?: number; next_line?: number
  rerender?: true; strength?: number; hissyfilter?: number
  caption?: string; lyrics?: string
}

/** request.retake of the job. Words and a style are sent only when they are not the song's own: with new ones the engine
 *  drops its notes. */
export function retakeOf(d: ChangeDraft, src: ChangeSource): RetakeRequest {
  const out: RetakeRequest = { track_id: src.trackId }
  const end = src.duration || Infinity
  const { lyrics, next } = changedLyrics(d)
  // rounded down at the song's end: a hundredth past it is outside of the song
  const from = r2(d.from)
  const to = Math.min(r2(d.to), Math.floor(end * 100) / 100)
  if (d.action === 'variation') {
    out.rerender = true
    out.strength = r2(d.strength)
    if (d.hissyfilter != null) out.hissyfilter = d.hissyfilter
  } else if (d.action === 'end') {
    out.seconds = from
    if (d.total != null && src.duration) Object.assign(out, { until: Math.floor(end * 100) / 100, length: r2(d.total - from) })
  } else if (d.action === 'insert') {
    Object.assign(out, { seconds: from, until: from, length: r2(d.insertLength) })
  } else {
    Object.assign(out, { seconds: from, until: to })
    if (d.action === 'cut') out.length = 0
    else if (d.length != null && Math.abs(d.length - (to - from)) >= STEP_S) out.length = r2(d.length)
  }
  if ((d.action === 'replace' || d.action === 'insert') && next !== undefined) out.next_line = next
  const caption = d.caption.trim()
  if (caption && caption !== src.caption.trim()) out.caption = caption
  if (lyrics !== linesOf(src.lyrics).join('\n')) out.lyrics = lyrics
  return out
}

/** The new song's length, seconds; null when the engine decides (a new end as the words need). */
export function resultLength(d: ChangeDraft, duration: number): number | null {
  if (d.action === 'variation') return duration
  if (d.action === 'end') return d.total
  if (d.action === 'insert') return duration + d.insertLength
  return duration - (d.to - d.from) + (d.action === 'cut' ? 0 : d.length ?? d.to - d.from)
}

/** The new take will have no notes: they no longer fit other words, another style or another length. */
export const losesNotes = (r: RetakeRequest): boolean => r.lyrics !== undefined || r.caption !== undefined
  || (r.length !== undefined && Math.abs(r.length - ((r.until ?? 0) - (r.seconds ?? 0))) >= STEP_S)

export type ChangeProblem =
  | 'trackLong' | 'opening' | 'endOpening' | 'endLate' | 'short' | 'shortInsert' | 'nothingLeft' | 'tooLong' | 'total' | 'insertWords' | 'insertLine' | 'endWords' | 'text'

const isNum = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v)

/** Why the change cannot be made as it is (a key of aceMusic.change.problem.*), null when it can. */
export function problemOf(d: ChangeDraft, src: ChangeSource): ChangeProblem | null {
  const dur = src.duration
  if (dur > MAX_SONG_S + STEP_S) return 'trackLong'
  if (d.action === 'replace' || d.action === 'insert') {
    if (d.from < Math.min(OPENING_S, dur / 2 || OPENING_S)) return 'opening'
  }
  if (d.action === 'end') {
    if (d.from < STEP_S) return 'endOpening'
    if (dur && d.from > dur - STEP_S) return 'endLate'
    if (d.total != null && (!isNum(d.total) || d.total < d.from + MIN_PART_S)) return 'total'
    if (d.endLine != null && !d.endWords.trim()) return 'endWords'
  }
  if ((d.action === 'replace' || d.action === 'cut') && d.to - d.from < MIN_PART_S - 1e-6) return 'short'
  if (d.action === 'replace' && d.length != null && (!isNum(d.length) || d.length < MIN_PART_S)) return 'shortInsert'
  if (d.action === 'cut' && dur && dur - (d.to - d.from) < MIN_PART_S) return 'nothingLeft'
  if (d.action === 'insert') {
    if (!isNum(d.insertLength) || d.insertLength < MIN_PART_S) return 'shortInsert'
    if (d.withWords && !d.words.trim()) return 'insertWords'
    if (d.withWords && d.afterLine == null && linesOf(d.lyrics).some(isSung)) return 'insertLine'
  }
  if ((resultLength(d, dur) ?? 0) > MAX_SONG_S) return 'tooLong'
  const r = retakeOf(d, src)
  // (the backend counts only the texts that are sent)
  if ((r.caption?.length ?? 0) + (r.lyrics?.length ?? 0) > MAX_TEXT) return 'text'
  return null
}

// ---------------------------------------------------------------- what this install can do

export type ChangeFeature = 'edit' | 'variation' | 'encode' | 'remix'

/** Why this action cannot be done with this song here; null when it can. `own`: ACE Music made the song itself. */
export function changeReason(f: Partial<Features>, action: ChangeAction | 'remix', own: boolean): { feature: ChangeFeature; reason: AceMusicReason } | null {
  const lacks = (feature: ChangeFeature): { feature: ChangeFeature; reason: AceMusicReason } | null =>
    (f[`ace_music_${feature}`] === false ? { feature, reason: f[`ace_music_${feature}_reason`] ?? 'not_installed' } : null)
  if (f.ace_music === false) return { feature: 'edit', reason: 'not_installed' }
  if (action === 'remix') return lacks('remix')
  if (!own) { const no = lacks('encode'); if (no) return no }
  if (action === 'variation') return lacks('variation')
  // the plain new end is as old as ACE Music here: only new words or a length of its own need the edit
  return action === 'end' ? null : lacks('edit')
}

// ---------------------------------------------------------------- a finished change

export type ChangeKind = ChangeAction | 'bars'
/** What was changed: up to `from` both songs are the same; the original goes on from `oldTo`, the new one from `newTo`
 *  (null: neither goes on, the end is new). */
export interface ChangeSpan { kind: ChangeKind; from: number; oldTo: number | null; newTo: number | null }

/** Read from the new take's params (`retake`, or `retake_seconds` of an older one); null when it is no changed take. */
export function spanOf(params: Record<string, unknown> | null | undefined, oldDuration?: number | null): ChangeSpan | null {
  if (!params || !isNum(params.retake_of)) return null
  const cut = (params.retake && typeof params.retake === 'object' ? params.retake : {}) as Record<string, unknown>
  if (cut.rerender === true) return { kind: 'variation', from: 0, oldTo: 0, newTo: 0 }
  if (typeof cut.abc_prefix === 'string' || params.retake_bars === true) return { kind: 'bars', from: 0, oldTo: null, newTo: null }
  const from = isNum(cut.seconds) ? cut.seconds : isNum(params.retake_seconds) ? params.retake_seconds : null
  if (from == null) return null
  if (!isNum(cut.until)) return { kind: 'end', from, oldTo: null, newTo: null }
  const length = isNum(cut.length) ? cut.length : cut.until - from
  if (length && cut.until - from >= STEP_S && oldDuration && cut.until > oldDuration - 0.1) return { kind: 'end', from, oldTo: null, newTo: null }
  const kind = length < STEP_S ? 'cut' : cut.until - from < STEP_S ? 'insert' : 'replace'
  return { kind, from, oldTo: cut.until, newTo: from + length }
}

/** The same place of the song in the other version. Inside a changed part: as far into it, or its end. */
export function samePlace(t: number, s: ChangeSpan, toNew: boolean): number {
  if (s.oldTo == null || s.newTo == null || t <= s.from) return t
  const [here, there] = toNew ? [s.oldTo, s.newTo] : [s.newTo, s.oldTo]
  return t >= here ? t - here + there : Math.min(t, there)
}

/** A take changed from another one belongs to that one's song, whatever its words are now (while it has the same name):
 *  the take whose song it is, `x` itself for any other. */
export function rootOf<T extends { title: string; params: Record<string, unknown> }>(x: T, byId: (id: number) => T | undefined): T {
  let at = x
  for (let i = 0; i < 50; i++) {
    const from = isNum(at.params?.retake_of) ? byId(at.params.retake_of) : undefined
    if (!from || from === x || from.title.trim().toLowerCase() !== x.title.trim().toLowerCase()) return at
    at = from
  }
  return at
}

// ---------------------------------------------------------------- a remix

/** The song the form remixes: its melody and words under a new style. */
export interface RemixSource {
  trackId: number
  title: string
  /** It kept its notes; else they are written from the audio first. */
  hasNotes: boolean
  /** Its tempo, when known. */
  sourceBpm: number | null
  /** false: only the melody is kept, the chords are new. */
  chords: boolean
  /** The new tempo; null = as in the song. */
  bpm: number | null
}

/** The remix kept in the form's draft (a string, '' = none); null when it is none, or damaged. */
export function remixFromDraft(text: string): RemixSource | null {
  let v: Partial<RemixSource> | null
  try { v = JSON.parse(text || 'null') as Partial<RemixSource> | null } catch { return null }
  if (!v || typeof v !== 'object' || !isNum(v.trackId) || typeof v.title !== 'string') return null
  return { trackId: v.trackId, title: v.title, hasNotes: v.hasNotes === true, sourceBpm: isNum(v.sourceBpm) ? v.sourceBpm : null, chords: v.chords !== false, bpm: isNum(v.bpm) ? v.bpm : null }
}

/** The song's own tempo: what the model planned for it, what was asked for, or what its style says. */
export function songBpm(song: { params: Record<string, unknown>; caption: string }): number | null {
  const plan = song.params.plan as { bpm?: unknown } | null | undefined
  for (const v of [plan?.bpm, song.params.bpm]) {
    const n = Number(v)
    if (v != null && v !== '' && Number.isFinite(n) && n >= 30 && n <= 300) return Math.round(n)
  }
  return bpmFromText(song.caption)
}

/** What a remix adds to the job's request, and what it takes out of it: the notes come from the track. */
export function applyRemix(request: Record<string, unknown>, r: RemixSource): void {
  for (const k of ['cover_of', 'score', 'abc', 'voice', 'lock_caption']) delete request[k]
  request.remix_of = r.trackId
  if (!r.chords) request.score_chords = false
  if (isNum(r.bpm)) request.bpm = r.bpm
}

export const remixBpmOk = (bpm: unknown): boolean => bpm == null || bpm === '' || (isNum(bpm) && bpm >= 30 && bpm <= 300)
/** The melody keeps the pace nearest to its own: the given tempo, half of it or double. The pace when it is not the
 *  given one, else null. */
export function melodyPace(bpm: number | null, was: number | null): number | null {
  if (!isNum(bpm) || !isNum(was) || bpm <= 0 || was <= 0) return null
  const far = (x: number): number => Math.abs(Math.log(x / was))
  const best = [bpm, bpm / 2, bpm * 2].reduce((a, b) => (far(b) < far(a) - 1e-9 ? b : a))
  return best === bpm ? null : Math.round(best)
}
