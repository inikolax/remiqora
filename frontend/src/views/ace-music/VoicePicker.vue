<script setup lang="ts">
import { computed, onMounted, ref, useId } from 'vue'
import { useI18n } from 'vue-i18n'
import { listTracks, trackAudioUrl, uploadTrack } from '../../api/tracks'
import type { SavedTrack } from '../../api/tracks'
import { useClipAudio } from '../../composables/useClipAudio'
import { formatClock } from '../../composables/formatCreated'
import { useSingerStore } from '../../stores/singer'
import { isOwnVoice } from '../../utils/studio'
import type { VoicePick } from '../../utils/studio'
import MicIcon from '../../components/shared/icons/MicIcon.vue'
import PauseIcon from '../../components/shared/icons/PauseIcon.vue'
import PlayIcon from '../../components/shared/icons/PlayIcon.vue'
import SearchIcon from '../../components/shared/icons/SearchIcon.vue'
import UploadIcon from '../../components/shared/icons/UploadIcon.vue'

/**
 * Whose voice: one list for the window that changes the voice of a song and for the form's own voice. The voices come
 * first (recorded here, taken from a song before), then the library; a file and the microphone add to it.
 * `exclude`: the song itself.
 */
const props = defineProps<{ exclude?: number | null; disabled?: boolean }>()
const picked = defineModel<VoicePick | null>({ required: true })
const emit = defineEmits<{ record: []; use: [] }>()
const { t } = useI18n()
const uid = useId()
const singers = useSingerStore()
const { clip, toggle, stop } = useClipAudio()

const tracks = ref<SavedTrack[]>([])
const loading = ref(true)
const error = ref('')
const query = ref('')
/** Working files of the editor's projects are no songs. */
const isSong = (x: SavedTrack): boolean => !x.params?.frozen_lane && !(x.model === 'editor' && (x.params?.ai_part || x.params?.sfx))
onMounted(async () => {
  void singers.loadVoices()
  try {
    tracks.value = (await listTracks()).filter(isSong)
  } catch (e) {
    error.value = e instanceof Error ? e.message : String(e)
  } finally {
    loading.value = false
  }
})

const pickOf = (x: SavedTrack): VoicePick => ({ key: `t${x.id}`, trackId: x.id, title: x.title || t('library.untitled'), durationSec: x.duration_ms ? x.duration_ms / 1000 : null, start: null, end: null })
interface Row { pick: VoicePick; sub: string }
const rows = computed<Row[]>(() => {
  const words = query.value.trim().toLowerCase()
  const own: Row[] = []
  const songs: Row[] = []
  for (const x of tracks.value) {
    if (x.id === props.exclude) continue
    const pick = pickOf(x)
    const len = pick.durationSec ? formatClock(pick.durationSec) : ''
    if (isOwnVoice(x)) own.push({ pick, sub: [t('aceMusic.voice.recording'), len].filter(Boolean).join(' ') })
    else songs.push({ pick, sub: [t(`library.origin.${x.model}`), len].filter(Boolean).join(' · ') })
  }
  const taken: Row[] = singers.voices.filter((v) => v.track_id !== props.exclude).map((v) => ({
    pick: { key: `v${v.id}`, trackId: v.track_id, title: v.title || t('library.untitled'), durationSec: null, start: v.start, end: v.end },
    sub: t('aceMusic.voice.from', { from: formatClock(v.start), to: formatClock(v.end) }),
  }))
  return [...own, ...taken, ...songs].filter((r) => r.pick.title.toLowerCase().includes(words))
})
const empty = computed(() => !tracks.value.some((x) => x.id !== props.exclude) && !singers.voices.length)

const fileEl = ref<HTMLInputElement | null>(null)
const uploading = ref(false)
async function onFile(e: Event): Promise<void> {
  const input = e.target as HTMLInputElement
  const file = input.files?.[0]
  input.value = ''
  if (!file) return
  uploading.value = true
  error.value = ''
  try {
    const x = await uploadTrack(file)
    query.value = ''
    tracks.value.unshift(x)
    picked.value = pickOf(x)
  } catch (err) {
    error.value = err instanceof Error ? err.message : String(err)
  } finally {
    uploading.value = false
  }
}
function record(): void { stop(); emit('record') }
const SMALL = 'inline-flex h-8 items-center gap-1.5 rounded-lg border border-border px-3 text-[13px] text-text hover:bg-panel-2 focus-visible:outline-2 focus-visible:outline-accent1 disabled:opacity-45'
</script>

