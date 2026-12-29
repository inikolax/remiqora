// The plan ACE Music writes before the music (its description, tempo, key, metre, language and length), as the «Plan
// first» window edits it and as a song is asked with it.

/** ACE Music's keys: the form's list and the plan's. */
export const TONICS = ['C', 'C#', 'D', 'E♭', 'E', 'F', 'F#', 'G', 'A♭', 'A', 'B♭', 'B']
const TONIC_IDS = ['C', 'Cs', 'D', 'Eb', 'E', 'F', 'Fs', 'G', 'Ab', 'A', 'Bb', 'B']
const LETTERS: Record<string, number> = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }
export type KeyMode = 'major' | 'minor'

/** "A minor", "Bb major", "G♯ minor" as a place in TONICS and a mode; null for anything else. */
export function readKey(text: string | null | undefined): { tonic: number; mode: KeyMode } | null {
  const m = /^\s*([A-Ga-g])\s*([#♯b♭]?)\s*(major|minor|maj|min|m)?\s*$/.exec(text ?? '')
  if (!m) return null
  const shift = !m[2] ? 0 : '#♯'.includes(m[2]) ? 1 : -1
  return { tonic: (LETTERS[m[1].toUpperCase()] + shift + 12) % 12, mode: m[3]?.startsWith('m') && !m[3].startsWith('maj') ? 'minor' : 'major' }
}
export const writeKey = (tonic: number, mode: KeyMode): string => `${TONICS[tonic]} ${mode}`
/** A key moved by semitones, in ACE Music's spelling; '' when the text is no key. */
export function moveKey(text: string, semitones: number): string {
  const k = readKey(text)
  return k ? writeKey((((k.tonic + semitones) % 12) + 12) % 12, k.mode) : ''
}
/** The key in the interface's language ("Ля минор"); the text itself when it is no plain key. */
export function keyName(text: string, t: (key: string) => string): string {
  const k = readKey(text)
  return k ? `${t(`aceMusic.keyNames.${TONIC_IDS[k.tonic]}`)} ${t(`aceMusic.keyNames.${k.mode}`)}` : text
}
export const tonicOptions = (t: (key: string) => string): { value: string; label: string }[] =>
  TONIC_IDS.map((id, i) => ({ value: String(i), label: t(`aceMusic.keyNames.${id}`) }))

/** Beats of a metre as the form keeps it: 4 for "4/4" and "4", 6 for "6/8"; null for none. */
export function metreNumber(v: unknown): number | null {
  const n = parseInt(String(v ?? ''), 10)
  return Number.isFinite(n) && n > 0 ? n : null
}

/** "2:48" or "168" in seconds; null for an empty or unreadable text. */
export function readLength(text: string): number | null {
  const m = /^\s*(?:(\d+)\s*:\s*([0-5]?\d)|(\d+(?:[.,]\d+)?))\s*$/.exec(text)
  if (!m) return null
  return m[3] != null ? Number(m[3].replace(',', '.')) : Number(m[1]) * 60 + Number(m[2])
}

export interface AmPlan {
  planCaption: string
  bpm: number | null
  keyscale: string
  timesignature: number | null
  /** A code ("ru"); '' = the model decides. */
  language: string
  duration: number | null
}
/** The plan as the backend gives it; a field the engine left open is empty. */
export function planFromApi(raw: Record<string, unknown> | null | undefined): AmPlan {
  const text = (v: unknown): string => (typeof v === 'string' ? v : '')
  const num = (v: unknown): number | null => (typeof v === 'number' && Number.isFinite(v) ? v : null)
  const key = readKey(text(raw?.keyscale))
  return {
    planCaption: text(raw?.plan_caption), bpm: num(raw?.bpm), keyscale: key ? writeKey(key.tonic, key.mode) : text(raw?.keyscale),
    timesignature: metreNumber(raw?.timesignature), language: text(raw?.language), duration: num(raw?.duration),
  }
}
/** What of the plan ACE Music would refuse; null when nothing. */
export function planProblem(p: AmPlan): 'caption' | 'bpm' | 'length' | null {
  if (!p.planCaption.trim() || [...p.planCaption].length > 2048) return 'caption'
  if (p.bpm != null && (p.bpm < 30 || p.bpm > 300)) return 'bpm'
  if (p.duration != null && (p.duration < 10 || p.duration > 600)) return 'length'
  return null
}

/** The part of a plan the form has no field for, kept with it after a take made from a plan was reused: the description
 *  the engine follows and the language. It belongs to the style and the words it was written for, and goes with them. */
export interface AmKeptPlan { planCaption: string; language: string; caption: string; lyrics: string }
export function keptPlanFromParams(params: Record<string, unknown> | null | undefined, caption: string, lyrics: string): AmKeptPlan | null {
  const planCaption = typeof params?.plan_caption === 'string' ? params.plan_caption : ''
  const language = typeof params?.language === 'string' ? params.language : ''
  return planCaption || language ? { planCaption, language, caption: caption.trim(), lyrics: lyrics.trim() } : null
}
export const planFits = (p: AmKeptPlan, caption: string, lyrics: string): boolean => p.caption === caption.trim() && p.lyrics === lyrics.trim()
export function keptPlanFromDraft(text: string): AmKeptPlan | null {
  try {
    const v = JSON.parse(text || 'null') as AmKeptPlan | null
    return v && [v.planCaption, v.language, v.caption, v.lyrics].every((x) => typeof x === 'string') ? v : null
  } catch { return null }
}

/** In this order: the first match wins. */
const REFUSALS: [RegExp, string][] = [
  [/a take is being generated/i, 'takeRunning'],
  [/on the GPU: wait/i, 'gpuBusy'],
  [/to MIDI/i, 'midi'],
  [/needs ACE Music \d/i, 'engineOld'],
]
/** The key (aceMusic.plan.errors.*) for a refusal that is known; null: the backend's own text is shown. */
export const planErrorKey = (raw: string): string | null => REFUSALS.find(([re]) => re.test(raw))?.[1] ?? null
