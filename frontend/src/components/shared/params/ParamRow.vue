<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { resetRow, rowMarked } from './types'
import type { ParamRowSpec } from './types'
import InspRow from '../sheet/InspRow.vue'
import InspNumber from '../sheet/InspNumber.vue'
import InspSelect from '../sheet/InspSelect.vue'
import InspToggle from '../sheet/InspToggle.vue'
import { formatNum, stepDecimals } from '../sheet/num'

/**
 * One parameter of the manual tuning: its plain name with the engine's name under it, then the control - a slider
 * with a tick at the engine default and the number (typed values may leave the slider's range), a select, a switch
 * or a text - and a reset. Dense (about 36 px) to fit a ~360 px column of the "All parameters" window; in a narrow
 * row (a phone) the slider goes under the name. `dense`: the inspector's look, one 40 px row (InspRow) - the name,
 * then the control at a fixed width (a number with a stepper, a styled select, a switch), no slider; the engine's
 * name is the tooltip, a changed value says what it was. `fieldId`: a fixed id for the dense control (a check focuses it).
 */
const props = defineProps<{ row: ParamRowSpec; dense?: boolean; fieldId?: string }>()
const { t, locale } = useI18n()
/** "was N": the default a changed row had, in the language's notation (an "auto" row: its auto word). */
const was = computed<string | undefined>(() => {
  const r = props.row
  if (r.kind === 'slider') return r.auto ?? formatNum(r.def, locale.value, stepDecimals(r.step))
  if (r.kind === 'select') return r.options.find((o) => o.value === r.def)?.label ?? r.def
  if (r.kind === 'text') return r.def || undefined
  return undefined
})

const changed = computed(() => rowMarked(props.row))
const pct = (v: number): number => {
  const r = props.row
  if (r.kind !== 'slider') return 0
  return Math.max(0, Math.min(100, ((v - r.min) / (r.max - r.min)) * 100))
}
/** What the slider shows: the value, or the default while the parameter is left to the engine. */
const shown = computed(() => {
  const r = props.row
  if (r.kind !== 'slider') return 0
  const v = r.value as unknown
  return v == null || v === '' ? r.def : Number(v)
})
const decimals = computed(() => (props.row.kind === 'slider' ? (String(props.row.step).split('.')[1] ?? '').length : 0))
/** What a screen reader says for the slider: "auto" while the engine decides, the value with its note, or nothing (the number). */
const valueText = computed(() => {
  const r = props.row
  if (r.kind !== 'slider') return undefined
  const v = r.value as unknown
  if (r.auto != null && (v == null || v === '')) return r.auto
  return r.note ? `${shown.value} (${r.note(shown.value)})` : undefined
})
function fromSlider(e: Event): void {
  const r = props.row
  if (r.kind !== 'slider') return
  const v = Number(Number((e.target as HTMLInputElement).value).toFixed(decimals.value))
  // back on the default: leave the parameter to the engine again (an "auto" slider has no default to go back to)
  r.set(r.auto == null && Math.abs(v - r.def) < 1e-9 ? null : v)
}
function fromNumber(e: Event): void {
  const r = props.row
  if (r.kind !== 'slider') return
  const raw = (e.target as HTMLInputElement).value
  const v = Number(raw)
  r.set(raw === '' || !Number.isFinite(v) ? null : v)
}
const FIELD = 'w-full rounded-md border bg-panel-2 px-1.5 py-1 text-xs text-text disabled:opacity-50'
</script>

