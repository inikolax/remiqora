<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, shallowRef, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { chordAt, displayChord } from '../../audio/score'
import { mapLyrics } from '../../audio/score/lyricsMap'
import type { LineMap, SectionMap } from '../../audio/score/lyricsMap'
import { useScoreEditor } from './useScoreEditor'
import { SECTION_COLORS, sectionLabel } from './scoreUi'
import SimpleLine from './SimpleLine.vue'
import ScoreIcon from './ScoreIcon.vue'
import { NOTES_ENGINE_NAME, useNotesEngine } from './checksEngine'

/**
 * "By words": the melody over the lyrics. Every sung line is a row with its notes as joined dots and its syllables
 * under them; dots move up and down along the scale. Each section has a quiet head (name, bars, "Open in the piano
 * roll"). The same Score as the piano roll, so edits, undo and the selection are shared. Lines are drawn only near
 * the visible part of the list (each keeps its 144 px meanwhile). One quiet line on top says the syllables under the
 * dots are the editor's guess (one per note, in order): the engine lays the words itself.
 */
const props = withDefaults(defineProps<{ large?: boolean }>(), { large: false })
const emit = defineEmits<{ fromSong: []; piano: []; draw: [] }>()
const ed = useScoreEditor()
const { ui } = ed
const { t } = useI18n()
const engine = useNotesEngine()

const map = computed(() => mapLyrics(ed.score.value, ed.lyrics()))
const hasVocal = computed(() => ed.score.value.voices.vocal.length > 0)
const shown = computed(() => map.value.sections.filter((s) => s.lines.length))

// ---- pitch range of each section (frozen while a dot is dragged, so the card does not jump) ----
const ranges = computed(() => {
  const out = new Map<string, [number, number]>()
  for (const s of map.value.sections) {
    const ps = s.lines.flatMap((l) => l.notes.map((n) => n.pitch))
    let lo = ps.length ? Math.min(...ps) - 2 : 60
    let hi = ps.length ? Math.max(...ps) + 2 : 72
    if (hi - lo < 12) { const mid = (hi + lo) / 2; lo = Math.floor(mid - 6); hi = lo + 12 }
    out.set(secKey(s), [lo, hi])
  }
  return out
})
const frozen = shallowRef<Map<string, [number, number]> | null>(null)
function onDrag(on: boolean): void {
  frozen.value = on ? new Map(ranges.value) : null
}
const rangeOf = (s: SectionMap): [number, number] => (frozen.value ?? ranges.value).get(secKey(s)) ?? ranges.value.get(secKey(s)) ?? [60, 72]
function secKey(s: SectionMap): string { return s.section?.id ?? 'all' }

function title(s: SectionMap): string {
  return s.section ? sectionLabel(ed.score.value, s.section, t) : t('score.simple.noSection')
}
function barsText(s: SectionMap): string {
  const a = s.startBar + 1
  const b = s.startBar + Math.max(1, s.bars)
  return a === b ? t('score.simple.bar', { n: a }) : t('score.simple.bars', { from: a, to: b })
}
/** The section's chords, bar by bar, for the head's tooltip. */
function chords(s: SectionMap): string | undefined {
  const names: string[] = []
  const max = 16
  for (let b = s.startBar; b < s.startBar + Math.min(s.bars, max); b++) {
    const c = chordAt(ed.score.value, b, 0)
    names.push(c ? displayChord(c.name) : '—')
  }
  if (!names.some((n) => n !== '—')) return undefined
  return `${names.join(' — ')}${s.bars > max ? ' …' : ''}`
}
/** "Open in the piano roll": the roll shows the section's bars, the cursor at its start. */
function openInRoll(s: SectionMap): void {
  if (s.section) ui.simpleSection = s.section.id
  ui.cursorTick = ed.barStart(s.startBar)
  // the grid fits these bars once it is up and has measured its width
  ui.pendingBars = [s.startBar, s.startBar + Math.max(1, s.bars)]
  ui.view = 'roll'
}
function touch(s: SectionMap, l?: LineMap): void {
  if (s.section) ui.simpleSection = s.section.id
  if (l) markLine(l)
}
/** The line in hand, as its text and which line of that text it is: the form lights the same line in the lyrics. */
function markLine(l: LineMap): void {
  if (!l.text) return
  let nth = 0
  for (const x of shown.value) for (const y of x.lines) {
    if (y.key === l.key) { if (ui.simpleLine?.key !== l.key || ui.simpleLine.text !== l.text || ui.simpleLine.nth !== nth) ui.simpleLine = { key: l.key, text: l.text, nth }; return }
    if (y.text === l.text) nth++
  }
}

