<script setup lang="ts">
// "Write a part": a new note clip on an instrument or drum track at the playhead's bar (the first free bar when that
// spot is taken), one undo step. Where it goes is settled first, and the chords and the melody it follows are read
// there. Ready-made parts need no model (a bass from the other tracks' chords, a beat, a second voice under the melody:
// one click on a style writes it); the prompt assistant writes one from words, with "Another version" in place of the
// last.
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { useEditorStore } from '../../stores/editor'
import { useEnginesStore } from '../../stores/engines'
import { PromptCancelled, writePromptLive } from '../../api/assistant'
import type { WriteProgress } from '../../api/assistant'
import { barSecAt, firstFreeStart, newNoteClip, windowBars, MAX_CLIP_BARS } from '../../audio/noteClips'
import { clipEnd } from '../../audio/timelineTypes'
import type { Clip } from '../../audio/timelineTypes'
import type { MidiNote } from '../../audio/miniMidiPlayer'
import { BASS_STYLES, DRUM_STYLES, VOICE_STYLES, bassFromChords, drumPattern, fillChords, partNotesToMidi, secondVoice } from '../../audio/partTemplates'
import type { BassStyle, DrumStyle, VoiceStyle } from '../../audio/partTemplates'
import { MAX_ASSISTANT_BARS, PartParseError, ROLE_RANGES, guessRole, parseDrumGrid, parsePitchedPart, partContext, partIdea } from '../../audio/partText'
import type { PartRole } from '../../audio/partText'
import ScorePopover from '../score/ScorePopover.vue'
import PromptProgress from '../shared/PromptProgress.vue'
import '../score/score.css'

/**
 * A part type the assistant gets right under 70 % of the time is offered as a trial. Measured on 2026-12-15 with
 * Qwen3.5-2B on the CPU, 20 requests each in English and Russian: bass and melody 18 of 20, drums 15 of 20, as far
 * as the notes could be read. The live test the same day showed it also leaves out parts of the request ("in
 * eighths" gave quarters), so both are a trial.
 */
const ASSISTANT_TRIAL: Record<'pitched' | 'drums', boolean> = { pitched: true, drums: true }

const props = defineProps<{
  open: boolean
  anchor: HTMLElement | null
  laneId: string | null
  /** The clip open in the piano roll: a part on its lane is as long as it by default. */
  rollClipId?: string | null
}>()
const emit = defineEmits<{ close: []; placed: [clipId: string] }>()
const { t } = useI18n()
const store = useEditorStore()
const engines = useEnginesStore()

const lane = computed(() => store.project.lanes.find((l) => l.id === props.laneId) ?? null)
const drums = computed(() => lane.value?.kind === 'drums')
const bpm = computed(() => store.project.bpm || 120)
const bar = computed(() => barSecAt(bpm.value))
/** The playhead's bar: where the part should go. */
const fromSec = computed(() => Math.floor(store.playheadSec / bar.value + 1e-6) * bar.value)

const bars = ref(4)
function laneSpans(): { start: number; end: number }[] {
  return (lane.value?.clips ?? []).map((c) => ({ start: c.timelineStart, end: clipEnd(c, bpm.value) }))
}
/** Where the part goes: the playhead's bar, or the first free bar after it. The chords and melody are read here. */
const placeSec = computed(() => firstFreeStart(laneSpans(), fromSec.value, bars.value * bar.value, bar.value))
watch(() => props.open, (o) => {
  if (!o) return
  // the open clip's length when it is on this track, else 4
  const rc = props.rollClipId ? lane.value?.clips.find((c) => c.id === props.rollClipId && c.type === 'midi') : null
  bars.value = rc ? Math.min(32, windowBars(rc)) : 4
  error.value = ''
  done.value = ''
  if (!engines.assistant) void engines.load().catch(() => {})
})
const ctx = computed(() => (props.laneId ? partContext(store.project, props.laneId, placeSec.value, bars.value) : null))
const chords = computed(() => (ctx.value ? fillChords(ctx.value.chords, bars.value, ctx.value.key) : { chords: [], found: false }))
/** The chords as a short line: each change once ("Am F C G"). */
const chordLine = computed(() => chords.value.chords.filter((c, i, a) => i === 0 || c !== a[i - 1]).join(' '))

const error = ref('')
const done = ref('')
const frozen = computed(() => !!lane.value?.frozen)

