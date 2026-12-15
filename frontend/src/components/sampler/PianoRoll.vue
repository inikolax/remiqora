<script lang="ts">
import type { NoteEvent } from '../../audio/samplerProject'
/** Copied notes, shared by every roll on the page (copy in one track, paste in another); times from the first. */
let clipboard: Omit<NoteEvent, 'id'>[] = []
/** The last note length drawn or resized (ticks), shared by every roll: a plain click draws that. A quarter at first. */
let lastDur = 24
</script>

<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { newId, snapFloor, snapTick } from '../../audio/samplerProject'
import { COLORS, drawPlayhead, drawRuler, drawTimeLines, fitCanvas, isBlack, pitchName, roundRect } from './rollCanvas'
import type { TimeView } from './rollCanvas'

/**
 * A polyphonic piano roll on canvas (smooth with a few thousand notes): keys at the left (a click plays the key),
 * the bar ruler (a click moves the playhead, Shift-drag sets the looped range), the grid with the key's scale marked,
 * the notes, the other tracks' notes as faint ghosts, a velocity strip under it.
 *
 * Driven by props and events only, so any page can host it: notes in; `edit` with the new notes while a gesture
 * goes on and `commit` when it ends (one undo step per gesture); `audition` to hear a key; `seek` and `loopRange`
 * for the transport. The selection is its own.
 *
 * Pencil: click-drag draws a note (the drag sets its length; a plain click uses the last length), drag a note to
 * move it, its right edge to resize, right-click or double-click deletes. Select: click, Shift-click, a rubber band,
 * the same moves. Keys (with the roll focused): Delete, Ctrl+A / C / V / D, arrows (Shift: an octave, a bar).
 */
const props = withDefaults(defineProps<{
  notes: NoteEvent[]
  ghosts?: { pitch: number; start: number; dur: number }[]
  ticksPerBar: number
  ticksPerBeat: number
  totalTicks: number
  /** Grid step in ticks. */
  step: number
  /** Pixels per quarter note. */
  zoom: number
  /** Pitch classes of the key's scale (marked rows). */
  scale?: number[]
  playhead?: number | null
  loop?: [number, number] | null
  tool?: 'draw' | 'select'
  /** Keep the playhead in view while it moves. */
  follow?: boolean
  /** "Keep notes in key": a drawn or moved note's pitch goes through this (the nearest pitch of the key). */
  snapPitch?: ((pitch: number) => number) | null
  /** With it, ↑ / ↓ move the selected notes one step of the key's scale instead of a semitone. */
  stepPitch?: ((pitch: number, dir: 1 | -1) => number) | null
  /** Keys lit on the piano strip (played from the computer keyboard or a MIDI keyboard). */
  lit?: number[]
  /** The pitch to show when there are no notes yet (the middle of the sound's range). */
  register?: number
  /** The song's key: note names are spelled in it (E♭ in B♭ major, D♯ in E major). */
  keyName?: string
}>(), { ghosts: () => [], scale: () => [], playhead: null, loop: null, tool: 'draw', follow: false, snapPitch: null, stepPitch: null, lit: () => [], register: 60 })
const emit = defineEmits<{
  edit: [notes: NoteEvent[]]
  commit: []
  audition: [pitch: number, vel: number]
  seek: [tick: number]
  zoom: [pxPerQuarter: number]
  loopRange: [from: number, to: number]
  /** The selected notes' ids, whenever the selection changes. */
  selection: [ids: string[]]
}>()
const { t } = useI18n()

const ROW = 12
const KEYS_W = 52
const RULER_H = 22
const VEL_H = 52
const ROWS = 128
const TPQ = 24

const root = ref<HTMLDivElement | null>(null)
const scroller = ref<HTMLDivElement | null>(null)
const body = ref<HTMLCanvasElement | null>(null)
const keys = ref<HTMLCanvasElement | null>(null)
const ruler = ref<HTMLCanvasElement | null>(null)
const vel = ref<HTMLCanvasElement | null>(null)
const view = ref({ w: 0, h: 0, x: 0, y: 0 })

