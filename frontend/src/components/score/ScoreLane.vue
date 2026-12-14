<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { T32, addNote, clearVoice, deleteNotes, restRange, moveNotes, noteName, rangeOf, resizeNote, resizeNoteStart, scalePitchClasses, snap, snapDown, snapToScale, splitNote, parseKey } from '../../audio/score'
import type { Note, Score, VoiceId } from '../../audio/score'
import { pianoKey } from '../../audio/pianoSynth'
import { laneRange, useScoreEditor } from './useScoreEditor'
import { SECTION_COLORS, durLabel, isBlackKey } from './scoreUi'
import ScoreIcon from './ScoreIcon.vue'
import ScorePopover from './ScorePopover.vue'
import { vTip } from './quickTip'

/**
 * One voice of the score as a piano roll on a canvas: the keys down its left edge, rows tinted by the key, beats and
 * bars, the notes (only the ones in view are drawn, so a song of a thousand notes stays smooth), the out-of-range
 * zones of the voice, the ghost note under the pencil, the marquee. All the mouse work of the four tools is here.
 * A thin head row above it: name, the singer's range, mute and solo. A collapsed Instrument is only that row.
 */
const props = defineProps<{
  voice: VoiceId
  height: number
  rowH: number
  keysW: number
  compact?: boolean
}>()
const emit = defineEmits<{ keyNote: [pitch: number] }>()

const ed = useScoreEditor()
const { ui } = ed
const { t } = useI18n()

const notes = computed(() => ed.score.value.voices[props.voice])
/** The lane's pitch range: C2-C7 at least, wider (with a margin) when notes of the lane lie outside it. */
const laneRng = computed(() => laneRange(notes.value))
const LO = computed(() => laneRng.value[0])
const HI = computed(() => laneRng.value[1])
const contentH = computed(() => (HI.value - LO.value + 1) * props.rowH)
const isVocal = computed(() => props.voice === 'vocal')
const collapsed = computed(() => props.voice === 'ins' && ui.insCollapsed)

const canvas = ref<HTMLCanvasElement | null>(null)
const wrap = ref<HTMLDivElement | null>(null)
const width = ref(600)

// ---- vertical scroll: centred on the notes when a score comes in ----
const maxY = computed(() => Math.max(0, contentH.value - props.height))
function centre(): void {
  const ns = notes.value.length ? notes.value : ed.score.value.voices.vocal
  let mid: number
  if (ns.length) {
    let lo = 127
    let hi = 0
    for (const n of ns) { if (n.pitch < lo) lo = n.pitch; if (n.pitch > hi) hi = n.pitch }
    mid = (lo + hi) / 2
  } else {
    const [lo, hi] = ed.vocalRange.value
    mid = isVocal.value ? (lo + hi) / 2 : (lo + hi) / 2 - 5
  }
  ui.scrollY[props.voice] = Math.max(0, Math.min(maxY.value, (HI.value - mid) * props.rowH - props.height / 2))
}
const top = computed(() => Math.max(0, Math.min(maxY.value, ui.scrollY[props.voice] < 0 ? 0 : ui.scrollY[props.voice])))
// the range grew or shrank at the top: keep what is on screen where it is
watch(HI, (n, o) => { if (ui.scrollY[props.voice] > 0) ui.scrollY[props.voice] += (n - o) * props.rowH })
watch(() => ed.loadVersion.value, () => centre())
watch(() => [props.rowH, props.height], () => centre())

// ---- coordinates ----
const xOf = (tick: number): number => props.keysW + tick * ui.ppt - ui.scrollX
const yOf = (p: number): number => (HI.value - p) * props.rowH - top.value
const tickAt = (x: number): number => (x - props.keysW + ui.scrollX) / ui.ppt
/** The grid line at or after `tick` (the grid starts again at each bar line). */
function gridUp(tick: number): number {
  const d = snapDown(tick, ui.grid, ed.score.value)
  return d >= tick - 1e-6 ? d : d + ui.grid
}
const pitchAt = (y: number): number => Math.max(LO.value, Math.min(HI.value, HI.value - Math.floor((y + top.value) / props.rowH)))

function noteAt(tick: number, pitch: number, tol = 3 / Math.max(0.01, ui.ppt)): Note | null {
  let best: Note | null = null
  for (const n of notes.value) {
    if (n.start > tick + tol) break
    if (n.pitch === pitch && tick >= n.start - tol && tick < n.start + n.dur + tol) best = n
  }
  return best
}

// ---- drawing ----
let pending = false
function invalidate(): void {
  if (pending) return
  pending = true
  requestAnimationFrame(() => { pending = false; draw() })
}
const ghost = ref<{ start: number; pitch: number; dur: number } | null>(null)
const marquee = ref<{ x0: number; y0: number; x1: number; y1: number } | null>(null)
const keyFlash = ref<number | null>(null)
/** How strongly a section's colour tints its bars. */
const SECTION_TINT = 0.16
/** "#4c2a7a" and an alpha as a CSS colour. */
function rgba(hex: string, a: number): string {
  const v = parseInt(hex.slice(1, 7), 16)
  return `rgba(${(v >> 16) & 255},${(v >> 8) & 255},${v & 255},${a})`
}

