<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { copyBar, newId, repeatBarToEnd, snapFloor } from '../../audio/samplerProject'
import type { Hit } from '../../audio/samplerProject'
import { COLORS, drawPlayhead, drawRuler, drawTimeLines, fitCanvas, roundRect } from './rollCanvas'
import type { TimeView } from './rollCanvas'

/**
 * A drum track's grid: one row per pad (its name at the left: a click plays it), the grid steps across. A click
 * toggles a hit at the step; dragging along paints (or clears, when the first click cleared). Above it two helpers
 * for the bar last clicked: repeat it to the end, copy it to another bar. Props in, `edit` / `commit` out, like the
 * piano roll. It takes the focus on a click (as the roll does), so keys played on it stay inside its panel.
 */
const props = withDefaults(defineProps<{
  hits: Hit[]
  pads: string[]
  ticksPerBar: number
  ticksPerBeat: number
  totalTicks: number
  step: number
  zoom: number
  playhead?: number | null
  loop?: [number, number] | null
  follow?: boolean
  /** The clip's own length in bars, when the grid shows more (a bar past the end to grow into). */
  bars?: number | null
  /** Pads lit while they are played (the computer keyboard or a MIDI keyboard). */
  lit?: number[]
}>(), { playhead: null, loop: null, follow: false, bars: null, lit: () => [] })
const emit = defineEmits<{
  edit: [hits: Hit[]]
  commit: []
  audition: [pad: number, vel: number]
  seek: [tick: number]
  zoom: [pxPerQuarter: number]
}>()
const { t } = useI18n()

const ROW = 28
const NAMES_W = 112
const RULER_H = 22
const TPQ = 24

const root = ref<HTMLDivElement | null>(null)
const scroller = ref<HTMLDivElement | null>(null)
const body = ref<HTMLCanvasElement | null>(null)
const ruler = ref<HTMLCanvasElement | null>(null)
const view = ref({ w: 0, h: 0, x: 0 })
const ppt = computed(() => props.zoom / TPQ)
const contentW = computed(() => Math.max(view.value.w, Math.ceil(props.totalTicks * ppt.value) + 80))
const bars = computed(() => Math.max(1, props.bars ?? Math.round(props.totalTicks / props.ticksPerBar)))
const litSet = computed(() => new Set(props.lit))
/** The pad clicked on its name, lit while the pointer holds it. */
const padDown = ref<number | null>(null)
/** The bar the helpers work on: the one last clicked. */
const bar = ref(0)
const copyTo = ref(1)
watch(bars, (n) => { bar.value = Math.min(bar.value, n - 1); copyTo.value = Math.min(copyTo.value, n - 1) })

const timeView = (): TimeView => ({
  ppt: ppt.value, scrollPx: view.value.x, width: view.value.w, ticksPerBar: props.ticksPerBar, ticksPerBeat: props.ticksPerBeat,
  step: props.step, totalTicks: props.totalTicks,
})

