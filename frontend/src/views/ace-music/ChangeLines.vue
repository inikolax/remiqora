<script setup lang="ts">
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { followingLine, inPart, isSung, isTag, linesOf, tagText, tickLine } from '../../utils/songChange'
import type { ChangeDraft } from '../../utils/songChange'

/**
 * The song's lyrics by lines: the ones sung in the chosen part are ticked and, unless `drop`, rewritten in place. Under
 * them what is sung next (the engine reads on from there), which can be said by hand when the ticks do not tell.
 */
const props = defineProps<{ draft: ChangeDraft; drop?: boolean }>()
const { t } = useI18n()

const lines = computed(() => linesOf(props.draft.lyrics))
const shown = computed(() => lines.value.map((text, i) => ({ text, i })).filter((l) => l.text.trim()))
function tick(i: number): void {
  const d = props.draft
  Object.assign(d, { lines: tickLine(d.lines, i, lines.value), after: null })
}
const next = computed(() => followingLine(props.draft))
const picking = ref(false)
/** The lines that can follow: after the ticked ones, else any. */
const later = computed(() => lines.value.map((text, i) => ({ text: text.trim(), i })).filter((l) => isSung(l.text) && l.i > (props.draft.lines?.[1] ?? -1)))
function pickNext(e: Event): void {
  Object.assign(props.draft, { after: Number((e.target as HTMLSelectElement).value) })
  picking.value = false
}
</script>

<template>
  <div>
    <p class="mb-1.5 text-[13px] font-semibold text-text">{{ t('aceMusic.change.lines.label') }} <span class="ms-1 font-normal text-text-dim">{{ t(drop ? 'aceMusic.change.lines.dropSub' : 'aceMusic.change.lines.sub') }}</span></p>
    <ul class="mb-1.5 max-h-[17rem] overflow-y-auto rounded-[10px] border border-border bg-panel-2 px-2.5 py-1 text-[13.5px]">
      <li v-for="l in shown" :key="l.i" class="flex items-center gap-2.5" :class="isTag(l.text) ? 'min-h-6 pt-1 text-xs text-text-dim' : 'min-h-[31px]'">
        <template v-if="isTag(l.text)"><span dir="auto" class="min-w-0 truncate" :title="tagText(l.text)">{{ tagText(l.text) }}</span></template>
        <template v-else-if="inPart(draft, l.i) && !drop">
          <input type="checkbox" checked class="h-[15px] w-[15px] shrink-0 accent-accent1" :aria-label="`${t('aceMusic.change.lines.box')}: ${l.text}`" @change="tick(l.i)" />
          <input
            type="text" dir="auto" maxlength="400" :value="draft.edits[l.i] ?? l.text.trim()" :aria-label="`${t('aceMusic.change.lines.text')}: ${l.text}`"
            class="h-7 min-w-0 flex-1 rounded-md border border-border bg-panel px-2 text-text focus:border-accent1 focus:outline-1 focus:outline-accent1"
            @input="draft.edits[l.i] = ($event.target as HTMLInputElement).value"
          />
        </template>
        <label v-else class="flex min-w-0 flex-1 cursor-pointer items-center gap-2.5 py-1" :class="inPart(draft, l.i) ? 'text-text' : 'text-text-dim hover:text-text'">
          <input type="checkbox" :checked="inPart(draft, l.i)" class="h-[15px] w-[15px] shrink-0 accent-accent1" @change="tick(l.i)" />
          <span class="sr-only">{{ t('aceMusic.change.lines.box') }}: </span><span dir="auto" class="min-w-0" :class="drop && inPart(draft, l.i) ? 'line-through decoration-status-failed' : ''">{{ l.text.trim() }}</span>
        </label>
      </li>
    </ul>
    <p v-if="!drop" class="mb-2 flex flex-wrap items-center gap-x-1.5 text-[12.5px] leading-normal text-text-dim">
      <span>{{ next === 'unknown' ? t('aceMusic.change.lines.nextUnknown') : next == null ? t('aceMusic.change.lines.nextNone') : t('aceMusic.change.lines.next', { line: lines[next]?.trim() }) }}</span>
      <select
        v-if="picking" class="h-7 max-w-full rounded-md border border-border bg-panel-2 px-1.5 text-[12.5px] text-text" :aria-label="t('aceMusic.change.lines.pick')" :value="next === 'unknown' ? -1 : next ?? -1" @change="pickNext"
      >
        <option :value="-1">{{ t('aceMusic.change.lines.skip') }}</option>
        <option v-for="l in later" :key="l.i" :value="l.i">{{ l.text }}</option>
      </select>
      <button v-else-if="later.length" type="button" class="rounded text-accent1-text underline-offset-2 hover:underline focus-visible:outline-2 focus-visible:outline-accent1" @click="picking = true">{{ t(next === 'unknown' ? 'aceMusic.change.lines.say' : 'aceMusic.change.lines.other') }}</button>
    </p>
  </div>
</template>
