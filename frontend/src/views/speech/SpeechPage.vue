<script setup lang="ts">
// A text read aloud (Supertonic 3, on the processor): the text, one of the ten built-in voices with a try of it, the
// language, the speed, and the recordings made so far. The work is stores/speech's, so the page may be left.
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import type { SpeechRequest } from '../../api/speech'
import type { SavedTrack } from '../../api/tracks'
import { formatClock, formatCreated } from '../../composables/formatCreated'
import { useFormDraft } from '../../composables/useFormDraft'
import { useEnginesStore } from '../../stores/engines'
import { useFeaturesStore } from '../../stores/features'
import { usePlayerStore } from '../../stores/player'
import type { PlayerTrack } from '../../stores/player'
import { useSpeechStore } from '../../stores/speech'
import { SAMPLE_TEXT, canStopSpeech, otherScript, samplePhrase, speechLanguage, speechPercent, voiceParts } from '../../utils/speech'
import { formatNum } from '../../components/shared/sheet/num'
import PlayIcon from '../../components/shared/icons/PlayIcon.vue'
import PauseIcon from '../../components/shared/icons/PauseIcon.vue'

const PART = 'speech-supertonic'
const { t, locale } = useI18n()
const store = useSpeechStore()
const engines = useEnginesStore()
const features = useFeaturesStore()
const player = usePlayerStore()

// ---- the form; what is typed survives a reload ----
const text = ref('')
const voice = ref('F1')
const language = ref('')
const speed = ref(1.05)
useFormDraft('speech', { text, voice, language, speed })
const info = computed(() => store.info)
watch(info, (i) => {
  if (!i) return
  if (!i.voices.includes(voice.value)) voice.value = i.voices[0] ?? 'F1'
  if (!i.languages.includes(language.value)) language.value = speechLanguage(locale.value, i.languages)
  if (!(speed.value >= i.speed.min && speed.value <= i.speed.max)) speed.value = i.speed.default
}, { immediate: true })

function voiceName(id: string): string {
  const v = voiceParts(id)
  return v ? t(`speech.${v.kind}`, { n: v.n }) : id
}
const voiceGroups = computed(() => (['female', 'male'] as const).map((kind) => ({ kind, ids: (info.value?.voices ?? []).filter((id) => voiceParts(id)?.kind === kind) })).filter((g) => g.ids.length))
const languages = computed(() => {
  const names = new Intl.DisplayNames([locale.value], { type: 'language' })
  return (info.value?.languages ?? []).map((code) => {
    const name = names.of(code) ?? code
    return { code, name: name.charAt(0).toLocaleUpperCase(locale.value) + name.slice(1) }
  }).sort((a, b) => a.name.localeCompare(b.name, locale.value))
})
const wrongLanguage = computed(() => !!language.value && otherScript(text.value, language.value))
const length = computed(() => text.value.trim().length)
const tooLong = computed(() => !!info.value && length.value > info.value.max_text)
const num = (n: number): string => n.toLocaleString(locale.value)

// ---- reading ----
const request = (): SpeechRequest => ({ text: text.value.trim(), voice: voice.value, language: language.value, speed: speed.value })
const canRead = computed(() => !!info.value?.speech && length.value > 0 && !tooLong.value && !store.going)
const readTitle = ref('')
async function read(): Promise<void> {
  if (!canRead.value) return
  store.hush()
  readTitle.value = ''
  const before = store.madeSeq
  await store.read(request())
  if (store.madeSeq !== before) readTitle.value = store.job?.title ?? ''
}
/** The user's own first sentence; while there is none, a short phrase in the languages this page has one for. */
const phrase = computed(() => samplePhrase(text.value) || SAMPLE_TEXT[language.value] || '')
function tryVoice(): void {
  if (phrase.value) void store.tryVoice({ ...request(), text: phrase.value, title: t('speech.sampleTitle', { voice: voiceName(voice.value) }) })
}
onBeforeUnmount(() => store.hush())
const reading = computed(() => store.going && !store.trying)
const step = computed(() => {
  const s = store.job?.status
  return t(`speech.steps.${s === 'running' || s === 'saving' || s === 'starting' ? s : 'queued'}`)
})
const percent = computed(() => (store.job ? speechPercent(store.job) : null))

