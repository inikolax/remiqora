import { apiFetch, apiJson } from './http'

export type MemoryHolder = 'ace_step' | 'yue2' | 'stable_audio' | 'ace_music' | 'demucs' | 'cover' | 'speech' | 'backend' | 'other'

export interface Resources {
  ram: { used: number; total: number } | null
  /** The first NVIDIA card (nvidia-smi); null without one, e.g. on a Mac. */
  vram: { name: string; used: number; total: number; load: number | null; temp: number | null } | null
  /** Who holds the video memory; empty where per-process numbers can't be read. */
  vram_by: { key: MemoryHolder; bytes: number }[]
  /** RAM held by each holder's process tree. */
  ram_by: Partial<Record<MemoryHolder, number>>
}

export function getResources(): Promise<Resources> {
  return apiFetch<Resources>('/api/system/resources')
}

/** Why ACE Music cannot take the singer of a track (features.py ACE_MUSIC_VOICE_REASONS). */
export type AceMusicVoiceReason =
  | 'not_installed' | 'engine_too_old' | 'backend_unsupported' | 'encoder_missing' | 'language_model_missing' | 'separator_missing'

/** Why ACE Music cannot do one of its newer things here (features.py _ACE_MUSIC_REASONS). */
export type AceMusicReason =
  | 'not_installed' | 'engine_too_old' | 'backend_unsupported' | 'encoder_missing' | 'language_model_missing' | 'filter_missing'

/** Why ACE Music's tools for finished songs cannot be used here (features.py ace_music_voice_change, _words, _split). */
export type AceMusicStudioReason = 'not_installed' | 'engine_too_old' | 'audiocpp_missing' | 'separator_missing' | 'model_missing'

/** Which optional parts are installed (backend/app/features.py): a user may leave them out at install. */
export interface Features {
  ace_step: boolean
  yue2: boolean
  yue2_precisions: ('q8_0' | 'q4_0' | 'bf16')[]
  demucs: boolean
  ace_base: boolean
  ace_xl: boolean
  /** YuE2's instrumental adapter is downloaded (the Models page); absent on an older backend. */
  yue2_instrumental?: boolean
  /** The sa3-server environment plus at least one downloaded checkpoint. */
  stable_audio: boolean
  /** ACE Music V1 Flash is installed; absent on an older backend. */
  ace_music?: boolean
  /** ACE Music can sing with a voice like a track's; if not, why, and whether the words of the clip can be recognised
   *  (else they are typed). Absent on an older backend. */
  ace_music_voice?: boolean
  ace_music_voice_reason?: AceMusicVoiceReason | null
  ace_music_voice_asr?: boolean
  /** The other things ACE Music does since 0.4.3, each with why not; absent on an older backend. */
  ace_music_style?: boolean
  ace_music_style_reason?: AceMusicReason | null
  ace_music_cover_options?: boolean
  ace_music_cover_options_reason?: AceMusicReason | null
  ace_music_dit_lora?: boolean
  ace_music_dit_lora_reason?: AceMusicReason | null
  ace_music_hissyfilter?: boolean
  ace_music_hissyfilter_reason?: AceMusicReason | null
  ace_music_plan?: boolean
  ace_music_plan_reason?: AceMusicReason | null
  /** Changing a finished song: a part of it, its sound, a remix, and a track ACE Music did not make (it is encoded
   *  first); if not, why. Absent on an older backend. */
  ace_music_edit?: boolean
  ace_music_edit_reason?: AceMusicReason | null
  ace_music_variation?: boolean
  ace_music_variation_reason?: AceMusicReason | null
  ace_music_remix?: boolean
  ace_music_remix_reason?: AceMusicReason | null
  ace_music_encode?: boolean
  ace_music_encode_reason?: AceMusicReason | null
  /** The tools for finished songs: another voice, the words with their times, a separation (utils/studio). */
  ace_music_voice_change?: boolean
  ace_music_voice_change_reason?: AceMusicStudioReason | null
  ace_music_words?: boolean
  ace_music_words_reason?: AceMusicStudioReason | null
  ace_music_split?: boolean
  ace_music_split_reason?: AceMusicStudioReason | null
  /** What a track can be downloaded as here (it can always be downloaded as it is stored); absent on an older backend. */
  export_formats?: ('mp3' | 'm4a' | 'opus' | 'flac' | 'wav' | 'ogg')[]
  ace_music_lm_lora?: boolean
  ace_music_lm_lora_reason?: AceMusicReason | null
  /** The environment alone: the weights are gated and fetched by the user. */
  stable_audio_env: boolean
  /** Speech from text can be made here; when not, `speech_reason` says why. Absent on an older backend. */
  speech?: boolean
  speech_reason?: 'engine_missing' | 'engine_without_speech' | 'model_missing' | null
  /** Songs made online: switched on and with the user's key. */
  online_music?: boolean
  /** The cover maker (Z-Image Turbo via sd-server) and its weights; absent on an older backend. */
  cover?: boolean
  stable_audio_models: ('medium' | 'small-music' | 'small-sfx' | 'medium-base' | 'small-music-base' | 'small-sfx-base')[]
  /** The system the backend runs on (Python's sys.platform: win32, darwin, linux); absent on an older backend. */
  platform?: string
}

export function getFeatures(): Promise<Features> {
  return apiFetch<Features>('/api/system/features')
}

/** Remiqora's own version and the latest release (backend/app/updates.py). */
export interface AppUpdate {
  current: string | null
  latest: string | null
  newer: boolean
  /** The release's page; only when it is newer. */
  url: string | null
  /** The daily check is on. */
  enabled: boolean
  checked_at: number | null
  /** The last request to GitHub did not work. */
  failed: boolean
}

export const getAppUpdate = () => apiFetch<AppUpdate>('/api/system/update')
export const checkAppUpdate = () => apiFetch<AppUpdate>('/api/system/update/check', { method: 'POST' })
export const setAppUpdateEnabled = (enabled: boolean) => apiJson<AppUpdate>('/api/system/update', { enabled }, 'PUT')
