<script setup lang="ts">
import { computed, shallowRef } from 'vue'
import { useI18n } from 'vue-i18n'
import { T32, isInScale, noteName, scaleDegree, snapToScale, transpose } from '../../audio/score'
import type { Note, Score, SectionType } from '../../audio/score'
import { splitForSyllables } from '../../audio/score/lyricsMap'
import type { LineMap } from '../../audio/score/lyricsMap'
import { pianoKey } from '../../audio/pianoSynth'
import { useScoreEditor } from './useScoreEditor'
import ScoreIcon from './ScoreIcon.vue'

/**
 * One lyrics line of the simple view: its melody as joined dots, the syllables under them, one count row under that,
 * and on the end side play / up / down. Syllables without a note follow the last dot as dashed rings (a click adds
 * one note). A dot is dragged (or moved with the arrow keys) up and down along the scale or by semitones; the rhythm
 * stays. The pitch lines show only on the line in hand, hovered or dragged.
 */
const props = defineProps<{
  line: LineMap
  sectionType: SectionType
  /** Pitch range of the drawing (the section's, so its lines line up). */
  lo: number
  hi: number
  /** Width of the drawing in pixels. */
  width: number
  /** The line in hand (last touched or playing): a soft background and its pitch lines. */
  active: boolean
  /** Narrow panel: the buttons go to the end of the count row. */
  compact?: boolean
}>()
const emit = defineEmits<{ drag: [on: boolean]; touch: [] }>()
const ed = useScoreEditor()
const { ui } = ed
const { t } = useI18n()

const H = 84
const PAD = 10
const key = computed(() => ed.score.value.key)
const notes = computed(() => props.line.notes)
const syl = computed(() => props.line.syllables)
const words = computed(() => props.line.lineIndex >= 0)
const rowPx = computed(() => (H - 2 * PAD) / Math.max(1, props.hi - props.lo))
const y = (p: number): number => PAD + (props.hi - p) * rowPx.value
/** What sits under point k (a dot, then the rings): its syllable, "~" for a melisma. */
const label = (k: number): string => (words.value && k >= 0 && k < syl.value.length ? syl.value[k] : '~')

// ---- counts ----
const extra = computed(() => Math.max(0, notes.value.length - syl.value.length))
const missingSyl = computed(() => (words.value && notes.value.length ? syl.value.slice(notes.value.length) : []))
const ok = computed(() => notes.value.length === syl.value.length)

/** Dots, then the rings of the syllables without a note, spread over the width but never closer than their syllables
 *  need (the line scrolls sideways then). */
const xs = computed(() => {
  const n = notes.value.length + missingSyl.value.length
  if (!n) return [] as number[]
  const w = (k: number): number => label(k).length * 7.6 + 2
  const gaps: number[] = []
  for (let k = 1; k < n; k++) gaps.push(Math.max(16, (w(k - 1) + w(k)) / 2 + 6))
  const need = gaps.reduce((a, b) => a + b, 0)
  const avail = props.width - 44
  const f = need > 0 && need < avail ? avail / need : 1
  const out = [22]
  for (const g of gaps) out.push(out[out.length - 1] + Math.max(g, Math.min(72, g * f)))
  return out
})
const x = (k: number): number => xs.value[k] ?? 22
const drawW = computed(() => {
  const last = xs.value.length - 1
  // the end margin of 22 already holds half of a short last syllable; only a long one needs more
  return Math.max(props.width, Math.ceil((xs.value[last] ?? 0) + Math.max(22, label(last).length * 3.8 + 4)))
})
/** The rings: after the last dot, at its height. */
const rings = computed(() => {
  const lastNote = notes.value[notes.value.length - 1]
  if (!lastNote) return []
  const n = notes.value.length
  return missingSyl.value.map((s, i) => ({ k: n + i, x: x(n + i), y: y(lastNote.pitch), syl: s }))
})