const ppt = computed(() => props.zoom / TPQ)
const contentW = computed(() => Math.max(view.value.w, Math.ceil(props.totalTicks * ppt.value) + 80))
const contentH = ROWS * ROW
const selected = ref<Set<string>>(new Set())
const scaleSet = computed(() => new Set(props.scale))
const litSet = computed(() => new Set(props.lit))
const snapP = (p: number): number => (props.snapPitch ? Math.max(0, Math.min(127, props.snapPitch(p))) : p)
/** Where a paste goes: the last place clicked in the grid. */
let pasteAt = 0

const timeView = (): TimeView => ({
  ppt: ppt.value, scrollPx: view.value.x, width: view.value.w, ticksPerBar: props.ticksPerBar, ticksPerBeat: props.ticksPerBeat,
  step: props.step, totalTicks: props.totalTicks,
})

// ---- drawing ----
let frame = 0
function invalidate(): void {
  if (!frame) frame = requestAnimationFrame(() => { frame = 0; draw() })
}

/** The live rubber band, in content pixels. */
const band = ref<{ x0: number; y0: number; x1: number; y1: number } | null>(null)

function draw(): void {
  const v = view.value
  const tv = timeView()
  const g = fitCanvas(body.value, v.w, v.h)
  if (g) {
    g.fillStyle = COLORS.bg
    g.fillRect(0, 0, v.w, v.h)
    const p0 = Math.max(0, Math.floor(127 - (v.y + v.h) / ROW))
    const p1 = Math.min(127, Math.ceil(127 - v.y / ROW))
    for (let p = p0; p <= p1; p++) {
      const y = (127 - p) * ROW - v.y
      if (isBlack(p)) { g.fillStyle = COLORS.rowBlack; g.fillRect(0, y, v.w, ROW) }
      else if (scaleSet.value.has(p % 12)) { g.fillStyle = COLORS.rowScale; g.fillRect(0, y, v.w, ROW) }
      if (p % 12 === 0) { g.fillStyle = COLORS.rowC; g.fillRect(0, y + ROW - 1, v.w, 1) }
    }
    drawTimeLines(g, tv, v.h)
    const visible = (n: { pitch: number; start: number; dur: number }): boolean => {
      const x = n.start * ppt.value - v.x
      const y = (127 - n.pitch) * ROW - v.y
      return x + n.dur * ppt.value >= 0 && x <= v.w && y + ROW >= 0 && y <= v.h
    }
    g.fillStyle = COLORS.ghost
    for (const n of props.ghosts) {
      if (!visible(n)) continue
      g.fillRect(n.start * ppt.value - v.x, (127 - n.pitch) * ROW - v.y + 2, Math.max(2, n.dur * ppt.value - 1), ROW - 4)
    }
    for (const n of props.notes) {
      if (!visible(n)) continue
      const x = n.start * ppt.value - v.x
      const y = (127 - n.pitch) * ROW - v.y
      const w = Math.max(3, n.dur * ppt.value - 1)
      const sel = selected.value.has(n.id)
      g.globalAlpha = 0.55 + 0.45 * (n.vel / 127)
      g.fillStyle = sel ? COLORS.noteHi : COLORS.note
      roundRect(g, x + 0.5, y + 1, w, ROW - 2, 2.5)
      g.fill()
      g.globalAlpha = 1
      g.strokeStyle = sel ? COLORS.sel : COLORS.noteEdge
      g.lineWidth = 1
      g.stroke()
      if (w > 34 && ROW >= 12) {
        g.fillStyle = sel ? '#2e1065' : 'rgba(255,255,255,0.75)'
        g.font = '9px Inter, system-ui, sans-serif'
        g.textBaseline = 'middle'
        g.fillText(pitchName(n.pitch, props.keyName), x + 4, y + ROW / 2 + 0.5)
      }
    }
    if (band.value) {
      const b = band.value
      const x = Math.min(b.x0, b.x1) - v.x
      const y = Math.min(b.y0, b.y1) - v.y
      g.fillStyle = COLORS.band
      g.fillRect(x, y, Math.abs(b.x1 - b.x0), Math.abs(b.y1 - b.y0))
      g.strokeStyle = COLORS.bandEdge
      g.strokeRect(x + 0.5, y + 0.5, Math.abs(b.x1 - b.x0), Math.abs(b.y1 - b.y0))
    }
    drawPlayhead(g, tv, v.h, props.playhead)
  }
  const kg = fitCanvas(keys.value, KEYS_W, v.h)
  if (kg) {
    kg.fillStyle = '#d8d8e0'
    kg.fillRect(0, 0, KEYS_W, v.h)
    kg.font = '9px Inter, system-ui, sans-serif'
    kg.textBaseline = 'middle'
    const p0 = Math.max(0, Math.floor(127 - (v.y + v.h) / ROW))
    const p1 = Math.min(127, Math.ceil(127 - v.y / ROW))
    for (let p = p0; p <= p1; p++) {
      const y = (127 - p) * ROW - v.y
      if (isBlack(p)) {
        kg.fillStyle = '#1f1f27'
        kg.fillRect(0, y, KEYS_W * 0.62, ROW)
      } else {
        kg.fillStyle = 'rgba(0,0,0,0.18)'
        kg.fillRect(0, y + ROW - 0.5, KEYS_W, 0.5)
      }
      if (p % 12 === 0) {
        kg.fillStyle = '#44444f'
        kg.fillText(pitchName(p, props.keyName), KEYS_W - 22, y + ROW / 2)
      }
      if (keyDown === p || litSet.value.has(p)) { kg.fillStyle = 'rgba(147,51,234,0.55)'; kg.fillRect(0, y, KEYS_W, ROW) }
    }
    kg.fillStyle = COLORS.bar
    kg.fillRect(KEYS_W - 1, 0, 1, v.h)
  }
  const rg = fitCanvas(ruler.value, v.w, RULER_H)
  if (rg) drawRuler(rg, tv, RULER_H, props.loop, props.playhead)
  const vg = fitCanvas(vel.value, v.w, VEL_H)
  if (vg) {
    vg.fillStyle = '#121218'
    vg.fillRect(0, 0, v.w, VEL_H)
    drawTimeLines(vg, tv, VEL_H)
    for (const n of props.notes) {
      const x = n.start * ppt.value - v.x
      if (x < -4 || x > v.w + 4) continue
      const h = Math.max(2, (n.vel / 127) * (VEL_H - 6))
      const sel = selected.value.has(n.id)
      vg.fillStyle = sel ? COLORS.noteHi : COLORS.note
      vg.fillRect(Math.round(x), VEL_H - h, 3, h)
      vg.fillRect(Math.round(x) - 1, VEL_H - h, 5, 2)
    }
  }
}

