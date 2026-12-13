<script setup lang="ts">
import { useI18n } from 'vue-i18n'

/**
 * The words changed a lot after the notes, and the song is still sung to them: the new words would go onto the old
 * melody. Said in amber in both forms (the simple one above its Melody row, the detailed one under the Melody and
 * Length buttons), with the two ways out: set the notes aside, or keep them for these words.
 */
const emit = defineEmits<{ aside: []; keep: [] }>()
const { t } = useI18n()
const BTN = 'inline-flex h-7 items-center rounded-md px-2.5 text-xs transition-colors focus-visible:outline-2 focus-visible:outline-accent1'
</script>

<template>
  <div class="space-y-2 rounded-lg border border-[#facc15]/30 bg-[#facc15]/[0.06] px-3 py-2.5 text-xs">
    <p class="flex items-start gap-2 text-[#facc15]" role="status">
      <svg viewBox="0 0 24 24" class="mt-0.5 h-3.5 w-3.5 shrink-0" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4 21 20H3z" /><path d="M12 10v4M12 17v.01" /></svg>
      <span class="min-w-0">{{ t('notesAside.drift') }}</span>
    </p>
    <div class="flex flex-wrap items-center gap-1 ps-5">
      <button type="button" :class="[BTN, 'border border-border bg-panel-2 text-text hover:border-text-dim/60']" @click="emit('aside')">{{ t('notesAside.setAside') }}</button>
      <button type="button" :class="[BTN, 'text-text-dim hover:bg-panel-2 hover:text-text']" @click="emit('keep')">{{ t('notesAside.keep') }}</button>
    </div>
  </div>
</template>