const grid = computed(() => {
  const out: { y: number; tonic: boolean; label: string }[] = []
  for (let p = props.lo; p <= props.hi; p++) {
    if (!isInScale(p, key.value)) continue
    const tonic = scaleDegree(p, key.value) === 1
    out.push({ y: y(p), tonic, label: tonic ? noteName(p, key.value) : '' })
  }
  return out
})
const path = computed(() => notes.value.map((n, k) => `${k ? 'L' : 'M'}${x(k).toFixed(1)} ${y(n.pitch).toFixed(1)}`).join(' '))
const radius = (n: Note): number => (n.dur >= 8 * T32 ? 6.5 : n.dur >= 4 * T32 ? 5.5 : 5)
const range = computed(() => ed.vocalRange.value)
const outOfRange = (p: number): boolean => p < range.value[0] || p > range.value[1]
const playing = (n: Note): boolean => ui.playTick != null && ui.playTick >= n.start && ui.playTick < n.start + n.dur

// ---- editing ----
const stepPitch = (p: number, dir: 1 | -1): number => {
  let q = p + dir
  if (ui.snapKey) while (q > 0 && q < 127 && !isInScale(q, key.value)) q += dir
  return Math.max(0, Math.min(127, q))
}
let dragSeq = 0
const drag = shallowRef<{ id: string; base: Score; from: number; to: number; y0: number; moved: boolean } | null>(null)
function onDown(e: PointerEvent, n: Note): void {
  if (e.button !== 0) return
  emit('touch')
  try { (e.currentTarget as Element).setPointerCapture(e.pointerId) } catch { /* a pointer the browser no longer tracks */ }
  ;(e.currentTarget as SVGElement).focus({ preventScroll: true })
  if (e.shiftKey || e.ctrlKey || e.metaKey) ed.toggleSelect(n.id)
  else if (!(ed.selection.value.size === 1 && ed.selection.value.has(n.id))) ed.select([n.id])
  drag.value = { id: n.id, base: ed.score.value, from: n.pitch, to: n.pitch, y0: e.clientY, moved: false }
  emit('drag', true)
  e.preventDefault()
}
function onMove(e: PointerEvent): void {
  const d = drag.value
  if (!d) return
  const dy = e.clientY - d.y0
  if (!d.moved && Math.abs(dy) < 3) return
  const raw = Math.round(d.from - dy / rowPx.value)
  let p = Math.max(0, Math.min(127, raw))
  if (ui.snapKey) p = snapToScale(p, key.value)
  if (p === d.to && d.moved) return
  drag.value = { ...d, to: p, moved: true }
  ed.preview(p === d.from ? d.base : transpose(d.base, [d.id], p - d.from))
  if (p !== d.to) pianoKey(p, 90)
}
function onUp(): void {
  const d = drag.value
  if (!d) return
  drag.value = null
  emit('drag', false)
  if (d.moved) {
    // one undo step for the whole drag
    if (d.to !== d.from) ed.commit(ed.score.value, `simple-drag-${++dragSeq}`)
    else ed.preview(d.base)
  } else {
    pianoKey(d.from)
  }
}
function onKey(e: KeyboardEvent, n: Note, k: number): void {
  if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
    const p = stepPitch(n.pitch, e.key === 'ArrowUp' ? 1 : -1)
    if (p !== n.pitch) {
      ed.commit(transpose(ed.score.value, [n.id], p - n.pitch))
      pianoKey(p)
    }
  } else if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
    const dots = (e.currentTarget as SVGElement).parentElement?.querySelectorAll<SVGElement>('[data-dot]')
    const next = dots?.[k + (e.key === 'ArrowLeft' ? -1 : 1)]
    next?.focus()
  } else if (e.key === 'Enter') {
    pianoKey(n.pitch)
  } else return
  e.preventDefault()
  e.stopPropagation()
}
function onFocus(n: Note): void {
  emit('touch')
  if (!ed.selection.value.has(n.id)) ed.select([n.id])
}
function playSyllable(k: number): void {
  const n = notes.value[k]
  if (!n) return
  emit('touch')
  ed.select([n.id])
  pianoKey(n.pitch)
}
function dotLabel(n: Note, k: number): string {
  const base = { i: k + 1, n: notes.value.length, note: noteName(n.pitch, key.value) }
  if (!words.value) return t('score.simple.dotPlain', base)
  const s = syl.value[k]
  return s != null ? t('score.simple.dot', { ...base, syl: s.replace(/-$/, '') }) : t('score.simple.dotMelisma', base)
}
const plainSyl = (s: string): string => s.replace(/-$/, '')

