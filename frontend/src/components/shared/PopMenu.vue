<script setup lang="ts">
import { nextTick, onBeforeUnmount, onMounted, ref, useId, watch } from 'vue'

/**
 * A button of a form's row that opens a small panel above the row: a choice that needs a word of explanation, or a
 * card, without the form getting longer. The panel is as wide as the row: the row is the positioned element
 * (`relative`), this component takes no box of its own. A press outside or Escape closes it.
 */
const props = defineProps<{
  label: string
  buttonClass?: unknown
  disabled?: boolean
  title?: string
  /** The button's name for assistive tech: its label and the current choice ("Melody: YuE2 composes"). */
  buttonLabel?: string
}>()
const open = defineModel<boolean>('open', { default: false })
const panelId = useId()
const root = ref<HTMLElement | null>(null)
const trigger = ref<HTMLButtonElement | null>(null)
const panel = ref<HTMLElement | null>(null)

function close(refocus = false): void {
  open.value = false
  if (refocus) trigger.value?.focus({ preventScroll: true })
}
// into the panel: the chosen option, else its first control. Without scrolling: the panel opens above the row inside
// the form's scroll box, and a plain focus() scrolled the whole page to it
watch(open, (is) => {
  if (!is) return
  void nextTick(() => (panel.value?.querySelector<HTMLElement>('[aria-checked="true"]') ?? panel.value?.querySelector<HTMLElement>('button, select, input') ?? panel.value)?.focus({ preventScroll: true }))
})
function onDocPointer(e: PointerEvent): void {
  if (open.value && root.value && !root.value.contains(e.target as Node)) close()
}
function onKey(e: KeyboardEvent): void {
  if (e.key !== 'Escape' || !open.value) return
  e.stopPropagation()
  // back to the button, unless the focus already went elsewhere on the page
  close(!!root.value?.contains(document.activeElement))
}
onMounted(() => {
  document.addEventListener('pointerdown', onDocPointer)
  window.addEventListener('keydown', onKey)
})
onBeforeUnmount(() => {
  document.removeEventListener('pointerdown', onDocPointer)
  window.removeEventListener('keydown', onKey)
})
</script>

<template>
  <div ref="root" class="contents">
    <button
      ref="trigger" type="button" :class="[props.buttonClass, open && 'border-accent1/60 bg-accent1/10']" :disabled="props.disabled" :title="props.title"
      :aria-label="props.buttonLabel" :aria-expanded="open" :aria-controls="open ? panelId : undefined" @click="open = !open"
    ><slot name="button" /></button>
    <div
      v-if="open" :id="panelId" ref="panel" role="dialog" :aria-label="props.label" tabindex="-1"
      class="absolute inset-x-0 bottom-full z-20 mb-2 max-h-[min(28rem,70dvh)] overflow-y-auto rounded-xl border border-text-dim/25 bg-panel p-2 shadow-2xl outline-none"
    ><slot :close="close" /></div>
  </div>
</template>