/** The last part placed: "Another version" replaces its notes while they are still as placed. */
const last = ref<{ clipId: string; notes: string; seed: number } | null>(null)

/**
 * A new clip with the notes on the lane (one undo step) at `at` (where its context was read); the line says where.
 * Should the spot have been taken meanwhile (the assistant is slow), the first free bar after it.
 */
function placeNew(notes: MidiNote[], label: string, at: number, n: number): string | null {
  const l = lane.value
  if (!l || l.frozen) { error.value = t('sampler.editor.writePart.frozen'); return null }
  const start = firstFreeStart(laneSpans(), at, n * bar.value, bar.value)
  const clip: Clip = { ...newNoteClip(start, n, bpm.value, label), notes }
  store.addClip(l.id, clip)
  store.selectedLaneId = l.id
  store.selectedClipId = clip.id
  done.value = t('sampler.editor.writePart.done', { n, bar: Math.round(start / bar.value) + 1 }, n) + (start > fromSec.value + 1e-6 ? ` ${t('sampler.editor.writePart.moved')}` : '')
  emit('placed', clip.id)
  return clip.id
}

function bass(style: BassStyle): void {
  error.value = ''
  last.value = null
  placeNew(partNotesToMidi(bassFromChords(chords.value.chords, style), bpm.value, 0), t('sampler.editor.writePart.bass'), placeSec.value, bars.value)
}
function beat(style: DrumStyle): void {
  error.value = ''
  last.value = null
  placeNew(partNotesToMidi(drumPattern(style, bars.value), bpm.value, 9), t(`sampler.editor.writePart.drums.${style}`), placeSec.value, bars.value)
}
function voice(style: VoiceStyle): void {
  error.value = ''
  last.value = null
  const c = ctx.value
  if (!c?.melody.length) { error.value = t('sampler.editor.writePart.noMelody'); return }
  placeNew(partNotesToMidi(secondVoice(c.melody, c.key, style), bpm.value, 0), t('sampler.editor.writePart.voice'), placeSec.value, bars.value)
}

// ---- the assistant ----
const assistantReady = computed(() => !!engines.assistant?.ready && !!engines.assistant?.models.some((m) => m.installed))
const role = ref<PartRole>('bass')
watch(() => [props.laneId, props.open], () => {
  // the track's sound and name first (a bass sound asks for a bass), how low its notes are only when they do not say
  const l = lane.value
  const s = l?.sound?.sound
  role.value = guessRole({
    name: l?.name,
    soundName: s && 'title' in s ? s.title : undefined,
    preset: s && s.type === 'synth' ? s.preset : null,
    pitches: (l?.clips ?? []).flatMap((c) => c.notes ?? []).map((n) => n.note),
  })
}, { immediate: true })
const request = ref('')
const progress = ref<WriteProgress | null>(null)
const stopping = ref(false)
let cancelRun: (() => void) | null = null
const kindOf = computed<'pitched' | 'drums'>(() => (drums.value ? 'drums' : 'pitched'))
const trial = computed(() => ASSISTANT_TRIAL[kindOf.value])
const tooLong = computed(() => bars.value > MAX_ASSISTANT_BARS)

