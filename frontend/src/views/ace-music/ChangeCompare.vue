<script setup lang="ts">
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { useSongChangeStore } from '../../stores/songChange'
import { useStudioStore } from '../../stores/studio'
import { useVersions } from '../../composables/useVersions'
import type { Join } from '../../composables/useVersions'
import { formatClock } from '../../composables/formatCreated'
import { spanOf } from '../../utils/songChange'
import ChangeWave from './ChangeWave.vue'
import PauseIcon from '../../components/shared/icons/PauseIcon.vue'
import PlayIcon from '../../components/shared/icons/PlayIcon.vue'

/** The new take next to the original: switched at the same place of the song, the joins to be heard on their own. */
const { t } = useI18n()
const store = useSongChangeStore()
const studio = useStudioStore()

const list = computed(() => [
  ...store.versions.map((v) => ({ ...v, original: false })),
  ...(store.original ? [{ ...store.original, original: true }] : []),
])
/** The versions were made with one request: the first one's says what was changed in all of them. */
const span = computed(() => spanOf(store.versions[0]?.params, store.original?.durationSec))
const { active, playing, time, loop, join, hasEnd, toggle, playJoin, pick, seek, pause } = useVersions(() => list.value, () => span.value)
defineExpose({ pause, active })

/** Lines sung again are checked by themselves: what was heard in the version shown. */
const heard = computed(() => {
  const v = shown.value
  if (!v || v.original) return ''
  if (studio.going('words', v.id)) return t('aceMusic.change.compare.checking')
  const n = studio.counts[v.id]
  if (!n?.total) return ''
  return n.bad ? t('aceMusic.change.compare.heardBad', n.bad) : t('aceMusic.change.compare.heardAll')
})

const lengths = ref<Record<number, number>>({})
const shown = computed(() => list.value[active.value] ?? null)
const duration = computed(() => (shown.value ? shown.value.durationSec ?? lengths.value[shown.value.id] ?? 0 : 0))
function onMeta(e: Event, id: number): void {
  const sec = (e.target as HTMLAudioElement).duration
  if (Number.isFinite(sec)) lengths.value[id] = sec
}
const labelOf = (i: number): string => (list.value[i].original ? t('aceMusic.change.compare.original')
  : store.versions.length > 1 ? t('aceMusic.change.compare.nowN', { n: i + 1 }) : t('aceMusic.change.compare.now'))
/** Where the change is in the version shown: a cut is a place in the new one and a part in the original. */
const lit = computed(() => {
  const s = span.value
  if (!s || s.kind === 'variation' || s.kind === 'bars') return null
  return { from: s.from, to: (shown.value?.original ? s.oldTo : s.newTo) ?? duration.value }
})
const said = computed(() => {
  const s = span.value
  if (!s) return ''
  const to = s.kind === 'insert' ? s.newTo : s.oldTo
  return t(`aceMusic.change.compare.said.${s.kind}`, { from: formatClock(s.from), to: formatClock(to) })
})
const joins = computed<{ which: Join; label: string }[]>(() => {
  const s = span.value
  if (!s || s.kind === 'variation' || s.kind === 'bars') return []
  if (s.kind === 'cut' || s.kind === 'end') return [{ which: 'start', label: t('aceMusic.change.compare.join') }]
  return [{ which: 'start', label: t('aceMusic.change.compare.joinStart') }, ...(hasEnd.value ? [{ which: 'end' as const, label: t('aceMusic.change.compare.joinEnd') }] : [])]
})
const BTN = 'inline-flex h-8 shrink-0 items-center gap-2 rounded-lg border border-border px-3 text-[13px] text-text hover:bg-panel-2 focus-visible:outline-2 focus-visible:outline-accent1'
</script>

<template>
  <div>
    <template v-for="v in list" :key="v.id"><audio v-if="v.durationSec == null" :src="v.src" preload="metadata" class="hidden" @loadedmetadata="onMeta($event, v.id)"></audio></template>
    <div class="mb-3.5 flex flex-wrap items-center gap-x-3 gap-y-2">
      <button
        type="button" data-autofocus class="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-border text-text hover:border-accent1 focus-visible:outline-2 focus-visible:outline-accent1"
        :title="t(playing ? 'aceMusic.change.compare.pause' : 'aceMusic.change.compare.play')" :aria-label="t(playing ? 'aceMusic.change.compare.pause' : 'aceMusic.change.compare.play')" @click="toggle"
      ><PauseIcon v-if="playing" class="h-4 w-4" /><PlayIcon v-else class="ms-0.5 h-4 w-4" /></button>
      <span v-if="list.length > 1" class="inline-flex shrink-0 overflow-hidden rounded-lg border border-border" role="group" :aria-label="t('aceMusic.change.compare.titlePlain')">
        <button
          v-for="(v, i) in list" :key="v.id" type="button" :aria-pressed="active === i" class="px-3 py-1.5 text-[13px] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent1"
          :class="active === i ? 'bg-accent1/20 font-medium text-text' : 'text-text-dim hover:text-text'" @click="pick(i)"
        >{{ labelOf(i) }}</button>
      </span>
      <span v-if="store.original" class="text-[12.5px] text-text-dim">{{ t('aceMusic.change.compare.samePlace') }}</span>
      <span class="ms-auto text-[12.5px] tabular-nums text-text-dim">{{ formatClock(time) }} / {{ formatClock(duration) }}</span>
    </div>
    <p v-if="store.originalGone" class="mb-3 text-[13px] text-text-dim" role="status">{{ t('aceMusic.change.compare.gone') }}</p>
    <ChangeWave v-if="shown" :src="shown.src" :duration="duration" :mode="lit ? 'result' : 'all'" :from="lit?.from ?? 0" :to="lit?.to ?? duration" :now="time" low @seek="seek" />
    <div v-if="joins.length" class="mb-3 flex flex-wrap items-center gap-2">
      <button v-for="j in joins" :key="j.which" type="button" :class="BTN" :aria-pressed="playing && join === j.which" @click="playJoin(j.which)">
        <PauseIcon v-if="playing && join === j.which" class="h-3 w-3" /><PlayIcon v-else class="h-3 w-3" />{{ j.label }}
      </button>
      <label class="ms-auto flex cursor-pointer items-center gap-2 text-[13.5px] text-text"><input v-model="loop" type="checkbox" class="h-[15px] w-[15px] accent-accent1" />{{ t('aceMusic.change.compare.loop') }}</label>
    </div>
    <p class="text-[12.5px] leading-normal text-text-dim">{{ said }}</p>
    <p v-if="heard" class="mt-1.5 text-[13px] leading-normal text-text" role="status">{{ heard }}</p>
  </div>
</template>
