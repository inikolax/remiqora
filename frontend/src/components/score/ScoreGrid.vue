<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { PPT_MIN, PPT_MAX, laneRange, useScoreEditor } from './useScoreEditor'
import { musicianView } from './scoreUi'
import ScoreLane from './ScoreLane.vue'
import SectionsRibbon from './SectionsRibbon.vue'
import BarRuler from './BarRuler.vue'
import ChordsRow from './ChordsRow.vue'
import SelectionBar from './SelectionBar.vue'
import OverviewStrip from './OverviewStrip.vue'
import ScoreIcon from './ScoreIcon.vue'
import LyricsRow from './LyricsRow.vue'
import { vTip } from './quickTip'
import { mapLyrics } from '../../audio/score/lyricsMap'

/**
 * The editing surface: sections, bar numbers and chords over the two voices (Vocal big, Instrument thin and
 * collapsible), one horizontal scroll and zoom for all of them; the slim overview at the bottom is the scroll bar.
 * Keyboard: the grid takes focus and the editor's shortcuts (tools, arrows to move the selection, Space to play).
 */
const props = withDefaults(defineProps<{
  size?: 'panel' | 'full'
  /** Height of the Vocal lane when `fill` is off. */
  vocalHeight?: number
  compact?: boolean
  /** Fill the parent's height: the Vocal lane takes what the other rows leave. */
  fill?: boolean
  /** The song's plan tells YuE2 to ignore the chords: the row is dimmed (still editable). */
  chordsOff?: boolean
  /** The floating bar over the selected notes; off while the side panel shows the same controls. */
  selectionBar?: boolean
  /** "Sing with the chords of the notes", the form's switch, at the end of the chords row; null: not shown (a take's
   *  copy, no vocals, a continuation). It is also hidden while the score has no chords: nothing to choose then. */
  singChords?: boolean | null
  /** The plan is set by hand in the form's settings: the switch is shown but cannot be changed. */
  chordsLocked?: boolean
}>(), { size: 'panel', vocalHeight: 0, compact: false, fill: false, chordsOff: false, selectionBar: true, singChords: null, chordsLocked: false })
const emit = defineEmits<{ keyNote: [pitch: number]; 'update:singChords': [on: boolean]; planAuto: [] }>()

const ed = useScoreEditor()
const { ui } = ed
const { t } = useI18n()

const HEAD_H = 26
const MIN_VOCAL = 140
const helpId = `score-grid-help-${Math.random().toString(36).slice(2, 8)}`
const keysW = computed(() => (props.compact ? 30 : 46))
const vocalRow = computed(() => (props.size === 'full' ? 13 : 10))
const insRow = computed(() => (props.size === 'full' ? 7 : 6))
const fillH = ref(0)
// ---- the two lanes' heights: the border between them can be dragged (remembered in this browser, per size) ----
const insDefault = computed(() => (props.size === 'full' ? 110 : 84))
const baseVocal = computed(() => props.vocalHeight || (props.size === 'full' ? 360 : 220))
const insKey = computed(() => `remiqora.score.insH.${props.size}`)
function readIns(key: string): number | null {
  try { const v = Number(localStorage.getItem(key)); return Number.isFinite(v) && v >= 40 ? v : null } catch { return null }
}
const insOwn = ref<number | null>(readIns(insKey.value))
watch(insKey, (k) => { insOwn.value = readIns(k) })
const INS_MIN = 40
const insH = computed(() => insOwn.value ?? insDefault.value)
const vocalH = computed(() => {
  if (props.fill && fillH.value > 0) return Math.max(MIN_VOCAL, fillH.value - HEAD_H)
  // not filling: the Vocal gives (or takes) what the Instrument takes (or gives)
  return Math.max(MIN_VOCAL, baseVocal.value - (insH.value - insDefault.value))
})
/** The tallest the Instrument can get while the Vocal keeps its least height. */
function insMax(): number {
  return props.fill ? insH.value + Math.max(0, fillH.value - (MIN_VOCAL + HEAD_H)) : insDefault.value + Math.max(0, baseVocal.value - MIN_VOCAL)
}
function setIns(h: number, max: number): void {
  insOwn.value = Math.round(Math.max(INS_MIN, Math.min(max, h)))
}
function saveIns(): void {
  try {
    if (insOwn.value == null) localStorage.removeItem(insKey.value)
    else localStorage.setItem(insKey.value, String(insOwn.value))
  } catch { /* private window */ }
}
let split: { y0: number; h0: number; max: number } | null = null
function splitDown(e: PointerEvent): void {
  if (e.button !== 0) return
  ;(e.currentTarget as HTMLElement).setPointerCapture(e.pointerId)
  split = { y0: e.clientY, h0: insH.value, max: insMax() }
  e.preventDefault()
}
function splitMove(e: PointerEvent): void {
  if (split) setIns(split.h0 - (e.clientY - split.y0), split.max)
}
function splitUp(): void {
  if (!split) return
  split = null
  saveIns()
}
function splitReset(): void {
  insOwn.value = null
  saveIns()
}
function splitKey(e: KeyboardEvent): void {
  if (e.key !== 'ArrowUp' && e.key !== 'ArrowDown' && e.key !== 'Home') return
  e.preventDefault()
  e.stopPropagation()
  if (e.key === 'Home') { splitReset(); return }
  setIns(insH.value + (e.key === 'ArrowUp' ? 12 : -12), insMax())
  saveIns()
}