function onScroll(): void {
  const s = scroller.value
  if (!s) return
  view.value = { ...view.value, x: s.scrollLeft, y: s.scrollTop }
  invalidate()
}

let ro: ResizeObserver | null = null
onMounted(() => {
  const s = scroller.value
  if (!s) return
  ro = new ResizeObserver(() => {
    view.value = { w: s.clientWidth, h: s.clientHeight, x: s.scrollLeft, y: s.scrollTop }
    invalidate()
  })
  ro.observe(s)
  view.value = { w: s.clientWidth, h: s.clientHeight, x: 0, y: 0 }
  centerOnNotes()
})
onBeforeUnmount(() => {
  ro?.disconnect()
  if (frame) cancelAnimationFrame(frame)
  stopDrag()
})

/** Scrolls so the notes are in view (their middle pitch, their first bar), or the sound's register when there are none. */
function centerOnNotes(): void {
  void nextTick(() => {
    const s = scroller.value
    if (!s) return
    const ps = props.notes.map((n) => n.pitch)
    const mid = ps.length ? (Math.min(...ps) + Math.max(...ps)) / 2 : props.register
    s.scrollTop = Math.max(0, (127 - mid) * ROW - s.clientHeight / 2)
    const first = ps.length ? Math.min(...props.notes.map((n) => n.start)) : 0
    const x = Math.floor(first / props.ticksPerBar) * props.ticksPerBar * ppt.value
    // only when the first note is out of view: a short clip stays put at its start
    if (x < s.scrollLeft || x > s.scrollLeft + s.clientWidth - 40) s.scrollLeft = Math.max(0, x - 8)
    onScroll()
  })
}
/** The pitch in the middle of the view (the computer keyboard starts from its octave). */
function centerPitch(): number {
  const s = scroller.value
  if (!s) return 60
  return Math.max(0, Math.min(127, Math.round(127 - (s.scrollTop + s.clientHeight / 2) / ROW)))
}
/** Selects these notes (after a tool made them); ids not in the notes are dropped when the notes come in. */
function select(ids: readonly string[]): void {
  selected.value = new Set(ids)
}
const selectedIds = (): string[] => [...selected.value]
defineExpose({ centerOnNotes, centerPitch, select, selectedIds })

