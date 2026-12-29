<script setup lang="ts">
import { ref, useId, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { useDialogA11y } from '../../composables/useDialogA11y'

/**
 * The frame of a small window: its title, a body that scrolls, the buttons under it; Escape, the ✕ and a click beside it
 * close it, the focus stays inside. `view`: what the body shows; when it changes, the focus stays in the window even
 * though the button that had it is gone. `aside`: out of sight for a while, for a window of the page that asks
 * something. A window over this one goes into the `over` slot.
 */
const props = defineProps<{ title: string; view?: unknown; aside?: boolean }>()
const emit = defineEmits<{ close: [] }>()
const { t } = useI18n()
const el = ref<HTMLElement | null>(null)
const titleId = useId()
const { onKeydown } = useDialogA11y(el, () => true, () => emit('close'))
watch(() => props.view, () => { if (el.value && !el.value.contains(document.activeElement)) el.value.focus() }, { flush: 'post' })
</script>

<template>
  <Teleport to="body">
    <div v-show="!aside" class="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-3 sm:p-4" @mousedown.self="emit('close')">
      <div
        ref="el" role="dialog" aria-modal="true" :aria-labelledby="titleId" tabindex="-1"
        class="flex max-h-[calc(100dvh-2rem)] w-full max-w-[560px] flex-col overflow-hidden rounded-xl border border-border bg-panel shadow-2xl outline-none" @keydown="onKeydown"
      >
        <header class="flex min-h-14 shrink-0 items-center gap-4 border-b border-border pe-3.5 ps-5">
          <h2 :id="titleId" class="min-w-0 flex-1 truncate text-base font-semibold text-text">{{ title }}</h2>
          <button
            type="button" class="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-text-dim hover:bg-panel-2 hover:text-text focus-visible:outline-2 focus-visible:outline-accent1"
            :aria-label="t('downloadDialog.close')" @click="emit('close')"
          >✕</button>
        </header>
        <div class="min-h-0 flex-1 space-y-4 overflow-y-auto px-5 py-4"><slot /></div>
        <footer v-if="$slots.foot" class="flex shrink-0 flex-wrap items-center justify-end gap-2 border-t border-border px-5 py-3"><slot name="foot" /></footer>
      </div>
    </div>
    <slot name="over" />
  </Teleport>
</template>
