<script setup lang="ts">
import { computed, onMounted } from 'vue'
import { useI18n } from 'vue-i18n'
import { useAceMusicStore } from '../../stores/aceMusic'
import { useSingerStore } from '../../stores/singer'
import { useFeaturesStore } from '../../stores/features'
import { useClipAudio } from '../../composables/useClipAudio'
import { formatClock } from '../../composables/formatCreated'
import { trackAudioUrl } from '../../api/tracks'
import type { AmRole } from '../../utils/aceMusicRefs'
import PlayIcon from '../../components/shared/icons/PlayIcon.vue'
import PauseIcon from '../../components/shared/icons/PauseIcon.vue'
import MicIcon from '../../components/shared/icons/MicIcon.vue'
import PlusIcon from '../../components/shared/icons/PlusIcon.vue'

/**
 * Under the style: the voice (whose, or the one ACE Music makes up), and what is taken from other songs. Each has a row
 * with the button that opens its window (SingerDialog); what is taken - the voice, the sound, the melody of a cover - is
 * there to hear, change or take off. A voice on its way says what is happening and leads back to the
 * window. Models that are missing are said in one line, with the Models page.
 */
defineProps<{ disabled?: boolean; flash?: Partial<Record<AmRole, boolean>> }>()
const emit = defineEmits<{ melody: []; dropMelody: [] }>()
const { t } = useI18n()
const am = useAceMusicStore()
const store = useSingerStore()
const features = useFeaturesStore()
const { clip, toggle } = useClipAudio()

const voiceOff = computed(() => (features.features.ace_music_voice === false ? features.features.ace_music_voice_reason ?? 'not_installed' : null))
const soundOff = computed(() => (features.features.ace_music_style === false ? features.features.ace_music_style_reason ?? 'not_installed' : null))
const percent = computed(() => (store.progress != null && store.progress > 0 ? ` · ${Math.round(store.progress * 100)}%` : ''))
const onWay = computed(() => (store.phase === 'preparing' ? `${t('aceMusic.singer.row.preparing')}${percent.value}`
  : t(store.phase === 'error' ? 'aceMusic.singer.row.failed' : 'aceMusic.singer.row.check')))
const span = (s: { start: number; end: number }): string => `${formatClock(s.start)}–${formatClock(s.end)}`

interface Taken { role: AmRole; trackId: number; title: string; sub: string; tip: string; from: number; to: number | null; off: string; change: (() => void) | null; remove: () => void }
const taken = computed<Taken[]>(() => {
  const list: Taken[] = []
  const v = am.singer
  if (v && !store.pending) {
    list.push({
      // the song's name as the library has it now (a track renamed since), else the one kept with the form
      role: 'voice', trackId: v.trackId, title: store.voices.find((x) => x.track_id === v.trackId)?.title || v.title, sub: span(v), tip: v.lyrics, from: v.start, to: v.end,
      off: voiceOff.value ? t(`aceMusic.singer.why.${voiceOff.value}`) : '', change: voiceOff.value ? null : () => store.openChosen(), remove: () => am.removeSinger(),
    })
  }
  const c = am.coverSource
  if (c) {
    list.push({
      role: 'melody', trackId: c.trackId, title: c.title, sub: t('aceMusic.from.coverSub'), tip: t('aceMusic.cover.banner', { title: c.title || t('aceMusic.singer.someSong') }), from: 0, to: null,
      off: '', change: () => emit('melody'), remove: () => emit('dropMelody'),
    })
  }
  const s = am.styleRef
  if (s) {
    list.push({
      role: 'sound', trackId: s.trackId, title: s.title, sub: s.stronger ? `${span(s)} · ${t('aceMusic.from.strongerSub')}` : span(s), tip: '', from: s.start, to: s.end,
      off: soundOff.value ? t(`aceMusic.from.why.${soundOff.value}`) : '', change: soundOff.value ? null : () => store.openSound(), remove: () => am.removeStyleRef(),
    })
  }
  return list
})
const hasVoice = computed(() => taken.value.some((x) => x.role === 'voice'))
const fromSongs = computed(() => taken.value.filter((x) => x.role !== 'voice'))
/** Both are taken: there is nothing more in another song (the sound or the melody is changed in its own row). */
const allTaken = computed(() => fromSongs.value.length === 2)
onMounted(() => { if (am.singer && !store.voices.length) void store.loadVoices() })
const LABEL = 'w-[4.75rem] shrink-0 text-[13px] text-text-dim'
const QUIET = 'inline-flex h-7 shrink-0 items-center gap-1.5 rounded-md px-2 text-[13px] text-text-dim hover:bg-panel-2 hover:text-text focus-visible:outline-2 focus-visible:outline-accent1 disabled:opacity-40'
const ICON = 'flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-text-dim hover:bg-panel-2 hover:text-text focus-visible:outline-2 focus-visible:outline-accent1'
const LINK = 'whitespace-nowrap rounded text-[13px] text-accent1-text underline-offset-2 hover:underline focus-visible:outline-2 focus-visible:outline-accent1'
</script>

