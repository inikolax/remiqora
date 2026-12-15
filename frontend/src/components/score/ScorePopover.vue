<script lang="ts">
/** The open cards, the newest last: Escape closes only the newest (a menu opened from another menu). */
const openCards: symbol[] = []
</script>

<script setup lang="ts">
import { nextTick, onBeforeUnmount, ref, watch } from 'vue'

/**
 * A small floating card under (or over) an anchor: the chips' menus, the chord picker, the section menu. Teleported
 * to the body so the grid's overflow does not clip it; closes on a click outside or Escape and gives the focus back.
 */
const props = withDefaults(defineProps<{
  open: boolean
  anchor: HTMLElement | null
  /** Or a point (client coordinates) when there is no element to hang it on. */
  at?: { x: number; y: number } | null
  label?: string
  width?: number
}>(), { at: null, label: '', width: 0 })
const emit = defineEmits<{ close: [] }>()

const el = ref<HTMLDivElement | null>(null)
const pos = ref<{ left: number; top: number; maxHeight: number | null }>({ left: 0, top: 0, maxHeight: null })

/**
 * Under the anchor when the card fits there; over it when it does not and there is more room above; never past the
 * window: a card taller than the room it gets scrolls inside (a long sound list, an unfolded submenu).
 */
function place(): void {
  const card = el.value
  if (!card) return
  const r = props.anchor?.getBoundingClientRect()
  const ax = r ? r.left : props.at?.x ?? 0
  const below = r ? r.bottom + 6 : props.at?.y ?? 0
  const aboveEdge = r ? r.top - 6 : props.at?.y ?? 0
  // the card's own height, not the one it was capped to last time
  card.style.maxHeight = 'none'
  card.style.removeProperty('--pop-h')
  const w = card.offsetWidth
  const h = card.offsetHeight
  const roomBelow = window.innerHeight - 8 - below
  const roomAbove = aboveEdge - 8
  const left = Math.max(8, Math.min(ax, window.innerWidth - w - 8))
  if (h <= roomBelow || roomBelow >= roomAbove) {
    pos.value = { left, top: below, maxHeight: h > roomBelow ? Math.max(120, roomBelow) : null }
  } else {
    const shown = Math.min(h, roomAbove)
    pos.value = { left, top: Math.max(8, aboveEdge - shown), maxHeight: h > roomAbove ? roomAbove : null }
  }
  card.style.maxHeight = pos.value.maxHeight != null ? `${pos.value.maxHeight}px` : ''
  // what is left inside the border: content that scrolls its own parts caps itself to it
  if (pos.value.maxHeight != null) card.style.setProperty('--pop-h', `${pos.value.maxHeight - 2}px`)
}

function onDown(e: PointerEvent): void {
  const t = e.target as Node
  if (el.value?.contains(t) || props.anchor?.contains(t)) return
  emit('close')
}
/** Escape closes it wherever the focus is (also on the button it opened from, or nowhere). */
const me = Symbol('card')
function onKey(e: KeyboardEvent): void {
  if (e.key !== 'Escape' || openCards[openCards.length - 1] !== me) return
  e.stopPropagation()
  e.preventDefault()
  close()
}
function forget(): void {
  const i = openCards.indexOf(me)
  if (i >= 0) openCards.splice(i, 1)
}
function close(): void {
  emit('close')
  // no scroll: a clip wider than the view would jump the timeline to its start
  props.anchor?.focus?.({ preventScroll: true })
}

watch(() => props.open, async (open) => {
  if (open) {
    await nextTick()
    place()
    window.addEventListener('pointerdown', onDown, true)
    forget()
    openCards.push(me)
    window.addEventListener('keydown', onKey, true)
    window.addEventListener('resize', place)
    const first = el.value?.querySelector<HTMLElement>('[data-autofocus]') ?? el.value?.querySelector<HTMLElement>('button:not([disabled]), input, select')
    first?.focus({ preventScroll: true })
  } else {
    forget()
    window.removeEventListener('pointerdown', onDown, true)
    window.removeEventListener('keydown', onKey, true)
    window.removeEventListener('resize', place)
  }
}, { immediate: true })
onBeforeUnmount(() => {
  forget()
  window.removeEventListener('pointerdown', onDown, true)
  window.removeEventListener('keydown', onKey, true)
  window.removeEventListener('resize', place)
})
defineExpose({ place })
</script>

<template>
  <Teleport to="body">
    <div
      v-if="open" ref="el" role="dialog" :aria-label="label || undefined"
      class="score-pop fixed z-[70] max-w-[calc(100vw-16px)] rounded-xl border border-[#3a3a4a] bg-[#1e1e28] text-text shadow-[0_18px_50px_rgba(0,0,0,.55),0_2px_8px_rgba(0,0,0,.4)]"
      :style="{ left: `${pos.left}px`, top: `${pos.top}px`, width: width ? `${width}px` : undefined, maxHeight: pos.maxHeight != null ? `${pos.maxHeight}px` : undefined, overflowY: pos.maxHeight != null ? 'auto' : undefined }"
    >
      <slot />
    </div>
  </Teleport>
</template>