watch(() => [props.notes, props.ghosts, props.zoom, props.step, props.totalTicks, props.loop, props.scale, props.ticksPerBar, props.lit, props.keyName], invalidate)
watch(() => props.playhead, (ph) => {
  invalidate()
  // keep the playhead in view: a page ahead when it runs off the right edge
  const s = scroller.value
  if (!props.follow || ph == null || !s) return
  const x = ph * ppt.value
  if (x > s.scrollLeft + s.clientWidth - 24 || x < s.scrollLeft) s.scrollLeft = Math.max(0, x - 40)
})
// a selected note gone (undo, another track's notes) leaves the selection
watch(() => props.notes, (ns) => {
  if (!selected.value.size) return
  const ids = new Set(ns.map((n) => n.id))
  const keep = [...selected.value].filter((id) => ids.has(id))
  if (keep.length !== selected.value.size) selected.value = new Set(keep)
})
watch(selected, (s) => { invalidate(); emit('selection', [...s]) })

// ---- geometry ----
function at(e: PointerEvent | MouseEvent): { x: number; y: number; tick: number; pitch: number } {
  const r = body.value!.getBoundingClientRect()
  const x = e.clientX - r.left + view.value.x
  const y = e.clientY - r.top + view.value.y
  return { x, y, tick: Math.max(0, x / ppt.value), pitch: Math.max(0, Math.min(127, 127 - Math.floor(y / ROW))) }
}
function hitNote(x: number, y: number): { note: NoteEvent; edge: boolean } | null {
  const pitch = 127 - Math.floor(y / ROW)
  const tick = x / ppt.value
  // the topmost (last drawn) note under the pointer
  for (let i = props.notes.length - 1; i >= 0; i--) {
    const n = props.notes[i]
    if (n.pitch !== pitch || tick < n.start || tick > n.start + n.dur) continue
    const right = (n.start + n.dur) * ppt.value
    return { note: n, edge: right - x <= Math.min(7, (n.dur * ppt.value) / 3) }
  }
  return null
}

// ---- gestures ----
type Drag =
  | { kind: 'move'; ids: Set<string>; from: { tick: number; pitch: number }; orig: Map<string, NoteEvent>; anchor: NoteEvent; lastPitch: number; moved: boolean }
  | { kind: 'resize'; ids: Set<string>; from: number; orig: Map<string, NoteEvent>; moved: boolean }
  | { kind: 'draw'; id: string; start: number; pitch: number; moved: boolean }
  | { kind: 'band'; add: boolean; base: Set<string> }
  | { kind: 'vel'; ids: Set<string> | null; moved: boolean }
let drag: Drag | null = null
/** Did the gesture under way change the notes? It commits one undo step when it ends. */
let changed = false

/** A change inside a gesture (a drag): committed once, when the pointer comes up. */
function edit(notes: NoteEvent[]): void {
  changed = true
  emit('edit', notes)
}
/** A change that is a whole step on its own (a key, a right-click, a paste): edited and committed at once. */
function editNow(notes: NoteEvent[]): void {
  emit('edit', notes)
  emit('commit')
}
function stopDrag(): void {
  window.removeEventListener('pointermove', onMove)
  window.removeEventListener('pointerup', onUp)
  window.removeEventListener('pointercancel', onUp)
}
function startDrag(d: Drag): void {
  // a gesture's first change may come right after this (a drawn note), never before it
  drag = d
  changed = false
  window.addEventListener('pointermove', onMove)
  window.addEventListener('pointerup', onUp)
  window.addEventListener('pointercancel', onUp)
}