const root = ref<HTMLDivElement | null>(null)
const vocalBox = ref<HTMLDivElement | null>(null)
const insBox = ref<HTMLDivElement | null>(null)
// two spare bars after the last one; with the chords switch pinned over the row's end, at least its width, so the
// last bars can always be scrolled clear of it
const singBoxW = ref(0)
const contentW = computed(() => {
  const spare = ed.tpb.value * 2 * ui.ppt
  return ed.total.value * ui.ppt + Math.max(spare, singBoxW.value ? singBoxW.value + 12 : 0)
})
const maxScroll = computed(() => Math.max(0, contentW.value - ui.areaW))

watch(() => [ui.scrollX, maxScroll.value], () => {
  if (ui.scrollX > maxScroll.value) ui.scrollX = maxScroll.value
})

function onWheel(e: WheelEvent): void {
  const r = root.value?.getBoundingClientRect()
  if (e.ctrlKey || e.metaKey) {
    e.preventDefault()
    ed.setZoom(ui.ppt * (e.deltaY < 0 ? 1.15 : 1 / 1.15), r ? Math.max(0, e.clientX - r.left - keysW.value) : undefined)
    return
  }
  const dx = e.shiftKey ? e.deltaY : Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : 0
  if (!dx) return
  e.preventDefault()
  ui.scrollX = Math.max(0, Math.min(maxScroll.value, ui.scrollX + dx))
}

// the first view: from the bar where the music starts, about eight bars wide (the panel) or twelve (full screen)
function initialView(newScore = false): void {
  const s = ed.score.value
  const bars = props.size === 'full' ? 12 : props.compact ? 4 : 8
  // the panel and the full screen take turns: the other one keeps the place it was showing
  const leftTick = ui.scrollX / ui.ppt
  if (root.value) ui.areaW = Math.max(100, root.value.clientWidth - keysW.value - 2)
  // asked for from another view: these bars, not the usual first view
  if (ui.pendingBars) {
    const [from, to] = ui.pendingBars
    ui.pendingBars = null
    ed.showBars(from, to)
    return
  }
  ui.ppt = Math.max(PPT_MIN, Math.min(PPT_MAX, ui.areaW / (bars * ed.tpb.value)))
  if (!newScore && leftTick > 0) { ui.scrollX = leftTick * ui.ppt; return }
  const first = s.voices.vocal[0]?.start ?? s.voices.ins[0]?.start ?? Infinity
  const bar = Number.isFinite(first) ? ed.barAt(first) : 0
  ui.scrollX = Math.max(0, ed.barStart(bar) * ui.ppt - 4)
  if (newScore && !ui.playing) ui.cursorTick = ed.barStart(bar)
}
// a panel in a hidden tab has no width yet: the first view waits until it is shown
let viewed = false
watch(() => ed.loadVersion.value, () => {
  viewed = (root.value?.clientWidth ?? 0) > 0
  if (viewed) requestAnimationFrame(() => initialView(true))
})

