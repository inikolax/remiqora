<script setup lang="ts">
import { computed, ref, useId } from 'vue'
import { useI18n } from 'vue-i18n'

/**
 * The length of a take in seconds, in the form itself: a strip of common lengths, a seconds field at the end of the
 * same row, and the range in words under it while the seconds are typed (ACE-Step, Stable Audio and ACE Music).
 *
 * The field mirrors a chosen preset; typing a preset's value chooses it, any other number takes the presets' choice
 * off. A number out of range is kept while it is typed: the field turns red and the line under it says what the take
 * will get; leaving the field clamps it. A value is sent to the form only inside the range, so the form never holds
 * one the server would refuse. "," and "." both work as the decimal sign; numbers show in the locale's (ru: 2,5).
 */
const props = withDefaults(defineProps<{
  modelValue: number
  presets: number[]
  min: number
  max: number
  step: number
  /** The range in words (or why the length is what it is), under the row. */
  hint: string
  /** Who makes the take, for the out-of-range line ("Medium makes at most 120 s"). */
  who: string
  /** An "Auto" chip first: the model picks the length (the field is then empty). */
  auto?: boolean
  isAuto?: boolean
  inputId?: string
}>(), { auto: false, isAuto: false, inputId: undefined })
const emit = defineEmits<{ 'update:modelValue': [seconds: number]; auto: [] }>()
const { t, locale } = useI18n()
const labelId = useId()
const hintId = useId()

const numberFormat = computed(() => new Intl.NumberFormat(locale.value, { maximumFractionDigits: 1, useGrouping: false }))
const fmt = (n: number): string => numberFormat.value.format(n)
const presetLabel = (s: number): string => (s < 60 ? t('sa3Gen.lengthSeconds', { n: fmt(s) }) : t('yueGen.length.minutes', { n: fmt(s / 60) }))

/** What is in the field while it has the focus: the user's own text, not reformatted under the caret. */
const text = ref('')
const editing = ref(false)
const shown = computed(() => (editing.value ? text.value : props.isAuto ? '' : fmt(props.modelValue)))
/** The typed text as a number (either decimal sign), or null when it is not one. */
function parse(raw: string): number | null {
  const s = raw.trim().replace(',', '.')
  if (!s) return null
  const v = Number(s)
  return Number.isFinite(v) ? v : null
}
const clamp = (v: number): number => Math.min(props.max, Math.max(props.min, v))
/** On the step (whole seconds, or halves for sounds) and in range; the rounding keeps 2.5 from becoming 2.5000001. */
const snap = (v: number): number => clamp(Math.round(Math.round(v / props.step) * props.step * 10) / 10)
const typed = computed(() => (editing.value ? parse(text.value) : null))
const tooLong = computed(() => typed.value != null && typed.value > props.max)
const tooShort = computed(() => typed.value != null && typed.value < props.min)
const outOfRange = computed(() => tooLong.value || tooShort.value)
const line = computed(() => {
  if (tooLong.value) return t('formMode.length.tooLong', { model: props.who, max: fmt(props.max) })
  if (tooShort.value) return t('formMode.length.tooShort', { model: props.who, min: fmt(props.min) })
  return props.hint
})

function onFocus(): void {
  text.value = props.isAuto ? '' : fmt(props.modelValue)
  editing.value = true
}
function onInput(e: Event): void {
  text.value = (e.target as HTMLInputElement).value
  const v = parse(text.value)
  if (v != null && v >= props.min && v <= props.max) emit('update:modelValue', snap(v))
}
function onBlur(): void {
  const v = parse(text.value)
  editing.value = false
  // emptied: back to the model's choice where there is one, else the value stays as it was
  if (v == null) { if (!text.value.trim() && props.auto) emit('auto'); return }
  emit('update:modelValue', snap(v))
}
</script>

<template>
  <!-- the label above the row (a field's label in its group); the range under it only while the seconds are typed
       (or are out of range): read with the field either way -->
  <div>
    <span :id="labelId" class="ef-label">{{ t('yueGen.length.label') }}</span>
    <div class="flex flex-wrap items-center gap-x-2.5 gap-y-2">
      <div v-roving class="ef-seg ef-seg-tight inline-flex min-w-0 overflow-hidden rounded-lg border border-border" role="radiogroup" :aria-labelledby="labelId">
        <button
          v-if="auto" type="button" role="radio" :aria-checked="isAuto"
          class="whitespace-nowrap px-2.5 transition-colors" :class="isAuto ? 'bg-accent1/20 font-medium text-text' : 'text-text-dim hover:bg-panel-2 hover:text-text'"
          @click="emit('auto')"
        >{{ t('yueGen.length.auto') }}</button>
        <button
          v-for="s in presets" :key="s" type="button" role="radio" :aria-checked="!isAuto && modelValue === s"
          class="whitespace-nowrap px-2.5 tabular-nums transition-colors" :class="!isAuto && modelValue === s ? 'bg-accent1/20 font-medium text-text' : 'text-text-dim hover:bg-panel-2 hover:text-text'"
          @click="emit('update:modelValue', s)"
        >{{ presetLabel(s) }}</button>
      </div>
      <!-- any other length: the seconds themselves -->
      <span class="ms-auto inline-flex shrink-0 items-center gap-1.5 text-[13px] text-text-dim">
        <input
          :id="inputId" type="text" inputmode="decimal" autocomplete="off" :value="shown" placeholder="—"
          class="h-8 w-16 rounded-lg border px-2.5 text-end text-[14.5px] font-semibold tabular-nums text-text placeholder:font-normal placeholder:text-text-dim focus:outline-none"
          :class="outOfRange ? 'border-status-failed/70 bg-status-failed/10' : 'border-border bg-panel-2 focus:border-accent1'"
          :aria-label="t('formMode.length.field')" :aria-invalid="outOfRange || undefined" :aria-describedby="hintId"
          @focus="onFocus" @input="onInput" @blur="onBlur" @keydown.enter="($event.target as HTMLInputElement).blur()"
        />
        <span aria-hidden="true">{{ t('common.secondsUnit') }}</span>
      </span>
    </div>
    <p :id="hintId" class="ef-hint" :class="[editing ? 'mt-1.5' : 'sr-only', outOfRange ? 'text-status-failed' : 'text-text-dim']" aria-live="polite">{{ line }}</p>
  </div>
</template>