// ---- width of the drawing ----
const scroller = ref<HTMLDivElement | null>(null)
const drawW = ref(600)
const compact = ref(false)
let ro: ResizeObserver | null = null
function measure(): void {
  const el = scroller.value
  if (!el) return
  // the list's padding 24, the line's padding 16, its three buttons on the end side (3 × 28 + gaps) unless compact
  compact.value = el.clientWidth < 620
  drawW.value = Math.max(220, Math.floor(el.clientWidth - 24 - 16 - (compact.value ? 0 : 98)))
}

// ---- only the cards near the view are drawn (by scroll position: no IntersectionObserver, which stalls in a
// background tab) ----
const visible = shallowRef<Set<string>>(new Set())
const observed = new Map<string, HTMLElement>()
function observe(key: string, el: unknown): void {
  if (el instanceof HTMLElement) observed.set(key, el)
  else observed.delete(key)
}
const MARGIN = 500
function updateVisible(): void {
  const box = scroller.value
  if (!box) return
  const top = box.scrollTop - MARGIN
  const bottom = box.scrollTop + box.clientHeight + MARGIN
  const next = new Set<string>()
  for (const [key, el] of observed) {
    const y = el.offsetTop
    if (y + el.offsetHeight >= top && y <= bottom) next.add(key)
  }
  const cur = visible.value
  if (next.size !== cur.size || [...next].some((k) => !cur.has(k))) visible.value = next
}
let raf = 0
function onScroll(): void {
  if (raf) return
  raf = requestAnimationFrame(() => { raf = 0; updateVisible() })
  // a background tab runs no frames: still update soon
  setTimeout(() => { if (raf) { cancelAnimationFrame(raf); raf = 0; updateVisible() } }, 120)
}
onMounted(() => {
  measure()
  if (scroller.value) { ro = new ResizeObserver(() => { measure(); onScroll() }); ro.observe(scroller.value) }
  void nextTick(updateVisible)
})
// the list changes (lyrics typed, a section added, the whole score replaced: the same number of lines under new
// keys): recount after it is drawn
watch(() => shown.value.flatMap((x) => x.lines.map((l) => l.key)).join(','), () => void nextTick(updateVisible))
watch(compact, () => void nextTick(updateVisible))
onBeforeUnmount(() => { ro?.disconnect(); if (raf) cancelAnimationFrame(raf) })

// the line under the cursor while playing comes into view
const playingKey = computed(() => {
  const tk = ui.playTick
  if (tk == null) return null
  for (const s of shown.value) for (const l of s.lines) if (tk >= l.start && tk < l.end) return l.key
  return null
})
watch(playingKey, (k) => {
  if (k) for (const s of shown.value) for (const l of s.lines) if (l.key === k) markLine(l)
  if (!k || !ui.follow) return
  void nextTick(() => {
    const el = observed.get(k)
    const box = scroller.value
    if (!el || !box) return
    const r = el.getBoundingClientRect()
    const b = box.getBoundingClientRect()
    if (r.top < b.top || r.bottom > b.bottom) box.scrollTo({ top: box.scrollTop + r.top - b.top - 40, behavior: 'smooth' })
  })
})
</script>

