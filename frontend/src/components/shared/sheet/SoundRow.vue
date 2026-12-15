<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { afterPress } from '../engineForm'

/**
 * The sheet's "Style" row, the same block in every engine's form, 52 px folded: for a style made of tags (YuE2,
 * ACE-Step's own lyrics) one line of the tags that fit, "+N" for the rest and a chevron; for a style written as
 * phrases (`text`: ACE Music, Stable Audio, ACE-Step's "By description") the text's first line, cut short. A click (or
 * Tab into it) unfolds the editor in place, downward. The editor (the slot, a TagInput or a textarea) stays mounted
 * while folded, only visually hidden: a check or a help fix can still focus it, and the focus itself unfolds it. The
 * folded line is a picture of the editor (aria-hidden); the chevron is its way in. The `folded` slot adds a quiet note
 * at the folded line's end (a choice that is on but lives in the editor).
 */
const props = defineProps<{ modelValue: string; label: string; placeholder: string; editorId: string; hint?: string; text?: boolean }>()
const { t } = useI18n()

const tags = computed(() => (props.text ? [] : props.modelValue.split(',').map((s) => s.trim()).filter(Boolean)))
/** A phrase style's folded line: its words on one line. */
const line1 = computed(() => props.modelValue.replace(/\s+/g, ' ').trim())
const pinned = ref(false)
const focused = ref(false)
const shown = computed(() => pinned.value || focused.value)

const line = ref<HTMLElement | null>(null)
const hidden = ref(0)
function measure(): void {
  const box = line.value
  if (!box) return
  const edge = box.getBoundingClientRect().right
  const rtl = getComputedStyle(box).direction === 'rtl'
  const start = box.getBoundingClientRect().left
  let n = 0
  box.querySelectorAll<HTMLElement>('[data-tag]').forEach((c) => {
    const r = c.getBoundingClientRect()
    const over = c !== box.querySelector('[data-tag]') && (rtl ? r.left < start - 1 : r.right > edge + 1)
    if (over) n++
    // a chip cut by the edge is counted in "+N" and not shown half: the line ends on whole chips
    c.style.visibility = over ? 'hidden' : ''
  })
  hidden.value = n
}
let ro: ResizeObserver | null = null
onMounted(() => { ro = new ResizeObserver(measure); if (line.value) ro.observe(line.value); measure() })
onBeforeUnmount(() => ro?.disconnect())
watch(tags, () => void nextTick(measure))
watch(shown, (s) => { if (!s) void nextTick(measure) })

function unfold(): void {
  pinned.value = true
  void nextTick(() => document.querySelector<HTMLElement>(`#${props.editorId} input, #${props.editorId}`)?.focus())
}
const toggleEl = ref<HTMLButtonElement | null>(null)
function fold(): void {
  pinned.value = false
  focused.value = false
  void nextTick(() => toggleEl.value?.focus())
}
/** The focus left the editor: it folds at once, or, when a press below took the focus, right after that press's click
 *  (afterPress), so what was pressed does not move up from under the pointer first. */
function onFocusOut(e: FocusEvent): void {
  const box = e.currentTarget as HTMLElement
  const to = e.relatedTarget as Node | null
  if (to && box.contains(to)) return
  afterPress(() => { if (!box.contains(document.activeElement)) focused.value = false })
}
</script>

<template>
  <div class="ef-sound shrink-0 border-b border-border">
    <!-- folded: the tags in one line -->
    <div v-show="!shown" class="flex h-[3.25rem] cursor-pointer items-center gap-2 pe-3 ps-4" @click="unfold">
      <span class="w-[4.75rem] shrink-0 text-[13px] text-text-dim">{{ label }}</span>
      <div ref="line" class="flex min-w-0 flex-1 gap-1.5 overflow-hidden" aria-hidden="true">
        <span v-if="text && line1" class="truncate text-[14px] leading-7 text-text">{{ line1 }}</span>
        <span v-else-if="!tags.length" class="truncate text-[14px] leading-7 text-text-dim/70">{{ placeholder }}</span>
        <!-- inline-block, not flex: the ellipsis needs the text in the chip's own box. A chip is never wider than the line, so
             only a lone tag longer than the line is cut (with an ellipsis, the whole tag in its title) -->
        <span v-for="tg in tags" :key="tg" data-tag class="inline-block h-7 max-w-full shrink-0 truncate rounded-lg bg-panel-2 px-2.5 text-[13.5px] leading-7 text-text" :title="tg">{{ tg }}</span>
      </div>
      <slot name="folded" />
      <span v-if="hidden" class="inline-flex h-7 shrink-0 items-center rounded-lg border border-border px-2 text-[13px] tabular-nums text-accent1-text" aria-hidden="true">+{{ hidden }}</span>
      <button
        ref="toggleEl" type="button"
        class="flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-text-dim hover:bg-panel-2 hover:text-text focus-visible:outline-2 focus-visible:outline-accent1"
        :aria-expanded="false" :aria-label="text ? t('sheet.styleEdit', { label }) : t('sheet.soundEdit', { label, n: tags.length })" @click.stop="unfold"
      ><svg viewBox="0 0 24 24" class="h-4 w-4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg></button>
    </div>
    <!-- unfolded: the editor, in place -->
    <div :class="shown ? 'space-y-2.5 bg-panel-2/40 px-4 pb-3.5 pt-3' : 'sr-only'" @focusin="focused = true" @focusout="onFocusOut">
      <div class="flex items-center gap-2 text-[13px] text-text-dim">
        <label :for="editorId" class="font-semibold text-text">{{ label }}</label>
        <span v-if="hint" class="min-w-0 flex-1 truncate" :title="hint">{{ hint }}</span>
        <span v-else class="flex-1"></span>
        <slot name="actions" />
        <button
          type="button"
          class="flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-text-dim hover:bg-panel-2 hover:text-text focus-visible:outline-2 focus-visible:outline-accent1"
          :aria-expanded="true" :aria-label="t('sheet.soundFold', { label })" @click="fold"
        ><svg viewBox="0 0 24 24" class="h-4 w-4 rotate-180" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg></button>
      </div>
      <slot />
    </div>
  </div>
</template>
