<script setup lang="ts">
/**
 * A choice of the inspector: the native select (its list, keyboard and screen-reader behaviour are the platform's),
 * drawn as the app's 160 px field with its own chevron instead of the browser's arrow.
 */
defineProps<{
  value: string
  options: { value: string; label: string }[]
  label: string
  id?: string
  disabled?: boolean
  changed?: boolean
}>()
const emit = defineEmits<{ update: [v: string] }>()
</script>

<template>
  <span class="insp-ctl relative inline-flex h-8 w-40 shrink-0" :class="disabled && 'opacity-50'">
    <select
      :id="id" :value="value" :aria-label="label" :disabled="disabled"
      class="h-full w-full min-w-0 cursor-pointer appearance-none truncate rounded-lg border bg-panel-2 pe-7 ps-2.5 text-[13.5px] text-text focus:border-accent1 focus:outline-1 focus:outline-accent1"
      :class="changed ? 'border-accent2/60' : 'border-border'"
      @change="emit('update', ($event.target as HTMLSelectElement).value)"
    >
      <option v-for="o in options" :key="o.value" :value="o.value">{{ o.label }}</option>
    </select>
    <svg viewBox="0 0 24 24" class="pointer-events-none absolute end-2 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-text-dim" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg>
  </span>
</template>