// ---- what is missing ----
const part = computed(() => engines.state?.engines.speech?.parts?.find((p) => p.id === PART) ?? null)
const loading = computed(() => part.value?.download?.status === 'running')
const otherLoads = computed(() => !!engines.state?.downloading && engines.state.downloading !== PART)
const downloadError = ref(false)
const mb = (bytes: number): string => t('speech.mb', { n: num(Math.round(bytes / 1e6)) })
async function download(stop = false): Promise<void> {
  downloadError.value = false
  try {
    await (stop ? engines.cancel(PART) : engines.download(PART))
  } catch {
    downloadError.value = true
  }
}
watch(() => part.value?.installed, (now, was) => { if (now && was === false) { void store.load(); void features.refresh() } })
onMounted(() => {
  void store.load()
  if (!engines.state) void engines.load()
})

// ---- the recordings ----
const SHOWN = 10
const recordings = computed(() => store.tracks.slice(0, SHOWN))
const toPlayer = (x: SavedTrack): PlayerTrack => ({
  key: `track:${x.id}`, title: x.title, sub: `${t('libraryPage.origins.speech')}, ${formatCreated(new Date(x.created_at).getTime()).label}`,
  src: x.audio_url, durationSec: x.duration_ms ? x.duration_ms / 1000 : null, dbId: x.id, filename: x.filename,
})
const isPlaying = (x: SavedTrack): boolean => player.playing && player.isCurrent(`track:${x.id}`)
function play(x: SavedTrack): void { store.hush(); player.toggle(toPlayer(x), recordings.value.map(toPlayer)) }
const about = (x: SavedTrack): string => [
  typeof x.params.voice === 'string' ? voiceName(x.params.voice) : '',
  x.duration_ms ? formatClock(x.duration_ms / 1000) : '', formatCreated(new Date(x.created_at).getTime()).label,
].filter(Boolean).join(' · ')

const QUIET = 'inline-flex min-h-9 items-center justify-center gap-1.5 rounded-lg border border-border px-3 text-[13px] text-text hover:border-text-dim disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-accent1'
const FIELD = 'w-full min-w-0 rounded-lg border border-border bg-panel-2 px-2.5 py-2 text-sm text-text focus:border-accent1 focus:outline-none'
const LABEL = 'mb-1.5 block text-[13px] font-medium text-text'
</script>