async function write(again = false): Promise<void> {
  const c = ctx.value
  const l = lane.value
  if (!c || !l || progress.value) return
  if (l.frozen) { error.value = t('sampler.editor.writePart.frozen'); return }
  if (tooLong.value) { error.value = t('sampler.editor.writePart.maxBars', { n: MAX_ASSISTANT_BARS }); return }
  error.value = ''
  done.value = ''
  const prevRun = last.value
  const seed = again && prevRun ? prevRun.seed + 17 : Math.floor(Math.random() * 1e6)
  const want = bars.value
  // the spot is settled before the context is read: the part follows the chords where it will sit
  const at = placeSec.value
  const ctxNow = { ...c, chords: chords.value.found ? c.chords : chords.value.chords }
  const idea = partIdea(ctxNow, { kind: kindOf.value, role: role.value, request: request.value })
  const run = writePromptLive('notes-part', idea, { kind: drums.value ? 'drums' : role.value, seed }, (p) => { progress.value = p })
  cancelRun = run.cancel
  try {
    const res = await run.result
    let notes: MidiNote[]
    let written: number
    if (drums.value) {
      const g = parseDrumGrid(String(res.fields.grid ?? ''), want)
      notes = partNotesToMidi(g.notes, bpm.value, 9)
      written = g.barsWritten
    } else {
      const p = parsePitchedPart(String(res.fields.abc ?? ''), { bpm: bpm.value, bars: want, key: c.key, range: ROLE_RANGES[role.value] })
      notes = p.notes
      written = p.barsWritten
    }
    const label = `${t('sampler.editor.writePart.title')}: ${request.value.trim().slice(0, 24) || t(`sampler.editor.writePart.roles.${drums.value ? 'chords' : role.value}`)}`
    const prev = again && prevRun ? l.clips.find((x) => x.id === prevRun.clipId) : null
    if (prev && JSON.stringify(prev.notes ?? []) === prevRun!.notes) {
      store.updateClip(prev.id, { notes }, true)
      done.value = t('sampler.editor.writePart.replaced')
      last.value = { clipId: prev.id, notes: JSON.stringify(notes), seed }
      emit('placed', prev.id)
    } else {
      const id = placeNew(notes, label, at, want)
      last.value = id ? { clipId: id, notes: JSON.stringify(notes), seed } : null
    }
    if (written && written < want) done.value += ` ${t('sampler.editor.writePart.shorter', { n: written }, written)}`
  } catch (e) {
    if (e instanceof PromptCancelled) return
    // the assistant's own messages are English and technical ("a line does not have 16 steps"): the user gets ours
    if (!(e instanceof PartParseError)) console.warn('write a part:', e)
    error.value = e instanceof PartParseError ? t('sampler.editor.writePart.unreadable') : t('sampler.editor.writePart.failed')
  } finally {
    progress.value = null
    stopping.value = false
    cancelRun = null
  }
}
function stop(): void {
  stopping.value = true
  cancelRun?.()
}
const canAnother = computed(() => !!last.value && !!lane.value?.clips.some((c) => c.id === last.value?.clipId))
onBeforeUnmount(() => cancelRun?.())
</script>

