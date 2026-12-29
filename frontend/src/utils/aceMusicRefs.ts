// What a new ACE Music song takes from other songs (its singer is utils/singer): the sound, the melody of a cover and how
// it is moved, a LoRA for the sound. The parts without a page: read from a take's params and from the draft, turned into
// a request, and what cannot be taken together.
import { CLIP_MAX_S } from './singer'

const isNum = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v)
const obj = (v: unknown): Record<string, unknown> | null => (v && typeof v === 'object' && !Array.isArray(v) ? v as Record<string, unknown> : null)

// ---- the sound of another song ----
export interface AmStyleRef {
  trackId: number
  /** The track's title; '' when a take did not keep it (looked up then). */
  title: string
  /** Seconds. The engine takes 20 s from the start, or as much as the song has left. */
  start: number
  end: number
  /** Closer to the reference, at the price of words left out more often (the engine's `turn` beside its `slot`). */
  stronger: boolean
}

export const styleEnd = (start: number, duration: number): number => Math.min(duration || Infinity, start + CLIP_MAX_S)

/** A take's saved sound (params.style_ref; its `style` is the description); null when it had none. */
export function styleFromParams(params: Record<string, unknown> | null | undefined): AmStyleRef | null {
  const v = obj(params?.style_ref)
  if (!v || !isNum(v.track_id) || !isNum(v.start) || !isNum(v.end)) return null
  const title = params?.style_title
  return { trackId: v.track_id, title: typeof title === 'string' ? title : '', start: v.start, end: v.end, stronger: v.turn === true }
}
export const styleRequest = (s: AmStyleRef): Record<string, unknown> => ({ track_id: s.trackId, start: s.start, slot: true, turn: s.stronger })

// ---- the melody: a cover, and how it is moved ----
export interface AmCoverOptions {
  /** The voice alone, in octaves (-2..2); the music stays where it is. */
  octaves?: number | null
  /** The whole song, in semitones (-12..12). */
  semitones?: number | null
  /** The new tempo; empty: the track's own. */
  bpm?: number | null
  /** The chords are written anew instead of the track's. */
  newChords?: boolean
}
export const COVER_BPM: [number, number] = [30, 300]

/** The engine's keys of what is set; {} for a cover as the track is. */
export function coverOptionsRequest(o: AmCoverOptions): Record<string, unknown> {
  const out: Record<string, unknown> = {}
  if (isNum(o.octaves) && o.octaves) out.score_octaves = o.octaves
  if (isNum(o.semitones) && o.semitones) out.score_semitones = o.semitones
  if (isNum(o.bpm)) out.score_bpm = o.bpm
  if (o.newChords) out.score_chords = false
  return out
}
/** The cover a take was, with its options; null when it was none. (`bpm` of a cover moves its notes as well.) */
export function coverFromParams(params: Record<string, unknown> | null | undefined): ({ trackId: number; title: string; origin: null } & AmCoverOptions) | null {
  if (!params || !isNum(params.cover_of)) return null
  const n = (v: unknown): number | null => (isNum(v) ? v : null)
  return {
    trackId: params.cover_of, title: typeof params.cover_title === 'string' ? params.cover_title : '', origin: null,
    octaves: n(params.score_octaves), semitones: n(params.score_semitones), bpm: n(params.score_bpm) ?? n(params.bpm), newChords: params.score_chords === false,
  }
}

// ---- both in the form's draft: a string, as the draft keeps only plain values of one type ('' = none) ----
export const refToDraft = (v: object | null): string => (v ? JSON.stringify(v) : '')
function draftObject(text: string): Record<string, unknown> | null {
  try { return obj(JSON.parse(text || 'null')) } catch { return null }
}
export function styleFromDraft(text: string): AmStyleRef | null {
  const v = draftObject(text)
  if (!v || !isNum(v.trackId) || !isNum(v.start) || !isNum(v.end)) return null
  return { trackId: v.trackId, title: typeof v.title === 'string' ? v.title : '', start: v.start, end: v.end, stronger: v.stronger === true }
}
export function coverFromDraft<T extends { trackId: number }>(text: string): T | null {
  const v = draftObject(text)
  return v && isNum(v.trackId) && typeof v.title === 'string' ? v as unknown as T : null
}

// ---- LoRAs: one for the sound (dit_lora), one for the melody and the words (lm_lora) ----
export interface AmDitLora { path: string; scale: number }
export const LORA_SCALE_MAX = 2
/** A path as pasted: Windows' "Copy as path" puts it in quotes. */
export const cleanPath = (raw: string): string => raw.trim().replace(/^"(.*)"$/, '$1').trim()
/** The backend takes a full path only. */
export const isFullPath = (path: string): boolean => /^([a-z]:[\\/]|\\\\|\/)/i.test(path)
export const loraName = (path: string): string => path.replace(/[\\/]+$/, '').split(/[\\/]/).pop()?.replace(/\.safetensors$/i, '') ?? ''
/** The same file: Windows takes either slash and any case. */
export const samePath = (a: string, b: string): boolean => {
  const key = (p: string): string => (/^([a-z]:|\\\\)/i.test(p) ? p.replace(/\//g, '\\').toLowerCase() : p)
  return key(a) === key(b)
}
export function loraFromParams(params: Record<string, unknown> | null | undefined, key: 'dit_lora' | 'lm_lora' = 'dit_lora'): AmDitLora | null {
  const v = obj(params?.[key])
  return v && typeof v.path === 'string' && v.path ? { path: v.path, scale: isNum(v.scale) ? v.scale : 1 } : null
}

// ---- what can be taken together ----
export type AmRole = 'voice' | 'sound' | 'melody'
export interface RoleState {
  /** The form has a singer already, or one is being prepared. */
  singer: boolean
  preparing: boolean
  cover: boolean
  remix: boolean
  /** Ticked in the window for the song picked there. */
  picked: Record<AmRole, boolean>
}
/** Why a thing cannot be taken now (a key of aceMusic.from.block); null when it can. A singer sings only a new melody;
 *  the sound goes with everything. */
export function roleBlock(role: AmRole, s: RoleState): 'preparing' | 'coverFirst' | 'remixFirst' | 'singerFirst' | 'together' | null {
  if (role === 'voice') return s.preparing ? 'preparing' : s.cover ? 'coverFirst' : s.remix ? 'remixFirst' : s.picked.melody ? 'together' : null
  if (role === 'melody') return s.singer || s.preparing ? 'singerFirst' : s.remix ? 'remixFirst' : s.picked.voice ? 'together' : null
  return null
}
