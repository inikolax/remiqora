<script setup lang="ts">
import { computed, useId } from 'vue'
import { useI18n } from 'vue-i18n'

/**
 * One choice of the simple form as a labelled segment with one dim line about the chosen option under it: the
 * quality step of every engine ("Draft · Normal · Final"), and YuE2's melody plan.
 *
 * `value` null means the form's values match no option (they were changed by hand in the detailed form): a fourth
 * chip "Own" shows as chosen, with its own hint and a link at the row's top right that puts the Normal step back
 * (`normal`). Nothing is ever reset without the user asking for it.
 */
const props = withDefaults(defineProps<{
  options: { id: string; label: string }[]
  value: string | null
  hint: string
  /** The row's name; the quality's by default. */
  label?: string
  /** The option "Put back …" brings back from "Own" ('' = no link: a row without an "Own" state). */
  normalId?: string
}>(), { label: '', normalId: 'normal' })
const emit = defineEmits<{ pick: [id: string]; normal: [] }>()
const { t } = useI18n()
const labelId = useId()
const hintId = useId()

const own = computed(() => props.value === null)
const normalLabel = computed(() => props.options.find((o) => o.id === props.normalId)?.label ?? '')
const columns = computed(() => props.options.length + (own.value ? 1 : 0))
</script>

<template>
  <div class="space-y-1.5">
    <div class="flex min-h-5 items-center gap-2">
      <span :id="labelId" class="text-[13px] font-medium text-text">{{ label || t('yueGen.qualityLabel') }}</span>
      <button
        v-if="own && normalLabel" type="button"
        class="-my-1 ms-auto inline-flex min-h-6 items-center rounded-md px-1 text-xs text-accent1-text underline-offset-2 hover:underline focus-visible:outline-2 focus-visible:outline-accent1"
        @click="emit('normal')"
      >{{ t('formMode.backTo', { name: normalLabel }) }}</button>
    </div>
    <div
      v-roving class="grid overflow-hidden rounded-lg border border-border text-xs" :style="{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }"
      role="radiogroup" :aria-labelledby="labelId" :aria-describedby="hintId"
    >
      <button
        v-for="o in options" :key="o.id" type="button" role="radio" :aria-checked="value === o.id"
        class="min-w-0 truncate px-2 py-2 transition-colors" :class="value === o.id ? 'bg-accent1/20 font-medium text-text' : 'text-text-dim hover:bg-panel-2 hover:text-text'"
        :title="o.label" @click="emit('pick', o.id)"
      >{{ o.label }}</button>
      <!-- the values set by hand: chosen, and nothing to pick (the link above brings a step back) -->
      <button v-if="own" type="button" role="radio" aria-checked="true" class="min-w-0 truncate bg-accent1/20 px-2 py-2 font-medium text-text">{{ t('yueGen.qualityNames.own') }}</button>
    </div>
    <p :id="hintId" class="text-xs leading-relaxed text-text-dim">{{ own ? t('formMode.ownHint') : hint }}</p>
  </div>
</template>
