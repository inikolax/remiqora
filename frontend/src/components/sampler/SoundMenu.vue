<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, reactive, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import type { SavedTrack } from '../../api/tracks'
import { laneVoice } from '../../audio/noteClipEngine'
import { soundName } from '../../audio/noteClips'
import type { LaneSound } from '../../audio/noteClips'
import { auditionBuffer } from '../../audio/samplerAudio'
import { SYNTH_PRESETS } from '../../audio/samplerProject'
import type { DrumSound, InstrumentSound } from '../../audio/samplerProject'
import { exampleFor, openingOf, playPreview } from '../../audio/soundPreview'
import type { Clip } from '../../audio/timelineTypes'
import { noteLabel } from '../../audio/score/theory'
import { getSharedAudioCtx } from '../../composables/audioPlayback'
import { useEngineStart } from '../../composables/useEngineStart'
import { MODEL_LABELS } from '../../composables/useModelSwitch'
import { confirmTrackDeletion } from '../../composables/useTrackUsage'
import { useEditorStore } from '../../stores/editor'
import { useOrchestratorStore } from '../../stores/orchestrator'
import { VARIATION_KEYS, kitRefOf, rangeText, sampleName, trackKind, trackZones, useSamplerSoundsStore } from '../../stores/samplerSounds'
import type { VariationKey } from '../../stores/samplerSounds'
import { useStableAudioStore } from '../../stores/stableAudio'
import ScoreIcon from '../score/ScoreIcon.vue'
import ScorePopover from '../score/ScorePopover.vue'
import { vTip } from '../score/quickTip'
import SoundRange from './SoundRange.vue'

/**
 * A track's sound, chosen or made, in two columns. The list: a click puts a sound on the track and plays the track's
 * own opening notes with it, and the card stays open to try the next one. Beside it, all about the chosen sound: its
 * range on this track, more notes, a similar one. "Make your own" takes that second column: a description, then
 * Stable Audio's work, then (an instrument) three variants to keep one of. The card keeps its size through all of it.
 * On a narrow screen the columns stand one under the other, and making takes the whole card.
 */
type Sound = InstrumentSound | DrumSound
const props = defineProps<{
  /** The track's sound with its shaping: what a preview plays. */
  modelValue: LaneSound
  kind: 'instrument' | 'drums'
  /** Who the generation belongs to (a track's id): its progress and result are kept under it. */
  target: string
  /** The notes the sound has to cover (an instrument's range). */
  pitches?: number[]
  /** The note clips a preview takes its notes from. */
  clips?: Clip[]
  /** A small button in a track row. */
  compact?: boolean
}>()
const emit = defineEmits<{ 'update:modelValue': [v: Sound] }>()

const { t, locale } = useI18n()
const editor = useEditorStore()
const sounds = useSamplerSoundsStore()
const orchestrator = useOrchestratorStore()
const sa3 = useStableAudioStore()
const sa3Start = useEngineStart('stable_audio')

const drums = computed(() => props.kind === 'drums')
const sound = computed<Sound>(() => props.modelValue.sound)
const label = computed(() => soundName(sound.value, t))
const title = computed(() => t(drums.value ? 'sampler.sound.kitTitle' : 'sampler.sound.title'))
const tip = computed(() => `${title.value}: ${label.value}`)

const open = ref(false)
const step = ref<'list' | 'make'>('list')
const btn = ref<HTMLElement | null>(null)
const pop = ref<InstanceType<typeof ScorePopover> | null>(null)
const card = ref<HTMLElement | null>(null)
const captionEl = ref<HTMLTextAreaElement | null>(null)

// ---- the list ----
const builtIn = computed<{ id: string; sound: Sound; chosen: boolean }[]>(() => {
  const s = sound.value
  if (drums.value) return [{ id: 'kit', sound: { type: 'synthKit' }, chosen: s.type === 'synthKit' }]
  return SYNTH_PRESETS.map((preset) => ({ id: preset, sound: { type: 'synth', preset }, chosen: s.type === 'synth' && s.preset === preset }))
})
const chosenUrl = computed(() => ('url' in sound.value ? sound.value.url : null))
const library = computed<SavedTrack[]>(() => (drums.value ? sounds.kits : sounds.instruments))
interface OwnRow { key: string; name: string; short: string; info: string; track: SavedTrack | null; chosen: boolean }
/**
 * The made sounds: in the row the range (and the day, for two of one name), beside the list all that is known. The
 * track's own sound is listed even when the library no longer has it.
 */