// ---- the chords row: "for musicians", and "Sing with the chords of the notes" pinned at its end ----
const toggleMusician = (): void => { musicianView.value = !musicianView.value }
const chordsTitle = computed(() => {
  const base = `${t('score.toolbar.musician')}: ${t('score.toolbar.musicianTip')}`
  return props.chordsOff ? `${base} ${t('score.chords.notSungHint')}` : base
})
const showSing = computed(() => props.singChords != null && ed.score.value.chords.some((c) => !!c.name))
/** How much of the switch fits: the label and "Back to Auto" (wide), the label only, or the box alone. */
const singMode = computed<'full' | 'label' | 'box'>(() => {
  if (props.compact || ui.areaW < 480) return 'box'
  return ui.areaW >= 720 ? 'full' : 'label'
})
const singTitle = computed(() => {
  if (props.chordsLocked) return t('score.chords.singLockedTip')
  return props.singChords ? t('score.chords.singOnTip') : t('score.chords.singOffTip')
})
function onSing(e: Event): void {
  emit('update:singChords', (e.target as HTMLInputElement).checked)
}
const singBox = ref<HTMLDivElement | null>(null)
let singRo: ResizeObserver | null = null
watch(singBox, (el) => {
  singRo?.disconnect()
  singRo = null
  singBoxW.value = el?.offsetWidth ?? 0
  if (!el) return
  singRo = new ResizeObserver(() => { singBoxW.value = singBox.value?.offsetWidth ?? 0 })
  singRo.observe(el)
}, { flush: 'post' })

// ---- the words under the Vocal lane: whenever there are sung lines and a melody; a line that got no notes
//      still shows (yellow, over its share of the section), which is how one sees where the words fell ----
const lyricsMap = computed(() => (ed.score.value.voices.vocal.length ? mapLyrics(ed.score.value, ed.lyrics()) : null))
const showWords = computed(() => {
  const m = lyricsMap.value
  return !!m && m.hasLyrics && m.sections.some((s) => s.lines.some((l) => l.lineIndex >= 0))
})

// ---- the mini toolbar over the selection ----
/** The tops of the two canvases inside the grid, read from the layout (the head rows and borders sit above them). */
const laneTop = ref<{ vocal: number; ins: number }>({ vocal: 0, ins: 0 })
function measureLanes(): void {
  const r = root.value
  if (!r) return
  const rt = r.getBoundingClientRect().top + r.clientTop
  const topOf = (box: HTMLElement | null): number => {
    const cv = box?.querySelector('canvas')
    return cv ? cv.getBoundingClientRect().top - rt : 0
  }
  laneTop.value = { vocal: topOf(vocalBox.value), ins: topOf(insBox.value) }
}
watch(() => [vocalH.value, insH.value, ui.insCollapsed, props.compact, props.chordsOff, showWords.value], measureLanes, { flush: 'post' })

const selBox = computed(() => {
  const notes = ed.selectedNotes.value
  if (!notes.length || ui.dragging || ui.playing) return null
  const voice = notes.every((n) => n.voice === 'ins') ? 'ins' : 'vocal'
  if (voice === 'ins' && ui.insCollapsed) return null
  const ns = notes.filter((n) => n.voice === voice).map((n) => n.note)
  const minStart = Math.min(...ns.map((n) => n.start))
  const maxP = Math.max(...ns.map((n) => n.pitch))
  const rowH = voice === 'vocal' ? vocalRow.value : insRow.value
  const top = laneTop.value[voice]
  const laneH = voice === 'vocal' ? vocalH.value : insH.value
  const sy = Math.max(0, ui.scrollY[voice])
  const yIn = (laneRange(ed.score.value.voices[voice])[1] - maxP) * rowH - sy
  const kw = keysW.value
  const x = kw + minStart * ui.ppt - ui.scrollX
  if (x < kw - 40 || x > kw + ui.areaW) return null
  const y = top + Math.max(0, Math.min(laneH, yIn)) - 42
  const barW = props.compact ? 330 : 520
  // never higher than the chords row (sections 30 + bars 20)
  return { left: Math.max(4, Math.min(x - 20, kw + ui.areaW - barW)), top: Math.max(50, y) }
})

