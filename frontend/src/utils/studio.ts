// ACE Music's tools for finished songs, the parts without a page: the steps of a task, what a refusal means, what is to be
// downloaded first, the language of a song, and what the check of the words says line by line.
import type { StudioInfo, StudioKind, StudioModel, StudioStatus, TrackWords, LyricsLine } from '../api/aceMusicStudio'
import type { Features } from '../api/system'
import { MIN_PART_S, OPENING_S, isSung, linesOf, rootOf } from './songChange'

/** A longer track is refused by the backend. */
export const MAX_TRACK_S = 15 * 60
/** The passage a voice is taken from, seconds. */
export const VOICE_MIN_S = 3
export const VOICE_MAX_S = 30

const r2 = (n: number): number => Math.round(n * 100) / 100

// ---------------------------------------------------------------- a task on its way

export const isOver = (s: StudioStatus): boolean => s === 'ready' || s === 'error' || s === 'cancelled'

export type StudioStep = 'engine' | 'upload' | 'separate' | 'splitting' | 'convert' | 'recognise' | 'mix' | 'save'
const STEPS: Record<StudioKind, StudioStep[]> = {
  voice_change: ['engine', 'upload', 'separate', 'convert', 'mix', 'save'],
  words: ['engine', 'upload', 'separate', 'recognise', 'save'],
  split: ['engine', 'upload', 'splitting', 'save'],
}
const STEP_OF: Partial<Record<StudioStatus, StudioStep>> = {
  starting: 'engine', loading: 'engine', uploading: 'upload', separating: 'separate', recognising: 'recognise', converting: 'convert', mixing: 'mix', saving: 'save',
}
/** The task as a list, in the order it goes. A step it passed over (the song was sent before) counts as done; a new voice
 *  sends and separates two songs, so it may go back a step. */
export function studioSteps(kind: StudioKind, status: StudioStatus): { step: StudioStep; state: 'done' | 'now' | 'wait' }[] {
  const list = STEPS[kind]
  const now = kind === 'split' && status === 'separating' ? 'splitting' : STEP_OF[status] ?? 'engine'
  const at = status === 'ready' ? list.length : list.indexOf(now)
  return list.map((step, i) => ({ step, state: i < at ? 'done' : i === at ? 'now' : 'wait' }))
}

export type StudioTrouble = 'busyTake' | 'busyOther' | 'lost' | 'tooLong' | 'noVocal' | 'gone' | 'noAnswer' | 'sameSong' | 'memory'
  | 'changed' | 'ffmpeg' | 'modelGone' | 'audiocpp' | 'tooOld' | 'language' | 'passage'
/** The backend's own words for it (app/error_codes.py). */
const CODES: Record<string, StudioTrouble> = {
  busy_generating: 'busyTake', busy_preparing: 'busyOther', busy_midi: 'busyOther', track_too_long: 'tooLong', no_vocal: 'noVocal', track_not_found: 'gone', audio_missing: 'gone',
  engine_no_answer: 'noAnswer', engine_start_failed: 'noAnswer', timeout: 'noAnswer', same_track: 'sameSong', out_of_memory: 'memory',
  audio_changed: 'changed', ffmpeg_missing: 'ffmpeg', ffmpeg_failed: 'ffmpeg', model_missing: 'modelGone', separator_missing: 'modelGone', audiocpp_missing: 'audiocpp',
  engine_too_old: 'tooOld', unknown_language: 'language', passage_too_short: 'passage', passage_too_long: 'passage',
}
/** The same read from the text, for a backend that sends no code. */
const TROUBLES: [RegExp, StudioTrouble][] = [
  [/a take is being generated|on the GPU: wait/i, 'busyTake'],
  [/(is|are) being (prepared|written|changed|separated|recognised)/i, 'busyOther'],
  [/at most \d+ minutes/i, 'tooLong'],
  [/no vocal|could not separate the vocal/i, 'noVocal'],
  [/does not exist|is gone|is missing/i, 'gone'],
  [/did not answer/i, 'noAnswer'],
  [/audio\.?cpp/i, 'audiocpp'],
]
/** What a refusal or a failure means in the app's words; null: only the engine's own text says it. */
export function troubleOf(text: string, code?: string | null): StudioTrouble | null {
  if (text === 'lost') return 'lost'
  return (code && CODES[code]) || (TROUBLES.find(([re]) => re.test(text))?.[1] ?? null)
}

