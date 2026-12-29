<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, shallowRef, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { uploadTrack } from '../../api/tracks'
import type { SavedTrack } from '../../api/tracks'
import { stopClip } from '../../composables/useClipAudio'
import { useMicRecorder } from '../../composables/useMicRecorder'
import { formatClock } from '../../composables/formatCreated'
import MicIcon from '../../components/shared/icons/MicIcon.vue'

/**
 * «Record your voice»: a view of the voice's windows with its own buttons. What is sung goes to the library as "My voice"
 * and is the chosen voice then. Leaving the view in any way lets the microphone go (useMicRecorder).
 */
const emit = defineEmits<{ back: []; done: [track: SavedTrack] }>()
const { t } = useI18n()
const saveError = ref('')
/** A recording that could not be saved: it is nowhere else, so it is kept until it is saved or another one is made. */
const unsaved = shallowRef<File | null>(null)
const saving = ref(false)
const unsavedUrl = ref('')
watch(unsaved, (file) => {
  if (unsavedUrl.value) URL.revokeObjectURL(unsavedUrl.value)
  unsavedUrl.value = file ? URL.createObjectURL(file) : ''
})
let gone = false
onBeforeUnmount(() => { gone = true; if (unsavedUrl.value) URL.revokeObjectURL(unsavedUrl.value) })
async function keep(file: File, title?: string): Promise<void> {
  if (saving.value) return
  saveError.value = ''
  saving.value = true
  try {
    const track = await uploadTrack(file, title)
    unsaved.value = null
    if (!gone) emit('done', track)
  } catch (e) {
    saveError.value = e instanceof Error ? e.message : String(e)
    mic.drop()
  } finally {
    saving.value = false
  }
}
function keepRecording(file: File): void { unsaved.value = file; void keep(file, t('aceMusic.voice.mine')) }
const mic = useMicRecorder(keepRecording)
const { state, error, seconds, level } = mic
const recording = computed(() => state.value === 'recording' || state.value === 'saving')
function begin(): void { stopClip(); saveError.value = ''; unsaved.value = null; void mic.start() }

const main = ref<HTMLButtonElement | null>(null)
// the main button is another one in every state: the focus goes along
const failed = computed(() => !!unsaved.value && !recording.value && (!!saveError.value || saving.value))
const focus = (): void => { void nextTick(() => main.value?.focus()) }
onMounted(focus)
watch([state, error, failed], focus)

const fileEl = ref<HTMLInputElement | null>(null)
function onFile(e: Event): void {
  const input = e.target as HTMLInputElement
  const file = input.files?.[0]
  input.value = ''
  if (file) void keep(file)
}
const QUIET = 'inline-flex h-9 items-center justify-center gap-1.5 rounded-lg px-3 text-[13.5px] text-text-dim hover:bg-panel-2 hover:text-text focus-visible:outline-2 focus-visible:outline-accent1 disabled:opacity-45'
const SECOND = 'inline-flex h-9 items-center justify-center rounded-lg border border-border px-3 text-[13.5px] text-text hover:bg-panel-2 focus-visible:outline-2 focus-visible:outline-accent1'
const FILL = 'inline-flex h-9 items-center justify-center gap-1.5 rounded-lg bg-accent1-strong px-4 text-[13.5px] font-semibold text-white hover:bg-accent1-strong/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent1 disabled:opacity-45'
</script>

<template>
  <div class="min-h-0 flex-1 overflow-y-auto px-5 py-4 text-[14px] leading-relaxed text-text">
    <p v-if="saveError" class="mb-3 rounded-lg bg-status-failed/10 p-2 text-xs text-status-failed" role="alert">{{ saveError }}<span v-if="failed" class="block text-text">{{ t('aceMusic.voice.rec.kept') }}</span></p>
    <p v-if="error === 'denied'" class="rounded-lg bg-status-queued/10 px-3 py-2 text-[13px]" role="alert">{{ t('aceMusic.voice.rec.denied') }}</p>
    <template v-else>
      <p v-if="error" class="mb-3 rounded-lg bg-status-queued/10 px-3 py-2 text-[13px]" role="alert">{{ t(`aceMusic.voice.rec.${error}`) }}</p>
      <p role="status">{{ t(recording ? 'aceMusic.voice.rec.going' : 'aceMusic.voice.rec.how') }}</p>
      <div v-if="recording" class="my-3 flex items-center gap-3">
        <span class="h-2.5 w-2.5 shrink-0 animate-pulse rounded-full bg-status-failed motion-reduce:animate-none" aria-hidden="true"></span>
        <output class="w-10 text-[15px] tabular-nums" aria-live="off">{{ formatClock(Math.floor(seconds)) }}</output>
        <span class="h-1.5 min-w-0 flex-1 overflow-hidden rounded-full bg-border/70" aria-hidden="true"><span class="block h-full rounded-full bg-accent1" :style="{ width: `${Math.round(Math.sqrt(level) * 100)}%` }"></span></span>
      </div>
      <p class="mt-1.5 text-[12.5px] leading-normal text-text-dim">{{ t('aceMusic.voice.rec.stays') }}</p>
    </template>
  </div>
  <div class="flex shrink-0 flex-wrap items-center gap-2 border-t border-border px-5 py-3">
    <button type="button" :class="QUIET" class="-ms-3" @click="emit('back')">{{ t('aceMusic.voice.back') }}</button>
    <span class="flex-1"></span>
    <template v-if="error === 'denied'">
      <button type="button" :class="SECOND" @click="fileEl?.click()">{{ t('aceMusic.singer.file') }}</button>
      <input ref="fileEl" type="file" accept="audio/wav,audio/mpeg,audio/flac,.wav,.mp3,.flac" class="hidden" tabindex="-1" @change="onFile" />
      <button ref="main" type="button" :class="FILL" @click="begin">{{ t('studio.again') }}</button>
    </template>
    <button v-else-if="recording" ref="main" type="button" :class="FILL" :disabled="state === 'saving'" @click="mic.stop()">{{ t('aceMusic.voice.rec.done') }}</button>
    <template v-else-if="failed">
      <button type="button" :class="QUIET" :disabled="saving" @click="begin">{{ t('aceMusic.voice.rec.anew') }}</button>
      <a :href="unsavedUrl" download="voice.wav" :class="SECOND">{{ t('aceMusic.voice.rec.download') }}</a>
      <button ref="main" type="button" :class="FILL" :disabled="saving" @click="unsaved && keepRecording(unsaved)">{{ t('aceMusic.voice.rec.saveAgain') }}</button>
    </template>
    <button v-else ref="main" type="button" :class="FILL" :disabled="state === 'asking'" @click="begin"><MicIcon class="h-4 w-4" />{{ t('aceMusic.voice.rec.start') }}</button>
  </div>
</template>