let ro: ResizeObserver | null = null
let fillRo: ResizeObserver | null = null
onMounted(() => {
  if (root.value) {
    ro = new ResizeObserver(() => {
      const w = root.value?.clientWidth ?? 0
      if (!w) return
      ui.areaW = Math.max(100, w - keysW.value - 2)
      measureLanes()
      if (!viewed) { viewed = true; requestAnimationFrame(() => initialView(ed.history.past.length === 0)) }
    })
    ro.observe(root.value)
  }
  if (vocalBox.value) {
    fillRo = new ResizeObserver(() => { if (props.fill) fillH.value = vocalBox.value?.clientHeight ?? 0 })
    fillRo.observe(vocalBox.value)
  }
  measureLanes()
})
watch(() => props.fill, (on) => { if (on) fillH.value = vocalBox.value?.clientHeight ?? 0 })
onBeforeUnmount(() => { ro?.disconnect(); fillRo?.disconnect(); singRo?.disconnect() })
function focusGrid(): void {
  root.value?.focus({ preventScroll: true })
}
defineExpose({ focusGrid })
</script>

<template>
  <div
    ref="root" class="relative flex select-none flex-col overflow-hidden rounded-[10px] border border-border bg-[#14141b] outline-none focus-visible:ring-2 focus-visible:ring-accent1/70"
    :class="{ 'h-full': fill }"
    dir="ltr" tabindex="0" role="group" :aria-label="t('score.grid.label')" :aria-describedby="helpId"
    @keydown="ed.onKey" @wheel="onWheel"
  >
    <p :id="helpId" class="sr-only">{{ t('score.grid.keysHelp') }}</p>
    <div class="flex h-[30px] shrink-0 border-b border-[#22222c]">
      <div class="grid shrink-0 place-items-center border-e border-border bg-panel text-[#6e6e80]" :style="{ width: `${keysW}px` }" :title="t('score.grid.sections')">
        <ScoreIcon name="section" class="h-3.5 w-3.5" aria-hidden="true" /><span class="sr-only">{{ t('score.grid.sections') }}</span>
      </div>
      <div class="min-w-0 flex-1"><SectionsRibbon /></div>
    </div>
    <div class="flex h-5 shrink-0 border-b border-[#22222c]">
      <div class="grid shrink-0 place-items-center border-e border-border bg-panel text-[#6e6e80]" :style="{ width: `${keysW}px` }" :title="t('score.grid.bars')">
        <ScoreIcon name="bars" class="h-3.5 w-3.5" aria-hidden="true" /><span class="sr-only">{{ t('score.grid.bars') }}</span>
      </div>
      <div class="min-w-0 flex-1"><BarRuler /></div>
    </div>
    <div class="flex h-[30px] shrink-0 border-b border-border">
      <!-- the chords gutter switches "for musicians": chord degrees on the chips -->
      <div class="grid shrink-0 place-items-center border-e border-border bg-panel" :style="{ width: `${keysW}px` }">
        <button
          v-tip="chordsTitle" type="button" class="se-q icon sg-mus" :aria-pressed="musicianView"
          :aria-label="`${t('score.grid.chords')}: ${t('score.toolbar.musician')}`"
          @click="toggleMusician"
        ><ScoreIcon name="chord" aria-hidden="true" /></button>
      </div>
      <div class="relative min-w-0 flex-1">
        <div class="h-full" :style="chordsOff ? { opacity: 0.45 } : undefined"><ChordsRow :show-roman="!compact" /></div>
        <!-- the form's "Sing with the chords of the notes": pinned over the row's end (the row scrolls under it, and
             the grid's scroll range grows by its width, so the last bars come out from under it) -->
        <div
          v-if="showSing" ref="singBox" class="sg-sing absolute inset-y-0 end-0 z-[1] flex items-center gap-2.5 border-s border-[#22222c] bg-[#14141b] text-[11.5px]"
          :class="singMode === 'box' ? 'px-2' : 'ps-2.5 pe-3'" :title="singTitle"
        >
          <label class="flex items-center gap-1.5 whitespace-nowrap" :class="chordsLocked ? 'cursor-default text-[#6e6e80]' : 'cursor-pointer text-[#a1a1b3] hover:text-text'">
            <input
              type="checkbox" class="sg-sing-box h-3.5 w-3.5 shrink-0 accent-accent1" :checked="!!singChords" :disabled="chordsLocked"
              :aria-label="singMode === 'box' ? t('score.chords.sing') : undefined" :aria-describedby="chordsLocked ? `${helpId}-sing` : undefined"
              @change="onSing"
            /><span v-if="singMode !== 'box'">{{ t('score.chords.sing') }}</span>
          </label>
          <span v-if="chordsLocked" :id="`${helpId}-sing`" class="sr-only">{{ t('score.chords.singLockedTip') }}</span>
          <button
            v-if="chordsLocked && singMode === 'full'" type="button"
            class="sg-auto whitespace-nowrap rounded text-[11.5px] text-accent hover:underline" @click="emit('planAuto')"
          >{{ t('score.chords.backToAuto') }}</button>
        </div>
      </div>
    </div>
    <div ref="vocalBox" :class="fill ? 'min-h-0 flex-1 overflow-hidden' : 'shrink-0'" :style="fill ? { minHeight: `${MIN_VOCAL + HEAD_H}px` } : undefined">
      <ScoreLane voice="vocal" :height="vocalH" :row-h="vocalRow" :keys-w="keysW" :compact="compact" @key-note="emit('keyNote', $event)" />
    </div>
    <LyricsRow v-if="showWords && lyricsMap" :map="lyricsMap" :keys-w="keysW" />
    <!-- the border between the lanes: drag it (or the arrows on it) to share the height; a double click resets -->
    <div
      v-if="!ui.insCollapsed" role="separator" aria-orientation="horizontal" tabindex="0" class="sg-split relative z-[3] -my-[3px] h-[6px] shrink-0 cursor-row-resize"
      :aria-label="t('score.rollUi.divider')" :aria-valuenow="insH" :aria-valuemin="INS_MIN" :title="t('score.rollUi.divider')"
      @pointerdown="splitDown" @pointermove="splitMove" @pointerup="splitUp" @pointercancel="splitUp" @dblclick="splitReset" @keydown="splitKey"
    ></div>
    <div ref="insBox" class="shrink-0">
      <ScoreLane voice="ins" :height="insH" :row-h="insRow" :keys-w="keysW" :compact="compact" @key-note="emit('keyNote', $event)" />
    </div>
    <!-- the overview is the horizontal scroll bar, under the note area -->
    <div class="flex shrink-0 border-t border-border">
      <div class="shrink-0 border-e border-border bg-panel" :style="{ width: `${keysW}px` }"></div>
      <div class="min-w-0 flex-1"><OverviewStrip slim /></div>
    </div>
    <div v-if="selBox && selectionBar" class="absolute z-10" :style="{ left: `${selBox.left}px`, top: `${selBox.top}px` }">
      <SelectionBar :compact="compact" />
    </div>
  </div>
</template>

<style scoped>
/* the lanes' border: a thin line with a grip in the middle, brighter on hover and while dragged */
.sg-split::after{content:'';position:absolute;left:50%;top:1px;width:36px;height:4px;margin-left:-18px;border-radius:99px;background:#3a3a48;opacity:0;transition:opacity .12s}
.sg-split:hover::after,.sg-split:focus-visible::after,.sg-split:active::after{opacity:1;background:#6e6e80}
.sg-split:focus-visible{outline:none}
.sg-split:focus-visible::after{background:var(--color-accent1)}
/* the chords gutter button: a quiet square that fits the 30 px row */
.se-q.sg-mus{width:24px;height:24px;color:#6e6e80}
.se-q.sg-mus svg{width:14px;height:14px}
.se-q.sg-mus[aria-pressed=true]{color:var(--color-accent)}
/* the chords switch over the row's end: a short fade on its start side, so chips slide under it rather than being cut */
.sg-sing::before{content:'';position:absolute;inset-block:0;inset-inline-end:100%;width:14px;background:linear-gradient(to right,transparent,#14141b);pointer-events:none}
.sg-sing-box:focus-visible,.sg-auto:focus-visible{outline:2px solid var(--color-accent1);outline-offset:2px}
.sg-sing-box:disabled{opacity:.5;cursor:default}
</style>