<template>
  <InspRow
    v-if="dense" :for="fieldId" :label="row.label" :title="row.title ? `${row.title} (${row.tech})` : row.tech" :changed="changed" :was="was"
    :note="row.kind === 'slider' && row.note ? row.note(shown) : undefined" :disabled="row.disabled" @reset="resetRow(row)"
  >
    <p v-if="row.disabled && row.why" class="w-40 shrink-0 truncate text-end text-xs text-text-dim" :title="row.why">{{ row.why }}</p>
    <InspNumber
      v-else-if="row.kind === 'slider'" :id="fieldId" :value="row.value" :step="row.step" :def="row.def" :auto="row.auto" :min="row.min" :max="row.max"
      :label="row.label" :disabled="row.disabled" :changed="changed" @update="row.set"
    />
    <InspSelect
      v-else-if="row.kind === 'select'" :id="fieldId" :value="row.value" :options="row.options" :label="row.label" :disabled="row.disabled" :changed="changed"
      @update="row.set"
    />
    <InspToggle v-else-if="row.kind === 'toggle'" :value="row.value" :label="row.label" :disabled="row.disabled" @update="row.set" />
    <div v-else-if="row.kind === 'slot'" class="insp-ctl w-40 shrink-0 [&_input]:h-8! [&_input]:min-w-0! [&_select]:h-8! [&_select]:w-full!"><slot /></div>
    <input
      v-else type="text" :class="[FIELD, 'insp-ctl h-8 w-40! shrink-0 rounded-lg! px-2.5! text-[13.5px]! placeholder:text-text-dim/60', changed ? 'border-accent2/60' : 'border-border']"
      :disabled="row.disabled" :value="row.value" :placeholder="row.placeholder" :aria-label="row.label" @change="row.set(($event.target as HTMLInputElement).value)"
    />
    <template #under>
      <p v-if="row.warn && !row.disabled" class="mb-1.5 rounded-md border border-status-queued/40 bg-status-queued/10 px-2 py-1 text-xs leading-snug text-text">{{ row.warn }}</p>
      <p v-if="row.hint && !row.disabled" class="mb-1.5 text-xs leading-snug text-text-dim">{{ row.hint }}</p>
    </template>
  </InspRow>
  <div v-else class="pr-row grid min-h-9 items-center gap-x-2 border-t border-border/60 px-3 py-1">
    <div class="pr-name min-w-0" :class="row.disabled ? 'opacity-60' : ''">
      <p class="flex items-center gap-1.5 text-[13px] font-medium leading-4 text-text">
        <span class="truncate" :class="changed && 'text-accent2'" :title="row.title ?? row.label">{{ row.label }}</span>
        <span v-if="changed" class="h-1.5 w-1.5 shrink-0 rounded-full bg-accent2" :title="t('params.changed')"><span class="sr-only">{{ t('params.changed') }}</span></span>
        <span v-if="row.kind === 'slider' && row.note" class="shrink-0 text-xs font-normal tabular-nums text-text-dim">{{ row.note(shown) }}</span>
      </p>
      <p class="truncate font-mono text-[11px] leading-[14px] text-text-dim" :title="row.tech">{{ row.tech }}</p>
    </div>

    <!-- ruled out by another choice: say why in place of the control -->
    <p v-if="row.disabled && row.why" class="pr-ctl truncate rounded-md border border-border/70 px-2 py-1 text-xs text-text-dim" :title="row.why">{{ row.why }}</p>

    <template v-else-if="row.kind === 'slider'">
      <div class="pr-slider relative flex h-5 items-center">
        <!-- the tick of the engine default; inset-inline-start because a native range runs right-to-left in RTL -->
        <span v-if="row.auto == null" class="pointer-events-none absolute top-0.5 h-4 w-px bg-text-dim/60" :style="{ insetInlineStart: `calc(${pct(row.def)}% + ${(0.5 - pct(row.def) / 100) * 14}px)` }" :title="t('params.default', { v: row.def })"></span>
        <input
          type="range" class="relative w-full" :class="changed ? 'param-changed' : ''" :disabled="row.disabled"
          :min="row.min" :max="row.max" :step="row.step" :value="Math.max(row.min, Math.min(row.max, shown))"
          :aria-label="row.label" :aria-valuetext="valueText" @input="fromSlider"
        />
      </div>
      <input
        type="number" :step="row.step" :value="row.value ?? ''" :placeholder="row.auto ?? String(row.def)" :aria-label="row.label" :disabled="row.disabled"
        :class="[FIELD, 'pr-num text-end tabular-nums placeholder:text-text-dim/60', changed ? 'border-accent2/60' : 'border-border']"
        @change="fromNumber"
      />
    </template>

    <select
      v-else-if="row.kind === 'select'" :class="[FIELD, 'pr-ctl', changed ? 'border-accent2/60' : 'border-border']" :disabled="row.disabled"
      :value="row.value" :aria-label="row.label" @change="row.set(($event.target as HTMLSelectElement).value)"
    >
      <option v-for="o in row.options" :key="o.value" :value="o.value">{{ o.label }}</option>
    </select>

    <div v-else-if="row.kind === 'toggle'" class="pr-ctl pr-toggle flex justify-end">
      <!-- the button is the 24px target; the 20px track is drawn inside it -->
      <button
        type="button" role="switch" :aria-checked="row.value" :aria-label="row.label" :disabled="row.disabled"
        class="inline-flex h-6 items-center rounded-full px-0.5 disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-accent1"
        @click="row.set(!row.value)"
      ><span class="relative block h-5 w-9 rounded-full transition-colors" :class="row.value ? 'bg-accent1' : 'bg-slider-track/60'"><span class="absolute top-0.5 h-4 w-4 rounded-full bg-white shadow transition-[inset-inline-start] motion-reduce:transition-none" :class="row.value ? 'start-[18px]' : 'start-0.5'"></span></span></button>
    </div>

    <!-- the form's own control, brought to the row's size -->
    <div v-else-if="row.kind === 'slot'" class="pr-ctl min-w-0 [&_input]:min-w-0! [&_input]:rounded-md! [&_input]:py-1! [&_input]:text-xs! [&_select]:rounded-md! [&_select]:py-1! [&_select]:text-xs!"><slot /></div>

    <input
      v-else type="text" :class="[FIELD, 'pr-ctl placeholder:text-text-dim/60', changed ? 'border-accent2/60' : 'border-border']" :disabled="row.disabled"
      :value="row.value" :placeholder="row.placeholder" :aria-label="row.label" @change="row.set(($event.target as HTMLInputElement).value)"
    />

    <!-- 24px target in the 1rem column: the negative margin lets it overhang instead of widening the grid -->
    <button
      type="button" class="pr-reset -mx-1 inline-flex h-6 w-6 items-center justify-center rounded text-sm leading-none text-text-dim hover:text-text focus-visible:outline-2 focus-visible:outline-accent1" :class="changed && !row.disabled ? '' : 'invisible'"
      :title="t('params.reset')" :aria-label="t('params.resetOne', { name: row.label })" @click="resetRow(row)"
    ><span aria-hidden="true">↺</span></button>
    <!-- a value that works but costs something: what was measured, under the row -->
    <p v-if="row.warn && !row.disabled" class="pr-full mt-1 rounded-md border border-status-queued/40 bg-status-queued/10 px-2 py-1 text-xs leading-snug text-text">{{ row.warn }}</p>
    <p v-if="row.hint && !row.disabled" class="pr-full mt-0.5 text-xs leading-snug text-text-dim">{{ row.hint }}</p>
  </div>