const own = computed<OwnRow[]>(() => {
  const counts = new Map<string, number>()
  for (const tr of library.value) counts.set(sampleName(tr), (counts.get(sampleName(tr)) ?? 0) + 1)
  const day = new Intl.DateTimeFormat(locale.value, { day: 'numeric', month: 'short' })
  const rows = library.value.map((tr): OwnRow => {
    const p = (tr.params ?? {}) as { from_audio?: boolean; source?: unknown; pads?: unknown[] }
    const zones = trackZones(tr).map((z) => z.root)
    const tuned = !drums.value && trackKind(tr) === 'instrument' && zones.length > 0
    const info = [drums.value ? t('sampler.sound.pads', { n: p.pads?.length ?? 0 }) : trackKind(tr) === 'instrument' ? rangeText(trackZones(tr)) : t('sampler.sound.oneShot')]
    const short = [tuned ? `${noteLabel(Math.min(...zones))}–${noteLabel(Math.max(...zones))}` : info[0]]
    if (typeof p.source === 'string' && p.source.trim()) info.push(t('sampler.sound.fromSource', { name: p.source.trim() }))
    else if (p.from_audio) info.push(t('sampler.sound.fromClip'))
    const made = new Date(tr.created_at)
    if ((counts.get(sampleName(tr)) ?? 0) > 1 && Number.isFinite(made.getTime())) { info.push(day.format(made)); short.push(day.format(made)) }
    return { key: String(tr.id), name: sampleName(tr), short: short.join(', '), info: info.join(', '), track: tr, chosen: tr.audio_url === chosenUrl.value }
  })
  if (chosenUrl.value && !rows.some((r) => r.chosen)) rows.unshift({ key: 'current', name: label.value, short: '', info: '', track: null, chosen: true })
  return rows
})

/** Trying several sounds in one opening of the card is one undo step, not one for each. */
let tried: { index: number; snap: string } | null = null
function choose(v: Sound): void {
  if (tried && editor.historyIndex === tried.index && editor.history[tried.index] === tried.snap) {
    editor.history.splice(tried.index)
    editor.historyIndex = tried.index - 1
  }
  const before = editor.history[editor.historyIndex]
  emit('update:modelValue', v)
  const snap = editor.history[editor.historyIndex]
  tried = snap !== before ? { index: editor.historyIndex, snap } : null
}

const problem = ref('')
let asked = 0
async function pickBuiltIn(b: { sound: Sound; chosen: boolean }): Promise<void> {
  asked++
  problem.value = ''
  step.value = 'list'
  if (b.chosen) { toggleHear(); return }
  choose(b.sound)
  await nextTick()
  void hear()
}
async function pickOwn(row: OwnRow): Promise<void> {
  const mine = ++asked
  problem.value = ''
  step.value = 'list'
  if (row.chosen || !row.track) { toggleHear(); return }
  stopHearing()
  const v = drums.value ? kitRefOf(row.track) : await sounds.sampleFromLibrary(row.track)
  if (mine !== asked || !open.value) return
  if (!v) { problem.value = t('sampler.sound.loadFailed'); return }
  choose(v)
  await nextTick()
  void hear()
}
async function remove(tr: SavedTrack): Promise<void> {
  if (!window.confirm(t('sampler.sound.deleteConfirm', { name: sampleName(tr) }))) return
  // projects that play it: named, and asked about
  if (!(await confirmTrackDeletion([tr.id], t))) return
  problem.value = ''
  try {
    await sounds.deleteSound(tr)
  } catch (e) {
    problem.value = t('sampler.sound.deleteFailed', { error: e instanceof Error ? e.message : String(e) })
  }
}