// ---------------------------------------------------------------- what this install can do, and what it lacks

export type StudioReason = 'not_installed' | 'engine_too_old' | 'audiocpp_missing'
/** absent: a backend that knows nothing of it; else why it cannot be done at all (models to download are no reason). */
export function studioBlock(f: Partial<Features>, kind: StudioKind): StudioReason | 'absent' | null {
  if (f[`ace_music_${kind}`] === undefined) return 'absent'
  if (f[`ace_music_${kind}`]) return null
  const why = f[`ace_music_${kind}_reason`] ?? 'not_installed'
  return why === 'model_missing' || why === 'separator_missing' ? null : why
}

const KIND_OF: Record<StudioKind, StudioModel['kind']> = { voice_change: 'svc', words: 'asr', split: 'sep' }
const best = (list: StudioModel[]): StudioModel | undefined => list.find((m) => m.default) ?? list[0]
/** The models to download before the task can run; `model`: the one chosen by name. */
export function modelsNeeded(info: Pick<StudioInfo, 'models'> | null, kind: StudioKind, model?: string | null): StudioModel[] {
  if (!info) return []
  const of = (k: StudioModel['kind']): StudioModel[] => info.models.filter((m) => m.kind === k)
  const own = of(KIND_OF[kind])
  const need: (StudioModel | undefined)[] = []
  const chosen = model ? own.find((m) => m.id === model) : undefined
  if (chosen ? !chosen.installed : !own.some((m) => m.installed)) need.push(chosen ?? best(own))
  // the voice is taken out of the song first
  if (kind !== 'split' && !of('sep').some((m) => m.installed)) need.push(best(of('sep')))
  return need.filter((m): m is StudioModel => !!m)
}
export const bytesOf = (models: Pick<StudioModel, 'bytes'>[]): number => models.reduce((n, m) => n + m.bytes, 0)
/** "1.6 GB", "42 MB" as a number and its unit. */
export function sizeOf(bytes: number): { n: number; unit: 'gb' | 'mb' } {
  return bytes >= 1e9 ? { n: Math.round(bytes / 1e8) / 10, unit: 'gb' } : { n: Math.max(1, Math.round(bytes / 1e6)), unit: 'mb' }
}
// ---------------------------------------------------------------- the language of a song

/** Scripts one language of the list is written with. */
const SCRIPTS: [string, RegExp][] = [
  ['ja', /[\u3040-\u30ff]/g], ['ko', /[\uac00-\ud7af]/g], ['zh', /[\u3400-\u4dbf\u4e00-\u9fff]/g], ['th', /[\u0e00-\u0e7f]/g],
  ['el', /[\u0370-\u03ff]/g], ['hi', /[\u0900-\u097f]/g], ['ru', /[\u0400-\u052f]/g],
]
/** The language the letters of the lyrics give away; null when they do not (Latin letters; Cyrillic that is not Russian). */
export function languageOfText(lyrics: string): string | null {
  const text = linesOf(lyrics).filter(isSung).join(' ').replace(/\[[^\]]*\]/g, ' ')
  const letters = (text.match(/\p{L}/gu) ?? []).length
  if (!letters) return null
  for (const [code, chars] of SCRIPTS) {
    if ((text.match(chars)?.length ?? 0) / letters < (code === 'ja' ? 0.1 : 0.6)) continue
    return code === 'ru' && /[іїєґўәғқңөұүһќѓјљњћђџѕ]/i.test(text) ? null : code
  }
  return null
}
/** A code of `languages` for what a form or a take calls its language: a code, a code with a region, or a name. */
export function languageCode(said: unknown, languages: Record<string, string>): string | null {
  if (typeof said !== 'string') return null
  const x = said.trim().toLowerCase()
  if (!x) return null
  const short = x.split(/[-_]/)[0]
  return Object.keys(languages).find((c) => c === x || c === short || languages[c].toLowerCase() === x) ?? null
}
/** A language that is named but cannot be recognised (Kazakh, Ukrainian): nothing is guessed in its place. */
const NOT_SAID = new Set(['', 'auto', 'unknown', 'none', 'instrumental', 'null'])
/** The language to ask for: what was set for the take, else what its plan says, else the letters of its words. */
export function wordsLanguage(params: Record<string, unknown>, lyrics: string, languages: Record<string, string>): string | null {
  const plan = params.plan as { language?: unknown } | null | undefined
  for (const said of [params.language, params.vocal_language, plan?.language]) {
    if (typeof said !== 'string' || NOT_SAID.has(said.trim().toLowerCase())) continue
    return languageCode(said, languages)
  }
  const text = languageOfText(lyrics)
  return text && languages[text] ? text : null
}

