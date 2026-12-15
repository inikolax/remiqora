<script setup lang="ts">
import { useI18n } from 'vue-i18n'

/** The plain choices of a tuning (presets over the same fields as its groups), as compact cells in one wrapping row:
 *  the name above, the choice under it, what it does in the name's tooltip (and to screen readers). */
export interface SimpleChoice {
  id: string
  label: string
  hint: string
  options: { id: string; label: string }[]
  /** The option the values match now, or null when they were set by hand. */
  active: string | null
  pick: (id: string) => void
}
/** `dense`: the inspector's look, a 40 px row a choice - the name at the start, the chips at the end. */
defineProps<{ rows: SimpleChoice[]; dense?: boolean }>()
const { t } = useI18n()
</script>

<template>
  <div v-if="dense">
    <!-- the chips go under the name (to the end) only when the two do not fit one row: the name is never cut -->
    <div v-for="row in rows" :key="row.id" class="flex min-h-10 flex-wrap items-center justify-between gap-x-3 gap-y-1 py-1">
      <span :id="`sc-${row.id}`" class="shrink-0 text-[13.5px] text-text/85" :title="row.hint">
        {{ row.label }}<template v-if="row.active === null"><span class="text-xs text-accent2"> · {{ t('yueGen.perf.manualNow') }}</span></template>
      </span>
      <div v-roving class="ms-auto inline-flex shrink-0 overflow-hidden rounded-lg border border-border" role="radiogroup" :aria-labelledby="`sc-${row.id}`" :aria-description="row.hint">
        <button
          v-for="o in row.options" :key="o.id" type="button" role="radio" :aria-checked="row.active === o.id"
          class="h-8 whitespace-nowrap px-2 text-[13px] transition-colors focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent1" :class="row.active === o.id ? 'bg-accent1/20 font-medium text-text' : 'text-text-dim hover:bg-panel-2 hover:text-text'"
          @click="row.pick(o.id)"
        >{{ o.label }}</button>
      </div>
    </div>
  </div>
  <div v-else class="flex flex-wrap items-end gap-x-4 gap-y-3">
    <div v-for="row in rows" :key="row.id" class="min-w-0">
      <p :id="`sc-${row.id}`" class="mb-1 flex items-center gap-1.5 text-xs text-text-dim" :title="row.hint">
        {{ row.label }}<template v-if="row.active === null"><span class="text-accent2">· {{ t('yueGen.perf.manualNow') }}</span></template>
      </p>
      <!-- v-roving: one Tab stop, the arrows move between the choices -->
      <div v-roving class="inline-flex overflow-hidden rounded-lg border border-border text-xs" role="radiogroup" :aria-labelledby="`sc-${row.id}`" :aria-description="row.hint">
        <button
          v-for="o in row.options" :key="o.id" type="button" role="radio" :aria-checked="row.active === o.id"
          class="h-8 whitespace-nowrap px-2.5 transition-colors focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent1" :class="row.active === o.id ? 'bg-accent1/20 font-medium text-text' : 'text-text-dim hover:bg-panel-2 hover:text-text'"
          @click="row.pick(o.id)"
        >{{ o.label }}</button>
      </div>
    </div>
  </div>
</template>
