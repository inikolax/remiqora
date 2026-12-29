// Speech from text, the parts without a page: the voices' and languages' names, a text in another script than the chosen
// language, the phrase a voice is tried on, and the backend's refusals in the app's words.
import type { SpeechJob, SpeechStatus } from '../api/speech'

export const isSpeechOver = (s: SpeechStatus): boolean => s === 'done' || s === 'failed' || s === 'cancelled'
/** While the track is being saved it is too late to stop. */
export const canStopSpeech = (s: SpeechStatus): boolean => s === 'queued' || s === 'starting' || s === 'running'

/** "F2" as { female, 2 }; null for a voice this page has no name for (shown by its id then). */
export function voiceParts(id: string): { kind: 'female' | 'male'; n: number } | null {
  const m = /^([FM])(\d+)$/.exec(id)
  return m ? { kind: m[1] === 'F' ? 'female' : 'male', n: Number(m[2]) } : null
}

/** The interface's language when the voices speak it, else English. */
export function speechLanguage(locale: string, languages: string[]): string {
  const base = locale.split('-')[0]
  return languages.includes(base) ? base : languages.includes('en') ? 'en' : languages[0] ?? 'en'
}

type Script = 'latin' | 'cyrillic' | 'greek' | 'arabic' | 'devanagari' | 'hangul' | 'japanese'
const SCRIPTS: [Script, RegExp][] = [
  ['latin', /\p{Script=Latin}/gu], ['cyrillic', /\p{Script=Cyrillic}/gu], ['greek', /\p{Script=Greek}/gu], ['arabic', /\p{Script=Arabic}/gu],
  ['devanagari', /\p{Script=Devanagari}/gu], ['hangul', /\p{Script=Hangul}/gu], ['japanese', /[\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Han}]/gu],
]
const LANGUAGE_SCRIPT: Record<string, Script> = { ru: 'cyrillic', uk: 'cyrillic', bg: 'cyrillic', el: 'greek', ar: 'arabic', hi: 'devanagari', ko: 'hangul', ja: 'japanese' }

/** Most of the text is in other letters than the language is written in: the voice would read it wrongly. */
export function otherScript(text: string, language: string): boolean {
  const counts = SCRIPTS.map(([name, re]) => ({ name, n: text.match(re)?.length ?? 0 }))
  const all = counts.reduce((sum, x) => sum + x.n, 0)
  if (all < 4) return false
  const own = counts.find((x) => x.name === (LANGUAGE_SCRIPT[language] ?? 'latin'))?.n ?? 0
  return own / all < 0.4
}

/** Tried on this while the user has written nothing; other languages need a text of their own. */
export const SAMPLE_TEXT: Record<string, string> = { ru: 'Здравствуйте! Так звучит этот голос.', en: 'Hello! This is how this voice sounds.' }

/** What a voice is tried on: the first sentence of the user's own text, up to `max` characters. '' without words. */
export function samplePhrase(text: string, max = 120): string {
  const line = text.split(/\r?\n/).find((x) => /[\p{L}\p{N}]/u.test(x))?.trim() ?? ''
  const sentence = /^.*?[\p{L}\p{N}].*?[.!?\u2026\u3002\uff01\uff1f]+(?=\s|$|[^\x00-\x7f])/u.exec(line)?.[0] ?? line
  if (sentence.length <= max) return sentence
  const cut = sentence.lastIndexOf(' ', max)
  return sentence.slice(0, cut > max / 3 ? cut : max).trim()
}

/** 0..100 while the text is read; null before the first piece is ready (there is nothing to show yet). */
export function speechPercent(job: Pick<SpeechJob, 'status' | 'chunks_done' | 'chunks_total'>): number | null {
  return job.status === 'running' && job.chunks_total > 1 && job.chunks_done > 0 ? Math.round((job.chunks_done / job.chunks_total) * 100) : null
}

export type SpeechTroubleKind = 'busy' | 'noWords' | 'tooLong' | 'character' | 'missing' | 'lost' | 'other'
export interface SpeechTrouble { kind: SpeechTroubleKind; character: string; raw: string }

export function speechTrouble(raw: string): SpeechTrouble {
  const of = (kind: SpeechTroubleKind, character = ''): SpeechTrouble => ({ kind, character, raw })
  if (raw === 'lost') return of('lost')
  const letter = /cannot read the character \u201c(.+?)\u201d/u.exec(raw)
  if (letter) return of('character', letter[1])
  if (/another text is being spoken/i.test(raw)) return of('busy')
  if (/text is empty|has no words/i.test(raw)) return of('noWords')
  if (/text is longer than/i.test(raw)) return of('tooLong')
  if (/not installed|not downloaded|without the speech model/i.test(raw)) return of('missing')
  return of('other')
}
