<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import SeedField from './SeedField.vue'

/**
 * The seed on the sheet's bottom line, beside its links: "Seed [field] [dice]". The same value as the inspector's
 * seed row (both are a SeedField with the form's own `update`), so it can be read and set without opening Settings.
 * A narrow line moves it whole to a line of its own.
 */
defineProps<{ value: number | null; kept?: number | null; id: string }>()
const emit = defineEmits<{ update: [v: number | null] }>()
const { t } = useI18n()
</script>

<template>
  <span class="sum-seed inline-flex shrink-0 items-center gap-2 text-[13.5px] text-text-dim">
    <label :for="id">{{ t('sheet.seed') }}</label>
    <SeedField :id="id" class="w-[9.5rem]" :value="value" :kept="kept" :label="t('aceGen.seed')" @update="(v) => emit('update', v)" />
  </span>
</template>