function shiftLine(dir: 1 | -1): void {
  emit('touch')
  let s = ed.score.value
  for (const n of notes.value) {
    const p = stepPitch(n.pitch, dir)
    if (p !== n.pitch) s = transpose(s, [n.id], p - n.pitch)
  }
  ed.commit(s)
}
function split(need: number): void {
  emit('touch')
  const before = ed.score.value
  const next = splitForSyllables(before, notes.value.map((n) => n.id), need)
  // nothing long enough to split: no empty undo step
  if (next !== before) ed.commit(next)
}
const addNotes = (): void => split(missingSyl.value.length)
const addOne = (): void => split(1)

// ---- playing the line over and over ----
const bars = computed<[number, number]>(() => {
  const a = ed.barAt(props.line.start)
  return [a, Math.max(a + 1, props.line.end > 0 ? ed.barAt(props.line.end - 1) + 1 : a + 1)]
})
const linePlaying = computed(() => ui.playing && ui.loopOn && !!ui.loop && ui.loop[0] === bars.value[0] && ui.loop[1] === bars.value[1])
function togglePlay(): void {
  emit('touch')
  if (linePlaying.value) ed.stop()
  else ed.playRegion(bars.value[0], bars.value[1], props.line.start)
}

const tip = computed(() => {
  const d = drag.value
  if (!d || !d.moved) return null
  const k = notes.value.findIndex((n) => n.id === d.id)
  if (k < 0) return null
  const text = `${noteName(d.from, key.value)} → ${noteName(d.to, key.value)}`
  const tx = x(k) + 12
  const w = 82
  return { x: tx + w > drawW.value ? x(k) - 12 - w : tx, y: Math.max(2, Math.min(H - 22, y(d.to) - 10)), w, text }
})
const groupLabel = computed(() => (words.value ? `${t('score.simple.line', { n: props.line.lineIndex + 1 })}: ${props.line.text}` : t('score.simple.noWords')))
const btnUp = computed(() => (ui.snapKey ? t('score.simple.lineUp') : t('score.simple.lineUpSemi')))
const btnDown = computed(() => (ui.snapKey ? t('score.simple.lineDown') : t('score.simple.lineDownSemi')))
const btnPlay = computed(() => (linePlaying.value ? t('score.simple.stop') : t('score.simple.playLine')))
</script>

