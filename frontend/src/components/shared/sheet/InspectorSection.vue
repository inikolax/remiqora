<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import type { InspSection } from './useInspector'

/**
 * One section of the inspector's accordion: the header names it and, closed, says its value on the same line; open,
 * its fields under it. `fine` (the fine tuning) is the one that takes the column's leftover height and scrolls in it;
 * the others are as tall as their fields. `changed` and "Reset" only for the fine tuning.
 */
const props = defineProps<{
  engine: string; name: InspSection; title: string; value?: string; open: boolean; changed?: number; fill?: boolean
}>()
const emit = defineEmits<{ toggle: []; reset: [] }>()
const { t } = useI18n()
const bodyId = `${props.engine}-insp-${props.name}-body`
</script>

<template>
  <section class="insp-sec flex min-h-0 flex-col border-b border-border last:border-b-0" :class="open && fill ? 'flex-1' : 'flex-none'" :data-insp="name">
    <h3 class="flex min-h-[3.25rem] shrink-0 items-center gap-2 pe-3 ps-4" :class="open && 'border-b border-border/60'">
      <button
        :id="`${engine}-insp-${name}`" type="button"
        class="flex min-h-11 min-w-0 flex-1 items-center gap-2 rounded-md text-start focus-visible:outline-2 focus-visible:outline-accent1"
        :aria-expanded="open" :aria-controls="bodyId" @click="emit('toggle')"
      >
        <span class="shrink-0 text-[14px] font-semibold text-text">{{ title }}</span>
        <span v-if="changed" class="shrink-0 text-[12.5px] text-accent2">{{ t('formMode.params.changed', { n: changed }) }}</span>
        <span v-else-if="value" class="min-w-0 truncate text-[13px] text-text-dim"><span class="me-2 text-text-dim/50" aria-hidden="true">·</span>{{ value }}</span>
        <span class="flex-1"></span>
      </button>
      <button
        v-if="open && changed" type="button"
        class="inline-flex h-8 shrink-0 items-center rounded-md px-2 text-[13px] text-accent1-text hover:bg-accent1/10 focus-visible:outline-2 focus-visible:outline-accent1"
        @click="emit('reset')"
      >{{ t('formMode.params.resetAll') }}</button>
      <!-- the chevron opens and closes the section too (a mouse target only: the keyboard has the header's button, and
           a screen reader hears its state there) -->
      <span class="-me-1.5 flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-md text-text-dim hover:bg-panel-2 hover:text-text" aria-hidden="true" @click="emit('toggle')">
        <svg
          viewBox="0 0 24 24" class="h-4 w-4 transition-transform motion-reduce:transition-none" :class="open && 'rotate-180'"
          fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"
        ><path d="m6 9 6 6 6-6" /></svg>
      </span>
    </h3>
    <div v-show="open" :id="bodyId" class="insp-body min-h-0 space-y-3 overflow-y-auto px-4 pb-4 pt-3" :class="fill && 'flex-1'">
      <slot />
    </div>
  </section>
</template>
