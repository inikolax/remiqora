<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import { formMode } from '../../../composables/useFormMode'
import { MODEL_LABELS } from '../../../composables/useModelSwitch'
import type { GpuModelId } from '../../../types'

/**
 * The inspector's frame: "Settings <model>" on top, then the form's sections (InspectorSection). In its own column
 * (from 1800 px) it is a panel beside the sheet; narrower it is a drawer (CreatePage). Its "Hide" un-presses the
 * sheet's "Settings" toggle (the simple sheet again), in both; the focus goes back to that toggle (CreatePage). On a
 * phone it is a sheet over the whole screen (`.insp-sheet`): "Done" in the close button's place, the same.
 */
defineProps<{ modelId: GpuModelId }>()
const { t } = useI18n()
const hide = (): void => { formMode.value = 'simple' }
</script>

<template>
  <div class="flex h-full min-h-0 flex-col overflow-hidden rounded-xl border border-border bg-panel">
    <div class="flex h-14 shrink-0 items-center gap-2 border-b border-border pe-3 ps-4">
      <h2 class="text-[15px] font-semibold text-text">{{ t('sheet.inspector') }}</h2>
      <span class="min-w-0 truncate text-[13px] text-text-dim">{{ MODEL_LABELS[modelId] }}</span>
      <!-- "Hide": the same button in the column and in the drawer (a phone's sheet has "Done" instead) -->
      <button
        type="button"
        class="insp-close ms-auto inline-flex h-8 shrink-0 items-center gap-1.5 rounded-lg px-2 text-[13px] text-text-dim hover:bg-panel-2 hover:text-text focus-visible:outline-2 focus-visible:outline-accent1"
        :title="t('sheet.inspHideTip')" :aria-label="t('sheet.inspHideTip')" @click="hide"
      ><svg viewBox="0 0 24 24" class="h-4 w-4 shrink-0 rtl:-scale-x-100" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3.5" y="4.5" width="17" height="15" rx="2" /><path d="M15 4.5v15M9 10l2 2-2 2" /></svg><span>{{ t('sheet.inspHide') }}</span></button>
      <button
        type="button"
        class="insp-done ms-auto hidden h-9 shrink-0 items-center rounded-lg px-2 text-[15px] font-semibold text-accent1-text hover:bg-panel-2 focus-visible:outline-2 focus-visible:outline-accent1"
        @click="hide"
      >{{ t('sheet.done') }}</button>
    </div>
    <div class="flex min-h-0 flex-1 flex-col">
      <slot />
    </div>
  </div>
</template>