// ---------------------------------------------------------------- what the check says

export const isBad = (l: Pick<LyricsLine, 'state'>): boolean => l.state === 'partial' || l.state === 'estimated' || l.state === 'missing'
export const wordCounts = (w: TrackWords): { bad: number; total: number } => {
  const sung = w.lyrics?.lines.filter((l) => l.state !== 'tag') ?? []
  return { bad: sung.filter(isBad).length, total: sung.length }
}
/** silent: nobody sings; language: heard in another language than the song's; other: other words than the lyrics (or the
 *  song has none); bad: some lines are hard to hear; clear: none is. */
export type WordsVerdict = 'silent' | 'language' | 'other' | 'bad' | 'clear'
/** `expected`: the code asked for. Another language only counts when the words were not found: close ones (Malay and
 *  Indonesian) are taken for each other and still give every line its time. */
export function wordsVerdict(w: TrackWords, expected: string | null, languages: Record<string, string>): WordsVerdict {
  if (!w.heard.length) return 'silent'
  const fits = !!w.lyrics?.fits
  if (!fits && expected && w.language && languages[expected] && languages[expected].toLowerCase() !== w.language.toLowerCase()) return 'language'
  if (!fits) return 'other'
  return wordCounts(w).bad ? 'bad' : 'clear'
}
/** What was heard where the line is sung. */
export function heardIn(w: TrackWords, line: Pick<LyricsLine, 'start' | 'end'>): string {
  const { start, end } = line
  if (start == null || end == null) return ''
  return w.heard.flatMap((l) => l.words).filter((x) => { const mid = (x.start + x.end) / 2; return mid >= start - 0.02 && mid <= end + 0.02 }).map((x) => x.word).join(' ').trim()
}

/** The lines hard to hear, joined with their neighbours: the first and the last line of each run. Tags and empty lines
 *  between them do not part a run. */
export function badRuns(lines: LyricsLine[]): [number, number][] {
  const out: [number, number][] = []
  let open = false
  for (const l of lines) {
    if (l.state === 'tag') continue
    if (!isBad(l)) { open = false; continue }
    if (open) out[out.length - 1][1] = l.line
    else out.push([l.line, l.line])
    open = true
  }
  return out
}
/** The lines sung again with line `n`: its run when it is hard to hear, else itself. */
export const linesWith = (lines: LyricsLine[], n: number): [number, number] => badRuns(lines).find(([a, b]) => n >= a && n <= b) ?? [n, n]

export interface LinePlace {
  from: number
  to: number
  /** The start was moved: ACE Music cannot replace the very beginning. */
  shifted: boolean
}
/** Where the lines are in the song: from the start of the first one to the start of the line after the last. null: no
 *  place is known. A line with no place of its own takes the edge of its neighbour. */
export function linePlace(lines: LyricsLine[], [a, b]: [number, number], duration: number | null): LinePlace | null {
  const sung = lines.filter((l) => l.state !== 'tag')
  const inside = sung.filter((l) => l.line >= a && l.line <= b)
  const before = sung.filter((l) => l.line < a).at(-1)
  const after = sung.find((l) => l.line > b)
  const start = inside[0]?.start ?? before?.end ?? null
  const stop = after?.start ?? inside.at(-1)?.end ?? null
  if (start == null || stop == null || !inside.some((l) => l.start != null)) return null
  const end = duration || Infinity
  const open = Math.min(OPENING_S, end / 2)
  const from = Math.min(Math.max(start, open), Math.max(open, end - MIN_PART_S))
  const to = Math.min(end, Math.max(stop, from + MIN_PART_S))
  return { from: r2(from), to: Math.floor(to * 100 + 1e-6) / 100, shifted: start < open }
}

// ---------------------------------------------------------------- a separation

export type SplitWant = 'two' | 'four' | 'six'
export const SPLIT_WANTS: SplitWant[] = ['two', 'four', 'six']
export const SPLIT_MODEL: Record<SplitWant, string> = { two: 'mel-roformer', four: 'htdemucs', six: 'htdemucs-6s' }
/** The name of a separated part, as the texts have it. The engine calls the music "instrumental", its catalog
 *  "accompaniment"; the engine's own names have "_" or "-" for a space. */
