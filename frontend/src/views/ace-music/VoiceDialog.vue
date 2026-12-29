<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { deleteTrack, trackAudioUrl } from '../../api/tracks'
import type { SavedTrack } from '../../api/tracks'
import { fetchAndComputePeaks } from '../../composables/audioPlayback'
import { formatClock } from '../../composables/formatCreated'
import { useClipAudio } from '../../composables/useClipAudio'
import { useDialogA11y } from '../../composables/useDialogA11y'
import { useStudioJob } from '../../composables/useStudioJob'
import { confirmTrackDeletion } from '../../composables/useTrackUsage'
import { useGenQueueStore } from '../../stores/genQueue'
import { songOf } from '../../stores/songChange'
import { useStudioStore } from '../../stores/studio'
import { useVoiceChangeStore } from '../../stores/voiceChange'
import { guessStart } from '../../utils/singer'
import { MAX_TRACK_S, modelFor, modelName, voiceChangeOf, voicePlace } from '../../utils/studio'
import JobSteps from '../../components/shared/JobSteps.vue'
import StudioTrouble from '../../components/shared/StudioTrouble.vue'
import WordsPanel from '../../components/shared/WordsPanel.vue'
import PauseIcon from '../../components/shared/icons/PauseIcon.vue'
import PlayIcon from '../../components/shared/icons/PlayIcon.vue'
import ChangeSeg from './ChangeSeg.vue'
import ChangeWave from './ChangeWave.vue'
import VoiceCompare from './VoiceCompare.vue'
import VoicePicker from './VoicePicker.vue'
import VoiceRecorder from './VoiceRecorder.vue'

/**
 * «Change the voice»: whose voice, how high, and the new take next to the old one (stores/voiceChange). It is mounted once,
 * in App: what goes on with the window closed is picked up there after a reload too.
 */
const { t } = useI18n()
const store = useVoiceChangeStore()
const studio = useStudioStore()
const queue = useGenQueueStore()
const { clip, toggle, stop: silence } = useClipAudio()
onMounted(() => { void studio.resume() })

const song = computed(() => store.song)
const { task, going, failed, stopped, block, need, toModels, size, sizeText, busy, run, stop } = useStudioJob('voice_change', () => song.value?.trackId, () => modelFor(studio.info, 'voice_change', store.model)?.id)

const el = ref<HTMLElement | null>(null)
function close(): void { silence(); store.close() }
const { onKeydown } = useDialogA11y(el, () => store.open, close)
watch(() => store.view, () => {
  silence()
  disarm()
  checking.value = false
  // the pressed button may be gone: the focus stays in the window
  void nextTick(() => { if (store.open && el.value && !el.value.contains(document.activeElement)) el.value.focus() })
})
// a song being made keeps the graphics card: the queue is read while the window is open
let holding = false
watch(() => store.open, (on) => {
  if (on && !holding) { holding = true; queue.acquire() } else if (!on && holding) { holding = false; queue.release() }
})
onBeforeUnmount(() => { if (holding) queue.release() })

// ---- the task: where the window goes with it ----
watch(() => task.value?.status, (now) => {
  if (!store.open || (store.view !== 'making' && store.view !== 'pick')) return
  if (now === 'ready') void store.showResult(task.value?.newTrackId ?? null)
  else if (now === 'error' || now === 'cancelled') store.view = 'pick'
  else if (now) store.view = 'making'
})

const src = computed(() => (song.value ? trackAudioUrl(song.value.trackId) : ''))
const name = (n: number | null | undefined, text: string): string => (n != null ? t('aceMusic.change.takeName', { name: text || t('create.untitled'), n }) : text || t('create.untitled'))
const songName = computed(() => (song.value ? name(song.value.n, song.value.name) : ''))
const origin = computed(() => (!song.value ? '' : ['editor', 'upload'].includes(song.value.origin) ? t(`libraryPage.origins.${song.value.origin}`) : t(`library.origin.${song.value.origin}`)))
const sub = computed(() => (store.view === 'making' && store.picked ? t('aceMusic.voice.mark', { title: store.picked.title })
  : [origin.value, store.duration ? formatClock(store.duration) : ''].filter(Boolean).join(' · ')))