<template>
  <div
    ref="scroller" class="se-simple relative overflow-y-auto rounded-[10px] bg-panel p-3" :class="props.large ? 'min-h-[200px] flex-1' : 'h-[480px]'"
    role="region" :aria-label="t('score.simple.label')" @scroll.passive="onScroll"
  >
    <div v-if="!map.hasLyrics" class="mx-auto my-10 flex max-w-[440px] flex-col items-center gap-1.5 text-center">
      <ScoreIcon name="words" class="mb-1 h-5 w-5 text-text-dim" />
      <p class="m-0 text-[13px] font-semibold text-text">{{ t('score.simple.noLyricsTitle') }}</p>
      <p class="m-0 text-[12.5px] leading-relaxed text-text-dim">{{ t('score.simple.noLyrics') }}</p>
      <button type="button" class="se-q mt-2" @click="ui.view = 'roll'"><ScoreIcon name="roll" />{{ t('score.layout.openRoll') }}</button>
    </div>
    <div v-else-if="!hasVocal" class="mx-auto my-10 flex max-w-[480px] flex-col items-center gap-1.5 text-center">
      <ScoreIcon name="notes" class="mb-1 h-5 w-5 text-text-dim" />
      <p class="m-0 text-[13px] font-semibold text-text">{{ t('score.simple.noVocalTitle') }}</p>
      <p class="m-0 text-[12.5px] leading-relaxed text-text-dim">{{ t('score.simple.noVocal') }}</p>
      <div class="mt-2 flex flex-wrap justify-center gap-1">
        <button type="button" class="se-q" @click="emit('fromSong')"><ScoreIcon name="song" />{{ t('score.simple.fromSong') }}</button>
        <button type="button" class="se-q" @click="emit('piano')"><ScoreIcon name="piano" />{{ t('score.simple.piano') }}</button>
        <button type="button" class="se-q" @click="emit('draw')"><ScoreIcon name="pencil" />{{ t('score.simple.draw') }}</button>
      </div>
    </div>
    <template v-else>
      <p class="m-0 mb-2 flex items-start gap-1.5 text-[12px] leading-snug text-text-dim"><span class="shrink-0 font-semibold text-[#a9a9bb]" aria-hidden="true">≈</span><span>{{ t('score.layout.approxLine', { engine: NOTES_ENGINE_NAME[engine] }) }}</span></p>
      <section v-for="s in shown" :key="secKey(s)" class="mb-3 flex flex-col gap-1" @focusin="touch(s)">
        <div class="sticky top-[-12px] z-10 -mx-3 flex h-9 items-center gap-2 bg-panel px-3" :title="chords(s)">
          <span class="ms-1 h-2 w-2 shrink-0 rounded-full" :style="{ background: SECTION_COLORS[s.type][1] }" aria-hidden="true"></span>
          <h3 class="m-0 shrink-0 whitespace-nowrap text-[13px] font-semibold text-text">{{ title(s) }}</h3>
          <span class="min-w-0 truncate text-[12px] text-text-dim">{{ barsText(s) }}</span>
          <span class="flex-1"></span>
          <button
            type="button" class="se-q" :class="{ icon: compact }" :title="t('score.simple.openRoll')" :aria-label="t('score.simple.openRoll')"
            @click="openInRoll(s)"
          ><ScoreIcon name="roll" /><span v-if="!compact">{{ t('score.simple.openRoll') }}</span></button>
        </div>
        <div v-for="l in s.lines" :key="l.key" :ref="(el) => observe(l.key, el)" :data-key="l.key" :data-line="l.text" class="min-h-[144px]" @focusin="markLine(l)" @pointerdown="markLine(l)">
          <SimpleLine
            v-if="visible.has(l.key)" :line="l" :section-type="s.type" :lo="rangeOf(s)[0]" :hi="rangeOf(s)[1]" :width="drawW"
            :active="ui.simpleLine?.key === l.key" :compact="compact" @drag="onDrag" @touch="touch(s, l)"
          />
        </div>
      </section>
      <p v-if="map.unmatchedLines" class="m-0 flex items-center gap-1.5 text-[12px] text-status-queued"><ScoreIcon name="warn" class="h-3.5 w-3.5 shrink-0" />{{ t('score.simple.unmatched', { n: map.unmatchedLines }) }}</p>
    </template>
  </div>
</template>
