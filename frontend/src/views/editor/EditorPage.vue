<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, provide, reactive, ref, watch } from 'vue'
import { onBeforeRouteLeave, useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { PAGE_EDGES } from '../../composables/pageEdges'
import { isNoteLane, useEditorStore } from '../../stores/editor'
import { useAiPartsStore } from '../../stores/aiParts'
import { useTimelineEngine } from '../../composables/useTimelineEngine'
import { getSharedAudioCtx } from '../../composables/audioPlayback'
import { decodeStem, defaultMasterSettings, defaultChannelSettings } from '../../audio/mixerEngine'
import type { ChannelSettings } from '../../audio/mixerEngine'
import { audibleDuration, clipDuration, stretchFactor, warpKey } from '../../audio/timelineTypes'
import type { Clip, EditorTool, SnapResolution, TimelineLane as Lane } from '../../audio/timelineTypes'
import { encodeWav } from '../../audio/wavEncoder'
import { encodeMp3 } from '../../audio/mp3Encoder'
import { exportForDaw, renderLaneAlone } from '../../utils/dawExport'
import { safeFileBase } from '../../utils/downloadName'
import { timeStretchBuffer } from '../../audio/timeStretchEngine'
import { detectBpm } from '../../audio/bpmDetector'
import * as tracksApi from '../../api/tracks'
import ChannelStrip from '../../components/shared/ChannelStrip.vue'
import TimelineLane from '../../components/editor/TimelineLane.vue'
import LibraryPicker from '../../components/editor/LibraryPicker.vue'
import EditorHelpModal from '../../components/editor/EditorHelpModal.vue'
import EmptyStart from '../../components/editor/EmptyStart.vue'
import FileImportDialog from '../../components/editor/FileImportDialog.vue'
import FileImportProgress from '../../components/editor/FileImportProgress.vue'
import AiPartPanel from '../../components/editor/AiPartPanel.vue'
import SfxPanel from '../../components/editor/SfxPanel.vue'
import * as stemsApi from '../../api/stems'
import AiArrangerGuide from '../../components/editor/AiArrangerGuide.vue'
import EditorHotkeysModal from '../../components/editor/EditorHotkeysModal.vue'
import KeyboardIcon from '../../components/shared/icons/KeyboardIcon.vue'
import DockHandle from '../../components/editor/DockHandle.vue'
import { dockAt, loadDocks, RIGHT_ZONE_START, saveDocks } from '../../utils/dock'
import type { DockPanel, DockSide } from '../../utils/dock'
import PlayIcon from '../../components/shared/icons/PlayIcon.vue'
import PauseIcon from '../../components/shared/icons/PauseIcon.vue'
import ExportIcon from '../../components/shared/icons/ExportIcon.vue'
import FitIcon from '../../components/shared/icons/FitIcon.vue'
import LoopIcon from '../../components/shared/icons/LoopIcon.vue'
import ScoreIcon from '../../components/score/ScoreIcon.vue'
import { downloadBlob } from '../../utils/download'
import MagnetIcon from '../../components/shared/icons/MagnetIcon.vue'
import CursorIcon from '../../components/shared/icons/CursorIcon.vue'
import KnifeIcon from '../../components/shared/icons/KnifeIcon.vue'
import EraserIcon from '../../components/shared/icons/EraserIcon.vue'
import TrackHeightIcon from '../../components/shared/icons/TrackHeightIcon.vue'
import MixerIcon from '../../components/shared/icons/MixerIcon.vue'
import LibraryIcon from '../../components/shared/icons/LibraryIcon.vue'
import PianoKeysIcon from '../../components/shared/icons/PianoKeysIcon.vue'
import PlusIcon from '../../components/shared/icons/PlusIcon.vue'
import RedoIcon from '../../components/shared/icons/RedoIcon.vue'
import SaveIcon from '../../components/shared/icons/SaveIcon.vue'
import SparklesIcon from '../../components/shared/icons/SparklesIcon.vue'
import SampleIcon from '../../components/shared/icons/SampleIcon.vue'
import UndoIcon from '../../components/shared/icons/UndoIcon.vue'
import UploadIcon from '../../components/shared/icons/UploadIcon.vue'
import { useFeaturesStore } from '../../stores/features'
import RollPanel from '../../components/editor/RollPanel.vue'
import ClipMenu from '../../components/editor/ClipMenu.vue'
import WritePartPopover from '../../components/editor/WritePartPopover.vue'
import { audioSourceOf, useAudioNotes } from '../../composables/useAudioNotes'
import { useFileImport } from '../../composables/useFileImport'
import type { ClipMenuEntry } from '../../components/editor/ClipMenu.vue'
import { sketchToAbc } from '../../audio/sketchAbc'
import { useSingFromNotes } from '../../composables/useSingFromNotes'
import type { SingEngine } from '../../composables/useSingFromNotes'
import { exportableLanes } from '../../utils/dawExport'
import ScorePopover from '../../components/score/ScorePopover.vue'
import { useSamplerSoundsStore } from '../../stores/samplerSounds'
import { useScoreWorkspace } from '../../stores/scoreWorkspace'
import { abcToScore } from '../../audio/score/parse'
import { readMidiFile } from '../../audio/score/midiFile'
import { projectFromMidi, projectFromScore } from '../../audio/samplerProject'
import type { DrumSound, InstrumentSound, SamplerProject } from '../../audio/samplerProject'
import { HIT_TICKS, NEW_CLIP_BARS, barSecAt, clipBars, clipBpm, drumPadOf, laneSoundUrl, loopPatch, newLaneSound, newNoteClip, padName, projectToNoteLanes, soundName, ticksToSec, withSound } from '../../audio/noteClips'
import type { LaneSound, NoteLaneKind } from '../../audio/noteClips'
import { freezeSpan } from '../../audio/laneFreeze'
import { MAX_KIT_SLICES, MAX_SLICER_ZONES, SLICE_STEPS, audioRegion, regionGrid, replayClipSpan, replayNotes, slicerZones } from '../../audio/soundFromAudio'
import type { AudioRegion, SliceStep } from '../../audio/soundFromAudio'
import { CLEAR_PITCH, detectOnsets, gridSlices, monoMix, slicesFromStarts } from '../../audio/samplerMath'
import { noteLabel } from '../../audio/score/theory'
import { detectPitch, sliceBuffer } from '../../audio/samplerAudio'
import { DEFAULT_PADS, padToGm } from '../../audio/samplerProject'
import { laneVoice } from '../../audio/noteClipEngine'
import { playHit, playNote, releaseVoice } from '../../audio/samplerEngine'
import { isHotkeySheetKey, isNavigationKey, keyTarget } from '../../utils/editorKeys'
import { SNAP_RESOLUTIONS, barBeat, gridLineStep, readRecovery, recoveryIsNewer, recoveryText, snapStepSec } from '../../audio/timelineMath'
import type { RecoveryCopy } from '../../audio/timelineMath'

const props = defineProps<{ id: string }>()

const store = useEditorStore()
const aiParts = useAiPartsStore()
// instrument and drum lanes take their sounds' audio from the Sampler's cache: one cache for both pages
const sounds = useSamplerSoundsStore()
/** A sound that failed (its track deleted) is not fetched again on every edit and play: it plays a built-in one. */
const loadSound = (url: string): Promise<AudioBuffer | null> => (sounds.status[url] === 'failed' ? Promise.resolve(null) : sounds.load(url))
const engine = useTimelineEngine({ buffer: (url) => sounds.buffer(url), load: loadSound })
const router = useRouter()
const { t, locale } = useI18n()

const buffers = ref<Map<string, AudioBuffer>>(new Map())
const loadingAudio = ref(true)
const pickerOpenForNewLane = ref(false)
const exportFormat = ref<'wav' | 'mp3' | 'stems' | 'dawproject'>('wav')
/** Stem export progress ("3/7"), shown on the export button. */
const exportProgress = ref('')
/** Which success note to show after an export: a mix downloaded and added to the library, or only downloaded. */
const exportedKind = ref<'library' | 'file' | 'daw' | 'noDownload'>('library')
/** A WAV or MP3 export also becomes a library track (on by default); remembered in this browser. */
const EXPORT_TO_LIBRARY_KEY = 'remiqora_editor_export_to_library'
function readExportToLibrary(): boolean {
  try {
    return localStorage.getItem(EXPORT_TO_LIBRARY_KEY) !== 'off'
  } catch {
    return true
  }
}
const exportToLibrary = ref(readExportToLibrary())
watch(exportToLibrary, (on) => {
  try {
    localStorage.setItem(EXPORT_TO_LIBRARY_KEY, on ? 'on' : 'off')
  } catch {
    // storage blocked: the choice lasts until the page is closed
  }
})
const exporting = ref(false)
const exportError = ref<string | null>(null)
const exportedOk = ref(false)
const showHelpModal = ref(false)
const showArrangerGuide = ref(false)
const showHotkeys = ref(false)
/** The AI part panel stays mounted once opened, so its jobs keep landing on lanes while it is hidden. */
const showAiPanel = ref(false)
const aiPanelMounted = ref(false)
/** The samples panel likewise: its results keep arriving while it is hidden. */
const showSfxPanel = ref(false)
const sfxPanelMounted = ref(false)
/** The mixer under the timeline folds away to give the tracks the height; remembered in this browser. */
const MIXER_KEY = 'remiqora_editor_mixer'
function readMixerOpen(): boolean {
  try {
    // folded until opened once: the tracks get the height on a first visit
    return localStorage.getItem(MIXER_KEY) === 'open'
  } catch {
    return false
  }
}
const mixerOpen = ref(readMixerOpen())
watch(mixerOpen, (open) => {
  try {
    localStorage.setItem(MIXER_KEY, open ? 'open' : 'closed')
  } catch {
    // storage blocked: the choice just is not remembered
  }
})

// ---- Splitting a lane into stems (Demucs) ----
// A lane whose clips all play one whole library track can be split: Demucs runs for that track (or its stems
// already exist), then the lane becomes four stem lanes with the same clips (editor store splitLaneIntoStems).
type LaneSplit = { trackId: number; status: 'queued' | 'running' | 'failed'; error: string | null }
const splits = reactive<Record<string, LaneSplit>>({})
const TRACK_AUDIO_URL = /^\/api\/tracks\/(\d+)\/audio$/
const STEM_LANES = [
  { name: 'vocals', colorId: 'pink' },
  { name: 'drums', colorId: 'orange' },
  { name: 'bass', colorId: 'blue' },
  { name: 'other', colorId: 'purple' },
] as const
const STEM_POLL_MS = 2000

/** The library track a lane plays as a whole, or null (stems, mixed sources, MIDI, empty lanes cannot be split). */
const features = useFeaturesStore()
function splittableTrackId(lane: { clips: Clip[]; kind?: Lane['kind'] }): number | null {
  // an instrument or drum lane plays notes, not a track
  if (isNoteLane(lane)) return null
  const first = lane.clips[0]
  if (!first?.sourceUrl || lane.clips.some((c) => c.sourceUrl !== first.sourceUrl || c.type === 'midi')) return null
  const m = TRACK_AUDIO_URL.exec(first.sourceUrl)
  return m ? Number(m[1]) : null
}

/** Splits it; the stem lanes' ids, or null when it was cancelled or failed (`splits` has the error). */
async function splitLane(laneId: string, shortNames = false): Promise<string[] | null> {
  const lane = store.project.lanes.find((l) => l.id === laneId)
  const trackId = lane ? splittableTrackId(lane) : null
  if (!lane || trackId == null || (splits[laneId] && splits[laneId].status !== 'failed')) return null
  const sourceUrl = lane.clips[0].sourceUrl as string
  splits[laneId] = { trackId, status: 'queued', error: null }
  // The reactive proxy, not the object written: that is what splits[laneId] gives back for the comparison below.
  const state = splits[laneId]
  // not once the page is left or another project is open: the stems stay in the library for the next time
  const session = store.session
  const stillWanted = () => splits[laneId] === state && !unmounted && session === store.session
  try {
    // Stems made earlier (also before a backend restart, when only the DB knows them) are used as they are;
    // Demucs runs only when there are none and no run is in flight.
    let s = await stemsApi.getSeparationStatus(trackId)
    if (s.status !== 'done' && s.status !== 'queued' && s.status !== 'running') s = await stemsApi.startSeparation(trackId)
    while (s.status === 'queued' || s.status === 'running') {
      if (!stillWanted()) return null
      state.status = s.status
      await new Promise((r) => setTimeout(r, STEM_POLL_MS))
      s = await stemsApi.getSeparationStatus(trackId)
    }
    if (!stillWanted()) return null
    // POST answers without the stem URLs; the status call carries them.
    if (s.status === 'done' && !s.stems) s = await stemsApi.getSeparationStatus(trackId)
    const urls = s.stems
    if (s.status !== 'done' || !urls) throw new Error(s.error || t('timeline.splitFailed'))
    const stems = STEM_LANES.filter((x) => urls[x.name]).map((x) => ({ label: t(`library.stems.${x.name}`), url: urls[x.name], colorId: x.colorId }))
    // Decoded first, so the new lanes appear with their waveforms at once.
    await Promise.all(stems.map(async (x) => {
      if (!buffers.value.has(x.url)) buffers.value.set(x.url, await decodeStem(x.url))
    }))
    if (!stillWanted()) return null
    const ids = store.splitLaneIntoStems(laneId, sourceUrl, stems, shortNames)
    delete splits[laneId]
    return ids
  } catch (e) {
    if (!stillWanted()) return null
    state.status = 'failed'
    state.error = e instanceof Error ? e.message : String(e)
    return null
  }
}

/** Cancels a running split (Demucs too), or dismisses a failed one. */
async function cancelSplit(laneId: string): Promise<void> {
  const state = splits[laneId]
  if (!state) return
  delete splits[laneId]
  if (state.status !== 'failed') {
    try {
      await stemsApi.cancelSeparation(state.trackId)
    } catch {
      // already finished: the result is simply not used
    }
  }
}

// ---- Docking: the AI arranger and the mixer sit above, beside or under the timeline ----
// Each panel is teleported into its dock target (#editor-dock-top / -right / -bottom), so moving it keeps its state.
const docks = reactive(loadDocks())
watch(docks, (d) => saveDocks(d), { deep: true })
/** A column beside the timeline needs width: below lg a panel docked right goes under the timeline. */
const wideScreen = ref(true)
let wideQuery: MediaQueryList | null = null
function onWideChange(): void {
  wideScreen.value = !!wideQuery?.matches
}
function placeOf(panel: DockPanel): DockSide {
  return docks[panel] === 'right' && !wideScreen.value ? 'bottom' : docks[panel]
}
const rightDockUsed = computed(() =>
  (aiPanelMounted.value && showAiPanel.value && placeOf('ai') === 'right')
  || (sfxPanelMounted.value && showSfxPanel.value && placeOf('sfx') === 'right')
  || (mixerOpen.value && placeOf('mixer') === 'right')
  || (rollPanelMounted.value && showRollPanel.value && placeOf('roll') === 'right'),
)

const workAreaEl = ref<HTMLElement | null>(null)
const draggingPanel = ref<DockPanel | null>(null)
const dropSide = ref<DockSide | null>(null)
/** The zones drawn while a panel is dragged; they match dockAt. */
const DROP_ZONES: { side: DockSide; style: Record<string, string> }[] = [
  { side: 'top', style: { left: '0', top: '0', width: `calc(${RIGHT_ZONE_START * 100}% - 6px)`, height: 'calc(50% - 4px)' } },
  { side: 'bottom', style: { left: '0', bottom: '0', width: `calc(${RIGHT_ZONE_START * 100}% - 6px)`, height: 'calc(50% - 4px)' } },
  { side: 'right', style: { right: '0', top: '0', width: `${(1 - RIGHT_ZONE_START) * 100}%`, height: '100%' } },
]
function sideUnder(e: PointerEvent): DockSide | null {
  return workAreaEl.value ? dockAt(workAreaEl.value.getBoundingClientRect(), e.clientX, e.clientY) : null
}
function onDockDragStart(panel: DockPanel, e: PointerEvent): void {
  draggingPanel.value = panel
  dropSide.value = sideUnder(e)
  document.body.style.cursor = 'grabbing'
  window.addEventListener('pointermove', onDockDragMove)
  window.addEventListener('pointerup', onDockDrop)
  window.addEventListener('keydown', onDockDragKey)
}
function onDockDragMove(e: PointerEvent): void {
  dropSide.value = sideUnder(e)
}
function onDockDrop(): void {
  if (draggingPanel.value && dropSide.value) docks[draggingPanel.value] = dropSide.value
  endDockDrag()
}
function onDockDragKey(e: KeyboardEvent): void {
  if (e.key === 'Escape') endDockDrag()
}
function endDockDrag(): void {
  draggingPanel.value = null
  dropSide.value = null
  document.body.style.cursor = ''
  window.removeEventListener('pointermove', onDockDragMove)
  window.removeEventListener('pointerup', onDockDrop)
  window.removeEventListener('keydown', onDockDragKey)
}
/** Under 1280 px a column beside the timeline would squeeze it: the AI arranger then lies over the tracks instead. */
const roomyScreen = ref(true)
let roomyQuery: MediaQueryList | null = null
function onRoomyChange(): void {
  roomyScreen.value = !!roomyQuery?.matches
}
onMounted(() => {
  wideQuery = window.matchMedia('(min-width: 1024px)')
  onWideChange()
  wideQuery.addEventListener('change', onWideChange)
  roomyQuery = window.matchMedia('(min-width: 1280px)')
  onRoomyChange()
  roomyQuery.addEventListener('change', onRoomyChange)
})
onBeforeUnmount(() => {
  wideQuery?.removeEventListener('change', onWideChange)
  roomyQuery?.removeEventListener('change', onRoomyChange)
  endDockDrag()
})
/** The right column lies over the timeline (not beside it) while the arranger is in it on a window under 1280 px. */
const rightDockOverlay = computed(() => !roomyScreen.value && aiPanelMounted.value && showAiPanel.value && placeOf('ai') === 'right')

const laneLevels = ref<{ peak: number; clipping: boolean; peakL: number; peakR: number }[]>([])
/** The level of a lane the meters have not measured yet: on load, and for lanes added since playback stopped. */
const SILENT_LEVEL = Object.freeze({ peak: 0, clipping: false, peakL: 0, peakR: 0 })
const masterLevel = ref<{ peak: number; clipping: boolean; peakL: number; peakR: number }>({ peak: 0, clipping: false, peakL: 0, peakR: 0 })
// Same sqrt curve the meter bars draw, as a whole percent for aria-valuenow.
const meterPercent = (peak: number) => Math.round(Math.min(100, Math.pow(peak, 0.5) * 100))

const timelineScrollEl = ref<HTMLElement | null>(null)

// ---- A lane just added: scrolled into the timeline's view (the page itself does not move) and marked for a moment ----
const flashLaneId = ref<string | null>(null)
let flashTimer: ReturnType<typeof setTimeout> | null = null
watch(() => [store.session, store.project.lanes.map((l) => l.id)] as const, ([session, ids], prev) => {
  // another project opened is not "a lane added", nor an undo that brings back many; a few new ids are
  const before = prev?.[0] === session ? prev[1] : null
  if (!before || ids.length <= before.length || ids.length - before.length > 4) return
  const old = new Set(before)
  const added = ids.filter((id) => !old.has(id))
  if (!added.length || added.length !== ids.length - before.length) return
  // an import adds note tracks while the user works: their view stays where it is
  if (fileImport.state.active && fileImport.state.stage === 'notes') return
  const id = added[added.length - 1]
  void nextTick(() => {
    const box = timelineScrollEl.value
    const row = box?.querySelector<HTMLElement>(`[data-lane-id="${CSS.escape(id)}"]`)
    if (!box || !row) return
    const top = row.getBoundingClientRect().top - box.getBoundingClientRect().top + box.scrollTop
    const ruler = 26
    if (top - ruler < box.scrollTop || top + row.offsetHeight > box.scrollTop + box.clientHeight) {
      box.scrollTo({ top: Math.max(0, top - ruler - 8), behavior: 'smooth' })
    }
    flashLaneId.value = id
    if (flashTimer) clearTimeout(flashTimer)
    flashTimer = setTimeout(() => { flashLaneId.value = null }, 1400)
  })
})
onBeforeUnmount(() => { if (flashTimer) clearTimeout(flashTimer) })

let rafId: number | null = null
let playStartCtxTime = 0
let playStartOffset = 0
/** While looping: context time the current pass ends (the next one is already queued there). */
let passEndCtxTime: number | null = null

/** The enabled loop region, if playback at `sec` runs inside it (i.e. before its end). */
function activeLoop(sec: number): { start: number; end: number } | null {
  const r = store.project.loopRegion
  return r?.enabled && r.end > r.start && sec < r.end ? r : null
}

function stopTicking(): void {
  if (rafId != null) cancelAnimationFrame(rafId)
  rafId = null
  laneLevels.value = store.project.lanes.map(() => ({ peak: 0, clipping: false, peakL: 0, peakR: 0 }))
  masterLevel.value = { peak: 0, clipping: false, peakL: 0, peakR: 0 }
}
function tick(): void {
  const ctx = getSharedAudioCtx()
  const prevSec = store.playheadSec
  const loop = store.project.loopRegion
  // Loop wrap: the next pass was scheduled to start exactly when this one ends,
  // so the clock just moves its reference to the loop start.
  if (passEndCtxTime != null && loop && ctx.currentTime >= passEndCtxTime) {
    const len = loop.end - loop.start
    if (ctx.currentTime >= passEndCtxTime + len) {
      // Stalled (hidden tab) past the queued pass too: start over from the loop start.
      seek(loop.start)
      rafId = requestAnimationFrame(tick)
      return
    }
    playStartOffset = loop.start
    playStartCtxTime = passEndCtxTime
    passEndCtxTime += len
    engine.queuePass(store.project, buffers.value, loop.start, loop.end, passEndCtxTime)
  }
  // Held at the start position until the scheduled audio actually begins.
  const currentTime = Math.max(playStartOffset, ctx.currentTime - playStartCtxTime + playStartOffset)

  // The transport ends at the project end even when no source is scheduled to
  // fire onended (empty project, playing past the last clip, every clip muted).
  // A loop that runs past the project end plays on to the loop end.
  if (currentTime >= store.totalDuration && !activeLoop(currentTime) && !recordingTake) {
    engine.stop()
    onEnded()
    return
  }

  store.playheadSec = currentTime
  followPlayhead(prevSec)
  laneLevels.value = store.project.lanes.map((_, i) => engine.getLaneLevel(i))
  masterLevel.value = engine.getMasterLevel()
  rafId = requestAnimationFrame(tick)
}
function startTicking(): void {
  stopTicking()
  rafId = requestAnimationFrame(tick)
}

function onEnded(): void {
  recordingTake = false
  store.playing = false
  store.playheadSec = store.totalDuration
  stopTicking()
}

/**
 * What the scheduled audio depends on (the clips, the lanes' sounds, the tempo), as text: lane volume, pan, mute and
 * effects are applied live and need no reschedule.
 */
function scheduleKeyOf(p: typeof store.project): string {
  return JSON.stringify([p.bpm, p.lanes.map((l) => [l.id, l.kind, l.sound, l.clips])])
}
/** The key of what is playing now. */
let scheduledKey = ''
let rescheduleTimer: ReturnType<typeof setTimeout> | null = null
/** While playing, an edit is heard: one reschedule (same transport clock) for a burst of edits. */
function requestReschedule(): void {
  if (!store.playing) return
  if (rescheduleTimer) clearTimeout(rescheduleTimer)
  rescheduleTimer = setTimeout(() => {
    rescheduleTimer = null
    if (store.playing) seek(store.playheadSec)
  }, 60)
}
// Every committed edit (move, trim, fade, cut, delete, duplicate, eraser, undo, redo, a new lane…) and every drag
// that ends commits a history step; the audio is rescheduled when what it plays changed.
watch(() => store.history[store.historyIndex], () => {
  if (store.playing && scheduleKeyOf(store.project) !== scheduledKey) requestReschedule()
})

/** (Re)starts the engine at `from` and pins the transport clock to the time the audio starts (not before `notBefore`, a context time). */
async function startEngine(from: number, notBefore = 0): Promise<void> {
  scheduledKey = scheduleKeyOf(store.project)
  playStartOffset = from
  playStartCtxTime = Infinity // tick holds the playhead at `from` until the engine answers
  passEndCtxTime = null
  const loop = activeLoop(from)
  // No end callback: the last *scheduled* clip can end before the project does
  // (a later clip muted or not soloed), so tick() alone decides the end.
  const startAt = await engine.play(store.project, buffers.value, from, () => {}, loop?.end, notBefore)
  if (startAt == null) return
  playStartCtxTime = startAt
  if (loop) {
    passEndCtxTime = startAt + (loop.end - from)
    engine.queuePass(store.project, buffers.value, loop.start, loop.end, passEndCtxTime)
  }
}

async function play(): Promise<void> {
  if (store.playing) return
  const from = store.playheadSec >= store.totalDuration && !activeLoop(store.playheadSec) ? 0 : store.playheadSec
  store.playing = true
  await startEngine(from)
  if (store.playing) startTicking()
}

// ---- metronome and recording from the piano roll ----
const METRONOME_KEY = 'remiqora_editor_metronome'
/** A recording runs: the transport plays on past the song's end (the clip grows) until Stop. */
let recordingTake = false
const metronomeOn = ref((() => { try { return localStorage.getItem(METRONOME_KEY) === 'on' } catch { return false } })())
engine.setMetronome(metronomeOn.value)
function toggleMetronome(): void {
  metronomeOn.value = !metronomeOn.value
  try { localStorage.setItem(METRONOME_KEY, metronomeOn.value ? 'on' : 'off') } catch { /* storage blocked */ }
  engine.setMetronome(metronomeOn.value)
  // heard (or silenced) at once: the passes are scheduled again from where the playhead is
  if (store.playing) seek(store.playheadSec)
}
/** The audio clock's lag behind what is heard (the output device and the browser's own buffer), in seconds. */
function outputLag(): number {
  const ctx = getSharedAudioCtx() as AudioContext
  const lag = (ctx.outputLatency || 0) + (ctx.baseLatency || 0)
  return Number.isFinite(lag) ? Math.max(0, Math.min(0.5, lag)) : 0
}
/** The timeline second being heard right now (for notes played live), or null when the transport stands. */
function transportSec(): number | null {
  if (!store.playing || !Number.isFinite(playStartCtxTime)) return null
  const now = getSharedAudioCtx().currentTime - outputLag()
  const loop = store.project.loopRegion
  if (passEndCtxTime != null && loop && now >= passEndCtxTime) return loop.start + (now - passEndCtxTime)
  return Math.max(0, now - playStartCtxTime + playStartOffset)
}
/** Record in the roll: a bar of clicks, then playback from the playhead (the roll writes what is played). */
async function recordWithCountIn(): Promise<void> {
  // already playing: start over from the playhead without `playing` going false (that would end the take at once)
  engine.stop()
  stopTicking()
  store.playing = true
  const ctx = getSharedAudioCtx()
  await ctx.resume()
  if (!store.playing) return
  recordingTake = true
  // from the playhead, even past the song's end: the recording makes the song longer
  const from = store.playheadSec
  const startsAt = engine.countIn(store.project.bpm || 120, ctx.currentTime + 0.1)
  store.playing = true
  await startEngine(from, startsAt)
  if (store.playing) startTicking()
}
/** A key held on the computer or a MIDI keyboard: the lane's sound until it is let go. */
function holdLaneNote(laneId: string, note: number, vel: number): (() => void) | null {
  const lane = store.project.lanes.find((l) => l.id === laneId)
  const voice = lane ? laneVoice(lane, (url) => sounds.buffer(url)) : null
  const out = voice ? engine.laneInput(store.project, laneId) : null
  if (!voice || !out) return null
  const ctx = getSharedAudioCtx()
  void ctx.resume()
  const when = ctx.currentTime + 0.005
  if (voice.kind === 'drums') {
    const pad = drumPadOf(note)
    if (pad != null) playHit(ctx, out, voice, pad, when, vel)
    return null
  }
  // held "for ever" (a minute); the release lets it go through the sound's own release
  const v = playNote(ctx, out, voice, note, when, 60, vel)
  if (!v) return null
  const release = voice.shaping?.release ?? 0.2
  return () => releaseVoice(ctx, v, release)
}

function pause(): void {
  recordingTake = false
  engine.stop()
  store.playing = false
  stopTicking()
}

function seek(value: number): void {
  store.playheadSec = value
  if (store.playing) void startEngine(value)
}

/** "Listen" on an AI part variant: play from the start of the range it was generated for. */
function playFrom(sec: number): void {
  seek(sec)
  if (!store.playing) void play()
}

function toggleAiPanel(): void {
  aiPanelMounted.value = true
  showAiPanel.value = !showAiPanel.value
}
function toggleSfxPanel(): void {
  sfxPanelMounted.value = true
  showSfxPanel.value = !showSfxPanel.value
}

// ---- Instrument and drum lanes: note clips, their piano roll, their sounds ----
/** The piano roll panel; it shows the note clip `rollClipId` (looked up by id, so an undo does not strand it). */
const showRollPanel = ref(false)
const rollPanelMounted = ref(false)
const rollClipId = ref<string | null>(null)
function noteClipLane(clipId: string): Lane | null {
  return store.project.lanes.find((l) => isNoteLane(l) && l.clips.some((c) => c.id === clipId && c.type === 'midi')) ?? null
}
function openRoll(clipId: string): void {
  const lane = noteClipLane(clipId)
  // a frozen lane's notes wait for "Unfreeze"
  if (!lane || lane.frozen) return
  rollClipId.value = clipId
  rollPanelMounted.value = true
  showRollPanel.value = true
  store.selectedClipId = clipId
  store.selectedLaneId = lane.id
}
// while the roll is open it follows the selected note clip
watch(() => store.selectedClipId, (id) => {
  if (id && showRollPanel.value && noteClipLane(id)) rollClipId.value = id
})
// ---- One panel under the timeline at a time: Notes, Mixer, Samples share the bottom dock as tabs ----
// Opening one of them there puts the other two away (they keep their state); a panel docked above, to the right or
// moved elsewhere is not affected. The tracks keep their height.
type BottomTab = 'roll' | 'mixer' | 'sfx'
const BOTTOM_TABS: BottomTab[] = ['roll', 'mixer', 'sfx']
function tabShown(p: BottomTab): boolean {
  return p === 'roll' ? rollPanelMounted.value && showRollPanel.value : p === 'mixer' ? mixerOpen.value : sfxPanelMounted.value && showSfxPanel.value
}
function showTab(p: BottomTab, on: boolean): void {
  if (p === 'roll') { if (on) rollPanelMounted.value = true; showRollPanel.value = on }
  else if (p === 'mixer') mixerOpen.value = on
  else { if (on) sfxPanelMounted.value = true; showSfxPanel.value = on }
}
/** The tabs of the bottom dock: the panels that are docked there. */
const bottomTabs = computed(() => BOTTOM_TABS.filter((p) => placeOf(p) === 'bottom'))
const bottomActive = computed(() => bottomTabs.value.find(tabShown) ?? null)
// With the notes open under the tracks, the tracks take only the height their lanes need (about three lanes at
// least, less on a short window) and the piano roll gets the rest.
const timelineSize = computed(() => {
  const lanes = store.project.lanes.length
  const height = (n: number) => 26 + n * laneHeight.value + 12
  if (bottomActive.value !== 'roll') return { minHeight: `min(${height(3)}px, 30svh)`, flexShrink: 0 }
  return { minHeight: `min(${height(Math.min(3, Math.max(1, lanes)))}px, 24svh)`, maxHeight: `${height(Math.max(1, lanes)) + 20}px`, flexShrink: 0 }
})
for (const p of BOTTOM_TABS) {
  // opened (or moved) under the timeline: the others there are put away
  watch(() => tabShown(p) && placeOf(p) === 'bottom', (now) => {
    if (!now) return
    for (const q of BOTTOM_TABS) if (q !== p && placeOf(q) === 'bottom' && tabShown(q)) showTab(q, false)
  })
}
function pickTab(p: BottomTab): void {
  showTab(p, true)
}

/** A new note clip on an instrument or drum lane, at the bar under `time` (the playhead when null), opened in the roll. */
function newNoteClipOn(laneId: string, time: number | null): void {
  const lane = store.project.lanes.find((l) => l.id === laneId)
  if (!lane || !isNoteLane(lane) || lane.frozen) return
  const bpm = store.project.bpm || 120
  const bar = barSecAt(bpm)
  const at = time ?? store.playheadSec
  const clip = newNoteClip(Math.floor(at / bar + 1e-6) * bar, NEW_CLIP_BARS, bpm, lane.name)
  store.addClip(lane.id, clip)
  openRoll(clip.id)
}
/** Notes or a sound changed: while playing, reschedule (debounced by the roll) so the change is heard. */
function noteEdited(): void {
  requestReschedule()
}
function setLaneSoundFrom(laneId: string, sound: InstrumentSound | DrumSound): void {
  const lane = store.project.lanes.find((l) => l.id === laneId)
  if (!lane || !isNoteLane(lane)) return
  store.setLaneSound(laneId, withSound(lane.sound ?? newLaneSound(lane.kind as NoteLaneKind), sound), true, soundName(sound, t))
  noteEdited()
}
/** The lane's sound comes from a library track that is in the trash (it still plays until the trash forgets it). */
function laneSoundTrashed(lane: Lane): boolean {
  const id = isNoteLane(lane) ? trackIdOf(laneSoundUrl(lane.sound) ?? undefined) : null
  return id != null && trashed.value.has(id)
}
/** The lane's sample could not be loaded (deleted track): its header says so, and a built-in sound plays. */
function laneSoundMissing(lane: Lane): boolean {
  const url = isNoteLane(lane) ? laneSoundUrl(lane.sound) : null
  return !!url && sounds.status[url] === 'failed'
}
/** A note through the lane's own channel, with its sound (a key or a drawn note in the roll). */
function auditionLane(laneId: string, note: number, vel: number): void {
  const lane = store.project.lanes.find((l) => l.id === laneId)
  const voice = lane ? laneVoice(lane, (url) => sounds.buffer(url)) : null
  const out = voice ? engine.laneInput(store.project, laneId) : null
  if (!voice || !out) return
  const ctx = getSharedAudioCtx()
  void ctx.resume()
  const when = ctx.currentTime + 0.01
  if (voice.kind === 'drums') {
    const pad = drumPadOf(note)
    if (pad != null) playHit(ctx, out, voice, pad, when, vel)
  } else playNote(ctx, out, voice, note, when, 0.4, vel)
}

// ---- Freezing an instrument or drum lane to audio ----
// The lane's notes are rendered dry (its strip's volume, pan and effects stay live on the lane and act on the audio as
// they did on the notes), saved as a library track (kept out of the pickers) and played as one audio clip; the note
// clips are kept on the lane for "Unfreeze". Nothing changes on the lane until the upload has succeeded.
type LaneFreeze = { status: 'running' | 'failed'; error: string | null }
const freezes = reactive<Record<string, LaneFreeze>>({})
/** What a lane's render depends on: an edit of it while the render runs makes the result stale. */
const laneRenderKey = (lane: Lane): string => JSON.stringify([lane.clips, lane.sound, store.project.bpm])
async function freezeLane(laneId: string): Promise<void> {
  const lane = store.project.lanes.find((l) => l.id === laneId)
  if (!lane || !isNoteLane(lane) || lane.frozen || freezes[laneId]?.status === 'running') return
  if (!freezeSpan(lane, store.project.bpm)) {
    freezes[laneId] = { status: 'failed', error: t('sampler.editor.freeze.empty') }
    return
  }
  if (laneSoundMissing(lane)) {
    freezes[laneId] = { status: 'failed', error: t('sampler.editor.freeze.soundMissing') }
    return
  }
  const session = store.session
  const key = laneRenderKey(lane)
  freezes[laneId] = { status: 'running', error: null }
  // the reactive proxy (what freezes[laneId] gives back), for the comparisons below
  const state = freezes[laneId]
  const stillWanted = () => session === store.session && freezes[laneId] === state
  try {
    const out = await renderLaneAlone(store.project, laneId, buffers.value, engine.render, { dry: true })
    if (!out) throw new Error(t('sampler.editor.freeze.empty'))
    const name = store.projectName.trim() || t('editor.exportUntitled')
    const saved = await tracksApi.saveTrack(
      { model: 'editor', title: `${name} · ${lane.name}`, lyrics: '', duration_ms: Math.round(out.buffer.duration * 1000), params: { frozen_lane: true, project_id: store.projectId } },
      encodeWav(out.buffer),
      'wav',
    )
    if (!stillWanted()) return
    const now = store.project.lanes.find((l) => l.id === laneId)
    if (!now || now.frozen || laneRenderKey(now) !== key) {
      // edited while it rendered: the file does not match the lane any more
      void tracksApi.deleteTrack(saved.id).catch(() => {})
      throw new Error(t('sampler.editor.freeze.changed'))
    }
    buffers.value.set(saved.audio_url, out.buffer)
    const bpm = store.project.bpm || 120
    store.freezeLane(laneId, {
      id: crypto.randomUUID(), type: 'audio', sourceUrl: saved.audio_url, sourceLabel: t('sampler.editor.freeze.clipLabel', { name: now.name }),
      timelineStart: out.start, trimStart: 0, trimEnd: out.buffer.duration,
      // it follows a tempo change as the notes would (stretched)
      warpEnabled: true, originalBpm: bpm,
    })
    delete freezes[laneId]
  } catch (e) {
    if (!stillWanted()) return
    state.status = 'failed'
    state.error = t('sampler.editor.freeze.failed', { error: e instanceof Error ? e.message : String(e) })
  }
}
function dismissFreeze(laneId: string): void {
  if (freezes[laneId]?.status === 'failed') delete freezes[laneId]
}
function unfreezeLane(laneId: string): void {
  delete freezes[laneId]
  store.unfreezeLane(laneId)
}

// ---- The "Add track" menu: audio from the library, an instrument or drum lane, notes from Notes or a MIDI file ----
const addMenuOpen = ref(false)
const addMenuBtn = ref<HTMLElement | null>(null)
function toggleAddMenu(): void {
  addMenuOpen.value = !addMenuOpen.value
}
/**
 * Nothing made yet: no clip anywhere and only the lanes a new project starts with (plain, unnamed audio lanes). An
 * added instrument or drum lane, or a renamed one, already is a start: the hint goes.
 */
const projectEmpty = computed(() => {
  // "Track {n}" in the UI's language, as a pattern
  const [pre, post] = t('storeErrors.defaultLane', { n: '\u0000' }).split('\u0000')
  const esc = (x: string): string => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  const plain = new RegExp(`^${esc(pre ?? '')}\\d+${esc(post ?? '')}$`)
  return store.project.lanes.every((l) => !l.clips.length && !isNoteLane(l) && plain.test(l.name))
})
const midiInput = ref<HTMLInputElement | null>(null)
function addNoteLane(kind: NoteLaneKind): void {
  addMenuOpen.value = false
  const lane = store.addNoteLane(kind, t(kind === 'drums' ? 'sampler.track.drums' : 'sampler.track.instrument'))
  store.selectedLaneId = lane.id
  store.selectedClipId = null
}
/**
 * A Sampler project's tracks as new lanes, in one undo step. An empty Editor project takes its tempo; otherwise
 * the notes are counted at the project's tempo and start at the playhead's bar.
 */
function placeLanes(p: SamplerProject, emptyText: string): void {
  const empty = store.project.lanes.every((l) => !l.clips.length)
  // no undo step of its own: insertLanes records the tempo with the lanes
  if (empty) store.project.bpm = Math.max(20, Math.min(999, Math.round(p.tempo)))
  const bpm = store.project.bpm || 120
  const bar = barSecAt(bpm)
  const specs = projectToNoteLanes(p, bpm, empty ? 0 : Math.floor(store.playheadSec / bar + 1e-6) * bar)
  if (!specs.length) {
    store.error = emptyText
    return
  }
  store.error = null
  store.insertLanes(specs)
  if (empty) setTimeout(fitZoom, 50)
}
const scoreWorkspace = useScoreWorkspace()
/** There are notes on Create to bring in. */
const hasNotes = computed(() => !!scoreWorkspace.formAbc.trim())
function importNotes(): void {
  addMenuOpen.value = false
  const abc = scoreWorkspace.formAbc
  if (!abc.trim()) {
    store.error = t('sampler.project.notesEmpty')
    return
  }
  const p = projectFromScore(abcToScore(abc).score, { melody: t('sampler.track.melody'), instrument: t('sampler.track.instrument'), chords: t('sampler.track.chords') })
  placeLanes(p, t('sampler.project.notesEmpty'))
}
function importMidi(): void {
  addMenuOpen.value = false
  midiInput.value?.click()
}
async function onMidiFile(e: Event): Promise<void> {
  const input = e.target as HTMLInputElement
  const file = input.files?.[0]
  input.value = ''
  if (file) await takeMidi(file)
}
const isMidiFile = (file: File): boolean => /\.midi?$/i.test(file.name) || /midi/i.test(file.type)
/** A MIDI file's parts as new lanes, however it came: the menu, the empty project, a drop. */
async function takeMidi(file: File): Promise<void> {
  const session = store.session
  try {
    const info = readMidiFile(await file.arrayBuffer())
    // another project was opened while the file was read: it is not for that one
    if (session !== store.session) return
    if (!info.notes.length) {
      store.error = t('sampler.project.midiEmpty')
      return
    }
    const p = projectFromMidi(info, { drums: t('sampler.track.drums'), channel: (n) => t('sampler.track.channel', { n }) }, file.name.replace(/\.midi?$/i, ''))
    placeLanes(p, t('sampler.project.midiEmpty'))
  } catch (err) {
    if (session === store.session) store.error = t('sampler.project.midiFailed', { error: err instanceof Error ? err.message : String(err) })
  }
}

// ---- The ways to start an empty project (EmptyStart) ----
/** A chosen or dropped file: MIDI goes onto tracks at once, for audio the user is asked what to do with it. */
function takeFile(file: File): void {
  if (isMidiFile(file)) void takeMidi(file)
  else fileImport.ask(file)
}
const fileInput = ref<HTMLInputElement | null>(null)
function onFileChosen(e: Event): void {
  const input = e.target as HTMLInputElement
  const file = input.files?.[0]
  input.value = ''
  if (file) takeFile(file)
}
/** An instrument or drum track with an empty clip, its notes open at once: there is something to write in. */
function startWithNotes(kind: NoteLaneKind): void {
  const name = t(kind === 'drums' ? 'sampler.track.drums' : 'sampler.track.instrument')
  const clip = newNoteClip(0, NEW_CLIP_BARS, store.project.bpm || 120, name)
  store.insertLanes([{ name, autoName: true, kind, clips: [clip] }])
  store.error = null
  setTimeout(fitZoom, 50)
  openRoll(clip.id)
}

let loopDragMode: 'start' | 'end' | 'move' | null = null
let loopDragStartX = 0
let loopDragStartVal = 0
let loopDragStartKey = ''

function loopKey(): string {
  const r = store.project.loopRegion
  return r ? `${r.enabled}:${r.start}:${r.end}` : ''
}

// Loop passes are scheduled ahead, so a loop change during playback reschedules.
// A drag reschedules once on release: rescheduling on every pointermove would
// keep restarting the audio before it can start.
watch(loopKey, () => {
  if (!loopDragMode) requestReschedule()
})

function onLoopPointerDown(mode: 'start' | 'end' | 'move', evt: PointerEvent) {
  evt.stopPropagation()
  if (!store.project.loopRegion) return
  loopDragMode = mode
  loopDragStartKey = loopKey()
  loopDragStartX = evt.clientX
  if (mode === 'start') loopDragStartVal = store.project.loopRegion.start
  if (mode === 'end') loopDragStartVal = store.project.loopRegion.end
  if (mode === 'move') loopDragStartVal = store.project.loopRegion.start
  
  window.addEventListener('pointermove', onLoopPointerMove)
  window.addEventListener('pointerup', onLoopPointerUp)
}

function onLoopPointerMove(evt: PointerEvent) {
  if (!loopDragMode || !store.project.loopRegion) return
  const deltaX = evt.clientX - loopDragStartX
  const deltaSec = deltaX / store.project.pxPerSecond
  
  let newVal = Math.max(0, loopDragStartVal + deltaSec)
  // the magnet (Alt inverts it, as on clips) puts the loop's edges on the grid
  if (store.project.snapEnabled !== evt.altKey && gridStepSec.value > 0) newVal = Math.round(newVal / gridStepSec.value) * gridStepSec.value

  if (loopDragMode === 'start') {
    store.setLoopRegion(Math.min(newVal, store.project.loopRegion.end - 0.1), store.project.loopRegion.end)
  } else if (loopDragMode === 'end') {
    store.setLoopRegion(store.project.loopRegion.start, Math.max(store.project.loopRegion.start + 0.1, newVal))
  } else if (loopDragMode === 'move') {
    const duration = store.project.loopRegion.end - store.project.loopRegion.start
    store.setLoopRegion(newVal, newVal + duration)
  }
}

/** Keyboard counterpart of dragging a loop edge: arrows move it by the grid step (snapped when snapping is on), Alt = 0.01 s, Shift = 4x. */
function onLoopKeydown(edge: 'start' | 'end', e: KeyboardEvent) {
  if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return
  if (e.ctrlKey || e.metaKey) return
  const r = store.project.loopRegion
  if (!r) return
  e.preventDefault()
  e.stopPropagation()
  const dir = e.key === 'ArrowLeft' ? -1 : 1
  const grid = gridStepSec.value
  const snapped = store.project.snapEnabled && !e.altKey
  const step = (e.altKey ? 0.01 : grid) * (e.shiftKey ? 4 : 1)
  let value = (edge === 'start' ? r.start : r.end) + dir * step
  if (snapped) value = Math.round(value / grid) * grid
  if (edge === 'start') store.setLoopRegion(Math.min(Math.max(0, value), r.end - 0.1), r.end)
  else store.setLoopRegion(r.start, Math.max(r.start + 0.1, value))
  store.snapshot()
}

function onLoopPointerUp() {
  loopDragMode = null
  window.removeEventListener('pointermove', onLoopPointerMove)
  window.removeEventListener('pointerup', onLoopPointerUp)
  if (loopKey() !== loopDragStartKey) requestReschedule()
  store.snapshot()
}

const timelineWidthPx = computed(() => Math.max(400, (store.totalDuration + 10) * store.project.pxPerSecond))

/** What the ruler and the grid count: seconds or bars and beats of the project tempo (4/4). Remembered in this browser. */
type RulerMode = 'time' | 'bars'
const RULER_KEY = 'remiqora_editor_ruler'
function readRulerMode(): RulerMode {
  try {
    return localStorage.getItem(RULER_KEY) === 'time' ? 'time' : 'bars'
  } catch {
    return 'bars'
  }
}
const rulerMode = ref<RulerMode>(readRulerMode())
function toggleRulerMode(): void {
  rulerMode.value = rulerMode.value === 'bars' ? 'time' : 'bars'
  try {
    localStorage.setItem(RULER_KEY, rulerMode.value)
  } catch {
    // Private mode: the choice lasts until the page is closed.
  }
}

/** The pointer tool on clips: V moves and trims, C cuts at the click, E erases the dragged range. */
const tool = ref<EditorTool>('select')
const TOOLS = [
  { id: 'select', icon: CursorIcon, key: 'V' },
  { id: 'knife', icon: KnifeIcon, key: 'C' },
  { id: 'eraser', icon: EraserIcon, key: 'E' },
] as const

function onCutClip(p: { clipId: string; time: number }): void {
  if (store.splitClip(p.clipId, p.time)) store.commitSnapshot()
}

/** Track height (vertical zoom), the same for every track. Remembered in this browser. */
const LANE_HEIGHT_KEY = 'remiqora_editor_lane_height'
const LANE_HEIGHT_MIN = 64
const LANE_HEIGHT_MAX = 280
function clampLaneHeight(px: number): number {
  return Math.max(LANE_HEIGHT_MIN, Math.min(LANE_HEIGHT_MAX, Math.round(px)))
}
function readLaneHeight(): number {
  try {
    const stored = Number(localStorage.getItem(LANE_HEIGHT_KEY))
    return stored ? clampLaneHeight(stored) : 80
  } catch {
    return 80
  }
}
const laneHeight = ref(readLaneHeight())
function setLaneHeight(px: number): void {
  laneHeight.value = clampLaneHeight(px)
  try {
    localStorage.setItem(LANE_HEIGHT_KEY, String(laneHeight.value))
  } catch {
    // Private mode: the height lasts until the page is closed.
  }
}

const barSec = computed(() => (60 / (store.project.bpm || 120)) * 4)

/** Distance between labelled ruler marks, in seconds; the lanes draw a stronger grid line there. */
const rulerStepSec = computed(() => {
  const pps = store.project.pxPerSecond
  if (rulerMode.value === 'bars') {
    // The smallest power-of-two count of bars whose labels do not crowd.
    let bars = 1
    while (bars * barSec.value * pps < 56 && bars < 1024) bars *= 2
    return bars * barSec.value
  }
  return pps < 20 ? 10 : pps < 60 ? 5 : 1
})

const rulerMarks = computed<{ t: number; label: string }[]>(() => {
  const step = rulerStepSec.value
  const maxT = timelineWidthPx.value / store.project.pxPerSecond
  const marks: { t: number; label: string }[] = []
  for (let i = 0; i * step <= maxT; i++) {
    const t = i * step
    marks.push({ t, label: rulerMode.value === 'bars' ? String(Math.round(t / barSec.value) + 1) : formatTime(t) })
  }
  return marks
})

const selectedLane = computed(() => {
  if (store.selectedLaneId) {
    return store.project.lanes.find(l => l.id === store.selectedLaneId)
  }
  if (store.selectedClipId) {
    return store.project.lanes.find(l => l.clips.some(c => c.id === store.selectedClipId))
  }
  return null
})

const selectedLaneLevel = computed(() => {
  if (!selectedLane.value) return { peak: 0, clipping: false }
  const idx = store.project.lanes.findIndex(l => l.id === selectedLane.value!.id)
  return laneLevels.value[idx] || { peak: 0, clipping: false }
})

/** The step clips snap to (the magnet's resolution, or one that follows the zoom). */
const gridStepSec = computed(() => snapStepSec({
  resolution: store.project.snapResolution, rulerMode: rulerMode.value, pxPerSecond: store.project.pxPerSecond, bpm: store.project.bpm,
}))
/** The step the grid lines are drawn at: the snap step, thinned out when the lines would crowd. */
const gridLineStepSec = computed(() => gridLineStep(gridStepSec.value, store.project.pxPerSecond))
const SNAP_RES_OPTIONS = SNAP_RESOLUTIONS
/** The magnet's resolution picked next to it. */
function onSnapResolution(e: Event): void {
  const v = (e.target as HTMLSelectElement).value as SnapResolution
  if (SNAP_RESOLUTIONS.includes(v)) store.setSnapResolution(v)
}

// Track header (w-56) plus the ml-3 gap before time 0 on the ruler and lanes.
const TIMELINE_ORIGIN_PX = 236

/** Scrolls the timeline so the playhead is on screen, a third of the way in. */
function revealPlayhead(): void {
  const el = timelineScrollEl.value
  if (!el) return
  const x = TIMELINE_ORIGIN_PX + store.playheadSec * store.project.pxPerSecond
  const viewStart = el.scrollLeft + TIMELINE_ORIGIN_PX
  const viewEnd = el.scrollLeft + el.clientWidth
  if (x < viewStart + 16 || x > viewEnd - 16) {
    el.scrollLeft = Math.max(0, x - TIMELINE_ORIGIN_PX - (el.clientWidth - TIMELINE_ORIGIN_PX) / 3)
  }
}

/** During playback: when the playhead leaves the view, turn the page so it
 * is back near the left edge. Only if it was on screen a frame ago, so
 * scrolling away to look at another part of the song is not undone. Paging
 * (rather than scrolling every frame) keeps repaints to one per screen. */
function followPlayhead(prevSec: number): void {
  const el = timelineScrollEl.value
  if (!el) return
  const pps = store.project.pxPerSecond
  const viewStart = el.scrollLeft
  const viewEnd = el.scrollLeft + el.clientWidth - TIMELINE_ORIGIN_PX
  const inView = (x: number) => x >= viewStart && x <= viewEnd
  const x = store.playheadSec * pps
  if (inView(prevSec * pps) && !inView(x)) el.scrollLeft = Math.max(0, x - 24)
}

/** Zooms by `factor` keeping the playhead at the same place on screen. */
function zoomAroundPlayhead(factor: number): void {
  const el = timelineScrollEl.value
  const screenX = store.playheadSec * store.project.pxPerSecond - (el?.scrollLeft ?? 0)
  store.setZoom(store.project.pxPerSecond * factor)
  void nextTick(() => {
    if (!el) return
    el.scrollLeft = Math.max(0, store.playheadSec * store.project.pxPerSecond - screenX)
    revealPlayhead()
  })
}

function onRulerClick(evt: MouseEvent): void {
  const rect = (evt.currentTarget as HTMLElement).getBoundingClientRect()
  const x = evt.clientX - rect.left
  seek(Math.max(0, x / store.project.pxPerSecond))
}

const snapCandidates = computed<number[]>(() => {
  const edges = [0]
  for (const lane of store.project.lanes) {
    for (const clip of lane.clips) {
      edges.push(clip.timelineStart, clip.timelineStart + clipDuration(clip, store.project.bpm))
    }
  }
  return edges
})

const masterAsChannel = computed<ChannelSettings>({
  get: () => ({ ...store.project.master, pan: 0, muted: false, solo: false }),
  set: (v) => {
    const { pan: _pan, muted: _muted, solo: _solo, ...rest } = v
    // Live value; the strip's commit event records the undo step on release.
    store.updateMasterSettings(rest, false)
  },
})

function formatTime(sec: number): string {
  if (!Number.isFinite(sec) || sec < 0) return '0:00'
  const m = Math.floor(sec / 60)
  const s = Math.floor(sec % 60)
  return `${m}:${String(s).padStart(2, '0')}`
}

function onAddLaneClick(): void {
  pickerOpenForNewLane.value = true
}

/**
 * The project's tempo from the first track put in an empty project (no clips yet): its known tempo, else the
 * detected one. No undo step of its own: the caller's step records it with the track.
 */
function takeTempoIfEmpty(bpm: number | null | undefined): boolean {
  if (!bpm || store.project.lanes.some((l) => l.clips.length)) return false
  store.project.bpm = Math.max(20, Math.min(999, Math.round(bpm)))
  return true
}

async function onPickForNewLane(payload: { sourceUrl: string; sourceLabel: string; asStems?: boolean; bpm?: number | null }): Promise<void> {
  pickerOpenForNewLane.value = false
  // another project opened while the audio was decoded: the track is not for that one
  const session = store.session
  let buffer = buffers.value.get(payload.sourceUrl)
  if (!buffer) {
    try {
      buffer = await decodeStem(payload.sourceUrl)
    } catch (e) {
      // The library entry's file is gone or does not decode: say so instead
      // of the click silently doing nothing.
      if (session === store.session) store.error = e instanceof Error ? e.message : String(e)
      return
    }
    if (session !== store.session) return
    buffers.value.set(payload.sourceUrl, buffer)
  }
  // the track's own tempo when the library knows it, else the detector's
  const bpm = payload.bpm || await detectBpm(buffer)
  if (session !== store.session) return
  store.error = null

  const clip: Clip = {
    id: crypto.randomUUID(),
    sourceUrl: payload.sourceUrl,
    sourceLabel: payload.sourceLabel,
    timelineStart: 0,
    trimStart: 0,
    trimEnd: buffer.duration,
    originalBpm: bpm || store.project.bpm || 120,
  }
  // the lane with its clip (and an empty project's new tempo): one undo step
  const firstTrack = takeTempoIfEmpty(bpm)
  const [laneId] = store.insertLanes([{ name: payload.sourceLabel, clips: [clip] }])
  store.selectedLaneId = laneId
  store.selectedClipId = null
  if (firstTrack) setTimeout(fitZoom, 50)
  // "As stems": the same split as the lane's own button (instant when the stems exist, Demucs otherwise).
  if (payload.asStems) void splitLane(laneId)
}

// ---- The safety net: a local copy of unsaved changes ----
// While the project has unsaved changes a copy is kept in this browser (at most every 10 s, and when the page is
// closed); a save or a deliberate discard removes it. Opening the project with a newer copy offers it back.
const RECOVERY_PREFIX = 'remiqora_editor_recovery_'
const RECOVERY_EVERY_MS = 10_000
const recoveryKey = (id: number | null) => RECOVERY_PREFIX + (id ?? 'new')
/** A copy found on opening, offered in a quiet bar until restored or discarded. */
const recoveryOffer = ref<RecoveryCopy | null>(null)
/** Where the offered copy is stored: a key of its own (the project's key is for the changes made from now on), or the
 *  project's key when the browser's storage had no room to move it. */
let recoveryOfferKey: string | null = null
/** A project's copies set aside, each kept until the user answers the bar or saves past it. */
const asidePrefix = (id: number | null): string => `${recoveryKey(id)}-`
/** The project's newest copy set aside, with its key. */
function newestAside(id: number | null): { key: string; copy: RecoveryCopy } | null {
  let best: { key: string; copy: RecoveryCopy } | null = null
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i)
      if (!key?.startsWith(asidePrefix(id))) continue
      const copy = readRecovery(localStorage.getItem(key))
      if (copy && (!best || copy.at > best.copy.at)) best = { key, copy }
    }
  } catch { /* storage blocked */ }
  return best
}
/** Removes the project's copies set aside except `keep`. */
function dropOtherAside(id: number | null, keep: string | null): void {
  try {
    const old: string[] = []
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i)
      if (key?.startsWith(asidePrefix(id)) && key !== keep) old.push(key)
    }
    for (const key of old) localStorage.removeItem(key)
  } catch { /* storage blocked */ }
}
function removeKey(key: string | null): void {
  if (!key) return
  try { localStorage.removeItem(key) } catch { /* storage blocked */ }
}
const recoveryTime = computed(() => {
  const at = recoveryOffer.value?.at
  return at ? new Date(at).toLocaleString(locale.value, { dateStyle: 'short', timeStyle: 'short' }) : ''
})
let recoveryTimer: ReturnType<typeof setTimeout> | null = null
let lastRecoveryWrite = 0
/** The copy offered still stands under the project's own key: neither written over nor removed unanswered. */
const ownKeyOffered = (id: number | null): boolean => !!recoveryOffer.value && recoveryOfferKey === recoveryKey(id)
function removeRecovery(id: number | null): void {
  if (ownKeyOffered(id)) return
  try {
    localStorage.removeItem(recoveryKey(id))
  } catch {
    // storage blocked: nothing was kept either
  }
}
/** When this browser last saved the project: a copy of unsaved changes older than that is never offered. */
const SAVED_AT_PREFIX = 'remiqora_editor_saved_'
function readSavedAt(id: number | null): number {
  if (id == null) return 0
  try { return Number(localStorage.getItem(SAVED_AT_PREFIX + id)) || 0 } catch { return 0 }
}
function writeSavedAt(id: number | null): void {
  if (id == null) return
  try { localStorage.setItem(SAVED_AT_PREFIX + id, String(Date.now())) } catch { /* storage blocked */ }
}
function writeRecovery(): void {
  if (recoveryTimer) clearTimeout(recoveryTimer)
  recoveryTimer = null
  // not over a found copy that waits for an answer, and not before the project is open
  if (!store.dirty || ownKeyOffered(store.projectId) || loadingAudio.value || store.loading || store.saving) return
  lastRecoveryWrite = Date.now()
  // too big for the browser's storage (over ~2 MB): skipped without a word
  const text = recoveryText({ at: lastRecoveryWrite, name: store.projectName, project: store.project })
  try {
    if (text) localStorage.setItem(recoveryKey(store.projectId), text)
    else localStorage.removeItem(recoveryKey(store.projectId))
  } catch {
    // storage full or blocked: no copy this time
  }
}
function scheduleRecovery(): void {
  if (!store.dirty || recoveryTimer) return
  recoveryTimer = setTimeout(writeRecovery, Math.max(0, RECOVERY_EVERY_MS - (Date.now() - lastRecoveryWrite)))
}
watch(() => [store.dirty, store.history[store.historyIndex], store.projectName], scheduleRecovery)
/** After a project opened: a newer copy of unsaved changes is offered back; an older or identical one is dropped. */
function checkRecovery(): void {
  recoveryOffer.value = null
  recoveryOfferKey = null
  let copy: RecoveryCopy | null = null
  let key = recoveryKey(store.projectId)
  try {
    copy = readRecovery(localStorage.getItem(key))
  } catch {
    return
  }
  // an earlier copy, set aside unanswered, is offered when there is no other
  if (!copy) {
    const aside = newestAside(store.projectId)
    if (aside) ({ key, copy } = aside)
  }
  if (!copy) return
  const same = JSON.stringify({ ...copy.project, pxPerSecond: undefined }) === JSON.stringify({ ...JSON.parse(store.serialized()), pxPerSecond: undefined })
  // never older than the last save made here (the server's clock may differ from this one)
  const savedHere = readSavedAt(store.projectId)
  if (same || !recoveryIsNewer(copy, store.serverUpdatedAt) || copy.at <= savedHere) {
    removeKey(key)
    return
  }
  recoveryOfferKey = key
  if (key === recoveryKey(store.projectId)) {
    // out of the way of this session's own copies; moved, not doubled: two may not fit in the browser's storage
    const aside = `${asidePrefix(store.projectId)}${copy.at}`
    try {
      const text = localStorage.getItem(key) as string
      localStorage.removeItem(key)
      try {
        localStorage.setItem(aside, text)
        recoveryOfferKey = aside
      } catch {
        localStorage.setItem(key, text)
      }
    } catch { /* storage blocked: the copy stays in the bar */ }
  }
  // only the copy offered is kept aside: older ones of the project would fill the browser's storage
  dropOtherAside(store.projectId, recoveryOfferKey)
  recoveryOffer.value = copy
}
function restoreRecovery(): void {
  const copy = recoveryOffer.value
  recoveryOffer.value = null
  if (!copy) return
  // a copy set aside is used up now (the project's own copy is written under its key from here on)
  if (recoveryOfferKey !== recoveryKey(store.projectId)) removeKey(recoveryOfferKey)
  recoveryOfferKey = null
  store.restoreRecovery(copy.project, copy.name)
  setTimeout(fitZoom, 50)
}
function discardRecovery(): void {
  recoveryOffer.value = null
  removeKey(recoveryOfferKey ?? recoveryKey(store.projectId))
  recoveryOfferKey = null
}

