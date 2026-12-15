<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import type { ModelId } from '../../../types'
import SparklesIcon from '../icons/SparklesIcon.vue'
import { openAssistant } from '../../../views/create/assistantRun'

/**
 * The empty sheet, in the words' place (under the form's words row): one quiet line inviting the idea ("Describe the idea" opens the form's
 * Assistant window, nothing is sent from here), then the user's own ways in: "Paste your text" opens the text view,
 * "+ Verse" and "+ Chorus" a first block of that kind.
 */
/** `writing`: the assistant is writing the lyrics into this sheet now (lit as the fields are). */
const props = defineProps<{ engine: ModelId; writing?: boolean }>()
const emit = defineEmits<{ paste: []; verse: []; chorus: [] }>()
const { t } = useI18n()
const CHIP = 'inline-flex h-8 items-center gap-1.5 rounded-lg border border-border px-3 text-[13px] text-text-dim transition-colors hover:bg-panel-2 hover:text-text focus-visible:outline-2 focus-visible:outline-accent1'
</script>

<template>
  <!-- ef-sheet: on a window-high form it takes the words' height as the sheet of words does (engineForm.css). The
       words' row above it is the form's own, the same as over the words -->
  <div class="ef-sheet flex flex-col">
    <div class="flex min-h-[13rem] flex-1 flex-col justify-center rounded-[10px] border border-border bg-panel-2/30 px-6 py-8 sm:px-8" :class="{ 'idea-writing': writing }">
      <div class="max-w-[34rem] space-y-4">
        <p class="text-[14px] leading-relaxed text-text-dim">
          {{ t('sheet.start.lead') }}
          <button
            type="button" data-sheet-describe
            class="inline-flex items-center gap-1 rounded font-semibold text-accent1-text underline-offset-2 hover:underline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent1"
            aria-haspopup="dialog" @click="openAssistant(props.engine)"
          ><SparklesIcon class="h-3.5 w-3.5 shrink-0" />{{ t('sheet.start.describe') }}</button>
        </p>
        <div class="flex flex-wrap gap-2">
          <button type="button" :class="CHIP" @click="emit('paste')">{{ t('sheet.start.paste') }}</button>
          <button type="button" :class="CHIP" @click="emit('verse')"><span aria-hidden="true">+</span>{{ t('sheet.start.verseShort') }}</button>
          <button type="button" :class="CHIP" @click="emit('chorus')"><span aria-hidden="true">+</span>{{ t('sheet.start.chorus') }}</button>
        </div>
      </div>
    </div>
  </div>
</template>
