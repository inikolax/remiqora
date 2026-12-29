<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { useAceMusicStore } from '../../stores/aceMusic'
import { useFeaturesStore } from '../../stores/features'
import { useClipAudio } from '../../composables/useClipAudio'
import { trackAudioUrl } from '../../api/tracks'
import { changeReason, melodyPace, remixBpmOk } from '../../utils/songChange'
import ChangeSeg from './ChangeSeg.vue'
import PauseIcon from '../../components/shared/icons/PauseIcon.vue'
import PlayIcon from '../../components/shared/icons/PlayIcon.vue'

/** The form's «Remix» row: the song whose melody and words get the style of the form, what is kept of it and its tempo
 *  (the store's `remixSource`). Nothing is shown while no song is remixed. */
const { t } = useI18n()
const am = useAceMusicStore()
const features = useFeaturesStore()
const { clip, toggle } = useClipAudio()

const r = computed(() => am.remixSource)
const why = computed(() => (r.value ? changeReason(features.features, 'remix', true) : null))
const keep = computed({ get: () => (r.value?.chords === false ? 'melody' : 'all'), set: (v) => { if (r.value) r.value.chords = v === 'all' } })
function setBpm(e: Event): void {
  const v = (e.target as HTMLInputElement).value
  if (r.value) r.value.bpm = v === '' ? null : Number(v)
}
const pace = computed(() => (r.value ? melodyPace(r.value.bpm, r.value.sourceBpm) : null))
const PLAY = 'flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-border text-text hover:border-accent1 focus-visible:outline-2 focus-visible:outline-accent1'
const HINT = 'text-[12.5px] leading-normal text-text-dim'
const FIELD = 'flex min-h-[42px] flex-wrap items-center justify-between gap-x-4 gap-y-1.5 py-1'
</script>

<template>
  <div v-if="r" class="shrink-0 border-b border-border" data-remix-row>
    <div class="flex min-h-[3.25rem] items-center gap-2 py-1.5 pe-3 ps-4">
      <span class="w-[4.75rem] shrink-0 text-[13px] text-text-dim">{{ t('aceMusic.remix.label') }}</span>
      <button
        type="button" :class="PLAY" :title="t(clip.key === 'remix-row' ? 'aceMusic.change.stop' : 'aceMusic.change.play')" :aria-label="t(clip.key === 'remix-row' ? 'aceMusic.change.stop' : 'aceMusic.change.play')" @click="toggle('remix-row', trackAudioUrl(r.trackId))"
      ><PauseIcon v-if="clip.key === 'remix-row'" class="h-3.5 w-3.5" /><PlayIcon v-else class="ms-0.5 h-3.5 w-3.5" /></button>
      <span class="flex min-w-0 flex-1 flex-wrap items-baseline gap-x-2 text-[14px]"><b class="min-w-0 truncate font-medium text-text" dir="auto">{{ r.title }}</b> <span class="text-[13px] text-text-dim">{{ t('aceMusic.remix.from') }}</span></span>
      <button type="button" class="flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-text-dim hover:bg-panel-2 hover:text-text focus-visible:outline-2 focus-visible:outline-accent1" :title="t('aceMusic.remix.remove')" :aria-label="t('aceMusic.remix.remove')" @click="am.removeRemix()"><span aria-hidden="true">✕</span></button>
    </div>
    <div class="px-4 pb-2.5">
      <p v-if="why" class="text-[13px] text-text">{{ t(`aceMusic.change.why.${why.reason}`) }} <router-link to="/models#ace-music" class="text-accent1-text underline-offset-2 hover:underline">{{ t('aceMusic.change.openModels') }}</router-link></p>
      <template v-else>
        <div :class="FIELD">
          <span class="text-[13.5px] text-text">{{ t('aceMusic.remix.keep') }}<small class="block" :class="HINT">{{ t('aceMusic.remix.keepSub') }}</small></span>
          <ChangeSeg v-model="keep" :label="t('aceMusic.remix.keep')" :items="[{ value: 'all', label: t('aceMusic.remix.keepAll') }, { value: 'melody', label: t('aceMusic.remix.keepMelody') }]" />
        </div>
        <div :class="FIELD">
          <label for="remix-bpm" class="text-[13.5px] text-text">{{ t('aceMusic.remix.tempo') }}<small class="block" :class="HINT">{{ t('aceMusic.remix.tempoSub') }}</small></label>
          <span class="flex items-center gap-2 text-[13px] text-text-dim">
            <input id="remix-bpm" type="number" min="30" max="300" step="1" :value="r.bpm ?? ''" :aria-invalid="!remixBpmOk(r.bpm)" class="h-8 w-20 rounded-lg border border-border bg-panel-2 px-2 text-[13px] tabular-nums text-text focus:border-accent1 focus:outline-1 focus:outline-accent1" @input="setBpm" /> BPM
            <span :class="HINT">{{ r.sourceBpm ? t('aceMusic.remix.was', { n: r.sourceBpm }) : t('aceMusic.remix.asIs') }}</span>
          </span>
        </div>
        <p v-if="!remixBpmOk(r.bpm)" class="text-[12.5px] text-status-failed" role="alert">{{ t('aceMusic.remix.badTempo') }}</p>
        <p v-else-if="pace != null" :class="HINT">{{ t(pace < (r.bpm ?? 0) ? 'aceMusic.remix.half' : 'aceMusic.remix.double', { n: pace }) }}</p>
        <p v-if="!r.hasNotes" :class="HINT">
          {{ t(features.has('yue2') ? 'aceMusic.remix.noNotes' : 'aceMusic.remix.noModel') }}
          <router-link v-if="!features.has('yue2')" to="/models" class="text-accent1-text underline-offset-2 hover:underline">{{ t('aceMusic.change.openModels') }}</router-link>
        </p>
      </template>
    </div>
  </div>
</template>