function draw(): void {
  const cv = canvas.value
  if (!cv || collapsed.value) return
  const w = width.value
  const h = props.height
  const dpr = window.devicePixelRatio || 1
  if (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(h * dpr)) {
    cv.width = Math.round(w * dpr)
    cv.height = Math.round(h * dpr)
  }
  cv.style.width = `${w}px`
  cv.style.height = `${h}px`
  const g = cv.getContext('2d')
  if (!g) return
  g.setTransform(dpr, 0, 0, dpr, 0, 0)
  const s = ed.score.value
  const rowH = props.rowH
  const kw = props.keysW
  const ppt = ui.ppt
  const total = ed.total.value
  const pFirst = pitchAt(h)
  const pLast = pitchAt(0)
  const scalePcs = new Set(scalePitchClasses(s.key))
  const tonic = parseKey(s.key)?.tonic ?? 0
  const [rlo, rhi] = ed.vocalRange.value

  g.fillStyle = '#14141b'
  g.fillRect(0, 0, w, h)
  // rows
  for (let p = pFirst; p <= pLast; p++) {
    const y = yOf(p)
    const pc = p % 12
    if (ui.snapKey) {
      if (pc === tonic) { g.fillStyle = 'rgba(168,85,247,.11)'; g.fillRect(kw, y, w, rowH) }
      else if (scalePcs.has(pc)) { g.fillStyle = 'rgba(168,85,247,.055)'; g.fillRect(kw, y, w, rowH) }
    } else if (isBlackKey(p)) { g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(kw, y, w, rowH) }
    if (pc === 0) { g.fillStyle = 'rgba(148,163,184,.10)'; g.fillRect(kw, y + rowH - 1, w, 1) }
  }
  // sections tint their bars (the start lines come after the grid, so the bar lines do not hide them)
  const secX: { x: number; color: string }[] = []
  for (const sec of s.sections) {
    const color = SECTION_COLORS[sec.type]?.[0]
    if (!color) continue
    const a = xOf(ed.barStart(sec.startBar))
    const b = xOf(ed.barStart(sec.startBar + sec.bars))
    if (b <= kw || a >= w) continue
    g.fillStyle = rgba(color, SECTION_TINT)
    g.fillRect(Math.max(kw, a), 0, Math.min(w, b) - Math.max(kw, a), h)
    if (a >= kw) secX.push({ x: Math.round(a), color })
  }
  // past the end of the score
  const endX = xOf(total)
  if (endX < w) { g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(Math.max(kw, endX), 0, w, h) }
  // the loop region and the bar being played
  if (ui.loopOn && ui.loop) {
    const a = xOf(ed.barStart(ui.loop[0]))
    const b = xOf(ed.barStart(ui.loop[1]))
    g.fillStyle = 'rgba(56,189,248,.05)'
    g.fillRect(Math.max(kw, a), 0, Math.max(0, b - Math.max(kw, a)), h)
  }
  const curTick = ui.playTick ?? (ui.hover?.voice === props.voice ? ui.hover.tick : null)
  if (curTick != null) {
    const b = ed.barAt(curTick)
    const x = xOf(ed.barStart(b))
    g.fillStyle = 'rgba(255,255,255,.028)'
    g.fillRect(Math.max(kw, x), 0, ed.barLen(b) * ppt, h)
  }
  // grid, beats, bars: bar by bar, each with its own meter (the grid and the beats start again at every bar line)
  const t0 = Math.max(0, Math.floor(tickAt(kw)))
  const t1 = Math.min(Math.ceil(tickAt(w)), total)
  const line = (tk: number, color: string): void => {
    const x = Math.round(xOf(tk)) + 0.5
    if (x < kw) return
    g.fillStyle = color
    g.fillRect(x - 0.5, 0, 1, h)
  }
  for (let bar = ed.barAt(t0); ed.barStart(bar) <= t1; bar++) {
    const b0 = ed.barStart(bar)
    const len = ed.barLen(bar)
    const beat = ed.beatTicks(bar)
    const step = ui.grid * ppt >= 7 ? ui.grid : beat * ppt >= 7 ? beat : len
    for (let k = step; k < len - 1e-6; k += step) {
      if (b0 + k < t0) continue
      if (b0 + k > t1) break
      const onBeat = Math.abs(k / beat - Math.round(k / beat)) < 1e-6
      line(b0 + k, onBeat ? '#262632' : '#1d1d26')
    }
    line(b0, '#3a3a4a')
  }
  if (t1 >= total) line(total, '#3a3a4a')
  for (const sx of secX) { g.fillStyle = rgba(sx.color, 0.7); g.fillRect(sx.x, 0, 1, h) }
  // out of the singer's range: hatched, with a word
  if (isVocal.value) {
    const zone = (yA: number, yB: number, label: string): void => {
      const a = Math.max(0, yA)
      const b = Math.min(h, yB)
      if (b <= a) return
      g.save()
      g.beginPath()
      g.rect(kw, a, w - kw, b - a)
      g.clip()
      g.strokeStyle = 'rgba(239,68,68,.10)'
      g.lineWidth = 4
      for (let x = kw - (b - a) - 20; x < w + 20; x += 12) { g.beginPath(); g.moveTo(x, b); g.lineTo(x + (b - a), a); g.stroke() }
      g.restore()
      g.setLineDash([3, 3])
      g.strokeStyle = 'rgba(239,68,68,.35)'
      g.lineWidth = 1
      g.beginPath()
      if (yA >= 0) { g.moveTo(kw, yA + 0.5); g.lineTo(w, yA + 0.5) }
      if (yB <= h) { g.moveTo(kw, yB - 0.5); g.lineTo(w, yB - 0.5) }
      g.stroke()
      g.setLineDash([])
      const ly = yA >= 0 ? yA + 2 : yB - 16
      if (ly > -2 && ly < h - 12) {
        g.font = '10px Inter, system-ui, sans-serif'
        const tw = g.measureText(label).width
        g.fillStyle = 'rgba(20,20,27,.85)'
        g.beginPath(); g.roundRect(kw + 6, ly, tw + 12, 14, 4); g.fill()
        g.fillStyle = '#fca5a5'
        g.fillText(label, kw + 12, ly + 10.5)
      }
    }
    zone(yOf(HI.value), yOf(rhi), t('score.lane.tooHigh', { note: noteName(rhi, s.key) }))
    zone(yOf(rlo - 1), yOf(LO.value - 1), t('score.lane.tooLow', { note: noteName(rlo, s.key) }))
  }
  // notes
  const sel = ed.selection.value
  const active = ui.activeVoice === props.voice
  const muted = ui.solo.vocal || ui.solo.ins ? !ui.solo[props.voice] : ui.mute[props.voice]
  const grad = g.createLinearGradient(kw, 0, w, 0)
  grad.addColorStop(0, '#a855f7')
  grad.addColorStop(1, '#ec4899')
  const tickLo = tickAt(kw) - 1
  const tickHi = tickAt(w) + 1
  const pad = rowH >= 9 ? 1 : 0.5
  g.globalAlpha = muted ? 0.35 : active ? 1 : 0.75
  g.font = '600 9px Inter, system-ui, sans-serif'
  for (const n of notes.value) {
    if (n.start > tickHi) break
    if (n.start + n.dur < tickLo || n.pitch < pFirst || n.pitch > pLast) continue
    const x = xOf(n.start) + 1
    const y = yOf(n.pitch) + pad
    const nw = Math.max(3, n.dur * ppt - 2)
    const nh = rowH - pad * 2
    g.fillStyle = isVocal.value ? grad : '#2dd4bf'
    g.beginPath()
    g.roundRect(x, y, nw, nh, Math.min(3, nh / 3))
    g.fill()
    const oor = isVocal.value && (n.pitch < rlo || n.pitch > rhi)
    if (sel.has(n.id)) {
      g.strokeStyle = '#ffffff'; g.lineWidth = 2; g.stroke()
    } else if (oor) {
      g.strokeStyle = '#ef4444'; g.lineWidth = 1.5; g.stroke()
    }
    if (rowH >= 12 && nw >= 22) {
      g.fillStyle = isVocal.value ? 'rgba(255,255,255,.92)' : '#063b36'
      g.fillText(noteName(n.pitch, s.key, false), x + 3, y + nh / 2 + 3)
    }
  }
  g.globalAlpha = 1
  // ghost note under the pencil
  const gh = ghost.value
  if (gh) {
    const x = xOf(gh.start) + 1
    const y = yOf(gh.pitch) + pad
    const gw = Math.max(3, gh.dur * ppt - 2)
    g.setLineDash([3, 2])
    g.strokeStyle = '#ffffff'
    g.lineWidth = 1.5
    g.fillStyle = 'rgba(255,255,255,.12)'
    g.beginPath(); g.roundRect(x, y, gw, rowH - pad * 2, 3); g.fill(); g.stroke()
    g.setLineDash([])
    const label = ui.dur ? `${noteName(gh.pitch, s.key)} · ${durLabel(gh.dur)}` : `${t('score.tools.rest')} · ${durLabel(gh.dur)}`
    g.font = '10.5px Inter, system-ui, sans-serif'
    const tw = g.measureText(label).width
    const lx = Math.min(w - tw - 16, Math.max(kw + 2, x - 4))
    const ly = y - 22 < 0 ? y + rowH + 4 : y - 22
    g.fillStyle = '#0b0b10'
    g.strokeStyle = '#3a3a48'
    g.lineWidth = 1
    g.beginPath(); g.roundRect(lx, ly, tw + 14, 18, 6); g.fill(); g.stroke()
    g.fillStyle = '#e4e4ec'
    g.fillText(label, lx + 7, ly + 12.5)
  }
  // marquee
  const m = marquee.value
  if (m) {
    g.fillStyle = 'rgba(168,85,247,.12)'
    g.strokeStyle = 'rgba(216,180,254,.8)'
    g.lineWidth = 1
    const x = Math.min(m.x0, m.x1)
    const y = Math.min(m.y0, m.y1)
    g.fillRect(x, y, Math.abs(m.x1 - m.x0), Math.abs(m.y1 - m.y0))
    g.strokeRect(x + 0.5, y + 0.5, Math.abs(m.x1 - m.x0), Math.abs(m.y1 - m.y0))
  }
  // where playback starts, and where it is
  const cx = xOf(ui.cursorTick)
  if (cx >= kw) { g.fillStyle = 'rgba(239,68,68,.45)'; g.fillRect(cx, 0, 1.5, h) }
  if (ui.playTick != null) {
    const px = xOf(ui.playTick)
    if (px >= kw) { g.fillStyle = '#ef4444'; g.fillRect(px - 1, 0, 2, h) }
  }

  // the keys
  g.fillStyle = '#1a1a22'
  g.fillRect(0, 0, kw, h)
  const hot = keyFlash.value ?? (ui.hover?.voice === props.voice ? ui.hover.pitch : null)
  for (let p = pFirst; p <= pLast; p++) {
    const y = yOf(p)
    const black = isBlackKey(p)
    const isHot = hot === p
    if (!black) {
      g.fillStyle = isHot ? '#e9b8ff' : '#d6d6e0'
      g.fillRect(0, y, kw - 1, rowH)
      g.fillStyle = 'rgba(0,0,0,.25)'
      g.fillRect(0, y + rowH - 0.5, kw - 1, 0.5)
    }
  }
  for (let p = pFirst; p <= pLast; p++) {
    if (!isBlackKey(p)) continue
    const y = yOf(p)
    g.fillStyle = hot === p ? '#a855f7' : '#24242e'
    g.fillRect(0, y, kw * 0.62, rowH)
  }
  for (let p = pFirst; p <= pLast; p++) {
    const y = yOf(p)
    // just past the lane's colour bar, which covers the first 3 px
    if (isVocal.value && (p < rlo || p > rhi)) { g.fillStyle = 'rgba(239,68,68,.75)'; g.fillRect(3, y, 3, rowH) }
    if (p % 12 === 0 && rowH >= 7) {
      g.fillStyle = '#3a3a48'
      g.font = `600 ${Math.min(9, rowH - 1)}px Inter, system-ui, sans-serif`
      const label = `C${p / 12 - 1}`
      g.fillText(label, kw - g.measureText(label).width - 4, y + rowH - 2)
    }
  }
  g.fillStyle = '#22222c'
  g.fillRect(kw - 1, 0, 1, h)
}

