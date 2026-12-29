<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { storeToRefs } from 'pinia'
import { useAceMusicStore } from '../../stores/aceMusic'
import { useFeaturesStore } from '../../stores/features'
import { useClipAudio } from '../../composables/useClipAudio'
import { trackAbc, trackAudioUrl } from '../../api/tracks'
import { notesFrame } from '../../utils/notesFrame'
import { keyName, moveKey } from '../../utils/aceMusicPlan'
import InspRow from '../../components/shared/sheet/InspRow.vue'
import InspNumber from '../../components/shared/sheet/InspNumber.vue'
import InspSelect from '../../components/shared/sheet/InspSelect.vue'
import PlayIcon from '../../components/shared/icons/PlayIcon.vue'
import PauseIcon from '../../components/shared/icons/PauseIcon.vue'

/**
 * The cover's track under "Cover of a track", and how its melody is moved: the chords kept or new, the voice alone by
 * octaves, the whole song by semitones, the tempo. The options belong to the cover (stores/aceMusic coverSource).
 * `flash`: the values a reuse has just changed.
 */
defineProps<{ flash?: boolean }>()
const emit = defineEmits<{ cancel: [] }>()
const { t } = useI18n()
const { coverSource: cover } = storeToRefs(useAceMusicStore())
const features = useFeaturesStore()
const { clip, toggle } = useClipAudio()

/** Why the options cannot be used here; null when they can, or on a backend that knows nothing of them. */
const off = computed(() => (features.features.ace_music_cover_options === false ? features.features.ace_music_cover_options_reason ?? 'not_installed' : null))

// the track's own key and tempo, from its notes; a track without notes has them only once they are written down
const own = ref<{ key: string; bpm: number | null }>({ key: '', bpm: null })
watch(() => cover.value?.trackId, async (id) => {
  own.value = { key: '', bpm: null }
  if (id == null) return
  try {
    const f = notesFrame(await trackAbc(id))
    if (cover.value?.trackId === id) own.value = { key: f.key, bpm: f.bpm }
  } catch { /* no notes yet */ }
}, { immediate: true })
const about = computed(() => [own.value.key ? keyName(own.value.key, t) : '', own.value.bpm ? `${Math.round(own.value.bpm)} BPM` : ''].filter(Boolean).join(' · '))

const OCTAVES = [-2, -1, 0, 1, 2]
const octaveOptions = computed(() => OCTAVES.map((n) => ({ value: String(n), label: t(`aceMusic.coverOpts.octave.${n < 0 ? 'm' : 'p'}${Math.abs(n)}`) })))
const semitones = computed(() => cover.value?.semitones || 0)
/** What the song's key becomes ("A minor, as in the track"). */
const keyNow = computed(() => {
  const key = own.value.key && moveKey(own.value.key, semitones.value)
  if (!semitones.value) return key ? t('aceMusic.coverOpts.keySame', { key: keyName(key, t) }) : t('aceMusic.coverOpts.asTrack')
  return key ? t('aceMusic.coverOpts.keyNew', { key: keyName(key, t), was: keyName(own.value.key, t) }) : ''
})
function setSemitones(v: number | null): void {
  if (cover.value) cover.value.semitones = v == null ? null : Math.max(-12, Math.min(12, Math.round(v))) || null
}
const PLAY = 'flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-border text-text hover:border-accent1 focus-visible:outline-2 focus-visible:outline-accent1'
</script>