// ---- hearing: the track's opening with its sound, or a variant as it was made ----
/** 'track' or a variant's address while it sounds. */
const hearing = ref<string | null>(null)
let stopSound: (() => void) | null = null
let stopTimer: ReturnType<typeof setTimeout> | null = null
let heard = 0
function stopHearing(): void {
  heard++
  stopSound?.()
  stopSound = null
  if (stopTimer) clearTimeout(stopTimer)
  stopTimer = null
  hearing.value = null
}
function sounding(what: string, seconds: number, stop: () => void): void {
  hearing.value = what
  stopSound = stop
  stopTimer = setTimeout(stopHearing, seconds * 1000)
}
async function hear(): Promise<void> {
  stopHearing()
  // while the project plays, the new sound is heard in it
  if (editor.playing) return
  const mine = heard
  if (chosenUrl.value && !(await sounds.load(chosenUrl.value))) return
  if (mine !== heard || !open.value || editor.playing) return
  const voice = laneVoice({ kind: props.kind, sound: props.modelValue }, (url) => sounds.buffer(url))
  if (!voice) return
  const notes = openingOf(props.clips ?? [], editor.project.bpm || 120)
  const p = playPreview(getSharedAudioCtx(), voice, notes.length ? notes : exampleFor(sound.value))
  sounding('track', p.seconds, p.stop)
}
function toggleHear(): void {
  if (hearing.value === 'track') stopHearing()
  else void hear()
}
const variant = ref(0)
async function hearVariant(i: number): Promise<void> {
  const url = gen.value.variants[i]?.url
  if (!url) return
  const again = hearing.value === url
  variant.value = i
  stopHearing()
  if (again) return
  const mine = heard
  const buf = await sounds.load(url)
  if (buf && mine === heard && open.value) sounding(url, buf.duration + 0.1, auditionBuffer(buf, 0.8))
}
watch(() => editor.playing, (p) => { if (p) stopHearing() })
onBeforeUnmount(stopHearing)

// ---- making a sound ----
const caption = ref('')
const gen = computed(() => sounds.genOf(props.target))
const engine = computed(() => sounds.engine())
/** Stable Audio is being started for something asked here. */
const starting = ref(false)
const working = computed(() => starting.value || ['variants', 'building', 'saving'].includes(gen.value.stage))
const picking = computed(() => !working.value && gen.value.stage === 'pick')
/** Nothing here can start it: it is not installed, or its model is missing. */
const blocked = computed(() => (!engine.value.ok && (engine.value.reason === 'notInstalled' || engine.value.reason === 'noModel') ? t(`sampler.sound.engine.${engine.value.reason}`) : ''))
const otherEngine = computed(() => (orchestrator.activeModel && orchestrator.activeModel !== 'stable_audio' ? MODEL_LABELS[orchestrator.activeModel] : ''))
const unloads = computed(() => (otherEngine.value ? t('sampler.sound.unloads', { engine: otherEngine.value }) : ''))
/** What a made thing costs first: "Stable Audio starts, ACE-Step stops." */
const firstStarts = computed(() => (engine.value.ok || blocked.value ? '' : otherEngine.value ? t('sampler.sound.startsInstead', { engine: otherEngine.value }) : t('sampler.sound.startsFirst')))

/** Words the model knows well, by a name in the UI's language. */
const IDEAS = {
  instrument: { epiano: 'warm electric piano', strings: 'string ensemble', flute: 'soft flute', guitar: 'nylon guitar', bells: 'glass bells', choir: 'soft choir' },
  drums: { acoustic: 'acoustic', tr808: '808', lofi: 'dusty lo-fi', techno: 'punchy techno', brushes: 'soft brushed', metal: 'industrial metallic' },
} as const
const ideas = computed(() => Object.entries(IDEAS[props.kind]).map(([id, words]) => ({ id, words })))

let order = 0
/** Runs `job` with Stable Audio running, starting it first; "Cancel" while it starts drops the job. */
async function withEngine(job: () => void): Promise<void> {
  stopHearing()
  step.value = 'make'
  if (engine.value.ok) { job(); return }
  const mine = ++order
  starting.value = true
  const up = await sa3Start.ensure()
  if (up) await sa3.refreshModels()
  if (mine !== order) return
  starting.value = false
  if (up && engine.value.ok) job()
}
function create(): void {
  const words = caption.value.trim()
  if (!words || working.value || blocked.value || sa3Start.busy.value) return
  void withEngine(() => {
    if (drums.value) void sounds.makeKit(props.target, words)
    else void sounds.makeVariants(props.target, words, props.pitches ?? [])
  })
}
function cancel(): void {
  order++
  starting.value = false
  sounds.cancelGen(props.target)
}
function keepVariant(): void {
  void withEngine(() => void sounds.buildFromVariant(props.target, variant.value, props.pitches ?? []))
}
function threeMore(): void {
  const words = gen.value.caption
  void withEngine(() => void sounds.makeVariants(props.target, words, props.pitches ?? []))
}
function rewrite(): void {
  stopHearing()
  caption.value = gen.value.caption
  sounds.dismissGen(props.target)
  void nextTick(() => captionEl.value?.focus())
}
const progressText = computed(() => {
  const g = gen.value
  if (starting.value) return t('sampler.sound.engineStarting')
  if (g.stage === 'saving') return t('sampler.sound.saving')
  if (g.stage === 'building') return t(g.kind === 'kit' ? 'sampler.sound.hitOf' : 'sampler.sound.noteOf', { n: g.step, total: g.steps })
  return t('sampler.sound.variantOf', { n: g.step, total: g.steps })
})
const progressPct = computed(() => (gen.value.steps ? Math.round(((gen.value.step - (gen.value.stage === 'saving' ? 0 : 1)) / gen.value.steps) * 100) : 0))
const failure = computed(() => (working.value ? '' : sa3Start.error.value || (gen.value.stage === 'failed' ? gen.value.error ?? '' : '')))
const ownTitle = computed(() => t(drums.value ? 'sampler.sound.ownKit' : 'sampler.sound.own'))
const makeTitle = computed(() => (picking.value || (working.value && gen.value.stage !== 'idle') ? gen.value.caption : '') || ownTitle.value)
/** The button that leads there says how the work is going. */
const makeLabel = computed(() => (working.value ? progressText.value : picking.value ? t('sampler.sound.variantsReady') : t('sampler.sound.ownShort')))

