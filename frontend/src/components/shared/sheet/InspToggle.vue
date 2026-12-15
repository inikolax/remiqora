<script setup lang="ts">
/** An on/off of the inspector: a switch at the row's end (the button is the 24 px target, the track is drawn in it). */
defineProps<{ value: boolean; label: string; id?: string; disabled?: boolean; describedby?: string }>()
const emit = defineEmits<{ update: [v: boolean] }>()
</script>

<template>
  <button
    :id="id" type="button" role="switch" :aria-checked="value" :aria-label="label" :aria-describedby="describedby" :disabled="disabled"
    class="inline-flex h-6 shrink-0 items-center rounded-full px-0.5 focus-visible:outline-2 focus-visible:outline-accent1 disabled:opacity-50"
    @click="emit('update', !value)"
  ><span class="relative block h-5 w-9 rounded-full transition-colors" :class="value ? 'bg-accent1' : 'bg-slider-track/60'"><span class="absolute top-0.5 h-4 w-4 rounded-full bg-white shadow transition-[inset-inline-start] motion-reduce:transition-none" :class="value ? 'start-[18px]' : 'start-0.5'"></span></span></button>
</template>