function onDown(e: PointerEvent): void {
  root.value?.focus({ preventScroll: true })
  const p = at(e)
  pasteAt = snapFloor(p.tick, props.step)
  const hit = hitNote(p.x, p.y)
  if (e.button === 2) {
    if (hit) { selected.value = new Set([...selected.value].filter((id) => id !== hit.note.id)); editNow(props.notes.filter((n) => n.id !== hit.note.id)) }
    return
  }
  if (e.button !== 0) return
  e.preventDefault()
  if (hit) {
    const n = hit.note
    let ids = selected.value
    if (e.shiftKey && props.tool === 'select') {
      const s = new Set(ids)
      if (s.has(n.id)) s.delete(n.id)
      else s.add(n.id)
      selected.value = s
      return
    }
    if (!ids.has(n.id)) { ids = new Set([n.id]); selected.value = ids }
    const orig = new Map(props.notes.filter((x) => ids.has(x.id)).map((x) => [x.id, { ...x }]))
    if (hit.edge) startDrag({ kind: 'resize', ids, from: p.tick, orig, moved: false })
    else {
      emit('audition', n.pitch, n.vel)
      startDrag({ kind: 'move', ids, from: { tick: p.tick, pitch: p.pitch }, orig, anchor: { ...n }, lastPitch: n.pitch, moved: false })
    }
    return
  }
  if (props.tool === 'draw') {
    const start = snapFloor(p.tick, props.step)
    if (start >= props.totalTicks) return
    const dur = Math.min(lastDur || props.step, props.totalTicks - start)
    const note: NoteEvent = { id: newId('n'), pitch: snapP(p.pitch), start, dur: Math.max(1, dur), vel: 100 }
    selected.value = new Set([note.id])
    emit('audition', note.pitch, note.vel)
    // the gesture first, then its first change: a plain click (no drag) still commits the drawn note
    startDrag({ kind: 'draw', id: note.id, start, pitch: note.pitch, moved: false })
    edit([...props.notes, note])
    return
  }
  const base = e.shiftKey ? new Set(selected.value) : new Set<string>()
  if (!e.shiftKey) selected.value = new Set()
  band.value = { x0: p.x, y0: p.y, x1: p.x, y1: p.y }
  startDrag({ kind: 'band', add: e.shiftKey, base })
}

function onMove(e: PointerEvent): void {
  if (!drag) return
  if (drag.kind === 'vel') { velAt(e); return }
  const p = at(e)
  if (drag.kind === 'draw') {
    const d = drag
    // a plain click keeps the remembered length; only a drag to the right sets a new one
    if (!d.moved && snapTick(p.tick, props.step) <= d.start + props.step) return
    d.moved = true
    const end = Math.max(d.start + props.step, snapTick(p.tick, props.step))
    const dur = Math.min(end, props.totalTicks) - d.start
    edit(props.notes.map((n) => (n.id === d.id ? { ...n, dur: Math.max(1, dur) } : n)))
    return
  }
  if (drag.kind === 'band') {
    const b = band.value
    if (!b) return
    band.value = { ...b, x1: p.x, y1: p.y }
    const t0 = Math.min(b.x0, p.x) / ppt.value
    const t1 = Math.max(b.x0, p.x) / ppt.value
    const hi = 127 - Math.floor(Math.min(b.y0, p.y) / ROW)
    const lo = 127 - Math.floor(Math.max(b.y0, p.y) / ROW)
    const s = new Set(drag.base)
    for (const n of props.notes) if (n.pitch >= lo && n.pitch <= hi && n.start < t1 && n.start + n.dur > t0) s.add(n.id)
    selected.value = s
    return
  }
  if (drag.kind === 'move') {
    const d = drag
    const dt = snapTick(p.tick - d.from.tick, props.step)
    const dp = p.pitch - d.from.pitch
    if (!d.moved && dt === 0 && dp === 0) return
    d.moved = true
    // the group stays inside the song and the keyboard
    let minStart = Infinity, minP = 127, maxP = 0
    for (const o of d.orig.values()) { minStart = Math.min(minStart, o.start); minP = Math.min(minP, o.pitch); maxP = Math.max(maxP, o.pitch) }
    const ddt = Math.max(-minStart, dt)
    const ddp = Math.max(-minP, Math.min(127 - maxP, dp))
    edit(props.notes.map((n) => {
      const o = d.orig.get(n.id)
      return o ? { ...n, start: Math.min(props.totalTicks - 1, o.start + ddt), pitch: snapP(o.pitch + ddp) } : n
    }))
    const np = snapP(d.anchor.pitch + ddp)
    if (np !== d.lastPitch) { d.lastPitch = np; emit('audition', np, d.anchor.vel) }
    return
  }
  const d = drag
  const dt = snapTick(p.tick - d.from, props.step)
  if (!d.moved && dt === 0) return
  d.moved = true
  edit(props.notes.map((n) => {
    const o = d.orig.get(n.id)
    return o ? { ...n, dur: Math.max(Math.min(props.step, o.dur), Math.min(props.totalTicks - o.start, o.dur + dt)) } : n
  }))
}