/** An uploaded file's length is not in the library: read from the audio. */
function onMeta(e: Event): void {
  const sec = (e.target as HTMLAudioElement).duration
  if (Number.isFinite(sec)) store.duration = sec
}
const tooLong = computed(() => store.duration > MAX_TRACK_S)
const cannot = computed(() => (block.value ? t(block.value === 'engine_too_old' ? 'aceMusic.voice.tooOld' : `studio.block.${block.value}`) : ''))

// ---- what may be chosen besides the voice ----
const PITCH = computed(() => ([-12, 0, 12] as const).map((value) => ({ value, label: t(`aceMusic.voice.pitch.${value === 0 ? 'same' : value < 0 ? 'lower' : 'higher'}`) })))
const models = computed(() => (studio.info?.models ?? []).filter((m) => m.kind === 'svc'))
const model = computed(() => modelFor(studio.info, 'voice_change', store.model))
const voiceSrc = computed(() => (store.picked ? trackAudioUrl(store.picked.trackId) : ''))
const voiceLength = ref(0)
watch(voiceSrc, () => { voiceLength.value = store.picked?.durationSec ?? 0 })
const placeText = computed(() => {
  const p = store.place ?? (store.picked?.start != null && store.picked.end != null ? { from: store.picked.start, to: store.picked.end } : null)
  return p ? `${formatClock(p.from)}–${formatClock(p.to)}` : ''
})
function onVoiceMeta(e: Event): void {
  const sec = (e.target as HTMLAudioElement).duration
  if (Number.isFinite(sec)) voiceLength.value = sec
}
/** "Choose the place": a loud passage to start from, then the user's own. */
async function choosePlace(): Promise<void> {
  const voice = store.picked
  if (!voice || !voiceLength.value) return
  let from = voice.start ?? 0
  const length = voiceLength.value
  if (voice.start == null) from = guessStart(await fetchAndComputePeaks(voiceSrc.value).catch(() => []), length)
  if (store.picked !== voice) return
  const to = voice.end ?? Math.min(length, from + 20)
  store.place = voicePlace(from, to, { from, to }, length)
}
function movePlace(from: number, to: number): void {
  silence()
  if (store.place) store.place = voicePlace(from, to, store.place, voiceLength.value)
}
const hearPlace = (): void => { if (store.place) toggle('voice-place', voiceSrc.value, store.place.from, store.place.to) }

// ---- the buttons ----
const canGo = computed(() => !!store.picked && !busy.value && !tooLong.value && !block.value)
const mainLabel = computed(() => (need.value.length ? t('aceMusic.voice.goDownload', { size: size.value }) : failed.value ? t('studio.again') : t('aceMusic.voice.go')))
function go(): void {
  const request = store.request()
  if (!canGo.value || !request) return
  silence()
  void run(request)
}
function recorded(x: SavedTrack): void {
  store.pick({ key: `t${x.id}`, trackId: x.id, title: x.title || t('library.untitled'), durationSec: x.duration_ms ? x.duration_ms / 1000 : null, start: null, end: null })
  store.view = 'pick'
}

// ---- the new take ----
const compare = ref<InstanceType<typeof VoiceCompare> | null>(null)
const checking = ref(false)
const resultSong = computed(() => (store.result ? songOf(store.result) : null))
const resultVoice = computed(() => voiceChangeOf(store.result?.params)?.title ?? '')
const armed = ref(false)
let timer: ReturnType<typeof setTimeout> | null = null
function disarm(): void { armed.value = false; if (timer) clearTimeout(timer); timer = null }
onBeforeUnmount(disarm)
/** To the trash, on the second click. */
async function removeNew(): Promise<void> {
  const made = store.result
  if (!made) return
  if (!armed.value) { armed.value = true; timer = setTimeout(disarm, 4000); return }
  disarm()
  if (!(await confirmTrackDeletion([made.id], t))) return
  compare.value?.pause()
  try {
    await deleteTrack(made.id)
  } catch (e) {
    store.error = e instanceof Error ? e.message : String(e)
    return
  }
  await studio.loadTracks()
  studio.madeSeq++
  close()
}
/** "Another voice": the song the new take was made of, once more. */
function again(): void {
  compare.value?.pause()
  const from = store.original
  if (from) store.openFor(from.id === song.value?.trackId ? song.value : songOf(from))
}
const title = computed(() => t(store.view === 'record' ? 'aceMusic.voice.rec.open' : store.view === 'result' && task.value?.status === 'ready' ? 'aceMusic.voice.ready' : store.view === 'result' ? 'aceMusic.voice.compare' : 'aceMusic.voice.title'))

