// ACE Music's singer by reference, the parts without a page: the singer as the form keeps it, read from a take's params
// and from the draft, the steps of a preparation, and the backend's refusals in the app's words.
import type { VoicePrepStatus } from '../api/aceMusicVoice'

/** The singer chosen in the form: a passage of a library track and the words sung in it. */
export interface AmSinger {
  trackId: number
  /** The track's title; '' when a take did not keep it (looked up then). */
  title: string
  /** Seconds, as the engine used them: it finds the end itself, at a pause. */
  start: number
  end: number
  lyrics: string
}

/** The longest clip and the shortest one, seconds (the engine's own limits). */
export const CLIP_MAX_S = 20
export const CLIP_MIN_S = 3

const isNum = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v)

/** A take's saved singer (params.voice, with the title the form kept beside it); null when it had none. */
export function singerFromParams(params: Record<string, unknown> | null | undefined): AmSinger | null {
  const v = params?.voice as Record<string, unknown> | null | undefined
  if (!v || typeof v !== 'object') return null
  if (!isNum(v.track_id) || !isNum(v.start) || !isNum(v.end) || typeof v.lyrics !== 'string') return null
  const title = params?.voice_title
  return { trackId: v.track_id, title: typeof title === 'string' ? title : '', start: v.start, end: v.end, lyrics: v.lyrics }
}

/** The singer in the form's draft: a string, as the draft keeps only plain values of one type ('' = none). */
export const singerToDraft = (s: AmSinger | null): string => (s ? JSON.stringify(s) : '')
export function singerFromDraft(text: string): AmSinger | null {
  try {
    const v = JSON.parse(text || 'null') as Record<string, unknown> | null
    if (!v || !isNum(v.trackId) || !isNum(v.start) || !isNum(v.end) || typeof v.lyrics !== 'string') return null
    return { trackId: v.trackId, title: typeof v.title === 'string' ? v.title : '', start: v.start, end: v.end, lyrics: v.lyrics }
  } catch {
    return null
  }
}

export type SingerStep = 'engine' | 'song' | 'vocal' | 'words' | 'voice'
const STEP_OF: Partial<Record<VoicePrepStatus, SingerStep>> = {
  starting: 'engine', loading: 'engine', uploading: 'song', separating: 'vocal', recognising: 'words', encoding: 'voice',
}
/** The preparation as a list, in the backend's order; `words`: they are to be recognised (not given by the user). A step
 *  the backend passed over (the vocal was separated before) counts as done. */
export function singerSteps(status: VoicePrepStatus, words: boolean): { step: SingerStep; state: 'done' | 'now' | 'wait' }[] {
  const list = (['engine', 'song', 'vocal', 'words', 'voice'] as SingerStep[]).filter((s) => words || s !== 'words')
  const at = status === 'ready' ? list.length : list.indexOf(STEP_OF[status] ?? 'engine')
  return list.map((step, i) => ({ step, state: i < at ? 'done' : i === at ? 'now' : 'wait' }))
}

/** The loudest 20 s of a waveform (`peaks`: equal shares of `duration` seconds), as a first place to listen to when the
 *  engine cannot pick one: whole seconds from the start. */
export function guessStart(peaks: number[], duration: number): number {
  if (!peaks.length || !(duration > CLIP_MAX_S)) return 0
  const width = Math.max(1, Math.round((CLIP_MAX_S / duration) * peaks.length))
  let sum = peaks.slice(0, width).reduce((a, b) => a + b, 0)
  let best = sum
  let at = 0
  for (let i = width; i < peaks.length; i++) {
    sum += peaks[i] - peaks[i - width]
    if (sum > best + 1e-9) { best = sum; at = i - width + 1 }
  }
  return Math.max(0, Math.min(Math.floor((at / peaks.length) * duration), Math.floor(duration - CLIP_MAX_S)))
}

/** A start the engine accepts: inside the track, to a tenth of a second, at least 3 s before its end. */
export function clampStart(sec: number, duration: number): number {
  const max = Math.max(0, duration - CLIP_MIN_S)
  return Math.floor(Math.max(0, Math.min(max, sec)) * 10 + 1e-6) / 10
}

/** In this order: the first match wins. */
const REFUSALS: [RegExp, string][] = [
  [/a take is being generated/i, 'takeRunning'],
  [/a singer is being prepared/i, 'otherSinger'],
  [/on the GPU: wait/i, 'gpuBusy'],
  [/notes are being written to MIDI/i, 'midi'],
  [/could not recognise the words/i, 'notRecognised'],
  [/type the words sung in the clip/i, 'wordsNeeded'],
  [/does not exist|track with the singer is (gone|missing)/i, 'gone'],
  [/does not pause within/i, 'noPause'],
  [/seconds before the end/i, 'tooLate'],
  [/too large/i, 'tooBig'],
  [/could not separate the vocal/i, 'notSeparated'],
  [/needs ACE Music \d/i, 'engineOld'],
]
/** The key (aceMusic.singer.errors.*) for a refusal of the backend that is known; null: its own text is shown. */
export const singerErrorKey = (raw: string): string | null => REFUSALS.find(([re]) => re.test(raw))?.[1] ?? null