watch(
  () => [ed.score.value, ed.selection.value, ui.ppt, ui.scrollX, top.value, ui.snapKey, ui.playTick, ui.cursorTick, ui.loopOn, ui.loop,
    ui.activeVoice, ui.mute[props.voice], ui.solo.vocal, ui.solo.ins, ui.rangePreset, ui.grid, ui.hover, props.height, props.rowH, width.value, collapsed.value],
  () => invalidate(),
)

let ro: ResizeObserver | null = null
onMounted(() => {
  if (wrap.value) {
    ro = new ResizeObserver(() => {
      width.value = Math.max(100, wrap.value?.clientWidth ?? 600)
      invalidate()
    })
    ro.observe(wrap.value)
  }
  if (ui.scrollY[props.voice] < 0) centre()
  invalidate()
})
onBeforeUnmount(() => ro?.disconnect())

// ---- the mouse ----
type Drag =
  | { mode: 'move'; base: Score; ids: string[]; anchor: Note; t0: number; p0: number; lastP: number; moved: boolean }
  | { mode: 'resize'; base: Score; id: string; start: number; moved: boolean }
  | { mode: 'resizeStart'; base: Score; id: string; end: number; moved: boolean }
  | { mode: 'draw'; base: Score; id: string; start: number; minDur: number; moved: boolean }
  | { mode: 'rest'; base: Score; start: number; moved: boolean }
  | { mode: 'erase'; moved: boolean }
  | { mode: 'marquee'; additive: Set<string>; moved: boolean; x0: number; y0: number; pend?: { pitch: number; start: number } }
