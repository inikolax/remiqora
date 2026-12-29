<script setup lang="ts">
import { computed, onMounted, ref, useId } from 'vue'
import { useI18n } from 'vue-i18n'
import * as api from '../../api/aceMusicStudio'
import type { StudioModel, TrackSplit } from '../../api/aceMusicStudio'
import { useStudioJob } from '../../composables/useStudioJob'
import { useFeaturesStore } from '../../stores/features'
import { useStudioStore } from '../../stores/studio'
import { SPLIT_MODEL, SPLIT_WANTS, modelName, stemKey, wantOf } from '../../utils/studio'
import type { SplitWant } from '../../utils/studio'
import JobSteps from './JobSteps.vue'
import StudioTrouble from './StudioTrouble.vue'
import WaveformPlayer from './WaveformPlayer.vue'

/**
 * «Split the song» with ACE Music's separation: what to get is asked first, the model behind it is a step deeper. The parts
 * made by each model stay here until they are deleted; the song's own four (the ones the Editor works with) are replaced
 * by them only on the button. `earlier`: the song has those four from before. StemsPanel holds it.
 */
const props = defineProps<{ trackId: number; earlier: boolean; opening: boolean }>()
const emit = defineEmits<{
  /** The parts as a project of the Editor. */
  editor: [parts: { name: string; label: string; url: string }[]]
  /** The app's own separation, which is installed, does what was chosen. */
  own: []
  /** The song's own four parts are other ones now. */
  replaced: []
}>()
const { t, te } = useI18n()
const store = useStudioStore()
const features = useFeaturesStore()
const uid = useId()

const want = ref<SplitWant>('two')
/** Chosen by name in the fold; null: the one that goes with the answer. */
const named = ref<string | null>(null)
const modelId = computed(() => named.value ?? SPLIT_MODEL[want.value])
const { task, going, failed, stopped, block, need, toModels, size, sizeText, busy, run, stop } = useStudioJob('split', () => props.trackId, () => modelId.value)
const models = computed(() => store.info?.models.filter((m) => m.kind === 'sep') ?? [])
const model = computed(() => models.value.find((m) => m.id === modelId.value))
/** Four parts, and only the separation the app had before is here: nothing is to be downloaded for it. */
const viaOwn = computed(() => modelId.value === 'htdemucs' && !!need.value.length && features.has('demucs'))
function choose(x: SplitWant): void { want.value = x; named.value = null }
function chooseModel(m: StudioModel): void { want.value = wantOf(m.stems); named.value = m.id }

const splits = computed(() => [...(store.splits[props.trackId] ?? [])].sort((a, b) => b.created_at.localeCompare(a.created_at)))
const loading = ref(true)
onMounted(async () => {
  await Promise.all([store.loadInfo(), store.loadSplits(props.trackId)])
  loading.value = false
})
/** "Split another way", with parts already here. */
const again = ref(false)
const asking = computed(() => again.value || !splits.value.length || !!failed.value || stopped.value)
const redo = computed(() => splits.value.some((x) => x.model === modelId.value))
function go(): void {
  if (viaOwn.value) { again.value = false; emit('own'); return }
  again.value = false
  void run({ track_id: props.trackId, model: modelId.value, ...(redo.value ? { force: true } : {}) })
}

const nameOf = (stem: string): string => { const x = stemKey(stem); return te(`split.stem.${x}`) ? t(`split.stem.${x}`) : stem }
/** The voice first, what is left over last. */
const placeOf = (stem: string): number => { const i = ['vocals', 'instrumental', 'drums', 'bass'].indexOf(stemKey(stem)); return stemKey(stem) === 'other' ? 9 : i < 0 ? 5 : i }
const partsOf = (x: TrackSplit) => Object.entries(x.stems).map(([name, url]) => ({ name, label: nameOf(name), url })).sort((a, b) => placeOf(a.name) - placeOf(b.name))
function save(parts: { name: string; url: string }[]): void {
  // one after another: the browser drops downloads started in the same moment
  parts.forEach(({ name, url }, i) => setTimeout(() => {
    const a = document.createElement('a')
    a.href = url
    a.download = `${stemKey(name)}_${props.trackId}.flac` // as the server keeps every separation
    a.click()
  }, i * 300))
}
const error = ref('')
const working = ref(false)
async function act(what: () => Promise<unknown>): Promise<void> {
  if (working.value) return
  working.value = true
  error.value = ''
  try { await what() } catch (e) { error.value = e instanceof Error ? e.message : String(e) } finally { working.value = false }
}
function takeNew(x: TrackSplit): void {
  if (!window.confirm(t('split.useAsk'))) return
  void act(async () => { await api.adoptSplit(props.trackId, x.model); emit('replaced') })
}
function remove(x: TrackSplit): void {
  if (window.confirm(t('split.removeAsk', { model: modelName(x.model) }))) void act(() => store.removeSplit(props.trackId, x.model))
}

