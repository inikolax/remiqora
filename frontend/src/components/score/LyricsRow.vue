<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import type { LineMap, LyricsMap } from '../../audio/score/lyricsMap'
import { pianoKey } from '../../audio/pianoSynth'
import { useScoreEditor } from './useScoreEditor'
import { NOTES_ENGINE_NAME, useNotesEngine } from './checksEngine'

/**
 * The words under the Vocal lane. Zoomed out, each lyrics line is one ribbon under its phrase; zoomed in, each
 * syllable sits under its note (the i-th syllable on the i-th note, as in the "By words" view). A line with fewer
 * notes than syllables is tinted yellow. Only what is in view is drawn. It is the editor's guess, not what the engine
 * will sing: "≈" at the row's start, "approx." at its end, dashed ribbons and syllables, and the tooltips say so.
 */
const props = defineProps<{ map: LyricsMap; keysW: number }>()
const ed = useScoreEditor()
const { ui } = ed
const { t } = useI18n()
const engine = useNotesEngine()
const approxTip = computed(() => t('score.layout.approxTip', { engine: NOTES_ENGINE_NAME[engine.value] }))

/** Syllables under the notes once an eighth note is this wide on screen. */
const SYL_PX = 22
const zoomed = computed(() => 4 * ui.ppt >= SYL_PX)

type Row = { line: LineMap; sectionId: string | null; short: boolean }
/** The sung lines (with words), in order. */
const rows = computed<Row[]>(() => {
  const out: Row[] = []
  for (const s of props.map.sections) for (const l of s.lines) {
    if (l.lineIndex < 0) continue
    out.push({ line: l, sectionId: s.section?.id ?? null, short: l.syllables.length > 0 && l.notes.length < l.syllables.length })
  }
  return out
})

// ---- what is in view ----
const range = computed(() => {
  const ppt = Math.max(0.01, ui.ppt)
  return { lo: ui.scrollX / ppt, hi: (ui.scrollX + ui.areaW) / ppt }
})
const xOf = (tick: number): number => tick * ui.ppt - ui.scrollX

const ribbons = computed(() => {
  const { lo, hi } = range.value
  const shown = rows.value
    .filter((r) => r.line.end > lo && r.line.start < hi)
    .map((r) => {
      const x = xOf(r.line.start)
      const w = Math.max(6, (r.line.end - r.line.start) * ui.ppt - 2)
      return { ...r, x: x + 1, w }
    })
  // a note dragged past the next line's first one makes the two lines' spans cross: each ribbon stops where the next
  // one (in time) begins, so the words never lie over each other (the tooltip still has the whole line)
  const byX = [...shown].sort((a, b) => a.x - b.x)
  byX.forEach((r, i) => {
    const next = byX[i + 1]
    if (next && r.x + r.w > next.x - 2) r.w = Math.max(6, next.x - 2 - r.x)
  })
  return shown
})

/** Start of the next vocal note after each note (where its syllable must stop). */
const nextStart = computed(() => {
  const vocal = ed.score.value.voices.vocal
  const out = new Map<string, number>()
  let j = 0
  for (let i = 0; i < vocal.length; i++) {
    if (j <= i) j = i + 1
    while (j < vocal.length && vocal[j].start <= vocal[i].start) j++
    out.set(vocal[i].id, j < vocal.length ? vocal[j].start : Infinity)
  }
  return out
})

const syllables = computed(() => {
  if (!zoomed.value) return []
  const { lo, hi } = range.value
  const out: { id: string; text: string; pitch: number; x: number; w: number; row: Row; k: number }[] = []
  for (const r of rows.value) {
    if (r.line.end <= lo || r.line.start >= hi) continue
    const n = Math.min(r.line.notes.length, r.line.syllables.length)
    for (let k = 0; k < n; k++) {
      const note = r.line.notes[k]
      const stop = Math.min(nextStart.value.get(note.id) ?? Infinity, hi + 1)
      if (note.start >= hi || stop <= lo) continue
      out.push({ id: note.id, text: r.line.syllables[k], pitch: note.pitch, x: xOf(note.start) + 1, w: Math.max(4, (stop - note.start) * ui.ppt - 2), row: r, k })
    }
  }
  return out
})

function lineTitle(r: Row): string {
  const base = t('score.words.line', { text: r.line.text, syl: r.line.syllables.length, notes: r.line.notes.length })
  return `${r.short ? `${base}. ${t('score.words.short')}` : base}\n${approxTip.value}`
}

