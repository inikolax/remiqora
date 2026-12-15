<script setup lang="ts">
import { nextTick, onBeforeUnmount, onMounted, ref, useId, watch } from 'vue'

/**
 * A button of a form's row that opens a small panel: a choice that needs a word of explanation, or a card. The panel
 * is as wide as the row: the row is the positioned element (`relative`), this component takes no box of its own. A
 * press outside or Escape closes it.
 * `inline` (the engine forms): the panel opens in the flow right under the button, as an accordion that pushes what is
 * below down, instead of over the fields above it (a popover above a row covered the style the user had just typed).
 * The row must wrap (flex-wrap): the panel takes a line of its own. Only the button or Escape closes it then.
 */
const props = defineProps<{
  label: string
  buttonClass?: unknown
  disabled?: boolean
  title?: string
  /** The button's name for assistive tech: its label and the current choice ("Melody: YuE2 composes"). */
  buttonLabel?: string
  inline?: boolean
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
  void nextTick(() => {
    if (props.inline) panel.value?.scrollIntoView({ block: 'nearest' })
    else fitAbove()
    ;(panel.value?.querySelector<HTMLElement>('[aria-checked="true"]') ?? panel.value?.querySelector<HTMLElement>('button, select, input') ?? panel.value)?.focus({ preventScroll: true })
  })
})
/** The panel opens above the row: no taller than the room between the row and the top of what would cut it (a box
 *  that scrolls, or the form's panel when its columns let it run over the groups above), so its own scroll shows
 *  the rest instead of the top being cut off. The row's room depends on the form's layout: measured on each open. */
function fitAbove(): void {
  const el = panel.value
  const row = el?.offsetParent as HTMLElement | null
  if (!el || !row) return
  let top = 8
  for (let up = row.parentElement; up; up = up.parentElement) {
    const cs = getComputedStyle(up)
    // a box given up to its parent's grid (display: contents) cuts nothing
    if (cs.display === 'contents') continue
    if (up.classList.contains('ef-panel') || /auto|scroll|hidden|clip/.test(cs.overflowY)) {
      top = Math.max(top, up.getBoundingClientRect().top + 8)
      break
    }
  }
  const room = row.getBoundingClientRect().top - 8 - top
  el.style.maxHeight = `${Math.round(Math.max(160, Math.min(448, window.innerHeight * 0.7, room)))}px`
}
function onDocPointer(e: PointerEvent): void {
  if (open.value && !props.inline && root.value && !root.value.contains(e.target as Node)) close()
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
      v-if="open" :id="panelId" ref="panel" :role="props.inline ? 'region' : 'dialog'" :aria-label="props.label" tabindex="-1"
      :class="props.inline
        ? 'ef-accordion w-full basis-full scroll-my-3 rounded-[10px] border border-border bg-panel-2/40 p-2 outline-none'
        : 'absolute inset-x-0 bottom-full z-20 mb-2 max-h-[min(28rem,70dvh)] overflow-y-auto rounded-xl border border-text-dim/25 bg-panel p-2 shadow-2xl outline-none'"
    ><slot :close="close" /></div>
  </div>
</template>
