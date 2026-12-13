<script setup lang="ts">
import { computed, onBeforeUnmount, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { addNote, noteName } from '../../audio/score'
import type { Score, VoiceId } from '../../audio/score'
import { pianoKey } from '../../audio/pianoSynth'
import { useScoreEditor } from './useScoreEditor'
import { DURATIONS, durLabel, isBlackKey } from './scoreUi'
import ScoreIcon from './ScoreIcon.vue'

/**
 * Playing the melody in: an on-screen keyboard, or a MIDI keyboard over Web MIDI. Each key played goes in at the
 * cursor, into the lane picked here (the pencil's lane), with the chosen length or, "as held", as long as the key was
 * held (at the song's tempo, on the grid; a note grows in the roll meanwhile); the cursor moves on. Keys pressed
 * together are a chord: the lane is one line, so it gets the top note. Still step input, not live recording.
 */
const props = withDefaults(defineProps<{ large?: boolean }>(), { large: false })
const ed = useScoreEditor()
const { ui } = ed
const { t } = useI18n()

const OCTAVES = props.large ? 3 : 2
const baseOctave = ref(4)
/** Keys down now (lit). */
const held = ref<Set<number>>(new Set())

/** One press, or one chord: where it goes, its top note, when it began; `key` makes its writes one undo step. */
interface Group { at: number; voice: VoiceId; top: number; t0: number; base: Score; key: string; hold: boolean }
let group: Group | null = null
let seq = 0
let raf = 0
/** The note growing under a held key: shown in the line under the keys. */
const growing = ref<{ pitch: number; dur: number } | null>(null)

/** Seconds held as ticks at the song's tempo, rounded to the grid, never shorter than one grid step. */
function heldTicks(ms: number): number {
  const g = Math.max(1, ui.grid)
  const ticks = ms / 1000 / ed.spt.value
  return Math.max(g, Math.round(ticks / g) * g)
}
function grow(): void {
  const g = group
  if (!g || !g.hold) return
  const dur = heldTicks(performance.now() - g.t0)
  if (!growing.value || growing.value.dur !== dur || growing.value.pitch !== g.top) {
    growing.value = { pitch: g.top, dur }
    ed.preview(addNote(g.base, g.voice, g.top, g.at, dur).score)
    ed.scrollToTick(g.at + dur)
  }
  raf = requestAnimationFrame(grow)
}

function press(note: number, velocity = 100): void {
  if (held.value.has(note)) return
  pianoKey(note, velocity)
  held.value = new Set(held.value).add(note)
  if (!ui.recording || ed.readOnly) return
  if (!group) {
    group = { at: ui.cursorTick, voice: ui.activeVoice, top: note, t0: performance.now(), base: ed.score.value, key: `piano-${Date.now()}-${++seq}`, hold: ui.pianoHold }
    if (group.hold) raf = requestAnimationFrame(grow)
    else ed.typeNote(note, { at: group.at, voice: group.voice, key: group.key })
    return
  }
  // a chord: only a higher key changes the note (written over the lower one, in the same undo step)
  if (note <= group.top) return
  group.top = note
  if (!group.hold) ed.typeNote(note, { at: group.at, voice: group.voice, key: group.key })
}
function release(note: number): void {
  if (!held.value.has(note)) return
  const next = new Set(held.value)
  next.delete(note)
  held.value = next
  if (next.size || !group) return
  const g = group
  group = null
  cancelAnimationFrame(raf)
  growing.value = null
  if (!g.hold) return
  const dur = heldTicks(performance.now() - g.t0)
  ed.preview(g.base)
  ed.typeNote(g.top, { at: g.at, voice: g.voice, dur, key: g.key })
}
function releaseAll(): void {
  for (const n of [...held.value]) release(n)
}

interface Key { note: number; black: boolean; left: number; label: string }
const keys = computed<Key[]>(() => {
  const out: Key[] = []
  const start = (baseOctave.value + 1) * 12
  let white = 0
  for (let n = start; n < start + 12 * OCTAVES; n++) {
    if (isBlackKey(n)) out.push({ note: n, black: true, left: white - 0.32, label: '' })
    else out.push({ note: n, black: false, left: white++, label: n % 12 === 0 ? `C${n / 12 - 1}` : '' })
  }
  return out
})
const WHITE = 7 * OCTAVES

// ---- MIDI keyboard ----
const midiState = ref<'unsupported' | 'none' | 'denied' | string>('none')
let access: MIDIAccess | null = null
/** Unmounted: a late MIDI permission or a device plugged in later binds nothing. */
let disposed = false
function onMidi(e: MIDIMessageEvent): void {
  if (disposed) return
  const d = e.data
  if (!d || d.length < 3) return
  const kind = d[0] & 0xf0
  if (kind === 0x90 && d[2] > 0) press(d[1], d[2])
  else if (kind === 0x80 || kind === 0x90) release(d[1])
}
function bind(): void {
  if (!access || disposed) return
  const names: string[] = []
  access.inputs.forEach((input) => { input.onmidimessage = onMidi; names.push(input.name || 'MIDI') })
  midiState.value = names.length ? names.join(', ') : 'none'
}
async function connect(): Promise<void> {
  if (!('requestMIDIAccess' in navigator)) { midiState.value = 'unsupported'; return }
  try {
    const a = await navigator.requestMIDIAccess()
    if (disposed) return
    access = a
    access.onstatechange = () => bind()
    bind()
  } catch {
    if (!disposed) midiState.value = 'denied'
  }
}
void connect()
onBeforeUnmount(() => {
  disposed = true
  cancelAnimationFrame(raf)
  // a key still held as the panel closes: the growing note is not kept
  if (group?.hold) ed.preview(group.base)
  group = null
  if (!access) return
  access.onstatechange = null
  access.inputs.forEach((i) => { i.onmidimessage = null })
  access = null
})
const midiConnected = computed(() => !['unsupported', 'none', 'denied'].includes(midiState.value))
const midiLabel = computed(() => {
  const s = midiState.value
  if (s === 'unsupported') return t('score.piano.midiUnsupported')
  if (s === 'denied') return t('score.piano.midiDenied')
  if (s === 'none') return t('score.piano.midiNone')
  return t('score.piano.midiConnected', { name: s })
})
const cursorText = computed(() => {
  const b = ed.barAt(ui.cursorTick)
  const bar = b + 1
  const beat = Math.floor((ui.cursorTick - ed.barStart(b)) / ed.beatTicks(b)) + 1
  return t('score.status.pos', { bar, beat })
})
const VOICES: VoiceId[] = ['vocal', 'ins']
function pickDur(ticks: number): void {
  ui.pianoHold = false
  ui.dur = ticks
}
const holdLine = computed(() => {
  const g = growing.value
  if (g) return t('score.rollUi.holdNow', { note: noteName(g.pitch, ed.score.value.key), len: durLabel(g.dur) })
  return `${t('score.rollUi.holdNote', { bpm: ed.score.value.tempo, grid: durLabel(ui.grid) })} ${t('score.rollUi.chordNote')}`
})
</script>

<template>
  <section class="space-y-2 rounded-[10px] border border-border bg-panel p-2.5" :aria-label="t('score.piano.title')">
    <div class="flex flex-wrap items-center gap-2 text-xs">
      <span class="font-medium text-text">{{ t('score.piano.title') }}</span>
      <span class="text-text-dim">{{ cursorText }}</span>
      <!-- which lane the keys write into: the same as the pencil's -->
      <span class="inline-flex items-center gap-1.5">
        <span class="text-text-dim">{{ t('score.rollUi.writeTo') }}</span>
        <span class="se-seg" role="radiogroup" :aria-label="t('score.rollUi.writeTo')">
          <button
            v-for="v in VOICES" :key="v" type="button" role="radio" :aria-checked="ui.activeVoice === v" :class="{ on: ui.activeVoice === v }"
            @click="ui.activeVoice = v"
          >{{ t(`score.lane.${v}`) }}</button>
        </span>
      </span>
      <div class="se-dur" role="group" :aria-label="t('score.tools.durLabel')">
        <button type="button" class="!px-2" :aria-pressed="ui.pianoHold" :title="t('score.rollUi.holdTip')" @click="ui.pianoHold = true">{{ t('score.rollUi.hold') }}</button>
        <button v-for="d in DURATIONS" :key="d.ticks" type="button" :aria-pressed="!ui.pianoHold && ui.dur === d.ticks" @click="pickDur(d.ticks)">{{ d.label }}</button>
      </div>
      <button type="button" class="se-btn" @click="ed.typeRest()">{{ t('score.piano.rest') }}</button>
      <button type="button" role="switch" class="se-toggle" :aria-checked="ui.recording" :title="t('score.piano.recordHint')" @click="ui.recording = !ui.recording"><span class="sw"></span>{{ t('score.piano.record') }}</button>
      <span class="ms-auto inline-flex items-center gap-1.5 text-[11px] text-text-dim" :title="midiLabel">
        <span class="inline-block h-2 w-2 rounded-full" :class="midiConnected ? 'bg-status-done' : 'bg-slate-600'"></span>{{ midiConnected ? midiState : t('score.piano.midiShort') }}
      </span>
      <button type="button" class="se-btn icon" :aria-label="t('score.common.close')" :title="t('score.common.close')" @click="ui.pianoOpen = false"><ScoreIcon name="close" /></button>
    </div>
    <div class="flex items-stretch gap-1.5">
      <button type="button" class="rounded-md border border-border px-1.5 text-text-dim hover:text-text disabled:opacity-40" :disabled="baseOctave <= 1" :aria-label="t('score.piano.octaveDown')" @click="releaseAll(); baseOctave--">‹</button>
      <div class="relative flex-1 select-none" :class="large ? 'h-28' : 'h-24'" :title="t('score.rollUi.chordNote')">
        <button
          v-for="k in keys.filter((x) => !x.black)" :key="k.note" type="button"
          class="absolute top-0 h-full rounded-b-md border border-slate-400 text-[10px] text-slate-600"
          :class="held.has(k.note) ? 'bg-[#f9a8d4]' : 'bg-slate-100 hover:bg-white'"
          :style="{ left: `${(k.left / WHITE) * 100}%`, width: `${100 / WHITE}%` }"
          :aria-label="noteName(k.note)" @pointerdown.prevent="press(k.note)" @pointerup="release(k.note)" @pointerleave="release(k.note)" @pointercancel="release(k.note)"
          @keydown.enter.prevent="!$event.repeat && press(k.note)" @keyup.enter="release(k.note)" @blur="release(k.note)"
        ><span class="absolute bottom-1 start-1">{{ k.label }}</span></button>
        <button
          v-for="k in keys.filter((x) => x.black)" :key="k.note" type="button"
          class="absolute top-0 z-10 h-[60%] rounded-b-md" :class="held.has(k.note) ? 'bg-[#ec4899]' : 'bg-slate-800 hover:bg-slate-700'"
          :style="{ left: `${(k.left / WHITE) * 100}%`, width: `${(0.64 / WHITE) * 100}%` }"
          :aria-label="noteName(k.note)" @pointerdown.prevent="press(k.note)" @pointerup="release(k.note)" @pointerleave="release(k.note)" @pointercancel="release(k.note)"
          @keydown.enter.prevent="!$event.repeat && press(k.note)" @keyup.enter="release(k.note)" @blur="release(k.note)"
        ></button>
      </div>
      <button type="button" class="rounded-md border border-border px-1.5 text-text-dim hover:text-text disabled:opacity-40" :disabled="baseOctave >= 6" :aria-label="t('score.piano.octaveUp')" @click="releaseAll(); baseOctave++">›</button>
    </div>
    <p v-if="ui.pianoHold && ui.recording" class="m-0 truncate text-[11.5px] text-text-dim" :title="holdLine">{{ holdLine }}</p>
  </section>
</template>
