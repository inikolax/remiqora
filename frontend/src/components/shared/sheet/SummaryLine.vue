<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, onUpdated, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { formMode } from '../../../composables/useFormMode'
import type { InspSection } from './useInspector'

/**
 * The sheet's bottom line: "Melody: … · Length: … · Quality: …". Each value is a quiet dotted-underline button that
 * presses "Settings" and opens its inspector section (the form's `open`). The slot sits at the end of the line
 * (the quality steps while "Settings" is not pressed); the `after` slot follows the links (the seed).
 */
export interface SummaryItem { label: string; value: string; section: InspSection }
/** `changed`: fine-tuning values set by hand in the settings. The simple sheet hides them but they are still sent, so
 *  it says how many, as a link to them (presses "Settings" on the fine tuning). */
/** `changedParams`: the same for values of "Parameters" the line does not say; alone, they open that section. */
/** `current`: the inspector section open and in sight now (useInspector `shown`): its links say aria-expanded. Each
 *  link is a toggle (the form's `open` is useInspector `linkToggle`): clicked again, it undoes what it showed. */
const props = defineProps<{ items: SummaryItem[]; changed?: number; changedParams?: number; current?: InspSection | null }>()
const emit = defineEmits<{ open: [section: InspSection] }>()
const { t } = useI18n()
const changedAll = computed(() => (props.changed ?? 0) + (props.changedParams ?? 0))
const changedIn = computed<InspSection>(() => (props.changed ? 'fine' : 'params'))

/** The `after` slot follows the links with a "·" of its own while the whole line fits beside them; moved down by
 *  the wrap it starts its line with no dot. Decided from the natural widths (the links on one line, the slot), not
 *  from where it landed, so showing the dot can never move it down and back. Not joined, the links take their line
 *  whole, so the slot never sits beside them without its dot. */
const root = ref<HTMLElement | null>(null)
const joined = ref(false)
function measure(): void {
  const r = root.value
  const after = r?.querySelector<HTMLElement>('.sum-after-in')
  if (!r || !after) return
  // each item carries its 20 px dot and the 4 px gap; the first one's is cut off (24 px), the box has 2 px at its end
  const links = [...r.querySelectorAll<HTMLElement>('.sum-items > .sum-item')].reduce((w, el) => w + el.getBoundingClientRect().width, 0) - 24 + 2
  const gap = parseFloat(getComputedStyle(r).columnGap) || 0
  joined.value = links + gap + 20 + after.getBoundingClientRect().width <= r.clientWidth + 0.5
}
let ro: ResizeObserver | null = null
onMounted(() => {
  ro = new ResizeObserver(() => measure())
  if (root.value) ro.observe(root.value)
  measure()
})
onUpdated(() => { void nextTick(measure) })
onBeforeUnmount(() => ro?.disconnect())
</script>

<template>
  <div ref="root" class="sum-line flex min-h-8 flex-wrap items-center gap-x-2 gap-y-1.5 text-[13.5px] text-text-dim">
    <!-- every item carries its "·" in front; the row starts 24 px (a dot and its gap) before the clipping box's edge, so the dot of an item that
         opens a line (the first one, or one moved down by the wrap) is cut off: dots only between items on a line,
         never one left hanging at a line's end -->
    <div class="sum-links min-w-0 overflow-hidden py-0.5 pe-0.5" :class="{ 'md:basis-full': $slots.after && !joined }"><div class="sum-items -ms-6 flex flex-wrap items-center gap-y-1.5">
      <span v-for="it in items" :key="it.label" class="sum-item inline-flex min-w-0 items-center gap-1 whitespace-nowrap" :class="{ 'sum-item-long': it.section === 'melody' }">
        <span class="w-5 shrink-0 text-center text-text-dim/40" aria-hidden="true">·</span>{{ it.label }}:
        <button
          type="button"
          class="min-w-0 truncate rounded text-text underline decoration-text-dim/50 decoration-dashed underline-offset-4 hover:decoration-text focus-visible:outline-2 focus-visible:outline-accent1"
          :aria-expanded="props.current === it.section" @click="emit('open', it.section)"
        >{{ it.value }}</button>
      </span>
      <span v-if="changedAll && formMode === 'simple'" class="sum-item inline-flex min-w-0 items-center gap-1 whitespace-nowrap">
        <span class="w-5 shrink-0 text-center text-text-dim/40" aria-hidden="true">·</span>
        <button
          type="button"
          class="min-w-0 truncate rounded text-accent2 underline decoration-accent2/50 decoration-dashed underline-offset-4 hover:decoration-accent2 focus-visible:outline-2 focus-visible:outline-accent1"
          :title="t('sheet.changedTip')" :aria-expanded="props.current === changedIn" @click="emit('open', changedIn)"
        >{{ t('sheet.changedN', { n: changedAll }) }}</button>
      </span>
    </div></div>
    <!-- right after the links (the seed): a line too narrow for it moves it whole to a line of its own -->
    <span v-if="$slots.after" class="sum-after inline-flex shrink-0 items-center">
      <span v-if="joined" class="sum-dot w-5 shrink-0 text-center text-text-dim/40" aria-hidden="true">·</span>
      <span class="sum-after-in inline-flex"><slot name="after" /></span>
    </span>
    <span class="sum-gap flex-1"></span>
    <slot />
  </div>
</template>