/** The line in hand, the way the "By words" view marks it: the form lights the same line in the lyrics. */
function markLine(r: Row): void {
  if (r.sectionId) ui.simpleSection = r.sectionId
  const l = r.line
  if (!l.text) return
  let nth = 0
  for (const x of rows.value) {
    if (x.line.key === l.key) break
    if (x.line.text === l.text) nth++
  }
  if (ui.simpleLine?.key !== l.key || ui.simpleLine.text !== l.text || ui.simpleLine.nth !== nth) ui.simpleLine = { key: l.key, text: l.text, nth }
}
function pickLine(r: Row): void {
  ui.activeVoice = 'vocal'
  ed.select(r.line.notes.map((n) => n.id))
  markLine(r)
}
function pickSyllable(s: { id: string; pitch: number; row: Row }): void {
  ui.activeVoice = 'vocal'
  ed.select([s.id])
  markLine(s.row)
  pianoKey(s.pitch)
}
</script>

<template>
  <div class="flex h-6 shrink-0 border-t border-[#22222c] bg-[#16161e]">
    <div class="grid shrink-0 place-items-center border-e border-border bg-panel text-[13px] font-semibold text-[#a9a9bb]" :style="{ width: `${keysW}px` }" :title="`${t('score.words.label')} — ${t('score.layout.approx')}\n${approxTip}`">
      <span aria-hidden="true">≈</span><span class="sr-only">{{ t('score.words.label') }}</span>
    </div>
    <div class="relative min-w-0 flex-1 overflow-hidden" dir="ltr" role="group" :aria-label="`${t('score.words.label')} (${t('score.layout.approx')})`">
      <template v-if="!zoomed">
        <button
          v-for="r in ribbons" :key="r.line.key" type="button" class="lr-rib" :class="{ short: r.short }"
          :style="{ left: `${r.x}px`, width: `${r.w}px` }" :title="lineTitle(r)" @click="pickLine(r)"
        ><span v-if="r.w >= 34" dir="auto" class="truncate">{{ r.line.text }}</span></button>
      </template>
      <template v-else>
        <!-- the faint ribbons only show where a line ends -->
        <span
          v-for="r in ribbons" :key="r.line.key" class="lr-rib lr-bg" :class="{ short: r.short }" :title="lineTitle(r)"
          :style="{ left: `${r.x}px`, width: `${r.w}px` }"
        ></span>
        <button
          v-for="s in syllables" :key="s.id" type="button" tabindex="-1" class="lr-syl"
          :style="{ left: `${s.x}px`, maxWidth: `${s.w}px` }" :title="lineTitle(s.row)" @click="pickSyllable(s)"
        >{{ s.text }}</button>
      </template>
      <span class="lr-approx" aria-hidden="true">{{ t('score.layout.approx') }}</span>
    </div>
  </div>
</template>

<style scoped>
.lr-rib{position:absolute;top:3px;height:18px;border-radius:5px;border:1px dashed #34343f;background:transparent;color:#a9a9bb;font-size:12px;line-height:16px;padding:0 6px;display:flex;align-items:center;min-width:0;overflow:hidden;white-space:nowrap;text-align:start}
button.lr-rib:hover{background:rgba(255,255,255,.05);color:var(--color-text)}
.lr-rib.short{border-color:rgba(234,179,8,.35);background:rgba(234,179,8,.06);color:#e8d48a}
button.lr-rib.short:hover{background:rgba(234,179,8,.14)}
.lr-rib:focus-visible,.lr-syl:focus-visible{outline:2px solid rgba(168,85,247,.7);outline-offset:-1px}
.lr-bg{border-color:transparent;background:rgba(255,255,255,.02);padding:0}
.lr-bg.short{border-color:transparent;background:rgba(234,179,8,.08)}
.lr-syl{position:absolute;top:3px;height:18px;font-size:12px;line-height:16px;padding:0 2px;border:1px dashed #34343f;border-radius:4px;color:#a9a9bb;white-space:nowrap;overflow:hidden;text-align:start}
.lr-syl:hover{background:rgba(168,85,247,.18);color:var(--color-text)}
.lr-approx{position:absolute;right:4px;top:4px;padding:0 4px;border-radius:3px;background:#16161e;color:#8a8a9c;font-size:10.5px;line-height:16px;pointer-events:none;opacity:.9}
</style>
