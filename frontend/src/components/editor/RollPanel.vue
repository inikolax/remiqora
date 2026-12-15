<script setup lang="ts">
// The piano roll of a note clip, docked like the other Editor panels: the Sampler's PianoRoll (instrument lanes) or
// DrumGrid (drum lanes) bound to one clip by id, with the lane's sound and shaping beside it. Everything goes through
// the editor store by id (an undo replaces the whole project, so no object is kept); a gesture is one undo step.
import { computed, nextTick, onBeforeUnmount, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { useEditorStore } from '../../stores/editor'
import { useSamplerSoundsStore } from '../../stores/samplerSounds'
import { holdCoverage } from '../../audio/samplerEngine'
import { GRIDS, GRID_TICKS, defaultShaping, gmToPad, padToGm, soundRegister } from '../../audio/samplerProject'
import type { DrumSound, GridId, Hit, InstrumentSound, NoteEvent, Shaping } from '../../audio/samplerProject'
import {
  EDITOR_TICKS_PER_BAR, MAX_CLIP_BARS, barsFor, clipToEvents, clipToHits, eventsToNotes, ghostEvents, hitsToNotes, laneSoundUrl, newLaneSound,
  clipBpm, playheadTick, resizeWindow, rollClip, secToTicks, soundName, tickToTimeline, windowBars, withSound, PAD_KEYS, padName,
} from '../../audio/noteClips'
import { stretchFactor } from '../../audio/timelineTypes'
import { detectKey } from '../../audio/abcWriter'
import { displayAccidentals, keyForTonic, parseKey, scalePitchClasses, scaleStep, snapToScale } from '../../audio/score/theory'
import type { Mode } from '../../audio/score/theory'
import { arpeggiate, chordOn, humanize, mulberry32, placeTake, quantize, rollTickAt } from '../../audio/noteOps'
import type { NoteOpResult, PlayedNote } from '../../audio/noteOps'
import { keyTarget, keyboardNote, octaveKey } from '../../utils/editorKeys'
import { useMidiInput } from '../../composables/useMidiInput'
import ScorePopover from '../score/ScorePopover.vue'
import type { LaneSound } from '../../audio/noteClips'
import type { Clip } from '../../audio/timelineTypes'
import type { DockSide } from '../../utils/dock'
import PianoRoll from '../sampler/PianoRoll.vue'
import DrumGrid from '../sampler/DrumGrid.vue'
import SoundMenu from '../sampler/SoundMenu.vue'
import ShapingPanel from '../sampler/ShapingPanel.vue'
import ScoreIcon from '../score/ScoreIcon.vue'
import { vTip } from '../score/quickTip'
import '../score/score.css'

const props = defineProps<{
  clipId: string | null
  dock?: DockSide
  /** Starts a note held until the returned release is called (a key of the computer keyboard or a MIDI keyboard). */
  holdNote?: (laneId: string, note: number, vel: number) => (() => void) | null
  /** The timeline second being heard now (the output latency taken off), or null when the transport stands. */
  transportSec?: () => number | null
}>()
const emit = defineEmits<{
  close: []
  /** The notes or the sound changed: while playing, the page reschedules so the change is heard. */
  edited: []
  seek: [sec: number]
  /** Hear a note (an instrument's pitch, or a drum's General MIDI note) with the lane's sound. */
  audition: [laneId: string, note: number, vel: number]
  /** Record pressed: count in a bar, then play (the page owns the transport). */
  record: []
  /** Stop the recording: the page stops the transport. */
  stopRecord: []
  /** "Write a part" on this clip's track (the button it opens from). */
  writePart: [laneId: string, anchor: HTMLElement | null]
}>()
const narrow = computed(() => props.dock === 'right')

const { t } = useI18n()
const store = useEditorStore()
const sounds = useSamplerSoundsStore()

// looked up by id every time: an undo or a load puts new objects in the store
const found = computed(() => {
  if (!props.clipId) return null
  for (const lane of store.project.lanes) {
    const clip = lane.clips.find((c) => c.id === props.clipId)
    if (clip) return clip.type === 'midi' ? { lane, clip } : null
  }
  return null
})
const clip = computed<Clip | null>(() => found.value?.clip ?? null)
/** What the roll edits: a repeating clip's pattern [0, bars), any other clip's window. */
const shown = computed<Clip | null>(() => (clip.value ? rollClip(clip.value) : null))
const looping = computed(() => !!clip.value?.loop)
const lane = computed(() => found.value?.lane ?? null)
const drums = computed(() => lane.value?.kind === 'drums')
const laneSound = computed<LaneSound>(() => lane.value?.sound ?? newLaneSound(drums.value ? 'drums' : 'instrument'))

const bpm = computed(() => store.project.bpm || 120)
const bars = computed(() => (shown.value ? windowBars(shown.value) : 1))
// one bar past the clip's end: a note dragged there makes the clip a bar longer
const totalTicks = computed(() => Math.min(MAX_CLIP_BARS, bars.value + 1) * EDITOR_TICKS_PER_BAR)

const tool = ref<'draw' | 'select'>('draw')
const grid = ref<GridId>('1/16')
const zoom = ref(48)
const ghostsOn = ref(true)
const step = computed(() => GRID_TICKS[grid.value])

const view = computed(() => {
  const c = shown.value
  if (!c) return { events: [] as NoteEvent[], hits: [] as Hit[], aside: [] as NonNullable<Clip['notes']> }
  if (drums.value) { const v = clipToHits(c); return { events: [], hits: v.hits, aside: v.aside } }
  const v = clipToEvents(c)
  return { events: v.events, hits: [], aside: v.aside }
})
const ghosts = computed(() => {
  const c = shown.value
  if (!c || !clip.value || drums.value) return []
  if (!ghostsOn.value) return recPreview.value
  const others = store.project.lanes.filter((l) => l.kind === 'instrument').flatMap((l) => l.clips).filter((x) => x.id !== c.id)
  // a repeating clip's pattern lines up with the other tracks where its first whole pass plays
  const g = ghostEvents(c.loop ? { ...c, timelineStart: tickToTimeline(clip.value, 0, bpm.value) } : c, others, bpm.value)
  // the notes of a recording under way, faint until Stop writes them
  return recPreview.value.length ? [...g, ...recPreview.value] : g
})
const playhead = computed(() => (clip.value ? playheadTick(clip.value, store.playheadSec, bpm.value) : null))

// a kit cut from a loop names its pads itself ("Slice 3"); stock pads in the UI's language
const padNames = computed(() => PAD_KEYS.map((_, i) => padName(laneSound.value.sound.type === 'kit' || laneSound.value.sound.type === 'synthKit' ? laneSound.value.sound : null, i, t)))

// ---- edits: live while a gesture goes on, one undo step when it ends ----
let editTimer: ReturnType<typeof setTimeout> | null = null
function edited(): void {
  // while playing the page reschedules; not on every pointer move
  if (editTimer) clearTimeout(editTimer)
  editTimer = setTimeout(() => emit('edited'), 120)
}
/** A window `n` bars long: a repeating clip's pattern gets longer (its place on the timeline stays). */
function sized(c: Clip, n: number): Partial<Clip> {
  return c.loop ? { bars: n } : resizeWindow(c, n)
}
function grow(endTick: number): Partial<Clip> {
  const c = clip.value!
  const need = barsFor(endTick, bars.value)
  return need > bars.value ? sized(c, need) : {}
}
function onNotes(events: NoteEvent[]): void {
  const c = shown.value
  if (!c) return
  const end = Math.max(0, ...events.map((e) => e.start + e.dur))
  store.updateClip(c.id, { notes: eventsToNotes(c, events, view.value.aside), ...grow(end) })
  edited()
}
function onHits(hits: Hit[]): void {
  const c = shown.value
  if (!c) return
  const end = Math.max(0, ...hits.map((h) => h.start + 1))
  store.updateClip(c.id, { notes: hitsToNotes(c, hits, view.value.aside), ...grow(end) })
  edited()
}
function commit(): void {
  store.commitSnapshot()
}
function setBars(n: number): void {
  const c = clip.value
  if (!c || !Number.isFinite(n)) return
  store.updateClip(c.id, sized(c, Math.max(1, Math.min(MAX_CLIP_BARS, Math.round(n)))), true)
  edited()
}
function seekTick(tick: number): void {
  if (clip.value) emit('seek', tickToTimeline(clip.value, tick, bpm.value))
}
function audition(note: number, vel: number): void {
  if (lane.value) emit('audition', lane.value.id, note, vel)
}
function auditionPad(pad: number, vel: number): void {
  // the drum grid hears a pad; the lane plays General MIDI notes
  audition(padToGm(pad), vel)
}

// ---- the lane's sound and shaping ----
function onSound(v: InstrumentSound | DrumSound): void {
  const l = lane.value
  if (!l) return
  store.setLaneSound(l.id, withSound(laneSound.value, v), true, soundName(v, t))
  edited()
}
function onShaping(s: Shaping): void {
  if (!lane.value) return
  store.setLaneSound(lane.value.id, { ...laneSound.value, shaping: s }, false)
  edited()
}
function resetShaping(): void {
  if (!lane.value) return
  store.setLaneSound(lane.value.id, { ...laneSound.value, shaping: defaultShaping(laneSound.value.sound) })
  edited()
}
const pitches = computed(() => view.value.events.map((e) => e.pitch))
const holdable = computed<boolean | 'some' | undefined>(() => {
  void sounds.rev
  const s = laneSound.value.sound
  const url = laneSoundUrl(laneSound.value)
  if (s.type !== 'sample' || !url) return undefined
  const buf = sounds.buffer(url)
  if (!buf) return undefined
  const c = holdCoverage(buf, s.zones)
  return c === 'all' ? true : c === 'some' ? 'some' : false
})

// ---- the song's key: chosen, or found from the instrument tracks' notes ----
const autoKey = computed(() => {
  const notes = store.project.lanes.filter((l) => l.kind === 'instrument').flatMap((l) => l.clips).flatMap((c) => c.notes ?? [])
  return detectKey(notes.map((n) => ({ note: n.note, start: n.startSec, end: n.startSec + n.durationSec })))
})
const chosenKey = computed(() => (store.project.key && parseKey(store.project.key) ? store.project.key : null))
const songKey = computed(() => chosenKey.value ?? autoKey.value)
const keyInfo = computed(() => parseKey(songKey.value) ?? parseKey('C')!)
const scale = computed(() => scalePitchClasses(songKey.value))
const MODES: Mode[] = ['major', 'minor', 'dorian', 'phrygian', 'lydian', 'mixolydian', 'locrian']
const TONICS = Array.from({ length: 12 }, (_, i) => i)
function tonicLabel(pc: number): string {
  return displayAccidentals(keyForTonic(pc, keyInfo.value.mode).replace(/(m|dor|phr|lyd|mix|loc)$/, ''))
}
function onTonic(v: string): void {
  store.setKey(v === 'auto' ? null : keyForTonic(Number(v), keyInfo.value.mode))
}
function onMode(v: string): void {
  store.setKey(keyForTonic(keyInfo.value.tonic, v as Mode))
}
const snapPitch = (p: number): number => snapToScale(p, songKey.value)
const stepPitch = (p: number, dir: 1 | -1): number => scaleStep(p, songKey.value, dir)

/** A remembered on/off. */
function pref(key: string, fallback = false) {
  const read = (): boolean => { try { const v = localStorage.getItem(key); return v == null ? fallback : v === '1' } catch { return fallback } }
  const r = ref(read())
  watch(r, (v) => { try { localStorage.setItem(key, v ? '1' : '0') } catch { /* storage blocked */ } })
  return r
}
const inKey = pref('remiqora_roll_in_key')

// ---- note tools: on the selected notes (quantise and humanise on all of them when none is selected) ----
const selIds = ref<string[]>([])
watch(() => props.clipId, () => { selIds.value = [] })
const opsMenu = ref<'chord' | 'arp' | null>(null)
const opsAnchor = ref<HTMLElement | null>(null)
function openOps(kind: 'chord' | 'arp', e: MouseEvent): void {
  opsAnchor.value = e.currentTarget as HTMLElement
  opsMenu.value = opsMenu.value === kind ? null : kind
}
function applyOp(make: (events: NoteEvent[], ids: string[]) => NoteOpResult, allWhenNone = false): void {
  opsMenu.value = null
  const events = view.value.events
  const ids = selIds.value.length ? selIds.value : allWhenNone ? events.map((e) => e.id) : []
  if (!ids.length) return
  const r = make(events, ids)
  if (!r.changed) return
  onNotes(r.events)
  commit()
  void nextTick(() => roll.value?.select(r.selected))
}
const doChord = (kind: 'triad' | 'seventh'): void => applyOp((ev, ids) => chordOn(ev, ids, songKey.value, kind))
const doArp = (dir: 'up' | 'down' | 'updown'): void => applyOp((ev, ids) => arpeggiate(ev, ids, step.value, dir))
const doHumanize = (): void => applyOp((ev, ids) => humanize(ev, ids, { timingTicks: 1, velSpread: 12 }, mulberry32(Date.now() >>> 0)), true)
const doQuantize = (): void => applyOp((ev, ids) => quantize(ev, ids, step.value, 1), true)

// ---- playing: the computer keyboard and a MIDI keyboard ----
const kbOn = pref('remiqora_roll_keyboard')
const midiWanted = ref(false)
/** The C the computer keyboard's A plays (C4 = 60). */
const kbOctaveC = ref(60)
function octaveFromRoll(): void {
  const c = roll.value?.centerPitch() ?? 60
  kbOctaveC.value = Math.max(0, Math.min(108, Math.floor(c / 12) * 12))
}
watch(kbOn, (on) => { if (on) octaveFromRoll() })
const kbOctaveName = computed(() => `C${kbOctaveC.value / 12 - 1}`)

interface Held { pitch: number; release: (() => void) | null; startSec: number | null; vel: number }
const held = new Map<string, Held>()
const lit = ref<number[]>([])
/** The pads lit on the drum grid: the General MIDI notes played, as pads. */
const litPads = computed(() => lit.value.map((n) => gmToPad(n)).filter((p): p is number => p != null))
const register = computed(() => soundRegister(laneSound.value.sound))
const litOf = (): number[] => [...new Set([...held.values()].map((h) => h.pitch))]

function noteOn(src: string, note: number, vel: number): void {
  const l = lane.value
  if (!l || held.has(src)) return
  const release = props.holdNote ? props.holdNote(l.id, note, vel) : (emit('audition', l.id, note, vel), null)
  const startSec = rec.value ? props.transportSec?.() ?? null : null
  held.set(src, { pitch: note, release, startSec, vel })
  lit.value = litOf()
}
function noteOff(src: string): void {
  const h = held.get(src)
  if (!h) return
  held.delete(src)
  h.release?.()
  if (rec.value && h.startSec != null) {
    const end = props.transportSec?.() ?? store.playheadSec
    take.push({ pitch: h.pitch, startSec: h.startSec, endSec: Math.max(h.startSec, end), vel: h.vel })
    previewTake()
  }
  lit.value = litOf()
}
function releaseAll(prefix?: string): void {
  for (const k of [...held.keys()]) if (!prefix || k.startsWith(prefix)) noteOff(k)
}
/** A key of the computer keyboard: a drum track plays its pads from A to K, an instrument the octave's keys. */
function kbNote(code: string): number | null {
  if (drums.value) {
    const pad = ['KeyA', 'KeyS', 'KeyD', 'KeyF', 'KeyG', 'KeyH', 'KeyJ', 'KeyK'].indexOf(code)
    return pad < 0 ? null : padToGm(pad)
  }
  return keyboardNote(code, kbOctaveC.value)
}
const midi = useMidiInput({
  noteOn: (n, v) => noteOn(`m:${n}`, n, v),
  noteOff: (n) => noteOff(`m:${n}`),
})
watch(midiWanted, (on) => { if (on) void midi.start(); else { releaseAll('m:'); midi.stop() } })
const midiText = computed(() => {
  switch (midi.state.value) {
    case 'on': return t('sampler.comforts.midiOn', { name: midi.deviceName.value })
    case 'asking': return t('sampler.comforts.midiAsking')
    case 'none': return t('sampler.comforts.midiNone')
    case 'denied': return t('sampler.comforts.midiDenied')
    case 'unsupported': return t('sampler.comforts.midiUnsupported')
    default: return ''
  }
})
const canRecord = computed(() => kbOn.value || midi.state.value === 'on')

// ---- recording: played notes written into this clip at the playhead, one undo step per take ----
const rec = ref(false)
let recFrom = 0
let take: { pitch: number; startSec: number; endSec: number; vel: number }[] = []
const recPreview = ref<{ pitch: number; start: number; dur: number }[]>([])
function toPlayed(n: { pitch: number; startSec: number; endSec: number; vel: number }): PlayedNote | null {
  const c = clip.value
  if (!c) return null
  // a note struck just before the count-in ended counts from the start; one earlier is dropped
  const beat = 60 / bpm.value
  if (n.startSec < recFrom - beat) return null
  const s = Math.max(recFrom, n.startSec)
  const start = rollTickAt(c, s, bpm.value)
  const len = secToTicks(Math.max(0, n.endSec - s) / (stretchFactor(c, bpm.value) || 1), clipBpm(c))
  return { pitch: n.pitch, start, end: start + len, vel: n.vel }
}
function previewTake(): void {
  if (drums.value) return
  recPreview.value = take.map(toPlayed).filter((p): p is PlayedNote => !!p).map((p) => ({ pitch: p.pitch, start: p.start, dur: Math.max(1, p.end - p.start) }))
}
function startRecord(): void {
  if (!clip.value || !canRecord.value || rec.value) return
  take = []
  recPreview.value = []
  rec.value = true
  recFrom = store.playheadSec
  emit('record')
}
function finishRecord(): void {
  if (!rec.value) return
  // keys still held when the transport stopped end where it stopped
  for (const [k, h] of [...held.entries()]) {
    if (h.startSec != null) take.push({ pitch: h.pitch, startSec: h.startSec, endSec: Math.max(h.startSec, store.playheadSec), vel: h.vel })
    h.startSec = null
    void k
  }
  rec.value = false
  recPreview.value = []
  const c = shown.value
  const played = take.map(toPlayed).filter((p): p is PlayedNote => !!p)
  take = []
  if (!c || !played.length) return
  const placed = placeTake(played, {
    step: step.value, snap: store.project.snapEnabled,
    loopTicks: looping.value ? bars.value * EDITOR_TICKS_PER_BAR : undefined, maxTicks: MAX_CLIP_BARS * EDITOR_TICKS_PER_BAR,
  })
  if (!placed.length) return
  if (drums.value) {
    const hits = placed.flatMap((e) => { const pad = gmToPad(e.pitch); return pad == null ? [] : [{ id: e.id, pad, start: e.start, vel: e.vel }] })
    if (!hits.length) return
    onHits([...view.value.hits, ...hits])
  } else {
    onNotes([...view.value.events, ...placed])
    void nextTick(() => roll.value?.select(placed.map((e) => e.id)))
  }
  commit()
}
function toggleRecord(): void {
  if (rec.value) {
    if (store.playing) emit('stopRecord')
    else finishRecord()
  } else startRecord()
}
watch(() => store.playing, (p) => { if (!p) finishRecord() })
// another clip opened mid-take: the take goes into the clip it was played for
watch(() => props.clipId, () => { if (rec.value) finishRecord() })

// ---- the keys: the roll's own keys stay here, so the Editor does not also delete the clip, split it, switch tools ----
function swallow(e: KeyboardEvent): void {
  const mod = e.ctrlKey || e.metaKey
  // the computer keyboard plays: its letters belong to it here (not the Editor's S for split, D for…)
  if (kbOn.value && clip.value && !mod && !e.altKey) {
    const el = e.target as HTMLElement | null
    const typing = keyTarget(el ? { tagName: el.tagName, type: (el as HTMLInputElement).type, isContentEditable: el.isContentEditable, role: el.getAttribute?.('role') } : null) === 'text'
    if (!typing) {
      const oct = octaveKey(e.code)
      if (oct) {
        e.preventDefault()
        e.stopPropagation()
        if (!e.repeat) kbOctaveC.value = Math.max(0, Math.min(108, kbOctaveC.value + oct * 12))
        return
      }
      const n = kbNote(e.code)
      if (n != null) {
        e.preventDefault()
        e.stopPropagation()
        if (!e.repeat) noteOn(`k:${e.code}`, n, e.shiftKey ? 120 : 96)
        return
      }
    }
  }
  // Space plays the Editor's transport; undo, redo and save are the Editor's
  if (e.key === ' ' && !mod) return
  if (mod && (e.code === 'KeyZ' || e.code === 'KeyY' || e.code === 'KeyS')) return
  // Ctrl+D with no note selected: not the browser's bookmark dialog
  if (mod && e.code === 'KeyD') e.preventDefault()
  e.stopPropagation()
}
function onKeyUp(e: KeyboardEvent): void {
  if (held.has(`k:${e.code}`)) { e.stopPropagation(); noteOff(`k:${e.code}`) }
}
const sectionEl = ref<HTMLElement | null>(null)
/** The focus left the panel (or the window): no key stays stuck on. */
function onFocusOut(e: FocusEvent): void {
  if (!sectionEl.value?.contains(e.relatedTarget as Node | null)) releaseAll('k:')
}
const onWinBlur = (): void => releaseAll('k:')
window.addEventListener('blur', onWinBlur)
watch(kbOn, (on) => { if (!on) releaseAll('k:') })
onBeforeUnmount(() => {
  window.removeEventListener('blur', onWinBlur)
  releaseAll()
})

// ---- the "⋯" card: key, keep in key, the keyboards ----
const moreOpen = ref(false)
const moreBtn = ref<HTMLElement | null>(null)

// ---- following the playhead: not while the pointer is over the roll, nor for 2 s after the user touched it ----
const pointerIn = ref(false)
const touchedNow = ref(false)
let touchTimer: ReturnType<typeof setTimeout> | null = null
function touched(): void {
  touchedNow.value = true
  if (touchTimer) clearTimeout(touchTimer)
  touchTimer = setTimeout(() => { touchedNow.value = false }, 2000)
}
const follow = computed(() => store.playing && !pointerIn.value && !touchedNow.value)
onBeforeUnmount(() => { if (touchTimer) clearTimeout(touchTimer) })

const roll = ref<InstanceType<typeof PianoRoll> | null>(null)
watch(() => props.clipId, () => { void nextTick(() => { roll.value?.centerOnNotes(); if (kbOn.value) void nextTick(octaveFromRoll) }) })
const title = computed(() => (lane.value && clip.value ? `${lane.value.name} · ${t('sampler.editor.clipBars', { n: bars.value }, bars.value)}` : t('sampler.editor.rollTitle')))
</script>

<template>
  <section
    class="se-root flex min-h-0 flex-col gap-2 rounded-xl border border-border/60 bg-panel/70 p-3 shadow-sm backdrop-blur-md"
    :class="narrow ? 'shrink-0' : 'lg:min-h-[17rem] lg:flex-[2_1_0%] lg:overflow-hidden'"
    :aria-label="t('sampler.editor.rollTitle')"
    ref="sectionEl"
    @keydown="swallow" @keyup="onKeyUp" @focusout="onFocusOut"
  >
    <div class="flex flex-wrap items-center gap-x-3 gap-y-1.5">
      <div class="flex min-w-0 items-center gap-1">
        <slot name="handle" />
        <h2 class="truncate text-sm font-semibold text-text" :title="title">{{ title }}</h2>
      </div>
      <template v-if="clip">
        <div v-if="!drums" class="se-tray" role="radiogroup" :aria-label="t('sampler.roll.tool')">
          <button type="button" role="radio" :aria-checked="tool === 'draw'" :class="{ on: tool === 'draw' }" v-tip="t('sampler.roll.drawTip')" @click="tool = 'draw'"><ScoreIcon name="pencil" />{{ t('sampler.roll.draw') }}</button>
          <button type="button" role="radio" :aria-checked="tool === 'select'" :class="{ on: tool === 'select' }" v-tip="t('sampler.roll.selectTip')" @click="tool = 'select'"><ScoreIcon name="cursor" />{{ t('sampler.roll.select') }}</button>
        </div>
        <label class="flex items-center gap-1 text-xs text-text-dim">
          <ScoreIcon name="grid" class="h-3.5 w-3.5" />
          <select v-model="grid" class="se-input" :aria-label="t('sampler.roll.grid')">
            <option v-for="g in GRIDS" :key="g" :value="g">{{ g.endsWith('T') ? t('sampler.roll.triplet', { n: g.slice(0, -1) }) : g }}</option>
          </select>
        </label>
        <button v-if="!drums" type="button" class="se-q" :aria-pressed="ghostsOn" v-tip="t('sampler.editor.ghostsTip')" @click="ghostsOn = !ghostsOn"><ScoreIcon name="eye" />{{ t('sampler.roll.ghosts') }}</button>
        <label class="flex items-center gap-1 text-xs text-text-dim" :title="t('sampler.editor.barsTip')">
          {{ t('sampler.editor.bars') }}
          <span class="se-step" role="group" :aria-label="t('sampler.editor.bars')">
            <button type="button" :disabled="bars <= 1" :aria-label="t('sampler.editor.barsLess')" @click="setBars(bars - 1)"><ScoreIcon name="minus" /></button>
            <b>{{ bars }}</b>
            <button type="button" :disabled="bars >= MAX_CLIP_BARS" :aria-label="t('sampler.editor.barsMore')" @click="setBars(bars + 1)"><ScoreIcon name="plus" /></button>
          </span>
        </label>
        <div v-if="!drums" class="se-tray" role="group" :aria-label="t('sampler.comforts.tools')">
          <button type="button" class="se-q" :aria-expanded="opsMenu === 'chord'" v-tip="t('sampler.comforts.chordTip')" @click="openOps('chord', $event)">{{ t('sampler.comforts.chord') }}</button>
          <button type="button" class="se-q" :aria-expanded="opsMenu === 'arp'" v-tip="t('sampler.comforts.arpTip')" @click="openOps('arp', $event)">{{ t('sampler.comforts.arp') }}</button>
          <button type="button" class="se-q" v-tip="t('sampler.comforts.humanizeTip')" @click="doHumanize">{{ t('sampler.comforts.humanize') }}</button>
          <button type="button" class="se-q" v-tip="t('sampler.comforts.quantizeTip')" @click="doQuantize"><ScoreIcon name="quant" />{{ t('sampler.comforts.quantize') }}</button>
        </div>
        <button
          type="button" class="se-q" :aria-pressed="rec" :disabled="!canRecord && !rec"
          v-tip="canRecord || rec ? t('sampler.comforts.recordTip') : t('sampler.comforts.recordNeedsInput')" @click="toggleRecord"
        ><span class="ro-dot" :class="{ on: rec }" aria-hidden="true"></span>{{ rec ? t('sampler.comforts.stop') : t('sampler.comforts.record') }}</button>
        <span v-if="kbOn" class="text-[11px] text-text-dim" v-tip="t('sampler.comforts.octaveTip')"><ScoreIcon name="kbd" class="inline h-3.5 w-3.5 align-[-2px]" /> {{ drums ? t('sampler.comforts.pads') : kbOctaveName }}</span>
        <button
          type="button" class="se-q" v-tip="t('sampler.editor.writePart.openTip')"
          @click="lane && emit('writePart', lane.id, $event.currentTarget as HTMLElement)"
        ><ScoreIcon name="pencil" />{{ t('sampler.editor.writePart.open') }}</button>
        <button ref="moreBtn" type="button" class="se-q icon" :aria-expanded="moreOpen" :aria-label="t('sampler.comforts.more')" v-tip="t('sampler.comforts.more')" @click="moreOpen = !moreOpen">⋯</button>
        <span class="flex-1"></span>
        <button type="button" class="se-q icon" v-tip="t('sampler.roll.zoomOut')" :aria-label="t('sampler.roll.zoomOut')" @click="zoom = Math.max(8, zoom / 1.25)"><ScoreIcon name="zoomout" /></button>
        <button type="button" class="se-q icon" v-tip="t('sampler.roll.zoomIn')" :aria-label="t('sampler.roll.zoomIn')" @click="zoom = Math.min(400, zoom * 1.25)"><ScoreIcon name="zoomin" /></button>
      </template>
      <span v-else class="flex-1"></span>
      <button type="button" class="se-q icon" :aria-label="t('common.close')" :title="t('common.close')" @click="emit('close')"><ScoreIcon name="close" /></button>
    </div>

    <ScorePopover :open="opsMenu !== null" :anchor="opsAnchor" :label="opsMenu === 'chord' ? t('sampler.comforts.chord') : t('sampler.comforts.arp')" :width="230" @close="opsMenu = null">
      <div class="se-menu" role="menu">
        <p v-if="!selIds.length" class="ro-note">{{ t('sampler.comforts.selectFirst') }}</p>
        <template v-if="opsMenu === 'chord'">
          <button type="button" class="it" role="menuitem" :disabled="!selIds.length" @click="doChord('triad')"><span><b>{{ t('sampler.comforts.triad') }}</b><small>{{ t('sampler.comforts.inKey', { key: displayAccidentals(songKey) }) }}</small></span></button>
          <button type="button" class="it" role="menuitem" :disabled="!selIds.length" @click="doChord('seventh')"><span><b>{{ t('sampler.comforts.seventh') }}</b><small>{{ t('sampler.comforts.inKey', { key: displayAccidentals(songKey) }) }}</small></span></button>
        </template>
        <template v-else>
          <p class="ro-note">{{ t('sampler.comforts.arpHint') }}</p>
          <button type="button" class="it" role="menuitem" :disabled="!selIds.length" @click="doArp('up')"><span><b>{{ t('sampler.comforts.arpUp') }}</b></span></button>
          <button type="button" class="it" role="menuitem" :disabled="!selIds.length" @click="doArp('down')"><span><b>{{ t('sampler.comforts.arpDown') }}</b></span></button>
          <button type="button" class="it" role="menuitem" :disabled="!selIds.length" @click="doArp('updown')"><span><b>{{ t('sampler.comforts.arpUpDown') }}</b></span></button>
        </template>
      </div>
    </ScorePopover>

    <ScorePopover :open="moreOpen" :anchor="moreBtn" :label="t('sampler.comforts.more')" :width="280" @close="moreOpen = false">
      <div class="ro-more">
        <template v-if="!drums">
          <label class="ro-row">
            <span>{{ t('sampler.comforts.key') }}</span>
            <span class="flex gap-1">
              <select class="se-input" :aria-label="t('sampler.comforts.keyTonic')" :value="chosenKey ? String(keyInfo.tonic) : 'auto'" @change="onTonic(($event.target as HTMLSelectElement).value)">
                <option value="auto">{{ t('sampler.comforts.auto', { key: displayAccidentals(autoKey) }) }}</option>
                <option v-for="pc in TONICS" :key="pc" :value="String(pc)">{{ tonicLabel(pc) }}</option>
              </select>
              <select class="se-input" :aria-label="t('sampler.comforts.keyMode')" :disabled="!chosenKey" :value="keyInfo.mode" @change="onMode(($event.target as HTMLSelectElement).value)">
                <option v-for="m in MODES" :key="m" :value="m">{{ t(`sampler.comforts.modes.${m}`) }}</option>
              </select>
            </span>
          </label>
          <label class="ro-check"><input v-model="inKey" type="checkbox" class="accent-accent1" />{{ t('sampler.comforts.keepInKey') }}</label>
          <div class="hr"></div>
        </template>
        <label class="ro-check"><input v-model="kbOn" type="checkbox" class="accent-accent1" />{{ t('sampler.comforts.playKeyboard') }}</label>
        <p v-if="kbOn" class="ro-note">{{ drums ? t('sampler.comforts.keyboardPadsHint') : t('sampler.comforts.keyboardHint') }}</p>
        <label class="ro-check"><input v-model="midiWanted" type="checkbox" class="accent-accent1" />{{ t('sampler.comforts.midi') }}</label>
        <p v-if="midiWanted && midiText" class="ro-note" role="status">{{ midiText }}</p>
      </div>
    </ScorePopover>

    <p v-if="!clip" class="m-0 py-6 text-center text-xs text-text-dim">{{ t('sampler.editor.rollEmpty') }}</p>
    <div v-else class="flex min-h-0 flex-1 gap-3" :class="narrow ? 'flex-col' : ''">
      <div
        class="flex min-h-0 min-w-0 flex-1 flex-col"
        @pointerenter="pointerIn = true" @pointerleave="pointerIn = false; touched()" @pointerdown="touched" @wheel.passive="touched" @keydown="touched"
      >
        <p v-if="looping" class="m-0 pb-1 text-[11px] text-text-dim">{{ t('editor.clipMenu.rollPattern') }}</p>
        <PianoRoll
          v-if="!drums" ref="roll" :key="clip.id"
          :notes="view.events" :ghosts="ghosts" :ticks-per-bar="EDITOR_TICKS_PER_BAR" :ticks-per-beat="24" :total-ticks="totalTicks"
          :step="step" :zoom="zoom" :playhead="playhead" :tool="tool" :follow="follow"
          :scale="scale" :snap-pitch="inKey ? snapPitch : null" :step-pitch="inKey ? stepPitch : null" :lit="lit" :register="register" :key-name="drums ? undefined : songKey"
          @edit="onNotes" @commit="commit" @audition="audition" @seek="seekTick" @zoom="(z) => (zoom = z)" @selection="(ids) => (selIds = ids)"
        />
        <DrumGrid
          v-else :key="clip.id"
          :hits="view.hits" :pads="padNames" :ticks-per-bar="EDITOR_TICKS_PER_BAR" :ticks-per-beat="24" :total-ticks="totalTicks"
          :step="step" :zoom="zoom" :playhead="playhead" :follow="follow" :bars="bars" :lit="litPads"
          @edit="onHits" @commit="commit" @audition="auditionPad" @seek="seekTick" @zoom="(z) => (zoom = z)"
        />
      </div>
      <aside class="flex shrink-0 flex-col gap-2 overflow-y-auto" :class="narrow ? '' : 'w-[260px]'" :aria-label="t('sampler.panel.label')">
        <div class="ro-sound">
          <SoundMenu
            :model-value="laneSound" :kind="drums ? 'drums' : 'instrument'" :target="`editor:${lane!.id}`" :pitches="pitches"
            :clips="clip ? [clip] : []" @update:model-value="onSound"
          />
        </div>
        <ShapingPanel
          :model-value="laneSound.shaping" :synth="laneSound.sound.type === 'synth'" :sample="laneSound.sound.type === 'sample'"
          :can-hold="holdable" :drums="drums" in-strip
          :slicer="laneSound.sound.type === 'sample' && !!laneSound.sound.slicer"
          @update:model-value="onShaping" @commit="commit" @reset="resetShaping"
        />
      </aside>
    </div>
  </section>
</template>

<style scoped>
.ro-sound :deep(.sm-btn){width:100%;justify-content:flex-start;background:var(--color-panel-2);height:32px}
.ro-sound :deep(.sm-btn .sm-name){flex:1;text-align:start}
.ro-dot{width:8px;height:8px;border-radius:50%;border:1.5px solid currentColor;flex:none}
.ro-dot.on{background:#e05a5a;border-color:#e05a5a}
.ro-more{display:flex;flex-direction:column;gap:6px;padding:10px}
.ro-row{display:flex;align-items:center;justify-content:space-between;gap:8px;font-size:12px;color:var(--color-text)}
.ro-check{display:flex;align-items:center;gap:8px;font-size:12px;color:var(--color-text)}
.ro-note{margin:0;font-size:11px;line-height:1.4;color:var(--color-text-dim)}
.se-menu .ro-note{padding:4px 9px}
.ro-more .hr{height:1px;background:#33333f;margin:2px 0}
</style>
