<script setup lang="ts">
import { useI18n } from 'vue-i18n'

/**
 * The notes were set aside by themselves: both the words and the style changed since they were last sung (another
 * song). One dim line under the Melody button of YuE2's and ACE Music's forms, with the way back ("Sing to them").
 */
const emit = defineEmits<{ sing: [] }>()
const { t } = useI18n()
</script>

<template>
  <p class="flex flex-wrap items-center gap-x-1.5 text-xs text-text-dim" role="status">
    <span>{{ t('notesAside.changed') }}</span>
    <span aria-hidden="true">·</span>
    <button
      type="button" class="-my-1 inline-flex min-h-6 items-center rounded-md px-1 text-accent1-text underline-offset-2 hover:underline focus-visible:outline-2 focus-visible:outline-accent1"
      @click="emit('sing')"
    >{{ t('notesAside.sing') }}</button>
  </p>
</template>