<template>
  <div class="sl-line" :class="{ hand: active, compact, held: !!drag }" role="group" :aria-label="groupLabel">
    <div class="min-w-0">
      <div class="sl-box" dir="ltr">
        <svg :width="drawW" :height="H" :viewBox="`0 0 ${drawW} ${H}`" class="block select-none" @pointermove="onMove" @pointerup="onUp" @pointercancel="onUp" @lostpointercapture="onUp">
          <g class="sl-grid" aria-hidden="true">
            <template v-for="g in grid" :key="g.y">
              <line x1="0" :x2="drawW" :y1="g.y" :y2="g.y" :stroke="g.tonic ? 'rgba(168,85,247,.22)' : 'rgba(255,255,255,.045)'" />
              <text v-if="g.label" x="2" :y="g.y + 3" fill="#6e6e80" font-size="9.5">{{ g.label }}</text>
            </template>
          </g>
          <path v-if="notes.length > 1" :d="path" fill="none" stroke="#a855f7" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round" opacity=".6" aria-hidden="true" />
          <g>
            <circle
              v-for="(n, k) in notes" :key="n.id" data-dot
              :cx="x(k)" :cy="y(n.pitch)" :r="radius(n) + (drag?.id === n.id && drag.moved ? 2 : 0)"
              class="sl-dot" :class="{ sel: ed.selection.value.has(n.id), oor: outOfRange(n.pitch), play: playing(n), mel: words && k >= syl.length, dragging: drag?.id === n.id && drag.moved }"
              tabindex="0" role="slider" aria-orientation="vertical" :aria-valuemin="0" :aria-valuemax="127" :aria-valuenow="n.pitch"
              :aria-valuetext="noteName(n.pitch, key)" :aria-label="dotLabel(n, k)"
              @pointerdown="onDown($event, n)" @keydown="onKey($event, n, k)" @focus="onFocus(n)"
            />
          </g>
          <g
            v-for="r in rings" :key="'ring' + r.k" class="sl-ring" role="button" tabindex="-1"
            :aria-label="t('score.simple.addOne', { syl: plainSyl(r.syl) })" @click="addOne"
          >
            <title>{{ t('score.simple.addOne', { syl: plainSyl(r.syl) }) }}</title>
            <circle :cx="r.x" :cy="r.y" r="10" fill="transparent" />
            <circle class="sl-ring-c" :cx="r.x" :cy="r.y" r="5" fill="none" stroke-width="1.5" stroke-dasharray="2.5 2.5" />
          </g>
          <g v-if="tip" pointer-events="none">
            <rect :x="tip.x" :y="tip.y" :width="tip.w" height="20" rx="6" fill="#0b0b10" stroke="#3a3a48" />
            <text :x="tip.x + tip.w / 2" :y="tip.y + 14" fill="#e4e4ec" font-size="11" text-anchor="middle">{{ tip.text }}</text>
          </g>
        </svg>
        <div class="sl-syl" :style="{ width: drawW + 'px' }">
          <template v-if="notes.length">
            <button
              v-for="(n, k) in notes" :key="n.id" type="button" tabindex="-1" dir="auto" class="sl-s" :class="{ mel: !words || k >= syl.length, sel: ed.selection.value.has(n.id) }"
              :style="{ left: x(k) + 'px' }" @click="playSyllable(k)"
            >{{ label(k) }}</button>
            <span v-for="r in rings" :key="'rs' + r.k" dir="auto" class="sl-s miss" :style="{ left: r.x + 'px' }" aria-hidden="true">{{ r.syl }}</span>
          </template>
          <span v-else dir="auto" class="sl-text">{{ line.text }}</span>
        </div>
      </div>
      <div class="sl-cnt">
        <template v-if="!words">
          <ScoreIcon name="info" class="dim" /><span>{{ t('score.simple.noWords') }}</span>
        </template>
        <template v-else-if="!notes.length">
          <ScoreIcon name="warn" class="warn" /><span class="warn min-w-0 truncate">{{ t('score.simple.noNotes') }}</span>
        </template>
        <template v-else-if="ok">
          <ScoreIcon name="check" class="ok" /><span>{{ t('score.simple.countOk', { syl: syl.length, notes: notes.length }) }}</span>
        </template>
        <template v-else-if="extra">
          <ScoreIcon name="info" class="dim" /><span class="min-w-0 truncate">{{ t('score.simple.countMelisma', { syl: syl.length, notes: notes.length, n: extra }) }}</span>
        </template>
        <template v-else>
          <ScoreIcon name="warn" class="warn" />
          <span class="warn min-w-0 truncate">{{ t('score.simple.countMissing', { syl: syl.length, notes: notes.length, n: missingSyl.length }) }}</span>
          <button type="button" class="sl-link" :title="t('score.simple.addTip')" @click="addNotes">{{ t('score.simple.addNotes') }}</button>
        </template>
        <span v-if="compact" class="sl-ctr ms-auto">
          <button type="button" class="se-q icon" :aria-pressed="linePlaying" :disabled="!notes.length" :title="btnPlay" :aria-label="btnPlay" @click="togglePlay"><ScoreIcon :name="linePlaying ? 'pause' : 'play'" fill /></button>
          <button type="button" class="se-q icon" :disabled="!notes.length" :title="btnUp" :aria-label="btnUp" @click="shiftLine(1)"><ScoreIcon name="up" /></button>
          <button type="button" class="se-q icon" :disabled="!notes.length" :title="btnDown" :aria-label="btnDown" @click="shiftLine(-1)"><ScoreIcon name="down" /></button>
        </span>
      </div>
    </div>
    <span v-if="!compact" class="sl-ctr">
      <button type="button" class="se-q icon" :aria-pressed="linePlaying" :disabled="!notes.length" :title="btnPlay" :aria-label="btnPlay" @click="togglePlay"><ScoreIcon :name="linePlaying ? 'pause' : 'play'" fill /></button>
      <button type="button" class="se-q icon" :disabled="!notes.length" :title="btnUp" :aria-label="btnUp" @click="shiftLine(1)"><ScoreIcon name="up" /></button>
      <button type="button" class="se-q icon" :disabled="!notes.length" :title="btnDown" :aria-label="btnDown" @click="shiftLine(-1)"><ScoreIcon name="down" /></button>
    </span>
  </div>
