<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { PREP_LOST, clipEnd, useSingerStore } from '../../stores/singer'
import type { PickStep } from '../../stores/singer'
import { useAceMusicStore } from '../../stores/aceMusic'
import { useScoreWorkspace } from '../../stores/scoreWorkspace'
import { useFeaturesStore } from '../../stores/features'
import { listTracks, trackAudioUrl, uploadTrack } from '../../api/tracks'
import type { SavedTrack } from '../../api/tracks'
import type { SavedStyle } from '../../api/aceMusicVoice'
import { useDialogA11y } from '../../composables/useDialogA11y'
import { useClipAudio } from '../../composables/useClipAudio'
import { fetchAndComputePeaks } from '../../composables/audioPlayback'
import { formatClock } from '../../composables/formatCreated'
import { guessStart, singerErrorKey, singerSteps } from '../../utils/singer'
import { styleEnd } from '../../utils/aceMusicRefs'
import type { AmRole } from '../../utils/aceMusicRefs'
import type { VoicePick } from '../../utils/studio'
import SingerWave from './SingerWave.vue'
import VoicePicker from './VoicePicker.vue'
import VoiceRecorder from './VoiceRecorder.vue'
import CheckIcon from '../../components/shared/icons/CheckIcon.vue'
import PauseIcon from '../../components/shared/icons/PauseIcon.vue'
import PianoKeysIcon from '../../components/shared/icons/PianoKeysIcon.vue'
import PlayIcon from '../../components/shared/icons/PlayIcon.vue'
import SearchIcon from '../../components/shared/icons/SearchIcon.vue'
import UploadIcon from '../../components/shared/icons/UploadIcon.vue'
import WaveIcon from '../../components/shared/icons/WaveIcon.vue'

/**
 * Two ways in from the ACE Music form. «Voice»: whose (VoicePicker, the list the window that changes the voice of a song
 * has too, or the microphone). «From a song»: the song (one used before, a library track, or a file, which goes to the
 * library) and what to take from it: the sound, the melody; what cannot go together is said there. Then the sound's passage, and the voice's passage with the words sung in it. The work is stores/singer's, so the window
 * can be closed while the voice is being prepared.
 */
const { t, te } = useI18n()
const store = useSingerStore()
const am = useAceMusicStore()
const ws = useScoreWorkspace()
const features = useFeaturesStore()
const { clip, toggle, stop } = useClipAudio()

const el = ref<HTMLElement | null>(null)
const { onKeydown } = useDialogA11y(el, () => store.open, () => store.close())
onBeforeUnmount(() => { stop(); store.close() })
// another view of the window: the pressed button may be gone, the focus stays in the window
watch(() => [store.step, store.phase], () => {
  stop()
  void nextTick(() => { if (store.open && el.value && !el.value.contains(document.activeElement)) el.value.focus() })
})

const errorText = computed(() => {
  // (a singer on its way that failed says so in its own step and in the form's row)
  if (!store.error || (store.step !== 'clip' && store.pending)) return ''
  if (store.error === PREP_LOST) return t('aceMusic.singer.errors.lost')
  const key = singerErrorKey(store.error)
  return key ? t(`aceMusic.singer.errors.${key}`) : store.error
})

// ---- whose voice ----
const voice = ref<VoicePick | null>(null)
const recording = ref(false)
const picking = computed(() => store.voiceOnly && (store.step === 'song' || (!sound.value && !draftOpen.value)))
watch(recording, () => stop())
/** Why no voice can be taken now: this install lacks something, or the form's melody comes from a song. */
const voiceLack = computed(() => { const lack = lackOf('voice'); return lack ? t(`aceMusic.singer.why.${lack}`) : '' })
const voiceBlock = computed(() => { const block = store.blockOf('voice'); return block ? t(`aceMusic.from.block.${block}`) : '' })
function recorded(x: SavedTrack): void {
  voice.value = { key: `t${x.id}`, trackId: x.id, title: titleOf(x), durationSec: null, start: null, end: null }
  recording.value = false
}
/** One prepared before is taken as it is; another is prepared, and its words are checked. */
function useVoice(): void {
  const v = voice.value
  if (!v || voiceLack.value || voiceBlock.value) return
  stop()
  const saved = v.key.startsWith('v') ? store.voices.find((x) => `v${x.id}` === v.key) : undefined
  if (saved) store.useRecent(saved)
  else void store.pickTrack({ id: v.trackId, title: v.title })
}