let unmounted = false
// Set when Save on a new project is about to rewrite the URL from /editor/new
// to /editor/<id>: that is the same project, so the id watcher must not reload
// it (which would re-decode every source and wipe the undo history). Holds the
// id so it can only skip that exact route, and only while the store still has
// that project.
let skipIdLoad: string | null = null

async function doSave(): Promise<void> {
  const wasNew = store.projectId == null
  const ok = await store.save()
  if (ok) {
    // saved: the local copy of unsaved changes is not needed any more
    if (recoveryTimer) clearTimeout(recoveryTimer)
    recoveryTimer = null
    removeRecovery(store.projectId)
    if (wasNew) removeRecovery(null)
    writeSavedAt(store.projectId)
    // AI variants thrown away before this save are no longer reachable by undo from a saved state.
    const used = new Set(store.project.lanes.flatMap((l) => l.clips.map((c) => c.sourceUrl).filter((u): u is string => !!u)))
    void aiParts.purgeDiscarded(used)
  }
  // save() returns false when another project was opened meanwhile; the route
  // check covers a navigation that has started but not loaded yet.
  if (ok && wasNew && store.projectId != null && props.id === 'new' && !unmounted) {
    skipIdLoad = String(store.projectId)
    await router.replace(`/editor/${store.projectId}`)
  }
}

