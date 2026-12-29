// A song's settings file (backend/app/recipes.py) without the page: what it says of the song, which songs and LoRAs of
// this computer can stand for the ones it names, the take it is the settings of, and the refusals in the app's words.
import { loraName } from './aceMusicRefs'
import type { AmSinger } from './singer'
import type { AmLora, LoraKind } from '../api/aceMusicLoras'
import type { SavedVoice } from '../api/aceMusicVoice'
import type { SavedTrack } from '../api/tracks'
import type { Take } from '../composables/useTakes'
import type { ModelId } from '../types'

export type RecipeRefKind = 'singer' | 'style' | 'cover' | 'remix' | 'retake' | 'continue' | 'audio' | 'dit_lora' | 'lm_lora'
export interface RecipeRef {
  kind: RecipeRefKind
  title: string
  start?: number
  end?: number
  slot?: boolean
  turn?: boolean
  seconds?: number
  scale?: number
}
export interface Recipe {
  version: number
  engine: ModelId
  title: string
  lyrics: string
  seed: number | null
  duration: number | null
  settings: Record<string, unknown>
  notes: { abc: string; given: boolean } | null
  references: RecipeRef[]
  made_with: Record<string, string>
  /** Names of what this version does not know. */
  ignored: string[]
}

/** The files the backend reads (recipes.MAX_BYTES). */
export const RECIPE_MAX_BYTES = 1024 * 1024

export type RecipeProblem = 'notRecipe' | 'newer' | 'engine' | 'damaged' | 'failed'
/** Why a file could not be read, by the backend's answer. */
export function recipeProblem(status: number, text: string): RecipeProblem {
  if (/newer Remiqora/i.test(text)) return 'newer'
  if (/engine this Remiqora does not have/i.test(text)) return 'engine'
  if (status === 413 || /not a song recipe|does not say its version/i.test(text)) return 'notRecipe'
  return status === 400 || status === 422 ? 'damaged' : 'failed'
}

/** Lines that are sung: no empty ones and no section tags. */
export const sungLines = (lyrics: string): number => lyrics.split('\n').filter((l) => l.trim() && !/^\s*\[[^\]]*\]\s*$/.test(l)).length
/** The description of the sound, whatever the engine calls it. */
export function recipeStyle(r: Recipe): string {
  for (const k of ['style', 'caption', 'prompt', 'sample_query']) {
    const v = r.settings[k]
    if (typeof v === 'string' && v.trim()) return v.trim()
  }
  return ''
}

// ---- what the file names and does not hold ----
export type SongRefKind = 'singer' | 'style' | 'cover' | 'remix' | 'continue'
export type LoraRefKind = 'dit_lora' | 'lm_lora'
export const isSongRef = (kind: RecipeRefKind): kind is SongRefKind => ['singer', 'style', 'cover', 'remix', 'continue'].includes(kind)
export const isLoraRef = (kind: RecipeRefKind): kind is LoraRefKind => kind === 'dit_lora' || kind === 'lm_lora'
export const LORA_KIND: Record<LoraRefKind, LoraKind> = { dit_lora: 'dit', lm_lora: 'lm' }

const same = (a: string, b: string): boolean => a.trim().normalize('NFC').toLowerCase() === b.trim().normalize('NFC').toLowerCase()
type SongLike = Pick<SavedTrack, 'id' | 'title' | 'model'> & Partial<Pick<SavedTrack, 'can_continue'>>
/** The songs that can stand for a reference: any, but only a song that can be continued for a continuation. */
export const songFits = (kind: SongRefKind, x: SongLike): boolean => kind !== 'continue' || (x.model === 'yue2' && x.can_continue === true)
/** The one song with the name the file gives; null when there is none, or several (takes share a name: a guess could be
 *  another voice). */