// ---- the song, and what is taken from it ----
const RECENT_MAX = 3
const query = ref('')
const picked = ref<number | null>(null)
const tracks = ref<SavedTrack[]>([])
const loading = ref(false)
const listError = ref('')
/** Working files of the editor's projects are no songs. */
const isSong = (trk: SavedTrack): boolean => !trk.params?.frozen_lane && !(trk.model === 'editor' && (trk.params?.ai_part || trk.params?.sfx))
async function loadTracks(): Promise<void> {
  loading.value = !tracks.value.length
  listError.value = ''
  try {
    tracks.value = (await listTracks()).filter(isSong)
  } catch (e) {
    listError.value = e instanceof Error ? e.message : String(e)
  } finally {
    loading.value = false
  }
}
watch(() => store.open && store.step === 'song', (on) => {
  if (!on) return
  query.value = ''
  picked.value = null
  listError.value = ''
  voice.value = null
  recording.value = false
  if (!store.voiceOnly) void loadTracks()
}, { immediate: true })
watch(() => store.open, (on) => { if (!on) stop() })
const titleOf = (x: { title: string }): string => x.title || t('library.untitled')
const matches = (x: { title: string }): boolean => titleOf(x).toLowerCase().includes(query.value.trim().toLowerCase())
const songs = computed(() => tracks.value.filter(matches))
const song = computed(() => tracks.value.find((x) => x.id === picked.value) ?? null)
const span = (v: { start: number; end: number }): string => `${formatClock(v.start)}–${formatClock(v.end)}`
const subOf = (trk: SavedTrack): string => [t(`library.origin.${trk.model}`), trk.duration_ms ? formatClock(trk.duration_ms / 1000) : ''].filter(Boolean).join(' · ')

// what this install lacks for a role ('' = nothing); an older backend knows nothing of it: the role is not offered
const lackOf = (role: AmRole): string => {
  const f = features.features
  if (role === 'voice') return f.ace_music_voice === false ? f.ace_music_voice_reason ?? 'not_installed' : ''
  return role === 'sound' && f.ace_music_style === false ? f.ace_music_style_reason ?? 'not_installed' : ''
}
const ROLE_ICON = { sound: WaveIcon, melody: PianoKeysIcon }
interface RoleRow { role: 'sound' | 'melody'; off: boolean; sub: string }
const roles = computed<RoleRow[]>(() => (['sound', 'melody'] as const)
  .filter((r) => r === 'melody' || features.features.ace_music_style !== undefined)
  .map((role) => {
    const lack = lackOf(role)
    if (lack) return { role, off: true, sub: t(`aceMusic.lack.${lack}`) }
    const block = store.blockOf(role)
    if (block) return { role, off: true, sub: t(`aceMusic.from.block.${block}`) }
    const now = role === 'sound' ? am.styleRef : am.coverSource
    const sub = now ? t('aceMusic.from.replaces', { title: tracks.value.find((x) => x.id === now.trackId)?.title || now.title || t('aceMusic.singer.someSong') }) : t(`aceMusic.from.role.${role}Sub`)
    // the form's notes are not sung with a singer or a cover: they come back when it goes
    return { role, off: false, sub: role !== 'sound' && ws.sung && ws.formAbc.trim() ? `${sub}. ${t('aceMusic.from.notesWait')}` : sub }
  }))
const on = (r: 'sound' | 'melody'): boolean => store.roles[r] && !roles.value.find((x) => x.role === r)?.off
const lacking = computed(() => !!lackOf('sound'))
const noneOn = computed(() => !(['sound', 'melody'] as const).some(on))
const goLabel = computed(() => t(on('melody') && !on('sound') ? 'aceMusic.cover.generate' : 'aceMusic.from.next'))
/** What the choice costs, before it is made. */
const roleHint = computed(() => (on('sound') ? t('aceMusic.from.whole') : t('aceMusic.from.rule')))
function take(): void {
  const trk = song.value
  if (!trk || noneOn.value) return
  stop()
  for (const r of roles.value) if (r.off) store.roles[r.role] = false
  void store.takeSong({ id: trk.id, title: titleOf(trk), origin: trk.model })
}