async function doExport(): Promise<void> {
  exporting.value = true
  exportError.value = null
  exportedOk.value = false
  try {
    // Render warped clips from their stretched buffers, not the source stand-in
    // used while a stretch (after a Warp or BPM change) is still running. One
    // at a time: each stretch is a full-length offline render.
    await stretchAll()
    const clips = store.project.lanes.flatMap((lane) => lane.clips)
    // A clip whose audio did not load would be left out of the file without a word: stop and name it instead.
    const missing = [...new Set(clips.filter((c) => !c.muted && c.type !== 'midi' && c.sourceUrl && !buffers.value.has(c.sourceUrl))
      .map((c) => `«${c.sourceLabel || t('library.trackFallback')}»`))]
    if (missing.length) throw new Error(t('editor.exportMissing', { names: missing.join(', ') }, missing.length))
    const bpm = store.project.bpm || 120
    const unstretched = clips.some((c) => c.sourceUrl && buffers.value.has(c.sourceUrl)
      && stretchFactor(c, bpm) !== 1 && !buffers.value.has(warpKey(c, bpm)))
    if (unstretched) throw new Error(t('editor.exportStretchFailed'))
    // everything muted or silenced: the file would be empty
    if (audibleDuration(store.project) < 0.01) throw new Error(t('editor.exportSilent'))
    const fmt = exportFormat.value
    // "<project> · 14:05": exports of one project differ by name (a file name cannot hold ":")
    const now = new Date()
    const hhmm = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`
    const name = store.projectName.trim() || t('editor.exportUntitled')
    if (fmt === 'stems' || fmt === 'dawproject') {
      if (!exportableLanes(store.project).length) throw new Error(t('editor.exportNothing'))
      const out = await exportForDaw(fmt, store.project, buffers.value, engine.render, name,
        (bpm, files) => t('editor.dawReadme', { name, bpm, files: files.join('\n') }),
        (done, total) => { exportProgress.value = done < total ? `${done + 1}/${total}` : t('editor.exportPacking') },
        hhmm.replace(':', '-'))
      if (!downloadBlob(out.blob, out.fileName)) {
        // downloads switched off (automated checks): each stem goes to the library as its own track instead
        for (const st of out.stems) {
          await tracksApi.saveTrack(
            { model: 'editor', title: `${name} · ${hhmm} · ${st.name}`, lyrics: '', params: { project_export: true, stem: true, project_id: store.projectId } },
            new Blob([st.wav as BlobPart], { type: 'audio/wav' }),
            'wav',
          )
        }
        exportedKind.value = 'noDownload'
        exportedOk.value = true
        return
      }
      // said only once the file was handed to the browser
      exportedKind.value = 'daw'
      exportedOk.value = true
      return
    }
    // up to the end of what is heard: muted clips and silenced lanes past it add no silence to the file
    const rendered = await engine.render(store.project, buffers.value, audibleDuration(store.project))
    exportProgress.value = t('editor.exportPacking')
    const blob = fmt === 'wav' ? encodeWav(rendered) : encodeMp3(rendered)
    const title = `${name} · ${hhmm}`
    const downloaded = downloadBlob(blob, `${safeFileBase(title.replace(':', '-'), 'mix')}.${fmt}`)

    // with downloads switched off (automated checks) the mix always goes to the library
    if (exportToLibrary.value || !downloaded) {
      await tracksApi.saveTrack(
        { model: 'editor', title, lyrics: '', params: { project_export: true, project_id: store.projectId } },
        blob,
        fmt,
      )
    }
    exportedKind.value = !downloaded ? 'noDownload' : exportToLibrary.value ? 'library' : 'file'
    exportedOk.value = true
  } catch (e) {
    exportError.value = e instanceof Error ? e.message : String(e)
  } finally {
    exporting.value = false
    exportProgress.value = ''
  }
}

// Only the most recent load() may write buffers or clear the loading state
// (same idea as seekToken in useTimelineEngine).
let loadToken = 0

// ---- Clips whose track is in the library's trash: they still play, until the trash forgets the track (30 days) ----
/** Trashed tracks by id: their titles, for the banner. Loaded with the project and after a restore. */
const trashed = ref<Map<number, string>>(new Map())
const TRACK_ID_IN_URL = /\/api\/tracks\/(\d+)\/(?:audio|stems\/)/
function trackIdOf(url: string | undefined): number | null {
  const m = url ? TRACK_ID_IN_URL.exec(url) : null
  return m ? Number(m[1]) : null
}
/** The project's trashed sources: the track ids and their titles, once each. */
const trashedSources = computed(() => {
  const ids = new Set<number>()
  for (const c of store.project.lanes.flatMap((l) => l.clips)) {
    const id = trackIdOf(c.sourceUrl)
    if (id != null && trashed.value.has(id)) ids.add(id)
  }
  return [...ids].map((id) => ({ id, title: trashed.value.get(id) || t('library.untitled') }))
})
const trashedClipIds = computed(() => new Set(store.project.lanes.flatMap((l) => l.clips)
  .filter((c) => { const id = trackIdOf(c.sourceUrl); return id != null && trashed.value.has(id) }).map((c) => c.id)))
// the clips mark themselves (TimelineClip injects this)
provide('editor:trashedClipIds', trashedClipIds)
async function loadTrashed(): Promise<void> {
  try {
    trashed.value = new Map((await tracksApi.listTrash()).map((x) => [x.id, x.title]))
  } catch {
    trashed.value = new Map() // no banner rather than a wrong one
  }
}
const restoring = ref(false)
const restoreError = ref('')
async function restoreTrashed(): Promise<void> {
  restoring.value = true
  restoreError.value = ''
  try {
    await tracksApi.bulkTracks(trashedSources.value.map((x) => x.id), 'restore')
    await loadTrashed()
  } catch (e) {
    restoreError.value = e instanceof Error ? e.message : String(e)
  } finally {
    restoring.value = false
  }
}

async function load(): Promise<void> {
  const token = ++loadToken
  void loadTrashed()
  pause()
  engine.teardown()
  loadingAudio.value = true
  try {
    if (props.id === 'new') {
      store.newProject()
    } else {
      await store.loadProject(Number(props.id))
      if (token !== loadToken) return
      // The fetch failed: store.error is shown above the editor. Whatever
      // project was in the store before stays as it was (undecoded, so it does
      // not play); do not treat it as the project this URL asked for.
      if (store.error) return
    }
    const decoded = await engine.decodeAll(store.project)
    if (token !== loadToken) return
    buffers.value = decoded
    engine.ensureGraph(store.project.lanes.map((l) => l.id))
    engine.applySettings(store.project)
    checkRecovery()
    // Stretches the project watcher started on load went into the map that
    // was just replaced, so warped clips would play unstretched until the
    // next edit. Build them for this map.
    void stretchAll()
  } catch (e) {
    if (token === loadToken) store.error = e instanceof Error ? e.message : String(e)
  } finally {
    if (token === loadToken) loadingAudio.value = false
  }
}

/** An audio file dropped on the timeline outside any lane (an empty project too): a new lane with it, from 0:00. */
const dropNew = ref(false)
function onDragOverEmpty(e: DragEvent): void {
  if (!e.dataTransfer?.types.includes('Files')) return
  // over a lane the lane takes the file (and shows it); elsewhere it becomes a new lane
  if ((e.target as HTMLElement | null)?.closest?.('[data-lane-id]')) {
    dropNew.value = false
    return
  }
  e.preventDefault()
  dropNew.value = true
}
function onDragLeaveEmpty(e: DragEvent): void {
  const to = e.relatedTarget as Node | null
  if (!to || !(e.currentTarget as HTMLElement).contains(to)) dropNew.value = false
}
function onDropEmpty(e: DragEvent): void {
  dropNew.value = false
  const file = e.dataTransfer?.files?.[0]
  if (!file) return
  e.preventDefault()
  takeFile(file)
}
/**
 * A dropped audio file as a clip on a lane, or (`laneId` null) on a new lane of its own. Returns where it went; null
 * when it failed (store.error says why) or `wanted` turned false while it was uploaded.
 */
async function onDropAudio(laneId: string | null, payload: { file: File; timelineStart: number }, wanted: () => boolean = () => true): Promise<{ laneId: string; trackId: number } | null> {
  // an instrument or drum lane holds notes only
  if (laneId && isNoteLane(store.project.lanes.find((l) => l.id === laneId))) {
    store.error = t('sampler.editor.noAudioHere')
    return null
  }
  const session = store.session
  try {
    const uploaded = await tracksApi.uploadTrack(payload.file)
    let buffer = buffers.value.get(uploaded.audio_url)
    if (!buffer) {
      buffer = await decodeStem(uploaded.audio_url)
      buffers.value.set(uploaded.audio_url, buffer)
    }

    // Auto-detect BPM
    const detectedBpm = await detectBpm(buffer)
    // another project opened meanwhile: the file is in the library, but not for that project
    if (session !== store.session || !wanted()) return null

    const clip: Clip = {
      id: crypto.randomUUID(),
      type: 'audio',
      sourceUrl: uploaded.audio_url,
      sourceLabel: uploaded.title || payload.file.name,
      timelineStart: payload.timelineStart,
      trimStart: 0,
      trimEnd: buffer.duration,
      originalBpm: detectedBpm || store.project.bpm || 120,
    }
    const isFirstClip = store.totalDuration === 0
    store.error = null
    // the first track of an empty project sets its tempo, in the same undo step as the clip
    takeTempoIfEmpty(detectedBpm)
    let onLane = laneId
    if (onLane) store.addClip(onLane, clip)
    else {
      // the lane and its clip: one undo step
      onLane = store.insertLanes([{ name: clip.sourceLabel, clips: [clip] }])[0]
      store.selectedLaneId = onLane
    }

    if (isFirstClip) {
      setTimeout(fitZoom, 50)
    }
    return { laneId: onLane, trackId: uploaded.id }
  } catch (e) {
    if (session === store.session && wanted()) store.error = e instanceof Error ? e.message : String(e)
    return null
  }
}

// ---- A file from the computer: as it is, into stems, or into stems with their notes ----
const fileImport = useFileImport({
  buffers,
  addFile: (file, wanted) => onDropAudio(null, { file, timelineStart: 0 }, wanted),
  split: async (laneId) => {
    const ids = await splitLane(laneId, true)
    const failed = splits[laneId]
    if (failed?.status === 'failed') {
      // the import's own line says it and offers another try
      delete splits[laneId]
      throw new Error(failed.error || t('timeline.splitFailed'))
    }
    return ids
  },
  cancelSplit: (laneId) => void cancelSplit(laneId),
  say: (text) => { store.error = null; notice.value = text },
})

function onToggleWarp(laneId: string, payload: { clipId: string; enabled: boolean }): void {
  const lane = store.project.lanes.find((l) => l.id === laneId)
  if (!lane) return
  const clip = lane.clips.find((c) => c.id === payload.clipId)
  if (!clip) return
  
  if (payload.enabled && !clip.originalBpm) {
    clip.originalBpm = 120
  }
  clip.warpEnabled = payload.enabled
  store.snapshot()
}

function onToggleMute(laneId: string, payload: { clipId: string; enabled: boolean }): void {
  const lane = store.project.lanes.find((l) => l.id === laneId)
  if (!lane) return
  const clip = lane.clips.find((c) => c.id === payload.clipId)
  if (!clip) return
  clip.muted = payload.enabled
  store.snapshot() // the history watcher reschedules without the clip
}

function onToggleSolo(laneId: string, payload: { clipId: string; enabled: boolean }): void {
  const lane = store.project.lanes.find((l) => l.id === laneId)
  if (!lane) return
  const clip = lane.clips.find((c) => c.id === payload.clipId)
  if (!clip) return
  clip.solo = payload.enabled
  store.snapshot()
}

watch(
  () => props.id,
  () => {
    const skip = skipIdLoad
    skipIdLoad = null
    if (skip != null && props.id === skip && store.projectId === Number(skip)) return
    void load()
  },
  { immediate: true },
)

watch(
  () => store.project,
  async () => {
    engine.ensureGraph(store.project.lanes.map((l) => l.id))
    engine.applySettings(store.project)
    
    for (const lane of store.project.lanes) {
      // an instrument or drum lane's sample: loaded into the Sampler's cache (its header shows when it is gone)
      const soundUrl = isNoteLane(lane) ? laneSoundUrl(lane.sound) : null
      if (soundUrl) void loadSound(soundUrl)
      for (const clip of lane.clips) {
        if (!clip.sourceUrl) continue
        
        if (!buffers.value.has(clip.sourceUrl)) {
          try {
            const buf = await decodeStem(clip.sourceUrl)
            buffers.value.set(clip.sourceUrl, buf)
          } catch {}
        }
        
        await ensureStretched(clip)
      }
    }
  },
  { deep: true },
)

// Stretched buffers being built, by buffer key. The project watcher fires on
// every edit and export waits for them too, so each key gets one job. A job
// remembers the buffer map it writes to: a job started for the map that a
// load() has since replaced is not reused for the new one.
const pendingStretches = new Map<string, { map: Map<string, AudioBuffer>; job: Promise<void> }>()

function ensureStretched(clip: Clip): Promise<void> {
  const bpm = store.project.bpm || 120
  if (!clip.sourceUrl || !clip.warpEnabled || !clip.originalBpm || clip.originalBpm === bpm) return Promise.resolve()
  const key = warpKey(clip, bpm)
  if (buffers.value.has(key)) return Promise.resolve()
  const pending = pendingStretches.get(key)
  if (pending && pending.map === buffers.value) return pending.job
  const map = buffers.value
  const baseBuf = map.get(clip.sourceUrl)
  if (!baseBuf) return Promise.resolve()
  const job = timeStretchBuffer(baseBuf, bpm / clip.originalBpm)
    .then((stretched) => {
      // A project loaded in the meantime has its own map; leave it alone.
      if (map !== buffers.value) return
      // The tempo changed again while this was built: it is not needed any more.
      if (bpm !== (store.project.bpm || 120)) return
      map.set(key, stretched)
      // Stretches of this source for other tempos are dropped now that this one is ready (one per BPM typed would
      // pile up); going back to an earlier tempo builds its stretch again.
      const prefix = `${clip.sourceUrl}_warp_`
      for (const k of [...map.keys()]) {
        if (k.startsWith(prefix) && k.slice(k.lastIndexOf('_') + 1) !== String(bpm)) map.delete(k)
      }
      // Playback scheduled the source stand-in; switch to the stretched buffer now.
      requestReschedule()
    })
    .catch((e) => { console.error('Stretch failed', e) })
    .finally(() => { if (pendingStretches.get(key)?.job === job) pendingStretches.delete(key) })
  pendingStretches.set(key, { map, job })
  return job
}

/** Builds the stretched buffers of every warped clip, one at a time. */
async function stretchAll(): Promise<void> {
  for (const clip of store.project.lanes.flatMap((lane) => lane.clips)) await ensureStretched(clip)
}

/** Set when Space played or paused on keydown: its keyup must not also "click" a focused button or checkbox. */
let spaceTaken = false
function onKeyup(e: KeyboardEvent): void {
  if (e.code === 'Space' && spaceTaken) {
    spaceTaken = false
    e.preventDefault()
  }
}

/**
 * Ctrl+D: a copy of the selected clip at the first free place on its lane at or after its end (on the grid when the
 * magnet is on). Ctrl+Shift+D: a linked copy (a note clip's notes stay one in both).
 */
function duplicateSelected(linked = false): void {
  const id = store.selectedClipId
  if (!id) return
  store.duplicateClip(id, { linked, step: store.project.snapEnabled ? gridStepSec.value : 0 })
  requestReschedule()
}

// ---- A clip's menu (right-click, its "⋯" button, Shift+F10) ----
const singFrom = useSingFromNotes()
const clipMenu = reactive({ open: false, clipId: null as string | null, anchor: null as HTMLElement | null, at: null as { x: number; y: number } | null })
/** "Make a song from this melody": the clip alone or its whole lane, and the other tracks' chords with it. */
const songScope = ref<'clip' | 'lane'>('clip')
const songChords = ref(true)
/**
 * The instrument and the drum track selected last: a click on an audio clip selects that clip's lane, so "use on the
 * selected instrument track" and the drum track a pad goes to are the ones selected before it.
 */
const lastNoteLane = reactive({ instrument: null as string | null, drums: null as string | null })
watch(() => store.selectedLaneId, (id) => {
  const lane = store.project.lanes.find((l) => l.id === id)
  if (lane?.kind === 'instrument' || lane?.kind === 'drums') lastNoteLane[lane.kind] = lane.id
})
function openClipMenu(p: { clipId: string; where: { x: number; y: number } | HTMLElement }): void {
  store.selectedClipId = p.clipId
  const lane = store.project.lanes.find((l) => l.clips.some((c) => c.id === p.clipId))
  if (lane) store.selectedLaneId = lane.id
  clipMenu.clipId = p.clipId
  clipMenu.anchor = p.where instanceof HTMLElement ? p.where : null
  clipMenu.at = p.where instanceof HTMLElement ? null : p.where
  clipMenu.open = true
}
function closeClipMenu(): void {
  clipMenu.open = false
  // the focus goes back to the clip the menu was for, without scrolling the timeline to the clip's start
  const id = clipMenu.clipId
  void nextTick(() => (document.querySelector(`[data-clip-id="${id}"]`) as HTMLElement | null)?.focus({ preventScroll: true }))
}
const menuClip = computed(() => {
  const id = clipMenu.clipId
  for (const lane of store.project.lanes) {
    const clip = lane.clips.find((c) => c.id === id)
    if (clip) return { lane, clip }
  }
  return null
})
const clipMenuEntries = computed<ClipMenuEntry[]>(() => {
  const m = menuClip.value
  if (!m) return []
  const { lane, clip } = m
  const note = clip.type === 'midi'
  const end = clip.timelineStart + clipDuration(clip, store.project.bpm)
  const ph = store.playheadSec
  // edit
  const out: ClipMenuEntry[] = [
    { kind: 'action', id: 'split', label: t('editor.clipMenu.split'), keys: 'S', disabled: !(ph > clip.timelineStart + 1e-3 && ph < end - 1e-3) },
    { kind: 'action', id: 'duplicate', label: t('editor.clipMenu.duplicate'), keys: 'Ctrl+D' },
  ]
  if (note) {
    out.push({ kind: 'action', id: 'linked', label: t('editor.clipMenu.linked'), hint: t('editor.clipMenu.linkedHint'), keys: 'Ctrl+Shift+D' })
    if (clip.linkId) out.push({ kind: 'action', id: 'unlink', label: t('editor.clipMenu.unlink'), hint: t('editor.clipMenu.unlinkHint') })
    out.push({ kind: 'action', id: 'repeat', label: t('editor.clipMenu.repeat'), hint: t('editor.clipMenu.repeatHint'), checked: !!clip.loop })
    // notes
    out.push({ kind: 'separator' }, { kind: 'action', id: 'notes', label: t(lane.kind === 'drums' ? 'editor.clipMenu.openBeat' : 'editor.clipMenu.openNotes') })
  }
  if (note && lane.kind === 'instrument') {
    const sub: ClipMenuEntry[] = [
      { kind: 'choice', id: 'songScope', label: t('editor.clipMenu.songScope'), value: songScope.value, options: [
        { value: 'clip', label: t('editor.clipMenu.scopeClip') }, { value: 'lane', label: t('editor.clipMenu.scopeLane') },
      ] },
      { kind: 'check', id: 'songChords', label: t('editor.clipMenu.withChords'), value: songChords.value },
    ]
    if (features.has('yue2')) sub.push({ kind: 'action', id: 'sing:yue2', label: t('editor.clipMenu.singYue') })
    if (features.has('aceMusic')) sub.push({ kind: 'action', id: 'sing:ace_music', label: t('editor.clipMenu.singAce') })
    if (!features.has('yue2') && !features.has('aceMusic')) sub.push({ kind: 'note', text: t('editor.clipMenu.noEngine') })
    out.push({ kind: 'group', id: 'song', label: t('editor.clipMenu.song'), hint: t('editor.clipMenu.songHint'), entries: sub })
  }
  // notes from this audio, and a sound from it
  if (!note && !lane.frozen) out.push({ kind: 'separator' }, ...audioNotesEntries(lane, clip), { kind: 'separator' }, ...fromAudioEntries(lane, clip))
  // freeze
  if (note && isNoteLane(lane) && !lane.frozen) {
    out.push({ kind: 'separator' }, {
      kind: 'action', id: 'freeze', label: t('sampler.editor.freeze.clipAction'), hint: t('sampler.editor.freeze.tip'),
      disabled: freezes[lane.id]?.status === 'running',
    })
  } else if (!note && lane.frozen) {
    out.push({ kind: 'separator' }, { kind: 'action', id: 'unfreeze', label: t('sampler.editor.freeze.unfreezeTrack'), hint: t('sampler.editor.freeze.unfreezeTip') })
  }
  out.push({ kind: 'separator' }, { kind: 'action', id: 'delete', label: t('editor.clipMenu.delete'), keys: 'Del', danger: true })
  return out
})
function onClipMenuChange(id: string, value: string | boolean): void {
  if (id === 'songScope') songScope.value = value === 'lane' ? 'lane' : 'clip'
  else if (id === 'songChords') songChords.value = !!value
  else if (id === 'padLane') padLaneChoice.value = String(value)
  else if (id === 'sliceStep' && (SLICE_STEPS as readonly string[]).includes(String(value))) sliceStep.value = value as SliceStep
}
async function onClipMenuPick(id: string): Promise<void> {
  const m = menuClip.value
  if (!m) return
  const clipId = m.clip.id
  if (id.startsWith('sing:')) {
    clipMenu.open = false
    await singSketch(clipId, id.slice(5) as SingEngine)
    return
  }
  closeClipMenu()
  if (id === 'split') {
    if (store.splitClip(clipId, store.playheadSec)) store.commitSnapshot()
  } else if (id === 'duplicate' || id === 'linked') {
    duplicateSelected(id === 'linked')
  } else if (id === 'unlink') {
    store.makeIndependent(clipId)
  } else if (id === 'repeat') {
    store.setClipLoop(clipId, !m.clip.loop)
  } else if (id === 'notes') {
    openRoll(clipId)
  } else if (id === 'freeze') {
    void freezeLane(m.lane.id)
  } else if (id === 'unfreeze') {
    unfreezeLane(m.lane.id)
  } else if (id === 'inst:new' || id === 'inst:lane') {
    void instrumentFromAudio(m.lane.id, m.clip, id === 'inst:lane' ? lastNoteLane.instrument : null)
  } else if (id.startsWith('pad:')) {
    void padFromAudio(m.lane.id, m.clip, padTargetLane(m.lane.id)?.id ?? null, Number(id.slice(4)))
  } else if (id === 'notes:accurate') {
    void audioNotes.accurate(m.lane.id, m.clip)
  } else if (id === 'notes:quick') {
    void audioNotes.quick(m.lane.id, m.clip)
  } else if (id === 'notes:split') {
    void splitLane(m.lane.id)
  } else if (id === 'mark:bar') {
    // the loop over the bar under the playhead: the next cut takes just that bar
    const b = barUnderPlayhead(m.clip)
    if (b) {
      store.setLoopRegion(b.start, b.end)
      if (store.project.loopRegion) store.project.loopRegion.enabled = true
      store.commitSnapshot()
    }
  } else if (id === 'slice:hits' || id === 'slice:grid') {
    void sliceAudio(m.lane.id, m.clip, id === 'slice:hits' ? 'hits' : 'grid')
  } else if (id === 'delete') {
    store.removeClip(clipId)
  }
  requestReschedule()
}

// ---- A sound from any audio: an instrument, a drum pad, or pads cut from a piece of an audio clip ----
// The piece: the looped range where it lies on the clip, else the whole clip (soundFromAudio.audioRegion). The sound
// is saved to the library (a working file of the sounds), then put on a new lane right below the clip's (or on the
// chosen lane) in one undo step. One at a time.
const fromAudioBusy = ref(false)
/** A quiet line about what was made (or why it plays as C4), with its own close button. */
const notice = ref('')
// ---- Notes from this audio (MuScriptor or the browser's tracker), on a new track below the clip ----
const audioNotes = useAudioNotes({
  buffers,
  // the magnet's step when it is a note value; with "auto" on the seconds ruler, a sixteenth
  gridStepSec: () => (store.project.snapResolution && store.project.snapResolution !== 'auto') || rulerMode.value === 'bars' ? gridStepSec.value : barSecAt(store.project.bpm || 120) / 16,
  say: (text) => { store.error = null; notice.value = text },
  fail: (text) => { notice.value = ''; store.error = text },
})
function audioNotesEntries(lane: Lane, clip: Clip): ClipMenuEntry[] {
  const src = audioSourceOf(clip)
  const loaded = !!(clip.sourceUrl && buffers.value.get(clip.sourceUrl))
  const busy = audioNotes.job.active
  const sub: ClipMenuEntry[] = [{ kind: 'note', text: src.stem ? t('sampler.editor.audioNotes.fromStem', { stem: t(`library.stems.${src.stem}`) }) : t('sampler.editor.audioNotes.fromMix') }]
  if (src.trackId == null) sub.push({ kind: 'note', text: t('sampler.editor.audioNotes.noTrack') })
  else if (!features.has('yue2')) sub.push({ kind: 'note', text: t('sampler.editor.audioNotes.noYue') })
  else sub.push({ kind: 'action', id: 'notes:accurate', label: t('sampler.editor.audioNotes.accurate'), hint: t('sampler.editor.audioNotes.accurateHint'), disabled: busy })
  const drumStem = src.stem === 'drums'
  sub.push({
    kind: 'action', id: 'notes:quick', label: t(drumStem ? 'sampler.editor.audioNotes.quickDrums' : 'sampler.editor.audioNotes.quick'),
    hint: loaded ? t(drumStem ? 'sampler.editor.audioNotes.quickDrumsHint' : 'sampler.editor.audioNotes.quickHint') : t('sampler.editor.audioNotes.noAudio'), disabled: busy || !loaded,
  })
  // the whole song: splitting it first gives each instrument its own notes
  if (!src.stem && features.has('demucs') && splittableTrackId(lane) != null && !splits[lane.id]) {
    sub.push({ kind: 'action', id: 'notes:split', label: t('sampler.editor.audioNotes.splitFirst'), hint: t('sampler.editor.audioNotes.splitFirstHint') })
  }
  return [{ kind: 'group', id: 'audioNotes', label: t('sampler.editor.audioNotes.menu'), disabled: busy, entries: sub }]
}

// ---- Write a part (the piano roll's header and an instrument or drum track's header) ----
const writePart = reactive({ open: false, laneId: null as string | null, anchor: null as HTMLElement | null })
function openWritePart(laneId: string, anchor: HTMLElement | null): void {
  if (writePart.open && writePart.laneId === laneId) { writePart.open = false; return }
  writePart.laneId = laneId
  writePart.anchor = anchor
  writePart.open = true
}
function onPartPlaced(): void {
  noteEdited()
}

/** "Make a drum pad from it": the drum lane it goes to (a lane id, or 'new'). */
const padLaneChoice = ref('new')
/** "By the grid": the step. */
const sliceStep = ref<SliceStep>('1/8')
const drumLanes = computed(() => store.project.lanes.filter((l) => l.kind === 'drums' && !l.frozen))
/** The drum lane a pad goes to: the one chosen in the menu, else the one selected before it opened, else the first; null = a new lane. */
function padTargetLane(clipLaneId: string): Lane | null {
  if (padLaneChoice.value === 'new') return null
  return drumLanes.value.find((l) => l.id === padLaneChoice.value && l.id !== clipLaneId) ?? null
}
watch(() => clipMenu.open, (open) => {
  if (!open) return
  // the drum lane selected last, else the first one, else a new one
  const prev = drumLanes.value.find((l) => l.id === lastNoteLane.drums)
  if (!drumLanes.value.some((l) => l.id === padLaneChoice.value)) padLaneChoice.value = prev?.id ?? drumLanes.value[0]?.id ?? 'new'
  else if (prev) padLaneChoice.value = prev.id
})
function regionOf(clip: Clip): { region: AudioRegion; buf: AudioBuffer } | null {
  const buf = clip.sourceUrl ? buffers.value.get(clip.sourceUrl) : undefined
  if (!buf) return null
  const region = audioRegion(clip, store.project.bpm || 120, store.project.loopRegion, buf.duration)
  return region ? { region, buf } : null
}
/** The clip's name for a new sound's and lane's names. */
const audioName = (clip: Clip): string => (clip.sourceLabel || t('library.trackFallback')).replace(/\s+/g, ' ').trim().slice(0, 40)
/** What a sound from audio is cut from, said before the action: "Whole clip, 0:23" or "Loop: bars 3–4". */
function regionText(r: AudioRegion): string {
  if (!r.fromLoop) return t('sampler.editor.fromAudio.scopeClip', { len: formatTime(r.tlEnd - r.tlStart) })
  const bar = barSecAt(store.project.bpm || 120)
  const a = Math.floor(r.tlStart / bar + 1e-6) + 1
  const b = Math.max(a, Math.ceil(r.tlEnd / bar - 1e-6))
  return a === b ? t('sampler.editor.fromAudio.scopeBar', { n: a }) : t('sampler.editor.fromAudio.scopeBars', { a, b })
}
const capitalize = (x: string): string => x.charAt(0).toUpperCase() + x.slice(1)
/** The bar under the playhead when it is on this clip, else null. */
function barUnderPlayhead(clip: Clip): { start: number; end: number } | null {
  const ph = store.playheadSec
  const end = clip.timelineStart + clipDuration(clip, store.project.bpm)
  if (ph < clip.timelineStart - 1e-6 || ph >= end - 1e-6) return null
  const bar = barSecAt(store.project.bpm || 120)
  const start = Math.floor(ph / bar + 1e-6) * bar
  return { start, end: start + bar }
}
function fromAudioEntries(lane: Lane, clip: Clip): ClipMenuEntry[] {
  const got = regionOf(clip)
  const off = fromAudioBusy.value || !got
  const head: ClipMenuEntry = { kind: 'note', text: got ? t('sampler.editor.fromAudio.scope', { what: regionText(got.region) }) : t('sampler.editor.fromAudio.noAudio') }
  const prev = store.project.lanes.find((l) => l.id === lastNoteLane.instrument)
  const onLane = prev && prev.kind === 'instrument' && !prev.frozen && prev.id !== lane.id ? prev : null
  const inst: ClipMenuEntry = onLane
    ? { kind: 'group', id: 'inst', label: t('sampler.editor.fromAudio.instrument'), disabled: off, entries: [
        { kind: 'action', id: 'inst:new', label: t('sampler.editor.fromAudio.onNewLane') },
        { kind: 'action', id: 'inst:lane', label: t('sampler.editor.fromAudio.onLane', { name: onLane.name }) },
      ] }
    : { kind: 'action', id: 'inst:new', label: t('sampler.editor.fromAudio.instrument'), hint: t('sampler.editor.fromAudio.instrumentHint'), disabled: off }
  const target = padTargetLane(lane.id)
  const kit = target?.sound?.sound.type === 'kit' ? target.sound.sound : null
  const pad: ClipMenuEntry = { kind: 'group', id: 'pad', label: t('sampler.editor.fromAudio.pad'), hint: t('sampler.editor.fromAudio.padHint'), disabled: off, entries: [
    { kind: 'choice', id: 'padLane', label: t('sampler.editor.fromAudio.padLane'), value: target ? target.id : 'new', options: [
      ...drumLanes.value.filter((l) => l.id !== lane.id).map((l) => ({ value: l.id, label: l.name })),
      { value: 'new', label: t('sampler.editor.fromAudio.newLane') },
    ] },
    ...DEFAULT_PADS.map((_, i): ClipMenuEntry => ({ kind: 'action', id: `pad:${i}`, label: t('sampler.editor.fromAudio.padN', { n: i + 1, name: padName(kit, i, t) }) })),
  ] }
  const slice: ClipMenuEntry = { kind: 'group', id: 'slice', label: t('sampler.editor.fromAudio.slice'), hint: got ? capitalize(regionText(got.region)) : undefined, disabled: off, entries: [
    // the group's hint says what will be cut; this makes it the one bar under the playhead
    { kind: 'action', id: 'mark:bar', label: t('sampler.editor.fromAudio.markBar'), hint: t('sampler.editor.fromAudio.markBarHint'), disabled: !barUnderPlayhead(clip) },
    { kind: 'separator' },
    { kind: 'action', id: 'slice:hits', label: t('sampler.editor.fromAudio.byHits') },
    { kind: 'separator' },
    { kind: 'choice', id: 'sliceStep', label: t('sampler.editor.fromAudio.step'), value: sliceStep.value, options: SLICE_STEPS.map((s) => ({ value: s, label: t(`sampler.editor.fromAudio.steps.${s.replace('/', '_')}`) })) },
    { kind: 'action', id: 'slice:grid', label: t('sampler.editor.fromAudio.byGrid') },
  ] }
  return [head, inst, pad, slice]
}
/** Runs one "sound from audio" job: its progress line, its error, a project opened meanwhile ignoring it. */
async function fromAudio(job: (stillHere: () => boolean) => Promise<string | null>): Promise<void> {
  if (fromAudioBusy.value) return
  fromAudioBusy.value = true
  notice.value = t('sampler.editor.fromAudio.making')
  store.error = null
  const session = store.session
  const stillHere = () => session === store.session
  try {
    const done = await job(stillHere)
    if (stillHere()) notice.value = done ?? ''
  } catch (e) {
    if (!stillHere()) return
    notice.value = ''
    store.error = t('sampler.editor.fromAudio.failed', { error: e instanceof Error ? e.message : String(e) })
  } finally {
    fromAudioBusy.value = false
  }
}
const r6 = (x: number): number => Math.round(x * 1e6) / 1e6
/** "Make an instrument from it": the piece as one sound at its note (C4 when unclear), on a new lane with a bar of it. */
function instrumentFromAudio(clipLaneId: string, clip: Clip, onLaneId: string | null): Promise<void> {
  return fromAudio(async (stillHere) => {
    const got = regionOf(clip)
    if (!got) throw new Error(t('sampler.editor.fromAudio.noAudio'))
    const { region: r, buf } = got
    const piece = sliceBuffer(buf, r.srcStart, r.srcEnd - r.srcStart)
    const p = detectPitch(piece)
    const clear = !!p && p.confidence >= CLEAR_PITCH
    const root = clear ? p!.midi : 60
    const name = audioName(clip)
    const sound = await sounds.saveOneShot(piece, root, t('sampler.editor.fromAudio.instrumentName', { name }), name)
    if (!stillHere()) return null
    const onLane = onLaneId ? store.project.lanes.find((l) => l.id === onLaneId && l.kind === 'instrument' && !l.frozen) : null
    if (onLane) {
      store.soundFromAudio({ afterLaneId: clipLaneId, onLane: { laneId: onLane.id, sound: withSound(onLane.sound ?? newLaneSound('instrument'), sound), soundName: soundName(sound, t) } })
    } else {
      const bpm = store.project.bpm || 120
      // one bar at the piece's start, its note held as long as the piece (a bar at most): heard at once
      const nc = newNoteClip(r.tlStart, 1, bpm, name)
      nc.notes = [{ id: 'n0', note: Math.round(root), startSec: 0, durationSec: r6(Math.min(barSecAt(bpm), r.tlEnd - r.tlStart)), velocity: 0.8, channel: 0 }]
      const [id] = store.soundFromAudio({ afterLaneId: clipLaneId, lanes: [{ name: t('sampler.editor.fromAudio.instrumentName', { name }), kind: 'instrument', sound: withSound(newLaneSound('instrument'), sound), clips: [nc] }] })
      store.selectedLaneId = id
      store.selectedClipId = nc.id
    }
    const note = noteLabel(Math.round(root))
    return clear ? t('sampler.editor.fromAudio.instrumentDone', { note }) : t('sampler.editor.fromAudio.unclear')
  })
}
/** "Make a drum pad from it": a kit with this pad replaced (the others as they were), on the chosen drum lane or a new one. */
function padFromAudio(clipLaneId: string, clip: Clip, targetId: string | null, pad: number): Promise<void> {
  return fromAudio(async (stillHere) => {
    const got = regionOf(clip)
    if (!got || !(pad >= 0 && pad < DEFAULT_PADS.length)) throw new Error(t('sampler.editor.fromAudio.noAudio'))
    const { region: r, buf } = got
    const piece = sliceBuffer(buf, r.srcStart, r.srcEnd - r.srcStart)
    const target = targetId ? store.project.lanes.find((l) => l.id === targetId && l.kind === 'drums' && !l.frozen) ?? null : null
    const kit = target?.sound?.sound.type === 'kit' ? target.sound.sound : null
    const hits = await sounds.padBuffers(kit)
    hits[pad] = { buffer: piece, name: hits[pad].name }
    const name = audioName(clip)
    const ref = await sounds.saveKitWithPad(hits, t('sampler.editor.fromAudio.kitName', { name: kit?.title || t('sampler.synth.kit') }), kit)
    if (!stillHere()) return null
    const padLabel = padName(ref, pad, t)
    if (target) {
      store.soundFromAudio({ afterLaneId: clipLaneId, onLane: { laneId: target.id, sound: withSound(target.sound ?? newLaneSound('drums'), ref), soundName: soundName(ref, t) } })
      return t('sampler.editor.fromAudio.padDone', { pad: padLabel, lane: target.name })
    }
    const bpm = store.project.bpm || 120
    const nc = newNoteClip(r.tlStart, 1, bpm, name)
    nc.notes = [{ id: 'h0', note: padToGm(pad), startSec: 0, durationSec: r6(ticksToSec(HIT_TICKS, bpm)), velocity: 1, channel: 9 }]
    const [id] = store.soundFromAudio({ afterLaneId: clipLaneId, lanes: [{ name: t('sampler.editor.fromAudio.padLaneName', { name }), kind: 'drums', sound: withSound(newLaneSound('drums'), ref), clips: [nc] }] })
    store.selectedLaneId = id
    store.selectedClipId = nc.id
    return t('sampler.editor.fromAudio.padDoneNew', { pad: padLabel })
  })
}
/**
 * "Slice into pads": the piece cut at its hits or on the grid. Up to 8 pieces become a kit on a new drum lane, more a
 * slicer instrument (a note a piece, from C2) on a new instrument lane; a note clip replays them where they were and
 * the audio clip is muted (kept, to compare).
 */
function sliceAudio(clipLaneId: string, clip: Clip, how: 'hits' | 'grid'): Promise<void> {
  return fromAudio(async (stillHere) => {
    const got = regionOf(clip)
    if (!got) throw new Error(t('sampler.editor.fromAudio.noAudio'))
    const { region: r, buf } = got
    const piece = sliceBuffer(buf, r.srcStart, r.srcEnd - r.srcStart)
    const bpm = store.project.bpm || 120
    let slices
    if (how === 'hits') {
      const chans: Float32Array[] = []
      for (let c = 0; c < piece.numberOfChannels; c++) chans.push(piece.getChannelData(c))
      slices = slicesFromStarts(detectOnsets(monoMix(chans), piece.sampleRate, { minGapSec: 0.05 }), piece.duration)
      if (!slices.length) throw new Error(t('sampler.editor.fromAudio.noHits'))
    } else {
      const g = regionGrid(r, bpm, sliceStep.value)
      slices = gridSlices(piece.duration, g.stepSec, g.firstSec)
    }
    const cut = slices.length > MAX_SLICER_ZONES
    slices = slices.slice(0, MAX_SLICER_ZONES)
    const name = audioName(clip)
    const span = replayClipSpan(r, bpm)
    const nc = newNoteClip(span.start, span.bars, bpm, name)
    let spec: { name: string; kind: NoteLaneKind; sound: LaneSound; clips: Clip[] }
    if (slices.length <= MAX_KIT_SLICES) {
      const pads = slices.map((s, i) => ({ name: t('sampler.editor.fromAudio.slicePad', { n: i + 1 }), start: s.start, dur: s.dur }))
      const ref = await sounds.saveSliceKit(piece, pads, t('sampler.editor.fromAudio.slicesName', { name }), name)
      nc.notes = replayNotes(slices, r, span.start, true)
      spec = { name: t('sampler.editor.fromAudio.slicesName', { name }), kind: 'drums', sound: withSound(newLaneSound('drums'), ref), clips: [nc] }
    } else {
      const ref = await sounds.saveSlicer(piece, slicerZones(slices), t('sampler.editor.fromAudio.slicesName', { name }), name)
      nc.notes = replayNotes(slices, r, span.start, false)
      const ls = withSound(newLaneSound('instrument'), ref)
      // the pieces join without a ramp of their own (the slicer cross-fades them)
      spec = { name: t('sampler.editor.fromAudio.slicesName', { name }), kind: 'instrument', sound: { ...ls, shaping: { ...ls.shaping, attack: 0 } }, clips: [nc] }
    }
    if (!stillHere()) return null
    const [id] = store.soundFromAudio({ afterLaneId: clipLaneId, lanes: [spec], muteClipId: clip.id })
    store.selectedLaneId = id
    store.selectedClipId = nc.id
    const n = slices.length
    const text = spec.kind === 'drums' ? t('sampler.editor.fromAudio.slicedKit', { n }, n) : t('sampler.editor.fromAudio.slicedSlicer', { n }, n)
    return cut ? `${text} ${t('sampler.editor.fromAudio.sliceCut', { n }, n)}` : text
  })
}
/** The clip's melody (or its lane's) as notes in Create's form, for the chosen engine to sing; nothing is sent. */
async function singSketch(clipId: string, engineId: SingEngine): Promise<void> {
  const sk = sketchToAbc(store.project, clipId, { wholeLane: songScope.value === 'lane', withOtherLanes: songChords.value, title: store.projectName })
  if (!sk || !sk.notes) {
    store.error = t('editor.clipMenu.noNotes')
    return
  }
  await singFrom.sing({ key: `editor:${clipId}`, abc: sk.abc, lyrics: '', style: '', title: store.projectName, engine: null, from: { kind: 'own' } }, engineId, { notesOnly: true })
}
/** A note clip drawn out past its content starts repeating it ("Repeat the content" turns on by itself). */
function onTrimClip(p: { clipId: string; trimStart: number; trimEnd: number; timelineStart: number }): void {
  const clip = store.project.lanes.flatMap((l) => l.clips).find((c) => c.id === p.clipId)
  const patch: Partial<Clip> = { trimStart: p.trimStart, trimEnd: p.trimEnd, timelineStart: p.timelineStart }
  if (clip?.type === 'midi' && !clip.loop && p.trimEnd > clipBars(clip) * barSecAt(clipBpm(clip)) + 1e-6) Object.assign(patch, loopPatch(clip, true))
  store.updateClip(p.clipId, patch)
}

/** S: cuts the selected clip at the playhead, or with nothing selected every clip under it. One undo step. */
function splitAtPlayhead(): void {
  const ids = store.project.lanes.flatMap((l) => l.clips).filter((c) => !store.selectedClipId || c.id === store.selectedClipId).map((c) => c.id)
  let splitOccurred = false
  for (const id of ids) {
    if (store.splitClip(id, store.playheadSec)) splitOccurred = true
  }
  if (splitOccurred) store.commitSnapshot()
}

function onKeydown(e: KeyboardEvent) {
  // A modal dialog (help, library picker) owns the keyboard while it is open.
  if (document.querySelector('[aria-modal="true"]')) return
  const mod = e.ctrlKey || e.metaKey

  // Ctrl+S saves the project (also from the name field) instead of opening
  // the browser's Save Page dialog.
  if (mod && !e.shiftKey && !e.altKey && e.code === 'KeyS') {
    e.preventDefault()
    if (!store.saving && !e.repeat) void doSave()
    return
  }

  // A text field keeps every key; a slider, checkbox or button lets the shortcuts through but keeps its own
  // arrows, Home and End.
  const el = e.target as HTMLElement | null
  const target = keyTarget(el ? { tagName: el.tagName, type: (el as HTMLInputElement).type, isContentEditable: el.isContentEditable, role: el.getAttribute?.('role') } : null)
  if (target === 'text') return
  if (target === 'control' && isNavigationKey(e.key)) return

  // "?" opens the shortcut sheet: by the character, or by the key that has it on an English keyboard (Shift+/;
  // a Russian layout gives "," there and puts "?" on Shift+7)
  if (isHotkeySheetKey(e) && !mod && !e.altKey) {
    e.preventDefault()
    if (!e.repeat) showHotkeys.value = true
    return
  }

  // Playhead and zoom. A focused clip handles its own arrow keys (nudge/trim)
  // and stops them before they get here.
  if (!mod && !e.altKey) {
    if (e.key === 'Home' || e.key === 'End') {
      e.preventDefault()
      seek(e.key === 'Home' ? 0 : store.totalDuration)
      revealPlayhead()
      return
    }
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      e.preventDefault()
      const step = gridStepSec.value * (e.shiftKey ? 4 : 1)
      seek(Math.max(0, store.playheadSec + (e.key === 'ArrowLeft' ? -step : step)))
      revealPlayhead()
      return
    }
    if (e.key === '+' || e.key === '=' || e.key === '-' || e.key === '_') {
      e.preventDefault()
      zoomAroundPlayhead(e.key === '-' || e.key === '_' ? 1 / 1.25 : 1.25)
      return
    }
  }

  // ────── DAW Hotkeys ──────
  // Letters by physical key (e.code), so they work on any keyboard layout.
  if (e.key === 'Escape') {
    tool.value = 'select'
    store.clearSelection()
    return
  }
  if (!mod && !e.altKey && !e.shiftKey) {
    const picked = TOOLS.find((x) => e.code === 'Key' + x.key)
    if (picked) {
      e.preventDefault()
      tool.value = picked.id
      return
    }
  }
  if (e.code === 'Space' && !mod && !e.altKey) {
    // also on a focused button or checkbox: their own Space would play or pause a second time (see onKeyup)
    e.preventDefault()
    if (e.repeat) return
    spaceTaken = true
    if (store.playing) pause()
    else void play()
    return
  }
  if (e.key === 'Delete' || e.key === 'Backspace') {
    if (store.selectedClipId) {
      e.preventDefault()
      store.removeClip(store.selectedClipId)
    }
    return
  }
  if (mod && !e.shiftKey && !e.altKey && e.code === 'KeyD') {
    // always: with nothing selected the browser would open its bookmark dialog
    e.preventDefault()
    if (!e.repeat && store.selectedClipId) duplicateSelected()
    return
  }
  // Ctrl+Shift+D (by the physical key): a linked copy. Alt+D took the browser's address bar.
  if (mod && e.shiftKey && !e.altKey && e.code === 'KeyD') {
    e.preventDefault()
    if (!e.repeat && store.selectedClipId) duplicateSelected(true)
    return
  }
  if (!mod && !e.altKey && e.code === 'KeyS') {
    e.preventDefault()
    if (!e.repeat) splitAtPlayhead()
    return
  }
  // ─────────────────────────

  if (mod && !e.altKey && !e.shiftKey && e.code === 'KeyZ') {
    e.preventDefault()
    store.undo()
  } else if (mod && !e.altKey && (e.code === 'KeyY' || (e.shiftKey && e.code === 'KeyZ'))) {
    e.preventDefault()
    store.redo()
  }
}

function onTimelineWheel(e: WheelEvent) {
  if (e.ctrlKey || e.metaKey) {
    e.preventDefault()
    const delta = e.deltaY > 0 ? -5 : 5
    store.setZoom(store.project.pxPerSecond + delta)
  } else if (e.altKey) {
    e.preventDefault()
    setLaneHeight(laneHeight.value + (e.deltaY > 0 ? -16 : 16))
  }
}

let isPanning = false
let panClearsSelection = false
/** Pointer travel below this still counts as a click, not a pan. */
const PAN_CLICK_SLOP_PX = 4
let panStartX = 0
let panStartY = 0
let panScrollStartX = 0
let panScrollStartY = 0

function onTimelinePointerDown(e: PointerEvent) {
  const target = e.target as HTMLElement
  const isInteractive = target.closest('button, input, select, canvas, .cursor-ew-resize, .track-header, .ruler')
  
  // Middle click (1), Shift+Left click, or Left click on empty background
  if (e.button === 1 || (e.button === 0 && e.shiftKey) || (e.button === 0 && !isInteractive)) {
    if (timelineScrollEl.value) {
      const rect = timelineScrollEl.value.getBoundingClientRect()
      // Exclude clicks on the native scrollbar area
      if (e.clientX > rect.right - 14 || e.clientY > rect.bottom - 14) return
    }
    
    e.preventDefault()
    // A plain click (not a pan) on empty timeline drops the selection, so
    // Delete, S and Ctrl+D stop acting on a clip that may have scrolled out of
    // view. Decided on release so dragging to scroll keeps the selected track
    // and its channel strip.
    panClearsSelection = e.button === 0 && !e.shiftKey && !isInteractive
    isPanning = true
    panStartX = e.clientX
    panStartY = e.clientY
    panScrollStartX = timelineScrollEl.value?.scrollLeft || 0
    panScrollStartY = timelineScrollEl.value?.scrollTop || 0
    window.addEventListener('pointermove', onPanMove)
    window.addEventListener('pointerup', onPanEnd)
  }
}

function onPanMove(e: PointerEvent) {
  if (!isPanning || !timelineScrollEl.value) return
  const dx = e.clientX - panStartX
  const dy = e.clientY - panStartY
  timelineScrollEl.value.scrollLeft = panScrollStartX - dx
  timelineScrollEl.value.scrollTop = panScrollStartY - dy
}

function onPanEnd(e: PointerEvent) {
  const moved = Math.abs(e.clientX - panStartX) > PAN_CLICK_SLOP_PX || Math.abs(e.clientY - panStartY) > PAN_CLICK_SLOP_PX
  if (panClearsSelection && !moved) store.clearSelection()
  panClearsSelection = false
  isPanning = false
  window.removeEventListener('pointermove', onPanMove)
  window.removeEventListener('pointerup', onPanEnd)
}

function fitZoom() {
  if (!timelineScrollEl.value || store.totalDuration <= 0) return
  const availableWidth = timelineScrollEl.value.clientWidth - 260 // 224px for track header + padding
  const newZoom = Math.max(10, Math.min(200, availableWidth / (store.totalDuration + 1)))
  store.setZoom(newZoom)
}

watch(loadingAudio, (loading) => {
  if (!loading && store.totalDuration > 0) {
    // Small delay to ensure DOM is updated and container has width
    setTimeout(fitZoom, 50)
  }
})

function onBeforeUnload(e: BeforeUnloadEvent) {
  if (store.dirty) {
    // the page may be closing: keep the latest changes in the local copy
    writeRecovery()
    e.preventDefault()
    e.returnValue = ''
  }
}

onMounted(() => {
  window.addEventListener('keydown', onKeydown)
  window.addEventListener('keyup', onKeyup)
  window.addEventListener('beforeunload', onBeforeUnload)
})

onBeforeUnmount(() => {
  unmounted = true
  // leaving the editor (also when the confirm was skipped because nothing was unsaved): flush or drop the timer
  if (recoveryTimer) {
    clearTimeout(recoveryTimer)
    recoveryTimer = null
    if (store.dirty) writeRecovery()
  }
  stopTicking()
  engine.teardown()
  window.removeEventListener('keydown', onKeydown)
  window.removeEventListener('keyup', onKeyup)
  window.removeEventListener('beforeunload', onBeforeUnload)
})

onBeforeRouteLeave((_to, _from, next) => {
  if (store.dirty) {
    const confirmLeave = window.confirm(t('editor.confirmLeave'))
    if (!confirmLeave) {
      next(false)
      return
    }
    // left without saving on purpose: the local copy goes too
    if (recoveryTimer) clearTimeout(recoveryTimer)
    recoveryTimer = null
    removeRecovery(store.projectId)
  }
  next()
})
</script>

<template>
  <div dir="ltr" class="flex min-h-0 w-full flex-1 flex-col gap-3 py-3" :class="PAGE_EDGES">
    <!-- Top toolbar -->
    <div class="flex flex-wrap items-center gap-3 shrink-0">
      <router-link to="/editor" class="text-xs text-text-dim hover:underline">{{ t('editor.backToProjects') }}</router-link>
      <div class="flex items-center gap-1.5">
        <input
          :value="store.projectName"
          class="rounded-lg border border-border bg-panel-2 px-2 py-1 text-sm text-text"
          @input="store.setProjectName(($event.target as HTMLInputElement).value)"
        />
        <!-- keeps its place when hidden: a mark that came and went moved every button to its right between a press
             and its release, and that click was lost (the shortcut sheet's button "needed a second press") -->
        <span class="text-xs font-bold text-accent" :class="store.dirty ? '' : 'invisible'" :title="store.dirty ? t('editor.unsavedTitle') : undefined" :aria-hidden="!store.dirty">●</span>
      </div>
      <button
        type="button"
        class="flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium text-text transition-colors hover:bg-panel disabled:opacity-50"
        :class="store.dirty ? 'border-accent1/70' : 'border-border'"
        :disabled="store.saving"
        @click="doSave"
      >
        <SaveIcon class="h-3.5 w-3.5 shrink-0" />
        <!-- both labels in one grid cell: the button keeps the wider one's width while it saves -->
        <span class="grid">
          <span class="col-start-1 row-start-1" :class="store.saving ? 'invisible' : ''">{{ t('common.save') }}</span>
          <span class="col-start-1 row-start-1" :class="store.saving ? '' : 'invisible'" aria-hidden="true">{{ t('editor.saving') }}</span>
        </span>
      </button>

      <!-- Undo / Redo controls -->
      <div class="flex items-center gap-1 border-l border-border/60 pl-2">
        <button
          type="button"
          class="flex items-center gap-1.5 rounded border border-border px-2 py-1 text-xs text-text hover:bg-panel disabled:opacity-40"
          :disabled="!store.canUndo"
          :title="t('editor.undoTitle')"
          @click="store.undo()"
        >
          <UndoIcon class="h-3.5 w-3.5 shrink-0" />
          {{ t('editor.undoBtn') }}
        </button>
        <button
          type="button"
          class="flex items-center gap-1.5 rounded border border-border px-2 py-1 text-xs text-text hover:bg-panel disabled:opacity-40"
          :disabled="!store.canRedo"
          :title="t('editor.redoTitle')"
          @click="store.redo()"
        >
          <RedoIcon class="h-3.5 w-3.5 shrink-0" />
          {{ t('editor.redoBtn') }}
        </button>
      </div>

      <!-- Help and the shortcut sheet -->
      <button
        type="button"
        class="flex h-7 w-7 items-center justify-center rounded-full border border-border/60 bg-panel text-text-dim hover:bg-border/50 hover:text-text transition-all ml-1"
        :title="t('editor.help.title')"
        :aria-label="t('editor.help.title')"
        @click="showHelpModal = true"
      >
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"></path><path d="M12 17h.01"></path></svg>
      </button>
      <button
        type="button"
        class="flex h-7 w-7 items-center justify-center rounded-full border border-border/60 bg-panel text-text-dim hover:bg-border/50 hover:text-text transition-all"
        :title="t('editor.hotkeys.buttonTitle')"
        :aria-label="t('editor.hotkeys.buttonTitle')"
        @click="showHotkeys = true"
      >
        <KeyboardIcon class="h-3.5 w-3.5" />
      </button>

      <!-- Export controls -->
      <div class="ml-auto flex min-w-0 flex-wrap items-center gap-2 border-l border-border/60 pl-3">
        <select v-model="exportFormat" class="min-w-0 max-w-[7rem] rounded-lg border border-border bg-panel-2 px-2 py-1 text-xs text-text xl:max-w-[14rem]">
          <option value="wav">WAV</option>
          <option value="mp3">MP3</option>
          <option value="stems">{{ t('editor.exportStems') }}</option>
          <option value="dawproject">{{ t('editor.exportDawproject') }}</option>
        </select>
        <label v-if="exportFormat === 'wav' || exportFormat === 'mp3'" class="flex items-center gap-1.5 text-xs text-text-dim" :title="t('editor.exportToLibraryTitle')">
          <input v-model="exportToLibrary" type="checkbox" class="accent-accent1" :aria-label="t('editor.exportToLibrary')" :aria-description="t('editor.exportToLibraryTitle')" />
          {{ t('editor.exportToLibrary') }}
        </label>
        <button
          type="button"
          class="flex items-center gap-1.5 rounded-lg border border-border px-3 py-1.5 text-xs font-medium text-text transition-colors hover:bg-panel disabled:opacity-50"
          :disabled="exporting"
          @click="doExport"
        >
          <ExportIcon class="h-3.5 w-3.5 shrink-0" />
          {{ exporting ? `${t('editor.exporting')} ${exportProgress}` : t('editor.export') }}
        </button>
      </div>
    </div>

    <p v-if="store.loading || loadingAudio" class="text-xs text-text-dim">{{ t('common.loading') }}</p>
    <p v-if="store.error" class="rounded-lg bg-status-failed/10 p-2 text-xs text-status-failed">{{ store.error }}</p>
    <div v-if="audioNotes.job.active" class="flex items-center gap-2 rounded-lg bg-panel-2 p-2 text-xs text-text-dim" role="status" aria-live="polite">
      <span class="inline-block h-3 w-3 shrink-0 animate-spin rounded-full border-2 border-accent1 border-t-transparent" aria-hidden="true"></span>
      <span class="min-w-0 flex-1">{{ audioNotes.job.text }}</span>
      <span v-if="audioNotes.job.pct != null" class="h-1.5 w-28 shrink-0 overflow-hidden rounded-full bg-panel" aria-hidden="true">
        <span class="accent-gradient block h-full rounded-full" :style="{ width: `${Math.max(2, audioNotes.job.pct)}%` }"></span>
      </span>
      <button type="button" class="shrink-0 rounded border border-border px-2 py-0.5 hover:text-text" @click="audioNotes.job.cancel?.()">{{ t('sampler.editor.audioNotes.cancel') }}</button>
    </div>
    <p v-if="notice" class="flex items-start gap-2 rounded-lg bg-panel-2 p-2 text-xs text-text-dim" role="status">
      <span class="min-w-0 flex-1">{{ notice }}</span>
      <button v-if="!fromAudioBusy" type="button" class="shrink-0 hover:text-text" :aria-label="t('sampler.sound.close')" :title="t('sampler.sound.close')" @click="notice = ''">✕</button>
    </p>

    <template v-if="!store.loading && !loadingAudio">
      <!-- Playback toolbar -->
      <div class="flex flex-wrap items-center gap-3 rounded-lg border border-border/50 bg-panel/70 backdrop-blur-md p-2 shadow-sm shrink-0 z-30">
        <button
          type="button"
          class="flex h-8 w-8 shrink-0 items-center justify-center rounded-full accent-gradient text-white shadow-md shadow-accent1/30 transition-all duration-200 hover:scale-110 active:scale-95"
          :aria-label="store.playing ? t('editor.pause') : t('editor.play')"
          :title="store.playing ? t('editor.pause') : t('editor.play')"
          @click="store.playing ? pause() : play()"
        >
          <PlayIcon v-if="!store.playing" class="w-[13px] h-[13px]" />
          <PauseIcon v-else class="w-[13px] h-[13px]" />
        </button>
        <span class="shrink-0 whitespace-nowrap text-xs tabular-nums text-text-dim">
          <span v-if="rulerMode === 'bars'" class="mr-1.5 font-medium text-text" :title="t('editor.barBeatTitle')">{{ barBeat(store.playheadSec, store.project.bpm) }}</span>{{ formatTime(store.playheadSec) }} / {{ formatTime(store.totalDuration) }}
        </span>
        <label class="flex items-center gap-2 text-xs text-text-dim">
          {{ t('editor.zoom') }}
          <input
            type="range"
            min="10"
            max="200"
            :aria-label="t('editor.zoom')"
            :value="store.project.pxPerSecond"
            @input="store.setZoom(Number(($event.target as HTMLInputElement).value))"
          />
          <button type="button" class="flex items-center gap-1 px-1.5 py-0.5 rounded border border-border text-[11px] hover:bg-panel transition-colors active:scale-95" :title="t('editor.fitZoomTitle')" @click="fitZoom"><FitIcon class="h-3 w-3 shrink-0" />{{ t('editor.fitZoom') }}</button>
        </label>

        <label class="flex items-center gap-2 text-xs text-text-dim border-l border-border/60 pl-3">
          {{ t('editor.bpm') }}
          <input
            type="number"
            min="20"
            max="999"
            class="w-14 rounded border border-border bg-panel-2 px-1 py-0.5"
            :value="store.project.bpm || 120"
            @change="store.setBpm(Number(($event.target as HTMLInputElement).value))"
          />
        </label>
        
        <label class="flex items-center gap-1.5 text-xs text-text-dim" :title="t('editor.trackHeight')">
          <TrackHeightIcon class="h-3.5 w-3.5 shrink-0" />
          <input
            type="range"
            class="w-16"
            :min="LANE_HEIGHT_MIN"
            :max="LANE_HEIGHT_MAX"
            step="8"
            :aria-label="t('editor.trackHeight')"
            :value="laneHeight"
            @input="setLaneHeight(Number(($event.target as HTMLInputElement).value))"
          />
        </label>

        <div class="flex items-center overflow-hidden rounded border border-border" role="group" :aria-label="t('editor.tools.label')">
          <button
            v-for="(x, i) in TOOLS"
            :key="x.id"
            type="button"
            class="flex items-center px-2 py-1.5"
            :class="[tool === x.id ? 'bg-accent1/10 text-accent1' : 'text-text-dim hover:bg-panel', i ? 'border-l border-border' : '']"
            :aria-pressed="tool === x.id"
            :aria-label="t(`editor.tools.${x.id}`)"
            :title="`${t(`editor.tools.${x.id}`)} (${x.key})`"
            @click="tool = x.id"
          >
            <component :is="x.icon" class="h-3.5 w-3.5 shrink-0" />
          </button>
        </div>
        <button
          type="button"
          class="flex items-center overflow-hidden rounded border border-border text-xs font-medium tabular-nums"
          :title="t('editor.rulerTitle')"
          :aria-label="t('editor.rulerTitle')"
          :aria-pressed="rulerMode === 'bars'"
          @click="toggleRulerMode"
        >
          <span class="px-2 py-1" :class="rulerMode === 'time' ? 'bg-accent1/10 text-accent1' : 'text-text-dim'">{{ t('editor.rulerSeconds') }}</span>
          <span class="border-l border-border px-2 py-1" :class="rulerMode === 'bars' ? 'bg-accent1/10 text-accent1' : 'text-text-dim'">{{ t('editor.rulerBars') }}</span>
        </button>
        <!-- the magnet and its step stay together on one line -->
        <div class="flex shrink-0 items-center gap-1 whitespace-nowrap">
        <button
          type="button"
          class="flex items-center gap-1.5 rounded border px-2 py-1 text-xs font-medium"
          :class="store.project.snapEnabled ? 'border-accent1 text-accent1 bg-accent1/10' : 'border-border text-text-dim hover:bg-panel'"
          :aria-pressed="store.project.snapEnabled"
          :title="t('editor.snapTitle')"
          @click="store.toggleSnap()"
        >
          <MagnetIcon class="h-3.5 w-3.5 shrink-0" />
          {{ t('editor.snap') }}
        </button>
        <select
          class="rounded border border-border bg-panel-2 px-1 py-1 text-xs text-text"
          :aria-label="t('editor.snapResolution')"
          :title="t('editor.snapResolution')"
          :value="store.project.snapResolution ?? 'auto'"
          @change="onSnapResolution"
        >
          <option v-for="r in SNAP_RES_OPTIONS" :key="r" :value="r">{{ t(`editor.snapRes.${r.replace('/', '_')}`) }}</option>
        </select>
        </div>
        <button
          type="button"
          class="flex items-center gap-1.5 rounded border px-2 py-1 text-xs font-medium"
          :class="store.project.loopRegion?.enabled ? 'border-status-done text-status-done bg-status-done/10' : 'border-border text-text-dim hover:bg-panel'"
          :aria-pressed="!!store.project.loopRegion?.enabled"
          :title="t('editor.loopTitle')"
          @click="store.toggleLoop()"
        >
          <LoopIcon class="h-3.5 w-3.5 shrink-0" />
          {{ t('editor.loop') }}
        </button>
        <button
          type="button"
          class="flex items-center gap-1.5 rounded border px-2 py-1 text-xs font-medium"
          :class="metronomeOn ? 'border-accent1 text-accent1 bg-accent1/10' : 'border-border text-text-dim hover:bg-panel'"
          :aria-pressed="metronomeOn"
          :title="t('sampler.comforts.clickTip')"
          @click="toggleMetronome"
        >
          <ScoreIcon name="metro" class="h-3.5 w-3.5 shrink-0" />
          {{ t('sampler.comforts.click') }}
        </button>

        <div class="ml-auto flex min-w-0 flex-wrap items-center gap-x-4 gap-y-2">
          <!-- Stereo Master Meter -->
          <div class="hidden w-28 flex-col gap-1.5 xl:flex" :title="t('editor.masterLevels')" role="group" :aria-label="t('editor.masterLevels')">
            <!-- Left Channel -->
            <div class="flex items-center gap-1.5">
              <span class="text-[11px] font-bold text-text-dim w-2 text-right" aria-hidden="true">L</span>
              <div
                class="flex-1 h-1.5 rounded-full overflow-hidden bg-panel-2 shadow-inner relative border border-border/50"
                role="meter"
                :aria-label="t('editor.meterLeft')"
                aria-valuemin="0"
                aria-valuemax="100"
                :aria-valuenow="meterPercent(masterLevel.peakL)"
              >
                <div 
                  class="absolute left-0 top-0 bottom-0 bg-gradient-to-r from-accent1 to-accent2 transition-all duration-75 shadow-[0_0_8px_var(--color-accent1)]"
                  :style="{ width: Math.min(100, Math.pow(masterLevel.peakL, 0.5) * 100) + '%' }"
                ></div>
              </div>
            </div>
            <!-- Right Channel -->
            <div class="flex items-center gap-1.5">
              <span class="text-[11px] font-bold text-text-dim w-2 text-right" aria-hidden="true">R</span>
              <div
                class="flex-1 h-1.5 rounded-full overflow-hidden bg-panel-2 shadow-inner relative border border-border/50"
                role="meter"
                :aria-label="t('editor.meterRight')"
                aria-valuemin="0"
                aria-valuemax="100"
                :aria-valuenow="meterPercent(masterLevel.peakR)"
              >
                <div 
                  class="absolute left-0 top-0 bottom-0 bg-gradient-to-r from-accent1 to-accent2 transition-all duration-75 shadow-[0_0_8px_var(--color-accent1)]"
                  :style="{ width: Math.min(100, Math.pow(masterLevel.peakR, 0.5) * 100) + '%' }"
                ></div>
              </div>
            </div>
          </div>

          <button
            type="button"
            class="flex items-center gap-1.5 rounded border px-2 py-1 text-xs font-medium"
            :class="mixerOpen ? 'border-accent1 text-accent1 bg-accent1/10' : 'border-border text-text-dim hover:bg-panel'"
            :aria-pressed="mixerOpen"
            :title="t('editor.mixerTitle')"
            @click="mixerOpen = !mixerOpen"
          >
            <MixerIcon class="h-3.5 w-3.5 shrink-0" />
            {{ t('editor.mixer') }}
          </button>
          <button
            type="button"
            class="flex items-center gap-1.5 whitespace-nowrap rounded-lg border px-3 py-1.5 text-xs font-medium transition-all duration-200 active:scale-95"
            :class="showAiPanel ? 'border-accent1 bg-accent1/10 text-accent1' : 'border-accent1/50 text-text hover:bg-panel'"
            :aria-pressed="showAiPanel"
            :title="t('aiPart.buttonTitle')"
            @click="toggleAiPanel"
          >
            <SparklesIcon class="h-3.5 w-3.5 shrink-0" />
            {{ t('aiPart.button') }}
          </button>
          <button
            type="button"
            class="flex items-center gap-1.5 whitespace-nowrap rounded-lg border px-3 py-1.5 text-xs font-medium transition-all duration-200 active:scale-95"
            :class="showSfxPanel ? 'border-accent1 bg-accent1/10 text-accent1' : 'border-accent1/50 text-text hover:bg-panel'"
            :aria-pressed="showSfxPanel"
            :title="t('sfx.buttonTitle')"
            @click="toggleSfxPanel"
          >
            <SampleIcon class="h-3.5 w-3.5 shrink-0" />
            {{ t('sfx.button') }}
          </button>
          <button
            ref="addMenuBtn" type="button" aria-haspopup="menu" :aria-expanded="addMenuOpen"
            class="flex items-center gap-1.5 rounded-lg border border-border/60 px-3 py-1.5 text-xs font-medium text-text hover:bg-panel transition-all duration-200 active:scale-95"
            @click="toggleAddMenu"
          >
            <PlusIcon class="h-3.5 w-3.5 shrink-0" />
            {{ t('editor.addTrack') }}
          </button>
          <ClipMenu
            :open="clipMenu.open" :anchor="clipMenu.anchor" :at="clipMenu.at" :label="t('editor.clipMenu.label')" :entries="clipMenuEntries"
            @close="closeClipMenu" @pick="onClipMenuPick" @change="onClipMenuChange"
          />
          <WritePartPopover
            :open="writePart.open" :anchor="writePart.anchor" :lane-id="writePart.laneId" :roll-clip-id="showRollPanel ? rollClipId : null"
            @close="writePart.open = false" @placed="onPartPlaced"
          />
          <ScorePopover :open="addMenuOpen" :anchor="addMenuBtn" :label="t('editor.addTrack')" :width="340" @close="addMenuOpen = false">
            <div class="se-menu" role="menu">
              <button type="button" role="menuitem" class="it" @click="addMenuOpen = false; onAddLaneClick()"><span class="ic" style="color: #a855f7"><LibraryIcon /></span><span><b>{{ t('editor.start.library') }}</b><small>{{ t('editor.start.libraryHint') }}</small></span></button>
              <button type="button" role="menuitem" class="it" @click="addMenuOpen = false; fileInput?.click()"><span class="ic" style="color: #ec4899"><UploadIcon /></span><span><b>{{ t('editor.start.file') }}</b><small>{{ t('editor.start.fileHint') }}</small></span></button>
              <button type="button" role="menuitem" class="it" @click="addNoteLane('instrument')"><span class="ic" style="color: #06b6d4"><PianoKeysIcon /></span><span><b>{{ t('sampler.track.instrument') }}</b><small>{{ t('editor.start.instrumentHint') }}</small></span></button>
              <button type="button" role="menuitem" class="it" @click="addNoteLane('drums')"><span class="ic" style="color: #eab308"><ScoreIcon name="grid" /></span><span><b>{{ t('sampler.track.drums') }}</b><small>{{ t('editor.start.drumsHint') }}</small></span></button>
              <div class="hr" role="separator"></div>
              <button type="button" role="menuitem" class="it why" :disabled="!hasNotes" @click="importNotes"><span class="ic" style="color: var(--color-text-dim)"><ScoreIcon name="notes" /></span><span><b>{{ t('editor.start.notes') }}</b><small>{{ t(hasNotes ? 'editor.start.notesHint' : 'editor.start.notesNone') }}</small></span></button>
              <button type="button" role="menuitem" class="it" @click="importMidi"><span class="ic" style="color: var(--color-text-dim)"><ScoreIcon name="midi" /></span><span><b>{{ t('sampler.editor.add.midi') }}</b><small>{{ t('editor.start.midiHint') }}</small></span></button>
            </div>
          </ScorePopover>
          <input ref="fileInput" type="file" accept="audio/*,.mid,.midi,audio/midi" class="hidden" tabindex="-1" :aria-label="t('editor.start.file')" @change="onFileChosen" />
          <input ref="midiInput" type="file" accept=".mid,.midi,audio/midi" class="hidden" tabindex="-1" :aria-label="t('sampler.editor.add.midi')" @change="onMidiFile" />
        </div>
      </div>


      <!-- Work area: the timeline, with the AI arranger and the mixer docked above, beside or under it
           (drag a panel by its grip). The panels are teleported into these targets below. -->
      <div ref="workAreaEl" class="relative flex min-h-0 flex-1 gap-3">
        <div class="flex min-h-0 min-w-0 flex-1 flex-col gap-3">
          <div id="editor-dock-top" class="contents"></div>
          <FileImportProgress
            v-if="fileImport.state.active"
            :name="fileImport.state.name" :mode="fileImport.state.mode" :stage="fileImport.state.stage" :stem="fileImport.state.stem"
            :notes-state="fileImport.state.notesState" :done="fileImport.state.done" :error="fileImport.state.error"
            @stop="fileImport.stop" @retry="fileImport.retry"
          />
          <!-- some clips play tracks that are in the library's trash: one click puts them back -->
          <div
            v-if="trashedSources.length"
            class="flex shrink-0 flex-wrap items-center gap-x-3 gap-y-1.5 rounded-lg border border-status-queued/40 bg-status-queued/10 px-3 py-2 text-xs text-text"
            role="status"
          >
            <span class="min-w-0 flex-1">{{ t('editor.trashedSources', { n: trashedClipIds.size, names: trashedSources.map((x) => `«${x.title}»`).join(', ') }, trashedClipIds.size) }}</span>
            <span v-if="restoreError" class="text-status-failed" role="alert">{{ restoreError }}</span>
            <button
              type="button" class="shrink-0 rounded-md border border-status-queued/60 px-2.5 py-1 font-medium hover:bg-status-queued/15 disabled:opacity-50"
              :disabled="restoring" @click="restoreTrashed"
            >{{ t('editor.restoreFromTrash') }}</button>
          </div>
          <!-- unsaved changes from an earlier visit (a closed tab, a crash) were kept in this browser -->
          <div
            v-if="recoveryOffer"
            class="flex shrink-0 flex-wrap items-center gap-x-3 gap-y-1.5 rounded-lg border border-border/60 bg-panel-2 px-3 py-2 text-xs text-text"
            role="status"
          >
            <span class="min-w-0 flex-1">{{ t('editor.recovery.found', { time: recoveryTime }) }}</span>
            <button type="button" class="shrink-0 rounded-md border border-accent1/60 px-2.5 py-1 font-medium text-accent1 hover:bg-accent1/10" @click="restoreRecovery">{{ t('editor.recovery.restore') }}</button>
            <button type="button" class="shrink-0 rounded-md border border-border px-2.5 py-1 text-text-dim hover:bg-panel hover:text-text" @click="discardRecovery">{{ t('editor.recovery.discard') }}</button>
          </div>
          <!-- Timeline Container -->
          <!-- the tracks keep about three lanes in view (less on a short window) however much the panels want -->
          <div 
            ref="timelineScrollEl"
            class="flex-1 overflow-x-auto rounded-xl border border-border/60 bg-gradient-to-b from-panel-2/80 to-panel-2 shadow-inner lg:overflow-auto"
            :style="timelineSize"
            @wheel="onTimelineWheel"
            @pointerdown="onTimelinePointerDown"
          >
            <div
              class="min-w-max min-h-full flex flex-col relative" :class="dropNew && 'ring-2 ring-inset ring-accent1/60'"
              @dragover="onDragOverEmpty" @dragleave="onDragLeaveEmpty" @drop="onDropEmpty"
            >
              <!-- Timeline Ruler -->
              <div class="flex border-b border-border/60 bg-panel/60 backdrop-blur-md sticky top-0 z-20">
                <!-- Left empty corner (above track headers) -->
                <!-- (a track's colour is picked from its own colour strip) -->
                <div class="w-56 shrink-0 border-r border-border/60 bg-panel-2/90 sticky left-0 z-30"></div>
                <!-- Ruler Area -->
                <div
                  class="relative h-6 flex-1 cursor-pointer ml-3 ruler"
                  :style="{ minWidth: timelineWidthPx + 'px' }"
                  @click="onRulerClick"
                >
                  <div
                    v-for="mark in rulerMarks"
                    :key="mark.t"
                    class="absolute top-0 bottom-0 border-l border-border/40 pl-1 text-[11px] tabular-nums text-text-dim"
                    :style="{ left: mark.t * store.project.pxPerSecond + 'px' }"
                  >
                    {{ mark.label }}
                  </div>
                  <div
                    v-if="store.project.loopRegion?.enabled"
                    class="absolute top-0 bottom-0 z-10 bg-status-done/20 group cursor-grab"
                    :style="{ 
                      left: store.project.loopRegion.start * store.project.pxPerSecond + 'px',
                      width: (store.project.loopRegion.end - store.project.loopRegion.start) * store.project.pxPerSecond + 'px'
                    }"
                    @pointerdown="onLoopPointerDown('move', $event)"
                    @click.stop
                  >
                    <!-- Drag handles -->
                    <div
                      class="absolute top-0 bottom-0 left-0 w-1.5 cursor-ew-resize bg-status-done/50 hover:bg-status-done focus-visible:bg-status-done focus-visible:outline-2 focus-visible:outline-white"
                      role="slider"
                      tabindex="0"
                      :aria-label="t('editor.loopStart')"
                      :aria-valuemin="0"
                      :aria-valuemax="Number(store.project.loopRegion.end.toFixed(2))"
                      :aria-valuenow="Number(store.project.loopRegion.start.toFixed(2))"
                      @keydown="onLoopKeydown('start', $event)"
                      @pointerdown="onLoopPointerDown('start', $event)"
                    ></div>
                    <div
                      class="absolute top-0 bottom-0 right-0 w-1.5 cursor-ew-resize bg-status-done/50 hover:bg-status-done focus-visible:bg-status-done focus-visible:outline-2 focus-visible:outline-white"
                      role="slider"
                      tabindex="0"
                      :aria-label="t('editor.loopEnd')"
                      :aria-valuemin="Number(store.project.loopRegion.start.toFixed(2))"
                      :aria-valuemax="Number(Math.max(store.totalDuration, store.project.loopRegion.end).toFixed(2))"
                      :aria-valuenow="Number(store.project.loopRegion.end.toFixed(2))"
                      @keydown="onLoopKeydown('end', $event)"
                      @pointerdown="onLoopPointerDown('end', $event)"
                    ></div>
                  </div>
                  <div
                    class="absolute top-0 bottom-0 z-20 w-[2px] bg-accent1 shadow-[0_0_8px_var(--color-accent1)] pointer-events-none"
                    :style="{ left: store.playheadSec * store.project.pxPerSecond + 'px' }"
                  >
                    <div class="absolute -top-1 -left-1.5 h-3.5 w-3.5 rounded-full bg-accent1 shadow-[0_0_12px_var(--color-accent1)]"></div>
                  </div>
                </div>
              </div>

              <TimelineLane
                v-for="(lane, idx) in store.project.lanes"
                :key="lane.id"
                :lane="lane"
                :selected="selectedLane?.id === lane.id"
                :flash="flashLaneId === lane.id"
                :px-per-second="store.project.pxPerSecond"
                :buffers="buffers"
                :snap-candidates="snapCandidates"
                :grid-step-sec="gridStepSec"
                :line-step-sec="gridLineStepSec"
                :major-step-sec="Math.max(rulerStepSec, gridLineStepSec)"
                :snap-enabled="store.project.snapEnabled"
                :tool="tool"
                :height-px="laneHeight"
                :selected-clip-id="store.selectedClipId"
                :width-px="timelineWidthPx"
                :level="laneLevels[idx] ?? SILENT_LEVEL"
                :can-split="features.has('demucs') && splittableTrackId(lane) != null"
                :split="splits[lane.id] ?? null"
                @split-stems="splitLane(lane.id)"
                @cancel-split="cancelSplit(lane.id)"
                @update:settings="(v) => store.updateLaneSettings(lane.id, v, false)"
                @rename="(name) => store.renameLane(lane.id, name)"
                @move-clip="(p) => store.updateClip(p.clipId, { timelineStart: p.timelineStart })"
                @trim-clip="onTrimClip"
                @fade-clip="(p) => store.updateClip(p.clipId, { fadeInDuration: p.fadeInDuration, fadeOutDuration: p.fadeOutDuration })"
                @drag-end="store.commitSnapshot()"
                @drop-audio="(p) => onDropAudio(lane.id, p)"
                @select-lane="store.selectedLaneId = lane.id"
                @select-clip="(id) => { store.selectedClipId = id; store.selectedLaneId = lane.id; }"
                @remove-clip="(id) => store.removeClip(id)"
                @cut-clip="onCutClip"
                @erase-clip="(p) => store.eraseClipRange(p.clipId, p.from, p.to)"
                @remove-lane="store.removeLane(lane.id)"
                @toggle-warp="(payload) => onToggleWarp(lane.id, payload)"
                @toggle-mute="(payload) => onToggleMute(lane.id, payload)"
                @toggle-solo="(payload) => onToggleSolo(lane.id, payload)"
                @update-color="(colorId) => store.updateLaneColor(lane.id, colorId)"
                :sound-missing="laneSoundMissing(lane)"
                :sound-trashed="laneSoundTrashed(lane)"
                :freezing="freezes[lane.id] ?? null"
                @freeze="freezeLane(lane.id)"
                @write-part="(el) => openWritePart(lane.id, el)"
                @unfreeze="unfreezeLane(lane.id)"
                @dismiss-freeze="dismissFreeze(lane.id)"
                @clip-menu="openClipMenu"
                @new-note-clip="(time) => newNoteClipOn(lane.id, time)"
                @open-roll="openRoll"
                @set-sound="(v) => setLaneSoundFrom(lane.id, v)"
              />

              <!-- an empty project: how to start, each way with what it is for -->
              <EmptyStart
                v-if="projectEmpty && !loadingAudio" :scroller="timelineScrollEl" :busy="fileImport.state.active" :has-notes="hasNotes"
                @library="onAddLaneClick" @instrument="startWithNotes('instrument')" @drums="startWithNotes('drums')"
                @notes="importNotes" @file="takeFile"
              />

              <!-- Spacer to prevent the last track from touching the scrollbar -->
              <div v-if="!projectEmpty" class="h-8 shrink-0 w-full"></div>
            </div>
          </div>
          <!-- Notes, Mixer, Samples under the tracks: one at a time, a tab each -->
          <div v-if="bottomActive && bottomTabs.length > 1" class="-mb-1.5 flex shrink-0 items-center gap-1" role="tablist" :aria-label="t('editor.dock.bottom')">
            <button
              v-for="p in bottomTabs" :key="p" type="button" role="tab" :aria-selected="bottomActive === p"
              class="rounded-md px-2.5 py-1 text-xs transition-colors"
              :class="bottomActive === p ? 'bg-panel-2 font-medium text-text' : 'text-text-dim hover:bg-panel hover:text-text'"
              @click="pickTab(p)"
            >{{ t(`editor.dock.tabs.${p}`) }}</button>
          </div>
          <div id="editor-dock-bottom" class="contents"></div>
          <p v-if="exportError" class="rounded-lg bg-status-failed/10 p-2 text-xs text-status-failed">{{ exportError }}</p>
          <p v-if="exportedOk" class="rounded-lg bg-panel-2 p-2 text-xs text-text-dim">{{ exportedKind === 'noDownload' ? t('editor.exportedNoDownload') : exportedKind === 'daw' ? t('editor.exportedForDaw') : exportedKind === 'library' ? t('editor.exportedAsNewTrack') : t('editor.exportedFileOnly') }}</p>
        </div>
        <div
          v-show="rightDockUsed" id="editor-dock-right" class="flex min-h-0 w-[26rem] shrink-0 flex-col gap-3 overflow-y-auto"
          :class="rightDockOverlay && 'absolute bottom-0 right-0 top-0 z-30 rounded-xl bg-bg/95 shadow-[0_12px_40px_rgba(0,0,0,.5)] backdrop-blur-md'"
        ></div>

        <!-- Drop zones while a panel is dragged by its grip -->
        <div v-if="draggingPanel" class="pointer-events-none absolute inset-0 z-40" aria-hidden="true">
          <div
            v-for="z in DROP_ZONES"
            :key="z.side"
            class="absolute flex items-center justify-center rounded-xl border-2 border-dashed text-sm font-medium transition-colors"
            :class="dropSide === z.side ? 'border-accent1 bg-accent1/15 text-text' : 'border-border/70 bg-bg/50 text-text-dim'"
            :style="z.style"
          >
            {{ t(`editor.dock.${z.side}`) }}
          </div>
        </div>
      </div>

      <Teleport v-if="aiPanelMounted" defer :to="`#editor-dock-${placeOf('ai')}`">
        <AiPartPanel v-show="showAiPanel" :dock="placeOf('ai')" :buffers="buffers" @play-from="playFrom" @close="showAiPanel = false" @guide="showArrangerGuide = true">
          <template #handle>
            <DockHandle :side="docks.ai" :label="t('editor.dock.moveArranger')" @move="(side) => (docks.ai = side)" @drag-start="(e) => onDockDragStart('ai', e)" />
          </template>
        </AiPartPanel>
      </Teleport>
      <Teleport v-if="sfxPanelMounted" defer :to="`#editor-dock-${placeOf('sfx')}`">
        <SfxPanel v-show="showSfxPanel" :dock="placeOf('sfx')" :buffers="buffers" @play-from="playFrom" @close="showSfxPanel = false">
          <template #handle>
            <DockHandle :side="docks.sfx" :label="t('editor.dock.moveSfx')" @move="(side) => (docks.sfx = side)" @drag-start="(e) => onDockDragStart('sfx', e)" />
          </template>
        </SfxPanel>
      </Teleport>
      <Teleport v-if="rollPanelMounted" defer :to="`#editor-dock-${placeOf('roll')}`">
        <RollPanel
          v-show="showRollPanel" :dock="placeOf('roll')" :clip-id="rollClipId"
          :hold-note="holdLaneNote" :transport-sec="transportSec"
          @close="showRollPanel = false" @edited="noteEdited" @seek="seek" @audition="auditionLane"
          @record="recordWithCountIn" @stop-record="pause" @write-part="openWritePart"
        >
          <template #handle>
            <DockHandle :side="docks.roll" :label="t('sampler.editor.moveRoll')" @move="(side) => (docks.roll = side)" @drag-start="(e) => onDockDragStart('roll', e)" />
          </template>
        </RollPanel>
      </Teleport>
      <Teleport defer :to="`#editor-dock-${placeOf('mixer')}`">
        <!-- Channel Strip Panel: the mixer with its effects -->
        <div
          v-show="mixerOpen"
          class="flex w-full gap-2 rounded-lg border border-border/60 bg-panel/70 p-3 shadow-sm backdrop-blur-md"
          :class="placeOf('mixer') === 'right' ? 'shrink-0 flex-col' : 'items-start overflow-x-hidden lg:max-h-[42svh] lg:min-h-[7rem] lg:overflow-y-auto'"
        >
          <DockHandle class="self-start" :side="docks.mixer" :label="t('editor.dock.moveMixer')" @move="(side) => (docks.mixer = side)" @drag-start="(e) => onDockDragStart('mixer', e)" />
          <div class="flex min-w-0 flex-1 gap-4" :class="placeOf('mixer') === 'right' ? 'flex-col' : 'items-start'">
            <!-- Left sidebar (Channel Strip) -->
            <div class="flex-1 min-w-0 flex flex-col gap-2">
              <ChannelStrip
                v-if="selectedLane"
                :model-value="selectedLane.settings"
                :label="(selectedLane?.name || '') + ' ' + t('editor.settings')"
                show-pan-mute-solo
                show-meter
                :level="selectedLaneLevel.peak || 0"
                :clipping="selectedLaneLevel.clipping || false"
                @update:model-value="(v) => store.updateLaneSettings(selectedLane!.id, v, false)"
                @commit="store.commitSnapshot()"
                @reset="store.updateLaneSettings(selectedLane!.id, defaultChannelSettings())"
              />
              <div v-else class="flex h-24 items-center justify-center rounded-xl border border-border/50 bg-panel-2/30 p-4 text-xs text-text-dim text-center w-full">
                {{ t('editor.selectTrackToEdit') }}
              </div>
            </div>
      
            <!-- Master Channel -->
            <div class="flex-1 min-w-0">
              <ChannelStrip
                :model-value="masterAsChannel"
                :label="t('editor.master')"
                @update:model-value="(v) => (masterAsChannel = v)"
                @commit="store.commitSnapshot()"
                @reset="store.updateMasterSettings(defaultMasterSettings())"
              />
            </div>
          </div>
        </div>
      </Teleport>
    </template>

    <FileImportDialog v-if="fileImport.state.asking" :file="fileImport.state.asking" @pick="fileImport.start" @close="fileImport.state.asking = null" />
    <LibraryPicker v-if="pickerOpenForNewLane" @pick="onPickForNewLane" @close="pickerOpenForNewLane = false" />
    <EditorHelpModal
      :show="showHelpModal"
      @close="showHelpModal = false"
      @open-guide="showHelpModal = false; showArrangerGuide = true"
      @open-hotkeys="showHelpModal = false; showHotkeys = true"
    />
    <EditorHotkeysModal :show="showHotkeys" @close="showHotkeys = false" />
    <AiArrangerGuide :open="showArrangerGuide" @close="showArrangerGuide = false" />
  </div>
</template>
