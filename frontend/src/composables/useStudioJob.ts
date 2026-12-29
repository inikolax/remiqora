import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import type { StudioKind, StudioRequest } from '../api/aceMusicStudio'
import { useFeaturesStore } from '../stores/features'
import { useGenQueueStore } from '../stores/genQueue'
import { useStudioStore } from '../stores/studio'
import { bytesOf, modelsNeeded, sizeOf, studioBlock } from '../utils/studio'

/**
 * One of ACE Music's tools for one song, as a window or a panel shows it: whether it can be done here, what is to be
 * downloaded first and how much that is, the task on its way and how it ended. The work itself is stores/studio's.
 */
export function useStudioJob(kind: StudioKind, trackId: () => number | null | undefined, model: () => string | null | undefined = () => null) {
  const { t, locale } = useI18n()
  const store = useStudioStore()
  const features = useFeaturesStore()
  const queue = useGenQueueStore()

  const task = computed(() => store.taskOf(kind, trackId()))
  const going = computed(() => store.going(kind, trackId()))
  const failed = computed(() => (task.value?.status === 'error' ? task.value : null))
  const stopped = computed(() => task.value?.status === 'cancelled')
  const block = computed(() => studioBlock(features.features, kind))
  const need = computed(() => modelsNeeded(store.info, kind, model()))
  /** Something is missing and cannot be downloaded from here: the Models page it is. */
  const toModels = computed(() => (need.value.length > 0 && !store.canDownload(need.value)) || (!store.info?.models.length && ['model_missing', 'separator_missing'].includes(features.features[`ace_music_${kind}_reason`] ?? '')))
  const sizeText = (bytes: number): string => { const { n, unit } = sizeOf(bytes); return t(`studio.size.${unit}`, { n: n.toLocaleString(locale.value) }) }
  const size = computed(() => sizeText(bytesOf(need.value)))
  /** The graphics card is taken: a song is being made, or another of these tasks goes. */
  const busy = computed<'busyTake' | 'busyOther' | null>(() => (going.value ? null
    : queue.jobs.some((j) => j.status === 'running') ? 'busyTake' : store.busyWithOther(kind, trackId()) ? 'busyOther' : null))

  const run = (request: StudioRequest, list = need.value): Promise<void> => store.start(kind, request, list)
  const stop = (): Promise<void> => { const id = trackId(); return id == null ? Promise.resolve() : store.stop(kind, id) }
  const clear = (): void => { const id = trackId(); if (id != null) store.clear(kind, id) }
  return { task, going, failed, stopped, block, need, toModels, size, sizeText, busy, run, stop, clear }
}
