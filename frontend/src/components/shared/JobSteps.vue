<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import type { StudioTask } from '../../stores/studio'
import { sizeOf, studioSteps } from '../../utils/studio'
import CheckIcon from './icons/CheckIcon.vue'

/**
 * A task of ACE Music's tools step by step. Every step counts from 0 again, so the bar belongs to the step it stands
 * under and there is no percent of the whole; a step that says nothing only spins. Models on their way come first.
 */
const props = defineProps<{ task: StudioTask }>()
const { t, locale } = useI18n()
const loading = computed(() => props.task.status === 'downloading')
const steps = computed(() => {
  const s = props.task.status
  const list = studioSteps(props.task.kind, s === 'downloading' ? 'starting' : s).map((x) => ({ ...x, state: loading.value ? 'wait' as const : x.state }))
  return [...(props.task.models.length ? [{ step: 'download' as const, state: loading.value ? 'now' as const : 'done' as const }] : []), ...list]
})
const share = computed(() => (loading.value ? (props.task.total ? props.task.got / props.task.total : null) : props.task.progress))
const percent = computed(() => (share.value != null && share.value > 0 ? Math.min(100, Math.round(share.value * 100)) : null))
const said = (bytes: number): string => { const { n, unit } = sizeOf(bytes); return t(`studio.size.${unit}`, { n: n.toLocaleString(locale.value) }) }
const nowText = computed(() => t(`studio.steps.${steps.value.find((s) => s.state === 'now')?.step ?? 'engine'}`))
</script>

<template>
  <div>
    <ol class="text-[13.5px]">
      <li v-for="s in steps" :key="s.step" class="flex gap-2.5 py-1" :class="s.state === 'now' ? 'text-text' : 'text-text-dim'" :aria-current="s.state === 'now' ? 'step' : undefined">
        <span class="flex h-[21px] w-4 shrink-0 items-center justify-center" aria-hidden="true">
          <CheckIcon v-if="s.state === 'done'" class="h-3.5 w-3.5 text-status-done" />
          <span v-else-if="s.state === 'now'" class="h-[13px] w-[13px] animate-spin rounded-full border-2 border-accent1/30 border-t-accent1 motion-reduce:animate-none"></span>
          <span v-else class="h-1.5 w-1.5 rounded-full bg-text-dim/40"></span>
        </span>
        <span class="min-w-0 flex-1">{{ t(`studio.steps.${s.step}`) }}<small v-if="s.step === 'download' && s.state === 'now'" class="ms-2 text-[12.5px] tabular-nums text-text-dim">{{ t('studio.gotOf', { got: said(task.got), total: said(task.total) }) }}</small>
          <span v-if="s.state === 'now' && percent != null" class="mt-1.5 block h-[3px] max-w-[24rem] overflow-hidden rounded-full bg-border/70" role="progressbar" :aria-label="nowText" aria-valuemin="0" aria-valuemax="100" :aria-valuenow="percent">
            <span class="block h-full rounded-full bg-status-running" :style="{ width: `${percent}%` }"></span>
          </span>
        </span>
      </li>
    </ol>
    <!-- the step alone is read out, not every percent -->
    <p class="sr-only" role="status" aria-live="polite">{{ nowText }}</p>
  </div>
</template>