<template>
  <ScorePopover :open="open" :anchor="anchor" :label="t('sampler.editor.writePart.title')" :width="360" @close="emit('close')">
    <div class="wp" role="dialog" :aria-label="t('sampler.editor.writePart.title')">
      <div class="flex items-baseline justify-between gap-2">
        <b class="text-[13px]">{{ t('sampler.editor.writePart.title') }}</b>
        <span v-if="lane" class="truncate text-[11px] text-text-dim">{{ t('sampler.editor.writePart.where', { name: lane.name, bar: Math.round(placeSec / bar) + 1 }) }}</span>
      </div>
      <p v-if="frozen" class="wp-note text-status-queued">{{ t('sampler.editor.writePart.frozen') }}</p>
      <template v-else>
        <label class="wp-row">
          <span>{{ t('sampler.editor.writePart.bars') }}</span>
          <span class="se-step" role="group" :aria-label="t('sampler.editor.writePart.bars')">
            <button type="button" :disabled="bars <= 1" :aria-label="t('sampler.editor.writePart.barsLess')" @click="bars = Math.max(1, bars - 1)">−</button>
            <b>{{ bars }}</b>
            <button type="button" :disabled="bars >= Math.min(32, MAX_CLIP_BARS)" :aria-label="t('sampler.editor.writePart.barsMore')" @click="bars = Math.min(32, bars + 1)">+</button>
          </span>
        </label>

        <div class="wp-h">{{ t('sampler.editor.writePart.ready') }}</div>
        <template v-if="drums">
          <div class="flex flex-wrap gap-1.5">
            <button v-for="s in DRUM_STYLES" :key="s" type="button" class="wp-chip" @click="beat(s)">{{ t(`sampler.editor.writePart.drums.${s}`) }}</button>
          </div>
        </template>
        <template v-else>
          <p class="wp-note">{{ chords.found ? t('sampler.editor.writePart.chordsFrom', { chords: chordLine }) : t('sampler.editor.writePart.noChords', { chord: chords.chords[0] }) }}</p>
          <!-- a style is the action itself: one click writes the part -->
          <div class="wp-line" role="group" :aria-label="t('sampler.editor.writePart.bass')">
            <span class="wp-lbl">{{ t('sampler.editor.writePart.bass') }}</span>
            <button v-for="s in BASS_STYLES" :key="s" type="button" class="wp-chip" @click="bass(s)">{{ t(`sampler.editor.writePart.bassStyles.${s}`) }}</button>
          </div>
          <div class="wp-line" role="group" :aria-label="t('sampler.editor.writePart.voice')">
            <span class="wp-lbl">{{ t('sampler.editor.writePart.voice') }}</span>
            <button v-for="s in VOICE_STYLES" :key="s" type="button" class="wp-chip" :disabled="!ctx?.melody.length" @click="voice(s)">{{ t(`sampler.editor.writePart.voiceStyles.${s}`) }}</button>
          </div>
          <p class="wp-note">{{ ctx?.melodyLane ? t('sampler.editor.writePart.melodyFrom', { name: ctx.melodyLane }) : t('sampler.editor.writePart.noMelody') }}</p>
        </template>

        <div class="hr"></div>
        <div class="wp-h">{{ trial ? t('sampler.editor.writePart.assistantTrial') : t('sampler.editor.writePart.assistant') }}</div>
        <p v-if="trial" class="wp-note">{{ t('sampler.editor.writePart.trialHint') }}</p>
        <p v-if="engines.assistant && !assistantReady" class="wp-note">
          {{ t('create.idea.noAssistantNote') }}
          <router-link to="/models" class="text-accent1-text underline-offset-2 hover:underline">{{ t('create.idea.noAssistantLink') }}</router-link>
        </p>
        <template v-else>
          <span v-if="!drums" class="wp-choice self-start" role="radiogroup" :aria-label="t('sampler.editor.writePart.role')">
            <button v-for="r in (['bass', 'melody', 'chords'] as const)" :key="r" type="button" role="radio" :aria-checked="role === r" :class="{ on: role === r }" @click="role = r">{{ t(`sampler.editor.writePart.roles.${r}`) }}</button>
          </span>
          <textarea
            v-model="request" rows="2" maxlength="400" class="se-input wp-text" :placeholder="t('sampler.editor.writePart.placeholder')"
            :aria-label="t('sampler.editor.writePart.placeholder')"
            @keydown.ctrl.enter.prevent="write(false)"
          ></textarea>
          <p v-if="tooLong" class="wp-note">{{ t('sampler.editor.writePart.maxBars', { n: MAX_ASSISTANT_BARS }) }}</p>
          <PromptProgress v-if="progress" :progress="progress" :stopping="stopping" @stop="stop" />
          <div v-else class="flex gap-1.5">
            <button type="button" class="wp-chip primary" :disabled="tooLong" @click="write(false)">{{ t('sampler.editor.writePart.write') }}</button>
            <button v-if="canAnother" type="button" class="wp-chip" :title="t('sampler.editor.writePart.anotherTip')" @click="write(true)">{{ t('sampler.editor.writePart.another') }}</button>
          </div>
        </template>
      </template>
      <p v-if="error" class="wp-note text-status-failed" role="alert">{{ error }}</p>
      <p v-else-if="done" class="wp-note text-status-done" role="status">{{ done }}</p>
    </div>
  </ScorePopover>
</template>

<style scoped>
.wp{display:flex;flex-direction:column;gap:8px;padding:10px 12px;font-size:12px;color:var(--color-text)}
.wp-row{display:flex;align-items:center;justify-content:space-between;gap:8px}
.wp-h{font-size:11px;text-transform:uppercase;letter-spacing:.04em;color:var(--color-text-dim)}
.wp-note{margin:0;font-size:11px;line-height:1.45;color:var(--color-text-dim)}
.wp-line{display:flex;align-items:center;gap:6px;flex-wrap:wrap}
.wp-chip{height:28px;padding:0 10px;border-radius:999px;border:1px solid var(--color-border);background:var(--color-panel-2);font-size:12px;color:var(--color-text)}
.wp-chip:hover:not(:disabled){border-color:var(--color-accent1)}
.wp-chip:disabled{opacity:.45}
.wp-chip.primary{border-color:var(--color-accent1);background:rgba(168,85,247,.18)}
.wp-choice{display:inline-flex;gap:2px}
.wp-choice button{height:24px;padding:0 7px;border-radius:7px;border:1px solid var(--color-border);font-size:11px;color:var(--color-text-dim)}
.wp-choice button.on{border-color:var(--color-accent1);color:var(--color-text);background:rgba(255,255,255,.05)}
.wp-text{height:auto;min-height:52px;padding:6px 8px;resize:vertical;width:100%}
.wp-lbl{min-width:92px;font-size:11.5px;color:var(--color-text-dim)}
.wp .hr{height:1px;background:#33333f;margin:2px 0}
</style>