function onUp(): void {
  stopDrag()
  const d = drag
  drag = null
  if (d?.kind === 'band') band.value = null
  if (d?.kind === 'draw' && d.moved) {
    const n = props.notes.find((x) => x.id === d.id)
    if (n) lastDur = n.dur
  }
  if (d?.kind === 'resize' && d.moved) {
    const n = props.notes.find((x) => d.ids.has(x.id))
    if (n) lastDur = n.dur
  }
  if (changed) emit('commit')
  changed = false
  invalidate()
}

function onDouble(e: MouseEvent): void {
  const p = at(e)
  const hit = hitNote(p.x, p.y)
  if (!hit) return
  editNow(props.notes.filter((n) => n.id !== hit.note.id))
}

// ---- velocity strip: drag over the bars sets them (only the selected ones when the first is selected) ----
function velAt(e: PointerEvent): void {
  if (drag?.kind !== 'vel') return
  const r = vel.value!.getBoundingClientRect()
  const x = e.clientX - r.left + view.value.x
  const v = Math.max(1, Math.min(127, Math.round(((r.bottom - e.clientY) / (VEL_H - 6)) * 127)))
  const tol = Math.max(3, 4 / ppt.value) * ppt.value
  const ids = drag.ids
  let any = false
  const next = props.notes.map((n) => {
    const nx = n.start * ppt.value
    if (Math.abs(nx - x) > tol) return n
    if (ids && !ids.has(n.id)) return n
    if (n.vel === v) return n
    any = true
    return { ...n, vel: v }
  })
  if (ids) {
    // a selection moves together: every selected note to the value under the pointer
    const hitSel = props.notes.some((n) => ids.has(n.id) && Math.abs(n.start * ppt.value - x) <= tol)
    if (hitSel) {
      const all = props.notes.map((n) => (ids.has(n.id) && n.vel !== v ? { ...n, vel: v } : n))
      if (all.some((n, i) => n !== props.notes[i])) edit(all)
      return
    }
  }
  if (any) edit(next)
}
function onVelDown(e: PointerEvent): void {
  if (e.button !== 0) return
  e.preventDefault()
  root.value?.focus({ preventScroll: true })
  const r = vel.value!.getBoundingClientRect()
  const x = e.clientX - r.left + view.value.x
  const tol = Math.max(3, 4 / ppt.value) * ppt.value
  const first = props.notes.find((n) => Math.abs(n.start * ppt.value - x) <= tol)
  const ids = first && selected.value.has(first.id) && selected.value.size > 1 ? new Set(selected.value) : null
  startDrag({ kind: 'vel', ids, moved: false })
  velAt(e)
}

// ---- keys: a click (and a drag along them) plays them ----
let keyDown: number | null = null
function keyAt(e: PointerEvent): number {
  const r = keys.value!.getBoundingClientRect()
  return Math.max(0, Math.min(127, 127 - Math.floor((e.clientY - r.top + view.value.y) / ROW)))
}
function onKeyDown(e: PointerEvent): void {
  if (e.button !== 0) return
  e.preventDefault()
  keyDown = keyAt(e)
  emit('audition', keyDown, 100)
  invalidate()
  const move = (ev: PointerEvent): void => {
    const p = keyAt(ev)
    if (p !== keyDown) { keyDown = p; emit('audition', p, 100); invalidate() }
  }
  const up = (): void => {
    keyDown = null
    invalidate()
    window.removeEventListener('pointermove', move)
    window.removeEventListener('pointerup', up)
  }
  window.addEventListener('pointermove', move)
  window.addEventListener('pointerup', up)
}

