<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import { melodyStrips } from './useMelodyStrips'

/** "With melody | Text only" in the lyrics' header: the strips beside the lines, or the words alone (remembered). */
const { t } = useI18n()
</script>

<template>
  <div v-roving class="ef-seg inline-flex shrink-0 overflow-hidden rounded-lg border border-border" role="radiogroup" :aria-label="t('sheet.melodyView')">
    <button
      v-for="on in [true, false]" :key="String(on)" type="button" role="radio" :aria-checked="melodyStrips === on"
      class="transition-colors" :class="melodyStrips === on ? 'bg-status-done/15 font-medium text-text' : 'text-text-dim hover:text-text'"
      @click="melodyStrips = on"
    >{{ on ? t('sheet.withMelody') : t('sheet.textOnly') }}</button>
  </div>
</template>
