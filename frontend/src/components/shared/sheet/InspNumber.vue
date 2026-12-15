<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { formatNum, parseNum, stepDecimals } from './num'

/**
 * A number of the inspector: a 160 px field (the value at the end, in the language's own notation) with a small
 * minus and plus. Empty shows the default (or "auto") as its placeholder, in the same notation as the section's
 * header. The arrow keys step too; the buttons are not Tab stops (the field is the control).
 */
const props = defineProps<{
  value: number | null
  step: number
  def?: number
  auto?: string
  min?: number
  max?: number
  label: string
  id?: string
  disabled?: boolean
  changed?: boolean
}>()
const emit = defineEmits<{ update: [v: number | null] }>()
const { t, locale } = useI18n()

const decimals = computed(() => stepDecimals(props.step))
const shown = computed(() => (props.value == null ? '' : formatNum(props.value, locale.value, decimals.value)))
const placeholder = computed(() => props.auto ?? (props.def != null ? formatNum(props.def, locale.value, decimals.value) : ''))

function onChange(e: Event): void {
  const input = e.target as HTMLInputElement
  const v = parseNum(input.value)
  emit('update', v)
  // an unreadable entry goes back to what the field holds
  input.value = v == null ? '' : formatNum(v, locale.value, decimals.value)
}
function nudge(dir: 1 | -1): void {
  if (props.disabled) return
  const base = props.value ?? props.def ?? props.min ?? 0
  let v = Number((base + dir * props.step).toFixed(decimals.value))
  if (props.min != null) v = Math.max(props.min, v)
  if (props.max != null) v = Math.min(props.max, v)
  emit('update', v)
}
function onKey(e: KeyboardEvent): void {
  if (e.key === 'ArrowUp' || e.key === 'ArrowDown') { e.preventDefault(); nudge(e.key === 'ArrowUp' ? 1 : -1) }
}
</script>

<template>
  <span
    class="insp-ctl inline-flex h-8 w-40 shrink-0 items-center rounded-lg border bg-panel-2 pe-1 focus-within:border-accent1 focus-within:outline-1 focus-within:outline-accent1"
    :class="[changed ? 'border-accent2/60' : 'border-border', disabled && 'opacity-50']"
  >
    <input
      :id="id" type="text" inputmode="decimal" :value="shown" :placeholder="placeholder" :aria-label="label" :disabled="disabled"
      class="h-full min-w-0 flex-1 bg-transparent ps-2.5 pe-1.5 text-end text-[13.5px] tabular-nums text-text outline-none placeholder:text-text-dim/70"
      @change="onChange" @keydown="onKey"
    />
    <button
      type="button" tabindex="-1" class="grid h-[22px] w-[22px] place-items-center rounded-[5px] bg-panel text-text-dim hover:text-text disabled:opacity-40"
      :disabled="disabled" :aria-label="t('sheet.less', { name: label })" @click="nudge(-1)"
    ><svg viewBox="0 0 24 24" class="h-3 w-3" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M5 12h14" /></svg></button>
    <button
      type="button" tabindex="-1" class="ms-0.5 grid h-[22px] w-[22px] place-items-center rounded-[5px] bg-panel text-text-dim hover:text-text disabled:opacity-40"
      :disabled="disabled" :aria-label="t('sheet.more', { name: label })" @click="nudge(1)"
    ><svg viewBox="0 0 24 24" class="h-3 w-3" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14" /></svg></button>
  </span>
</template>
