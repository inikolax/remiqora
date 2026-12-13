<script setup lang="ts">
import { computed, nextTick, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { sameMeter, setMeterFrom, snapDown } from '../../audio/score'
import type { Meter } from '../../audio/score'
import { useScoreEditor } from './useScoreEditor'
import ScorePopover from './ScorePopover.vue'

/** Bar numbers: a click moves the playback start there, a drag marks bars to loop. A bar where the meter changes
 *  shows it ("7/8"); the right click sets the meter from that bar on. */
const ed = useScoreEditor()
const { ui } = ed
const { t } = useI18n()

/** Width of a bar of the first meter: how many numbers fit. */
const barPx = computed(() => ed.tpb.value * ui.ppt)
const every = computed(() => (barPx.value >= 26 ? 1 : barPx.value >= 13 ? 2 : barPx.value >= 6 ? 4 : 8))
const curBar = computed(() => ed.barAt(ui.playTick ?? ui.cursorTick))
/** Bars where the meter changes (the first bar too, when the song has changes at all). */
const meterMarks = computed(() => {
  const s = ed.score.value
  const out = new Map<number, string>()
  if (!s.meters?.length) return out
  out.set(0, s.meter.join('/'))
  for (const c of s.meters) if (c.bar < s.bars) out.set(c.bar, c.meter.join('/'))
  return out
})
const bars = computed(() => {
  const b0 = ed.barAt(Math.max(0, ui.scrollX / ui.ppt))
  const end = (ui.scrollX + ui.areaW) / ui.ppt
  const out: { b: number; x: number; meter?: string }[] = []
  for (let b = b0; b < ed.score.value.bars; b++) {
    const start = ed.barStart(b)
    if (start > end) break
    const meter = meterMarks.value.get(b)
    if (b % every.value === 0 || b === curBar.value || meter) out.push({ b, x: start * ui.ppt - ui.scrollX, ...(meter ? { meter } : {}) })
  }
  return out
})
const loopBox = computed(() => {
  if (!ui.loop) return null
  const l = ed.barStart(ui.loop[0]) * ui.ppt - ui.scrollX
  const r = ed.barStart(ui.loop[1]) * ui.ppt - ui.scrollX
  return { left: l + 1, width: Math.max(4, r - l - 2) }
})
const cursorX = computed(() => ui.cursorTick * ui.ppt - ui.scrollX)
const playX = computed(() => (ui.playTick == null ? null : ui.playTick * ui.ppt - ui.scrollX))

const tickAt = (e: MouseEvent): number => {
  const r = (e.currentTarget as HTMLElement).getBoundingClientRect()
  return Math.max(0, (e.clientX - r.left + ui.scrollX) / ui.ppt)
}
/** The bar under the pointer, with the fraction of it (2.5 = the middle of bar 3). */
function barAt(e: MouseEvent): number {
  const tick = tickAt(e)
  const b = ed.barAt(tick)
  return b + (tick - ed.barStart(b)) / ed.barLen(b)
}
let drag: { x0: number; bar0: number; moved: boolean } | null = null
function onDown(e: PointerEvent): void {
  if (ed.isEmpty.value || e.button !== 0) return
  ;(e.currentTarget as HTMLElement).setPointerCapture(e.pointerId)
  drag = { x0: e.clientX, bar0: barAt(e), moved: false }
}
function onMove(e: PointerEvent): void {
  if (!drag) return
  if (Math.abs(e.clientX - drag.x0) < 4 && !drag.moved) return
  drag.moved = true
  const a = Math.floor(Math.min(drag.bar0, barAt(e)))
  const b = Math.ceil(Math.max(drag.bar0, barAt(e)))
  ui.loop = [Math.max(0, a), Math.min(ed.score.value.bars, Math.max(a + 1, b))]
  ui.loopOn = true
}
function onUp(e: PointerEvent): void {
  if (!drag) return
  const d = drag
  drag = null
  if (d.moved) return
  const tick = tickAt(e)
  ed.seek(snapDown(tick, ed.beatTicks(ed.barAt(tick)), ed.score.value))
}

// ---- "Meter from bar N": the right click ----
const METERS: Meter[] = [[4, 4], [3, 4], [2, 4], [6, 8], [12, 8], [5, 4], [7, 8], [9, 8]]
const menu = ref<{ x: number; y: number; bar: number } | null>(null)
const menuPop = ref<InstanceType<typeof ScorePopover> | null>(null)
const menuMeter = computed<Meter>(() => (menu.value ? ed.meterAt(menu.value.bar) : ed.score.value.meter))
/** The menu's list, with the bar's own meter when it is not a usual one (ACE Music writes 1/4, 9/8...). */
const menuMeters = computed(() => (METERS.some((m) => sameMeter(m, menuMeter.value)) ? METERS : [...METERS, menuMeter.value]))
const menuTitle = computed(() => t('score.ruler.meterMenu', { n: (menu.value?.bar ?? 0) + 1 }))
async function onContext(e: MouseEvent): Promise<void> {
  e.preventDefault()
  if (ed.isEmpty.value || ed.readOnly || drag) return
  const bar = Math.min(ed.score.value.bars - 1, Math.floor(barAt(e)))
  if (bar < 0) return
  menu.value = { x: e.clientX, y: e.clientY, bar }
  await nextTick()
  menuPop.value?.place()
}
function pickMeter(m: Meter): void {
  const at = menu.value
  menu.value = null
  if (!at || sameMeter(m, ed.meterAt(at.bar))) return
  ed.commit(setMeterFrom(ed.score.value, at.bar, m))
}
</script>

<template>
  <div
    class="relative h-full cursor-pointer select-none overflow-hidden bg-[#17171f]" :title="t('score.ruler.hint')"
    @pointerdown="onDown" @pointermove="onMove" @pointerup="onUp" @pointercancel="drag = null" @contextmenu="onContext"
  >
    <div
      v-if="loopBox" class="absolute top-0.5 flex h-4 items-center justify-end rounded border pe-1 text-[10px]"
      :class="ui.loopOn ? 'border-[#38bdf8]/50 bg-[#38bdf8]/15 text-[#7dd3fc]' : 'border-border bg-transparent text-text-dim'"
      :style="{ left: `${loopBox.left}px`, width: `${loopBox.width}px` }"
    ><span v-if="loopBox.width > 50" class="truncate">{{ t('score.ruler.loop') }}</span></div>
    <span
      v-for="x in bars" :key="x.b"
      class="absolute top-0 h-5 whitespace-nowrap border-s border-[#2a2a36] ps-[5px] text-[10.5px] leading-5 tabular-nums"
      :class="x.b === curBar ? 'font-semibold text-white' : 'text-[#6e6e80]'"
      :style="{ left: `${x.x}px` }"
    >{{ x.b + 1 }}<span v-if="x.meter" class="ms-1 rounded-sm bg-[#2a2a36] px-[3px] font-semibold text-[#c4b5fd]" :title="t('score.ruler.meterFrom', { meter: x.meter, n: x.b + 1 })">{{ x.meter }}</span></span>
    <span v-if="cursorX >= -6" class="pointer-events-none absolute bottom-0 h-0 w-0 border-x-[5px] border-t-[7px] border-x-transparent border-t-[#ef4444]/70" :style="{ left: `${cursorX - 5}px` }" aria-hidden="true"></span>
    <span v-if="playX != null && playX >= 0" class="pointer-events-none absolute inset-y-0 w-0.5 bg-[#ef4444]" :style="{ left: `${playX - 1}px` }" aria-hidden="true"></span>
    <ScorePopover ref="menuPop" :open="!!menu" :anchor="null" :at="menu" :label="menuTitle" :width="236" @close="menu = null">
      <div v-if="menu" class="se-list" role="menu" :aria-label="menuTitle">
        <p class="cap m-0">{{ menuTitle }}</p>
        <div class="px-1.5 pb-1">
          <div class="se-tray flex-wrap" role="radiogroup" :aria-label="t('score.chips.meter')">
            <button
              v-for="m in menuMeters" :key="m.join('/')" type="button" role="radio" :aria-checked="sameMeter(m, menuMeter)"
              :class="{ on: sameMeter(m, menuMeter) }" @click="pickMeter(m)"
            >{{ m[0] }}/{{ m[1] }}</button>
          </div>
        </div>
        <p class="m-0 max-w-[220px] px-2.5 pb-1.5 pt-0.5 text-[11px] leading-snug text-[#6e6e80]">{{ t('score.ruler.meterHint') }}</p>
      </div>
    </ScorePopover>
  </div>
</template>
