<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import UnfoldIcon from './icons/UnfoldIcon.vue'
import FoldIcon from './icons/FoldIcon.vue'

/**
 * The small button in a lyrics field's header row: the words take the whole form column, and back. One element in
 * both states, so the keyboard focus stays on it. Icon-only while folded (like the tuning console's button), an icon
 * and "Collapse" while unfolded. Shown from lg up only: under it the form is one long page.
 */
defineProps<{
  unfolded: boolean
  /** The id of the region that grows (the form's song panel), for aria-controls. */
  controls?: string
}>()
defineEmits<{ toggle: [] }>()
const { t } = useI18n()
</script>

<template>
  <button
    type="button"
    class="hidden h-8 min-w-8 shrink-0 items-center justify-center gap-1.5 rounded-lg border border-border px-2 text-[13px] transition-colors hover:text-text focus-visible:outline-2 focus-visible:outline-accent1 lg:inline-flex"
    :class="unfolded ? 'text-text' : 'text-text-dim'"
    :aria-expanded="unfolded" :aria-controls="controls"
    :title="unfolded ? t('lyricsUnfold.collapseTitle') : t('lyricsUnfold.expand')"
    :aria-label="unfolded ? undefined : t('lyricsUnfold.expand')"
    @click="$emit('toggle')"
  >
    <FoldIcon v-if="unfolded" class="h-4 w-4 shrink-0" />
    <UnfoldIcon v-else class="h-4 w-4 shrink-0" />
    <span v-if="unfolded">{{ t('lyricsUnfold.collapse') }}</span>
  </button>
</template>
