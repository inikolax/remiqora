<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { formMode } from '../../composables/useFormMode'
import type { FormMode } from '../../composables/useFormMode'

/** "Simple | Detailed" at the right of a generation form's header: one choice for all the engines' forms. */
const { t } = useI18n()
const MODES = ['simple', 'detailed'] as const
const current = computed(() => formMode.value)
function pick(m: FormMode): void {
  formMode.value = m
}
</script>

<template>
  <div v-roving class="inline-flex shrink-0 overflow-hidden rounded-lg border border-border text-xs" role="radiogroup" :aria-label="t('formMode.label')">
    <button
      v-for="m in MODES" :key="m" type="button" role="radio" :aria-checked="current === m"
      class="px-2.5 py-1.5 transition-colors" :class="current === m ? 'bg-accent1/20 font-medium text-text' : 'text-text-dim hover:bg-panel-2 hover:text-text'"
      @click="pick(m)"
    >{{ t(`formMode.${m}`) }}</button>
  </div>
</template>