let drag: Drag | null = null
/** The score and selection before the drag, for a cancelled pointer (the system took it: a touch scroll, a dialog). */
let dragOrigin: { score: Score; selection: Set<string> } | null = null

function local(e: PointerEvent | MouseEvent): { x: number; y: number } {
  const r = canvas.value!.getBoundingClientRect()
  return { x: e.clientX - r.left, y: e.clientY - r.top }
}
function flashKey(p: number): void {
  pianoKey(p)
  keyFlash.value = p
  invalidate()
  setTimeout(() => { if (keyFlash.value === p) { keyFlash.value = null; invalidate() } }, 180)
}
function pencilPitch(p: number, e: PointerEvent | MouseEvent): number {
  return ui.snapKey && !e.shiftKey ? snapToScale(p, ed.score.value.key) : p
}

function onDown(e: PointerEvent): void {
  if (e.button !== 0) return
  // the click that closed the notes menu only closes it (no note drawn, no selection lost)
  if (performance.now() - menuClosedAt < 250) return
  const { x, y } = local(e)
  ui.activeVoice = props.voice
  ;(e.currentTarget as HTMLElement).focus?.({ preventScroll: true })
  const pitch = pitchAt(y)
  if (x < props.keysW) {
    flashKey(pitch)
    emit('keyNote', pitch)
    return
  }
  if (ed.isEmpty.value) return
  const tick = Math.max(0, tickAt(x))
  const tool = e.altKey ? 'eraser' : ui.tool
  const hit = noteAt(tick, pitch)
  const s = ed.score.value
  ;(e.target as HTMLElement).setPointerCapture(e.pointerId)
  ghost.value = null
  dragOrigin = { score: s, selection: ed.selection.value }
  if (tool === 'eraser') {
    drag = { mode: 'erase', moved: false }
    if (hit) ed.preview(deleteNotes(ed.score.value, [hit.id]))
    return
  }
  if (tool === 'cut') {
    if (hit) {
      let at = snap(tick, ui.grid, ed.score.value)
      if (at <= hit.start || at >= hit.start + hit.dur) at = Math.round(tick)
      if (at > hit.start && at < hit.start + hit.dur) {
        const r = splitNote(s, hit.id, at)
        ed.commit(r.score)
      }
    }
    return
  }
  if (hit && (tool === 'select' || tool === 'pencil')) {
    if (e.shiftKey) { ed.toggleSelect(hit.id); return }
    if (!ed.selection.value.has(hit.id)) ed.select([hit.id])
    const xr = xOf(hit.start + hit.dur)
    const xl = xOf(hit.start)
    if (x >= xr - 6 && xr - xl > 10) drag = { mode: 'resize', base: s, id: hit.id, start: hit.start, moved: false }
    else if (tool === 'select' && x <= xl + 5 && xr - xl > 14) drag = { mode: 'resizeStart', base: s, id: hit.id, end: hit.start + hit.dur, moved: false }
    else drag = { mode: 'move', base: s, ids: [...ed.selection.value], anchor: hit, t0: tick, p0: pitch, lastP: pitch, moved: false }
    ui.dragging = true
    return
  }
  if (tool === 'pencil' && e.shiftKey) {
    // Shift on empty space with the pencil: a drag is a marquee, a plain click still writes the off-key note
    drag = { mode: 'marquee', additive: new Set(ed.selection.value), moved: false, x0: x, y0: y, pend: { pitch, start: snapDown(tick, ui.grid, ed.score.value) } }
    return
  }
  if (tool === 'pencil') {
    const start = snapDown(tick, ui.grid, ed.score.value)
    if (ui.dur > 0) {
      const p = pencilPitch(pitch, e)
      const r = addNote(s, props.voice, p, start, ui.dur)
      ed.preview(r.score)
      ed.select(r.ids)
      drag = { mode: 'draw', base: r.score, id: r.ids[0], start, minDur: ui.dur, moved: false }
      pianoKey(p)
    } else {
      ed.preview(restRange(s, props.voice, start, start + ui.restDur))
      drag = { mode: 'rest', base: s, start, moved: false }
    }
    ui.dragging = true
    return
  }
  // select on empty space: a marquee, or a click that moves the playback cursor
  const additive = e.shiftKey ? new Set(ed.selection.value) : new Set<string>()
  if (!e.shiftKey) ed.clearSelection()
  drag = { mode: 'marquee', additive, moved: false, x0: x, y0: y }
}