</template>

<style scoped>
/* name | slider (flexes, 90 px at least) | number 64 px | reset. Selects, switches and texts take the slider's and the
   number's cells, so their end edge is the numbers' */
.pr-row { grid-template-columns: minmax(7rem, 1fr) minmax(5.625rem, 1fr) 4rem 1rem; }
.pr-ctl { grid-column: 2 / 4; }
.pr-full { grid-column: 1 / -1; }
/* a narrow row (a phone, one column): the name, the number and the reset on the first line, the slider under them */
@container pgroups (max-width: 419px) {
  .pr-row { grid-template-columns: minmax(0, 1fr) 4rem 1rem; padding-block: 6px; }
  .pr-name { grid-column: 1; grid-row: 1; }
  .pr-num { grid-column: 2; grid-row: 1; }
  .pr-reset { grid-column: 3; grid-row: 1; }
  .pr-slider { grid-column: 1 / -1; grid-row: 2; margin-top: 4px; }
  .pr-ctl { grid-column: 1 / 3; grid-row: 2; margin-top: 4px; }
  .pr-ctl.pr-toggle { grid-column: 2; grid-row: 1; margin-top: 0; }
}
/* a changed parameter's slider takes the accent */
input[type='range'].param-changed::-webkit-slider-thumb { background: #fff; box-shadow: 0 0 0 3px color-mix(in oklab, var(--color-accent2) 35%, transparent); }
input[type='range'].param-changed::-webkit-slider-runnable-track { background: color-mix(in oklab, var(--color-accent2) 55%, var(--color-slider-track)); }
</style>