/** Sounds prepared before: ready at once. (The voices are in the picker.) */
interface Recent { key: string; role: 'sound'; id: number; trackId: number; title: string; start: number; end: number; at: string; use: () => void; forget: () => void }
const recent = computed<Recent[]>(() => {
  const row = (v: SavedStyle): Omit<Recent, 'use' | 'forget'> => ({ key: `sound-${v.id}`, role: 'sound', id: v.id, trackId: v.track_id, title: v.title, start: v.start, end: v.end, at: v.used_at })
  const list: Recent[] = lackOf('sound') ? [] : store.styles.map((v) => ({ ...row(v), use: () => store.useRecentStyle(v), forget: () => void store.forgetStyle(v.id) }))
  return list.filter(matches).sort((a, b) => b.at.localeCompare(a.at)).slice(0, query.value.trim() ? undefined : RECENT_MAX)
})

const fileEl = ref<HTMLInputElement | null>(null)
const uploading = ref(false)
async function onFile(e: Event): Promise<void> {
  const input = e.target as HTMLInputElement
  const file = input.files?.[0]
  input.value = ''
  if (!file) return
  uploading.value = true
  listError.value = ''
  try {
    const trk = await uploadTrack(file)
    query.value = ''
    tracks.value.unshift(trk)
    picked.value = trk.id
  } catch (err) {
    listError.value = err instanceof Error ? err.message : String(err)
  } finally {
    uploading.value = false
  }
}

// ---- the head: what the window does now, and its steps ----
const STEP_NAME = computed<Record<PickStep, string>>(() => ({
  song: t(store.voiceOnly ? 'aceMusic.from.row.voice' : 'aceMusic.from.step.song'),
  sound: t('aceMusic.from.step.clip'),
  clip: t('aceMusic.from.step.words'),
}))
const steps = computed<PickStep[]>(() => {
  if (store.step === 'clip' || store.voiceOnly) return recording.value && picking.value ? [] : ['song', 'clip']
  return store.step === 'song' && on('melody') && !on('sound') ? [] : ['song', 'sound']
})
const heading = computed(() => t(picking.value ? (recording.value ? 'aceMusic.voice.rec.open' : 'aceMusic.voice.choose') : store.step === 'sound' ? 'aceMusic.from.title.sound' : store.step === 'clip' ? 'aceMusic.from.title.voice' : 'aceMusic.from.title.song'))

// ---- the sound's passage ----
const sound = computed(() => (store.step === 'sound' ? store.sound : null))
const soundStart = computed(() => sound.value?.start ?? sound.value?.guess ?? 0)
const soundEnd = computed(() => styleEnd(soundStart.value, duration.value))
/** The loudest place of the song, known once its waveform is read. */
const loudest = ref<number | null>(null)
function takeSound(): void {
  if (!duration.value) return
  stop()
  void store.acceptSound(duration.value)
}

// ---- step 2: the passage and its words ----
const draft = computed(() => store.draft)
const src = computed(() => {
  const x = store.step === 'sound' ? store.sound : draft.value
  return x ? trackAudioUrl(x.trackId) : ''
})
const duration = ref(0)
watch(src, () => { duration.value = 0; loudest.value = null })
function onMeta(e: Event): void {
  const d = (e.target as HTMLAudioElement).duration
  if (!Number.isFinite(d)) return
  duration.value = d
  const snd = store.step === 'sound' ? store.sound : null
  if (snd) {
    const at = src.value
    void fetchAndComputePeaks(at).then((peaks) => {
      if (src.value !== at) return
      loudest.value = guessStart(peaks, d)
      if (store.sound && store.sound.start == null) store.sound.guess = loudest.value
    }).catch(() => undefined)
    return
  }
  // no recogniser (or it failed): a place with a lot of sound is offered to start from
  const at = draft.value
  if (at && !at.base && at.start == null && !at.guess) {
    void fetchAndComputePeaks(src.value).then((peaks) => { if (store.draft === at && at.start == null && !at.words) at.guess = guessStart(peaks, d) }).catch(() => undefined)
  }
}
const preparing = computed(() => store.phase === 'preparing')
const prepSteps = computed(() => singerSteps(store.status, store.recognises))
const end = computed(() => (draft.value ? clipEnd(draft.value, store.shownStart, store.moved, duration.value) : 0))
const clipSub = computed(() => (store.moved ? t('aceMusic.singer.clipOpen') : t('aceMusic.singer.clipLength', { n: Math.round(end.value - store.shownStart) })))
function listen(): void { toggle('singer-clip', src.value, store.shownStart, end.value) }
const words = computed({ get: () => store.words, set: (v: string) => store.setWords(v) })
/** The words are recognised at the new place unless they are typed. */
const recogniseNext = computed(() => store.asr && store.moved && !words.value.trim())
const mainLabel = computed(() => (recogniseNext.value ? t('aceMusic.singer.recognise') : store.moved ? t('aceMusic.singer.prepare') : t('aceMusic.singer.sing')))
const mainOff = computed(() => preparing.value || (!recogniseNext.value && !words.value.trim()))
function main(): void {
  if (mainOff.value) return
  stop()
  if (store.moved) void store.prepare()
  else void store.accept()
}
/** The place is the engine's own already, or there is no recogniser to read the words at another one. */
const canPick = computed(() => store.asr && !(draft.value?.auto && !store.moved))