<template>
  <div>
    <p :id="uid" class="mb-1.5 text-[13px] font-semibold text-text">{{ t('aceMusic.voice.whose') }}</p>
    <p v-if="error" class="mb-2 rounded-lg bg-status-failed/10 p-2 text-xs text-status-failed" role="alert">{{ error }}</p>
    <p v-if="loading" class="px-2 py-4 text-[13px] text-text-dim">{{ t('common.loading') }}</p>
    <p v-else-if="empty" class="py-3 text-[13px] leading-normal text-text-dim">{{ t('aceMusic.voice.empty') }}</p>
    <template v-else>
      <label class="relative mb-1.5 block">
        <span class="sr-only">{{ t('aceMusic.singer.find') }}</span>
        <SearchIcon class="pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-text-dim" />
        <input v-model="query" type="search" data-autofocus :placeholder="t('aceMusic.singer.find')" class="h-9 w-full rounded-lg border border-border bg-panel-2 pe-3 ps-9 text-[13.5px] text-text placeholder:text-text-dim/80 focus:border-accent1 focus:outline-1 focus:outline-accent1" />
      </label>
      <p v-if="!rows.length" class="px-2 py-4 text-[13px] text-text-dim">{{ t('library.noMatches') }}</p>
      <ul v-else class="max-h-[min(15rem,28vh)] overflow-y-auto" role="radiogroup" :aria-labelledby="uid">
        <li v-for="r in rows" :key="r.pick.key" class="flex items-center gap-2.5 rounded-lg px-2 py-1" :class="picked?.key === r.pick.key ? 'bg-accent1/[0.12]' : 'hover:bg-panel-2'">
          <button
            type="button" class="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-border text-text hover:border-accent1 focus-visible:outline-2 focus-visible:outline-accent1"
            :title="t(clip.key === `voice-${r.pick.key}` ? 'aceMusic.singer.stopClip' : 'aceMusic.singer.play')" :aria-label="`${t(clip.key === `voice-${r.pick.key}` ? 'aceMusic.singer.stopClip' : 'aceMusic.singer.play')}: ${r.pick.title}`"
            @click="toggle(`voice-${r.pick.key}`, trackAudioUrl(r.pick.trackId), r.pick.start ?? 0, r.pick.end)"
          ><PauseIcon v-if="clip.key === `voice-${r.pick.key}`" class="h-3.5 w-3.5" /><PlayIcon v-else class="ms-0.5 h-3.5 w-3.5" /></button>
          <label class="flex min-w-0 flex-1 cursor-pointer items-center gap-2.5 py-1 text-[13.5px]" @dblclick="emit('use')">
            <input type="radio" :name="`${uid}-voice`" class="h-4 w-4 shrink-0 accent-accent1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent1" :checked="picked?.key === r.pick.key" :disabled="disabled" @change="picked = r.pick" />
            <b class="min-w-0 truncate font-medium text-text" dir="auto">{{ r.pick.title }}</b><small class="ms-auto shrink-0 text-[12.5px] tabular-nums text-text-dim">{{ r.sub }}</small>
          </label>
        </li>
      </ul>
    </template>
    <div class="mt-2.5 flex flex-wrap gap-2">
      <button type="button" :class="SMALL" :disabled="disabled" @click="record"><MicIcon class="h-4 w-4 text-text-dim" />{{ t('aceMusic.voice.rec.open') }}</button>
      <button type="button" :class="SMALL" :disabled="disabled || uploading" :title="t('aceMusic.singer.fileTip')" @click="fileEl?.click()"><UploadIcon class="h-4 w-4 text-text-dim" />{{ t(uploading ? 'aceMusic.singer.uploading' : 'aceMusic.singer.file') }}</button>
      <input ref="fileEl" type="file" accept="audio/wav,audio/mpeg,audio/flac,.wav,.mp3,.flac" class="hidden" tabindex="-1" @change="onFile" />
    </div>
  </div>
</template>