<template>
  <div class="shrink-0 border-b border-border" data-singer-row>
    <!-- no voice chosen: ACE Music makes one up -->
    <div v-if="!hasVoice && !store.pending" class="flex min-h-[2.875rem] items-center gap-2 py-1 pe-3 ps-4" :class="{ 'idea-flash': flash?.voice }">
      <span :class="LABEL">{{ t('aceMusic.from.row.voice') }}</span>
      <span class="min-w-0 flex-1 text-[13px] leading-[1.4] text-text-dim">{{ t('aceMusic.voice.made') }}</span>
      <button type="button" :class="QUIET" :disabled="disabled" aria-haspopup="dialog" @click="store.openPicker('voice')"><MicIcon class="h-[15px] w-[15px] shrink-0" />{{ t('aceMusic.voice.choose') }}</button>
    </div>
    <!-- a singer on its way: being prepared, to be checked, failed -->
    <div v-if="store.pending && store.draft" class="flex min-h-[2.875rem] items-center gap-2 py-1 pe-3 ps-4">
      <span :class="LABEL">{{ t('aceMusic.from.row.voice') }}</span>
      <span class="min-w-0 flex-1 truncate text-[14px]" role="status"><b class="font-medium text-text">{{ store.draft.title }}</b> <span class="ms-1 text-[13px] tabular-nums" :class="store.phase === 'error' ? 'text-status-failed' : 'text-text-dim'">{{ onWay }}</span></span>
      <button type="button" :class="[QUIET, store.phase === 'ready' && '!text-accent1-text']" aria-haspopup="dialog" @click="store.openWindow()">{{ t(store.phase === 'ready' ? 'aceMusic.singer.row.checkWords' : 'aceMusic.singer.row.open') }}</button>
      <button type="button" :class="QUIET" @click="store.discard()">{{ t('aceMusic.singer.cancel') }}</button>
    </div>
    <!-- what is taken -->
    <div v-for="x in taken" :key="x.role" :class="{ 'idea-flash': flash?.[x.role] }" :data-taken="x.role">
      <div class="flex min-h-[2.875rem] items-center gap-2 py-1 pe-3 ps-4">
        <span :class="LABEL">{{ t(`aceMusic.from.row.${x.role}`) }}</span>
        <button
          type="button" class="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-border text-text hover:border-accent1 focus-visible:outline-2 focus-visible:outline-accent1"
          :title="t(clip.key === `row-${x.role}` ? 'aceMusic.singer.stopClip' : x.to == null ? 'aceMusic.singer.play' : 'aceMusic.singer.playClip')"
          :aria-label="t(clip.key === `row-${x.role}` ? 'aceMusic.singer.stopClip' : x.to == null ? 'aceMusic.singer.play' : 'aceMusic.singer.playClip')"
          @click="toggle(`row-${x.role}`, trackAudioUrl(x.trackId), x.from, x.to)"
        ><PauseIcon v-if="clip.key === `row-${x.role}`" class="h-3.5 w-3.5" /><PlayIcon v-else class="ms-0.5 h-3.5 w-3.5" /></button>
        <span class="flex min-w-0 flex-1 items-baseline gap-2 text-[14px]" :title="x.tip || undefined"><b class="min-w-0 truncate font-medium text-text">{{ x.title || t('aceMusic.singer.someSong') }}</b> <span class="whitespace-nowrap text-[13px] tabular-nums text-text-dim" :class="x.role === 'melody' ? 'min-w-[3.25rem] shrink-[99] truncate' : 'shrink-0'">{{ x.sub }}</span></span>
        <button v-if="x.change" type="button" :class="QUIET" :disabled="disabled" :aria-label="`${t('aceMusic.singer.change')}: ${t(`aceMusic.from.row.${x.role}`)}`" :aria-haspopup="x.role === 'melody' ? undefined : 'dialog'" @click="x.change()">{{ t('aceMusic.singer.change') }}</button>
        <button type="button" :class="ICON" :title="t(`aceMusic.from.remove.${x.role}`)" :aria-label="t(`aceMusic.from.remove.${x.role}`)" @click="x.remove()"><span aria-hidden="true">✕</span></button>
      </div>
      <!-- taken before (a draft, a repeated take), and this install cannot do it -->
      <p v-if="x.off" class="px-4 pb-2 text-[13px] text-text-dim">{{ x.off }} <router-link to="/models#ace-music" :class="LINK">{{ t('aceMusic.singer.openModels') }}</router-link></p>
    </div>
    <div v-if="!allTaken" class="flex min-h-[2.875rem] items-center gap-2 py-1 pe-3 ps-4" :class="{ 'idea-flash': (flash?.sound || flash?.melody) && !fromSongs.length }">
      <template v-if="!fromSongs.length">
        <span :class="LABEL">{{ t('aceMusic.from.label') }}</span>
        <span class="min-w-0 flex-1 text-[13px] leading-[1.4] text-text-dim">{{ t(soundOff ? 'aceMusic.from.onlyMelody' : 'aceMusic.from.none') }} <router-link v-if="soundOff" to="/models#ace-music" :class="LINK">{{ t('aceMusic.singer.openModels') }}</router-link></span>
        <button type="button" :class="QUIET" :disabled="disabled" aria-haspopup="dialog" @click="store.openPicker()"><PlusIcon class="h-[15px] w-[15px] shrink-0" />{{ t('aceMusic.from.take') }}</button>
      </template>
      <button v-else type="button" :class="[QUIET, 'ms-[4.75rem]']" :disabled="disabled" aria-haspopup="dialog" @click="store.openPicker()"><PlusIcon class="h-[15px] w-[15px] shrink-0" />{{ t('aceMusic.from.more') }}</button>
    </div>
  </div>
</template>