const HINT = 'text-[12.5px] leading-normal text-text-dim'
const LINK = 'rounded text-[13px] text-accent1-text underline-offset-2 hover:underline focus-visible:outline-2 focus-visible:outline-accent1'
const QUIET = 'inline-flex h-8 items-center justify-center rounded-lg px-3 text-[13px] text-text-dim hover:bg-panel hover:text-text focus-visible:outline-2 focus-visible:outline-accent1 disabled:opacity-45'
const SECOND = 'inline-flex h-8 items-center justify-center rounded-lg border border-border px-3 text-[13px] text-text hover:bg-panel focus-visible:outline-2 focus-visible:outline-accent1 disabled:opacity-45'
const FILL = 'inline-flex h-8 items-center justify-center rounded-lg bg-accent1-strong px-3.5 text-[13px] font-semibold text-white hover:bg-accent1-strong/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent1 disabled:opacity-45'
const WARN = 'rounded-lg bg-status-queued/10 px-3 py-2 text-[13px] leading-normal text-text'
</script>

<template>
  <section class="rounded-lg border border-border bg-panel-2 px-3.5 py-3" :aria-label="t('split.title')">
    <h3 class="mb-2 text-sm font-semibold text-text">{{ t('split.title') }}</h3>
    <p v-if="loading && !going" class="text-[13px] text-text-dim">{{ t('common.loading') }}</p>

    <!-- ===== on its way ===== -->
    <template v-else-if="going && task">
      <JobSteps :task="task" />
      <div class="mt-2 flex flex-wrap items-center gap-2">
        <span class="min-w-0 flex-1" :class="HINT">{{ t(task.status === 'downloading' ? 'studio.keeps' : 'studio.usually') }}</span>
        <button type="button" :class="QUIET" @click="stop">{{ t('aceMusic.change.stop') }}</button>
      </div>
    </template>

    <template v-else>
      <p v-if="error" class="mb-2.5 rounded-lg bg-status-failed/10 p-2 text-xs text-status-failed" role="alert">{{ error }}</p>

      <!-- ===== what to get ===== -->
      <template v-if="asking">
        <StudioTrouble v-if="failed" class="mb-2.5" :task="failed" :text="t('split.failed')" />
        <p v-else-if="stopped" class="mb-2.5 text-[13px] text-text" role="status">{{ t('studio.stopped') }}</p>
        <p v-if="block" class="text-[13px] leading-normal text-text">{{ t(block === 'engine_too_old' ? 'split.tooOld' : `studio.block.${block}`) }}
          <router-link to="/models#ace-music" :class="LINK">{{ t('aceMusic.singer.openModels') }}</router-link></p>
        <template v-else>
          <p v-if="busy" class="mb-2.5" :class="WARN" role="status">{{ t(busy === 'busyTake' ? 'split.busyTake' : 'studio.trouble.busyOther') }}</p>
          <fieldset>
            <legend class="mb-1 text-[13px] font-semibold text-text">{{ t('split.what') }}</legend>
            <label v-for="x in SPLIT_WANTS" :key="x" class="flex cursor-pointer items-start gap-2.5 rounded-lg px-2 py-1.5 text-[13.5px]" :class="want === x ? 'bg-accent1/10' : 'hover:bg-panel'">
              <input type="radio" :name="`${uid}-want`" class="mt-0.5 h-4 w-4 shrink-0 accent-accent1" :checked="want === x" @change="choose(x)" />
              <span class="min-w-0"><b class="block font-medium text-text">{{ t(`split.want.${x}`) }}</b><small class="block" :class="HINT">{{ t(`split.wantSub.${x}`) }}</small></span>
            </label>
          </fieldset>
          <details v-if="models.length" class="mt-2">
            <summary class="w-fit cursor-pointer rounded text-[13px] text-text-dim hover:text-text focus-visible:outline-2 focus-visible:outline-accent1">{{ t('split.with') }}: {{ modelName(modelId) }}</summary>
            <fieldset class="pt-1.5">
              <legend class="sr-only">{{ t('split.with') }}</legend>
              <label v-for="m in models" :key="m.id" class="flex cursor-pointer items-start gap-2.5 rounded-lg px-2 py-1.5 text-[13.5px]" :class="modelId === m.id ? 'bg-accent1/10' : 'hover:bg-panel'">
                <input type="radio" :name="`${uid}-model`" class="mt-0.5 h-4 w-4 shrink-0 accent-accent1" :checked="modelId === m.id" @change="chooseModel(m)" />
                <span class="min-w-0 flex-1"><b class="block font-medium text-text">{{ modelName(m.id) }}</b><small v-if="te(`split.note.${m.id}`)" class="block" :class="HINT">{{ t(`split.note.${m.id}`) }}</small></span>
                <small class="shrink-0 text-[12.5px] text-text-dim">{{ m.installed ? t('studio.here') : sizeText(m.bytes) }}</small>
              </label>
            </fieldset>
          </details>
          <p v-if="model?.noncommercial" class="mt-2.5" :class="WARN">{{ t('split.noncommercial', { model: modelName(model.id) }) }}</p>
          <p v-else-if="model?.unclear" class="mt-2.5" :class="WARN">{{ modelName(model.id) }}: {{ t('split.unclear') }}</p>
          <div class="mt-2.5 flex flex-wrap items-center gap-2">
            <span class="min-w-0 flex-1" :class="HINT">{{ need.length && !viaOwn ? t('studio.once') : '' }}</span>
            <button v-if="again" type="button" :class="QUIET" @click="again = false">{{ t('aceMusic.change.cancel') }}</button>
            <router-link v-if="toModels && !viaOwn" to="/models#ace-music" :class="FILL">{{ t('aceMusic.singer.openModels') }}</router-link>
            <button v-else type="button" :class="FILL" :disabled="!!busy" @click="go">{{ need.length && !viaOwn ? t('split.goDownload', { size }) : t(failed ? 'studio.again' : 'split.go') }}</button>
          </div>
        </template>
      </template>
      <button v-else type="button" :class="SECOND" @click="again = true">{{ t('split.another') }}</button>

      <!-- ===== the parts ===== -->
      <div v-for="x in splits" :key="x.model" class="mt-3 border-t border-border pt-2.5">
        <p class="mb-1.5 text-[13px] text-text-dim"><b class="font-semibold text-text">{{ modelName(x.model) }}</b><template v-if="x.noncommercial"> · {{ t('split.markNoncommercial') }}</template><template v-else-if="x.unclear"> · {{ t('split.unclear') }}</template></p>
        <div v-for="p in partsOf(x)" :key="p.name" class="mb-1.5 rounded-lg border border-border/60 bg-panel p-2">
          <div class="mb-1 flex items-center justify-between gap-2 text-[13px]"><span class="text-text">{{ p.label }}</span><button type="button" :class="LINK" :aria-label="`${t('stemsPanel.download')}: ${p.label}`" @click="save([p])">{{ t('stemsPanel.download') }}</button></div>
          <WaveformPlayer compact :src="p.url" />
        </div>
        <p v-if="earlier && x.usable_as_stems" class="mb-2" :class="HINT">{{ t('split.earlier') }} <button type="button" :class="LINK" :disabled="working" @click="takeNew(x)">{{ t('split.useNew') }}</button></p>
        <div class="flex flex-wrap gap-2">
          <button type="button" :class="SECOND" :disabled="opening" @click="emit('editor', partsOf(x))">{{ opening ? '…' : t('mixer.openInEditor') }}</button>
          <button type="button" :class="SECOND" @click="save(partsOf(x))">{{ t('split.saveAll') }}</button>
          <button type="button" :class="QUIET" :disabled="working" @click="remove(x)">{{ t('stemsPanel.delete') }}</button>
        </div>
      </div>
    </template>
  </section>
</template>