/** A variant's shape, to see a short sound from a long one. */
const shapes = reactive<Record<string, number[]>>({})
watch(() => (open.value && picking.value ? gen.value.variants.map((v) => v.url) : []), (urls) => {
  for (const url of urls) {
    if (shapes[url]) continue
    void sounds.load(url).then((buf) => {
      if (!buf) return
      const d = buf.getChannelData(0)
      const n = 26
      const size = Math.max(1, Math.floor(d.length / n))
      const peaks = Array.from({ length: n }, (_, i) => {
        let m = 0
        for (let j = i * size; j < (i + 1) * size; j += 4) m = Math.max(m, Math.abs(d[j] ?? 0))
        return m
      })
      const top = Math.max(...peaks) || 1
      shapes[url] = peaks.map((x) => x / top)
    })
  }
})

// a finished sound goes to the track, also when the card was closed meanwhile (whichever menu of this track is
// mounted takes it)
watch(() => gen.value.result, (r) => {
  const res = r ? sounds.takeResult(props.target) : null
  if (!res || res.kind === 'loop') return
  tried = null
  emit('update:modelValue', res.sound)
  void nextTick(() => { if (open.value) void hear() })
}, { immediate: true })
watch(() => gen.value.stage, (s) => {
  if (s === 'done') { caption.value = ''; step.value = 'list' }
  if (s === 'variants') variant.value = 0
})

// ---- beside the list: the chosen sound, its range, and others like it ----
const chosenRow = computed(() => own.value.find((r) => r.chosen) ?? null)
/** What it is, in a line: what a built-in one is for, what is known of a made one. */
const about = computed(() => {
  const b = builtIn.value.find((x) => x.chosen)
  if (b) return t(`sampler.sound.usedFor.${b.id}`)
  const s = sample.value
  if (s && s.kind !== 'instrument') return t('sampler.sound.oneShotAt', { note: noteLabel(s.zones[0]?.root ?? 60) })
  return chosenRow.value?.info ?? ''
})
const hasNotes = computed(() => !!props.clips?.some((c) => c.notes?.length))
/** For the keyboard: the notes the sound was recorded at; null for a built-in one, which has them all. */
const roots = computed(() => sample.value?.zones.map((z) => z.root) ?? null)
const sample = computed(() => (sound.value.type === 'sample' ? sound.value : null))
const missing = computed(() => sounds.missingRoots(sample.value, props.pitches ?? []))
const status = computed(() => (chosenUrl.value ? sounds.status[chosenUrl.value] : undefined))
const varied = computed(() => {
  const s = sound.value
  return (s.type === 'sample' || s.type === 'kit') && sounds.canVary(s) ? s : null
})
function extend(): void {
  const s = sample.value
  if (s) void withEngine(() => void sounds.extend(props.target, s, props.pitches ?? []))
}
function vary(key: VariationKey): void {
  const s = varied.value
  if (!s) return
  void withEngine(() => {
    if (s.type === 'kit') void sounds.varyKit(props.target, s, key)
    else void sounds.vary(props.target, s, key)
  })
}

