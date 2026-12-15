<script setup lang="ts">
import { computed, useId } from 'vue'
import { useI18n } from 'vue-i18n'
import { resetRow, rowChanged } from './types'
import type { ParamRowSpec } from './types'
import InspRow from '../sheet/InspRow.vue'
import InspNumber from '../sheet/InspNumber.vue'
import InspSelect from '../sheet/InspSelect.vue'
import { formatNum, stepDecimals } from '../sheet/num'

/**
 * One of the form's main parameters, as a row of the inspector's "Parameters" (InspRow: the name at the start, a
 * 160 px control at the end). The same row spec the groups draw (ParamRow), so the value, the default shown as the
 * placeholder (in the language's notation) and "empty = the engine decides, not sent" are theirs. A slider is a
 * number with a stepper here. `fieldId`: a fixed id for the control, for the form's checks and the help's fixes that
 * focus it. `wide` is kept for the callers and means nothing in a row.
 */
const props = defineProps<{ row: ParamRowSpec; wide?: boolean; fieldId?: string }>()
const { locale } = useI18n()
const autoId = useId()
const id = computed(() => props.fieldId ?? autoId)
const changed = computed(() => rowChanged(props.row))
const was = computed<string | undefined>(() => {
  const r = props.row
  if (r.kind === 'slider') return r.auto ?? formatNum(r.def, locale.value, stepDecimals(r.step))
  if (r.kind === 'select') return r.options.find((o) => o.value === r.def)?.label ?? r.def
  return undefined
})
const FIELD = 'insp-ctl h-8 w-40 shrink-0 rounded-lg border bg-panel-2 px-2.5 text-[13.5px] text-text placeholder:text-text-dim/60 focus:border-accent1 focus:outline-1 focus:outline-accent1 disabled:opacity-50'
</script>

<template>
  <InspRow
    class="ef-pcell" :label="row.label" :title="row.title ? `${row.title} (${row.tech})` : row.tech" :for="id" :changed="changed" :was="was"
    :disabled="row.disabled" @reset="resetRow(row)"
  >
    <p v-if="row.disabled && row.why" class="w-40 shrink-0 truncate text-end text-xs text-text-dim" :title="row.why">{{ row.why }}</p>
    <!-- a row of any kind may bring its own control (the seed with its dice): the row keeps its name, mark and reset -->
    <div v-else-if="$slots.default && row.kind !== 'slot'" class="w-40 shrink-0"><slot :id="id" /></div>
    <InspNumber
      v-else-if="row.kind === 'slider'" :id="id" :value="row.value" :step="row.step" :def="row.def" :auto="row.auto" :min="row.min" :max="row.max"
      :label="row.label" :disabled="row.disabled" :changed="changed" @update="row.set"
    />
    <InspSelect
      v-else-if="row.kind === 'select'" :id="id" :value="row.value" :options="row.options" :label="row.label" :disabled="row.disabled" :changed="changed"
      @update="row.set"
    />
    <input
      v-else-if="row.kind === 'text'" :id="id" type="text" :value="row.value" :placeholder="row.placeholder" :disabled="row.disabled"
      :class="[FIELD, changed ? 'border-accent2/60' : 'border-border']" @change="row.set(($event.target as HTMLInputElement).value)"
    />
    <!-- the form's own control (a seed with its dice): the slot gets the id for its field, in the controls' width -->
    <div v-else class="w-40 shrink-0"><slot :id="id" /></div>
  </InspRow>
</template>
