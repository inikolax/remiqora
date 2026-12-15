<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import DiceIcon from '../icons/DiceIcon.vue'
import { formatNum, parseNum } from './num'

/**
 * The seed as a field with its dice: empty is a random seed (the dice pressed), a number is that seed. Two of these
 * show one value (the inspector's "Parameters" row and the sheet's bottom line): the form owns the state and its own
 * rules (clamping, what an emptied field means) in the `update` handler both call.
 * The dice is a toggle: pressed while the seed is random; pressing it with a number set makes the seed random again,
 * pressing it while random brings back the seed the form keeps (`kept`), or the last number this field showed, or a
 * new random one.
 */
const props = defineProps<{ value: number | null; kept?: number | null; id?: string; label: string }>()
const emit = defineEmits<{ update: [v: number | null] }>()
const { t, locale } = useI18n()

const MAX = 2147483647
const shown = computed(() => (props.value == null ? '' : formatNum(props.value, locale.value)))
const random = computed(() => props.value == null)
// the last number set, for the dice to bring back
const last = ref<number | null>(props.value)
watch(() => props.value, (v) => { if (v != null) last.value = v })

function onChange(e: Event): void {
  const input = e.target as HTMLInputElement
  emit('update', parseNum(input.value))
  // the form may clamp the number or read it as random: the field shows what it holds
  input.value = shown.value
}
function dice(): void {
  if (!random.value) { emit('update', null); return }
  const k = props.kept
  emit('update', typeof k === 'number' && Number.isInteger(k) ? k : last.value ?? Math.floor(Math.random() * (MAX + 1)))
}
</script>

<template>
  <span class="flex min-w-0 gap-1.5">
    <input
      :id="id" type="text" inputmode="numeric" autocomplete="off" :value="shown" :placeholder="t('formMode.params.random')" :aria-label="label"
      class="h-8 w-full min-w-0 rounded-lg border bg-panel-2 px-2.5 text-end text-[13.5px] tabular-nums text-text placeholder:text-text-dim/60 focus:border-accent1 focus:outline-1 focus:outline-accent1"
      :class="random ? 'border-border' : 'border-accent2/60'" @change="onChange"
    />
    <button
      type="button" class="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border focus-visible:outline-2 focus-visible:outline-accent1"
      :class="random ? 'border-accent1/60 bg-accent1/15 text-text' : 'border-border text-text-dim hover:text-text'"
      :aria-pressed="random" :title="t('yueGen.randomSeed')" :aria-label="t('yueGen.randomSeed')" @click="dice"
    ><DiceIcon class="h-[18px] w-[18px]" /></button>
  </span>
</template>
