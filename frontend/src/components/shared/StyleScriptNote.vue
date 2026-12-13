<script setup lang="ts">
import { computed } from 'vue'

/**
 * A quiet line under a style field: a tag is written in another script than Latin (Cyrillic, Chinese, ...), while the
 * engines read style tags in English. It never blocks Create and goes once no such tag is left. `text` says it in
 * the form's words; `id` lets the field point at it (aria-describedby).
 */
const props = defineProps<{ styleText: string; text: string; id?: string }>()
const shown = computed(() => hasNonLatinTag(props.styleText))
</script>

<script lang="ts">
/** A letter outside the Latin script (Latin with accents, "café", counts as Latin). */
const NON_LATIN = /(?!\p{Script=Latin})\p{L}/u
/** True when one of the comma-separated tags has letters of another script than Latin. */
export function hasNonLatinTag(style: string): boolean {
  return style.split(',').some((tag) => NON_LATIN.test(tag))
}
</script>

<template>
  <p v-if="shown" :id="props.id" class="flex items-start gap-1.5 text-xs text-status-queued">
    <svg viewBox="0 0 24 24" class="mt-0.5 h-3.5 w-3.5 shrink-0" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9" /><path d="M12 11v5M12 8v.01" /></svg>
    <span class="min-w-0">{{ props.text }}</span>
  </p>
</template>