/** The voice's passage is not what plays behind another step. */
const draftOpen = computed(() => (store.step === 'clip' ? draft.value : null))

const LABEL = 'text-[13px] font-semibold text-text'
const QUIET = 'inline-flex h-9 items-center justify-center gap-1.5 rounded-lg px-3 text-[13.5px] text-text-dim hover:bg-panel-2 hover:text-text focus-visible:outline-2 focus-visible:outline-accent1 disabled:opacity-45'
const FILL = 'inline-flex h-9 items-center justify-center rounded-lg bg-accent1-strong px-4 text-[13.5px] font-semibold text-white hover:bg-accent1-strong/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent1 disabled:opacity-45'
const PLAY = 'flex shrink-0 items-center justify-center rounded-full border border-border text-text hover:border-accent1 focus-visible:outline-2 focus-visible:outline-accent1'
const ROW = 'flex items-center gap-2.5 rounded-lg px-2 py-1'
</script>

<template>
  <Teleport to="body">
    <div v-if="store.open" class="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-3 sm:p-4" @mousedown.self="store.close()">
      <div
        ref="el" role="dialog" aria-modal="true" aria-labelledby="singer-title" tabindex="-1"
        class="flex max-h-[calc(100dvh-2rem)] w-full max-w-[720px] flex-col overflow-hidden rounded-xl border border-border bg-panel shadow-2xl outline-none"
        @keydown="onKeydown"
      >
        <div class="flex min-h-14 shrink-0 items-center gap-4 border-b border-border pe-3.5 ps-5">
          <h2 id="singer-title" class="text-base font-semibold text-text">{{ heading }}</h2>
          <ol v-if="steps.length" class="flex min-w-0 flex-wrap gap-x-4 text-[13px] text-text-dim">
            <li v-for="(s, i) in steps" :key="s" :class="store.step === s && 'font-semibold text-text'" :aria-current="store.step === s ? 'step' : undefined">{{ i + 1 }}. {{ STEP_NAME[s] }}</li>
          </ol>
          <button type="button" class="ms-auto flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-text-dim hover:bg-panel-2 hover:text-text focus-visible:outline-2 focus-visible:outline-accent1" :title="t('common.close')" :aria-label="t('common.close')" @click="store.close()"><span aria-hidden="true">✕</span></button>
        </div>

        <!-- ===== whose voice ===== -->
        <VoiceRecorder v-if="picking && recording" @back="recording = false" @done="recorded" />
        <template v-else-if="picking">
          <div class="min-h-0 flex-1 overflow-y-auto px-5 py-4">
            <p v-if="errorText" class="mb-3 rounded-lg bg-status-failed/10 p-2 text-xs text-status-failed" role="alert">{{ errorText }}</p>
            <p v-if="voiceLack || voiceBlock" class="mb-3.5 rounded-lg bg-status-queued/10 px-3 py-2 text-[13px] leading-normal text-text" role="status">{{ voiceLack || voiceBlock }}
              <router-link v-if="voiceLack" to="/models#ace-music" class="text-accent1-text underline-offset-2 hover:underline" @click="store.close()">{{ t('aceMusic.singer.openModels') }}</router-link>
            </p>
            <VoicePicker v-model="voice" @record="recording = true" @use="useVoice" />
            <p class="mt-3.5 text-[12.5px] leading-normal text-text-dim">{{ t('aceMusic.from.voiceCosts') }} {{ t('aceMusic.from.consent') }}</p>
          </div>
          <div class="flex shrink-0 flex-wrap items-center gap-2 border-t border-border px-5 py-3">
            <span class="flex-1"></span>
            <button type="button" :class="QUIET" @click="store.close()">{{ t('aceMusic.singer.dismiss') }}</button>
            <button type="button" :class="FILL" :disabled="!voice || !!voiceLack || !!voiceBlock" @click="useVoice">{{ t('aceMusic.singer.sing') }}</button>
          </div>
        </template>

        <!-- ===== the song, and what is taken from it ===== -->
        <template v-else-if="store.step === 'song' || (!sound && !draftOpen)">
          <div class="min-h-0 flex-1 overflow-y-auto px-5 py-4">
            <p v-if="errorText || listError" class="mb-3 rounded-lg bg-status-failed/10 p-2 text-xs text-status-failed" role="alert">{{ errorText || listError }}</p>
            <template v-if="recent.length">
              <p :class="LABEL" class="mb-1.5">{{ t('aceMusic.from.recent') }}</p>
              <ul class="mb-3.5">
                <li v-for="v in recent" :key="v.key" :class="ROW" class="group hover:bg-panel-2">
                  <button
                    type="button" :class="PLAY" class="h-7 w-7" :title="t(clip.key === v.key ? 'aceMusic.singer.stopClip' : 'aceMusic.singer.playClip')"
                    :aria-label="`${t(clip.key === v.key ? 'aceMusic.singer.stopClip' : 'aceMusic.singer.playClip')}: ${titleOf(v)}`" @click="toggle(v.key, trackAudioUrl(v.trackId), v.start, v.end)"
                  ><PauseIcon v-if="clip.key === v.key" class="h-3.5 w-3.5" /><PlayIcon v-else class="ms-0.5 h-3.5 w-3.5" /></button>
                  <button type="button" class="flex min-w-0 flex-1 items-baseline gap-2.5 rounded py-1 text-start text-[13.5px] focus-visible:outline-2 focus-visible:outline-accent1" :title="t(`aceMusic.from.recentTip.${v.role}`)" @click="v.use()">
                    <b class="min-w-0 truncate font-medium text-text">{{ titleOf(v) }}</b><small class="ms-auto shrink-0 text-[12.5px] tabular-nums text-text-dim">{{ t(`aceMusic.from.recentAs.${v.role}`) }} · {{ span(v) }}</small>
                  </button>
                  <button
                    type="button" class="flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-text-dim/70 hover:bg-panel hover:text-text focus-visible:outline-2 focus-visible:outline-accent1"
                    :title="t('aceMusic.singer.forget')" :aria-label="`${t('aceMusic.singer.forget')}: ${titleOf(v)}`" @click="v.forget()"
                  ><span class="text-[12px]" aria-hidden="true">✕</span></button>
                </li>
              </ul>
            </template>
            <label class="relative mb-1.5 block">
              <span class="sr-only">{{ t('aceMusic.singer.find') }}</span>
              <SearchIcon class="pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-text-dim" />
              <input v-model="query" type="search" data-autofocus :placeholder="t('aceMusic.singer.find')" class="h-9 w-full rounded-lg border border-border bg-panel-2 pe-3 ps-9 text-[13.5px] text-text placeholder:text-text-dim/80 focus:border-accent1 focus:outline-1 focus:outline-accent1" />
            </label>
            <p v-if="loading" class="px-2 py-4 text-[13px] text-text-dim">{{ t('common.loading') }}</p>
            <p v-else-if="!songs.length" class="px-2 py-4 text-[13px] text-text-dim">{{ t(tracks.length ? 'library.noMatches' : 'aceMusic.singer.emptyLibrary') }}</p>
            <!-- the list scrolls by itself, so what is taken stays in sight under it -->
            <ul v-else class="max-h-[min(13.5rem,20vh)] overflow-y-auto">
              <li v-for="trk in songs" :key="trk.id" :class="[ROW, picked === trk.id ? 'bg-accent1/[0.12]' : 'hover:bg-panel-2']">
                <button
                  type="button" :class="PLAY" class="h-7 w-7" :title="t(clip.key === `trk-${trk.id}` ? 'aceMusic.singer.stopClip' : 'aceMusic.singer.play')"
                  :aria-label="`${t(clip.key === `trk-${trk.id}` ? 'aceMusic.singer.stopClip' : 'aceMusic.singer.play')}: ${titleOf(trk)}`" @click="toggle(`trk-${trk.id}`, trk.audio_url)"
                ><PauseIcon v-if="clip.key === `trk-${trk.id}`" class="h-3.5 w-3.5" /><PlayIcon v-else class="ms-0.5 h-3.5 w-3.5" /></button>
                <button type="button" class="flex min-w-0 flex-1 items-baseline gap-2.5 rounded py-1 text-start text-[13.5px] focus-visible:outline-2 focus-visible:outline-accent1" :aria-pressed="picked === trk.id" @click="picked = trk.id" @dblclick="take">
                  <b class="min-w-0 truncate font-medium text-text">{{ titleOf(trk) }}</b><small class="ms-auto shrink-0 text-[12.5px] tabular-nums text-text-dim">{{ subOf(trk) }}</small>
                </button>
              </li>
            </ul>
            <fieldset class="mt-3.5">
              <legend :class="LABEL" class="mb-1.5">{{ song ? t('aceMusic.from.what', { title: titleOf(song) }) : t('aceMusic.from.whatAny') }}</legend>
              <div class="mb-2 divide-y divide-border rounded-[10px] border border-border">
                <label v-for="r in roles" :key="r.role" class="flex items-center gap-3 px-3 py-2" :class="r.off ? 'cursor-default' : 'cursor-pointer'">
                  <input
                    type="checkbox" class="h-4 w-4 shrink-0 accent-accent1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent1 disabled:opacity-50"
                    :checked="on(r.role)" :disabled="r.off" :aria-describedby="`from-${r.role}-sub`" @change="store.roles[r.role] = ($event.target as HTMLInputElement).checked"
                  />
                  <component :is="ROLE_ICON[r.role]" class="h-[18px] w-[18px] shrink-0 text-text-dim" :class="r.off && 'opacity-50'" />
                  <span class="min-w-0"><b class="block text-[13.5px] font-medium text-text" :class="r.off && 'opacity-50'">{{ t(`aceMusic.from.role.${r.role}`) }}</b><small :id="`from-${r.role}-sub`" class="block text-[12.5px] text-text-dim">{{ r.sub }}</small></span>
                </label>
              </div>
              <p v-if="lacking" class="text-[12.5px] leading-normal text-text-dim">
                <router-link to="/models#ace-music" class="text-accent1-text underline-offset-2 hover:underline" @click="store.close()">{{ t('aceMusic.singer.openModels') }}</router-link>. {{ t('aceMusic.from.coverStays') }}
              </p>
              <p v-else class="text-[12.5px] leading-normal text-text-dim">{{ roleHint }}</p>
            </fieldset>
          </div>
          <div class="flex shrink-0 flex-wrap items-center gap-2 border-t border-border px-5 py-3">
            <button type="button" class="inline-flex h-9 items-center gap-1.5 rounded-lg border border-border px-3 text-[13.5px] text-text hover:bg-panel-2 focus-visible:outline-2 focus-visible:outline-accent1 disabled:opacity-45" :title="t('aceMusic.singer.fileTip')" :disabled="uploading" @click="fileEl?.click()">
              <UploadIcon class="h-4 w-4 text-text-dim" />{{ t(uploading ? 'aceMusic.singer.uploading' : 'aceMusic.singer.file') }}
            </button>
            <input ref="fileEl" type="file" accept="audio/*" class="hidden" tabindex="-1" @change="onFile" />
            <span class="flex-1"></span>
            <button type="button" :class="QUIET" @click="store.close()">{{ t('aceMusic.singer.dismiss') }}</button>
            <button type="button" :class="FILL" :disabled="!song || noneOn || uploading" @click="take">{{ goLabel }}</button>
          </div>
        </template>

        <!-- ===== the sound's passage ===== -->
        <template v-else-if="sound">
          <audio :key="src" :src="src" preload="metadata" class="hidden" @loadedmetadata="onMeta"></audio>
          <div class="min-h-0 flex-1 overflow-y-auto px-5 py-4">
            <div class="mb-2.5 flex items-center gap-2.5">
              <button
                type="button" :class="PLAY" class="h-9 w-9" :title="t(clip.key === 'sound-clip' ? 'aceMusic.singer.stopClip' : 'aceMusic.singer.playClip')"
                :aria-label="t(clip.key === 'sound-clip' ? 'aceMusic.singer.stopClip' : 'aceMusic.singer.playClip')" @click="toggle('sound-clip', src, soundStart, soundEnd)"
              ><PauseIcon v-if="clip.key === 'sound-clip'" class="h-4 w-4" /><PlayIcon v-else class="ms-0.5 h-4 w-4" /></button>
              <span class="min-w-0 flex-1 text-[14px]"><b class="block truncate font-semibold text-text">{{ sound.title || t('aceMusic.singer.someSong') }}</b><small class="block text-[12.5px] text-text-dim">{{ t('aceMusic.from.soundWhole') }}</small></span>
              <button v-if="loudest != null && soundStart !== loudest" type="button" :class="QUIET" @click="stop(); sound.start = loudest">{{ t('aceMusic.from.loudest') }}</button>
            </div>
            <SingerWave :src="src" :duration="duration" :start="soundStart" :end="soundEnd" whole :now="clip.key === 'sound-clip' ? clip.time : null" @start="(s) => { stop(); if (store.sound) store.sound.start = s }" />
            <p class="mb-3 text-[12.5px] leading-normal text-text-dim">{{ t('aceMusic.from.soundHint') }}</p>
            <fieldset>
              <legend :class="LABEL" class="mb-1.5">{{ t('aceMusic.from.strength') }}</legend>
              <label v-for="s in ([false, true] as const)" :key="String(s)" class="flex cursor-pointer gap-2.5 rounded-lg px-2.5 py-2" :class="sound.stronger === s ? 'bg-accent1/10' : 'hover:bg-panel-2'">
                <input type="radio" name="am-sound-strength" class="mt-0.5 h-4 w-4 shrink-0 accent-accent1" :checked="sound.stronger === s" @change="sound.stronger = s" />
                <span><b class="block text-[13px] font-semibold text-text">{{ t(s ? 'aceMusic.from.stronger' : 'aceMusic.from.usual') }}</b><small class="block text-xs text-text-dim">{{ t(s ? 'aceMusic.from.strongerHint' : 'aceMusic.from.usualHint') }}</small></span>
              </label>
            </fieldset>
            <p class="mt-2.5 text-[12.5px] leading-normal text-text-dim">{{ t('aceMusic.from.soundWords') }}</p>
          </div>
          <div class="flex shrink-0 flex-wrap items-center gap-2 border-t border-border px-5 py-3">
            <button type="button" :class="QUIET" class="-ms-3" @click="store.anotherSong()">{{ t('aceMusic.singer.another') }}</button>
            <span class="flex-1"></span>
            <button type="button" :class="QUIET" @click="store.close()">{{ t('aceMusic.singer.dismiss') }}</button>
            <button type="button" :class="FILL" :disabled="!duration" @click="takeSound">{{ t('aceMusic.from.takeSound') }}</button>
          </div>
        </template>

        <!-- ===== the voice's passage and its words ===== -->
        <template v-else-if="draftOpen && draft">
          <!-- the song's length, for the waveform -->
          <audio :key="src" :src="src" preload="metadata" class="hidden" @loadedmetadata="onMeta"></audio>
          <div class="min-h-0 flex-1 overflow-y-auto px-5 py-4">
            <template v-if="preparing">
              <p class="mb-2.5 text-[14px]"><b class="block truncate font-semibold text-text">{{ draft.title }}</b><small v-if="duration" class="text-[12.5px] tabular-nums text-text-dim">{{ formatClock(duration) }}</small></p>
              <ol class="text-[13.5px]" aria-live="polite">
                <li v-for="s in prepSteps" :key="s.step" class="flex gap-2.5 py-1" :class="s.state === 'now' ? 'text-text' : 'text-text-dim'" :aria-current="s.state === 'now' ? 'step' : undefined">
                  <span class="flex h-[21px] w-4 shrink-0 items-center justify-center" aria-hidden="true">
                    <CheckIcon v-if="s.state === 'done'" class="h-3.5 w-3.5 text-status-done" />
                    <span v-else-if="s.state === 'now'" class="h-[13px] w-[13px] animate-spin rounded-full border-2 border-accent1/30 border-t-accent1 motion-reduce:animate-none"></span>
                    <span v-else class="h-1.5 w-1.5 rounded-full bg-text-dim/40"></span>
                  </span>
                  <span>{{ t(`aceMusic.singer.steps.${s.state === 'done' && te(`aceMusic.singer.steps.${s.step}Done`) ? `${s.step}Done` : s.step}`) }}<span v-if="s.state === 'now' && store.progress" class="tabular-nums text-text-dim"> · {{ Math.round(store.progress * 100) }}%</span>
                    <small v-if="s.state === 'now' && s.step === 'vocal'" class="block text-[12.5px] text-text-dim">{{ t('aceMusic.singer.steps.vocalHint') }}</small></span>
                </li>
              </ol>
              <p class="mt-2.5 text-[12.5px] leading-normal text-text-dim">{{ t('aceMusic.singer.canClose') }}</p>
            </template>
            <template v-else>
              <p v-if="errorText" class="mb-3 rounded-lg bg-status-failed/10 p-2 text-xs text-status-failed" role="alert">{{ errorText }}</p>
              <div class="mb-2.5 flex items-center gap-2.5">
                <button
                  type="button" :class="PLAY" class="h-9 w-9" :title="t(clip.key === 'singer-clip' ? 'aceMusic.singer.stopClip' : 'aceMusic.singer.playClip')"
                  :aria-label="t(clip.key === 'singer-clip' ? 'aceMusic.singer.stopClip' : 'aceMusic.singer.playClip')" @click="listen"
                ><PauseIcon v-if="clip.key === 'singer-clip'" class="h-4 w-4" /><PlayIcon v-else class="ms-0.5 h-4 w-4" /></button>
                <span class="min-w-0 flex-1 text-[14px]"><b class="block truncate font-semibold text-text">{{ draft.title || t('aceMusic.singer.someSong') }}</b><small class="block text-[12.5px] tabular-nums text-text-dim">{{ clipSub }}</small></span>
                <button v-if="canPick" type="button" :class="QUIET" @click="store.pickPlace()">{{ t('aceMusic.singer.pickPlace') }}</button>
              </div>
              <SingerWave
                :src="src" :duration="duration" :start="store.shownStart" :end="end" :open="store.moved"
                :now="clip.key === 'singer-clip' ? clip.time : null" @start="(s) => { stop(); store.setStart(s) }"
              />
              <p class="mb-3 text-[12.5px] leading-normal text-text-dim">{{ t('aceMusic.singer.dragHint') }} {{ t('aceMusic.singer.likeness') }}</p>
              <p class="mb-3 text-[12.5px] leading-normal text-text">{{ t('aceMusic.from.consent') }}</p>
              <label for="singer-words" class="mb-1.5 flex gap-2" :class="LABEL">{{ t('aceMusic.singer.words') }} <span v-if="store.asr && !store.moved" class="font-normal text-text-dim">{{ t('aceMusic.singer.editable') }}</span></label>
              <textarea
                id="singer-words" v-model="words" rows="3" maxlength="2000" aria-describedby="singer-words-hint" dir="auto"
                class="mb-1.5 block w-full resize-none rounded-lg border border-border bg-panel-2 px-3 py-2 text-[14px] leading-normal text-text [field-sizing:content] max-h-56 min-h-[5.25rem] placeholder:text-text-dim/80 focus:border-accent1 focus:outline-1 focus:outline-accent1"
                :placeholder="t(store.asr ? 'aceMusic.singer.wordsAgain' : 'aceMusic.singer.wordsOwn')"
              ></textarea>
              <p id="singer-words-hint" class="text-[12.5px] leading-normal text-text-dim">
                <template v-if="store.asr || !store.moved">{{ t('aceMusic.singer.wordsHint') }}</template>
                <template v-else>{{ t('aceMusic.singer.wordsOwnHint') }}</template>
              </p>
              <p v-if="!store.asr" class="mt-1 text-[12.5px] leading-normal text-text-dim">
                <i18n-t keypath="aceMusic.singer.noAsr" tag="span" scope="global"><template #models><router-link to="/models#ace-music" class="text-accent1-text underline-offset-2 hover:underline" @click="store.close()">{{ t('aceMusic.singer.openModels') }}</router-link></template></i18n-t>
              </p>
            </template>
          </div>
          <div class="flex shrink-0 flex-wrap items-center gap-2 border-t border-border px-5 py-3">
            <button v-if="!preparing" type="button" :class="QUIET" class="-ms-3" @click="store.anotherSong()">{{ t('aceMusic.singer.another') }}</button>
            <span class="flex-1"></span>
            <button type="button" :class="QUIET" @click="preparing ? store.cancelPreparing() : store.discard()">{{ t(preparing ? 'aceMusic.singer.cancel' : 'aceMusic.singer.dismiss') }}</button>
            <button type="button" :class="FILL" :disabled="mainOff" @click="main">{{ preparing ? t('aceMusic.singer.sing') : mainLabel }}</button>
          </div>
        </template>
      </div>
    </div>
  </Teleport>
</template>