export function stemKey(name: string): string {
  const x = name.toLowerCase().replace(/[\s-]+/g, '_')
  return x === 'accompaniment' || x === 'no_vocals' ? 'instrumental' : x
}
/** What a model gives, by the parts of its catalog. */
export const wantOf = (stems: string[] | null): SplitWant => ((stems?.length ?? 0) <= 2 ? 'two' : stems!.length <= 4 ? 'four' : 'six')

// ---------------------------------------------------------------- a song sung by another voice

const isNum = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v)

/** The take whose voice was changed to make this one, and whose voice it has now; null for any other track. */
export function voiceChangeOf(params: Record<string, unknown> | null | undefined): { source: number; title: string } | null {
  const v = params?.voice_change as { source_track_id?: unknown; reference?: { title?: unknown } } | null | undefined
  if (!v || typeof v !== 'object' || !isNum(v.source_track_id)) return null
  return { source: v.source_track_id, title: typeof v.reference?.title === 'string' ? v.reference.title : '' }
}
/** The take whose song a track belongs to: a changed part leads to the take it was changed from (utils/songChange
 *  rootOf, among the tracks of the same origin), another voice to the take that had the old one, whatever saved it. */
export function songRoot<T extends { title: string; params: Record<string, unknown> }>(x: T, byId: (id: number) => T | undefined, same: (a: T, b: T) => boolean): T {
  let at = x
  for (let i = 0; i < 50; i++) {
    const here = at
    const root = rootOf(here, (id) => { const y = byId(id); return y && same(here, y) ? y : undefined })
    const voice = voiceChangeOf(root.params)
    const from = voice ? byId(voice.source) : undefined
    if (!from || from === root || from === x) return root
    at = from
  }
  return at
}

/** The passage a voice is taken from, kept as long as it may be: the edge that was moved gives way. */
export function voicePlace(from: number, to: number, was: { from: number; to: number }, duration: number): { from: number; to: number } {
  const end = duration || Infinity
  let [a, b] = [Math.max(0, Math.min(from, end)), Math.max(0, Math.min(to, end))]
  const min = Math.min(VOICE_MIN_S, end)
  const startMoved = Math.abs(a - was.from) > Math.abs(b - was.to)
  if (b - a > VOICE_MAX_S) { if (startMoved) b = a + VOICE_MAX_S; else a = b - VOICE_MAX_S }
  if (b - a < min) { if (startMoved) { a = Math.max(0, b - min); b = Math.max(b, a + min) } else { b = Math.min(end, a + min); a = Math.min(a, b - min) } }
  return { from: r2(a), to: Math.floor(b * 100 + 1e-6) / 100 }
}

/** A voice as the picker gives it: a song, and the passage when it was chosen before. */
export interface VoicePick { key: string; trackId: number; title: string; durationSec: number | null; start: number | null; end: number | null }
/** Recorded with the microphone here: saved under this name, in the language the page had then. */
const OWN_VOICE = /^(мой голос|my voice)$/i
export const isOwnVoice = (x: { model: string; title: string }): boolean => x.model === 'upload' && OWN_VOICE.test(x.title.trim())

/** The models by the names their makers gave them. */
export const MODEL_NAME: Record<string, string> = { 'qwen3-asr': 'Qwen3-ASR', 'qwen3-asr-small': 'Qwen3-ASR small',
  'soulx-svc': 'SoulX-Singer', 'seed-vc': 'Seed-VC', 'mel-roformer': 'Mel-Band RoFormer', 'bs-roformer': 'BS-RoFormer', 'bs-roformer-sw': 'BS-RoFormer SW',
  htdemucs: 'HTDemucs', 'htdemucs-6s': 'HTDemucs 6s', deformer: 'Deformer',
}
export const modelName = (id: string): string => MODEL_NAME[id] ?? id
/** The model a task goes with: the one chosen, else one that is here already, the default first. */
export function modelFor(info: Pick<StudioInfo, 'models'> | null, kind: StudioKind, chosen: string | null): StudioModel | undefined {
  const own = info?.models.filter((m) => m.kind === KIND_OF[kind]) ?? []
  return own.find((m) => m.id === chosen) ?? best(own.filter((m) => m.installed)) ?? best(own)
}
