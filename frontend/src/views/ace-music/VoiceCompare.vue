<script setup lang="ts">
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { trackAudioUrl } from '../../api/tracks'
import { useVoiceChangeStore } from '../../stores/voiceChange'
import { useVersions } from '../../composables/useVersions'
import { formatClock } from '../../composables/formatCreated'
import ChangeSeg from './ChangeSeg.vue'
import ChangeWave from './ChangeWave.vue'
import PauseIcon from '../../components/shared/icons/PauseIcon.vue'
import PlayIcon from '../../components/shared/icons/PlayIcon.vue'

/** The song with the new voice next to the one it was made of, switched at the same place. */
const { t } = useI18n()
const store = useVoiceChangeStore()
const list = computed(() => [store.result, store.original].filter((x) => x != null).map((x) => ({
  id: x.id, src: x.audio_url || trackAudioUrl(x.id), original: x === store.original, durationSec: x.duration_ms ? x.duration_ms / 1000 : null,
})))
/** Only the voice differs: a place of one is the same place of the other. */
const SAME = { kind: 'variation', from: 0, oldTo: 0, newTo: 0 } as const
const { active, playing, time, toggle, pick, seek, pause } = useVersions(() => list.value, () => SAME)
defineExpose({ pause })
const lengths = ref<Record<number, number>>({})
const shown = computed(() => list.value[active.value] ?? null)
const duration = computed(() => (shown.value ? shown.value.durationSec ?? lengths.value[shown.value.id] ?? 0 : 0))
function onMeta(e: Event, id: number): void {
  const sec = (e.target as HTMLAudioElement).duration
  if (Number.isFinite(sec)) lengths.value[id] = sec
}
const items = computed(() => list.value.map((x, i) => ({ value: i, label: t(x.original ? 'aceMusic.voice.old' : 'aceMusic.voice.new') })))
</script>

<template>
  <div>
    <template v-for="v in list" :key="v.id"><audio v-if="v.durationSec == null" :src="v.src" preload="metadata" class="hidden" @loadedmetadata="onMeta($event, v.id)"></audio></template>
    <div class="mb-3.5 flex flex-wrap items-center gap-x-3 gap-y-2">
      <button
        type="button" data-autofocus class="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-border text-text hover:border-accent1 focus-visible:outline-2 focus-visible:outline-accent1"
        :title="t(playing ? 'aceMusic.change.compare.pause' : 'aceMusic.change.compare.play')" :aria-label="t(playing ? 'aceMusic.change.compare.pause' : 'aceMusic.change.compare.play')" @click="toggle"
      ><PauseIcon v-if="playing" class="h-4 w-4" /><PlayIcon v-else class="ms-0.5 h-4 w-4" /></button>
      <ChangeSeg v-if="list.length > 1" :model-value="active" :items="items" :label="t('aceMusic.voice.listen')" @update:model-value="pick" />
      <span v-if="list.length > 1" class="text-[12.5px] text-text-dim">{{ t('aceMusic.voice.samePlace') }}</span>
      <span class="ms-auto text-[12.5px] tabular-nums text-text-dim">{{ formatClock(time) }} / {{ formatClock(duration) }}</span>
    </div>
    <p v-if="!store.original" class="mb-3 text-[13px] text-text-dim" role="status">{{ t('aceMusic.voice.gone') }}</p>
    <ChangeWave v-if="shown" :src="shown.src" :duration="duration" mode="all" :from="0" :to="duration" :now="time" low @seek="seek" />
  </div>
</template>