const QUIET = 'inline-flex h-9 items-center justify-center gap-1.5 rounded-lg px-3 text-[13.5px] text-text-dim hover:bg-panel-2 hover:text-text focus-visible:outline-2 focus-visible:outline-accent1 disabled:opacity-45'
const SECOND = 'inline-flex h-9 items-center justify-center rounded-lg border border-border px-3 text-[13.5px] text-text hover:bg-panel-2 focus-visible:outline-2 focus-visible:outline-accent1'
const FILL = 'inline-flex h-9 items-center justify-center rounded-lg bg-accent1-strong px-4 text-[13.5px] font-semibold text-white hover:bg-accent1-strong/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent1 disabled:opacity-45'
const FOOT = 'flex shrink-0 flex-wrap items-center gap-2 border-t border-border px-5 py-3'
const HINT = 'text-[12.5px] leading-normal text-text-dim'
const LABEL = 'text-[13px] font-semibold text-text'
const LINK = 'rounded text-[13px] text-accent1-text underline-offset-2 hover:underline focus-visible:outline-2 focus-visible:outline-accent1'
const WARN = 'mb-3.5 rounded-lg bg-status-queued/10 px-3 py-2 text-[13px] leading-normal text-text'
</script>

<template>
  <Teleport to="body">
    <div v-if="store.open && song" class="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-3 sm:p-4" @mousedown.self="close">
      <audio v-if="!store.duration" :key="src" :src="src" preload="metadata" class="hidden" @loadedmetadata="onMeta"></audio>
      <div
        ref="el" role="dialog" aria-modal="true" aria-labelledby="voice-change-title" tabindex="-1"
        class="flex max-h-[calc(100dvh-2rem)] w-full max-w-[720px] flex-col overflow-hidden rounded-xl border border-border bg-panel shadow-2xl outline-none" @keydown="onKeydown"
      >
        <div class="flex min-h-14 shrink-0 items-center gap-4 border-b border-border pe-3.5 ps-5">
          <h2 id="voice-change-title" class="text-base font-semibold text-text">{{ title }}</h2>
          <button type="button" class="ms-auto flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-text-dim hover:bg-panel-2 hover:text-text focus-visible:outline-2 focus-visible:outline-accent1" :title="t('common.close')" :aria-label="t('common.close')" @click="close"><span aria-hidden="true">✕</span></button>
        </div>

        <VoiceRecorder v-if="store.view === 'record'" @back="store.view = 'pick'" @done="recorded" />

        <template v-else>
          <div class="min-h-0 flex-1 overflow-y-auto px-5 py-4">
            <!-- ===== why not now, and what went wrong ===== -->
            <template v-if="store.view === 'pick'">
              <p v-if="busy" :class="WARN" role="status">{{ t(busy === 'busyTake' ? 'aceMusic.voice.busyTake' : 'studio.trouble.busyOther') }}</p>
              <StudioTrouble v-else-if="failed" class="mb-3.5" :task="failed" :text="t('aceMusic.voice.failed')" />
              <p v-else-if="stopped" class="mb-3.5 rounded-lg bg-panel-2 px-3 py-2 text-[13px] text-text" role="status">{{ t('studio.stopped') }}</p>
            </template>

            <!-- the song -->
            <div class="mb-3.5 flex items-center gap-2.5">
              <button
                v-if="store.view !== 'result'" type="button" class="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-border text-text hover:border-accent1 focus-visible:outline-2 focus-visible:outline-accent1"
                :title="t(clip.key === 'voice-song' ? 'aceMusic.change.stop' : 'aceMusic.change.play')" :aria-label="t(clip.key === 'voice-song' ? 'aceMusic.change.stop' : 'aceMusic.change.play')" @click="toggle('voice-song', src)"
              ><PauseIcon v-if="clip.key === 'voice-song'" class="h-4 w-4" /><PlayIcon v-else class="ms-0.5 h-4 w-4" /></button>
              <span class="min-w-0 flex-1 text-[14px]"><b class="block truncate font-semibold text-text" dir="auto">{{ songName }}</b><small class="block truncate text-[12.5px] tabular-nums text-text-dim">{{ store.view === 'result' ? (resultVoice ? t('aceMusic.voice.mark', { title: resultVoice }) : '') : sub }}</small></span>
            </div>

            <!-- ===== on its way ===== -->
            <template v-if="store.view === 'making' && task">
              <JobSteps :task="task" />
              <p class="mt-3" :class="HINT">{{ t(task.status === 'downloading' ? 'studio.keeps' : 'studio.usually') }} {{ t('studio.canClose') }}</p>
            </template>

            <!-- ===== the new take and the old one ===== -->
            <template v-else-if="store.view === 'result'">
              <p v-if="store.error" class="mb-3 rounded-lg bg-status-failed/10 p-2 text-xs text-status-failed" role="alert">{{ store.error }}</p>
              <template v-if="store.result">
                <VoiceCompare ref="compare" />
                <p v-if="!checking" :class="HINT">{{ t('aceMusic.voice.lessClear') }} <button type="button" :class="LINK" @click="checking = true">{{ t('words.check') }}</button></p>
                <WordsPanel v-else-if="resultSong" :key="resultSong.trackId" class="mt-1" :song="resultSong" auto @leave="close" @close="checking = false" />
              </template>
              <p v-else-if="!store.error" class="py-2 text-[13px] text-text-dim">{{ t('aceMusic.voice.notFound') }}</p>
            </template>

            <!-- ===== not possible here, or with this song ===== -->
            <p v-else-if="cannot || tooLong" :class="WARN" role="status">{{ cannot || t('studio.trouble.tooLong') }}</p>

            <!-- ===== whose voice ===== -->
            <template v-else>
              <VoicePicker :model-value="store.picked" :exclude="song.trackId" @update:model-value="store.pick($event)" @record="store.view = 'record'" @use="go" />
              <div class="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-border pt-3.5">
                <span class="min-w-[14rem] flex-1"><b class="block" :class="LABEL">{{ t('aceMusic.voice.pitch.label') }}</b><small class="block" :class="HINT">{{ t('aceMusic.voice.pitch.hint') }}</small></span>
                <ChangeSeg v-model="store.pitch" :items="PITCH" :label="t('aceMusic.voice.pitch.label')" />
              </div>

              <details v-if="store.picked || models.length > 1" class="mt-3.5">
                <summary class="w-fit cursor-pointer rounded text-[13px] text-text-dim hover:text-text focus-visible:outline-2 focus-visible:outline-accent1">{{ t('aceMusic.change.more') }}</summary>
                <div class="pt-2.5">
                  <template v-if="store.picked">
                    <audio v-if="!voiceLength" :key="voiceSrc" :src="voiceSrc" preload="metadata" class="hidden" @loadedmetadata="onVoiceMeta"></audio>
                    <div class="mb-2 flex flex-wrap items-center gap-x-4 gap-y-2">
                      <span class="min-w-[14rem] flex-1"><b class="block" :class="LABEL">{{ t('aceMusic.voice.place') }}</b><small class="block" :class="HINT">{{ t(placeText ? 'aceMusic.voice.placeOwn' : 'aceMusic.voice.placeAuto') }}</small></span>
                      <button v-if="store.place" type="button" class="inline-flex h-8 items-center gap-2 rounded-lg border border-border px-3 text-[13px] tabular-nums text-text hover:bg-panel-2 focus-visible:outline-2 focus-visible:outline-accent1" @click="hearPlace"><PauseIcon v-if="clip.key === 'voice-place'" class="h-3 w-3" /><PlayIcon v-else class="h-3 w-3" />{{ placeText }}</button>
                      <span v-else-if="placeText" class="text-[13px] tabular-nums text-text">{{ placeText }}</span>
                      <button v-if="store.place" type="button" :class="LINK" @click="silence(); store.place = null">{{ t('aceMusic.voice.placeBack') }}</button>
                      <button v-else type="button" :class="LINK" :disabled="!voiceLength" @click="choosePlace">{{ t('aceMusic.voice.choosePlace') }}</button>
                    </div>
                    <ChangeWave v-if="store.place" :src="voiceSrc" :duration="voiceLength" mode="part" :from="store.place.from" :to="store.place.to" :now="clip.key === 'voice-place' ? clip.time : null" low @range="movePlace" />
                  </template>
                  <fieldset v-if="models.length > 1">
                    <legend class="mb-1" :class="LABEL">{{ t('aceMusic.voice.model') }}</legend>
                    <label v-for="m in models" :key="m.id" class="flex cursor-pointer items-center gap-2.5 rounded-lg px-2 py-1.5 text-[13.5px]" :class="model?.id === m.id ? 'bg-accent1/10' : 'hover:bg-panel-2'">
                      <input type="radio" name="voice-change-model" class="h-4 w-4 shrink-0 accent-accent1" :checked="model?.id === m.id" @change="store.model = m.id" />
                      <span class="min-w-0"><b class="font-medium text-text">{{ modelName(m.id) }}</b> <small class="ms-1 text-[12.5px] text-text-dim">{{ t('studio.license', { license: m.license }) }}</small></span>
                      <small class="ms-auto shrink-0 text-[12.5px] text-text-dim">{{ m.installed ? t('studio.here') : sizeText(m.bytes) }}</small>
                    </label>
                  </fieldset>
                </div>
              </details>

              <template v-if="need.length">
                <p class="mt-4" :class="LABEL">{{ t('studio.once') }}</p>
                <ul>
                  <li v-for="m in need" :key="m.id" class="flex justify-between gap-4 border-b border-border py-2 text-[13.5px] text-text"><span>{{ t(`studio.model.${m.kind}`) }}</span><small class="shrink-0 text-[13px] text-text-dim">{{ sizeText(m.bytes) }}</small></li>
                </ul>
              </template>
              <p class="mt-3.5" :class="HINT">{{ t('aceMusic.voice.warn') }}</p>
            </template>
          </div>

          <!-- ===== the buttons ===== -->
          <div v-if="store.view === 'making'" :class="FOOT">
            <button type="button" :class="QUIET" class="-ms-3" @click="stop">{{ t('aceMusic.change.stop') }}</button>
            <span class="flex-1"></span>
            <button type="button" :class="SECOND" @click="close">{{ t(task?.status === 'downloading' ? 'studio.closeWait' : 'aceMusic.voice.closeWait') }}</button>
          </div>
          <div v-else-if="store.view === 'result'" :class="FOOT">
            <button v-if="store.result" type="button" :class="[QUIET, armed ? '!text-status-failed' : '']" class="-ms-3" @click="removeNew" @blur="disarm">{{ t(armed ? 'aceMusic.change.compare.removeAsk' : 'aceMusic.change.compare.remove') }}</button>
            <span class="flex-1"></span>
            <button v-if="store.original" type="button" :class="SECOND" @click="again">{{ t('aceMusic.voice.another') }}</button>
            <button type="button" :class="FILL" @click="close">{{ t('aceMusic.change.compare.done') }}</button>
          </div>
          <div v-else-if="cannot || tooLong" :class="FOOT">
            <span class="flex-1"></span>
            <button type="button" :class="QUIET" @click="close">{{ t('common.close') }}</button>
            <router-link v-if="cannot" to="/models#ace-music" :class="FILL" @click="close">{{ t('aceMusic.singer.openModels') }}</router-link>
          </div>
          <div v-else :class="FOOT">
            <span class="min-w-0 grow basis-full sm:basis-0" :class="HINT">{{ t(need.length && !toModels ? 'aceMusic.voice.byItself' : 'aceMusic.change.newTake') }}</span>
            <button type="button" :class="QUIET" @click="close">{{ t('aceMusic.change.cancel') }}</button>
            <router-link v-if="toModels" to="/models#ace-music" :class="FILL" @click="close">{{ t('aceMusic.singer.openModels') }}</router-link>
            <button v-else type="button" :class="FILL" :disabled="!canGo || going" @click="go">{{ mainLabel }}</button>
          </div>
        </template>
      </div>
    </div>
  </Teleport>
</template>