// ---- the card ----
watch(open, (o) => {
  tried = null
  asked++
  problem.value = ''
  if (!o) { stopHearing(); return }
  step.value = working.value || picking.value || gen.value.stage === 'failed' ? 'make' : 'list'
  void sounds.refreshLibrary()
  if (orchestrator.activeModel === 'stable_audio') void sa3.refreshModels()
  showChosen()
})
/** The chosen sound in sight, once the card has its height. */
function showChosen(): void {
  void nextTick(() => requestAnimationFrame(() => card.value?.querySelector('[aria-pressed=true]')?.scrollIntoView({ block: 'nearest' })))
}
function go(to: 'list' | 'make'): void {
  stopHearing()
  step.value = to
  if (to === 'list') showChosen()
  void nextTick(() => {
    if (to === 'list') card.value?.querySelector<HTMLElement>('.make')?.focus()
    else (captionEl.value ?? card.value?.querySelector<HTMLElement>('.pane [data-mi], .pane button'))?.focus()
  })
}
// the card grows and shrinks with its step: keep it on screen
watch(() => [step.value, gen.value.stage, gen.value.variants.length, starting.value, chosenUrl.value, own.value.length, failure.value], () => {
  if (open.value) void nextTick(() => pop.value?.place())
})
/** Up and down through the sounds (or the variants); Home and End to the ends. Enter chooses. */
function onKey(e: KeyboardEvent): void {
  if (!['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(e.key) || e.target instanceof HTMLTextAreaElement) return
  const items = [...((e.target as HTMLElement).closest('.ls, .pane')?.querySelectorAll<HTMLElement>('[data-mi]') ?? [])]
  if (!items.length) return
  e.preventDefault()
  const i = items.indexOf(document.activeElement as HTMLElement)
  const n = items.length
  items[e.key === 'Home' ? 0 : e.key === 'End' ? n - 1 : e.key === 'ArrowDown' ? (i + 1) % n : (i - 1 + n) % n].focus()
}
</script>

<template>
  <div class="contents">
    <button
      ref="btn" type="button" class="se-q sm-btn" :class="{ compact }" aria-haspopup="dialog" :aria-expanded="open"
      v-tip="tip" :aria-label="tip" @click.stop="open = !open"
    >
      <ScoreIcon :name="drums ? 'grid' : 'piano'" />
      <span class="sm-name">{{ label }}</span>
      <ScoreIcon name="down" class="chev" />
    </button>

    <ScorePopover ref="pop" :open="open" :anchor="btn" :label="title" :width="660" @close="open = false">
      <div ref="card" class="sm" :class="{ making: step === 'make', few: drums && step === 'list' }" @keydown="onKey">
        <div class="top">
          <b>{{ title }}</b>
          <button type="button" class="make" :aria-pressed="step === 'make'" :title="ownTitle" @click="go(step === 'make' ? 'list' : 'make')"><ScoreIcon name="plus" /><span>{{ makeLabel }}</span></button>
        </div>

        <div class="cols">
          <!-- choose -->
          <div class="ls">
            <p v-if="problem" class="err pad" role="alert">{{ problem }}</p>
            <p v-if="sounds.libraryError" class="err pad">{{ t('sampler.sound.libraryFailed') }}</p>
            <template v-if="own.length">
              <p class="cap">{{ t('sampler.sound.library') }}</p>
              <div v-for="row in own" :key="row.key" class="line">
                <button type="button" data-mi class="snd" :aria-pressed="row.chosen" :data-autofocus="row.chosen || undefined" :title="row.info ? `${row.name}: ${row.info}` : row.name" @click="pickOwn(row)">
                  <b>{{ row.name }}</b><small>{{ row.short }}</small>
                  <ScoreIcon class="pl" :name="row.chosen && hearing === 'track' ? 'vol' : 'play'" />
                </button>
                <button v-if="row.track" type="button" class="bin" :aria-label="t('sampler.sound.delete', { name: row.name })" v-tip="t('sampler.sound.deleteTip')" @click="remove(row.track)"><ScoreIcon name="trash" /></button>
              </div>
              <p class="cap">{{ t('sampler.sound.builtInHead') }}</p>
            </template>
            <button
              v-for="b in builtIn" :key="b.id" type="button" data-mi class="snd" :aria-pressed="b.chosen"
              :data-autofocus="b.chosen || undefined" :title="t(`sampler.sound.usedFor.${b.id}`)" @click="pickBuiltIn(b)"
            >
              <b>{{ t(`sampler.synth.${b.id}`) }}</b><small>{{ t(`sampler.sound.usedShort.${b.id}`) }}</small>
              <ScoreIcon class="pl" :name="b.chosen && hearing === 'track' ? 'vol' : 'play'" />
            </button>
          </div>

          <!-- the chosen sound -->
          <div v-if="step === 'list'" class="pane body">
            <div>
              <b class="nm">{{ label }}</b>
              <p v-if="about" class="dim">{{ about }}</p>
            </div>
            <p v-if="gen.stage === 'done' && gen.note" class="dim" role="status">{{ gen.note }}</p>
            <p v-if="status === 'loading'" class="dim">{{ t('sampler.sound.loading') }}</p>
            <p v-else-if="status === 'failed'" class="err">{{ t('sampler.sound.loadFailed') }}</p>
            <SoundRange v-if="!drums" :roots="roots" :pitches="pitches ?? []" />
            <button type="button" class="se-btn wide" :disabled="editor.playing" @click="toggleHear"><ScoreIcon :name="hearing === 'track' ? 'vol' : 'play'" />{{ t(hearing === 'track' ? 'sampler.sound.hearStop' : hasNotes ? 'sampler.sound.hearOwn' : 'sampler.sound.hear') }}</button>
            <button v-if="missing.length && !blocked" type="button" class="se-btn wide" :disabled="working" @click="extend"><ScoreIcon name="plus" />{{ t('sampler.sound.extend', { n: missing.length }, missing.length) }}</button>
            <div v-if="varied && !blocked" class="like">
              <span id="sound-like" class="dim">{{ t('sampler.sound.varyTitle') }}</span>
              <div class="chips" role="group" aria-labelledby="sound-like">
                <button v-for="k in VARIATION_KEYS" :key="k" type="button" class="chip" :disabled="working" @click="vary(k)">{{ t(`sampler.sound.vary.${k}`) }}</button>
              </div>
            </div>
            <p v-if="firstStarts && (varied || missing.length)" class="dim">{{ firstStarts }}</p>
          </div>

          <!-- make -->
          <div v-else class="pane">
            <div class="head">
              <button type="button" class="se-q icon" :aria-label="t('sampler.sound.backToList')" v-tip="t('sampler.sound.backToList')" @click="go('list')"><ScoreIcon name="right" class="-scale-x-100 rtl:scale-x-100" /></button>
              <b class="truncate">{{ makeTitle }}</b>
            </div>

            <div v-if="working" class="body" aria-live="polite">
              <div class="track"><div class="accent-gradient" :class="{ wait: starting }" :style="starting ? undefined : { width: `${Math.max(5, progressPct)}%` }"></div></div>
              <div class="flex items-center gap-2">
                <span class="flex-1">{{ progressText }}</span>
                <button v-if="starting || gen.stage !== 'saving'" type="button" class="se-btn" @click="cancel">{{ t('common.cancel') }}</button>
              </div>
              <p class="dim">{{ t('sampler.sound.canClose') }}</p>
            </div>

            <template v-else-if="picking">
              <p class="lead">{{ t('sampler.sound.pick') }}</p>
              <button v-for="(v, i) in gen.variants" :key="v.url" type="button" data-mi class="snd" :aria-pressed="variant === i" @click="hearVariant(i)">
                <b>{{ t('sampler.sound.variant', { n: i + 1 }) }}</b>
                <ScoreIcon class="pl" :name="hearing === v.url ? 'vol' : 'play'" />
                <svg v-if="shapes[v.url]" class="wave" viewBox="0 0 78 20" aria-hidden="true"><rect v-for="(y, k) in shapes[v.url]" :key="k" :x="k * 3" :y="10 - Math.max(0.8, y * 9)" width="2" :height="Math.max(1.6, y * 18)" rx="1" /></svg>
              </button>
              <div class="body">
                <p v-if="failure" class="err" role="alert">{{ failure }}</p>
                <p v-if="blocked" class="dim">{{ blocked }} <RouterLink to="/models" class="underline">{{ t('sampler.sound.modelsPage') }}</RouterLink></p>
                <div v-else class="flex gap-2">
                  <button type="button" class="go flex-1" @click="keepVariant">{{ t('sampler.sound.keep', { n: variant + 1 }) }}</button>
                  <button type="button" class="alt" @click="threeMore">{{ t('sampler.sound.threeMore') }}</button>
                </div>
                <p class="dim">{{ t('sampler.sound.keepHint') }} {{ firstStarts }}</p>
                <button type="button" class="link" @click="rewrite">{{ t('sampler.sound.rewrite') }}</button>
              </div>
            </template>

            <form v-else class="body" @submit.prevent="create">
              <textarea
                ref="captionEl" v-model="caption" rows="2" :aria-label="t('sampler.sound.describe')" :placeholder="t(drums ? 'sampler.sound.placeholderKit' : 'sampler.sound.placeholder')"
                @keydown.enter.exact.prevent="create"
              ></textarea>
              <div class="chips" role="group" :aria-label="t('sampler.sound.ideas')">
                <button v-for="idea in ideas" :key="idea.id" type="button" class="chip" :aria-pressed="caption === idea.words" @click="caption = idea.words">{{ t(`sampler.sound.idea.${idea.id}`) }}</button>
              </div>
              <p class="dim">{{ t('sampler.sound.ideasHint') }}</p>
              <p v-if="failure" class="err" role="alert">{{ failure }}</p>
              <p v-else-if="gen.stage === 'cancelled'" class="dim">{{ t('sampler.sound.cancelled') }}</p>
              <p v-if="blocked" class="dim">{{ blocked }} <RouterLink to="/models" class="underline">{{ t('sampler.sound.modelsPage') }}</RouterLink></p>
              <template v-else>
                <button type="submit" class="go" :disabled="!caption.trim() || sa3Start.busy.value">{{ sa3Start.createLabel(t('sampler.sound.create')) }}</button>
                <p class="dim">{{ t(drums ? 'sampler.sound.kitResult' : 'sampler.sound.variantsResult') }} {{ unloads }}</p>
              </template>
            </form>
          </div>
        </div>
      </div>
    </ScorePopover>
  </div>
</template>

<style scoped>
.sm-btn{min-width:0;flex-shrink:1;max-width:100%}
.sm-btn.compact{height:22px;padding:0 6px;font-size:11.5px;gap:4px}
.sm-btn.compact svg{width:12px;height:12px}
.sm-name{min-width:0;overflow:hidden;text-overflow:ellipsis}
/* one height through every sound and step, so nothing jumps. A short window caps the card (ScorePopover): the columns
   get shorter and scroll on their own, not the card around them */
.sm{display:flex;flex-direction:column;max-height:var(--pop-h,none);font-size:13.5px;line-height:18px}
.sm p{margin:0}
.cols{flex:0 1 344px;min-height:0;display:grid;grid-template:minmax(0,1fr)/minmax(0,1fr) minmax(0,1fr)}
.few .cols{flex-basis:250px}
.top{flex:none;display:flex;align-items:center;justify-content:space-between;gap:12px;padding:8px 10px 8px 16px;border-bottom:1px solid #33333f}
.top>b{font-size:14px;font-weight:600;white-space:nowrap}
.make{display:flex;align-items:center;gap:6px;min-width:0;min-height:30px;padding:4px 11px 4px 8px;border-radius:8px;border:1px solid var(--color-slider-track);font-size:13px;font-weight:500}
.make:hover{background:rgba(255,255,255,.06)}
.make[aria-pressed=true]{border-color:var(--color-accent1);background:color-mix(in srgb,var(--color-accent1) 18%,transparent)}
.make svg{width:15px;height:15px;flex:none;color:var(--color-accent1-text)}
.make span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.ls{min-height:0;overflow-y:auto;padding:6px}
.pane{min-height:0;overflow-y:auto;border-inline-start:1px solid #33333f;border-end-end-radius:11px;background:var(--color-panel)}
.pane:not(.body){padding:6px}
.pane.body{padding:14px 16px}
.nm{display:block;font-size:14px;line-height:20px;font-weight:600;overflow:hidden;text-overflow:ellipsis}
.lead{padding:4px 10px 7px}
.lead,.dim,.err,.cap{font-size:12.5px;line-height:17px;color:var(--color-text-dim)}
.sm .cap{padding:6px 10px 3px}
.sm .err{color:#fca5a5}
.sm .pad{padding:4px 10px 6px}
.snd{display:flex;align-items:center;gap:10px;width:100%;min-width:0;min-height:34px;padding:4px 10px;border-radius:8px;text-align:start;color:var(--color-text)}
.snd:hover{background:rgba(255,255,255,.06)}
.snd[aria-pressed=true]{background:color-mix(in srgb,var(--color-accent1) 22%,transparent)}
.snd b{flex:1 1 auto;min-width:0;font-weight:500;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.snd[aria-pressed=true] b{font-weight:600}
.snd small{flex:0 2 auto;min-width:0;font-size:12.5px;line-height:17px;color:var(--color-text-dim);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.snd[aria-pressed=true] small{color:color-mix(in srgb,var(--color-text) 78%,transparent)}
.snd .pl{width:15px;height:15px;flex:none;color:var(--color-text-dim);opacity:0}
.snd:is(:hover,:focus-visible,[aria-pressed=true]) .pl{opacity:1}
.snd[aria-pressed=true] .pl{color:var(--color-accent1-text)}
.sm :is(.snd,.chip,.alt,.link,.bin,.make,.se-btn):focus-visible{outline:2px solid var(--color-accent1);outline-offset:-2px}
.sm .go:focus-visible{outline:2px solid #fff;outline-offset:-4px}
.line{position:relative}
.bin{display:flex;align-items:center;justify-content:center;width:30px;height:30px;border-radius:8px;color:var(--color-text-dim)}
.bin svg{width:15px;height:15px}
.bin:hover{color:#fca5a5;background:rgba(255,255,255,.06)}
/* a finger has no hover: the trash is always there, beside the row */
@media(hover:none){.line{display:flex;align-items:center}.snd{min-height:42px}.bin{flex:none}}
/* with a mouse it takes the place of the range on the row under the pointer */
@media(hover:hover){
  .bin{position:absolute;inset-inline-end:34px;top:2px;opacity:0}
  .line:hover .bin,.bin:focus-visible{opacity:1}
  .line:is(:hover,:has(.bin:focus-visible)) small{visibility:hidden}
}
.sm .wide{width:100%;height:auto;min-height:32px;justify-content:center;border-color:var(--color-slider-track);font-size:13px;font-weight:500;white-space:normal}
.sm .wide svg{width:15px;height:15px;color:var(--color-accent1-text)}
.like{display:flex;flex-direction:column;gap:6px}
.head{display:flex;align-items:center;gap:6px;padding:2px 8px 6px 2px;font-size:14px;font-weight:600}
.body{display:flex;flex-direction:column;gap:10px;padding:4px 8px 8px}
textarea{width:100%;resize:none;border:1px solid var(--color-border);border-radius:8px;background:var(--color-panel-2);padding:9px 11px;font-size:13.5px;line-height:19px;color:var(--color-text)}
textarea::placeholder{color:#8a8a9c}
textarea:focus{outline:none;border-color:var(--color-accent1)}
.chips{display:flex;flex-wrap:wrap;gap:6px}
.chip{border:1px solid var(--color-border);border-radius:99px;padding:3px 10px;font-size:12.5px;color:var(--color-text)}
.chip:hover:not(:disabled){background:rgba(255,255,255,.06)}
.chip:disabled{opacity:.45}
.chip[aria-pressed=true]{background:color-mix(in srgb,var(--color-accent1) 22%,transparent);border-color:var(--color-accent1)}
.go{min-height:38px;border-radius:8px;padding:8px 12px;font-weight:600;text-align:center;color:#fff;background:var(--color-accent1-strong)}
.go:hover:not(:disabled){background:color-mix(in srgb,var(--color-accent1-strong) 88%,white)}
.go:disabled{opacity:.45}
.alt{border:1px solid var(--color-border);border-radius:8px;padding:8px 12px}
.alt:hover{background:rgba(255,255,255,.06)}
.link{align-self:flex-start;border-radius:4px;font-size:12.5px;color:var(--color-accent1-text)}
.link:hover{text-decoration:underline}
.wave{width:78px;height:20px;flex:none;fill:var(--color-slider-track)}
.snd[aria-pressed=true] .wave{fill:var(--color-accent1-text)}
.track{height:4px;overflow:hidden;border-radius:99px;background:var(--color-panel-2)}
.track>div{height:100%;border-radius:99px;transition:width .3s}
.track>.wait{width:30%;animation:slide 1.6s ease-in-out infinite alternate}
@keyframes slide{to{margin-inline-start:70%}}
@media(prefers-reduced-motion:reduce){.track>.wait{animation:none}}
@media(max-width:639px){
  .sm{max-height:none}
  .cols{flex:none;grid-template:auto auto/minmax(0,1fr)}
  .ls{max-height:38dvh}
  .pane{border-inline-start:0;border-top:1px solid #33333f;border-radius:0 0 11px 11px}
  .making .ls{display:none}
  .making .pane{border-top:0}
}
</style>
