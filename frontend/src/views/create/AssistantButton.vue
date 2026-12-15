<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import type { ModelId } from '../../types'
import SparklesIcon from '../../components/shared/icons/SparklesIcon.vue'
import { dialog, openAssistant, run, stopWrite } from './assistantRun'

/**
 * "✦ Write with the assistant" at the left of a song form's header (beside the examples): it opens the Assistant
 * window. While the assistant writes into this form the button is that writing: its stage and percent, and Stop.
 * Violet and unfilled, so it reads apart from the grey "Settings" toggle at the header's right; in a narrow header
 * it is "✦ Assistant" (the whole name stays its accessible name).
 */
const props = defineProps<{ engine: ModelId }>()
const { t } = useI18n()

const writingHere = computed(() => run.writing && run.engine === props.engine)
const pct = computed(() => run.progress?.percent ?? 0)
const streaming = computed(() => run.progress?.stage === 'writing' || run.progress?.stage === 'retrying')
/** The stage, short; while the text streams, with its percent ("Writing the prompt, 46%"). */
const stageText = computed(() => {
  if (run.stopping) return t('create.assistant.stopping')
  const p = run.progress
  if (!p) return t('create.assistant.stage.starting')
  const s = t(`create.assistant.stage.${p.stage}`)
  return streaming.value ? t('create.assistant.stagePct', { stage: s, pct: p.percent }) : s
})
/** The whole stage, as the progress line under the page's old idea row said it: the title. */
const stageFull = computed(() => {
  const p = run.progress
  if (!p) return t('promptProgress.stage.starting')
  const s = t(`promptProgress.stage.${p.stage}`)
  return streaming.value ? `${s}, ${p.percent}%` : s
})
const open = (): void => openAssistant(props.engine)
</script>

<template>
  <div v-if="writingHere" class="as-run ef-seg inline-flex shrink-0 items-stretch overflow-hidden rounded-lg border border-accent1/45">
    <span class="inline-flex min-w-0 items-center gap-2 ps-2.5 pe-2.5 text-[13px] font-medium tabular-nums text-text" role="status" :title="stageFull">
      <span class="as-spin h-3.5 w-3.5 shrink-0 rounded-full border-2 border-accent1/30 border-t-accent1" aria-hidden="true"></span>
      <span class="as-long whitespace-nowrap">{{ stageText }}</span>
      <span class="as-short whitespace-nowrap" aria-hidden="true">{{ streaming ? `${pct}%` : '…' }}</span>
    </span>
    <button
      type="button" data-assist-stop
      class="border-s border-accent1/30 px-2.5 text-[13px] text-text-dim transition-colors hover:text-status-failed focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent1 disabled:opacity-60"
      :disabled="run.stopping" @click="stopWrite"
    >{{ run.stopping ? t('create.assistant.stopping') : t('create.assistant.stop') }}</button>
  </div>
  <button
    v-else type="button" data-assist-open
    class="as-open ef-seg inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-accent1/40 px-2.5 text-[13px] font-medium text-accent1-text transition-colors hover:border-accent1/70 hover:bg-accent1/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent1"
    :class="dialog.engine === engine && 'bg-accent1/10'"
    aria-haspopup="dialog" :aria-expanded="dialog.engine === engine" :aria-label="t('create.assistant.open')" @click="open"
  >
    <SparklesIcon class="h-3.5 w-3.5 shrink-0" />
    <span class="as-long">{{ t('create.assistant.open') }}</span>
    <span class="as-short" aria-hidden="true">{{ t('create.assistant.openShort') }}</span>
  </button>
</template>

<style scoped>
/* the label by the header's width (its form container): the whole name, or "Assistant" (and a bare percent) */
.as-short { display: none; }
@container form (max-width: 34rem) {
  .as-long { display: none; }
  .as-short { display: inline; }
}
.as-spin { animation: as-spin 0.9s linear infinite; }
@keyframes as-spin { to { transform: rotate(360deg); } }
@media (prefers-reduced-motion: reduce) {
  .as-spin { animation: none; }
}
</style>