let frame = 0
function invalidate(): void {
  if (!frame) frame = requestAnimationFrame(() => { frame = 0; draw() })
}
function draw(): void {
  const v = view.value
  const tv = timeView()
  const h = props.pads.length * ROW
  const g = fitCanvas(body.value, v.w, h)
  if (g) {
    g.fillStyle = COLORS.bg
    g.fillRect(0, 0, v.w, h)
    // every other beat shaded, as on a step sequencer
    const beatPx = props.ticksPerBeat * ppt.value
    for (let b = Math.floor(v.x / beatPx); b * beatPx < v.x + v.w; b++) {
      if (b % 2) { g.fillStyle = 'rgba(255,255,255,0.045)'; g.fillRect(b * beatPx - v.x, 0, beatPx, h) }
    }
    const cell = Math.max(4, props.step * ppt.value - 2)
    const cellW = Math.min(cell, 22)
    // every empty step a faint cell, the beat's first step a little brighter: the grid is there without hunting for it
    const stepPx = props.step * ppt.value
    if (stepPx >= 6) {
      const beatEvery = Math.max(1, Math.round(props.ticksPerBeat / props.step))
      for (let i = Math.floor(v.x / stepPx); i * stepPx < v.x + v.w; i++) {
        if (i * props.step >= props.totalTicks) break
        g.fillStyle = i % beatEvery === 0 ? 'rgba(255,255,255,0.10)' : 'rgba(255,255,255,0.055)'
        for (let r = 0; r < props.pads.length; r++) {
          roundRect(g, i * stepPx - v.x + 1, r * ROW + 4, cellW, ROW - 8, 3)
          g.fill()
        }
      }
    }
    for (const p of litSet.value) {
      if (p < 0 || p >= props.pads.length) continue
      g.fillStyle = 'rgba(147,51,234,0.16)'
      g.fillRect(0, p * ROW, v.w, ROW)
    }
    for (let r = 1; r < props.pads.length; r++) { g.fillStyle = 'rgba(255,255,255,0.06)'; g.fillRect(0, r * ROW, v.w, 1) }
    drawTimeLines(g, tv, h)
    for (const hit of props.hits) {
      const x = hit.start * ppt.value - v.x
      if (x < -cell || x > v.w) continue
      g.globalAlpha = 0.45 + 0.55 * (hit.vel / 127)
      g.fillStyle = COLORS.note
      roundRect(g, x + 1, hit.pad * ROW + 4, cellW, ROW - 8, 3)
      g.fill()
      g.globalAlpha = 1
      g.strokeStyle = COLORS.noteEdge
      g.stroke()
    }
    drawPlayhead(g, tv, h, props.playhead)
  }
  const rg = fitCanvas(ruler.value, v.w, RULER_H)
  if (rg) drawRuler(rg, tv, RULER_H, props.loop, props.playhead)
}
function onScroll(): void {
  const s = scroller.value
  if (!s) return
  view.value = { ...view.value, x: s.scrollLeft }
  invalidate()
}
let ro: ResizeObserver | null = null
onMounted(() => {
  const s = scroller.value
  if (!s) return
  ro = new ResizeObserver(() => { view.value = { w: s.clientWidth, h: s.clientHeight, x: s.scrollLeft }; invalidate() })
  ro.observe(s)
  view.value = { w: s.clientWidth, h: s.clientHeight, x: 0 }
})
onBeforeUnmount(() => { ro?.disconnect(); if (frame) cancelAnimationFrame(frame) })
watch(() => [props.hits, props.zoom, props.step, props.totalTicks, props.loop, props.pads, props.lit], invalidate)
watch(() => props.playhead, (ph) => {
  invalidate()
  const s = scroller.value
  if (!props.follow || ph == null || !s) return
  const x = ph * ppt.value
  if (x > s.scrollLeft + s.clientWidth - 24 || x < s.scrollLeft) s.scrollLeft = Math.max(0, x - 40)
})

// ---- painting hits ----
let painting: { add: boolean; pad: number; done: Set<number>; changed: boolean } | null = null
function cellAt(e: PointerEvent): { pad: number; tick: number } | null {
  const r = body.value!.getBoundingClientRect()
  const x = e.clientX - r.left + view.value.x
  const pad = Math.floor((e.clientY - r.top) / ROW)
  const tick = snapFloor(x / ppt.value, props.step)
  if (pad < 0 || pad >= props.pads.length || tick >= props.totalTicks) return null
  return { pad, tick }
}
/** Sets one cell on or off; true when it changed. */
function setCell(pad: number, tick: number, on: boolean, list: Hit[]): Hit[] | null {
  const i = list.findIndex((h) => h.pad === pad && h.start >= tick && h.start < tick + props.step)
  if (on && i < 0) return [...list, { id: newId('h'), pad, start: tick, vel: 100 }].sort((a, b) => a.start - b.start || a.pad - b.pad)
  if (!on && i >= 0) return list.filter((_, j) => j !== i)
  return null
}
function onDown(e: PointerEvent): void {
  if (e.button !== 0) return
  e.preventDefault()
  root.value?.focus({ preventScroll: true })
  const c = cellAt(e)
  if (!c) return
  bar.value = Math.floor(c.tick / props.ticksPerBar)
  const has = props.hits.some((h) => h.pad === c.pad && h.start >= c.tick && h.start < c.tick + props.step)
  painting = { add: !has, pad: c.pad, done: new Set([c.tick]), changed: false }
  const next = setCell(c.pad, c.tick, !has, props.hits)
  if (next) { painting.changed = true; emit('edit', next) }
  if (!has) emit('audition', c.pad, 100)
  window.addEventListener('pointermove', onMove)
  window.addEventListener('pointerup', onUp)
}
function onMove(e: PointerEvent): void {
  if (!painting) return
  const c = cellAt(e)
  if (!c || painting.done.has(c.tick)) return
  painting.done.add(c.tick)
  // the row of the first click: a drag paints along it
  const next = setCell(painting.pad, c.tick, painting.add, props.hits)
  if (next) { painting.changed = true; emit('edit', next) }
}
function onUp(): void {
  window.removeEventListener('pointermove', onMove)
  window.removeEventListener('pointerup', onUp)
  if (painting?.changed) emit('commit')
  painting = null
}
onBeforeUnmount(onUp)