// ---- ruler: a click moves the playhead; Shift-drag sets the looped range (whole bars) ----
function rulerTick(e: PointerEvent): number {
  const r = ruler.value!.getBoundingClientRect()
  return Math.max(0, Math.min(props.totalTicks, (e.clientX - r.left + view.value.x) / ppt.value))
}
function onRulerDown(e: PointerEvent): void {
  if (e.button !== 0) return
  e.preventDefault()
  const t0 = rulerTick(e)
  if (!e.shiftKey) {
    emit('seek', snapFloor(t0, props.step))
    const move = (ev: PointerEvent): void => emit('seek', snapFloor(rulerTick(ev), props.step))
    const up = (): void => { window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up) }
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', up)
    return
  }
  const bar = (tk: number): number => Math.floor(tk / props.ticksPerBar)
  const set = (tk: number): void => {
    const a = Math.min(bar(t0), bar(tk))
    const b = Math.max(bar(t0), bar(tk)) + 1
    emit('loopRange', a * props.ticksPerBar, Math.min(b * props.ticksPerBar, props.totalTicks))
  }
  set(t0)
  const move = (ev: PointerEvent): void => set(rulerTick(ev))
  const up = (): void => { window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up) }
  window.addEventListener('pointermove', move)
  window.addEventListener('pointerup', up)
}

// ---- wheel: Ctrl zooms around the pointer ----
function onWheel(e: WheelEvent): void {
  if (!e.ctrlKey && !e.metaKey) return
  e.preventDefault()
  const s = scroller.value
  if (!s) return
  const r = s.getBoundingClientRect()
  const px = e.clientX - r.left
  const tick = (px + s.scrollLeft) / ppt.value
  const next = Math.max(8, Math.min(240, props.zoom * (e.deltaY < 0 ? 1.15 : 1 / 1.15)))
  emit('zoom', next)
  void nextTick(() => { s.scrollLeft = Math.max(0, tick * (next / TPQ) - px); onScroll() })
}

// ---- keyboard (the roll focused) ----
function selectedNotes(): NoteEvent[] {
  return props.notes.filter((n) => selected.value.has(n.id))
}
function onKey(e: KeyboardEvent): void {
  if (e.target !== root.value) return
  const mod = e.ctrlKey || e.metaKey
  const code = e.code
  if (e.key === 'Delete' || e.key === 'Backspace') {
    if (!selected.value.size) return
    e.preventDefault()
    const s = selected.value
    selected.value = new Set()
    editNow(props.notes.filter((n) => !s.has(n.id)))
    return
  }
  if (e.key === 'Escape') { if (selected.value.size) { e.preventDefault(); selected.value = new Set() } return }
  if (mod && code === 'KeyA') { e.preventDefault(); selected.value = new Set(props.notes.map((n) => n.id)); return }
  if (mod && code === 'KeyC') {
    const sel = selectedNotes()
    if (!sel.length) return
    e.preventDefault()
    const t0 = Math.min(...sel.map((n) => n.start))
    clipboard = sel.map(({ pitch, start, dur, vel: v }) => ({ pitch, start: start - t0, dur, vel: v }))
    return
  }
  if (mod && code === 'KeyV') {
    if (!clipboard.length) return
    e.preventDefault()
    const at0 = Math.min(pasteAt, props.totalTicks - 1)
    const added = clipboard.filter((c) => at0 + c.start < props.totalTicks)
      .map((c) => ({ ...c, id: newId('n'), start: at0 + c.start, dur: Math.min(c.dur, props.totalTicks - at0 - c.start) }))
    if (!added.length) return
    selected.value = new Set(added.map((n) => n.id))
    // the next paste lands after this one
    pasteAt = at0 + Math.max(props.step, Math.ceil(Math.max(...clipboard.map((c) => c.start + c.dur)) / props.step) * props.step)
    editNow([...props.notes, ...added])
    return
  }
  if (mod && code === 'KeyD') {
    const sel = selectedNotes()
    if (!sel.length) return
    e.preventDefault()
    const t0 = Math.min(...sel.map((n) => n.start))
    const t1 = Math.max(...sel.map((n) => n.start + n.dur))
    const span = Math.max(props.step, Math.ceil((t1 - t0) / props.step) * props.step)
    const added = sel.filter((n) => n.start + span < props.totalTicks)
      .map((n) => ({ ...n, id: newId('n'), start: n.start + span, dur: Math.min(n.dur, props.totalTicks - n.start - span) }))
    if (!added.length) return
    selected.value = new Set(added.map((n) => n.id))
    editNow([...props.notes, ...added])
    return
  }
  if (!mod && (e.key === 'ArrowUp' || e.key === 'ArrowDown')) {
    const sel = selectedNotes()
    if (!sel.length) return
    e.preventDefault()
    const dir: 1 | -1 = e.key === 'ArrowUp' ? 1 : -1
    // Shift: an octave; "Keep notes in key": one step of the key's scale; otherwise a semitone
    const step = props.stepPitch
    const to = (p: number): number => (e.shiftKey ? p + 12 * dir : step ? step(p, dir) : p + dir)
    if (sel.some((n) => to(n.pitch) < 0 || to(n.pitch) > 127 || to(n.pitch) === n.pitch)) return
    editNow(props.notes.map((n) => (selected.value.has(n.id) ? { ...n, pitch: to(n.pitch) } : n)))
    if (sel.length === 1) emit('audition', to(sel[0].pitch), sel[0].vel)
    return
  }
  if (!mod && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) {
    const sel = selectedNotes()
    if (!sel.length) return
    e.preventDefault()
    const by = (e.key === 'ArrowRight' ? 1 : -1) * (e.shiftKey ? props.ticksPerBar : props.step)
    if (sel.some((n) => n.start + by < 0 || n.start + by >= props.totalTicks)) return
    editNow(props.notes.map((n) => (selected.value.has(n.id) ? { ...n, start: n.start + by } : n)))
  }
}

