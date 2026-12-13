<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import ScoreIcon from '../../components/score/ScoreIcon.vue'

/**
 * "Sing to these notes" put a take's notes, words and style into the form: ONE dim line says so, under the style of
 * YuE2's and ACE Music's forms, with a look at the notes and the way back ("Put back as it was"). Create keeps its own
 * label: it sings them.
 */
const props = defineProps<{ n: number | null; title?: string; open?: boolean }>()
const emit = defineEmits<{ open: []; undo: [] }>()
const { t } = useI18n()
const text = computed(() => (props.n != null
  ? t('notesTaken.take', { n: props.n })
  : t('notesTaken.track', { title: props.title || t('create.untitled') })))
const LINK = '-my-1 ms-1 inline-flex min-h-6 items-center rounded-md px-1 text-accent1-text underline-offset-2 hover:underline focus-visible:outline-2 focus-visible:outline-accent1'
</script>

<template>
  <p class="flex items-start gap-1.5 text-xs text-text-dim">
    <ScoreIcon name="notes" class="mt-px h-3.5 w-3.5 shrink-0" />
    <span class="min-w-0">
      <span role="status">{{ text }}</span>
      <span class="whitespace-nowrap">
        <template v-if="!props.open">
          <button type="button" :class="LINK" @click="emit('open')">{{ t('notesTaken.open') }}</button>
          <span aria-hidden="true">·</span>
        </template>
        <button type="button" :class="LINK" @click="emit('undo')">{{ t('notesTaken.undo') }}</button>
      </span>
    </span>
  </p>
</template>