<template>
  <div v-if="cover" class="space-y-1 rounded-lg border border-border py-2 pe-2.5 ps-5" :class="{ 'idea-flash': flash }">
    <div class="flex items-center gap-2">
      <button
        type="button" :class="PLAY" :title="t(clip.key === 'cover' ? 'aceMusic.singer.stopClip' : 'aceMusic.singer.play')" :aria-label="t(clip.key === 'cover' ? 'aceMusic.singer.stopClip' : 'aceMusic.singer.play')"
        @click="toggle('cover', trackAudioUrl(cover.trackId))"
      ><PauseIcon v-if="clip.key === 'cover'" class="h-3.5 w-3.5" /><PlayIcon v-else class="ms-0.5 h-3.5 w-3.5" /></button>
      <span class="min-w-0 flex-1 text-[13px]"><b class="block truncate font-medium text-text" :title="cover.title">{{ cover.title || t('aceMusic.singer.someSong') }}</b><small v-if="about" class="block text-xs tabular-nums text-text-dim">{{ about }}</small></span>
      <button type="button" class="inline-flex h-7 shrink-0 items-center rounded-md px-2 text-xs text-text-dim hover:bg-panel-2 hover:text-text focus-visible:outline-2 focus-visible:outline-accent1" @click="emit('cancel')">{{ t('aceMusic.cover.cancel') }}</button>
    </div>
    <!-- not here: one line why, never a control that does nothing -->
    <p v-if="off" class="text-xs leading-relaxed text-text-dim">{{ t(`aceMusic.coverOpts.why.${off}`) }} <router-link to="/models#ace-music" class="text-accent1-text underline-offset-2 hover:underline">{{ t('aceMusic.singer.openModels') }}</router-link></p>
    <div v-else-if="features.features.ace_music_cover_options">
      <InspRow :label="t('aceMusic.coverOpts.chords')" title="score_chords" for="am-cover-chords" :changed="!!cover.newChords">
        <InspSelect
          id="am-cover-chords" :value="cover.newChords ? 'new' : 'track'" :label="t('aceMusic.coverOpts.chords')" :changed="!!cover.newChords"
          :options="[{ value: 'track', label: t('aceMusic.coverOpts.asTrack') }, { value: 'new', label: t('aceMusic.coverOpts.chordsNew') }]" @update="(v) => { if (cover) cover.newChords = v === 'new' }"
        />
      </InspRow>
      <InspRow :label="t('aceMusic.coverOpts.voice')" title="score_octaves" for="am-cover-voice" :changed="!!cover.octaves">
        <InspSelect id="am-cover-voice" :value="String(cover.octaves || 0)" :label="t('aceMusic.coverOpts.voice')" :changed="!!cover.octaves" :options="octaveOptions" @update="(v) => { if (cover) cover.octaves = Number(v) || null }" />
        <template #under><p class="-mt-1 pb-1 text-xs text-text-dim">{{ t('aceMusic.coverOpts.voiceSub') }}</p></template>
      </InspRow>
      <InspRow :label="t('aceMusic.coverOpts.song')" title="score_semitones" for="am-cover-song" :changed="!!semitones" was="0" @reset="setSemitones(null)">
        <InspNumber id="am-cover-song" :value="cover.semitones || null" :step="1" :def="0" :min="-12" :max="12" :label="t('aceMusic.coverOpts.song')" :changed="!!semitones" @update="setSemitones" />
        <template #under><p class="-mt-1 pb-1 text-xs text-text-dim" aria-live="polite">{{ keyNow }}</p></template>
      </InspRow>
      <InspRow :label="t('aceMusic.bpm')" title="score_bpm" for="am-cover-bpm" :changed="cover.bpm != null" :was="own.bpm ? String(Math.round(own.bpm)) : undefined" @reset="cover.bpm = null">
        <InspNumber
          id="am-cover-bpm" :value="cover.bpm ?? null" :step="1" :def="own.bpm ? Math.round(own.bpm) : 100" :auto="own.bpm ? String(Math.round(own.bpm)) : t('aceMusic.coverOpts.asTrack')" :min="30" :max="300"
          :label="t('aceMusic.bpm')" :changed="cover.bpm != null" @update="(v) => { if (cover) cover.bpm = v }"
        />
        <template #under><p class="-mt-1 pb-1 text-xs text-text-dim">{{ t('aceMusic.coverOpts.tempoSub') }}</p></template>
      </InspRow>
      <p class="pt-1 text-xs leading-relaxed text-text-dim">{{ t('aceMusic.coverOpts.hint') }}</p>
    </div>
  </div>
</template>
