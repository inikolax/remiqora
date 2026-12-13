<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import ScoreIcon from '../../components/score/ScoreIcon.vue'

/**
 * A yes/no question of the Melody panel ("Think the melody and chords through first", "Sing with the chords from the
 * notes"), indented under its way like the panel's other sub-rows. `locked` says the plan is set by hand in the
 * manual tuning: the box shows what is sent but cannot be changed, and "Back to Auto" frees it. `quiet`: no question
 * to ask (YuE2 is writing, the notes have no chords), the label is a dim line of its own.
 */
const props = defineProps<{ id: string; label: string; hint?: string; checked?: boolean; locked?: string; quiet?: boolean }>()
const emit = defineEmits<{ change: [on: boolean]; auto: [] }>()
const { t } = useI18n()
const AUTO = 'rounded text-xs text-accent1-text underline-offset-2 hover:underline focus-visible:outline-2 focus-visible:outline-accent1'
</script>

<template>
  <div v-if="props.quiet" class="space-y-0.5 pb-1.5 pe-2.5 ps-7 text-xs text-text-dim">
    <p :id="props.id" class="flex items-center gap-1.5"><ScoreIcon name="chord" class="h-3.5 w-3.5 shrink-0" />{{ props.label }}</p>
    <p v-if="props.locked">{{ props.locked }} <button type="button" :class="AUTO" @click="emit('auto')">{{ t('yueGen.melody.planAuto') }}</button></p>
  </div>
  <div v-else class="flex items-start gap-2 pb-1.5 pe-2.5 ps-7 pt-0.5">
    <input
      :id="props.id" type="checkbox" class="mt-0.5 h-4 w-4 shrink-0 cursor-pointer accent-accent1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent1 disabled:cursor-not-allowed disabled:opacity-50"
      :checked="props.checked" :disabled="!!props.locked" :aria-describedby="`${props.id}-hint`"
      @change="emit('change', ($event.target as HTMLInputElement).checked)"
    />
    <div class="min-w-0">
      <label :for="props.id" class="block text-[13px]" :class="props.locked ? 'text-text-dim' : 'cursor-pointer text-text'">{{ props.label }}</label>
      <p :id="`${props.id}-hint`" class="text-xs text-text-dim">{{ props.locked || props.hint }}</p>
      <button v-if="props.locked" type="button" :class="[AUTO, 'mt-0.5']" @click="emit('auto')">{{ t('yueGen.melody.planAuto') }}</button>
    </div>
  </div>
</template>