function onMove(e: PointerEvent): void {
  const { x, y } = local(e)
  const tick = Math.max(0, tickAt(x))
  const pitch = pitchAt(y)
  if (x >= props.keysW) ui.hover = { voice: props.voice, tick, pitch }
  else ui.hover = { voice: props.voice, tick: ui.hover?.tick ?? 0, pitch }
  if (!drag) {
    const hit = x >= props.keysW ? noteAt(tick, pitch) : null
    const pencil = ui.tool === 'pencil' && !e.altKey
    ghost.value = pencil && !hit && x >= props.keysW && !ed.isEmpty.value
      ? { start: snapDown(tick, ui.grid, ed.score.value), pitch: ui.dur ? pencilPitch(pitch, e) : pitch, dur: ui.dur || ui.restDur }
      : null
    const cv = canvas.value
    if (cv) {
      const xr = hit ? xOf(hit.start + hit.dur) : 0
      cv.style.cursor = x < props.keysW ? 'pointer'
        : ui.tool === 'pencil' && !hit ? 'crosshair'
        : ui.tool === 'eraser' || e.altKey ? 'cell'
        : ui.tool === 'cut' ? (hit ? 'col-resize' : 'default')
        : hit && x >= xr - 6 ? 'ew-resize' : hit ? 'grab' : 'default'
    }
    invalidate()
    return
  }
  if (drag.mode === 'marquee' && drag.pend && !drag.moved && Math.hypot(x - drag.x0, y - drag.y0) < 4) return
  drag.moved = true
  const d = drag
  if (d.mode === 'erase') {
    const hit = noteAt(tick, pitch)
    if (hit) ed.preview(deleteNotes(ed.score.value, [hit.id]))
  } else if (d.mode === 'move') {
    const newStart = Math.max(0, snap(d.anchor.start + (tick - d.t0), ui.grid, ed.score.value))
    const dT = newStart - d.anchor.start
    const dP = pitch - d.p0
    ed.preview(moveNotes(d.base, d.ids, dT, dP))
    if (pitch !== d.lastP) { d.lastP = pitch; pianoKey(d.anchor.pitch + dP) }
  } else if (d.mode === 'resize') {
    const end = Math.max(d.start + Math.min(ui.grid, 2 * T32), snap(tick, ui.grid, ed.score.value))
    ed.preview(resizeNote(d.base, d.id, end - d.start))
  } else if (d.mode === 'resizeStart') {
    const st = Math.min(d.end - 1, Math.max(0, snap(tick, ui.grid, ed.score.value)))
    ed.preview(resizeNoteStart(d.base, d.id, st))
  } else if (d.mode === 'draw') {
    const end = gridUp(tick)
    ed.preview(resizeNote(d.base, d.id, Math.max(d.minDur, end - d.start)))
  } else if (d.mode === 'rest') {
    const end = Math.max(d.start + ui.restDur, gridUp(tick))
    ed.preview(restRange(d.base, props.voice, d.start, end))
  } else if (d.mode === 'marquee') {
    marquee.value = { x0: d.x0, y0: d.y0, x1: x, y1: y }
    const ta = tickAt(Math.min(d.x0, x))
    const tb = tickAt(Math.max(d.x0, x))
    const pa = pitchAt(Math.max(d.y0, y))
    const pb = pitchAt(Math.min(d.y0, y))
    const ids = new Set(d.additive)
    for (const n of notes.value) {
      if (n.start > tb) break
      if (n.start + n.dur > ta && n.pitch >= pa && n.pitch <= pb) ids.add(n.id)
    }
    ed.selection.value = ids
    invalidate()
  }
}