function onPadDown(i: number): void {
  root.value?.focus({ preventScroll: true })
  padDown.value = i
  emit('audition', i, 100)
  const up = (): void => { padDown.value = null; window.removeEventListener('pointerup', up); window.removeEventListener('pointercancel', up) }
  window.addEventListener('pointerup', up)
  window.addEventListener('pointercancel', up)
}
function onRulerDown(e: PointerEvent): void {
  root.value?.focus({ preventScroll: true })
  const r = ruler.value!.getBoundingClientRect()
  emit('seek', snapFloor(Math.max(0, (e.clientX - r.left + view.value.x) / ppt.value), props.step))
}
function onWheel(e: WheelEvent): void {
  if (!e.ctrlKey && !e.metaKey) return
  e.preventDefault()
  emit('zoom', Math.max(8, Math.min(240, props.zoom * (e.deltaY < 0 ? 1.15 : 1 / 1.15))))
}

function repeat(): void {
  emit('edit', repeatBarToEnd(props.hits, bar.value, props.ticksPerBar, bars.value))
  emit('commit')
}
function copy(): void {
  emit('edit', copyBar(props.hits, bar.value, copyTo.value, props.ticksPerBar))
  emit('commit')
}
function clearBar(): void {
  const a = bar.value * props.ticksPerBar
  emit('edit', props.hits.filter((h) => h.start < a || h.start >= a + props.ticksPerBar))
  emit('commit')
}
</script>

<template>
  <div ref="root" class="dg flex min-h-0 flex-1 flex-col outline-none" tabindex="0" role="application" :aria-label="t('sampler.drums.label')">
    <!-- the helpers for the bar last clicked -->
    <div class="flex shrink-0 flex-wrap items-center gap-1.5 border-b border-border px-2 py-1.5 text-[12px] text-text-dim">
      <label class="flex items-center gap-1.5">
        {{ t('sampler.drums.bar') }}
        <select v-model.number="bar" class="se-input h-[26px] !px-1.5">
          <option v-for="b in bars" :key="b" :value="b - 1">{{ b }}</option>
        </select>
      </label>
      <button type="button" class="se-q" :disabled="bar >= bars - 1" @click="repeat">{{ t('sampler.drums.repeat') }}</button>
      <span class="se-vsep"></span>
      <label class="flex items-center gap-1.5">
        {{ t('sampler.drums.copyTo') }}
        <select v-model.number="copyTo" class="se-input h-[26px] !px-1.5">
          <option v-for="b in bars" :key="b" :value="b - 1">{{ b }}</option>
        </select>
      </label>
      <button type="button" class="se-q" :disabled="copyTo === bar" @click="copy">{{ t('sampler.drums.copy') }}</button>
      <span class="se-vsep"></span>
      <button type="button" class="se-q" @click="clearBar">{{ t('sampler.drums.clearBar') }}</button>
    </div>
    <div class="flex shrink-0" :style="{ height: `${RULER_H}px` }">
      <div class="shrink-0 border-b border-e border-border bg-panel" :style="{ width: `${NAMES_W}px` }"></div>
      <canvas ref="ruler" class="block min-w-0 flex-1 cursor-pointer" @pointerdown="onRulerDown"></canvas>
    </div>
    <div class="flex min-h-0 flex-1 overflow-y-auto">
      <div class="shrink-0 border-e border-border bg-panel" :style="{ width: `${NAMES_W}px` }">
        <button
          v-for="(p, i) in pads" :key="i" type="button" tabindex="-1"
          class="flex w-full items-center truncate px-2.5 text-start text-[12px] text-text-dim hover:bg-panel-2 hover:text-text"
          :class="{ 'dg-lit': padDown === i || litSet.has(i) }"
          :style="{ height: `${ROW}px` }" :title="t('sampler.drums.padTip')" @pointerdown.prevent="onPadDown(i)"
        >{{ p }}</button>
      </div>
      <div ref="scroller" class="relative min-w-0 flex-1 overflow-x-auto overflow-y-hidden" @scroll="onScroll" @wheel="onWheel">
        <div class="relative" :style="{ width: `${contentW}px`, height: `${pads.length * ROW}px` }">
          <canvas ref="body" class="sticky left-0 top-0 block cursor-pointer" @pointerdown="onDown"></canvas>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.dg:focus-visible{box-shadow:inset 0 0 0 1px var(--color-accent1)}
.dg-lit{background:rgba(147,51,234,0.35);color:var(--color-text)}
</style>
