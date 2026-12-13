<script setup lang="ts">
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { MODEL_LABELS, useModelSwitch } from '../../composables/useModelSwitch'
import { describeTakeError } from '../../utils/takeError'
import type { ModelId, ModelRuntimeStatus } from '../../types'

const props = defineProps<{ modelId: ModelId; status: ModelRuntimeStatus; error: string | null }>()
const { t } = useI18n()
/** The start's error in words (the same reading as a failed take's); the engine's own text behind a fold. */
const failure = computed(() => (props.status === 'error' && props.error ? describeTakeError(props.error, MODEL_LABELS[props.modelId]) : null))
const rawOpen = ref(false)
const { selectModel } = useModelSwitch()

async function start() {
  try {
    // the banner sits on the model's own page (or its LoRA page): start it here, don't leave
    await selectModel(props.modelId, { stay: true })
  } catch {
    // orchestrator.switchError is already surfaced in the header.
  }
}
</script>

<template>
  <div class="rounded-lg border border-border bg-panel px-4 py-2.5 text-sm">
    <div class="flex flex-wrap items-center gap-x-4 gap-y-2">
      <p v-if="status === 'starting'" class="flex items-center gap-2 text-text-dim">
        <!-- a still ring when the system asks for less motion: the text already says it is starting -->
        <span class="inline-block h-4 w-4 animate-spin rounded-full border-2 border-accent1 border-t-transparent motion-reduce:animate-none" aria-hidden="true"></span>
        {{ t('offlineBanner.starting', { model: MODEL_LABELS[modelId] }) }}
      </p>
      <p v-else-if="status === 'stopping'" class="text-text-dim">{{ t('offlineBanner.stopping', { model: MODEL_LABELS[modelId] }) }}</p>
      <template v-else>
        <p class="flex items-center gap-2 text-text-dim">
          <span class="h-2 w-2 shrink-0 rounded-full" :class="status === 'error' ? 'bg-status-failed' : 'bg-gray-500'"></span>
          {{ t('offlineBanner.notRunning', { model: MODEL_LABELS[modelId] }) }}
        </p>
        <button type="button" class="accent-gradient rounded-lg px-3 py-1.5 text-sm font-medium text-white sm:ms-auto" @click="start">{{ t('offlineBanner.start', { model: MODEL_LABELS[modelId] }) }}</button>
      </template>
    </div>
    <div v-if="failure" class="mt-2 rounded-lg bg-status-failed/10 p-3 text-xs text-status-failed">
      <template v-if="failure.known">
        <p class="font-medium">{{ t(failure.title, failure.params) }}</p>
        <p class="mt-0.5 text-text-dim">
          {{ t(failure.advice, failure.params) }}
          <router-link v-if="failure.link" :to="failure.link.to" class="whitespace-nowrap text-accent1-text underline-offset-2 hover:underline">{{ t(failure.link.label) }}</router-link>
        </p>
        <button type="button" class="mt-1 rounded text-text-dim underline-offset-2 hover:text-text hover:underline focus-visible:outline-2 focus-visible:outline-accent1" :aria-expanded="rawOpen" @click="rawOpen = !rawOpen">
          {{ rawOpen ? t('create.errors.hideRaw') : t('create.errors.showRaw') }}
        </button>
        <p v-if="rawOpen" class="mt-1 max-h-48 overflow-auto whitespace-pre-line break-words font-mono text-[11.5px] text-text-dim">{{ failure.raw }}</p>
      </template>
      <p v-else class="whitespace-pre-line break-words">{{ failure.raw }}</p>
    </div>
  </div>
</template>