const cursor = computed(() => (props.tool === 'draw' ? 'crosshair' : 'default'))
</script>

<template>
  <div
    ref="root" class="pr flex min-h-0 flex-1 flex-col outline-none" tabindex="0" role="application"
    :aria-label="t('sampler.roll.label')" @keydown="onKey"
  >
    <div class="flex shrink-0" :style="{ height: `${RULER_H}px` }">
      <div class="shrink-0 border-b border-e border-border bg-panel" :style="{ width: `${KEYS_W}px` }"></div>
      <canvas ref="ruler" class="block min-w-0 flex-1 cursor-pointer" :title="t('sampler.roll.rulerTip')" @pointerdown="onRulerDown"></canvas>
    </div>
    <!-- a short dock squeezes the rows of keys (to 3), never the ruler or the velocity strip under them -->
    <div class="flex min-h-0 flex-1" :style="{ minHeight: `${ROW * 3}px` }">
      <canvas ref="keys" class="block shrink-0 cursor-pointer" :style="{ width: `${KEYS_W}px` }" :title="t('sampler.roll.keysTip')" @pointerdown="onKeyDown"></canvas>
      <div ref="scroller" class="pr-scroll relative min-h-0 min-w-0 flex-1 overflow-auto" @scroll="onScroll" @wheel="onWheel">
        <div class="relative" :style="{ width: `${contentW}px`, height: `${contentH}px` }">
          <canvas
            ref="body" class="pr-body sticky left-0 top-0 block" :style="{ cursor }"
            @pointerdown="onDown" @dblclick="onDouble" @contextmenu.prevent
          ></canvas>
        </div>
      </div>
    </div>
    <div class="flex shrink-0 border-t border-border" :style="{ height: `${VEL_H}px` }">
      <div class="flex shrink-0 items-center justify-center border-e border-border bg-panel text-[10.5px] text-text-dim" :style="{ width: `${KEYS_W}px` }">{{ t('sampler.roll.velocity') }}</div>
      <canvas ref="vel" class="block min-w-0 flex-1 cursor-ns-resize" :title="t('sampler.roll.velTip')" @pointerdown="onVelDown"></canvas>
    </div>
  </div>
</template>

<style scoped>
.pr:focus-visible{box-shadow:inset 0 0 0 1px var(--color-accent1)}
.pr-scroll{scrollbar-color:#3a3a48 transparent}
</style>
