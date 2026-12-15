<script setup lang="ts">
/**
 * "Simple"'s quality steps at the end of the sheet's bottom line ("Draft · Normal · Final"): a compact segmented
 * switch. `value` null (values changed by hand in "Detailed") checks none of them; the hint is the switch's tooltip
 * and its description for assistive tech.
 */
defineProps<{ options: { id: string; label: string }[]; value: string | null; label: string; hint?: string; id?: string }>()
const emit = defineEmits<{ pick: [id: string] }>()
</script>

<template>
  <div
    :id="id" v-roving class="qs-seg inline-flex h-[1.875rem] shrink-0 overflow-hidden rounded-lg border border-border text-[13px]"
    role="radiogroup" :aria-label="label" :title="hint" :aria-description="hint"
  >
    <button
      v-for="o in options" :key="o.id" type="button" role="radio" :aria-checked="value === o.id"
      class="whitespace-nowrap px-2.5 transition-colors" :class="value === o.id ? 'bg-accent1/20 font-medium text-text' : 'text-text-dim hover:bg-panel-2 hover:text-text'"
      @click="emit('pick', o.id)"
    >{{ o.label }}</button>
  </div>
  <!-- a phone's bottom bar has room for one value: the same steps as a small list (engineForm.css shows one of the two) -->
  <select
    class="qs-select h-[1.875rem] shrink-0 rounded-lg border border-border bg-panel-2 ps-2 pe-1 text-[13px] text-text focus-visible:outline-2 focus-visible:outline-accent1"
    :value="value ?? ''" :aria-label="label" :title="hint" @change="emit('pick', ($event.target as HTMLSelectElement).value)"
  >
    <!-- values changed by hand in "Detailed": none of the steps -->
    <option v-if="value == null" value="" disabled>—</option>
    <option v-for="o in options" :key="o.id" :value="o.id">{{ o.label }}</option>
  </select>
</template>