<template>
  <div class="space-y-4">
    <section class="rounded-xl border border-border bg-panel" aria-labelledby="speech-title">
      <header class="border-b border-border px-4 py-3 sm:px-5">
        <h1 id="speech-title" class="text-base font-semibold text-text">{{ t('speech.title') }}</h1>
        <p class="mt-0.5 text-[13px] text-text-dim">{{ t('speech.lead') }}</p>
      </header>

      <p v-if="!info && store.loadError" class="flex flex-wrap items-center gap-3 p-4 text-sm text-text-dim sm:p-5">{{ t('speech.unavailable') }}
        <button type="button" :class="QUIET" @click="store.load()">{{ t('speech.retry') }}</button>
      </p>

      <!-- something is missing: what, and how to get it -->
      <div v-else-if="info && !info.speech" class="space-y-3 p-4 text-sm sm:p-5">
        <p class="text-text">{{ t(`speech.missing.${info.speech_reason ?? 'model_missing'}`) }}</p>
        <template v-if="info.speech_reason === 'model_missing' && part">
          <div v-if="loading && part.download" class="max-w-md">
            <p class="text-[13px] tabular-nums text-text-dim">{{ t('speech.downloading', { done: mb(part.download.done), total: mb(part.download.total || part.bytes) }) }}</p>
            <div class="mt-1.5 h-1 overflow-hidden rounded-full bg-border/70"><div class="h-full rounded-full bg-status-running" :style="{ width: `${Math.min(100, (part.download.done / (part.download.total || part.bytes)) * 100)}%` }"></div></div>
            <div class="mt-3 flex flex-wrap items-center gap-3">
              <button type="button" :class="QUIET" @click="download(true)">{{ t('speech.stop') }}</button>
              <span class="text-xs text-text-dim">{{ t('speech.downloadStopped') }}</span>
            </div>
          </div>
          <template v-else>
            <button type="button" class="accent-gradient rounded-lg px-4 py-2 text-sm font-semibold text-white disabled:opacity-50" :disabled="otherLoads" @click="download()">{{ t('speech.download', { size: mb(part.bytes) }) }}</button>
            <p v-if="otherLoads" class="text-[13px] text-text-dim">{{ t('speech.downloadOther') }}</p>
            <p v-if="downloadError || part.download?.status === 'failed'" class="text-[13px] text-status-failed" role="alert">{{ t('speech.downloadFailed') }}</p>
            <details v-if="part.download?.status === 'failed' && part.download.error" class="text-xs text-text-dim"><summary class="cursor-pointer">{{ t('speech.said') }}</summary><p class="mt-1 break-words whitespace-pre-line">{{ part.download.error }}</p></details>
          </template>
        </template>
        <router-link v-else :to="{ name: 'models', hash: info.speech_reason === 'model_missing' ? '#speech' : '#yue2' }" class="text-accent1-text hover:underline">{{ t('speech.toModels') }}</router-link>
      </div>

      <form v-else-if="info" class="space-y-4 p-4 sm:p-5" @submit.prevent="read">
        <div>
          <div class="flex items-baseline justify-between gap-3">
            <label for="speech-text" :class="LABEL">{{ t('speech.text') }}</label>
            <span class="text-xs tabular-nums" :class="tooLong ? 'text-status-failed' : 'text-text-dim'">{{ t('speech.count', { n: num(length), max: num(info.max_text) }) }}</span>
          </div>
          <textarea id="speech-text" v-model="text" rows="9" :class="FIELD" class="resize-y leading-relaxed" :placeholder="t('speech.placeholder')" :aria-invalid="tooLong || undefined"></textarea>
        </div>

        <div>
          <label for="speech-language" :class="LABEL">{{ t('speech.language') }}</label>
          <select id="speech-language" v-model="language" :class="FIELD" class="max-w-xs"><option v-for="l in languages" :key="l.code" :value="l.code">{{ l.name }}</option></select>
          <p v-if="wrongLanguage" class="mt-1.5 text-[13px] text-status-queued" role="status">{{ t('speech.otherScript') }}</p>
        </div>

        <div>
          <label for="speech-voice" :class="LABEL">{{ t('speech.voice') }}</label>
          <div class="flex flex-wrap items-center gap-2">
            <select id="speech-voice" v-model="voice" :class="FIELD" class="max-w-xs flex-1 basis-40">
              <optgroup v-for="g in voiceGroups" :key="g.kind" :label="t(`speech.${g.kind}s`)"><option v-for="id in g.ids" :key="id" :value="id">{{ voiceName(id) }}</option></optgroup>
            </select>
            <button type="button" :class="QUIET" :disabled="!store.heard && (!phrase || store.going)" aria-describedby="speech-listen-hint" @click="tryVoice">
              <component :is="store.heard ? PauseIcon : PlayIcon" class="h-3.5 w-3.5" />{{ t(store.heard ? 'speech.listenStop' : store.trying ? 'speech.listenMaking' : 'speech.listen') }}
            </button>
          </div>
          <p id="speech-listen-hint" class="mt-1.5 text-xs leading-relaxed text-text-dim">{{ t(phrase ? 'speech.listenHint' : 'speech.listenEmpty') }}</p>
        </div>

        <div class="max-w-xs">
          <div class="flex items-baseline justify-between gap-3">
            <label for="speech-speed" :class="LABEL">{{ t('speech.speed') }}</label>
            <span class="text-[13px] tabular-nums text-text">× {{ formatNum(speed, locale, 2) }}</span>
          </div>
          <input id="speech-speed" v-model.number="speed" type="range" class="w-full" :min="info.speed.min" :max="info.speed.max" step="0.05" />
          <button v-if="Math.abs(speed - info.speed.default) > 0.001" type="button" class="mt-1 text-xs text-accent1-text hover:underline" @click="speed = info.speed.default">{{ t('speech.speedReset') }}</button>
        </div>

        <div class="border-t border-border pt-4">
          <div v-if="reading" role="group" :aria-label="step">
            <div class="flex flex-wrap items-center gap-3">
              <span class="h-3.5 w-3.5 animate-spin rounded-full border-2 border-accent1/30 border-t-accent1 motion-reduce:animate-none" aria-hidden="true"></span>
              <span class="text-sm text-text" role="status">{{ step }}</span>
              <span v-if="store.job && store.job.status === 'running' && store.job.chunks_total > 1" class="text-[13px] tabular-nums text-text-dim">{{ t('speech.part', { n: Math.min(store.job.chunks_done + 1, store.job.chunks_total), total: store.job.chunks_total }) }}</span>
              <button v-if="store.job && canStopSpeech(store.job.status)" type="button" :class="QUIET" class="ms-auto" @click="store.stop()">{{ t('speech.stop') }}</button>
            </div>
            <div v-if="percent != null" class="mt-2 h-1 overflow-hidden rounded-full bg-border/70" role="progressbar" :aria-label="step" aria-valuemin="0" aria-valuemax="100" :aria-valuenow="percent"><div class="h-full rounded-full bg-status-running" :style="{ width: `${percent}%` }"></div></div>
            <p class="mt-2 text-xs text-text-dim">{{ t('speech.leave') }}</p>
          </div>
          <button v-else type="submit" class="accent-gradient w-full rounded-[10px] px-5 py-2.5 text-sm font-semibold text-white disabled:opacity-50 sm:w-auto" :disabled="!canRead">{{ t('speech.go') }}</button>

          <div v-if="store.trouble" class="mt-3 text-[13px]" role="alert">
            <p class="text-status-failed">{{ t(`speech.trouble.${store.trouble.kind}`, { character: store.trouble.character }) }}</p>
            <details v-if="store.trouble.kind === 'other' && store.trouble.raw" class="mt-1 text-xs text-text-dim"><summary class="cursor-pointer">{{ t('speech.said') }}</summary><p class="mt-1 break-words whitespace-pre-line">{{ store.trouble.raw }}</p></details>
          </div>
          <p v-else-if="!store.going && store.job?.status === 'cancelled'" class="mt-3 text-[13px] text-text-dim" role="status">{{ t('speech.stopped') }}</p>
          <p v-else-if="!store.going && readTitle" class="mt-3 text-[13px] text-status-done" role="status">{{ t('speech.ready', { title: readTitle }) }}</p>
        </div>
      </form>

      <p v-if="info" class="border-t border-border px-4 py-3 text-xs leading-relaxed text-text-dim sm:px-5">
        {{ t('speech.licence', { name: info.license.name }) }}
        <a :href="info.license.url" target="_blank" rel="noopener" class="text-accent1-text hover:underline">{{ t('speech.licenceShort', { name: info.license.name }) }}</a>
      </p>
    </section>

    <section v-if="recordings.length" class="rounded-xl border border-border bg-panel" aria-labelledby="speech-recent">
      <header class="flex items-baseline justify-between gap-3 px-4 pt-3 sm:px-5">
        <h2 id="speech-recent" class="text-sm font-semibold text-text">{{ t('speech.recent') }}</h2>
        <router-link :to="{ name: 'library' }" class="text-xs text-accent1-text hover:underline">{{ t('speech.library') }}</router-link>
      </header>
      <ul class="divide-y divide-border/60 px-4 pb-2 sm:px-5">
        <li v-for="x in recordings" :key="x.id" class="flex min-w-0 items-center gap-3 py-2">
          <button type="button" class="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-border text-text hover:border-text-dim focus-visible:outline-2 focus-visible:outline-accent1" :aria-label="isPlaying(x) ? t('speech.pause') : t('speech.play', { title: x.title })" @click="play(x)"><component :is="isPlaying(x) ? PauseIcon : PlayIcon" class="h-3.5 w-3.5" /></button>
          <div class="min-w-0 flex-1"><p class="truncate text-sm text-text" :title="x.title">{{ x.title }}</p><p class="truncate text-xs tabular-nums text-text-dim">{{ about(x) }}</p></div>
        </li>
      </ul>
    </section>
  </div>
</template>
