<script setup lang="ts">
import { computed, ref, useId, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import type { StudioTask } from '../../stores/studio'

/** A task that failed: what did not happen, the reason when it is known, and the engine's own words behind a fold. */
const props = defineProps<{ task: StudioTask; text: string }>()
const { t } = useI18n()
const id = useId()
const open = ref(false)
watch(() => props.task.error, () => { open.value = false })
const why = computed(() => (props.task.downloadFailed && !props.task.trouble ? t('studio.trouble.download') : props.task.trouble ? t(`studio.trouble.${props.task.trouble}`) : ''))
const raw = computed(() => (props.task.trouble === 'lost' ? '' : props.task.error))
</script>

<template>
  <div class="rounded-lg bg-status-failed/10 px-3 py-2 text-[13px] leading-normal text-text" role="alert">
    {{ text }} {{ why }}
    <template v-if="raw">
      <button type="button" class="block rounded text-accent1-text underline-offset-2 hover:underline focus-visible:outline-2 focus-visible:outline-accent1" :aria-expanded="open" :aria-controls="id" @click="open = !open">{{ t('studio.engineSaid') }}</button>
      <p v-if="open" :id="id" class="mt-1 max-h-40 overflow-auto whitespace-pre-wrap break-words text-xs text-text-dim">{{ raw }}</p>
    </template>
  </div>
</template>