</template>

<style scoped>
.sl-line{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:10px;align-items:center;padding:6px 8px;border-radius:10px;transition:background-color .15s}
.sl-line.hand{background:rgba(255,255,255,.03)}
.compact{grid-template-columns:minmax(0,1fr)}
.sl-box{position:relative;min-width:0;overflow-x:auto;overflow-y:hidden;scrollbar-width:thin}
.sl-grid{opacity:0;transition:opacity .15s}
.sl-line:hover .sl-grid,.sl-line.hand .sl-grid,.sl-line.held .sl-grid{opacity:1}
.sl-ctr{display:flex;align-items:center;gap:2px}
.sl-ctr svg{width:13px;height:13px}
.sl-cnt{display:flex;align-items:center;gap:6px;height:28px;padding-inline-start:12px;font-size:12px;color:#8a8a9c;min-width:0;white-space:nowrap}
.sl-cnt>svg{width:13px;height:13px;flex:none}
.sl-cnt .ok{color:#4ade80}
.sl-cnt .warn{color:#facc15}
.sl-cnt .dim{color:#6e6e80}
.sl-link{color:var(--color-accent1-text);font-size:12px;flex:none;border-radius:4px;padding:0 2px}
.sl-link:hover{text-decoration:underline;text-underline-offset:2px}
.sl-dot{fill:#e879f9;stroke:transparent;stroke-width:2;cursor:ns-resize;outline:none}
.sl-dot.mel{fill:#8a8a9c}
.sl-dot.oor{fill:#f87171}
.sl-dot.sel{stroke:#fff}
.sl-dot.play{stroke:#fff;stroke-width:3;filter:drop-shadow(0 0 4px #ec4899)}
.sl-dot.dragging{fill:#fff;stroke:#e879f9;stroke-width:3}
.sl-dot:focus-visible{stroke:#fff;stroke-width:3;filter:drop-shadow(0 0 3px #a855f7)}
.sl-ring{cursor:pointer;outline:none}
.sl-ring-c{stroke:#facc15;opacity:.85}
.sl-ring:hover .sl-ring-c{opacity:1;stroke-width:2}
.sl-syl{position:relative;height:20px;font-size:13px}
.sl-s{position:absolute;top:0;transform:translateX(-50%);white-space:nowrap;color:var(--color-text);line-height:20px;padding:0 1px;border-radius:4px}
.sl-s:hover{background:rgba(168,85,247,.18)}
.sl-s.mel{color:#6e6e80}
.sl-s.sel{color:#f9a8d4}
.sl-s.miss{color:#facc15}
.sl-s.miss:hover{background:none}
.sl-text{color:#6e6e80;line-height:20px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;display:block;padding-inline-start:12px}
@media (prefers-reduced-motion: reduce){.sl-line,.sl-grid{transition:none}}
</style>
