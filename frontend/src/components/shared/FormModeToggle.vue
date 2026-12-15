<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { formMode, openedByLink } from '../../composables/useFormMode'

/**
 * "Settings" at the right of a generation form's header: the one lever of the form's mode, the same for all the
 * engines. Pressed: the inspector ("Settings <model>") is shown and the sheet is the detailed one (the summary
 * values in its bottom line); not pressed: the simple sheet (the quality steps). The inspector's own "Hide" (its
 * "Done" on a phone, Escape in its drawer) un-presses it, and the focus comes back here (CreatePage).
 */
const { t } = useI18n()
const pressed = computed(() => formMode.value === 'detailed')
function toggle(): void {
  // pressed by hand: the settings are the user's own now, not a summary link's
  openedByLink.value = false
  formMode.value = pressed.value ? 'simple' : 'detailed'
}
</script>

<template>
  <div class="ef-seg inline-flex shrink-0 overflow-hidden rounded-lg border border-border">
    <button
      type="button" data-form-mode :aria-pressed="pressed" :title="t(pressed ? 'sheet.inspHideTip' : 'sheet.inspShowTip')"
      class="gap-1.5 whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent1"
      :class="pressed ? 'bg-accent1/20 font-medium text-text' : 'text-text-dim hover:bg-panel-2 hover:text-text'"
      @click="toggle"
    ><svg viewBox="0 0 24 24" class="h-3.5 w-3.5 shrink-0 rtl:-scale-x-100" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3.5" y="4.5" width="17" height="15" rx="2" /><path d="M15 4.5v15" /></svg><span class="ef-mode-label">{{ t('sheet.inspShow') }}</span></button>
  </div>
</template>
