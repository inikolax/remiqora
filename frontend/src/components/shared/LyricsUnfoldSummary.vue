<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import TagIcon from './icons/TagIcon.vue'

/**
 * What stands left of Create while a form's lyrics are unfolded: the style as one truncated line, then a short
 * summary of the form's other choices. Both are buttons: the form folds the lyrics back and puts the focus on that
 * field (the form does it, on `style` / `summary`). Create itself stays the form's own button, next to this.
 */
defineProps<{
  styleText: string
  /** A short line of the other choices ("YuE2 · Auto"); left out, only the style shows. */
  summary?: string
  /** What a screen reader hears for the summary instead of the short line (field names with their values). */
  summaryLabel?: string
}>()
defineEmits<{ style: []; summary: [] }>()
const { t } = useI18n()
const PILL = 'inline-flex h-9 min-w-0 items-center gap-1.5 rounded-lg border border-border bg-panel-2 px-2.5 text-xs transition-colors hover:border-text-dim/60 focus-visible:outline-2 focus-visible:outline-accent1'
</script>

<template>
  <div class="flex min-w-0 flex-1 items-center gap-2">
    <button
      type="button" :class="[PILL, 'flex-1']"
      :title="styleText.trim() ? `${styleText.trim()}\n${t('lyricsUnfold.toStyle')}` : t('lyricsUnfold.toStyle')"
      @click="$emit('style')"
    >
      <TagIcon class="h-3.5 w-3.5 shrink-0 text-text-dim" />
      <span class="sr-only">{{ t('lyricsUnfold.styleLabel') }}:</span>
      <span v-if="styleText.trim()" class="min-w-0 truncate font-medium text-text">{{ styleText.trim() }}</span>
      <span v-else class="min-w-0 truncate text-text-dim">{{ t('lyricsUnfold.noStyle') }}</span>
    </button>
    <button
      v-if="summary" type="button" :class="[PILL, 'max-w-[45%] shrink-0']" :title="t('lyricsUnfold.toSummary')"
      @click="$emit('summary')"
    >
      <slot name="icon" />
      <span v-if="summaryLabel" class="sr-only">{{ summaryLabel }}</span>
      <span class="min-w-0 truncate text-text" :aria-hidden="summaryLabel ? 'true' : undefined">{{ summary }}</span>
    </button>
  </div>
</template>