function onCancel(): void {
  const d = drag
  const o = dragOrigin
  drag = null
  dragOrigin = null
  ui.dragging = false
  marquee.value = null
  if (!d || !o) return
  ed.preview(o.score)
  ed.selection.value = o.selection
  invalidate()
}
function onUp(e: PointerEvent): void {
  const d = drag
  drag = null
  dragOrigin = null
  ui.dragging = false
  marquee.value = null
  if (!d) return
  if (d.mode === 'marquee') {
    if (!d.moved && d.pend) {
      const s0 = ed.score.value
      if (ui.dur > 0) {
        const r = addNote(s0, props.voice, d.pend.pitch, d.pend.start, ui.dur)
        ed.commit(r.score)
        ed.select(r.ids)
        pianoKey(d.pend.pitch)
      } else ed.commit(restRange(s0, props.voice, d.pend.start, d.pend.start + ui.restDur))
    } else if (!d.moved) ed.seek(snapDown(Math.max(0, tickAt(local(e).x)), ui.grid, ed.score.value))
    invalidate()
    return
  }
  ed.commit()
  invalidate()
}
function onLeave(): void {
  if (drag) return
  ghost.value = null
  ui.hover = null
  invalidate()
}

function onWheel(e: WheelEvent): void {
  if (e.ctrlKey || e.metaKey || e.shiftKey || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return // the grid handles these
  const next = Math.max(0, Math.min(maxY.value, top.value + e.deltaY * 0.6))
  if (next === top.value) return // at the edge: let the page scroll
  e.preventDefault()
  e.stopPropagation()
  ui.scrollY[props.voice] = next
}

// ---- the notes menu (right click): on a note it acts on the selection, on empty space it pastes or places ----
const menu = ref<{ x: number; y: number; tick: number; onNote: boolean } | null>(null)
const menuPop = ref<InstanceType<typeof ScorePopover> | null>(null)
let menuClosedAt = 0
async function onContext(e: MouseEvent): Promise<void> {
  e.preventDefault()
  if (drag) return
  const { x, y } = local(e)
  if (x < props.keysW || ed.isEmpty.value) return
  ui.activeVoice = props.voice
  const tick = Math.max(0, tickAt(x))
  const hit = noteAt(tick, pitchAt(y))
  if (hit && !ed.selection.value.has(hit.id)) ed.select([hit.id])
  ghost.value = null
  invalidate()
  menu.value = { x: e.clientX, y: e.clientY, tick: Math.min(ed.total.value, snapDown(tick, ui.grid, ed.score.value)), onNote: !!hit }
  await nextTick()
  menuPop.value?.place()
}
function closeMenu(): void {
  if (!menu.value) return
  menu.value = null
  menuClosedAt = performance.now()
  canvas.value?.focus({ preventScroll: true })
}
/** Runs a menu action and closes the menu. */
function act(fn: () => void): void {
  fn()
  closeMenu()
  menuClosedAt = 0
}
const menuAt = computed(() => {
  const tk = menu.value?.tick ?? 0
  const bar = ed.barAt(tk)
  return t('score.rollUi.pasteAt', { bar: bar + 1, beat: Math.floor((tk - ed.barStart(bar)) / ed.beatTicks(bar)) + 1 })
})
const canPaste = computed(() => !!menu.value && ed.hasClipboard())
const stepLabel = computed(() => (ui.snapKey ? t('score.rollUi.step') : t('score.rollUi.semitone')))
const pasteHere = (): void => act(() => ed.paste(menu.value?.tick ?? ui.cursorTick, props.voice))
const startHere = (): void => act(() => ed.seek(menu.value?.tick ?? 0))
const selectLane = (): void => act(() => ed.select(notes.value.map((n) => n.id)))

// ---- the head row ----
const PRESETS = ['male', 'female'] as const
function rangeLabel(p: 'male' | 'female'): string {
  const [lo, hi] = rangeOf(p)
  return `${noteName(lo, ed.score.value.key)}–${noteName(hi, ed.score.value.key)}`
}
const rangeText = computed(() => rangeLabel(ui.rangePreset))
const rangeValue = computed(() => (props.compact ? rangeText.value : `${t(`score.lane.${ui.rangePreset}`).toLocaleLowerCase()}, ${rangeText.value}`))
const rangeOpen = ref(false)
const rangeBtn = ref<HTMLButtonElement | null>(null)
function setPreset(p: 'male' | 'female'): void {
  ui.rangePreset = p
  ui.rangeTouched = true
  rangeOpen.value = false
  rangeBtn.value?.focus()
}
const laneLabel = computed(() => t(isVocal.value ? 'score.lane.vocal' : 'score.lane.ins'))
/** Takes every note out of the vocal in one step of the history (Ctrl+Z brings them back); commit drops them from the selection. */
function clearVocal(): void {
  ed.commit(clearVoice(ed.score.value, 'vocal'))
}
</script>

<template>
  <div class="relative" :class="{ 'border-t border-border': !isVocal }">
    <span class="pointer-events-none absolute inset-y-0 start-0 z-[1] w-[3px]" :style="{ background: isVocal ? 'linear-gradient(180deg,#a855f7,#ec4899)' : '#2dd4bf' }" aria-hidden="true"></span>
    <!-- the head row: a click on the name makes this the voice the pencil writes into -->
    <div
      class="flex h-[26px] min-w-0 items-center gap-1 bg-panel pe-1 ps-2"
      :class="{ 'border-b border-[#22222c]': !collapsed }"
      @pointerdown="ui.activeVoice = voice"
    >
      <button
        v-if="!isVocal" type="button" class="se-q icon ln-sq"
        :aria-expanded="!collapsed" v-tip="t(collapsed ? 'score.lane.expand' : 'score.lane.collapse')"
        :aria-label="t(collapsed ? 'score.lane.expand' : 'score.lane.collapse')"
        @click="ui.insCollapsed = !ui.insCollapsed"
      ><ScoreIcon :name="collapsed ? 'right' : 'down'" /></button>
      <button
        type="button" class="shrink-0 rounded px-1 text-[12.5px] font-semibold"
        :class="ui.activeVoice === voice ? 'text-text' : 'text-text-dim hover:text-text'"
        :aria-pressed="ui.activeVoice === voice" v-tip="t('score.lane.activeHint')"
        @click="ui.activeVoice = voice"
      >{{ laneLabel }}</button>
      <!-- the singer's range -->
      <button
        v-if="isVocal" ref="rangeBtn" type="button" class="se-q ln-range"
        aria-haspopup="menu" :aria-expanded="rangeOpen"
        v-tip="`${t('score.lane.rangePreset')}: ${rangeText}`" :aria-label="`${t('score.lane.rangePreset')}: ${rangeValue}`"
        @click="rangeOpen = !rangeOpen"
      ><span class="dim truncate">{{ rangeValue }}</span><ScoreIcon name="down" class="chev" /></button>
      <template v-else>
        <button
          v-if="collapsed" type="button" class="min-w-0 truncate rounded px-1 text-[12px] text-[#8a8a9c] hover:text-text"
          :title="t('score.lane.expand')" @click="ui.insCollapsed = false"
        >{{ t('score.selection.notes', { n: notes.length }, notes.length) }}</button>
        <span v-else-if="!compact" class="min-w-0 truncate text-[12px] text-[#6e6e80]">{{ t('score.lane.insHint') }}</span>
      </template>
      <span class="flex-1"></span>
      <button
        v-if="isVocal && !ed.readOnly" type="button" class="se-q icon ln-sq ln-clear"
        :disabled="!notes.length" v-tip="t('score.lane.clearVocal')" :aria-label="t('score.lane.clearVocal')"
        @click="clearVocal"
      ><ScoreIcon name="trash" /></button>
      <button
        type="button" class="se-q icon ln-sq ln-mute"
        :aria-pressed="ui.mute[voice]" v-tip="t('score.rollUi.mute', { voice: laneLabel })" :aria-label="`${t('score.lane.mute')}: ${laneLabel}`"
        @click="ui.mute[voice] = !ui.mute[voice]"
      ><ScoreIcon :name="ui.mute[voice] ? 'mute' : 'vol'" /></button>
      <button
        type="button" class="se-q icon ln-sq ln-solo"
        :aria-pressed="ui.solo[voice]" v-tip="t('score.rollUi.solo', { voice: laneLabel })" :aria-label="`${t('score.lane.solo')}: ${laneLabel}`"
        @click="ui.solo[voice] = !ui.solo[voice]"
      ><ScoreIcon name="solo" /></button>
    </div>
    <!-- kept in the DOM while collapsed so its size observer is there when the lane opens again -->
    <div v-show="!collapsed" ref="wrap" class="relative min-w-0" :style="{ height: `${height}px` }">
      <canvas
        ref="canvas" class="block touch-none" tabindex="-1"
        :aria-label="t('score.lane.canvasLabel', { voice: laneLabel })"
        @pointerdown="onDown" @pointermove="onMove" @pointerup="onUp" @pointercancel="onCancel" @pointerleave="onLeave" @wheel="onWheel"
        @contextmenu="onContext"
      ></canvas>
    </div>
    <ScorePopover ref="menuPop" :open="!!menu" :anchor="null" :at="menu" :label="t('score.rollUi.menu')" :width="264" @close="closeMenu">
      <div v-if="menu" class="se-list" role="menu" :aria-label="t('score.rollUi.menu')">
        <template v-if="menu.onNote && !ed.readOnly">
          <button type="button" role="menuitem" class="it" @click="act(ed.copySelection)"><ScoreIcon name="copy" />{{ t('score.rollUi.copy') }}<span class="se-kbd k">Ctrl C</span></button>
          <button type="button" role="menuitem" class="it" :disabled="!canPaste" @click="pasteHere"><ScoreIcon name="paste" />{{ t('score.rollUi.pasteHere') }}<span class="k text-[11.5px] text-[#8a8a9c]">{{ menuAt }}</span></button>
          <button type="button" role="menuitem" class="it" @click="act(ed.duplicateSelection)"><ScoreIcon name="copy" />{{ t('score.selection.duplicate') }}<span class="se-kbd k">Ctrl D</span></button>
          <div class="hr" role="separator"></div>
          <button type="button" role="menuitem" class="it" @click="act(ed.quantizeSelection)"><ScoreIcon name="quant" />{{ t('score.rollUi.quantize', { grid: durLabel(ui.grid) }) }}<span class="se-kbd k">Q</span></button>
          <!-- steps and octaves keep the menu open: a few clicks in a row -->
          <div class="ln-mrow" role="group" :aria-label="stepLabel">
            <ScoreIcon name="key" /><span class="flex-1">{{ stepLabel }}</span><span class="se-kbd">↑ ↓</span>
            <button type="button" role="menuitem" class="se-q icon ln-mb" :aria-label="ui.snapKey ? t('score.rollUi.stepDown') : t('score.selection.down')" @click="ed.nudgeStep(-1)"><ScoreIcon name="down" /></button>
            <button type="button" role="menuitem" class="se-q icon ln-mb" :aria-label="ui.snapKey ? t('score.rollUi.stepUp') : t('score.selection.up')" @click="ed.nudgeStep(1)"><ScoreIcon name="up" /></button>
          </div>
          <div class="ln-mrow" role="group" :aria-label="t('score.rollUi.octave')">
            <ScoreIcon name="notes" /><span class="flex-1">{{ t('score.rollUi.octave') }}</span><span class="se-kbd">Shift ↑ ↓</span>
            <button type="button" role="menuitem" class="se-q icon ln-mb" :aria-label="t('score.selection.octDown')" @click="ed.nudgeOctave(-1)"><ScoreIcon name="down" /></button>
            <button type="button" role="menuitem" class="se-q icon ln-mb" :aria-label="t('score.selection.octUp')" @click="ed.nudgeOctave(1)"><ScoreIcon name="up" /></button>
          </div>
          <button type="button" role="menuitem" class="it" @click="act(ed.zoomToSelection)"><ScoreIcon name="zoomin" />{{ t('score.rollUi.zoomSel') }}</button>
          <div class="hr" role="separator"></div>
          <button type="button" role="menuitem" class="it" style="color:#fca5a5" @click="act(ed.deleteSelection)"><ScoreIcon name="trash" class="!text-[#fca5a5]" />{{ t('score.selection.delete') }}<span class="se-kbd k">Del</span></button>
        </template>
        <template v-else>
          <button v-if="!ed.readOnly" type="button" role="menuitem" class="it" :disabled="!canPaste" @click="pasteHere"><ScoreIcon name="paste" />{{ t('score.rollUi.pasteHere') }}<span class="k text-[11.5px] text-[#8a8a9c]">{{ menuAt }}</span></button>
          <button v-if="menu.onNote" type="button" role="menuitem" class="it" @click="act(ed.zoomToSelection)"><ScoreIcon name="zoomin" />{{ t('score.rollUi.zoomSel') }}</button>
          <button type="button" role="menuitem" class="it" @click="startHere"><ScoreIcon name="tostart" />{{ t('score.rollUi.setStart') }}<span class="k text-[11.5px] text-[#8a8a9c]">{{ menuAt }}</span></button>
          <button type="button" role="menuitem" class="it" :disabled="!notes.length" @click="selectLane"><ScoreIcon name="cursor" />{{ t('score.rollUi.selectLane') }}<span class="se-kbd k">Ctrl A</span></button>
        </template>
      </div>
    </ScorePopover>
    <ScorePopover v-if="isVocal" :open="rangeOpen" :anchor="rangeBtn" :label="t('score.lane.rangePreset')" @close="rangeOpen = false">
      <div class="se-list" role="menu" :aria-label="t('score.lane.rangePreset')">
        <button
          v-for="p in PRESETS" :key="p" type="button" class="it" role="menuitemradio" :aria-checked="ui.rangePreset === p"
          @click="setPreset(p)"
        >
          <ScoreIcon name="check" :class="{ invisible: ui.rangePreset !== p }" />
          <span>{{ t(`score.lane.${p}`) }}</span>
          <span class="k text-[12px] text-[#8a8a9c]">{{ rangeLabel(p) }}</span>
        </button>
      </div>
    </ScorePopover>
  </div>
</template>

<style scoped>
/* the head row's quiet controls, smaller than the toolbar's */
.se-q.ln-sq{width:24px;height:24px}
.se-q.ln-sq svg{width:14px;height:14px}
.se-q.ln-range{height:22px;padding:0 6px;font-size:12px;gap:4px;min-width:0;flex-shrink:1}
.se-q.ln-mute[aria-pressed=true]{background:rgba(234,179,8,.16);color:#eab308}
.se-q.ln-solo[aria-pressed=true]{background:rgba(56,189,248,.16);color:#38bdf8}
/* a notes-menu row with its own down / up buttons (steps, octaves) */
.ln-mrow{display:flex;align-items:center;gap:9px;height:30px;padding:0 4px 0 9px;font-size:12.5px;color:var(--color-text)}
.ln-mrow>svg{width:14px;height:14px;flex:none;color:var(--color-text-dim)}
.se-q.ln-mb{width:24px;height:24px}
.se-q.ln-mb svg{width:13px;height:13px}
</style>
