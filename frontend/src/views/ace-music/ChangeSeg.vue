<script setup lang="ts" generic="V extends string | number">
/** A field's few answers side by side (the «Change the song» window). */
defineProps<{ items: { value: V; label: string }[]; modelValue: V; label: string }>()
defineEmits<{ 'update:modelValue': [value: V] }>()
</script>

<template>
  <span class="inline-flex max-w-full shrink-0 flex-wrap overflow-hidden rounded-lg border border-border" role="group" :aria-label="label">
    <button
      v-for="x in items" :key="x.value" type="button" :aria-pressed="x.value === modelValue"
      class="px-3 py-1.5 text-[13px] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent1"
      :class="x.value === modelValue ? 'bg-accent1/20 font-medium text-text' : 'text-text-dim hover:text-text'" @click="$emit('update:modelValue', x.value)"
    >{{ x.label }}</button>
  </span>
</template>