export function matchSong<T extends SongLike>(ref: RecipeRef, songs: readonly T[]): T | null {
  if (!isSongRef(ref.kind) || !ref.title.trim()) return null
  const kind = ref.kind
  const found = songs.filter((x) => same(x.title, ref.title) && songFits(kind, x))
  return found.length === 1 ? found[0] : null
}
/** The same passage of the same song prepared here before: its words are known, so the singer is ready at once. */
export function matchVoice(ref: RecipeRef, voices: readonly SavedVoice[], trackId?: number): SavedVoice | null {
  if (ref.start == null) return null
  const at = ref.start
  return voices.find((v) => (trackId == null ? same(v.title, ref.title) : v.track_id === trackId) && Math.abs(v.start - at) < 0.1) ?? null
}
/** The LoRA of that name for that part of ACE Music; one whose part is not known only when none is known to be for it. */
export function matchLora(ref: RecipeRef, loras: readonly AmLora[]): AmLora | null {
  if (!isLoraRef(ref.kind) || !ref.title.trim()) return null
  const kind = LORA_KIND[ref.kind]
  const found = loras.filter((l) => same(loraName(l.name), loraName(ref.title)))
  return found.find((l) => l.kind === kind) ?? found.find((l) => l.kind === null) ?? null
}

/** What was chosen for a reference, by its place in the file. */
export interface RecipePick {
  song?: { id: number; title: string; durationSec: number | null }
  /** The singer's passage as prepared before; without it the passage is prepared after the form is filled. */
  voice?: AmSinger
  lora?: { path: string; name: string }
}

const CLIP_S = 20
/** The passage of the file where the chosen song has one there, else the song's beginning. */
export function passageIn(ref: RecipeRef, durationSec: number | null): { start: number; end: number } {
  const start = ref.start != null && (durationSec == null || ref.start + 3 <= durationSec) ? ref.start : 0
  return { start, end: Math.min(durationSec || Infinity, start + CLIP_S) }
}

/**
 * The take the file is the settings of, for "Repeat with these settings" (useTakes.reuse): the same path into the form,
 * with the same way back. A reference nothing was chosen for is left out.
 */
export function recipeTake(r: Recipe, picks: readonly (RecipePick | undefined)[] = []): Take {
  const params: Record<string, unknown> = { ...r.settings }
  if (r.seed != null) params.seed = r.seed
  r.references.forEach((ref, i) => {
    const pick = picks[i]
    if (!pick) return
    if (isLoraRef(ref.kind)) {
      if (pick.lora) params[ref.kind] = { path: pick.lora.path, name: pick.lora.name, scale: ref.scale ?? 1 }
      return
    }
    const song = pick.song
    if (!song) return
    if (ref.kind === 'singer' && pick.voice) {
      const v = pick.voice
      params.voice = { track_id: v.trackId, start: v.start, end: v.end, lyrics: v.lyrics }
      params.voice_title = v.title
    } else if (ref.kind === 'style') {
      params.style_ref = { track_id: song.id, ...passageIn(ref, song.durationSec), slot: ref.slot ?? true, turn: ref.turn ?? false }
      params.style_title = song.title
    } else if (ref.kind === 'cover') Object.assign(params, { cover_of: song.id, cover_title: song.title })
    else if (ref.kind === 'remix') Object.assign(params, { remix_of: song.id, remix_title: song.title })
  })
  const style = recipeStyle(r)
  const given = r.notes?.given ? r.notes.abc : ''
  const base = {
    id: 'recipe', status: 'done' as const, createdAt: 0, title: r.title, lyrics: r.lyrics, seed: r.seed,
    durationSec: r.duration, wallSec: null, progress: 100, finalized: true,
  }
  let job: Record<string, unknown>
  if (r.engine === 'yue2') {
    if (given) params.abc = given
    job = { ...base, style, cot: params.cot, precision: params.precision, params }
  } else if (r.engine === 'ace_step') {
    // the words of a take from a description are the model's: the form asks only for the description
    if (!params.sample_mode) params.lyrics = r.lyrics
    job = { ...base, model: params.model, audioFormat: params.audio_format, batchSize: 1, audioUrls: [], dbIds: [], params }
  } else if (r.engine === 'stable_audio') {
    job = { ...base, prompt: String(params.prompt ?? params.caption ?? ''), kind: params.kind, model: params.model, params }
  } else {
    if (given) Object.assign(params, { by_notes: true })
    job = { ...base, caption: String(params.caption ?? ''), params, hasAbc: !!given, ...(given ? { abc: given } : {}) }
  }
  return {
    key: 'recipe', engine: r.engine, title: r.title, style, lyrics: r.lyrics, createdAt: 0, startedAt: null, status: 'done', audioUrl: null, durationSec: r.duration,
    wallSec: null, dbId: null, seed: r.seed, filename: null, progress: null, error: null, failure: null, stage: null, params, pending: 1, job: job as unknown as Take['job'],
  }
}
