<script setup lang="ts">
// ACE Music V1 Flash (a test engine), laid out like YuE2's form: the lyrics (blocks or text, unfolding over the form),
// the style, the Melody button with its ways (ACE Music makes it up, with the notes written first or not; ACE Music
// writes the notes and the user fixes them; the user's own notes; a cover of a track), the length and Create.
// Rarely changed things (the musical frame, the seed, sampling per stage, the sampler) wait under Settings.
import { computed, nextTick, onBeforeUnmount, reactive, ref, toRaw, watch, watchEffect } from 'vue'
import { storeToRefs } from 'pinia'
import { useI18n } from 'vue-i18n'
import { useAceMusicStore } from '../../stores/aceMusic'
import type { AmCoverSource, AmGenerateParams, AmMelody, AmSampling, AmStage } from '../../stores/aceMusic'
import PresetMenu from '../../components/shared/PresetMenu.vue'
import { normalizeNotesFrom, useScoreWorkspace } from '../../stores/scoreWorkspace'
import { useYue2Store } from '../../stores/yue2'
import { useFeaturesStore } from '../../stores/features'
import { useEngineStart } from '../../composables/useEngineStart'
import { useOrchestratorStore } from '../../stores/orchestrator'
import EngineStartNotice from '../../components/shared/EngineStartNotice.vue'
import { useFormDraft } from '../../composables/useFormDraft'
import { useNotesView } from '../../composables/useNotesView'
import { uploadTrack } from '../../api/tracks'
import * as amApi from '../../api/aceMusic'
import type { AmExample } from '../../api/aceMusic'
import { useLyricsUnfold } from '../../composables/useLyricsUnfold'
import LyricsUnfoldButton from '../../components/shared/LyricsUnfoldButton.vue'
import LyricsUnfoldSummary from '../../components/shared/LyricsUnfoldSummary.vue'
import LengthRow from '../../components/shared/LengthRow.vue'
import '../../components/shared/engineForm.css'
import { vEfFoot, vEfPanel, onCreateShortcut, CREATE_KEYS } from '../../components/shared/engineForm'
import LyricsSheet from '../yue2/LyricsSheet.vue'
import MelodyCheck from '../yue2/MelodyCheck.vue'
import ScoreCard from '../yue2/ScoreCard.vue'
import NotesDriftNote from '../yue2/NotesDriftNote.vue'
import NotesAsideNote from '../yue2/NotesAsideNote.vue'
import NotesSungLine from '../yue2/NotesSungLine.vue'
import NotesTakenLine from '../yue2/NotesTakenLine.vue'
import { lyricsDrifted } from '../../utils/notesDrift'
import { notesWriteError } from '../../utils/notesWriteError'
import { notesFrame } from '../../utils/notesFrame'
import { abcNoteCounts, noSungLines } from '../../utils/abcInstrumental'
import { useNotesAutoAside } from '../../composables/useNotesAutoAside'
import ScoreIcon from '../../components/score/ScoreIcon.vue'
import HelpIconButton from '../../components/shared/HelpIconButton.vue'
import HelpModal from '../../components/shared/HelpModal.vue'
import HelpBody from '../../components/shared/help/HelpBody.vue'
import PromptHelp from '../../components/shared/help/PromptHelp.vue'
import HelpSection from '../../components/shared/help/HelpSection.vue'
import HelpList from '../../components/shared/help/HelpList.vue'
import HelpTable from '../../components/shared/help/HelpTable.vue'
import ParamGroups from '../../components/shared/params/ParamGroups.vue'
import { resetRow, rowMarked } from '../../components/shared/params/types'
import type { ParamGroupSpec, ParamRowSpec, ParamSlider } from '../../components/shared/params/types'
import PianoKeysIcon from '../../components/shared/icons/PianoKeysIcon.vue'
import MelodySwitch from '../../components/shared/sheet/MelodySwitch.vue'
import { useSheetMelody } from '../../components/shared/sheet/useMelodyStrips'
import AssistantButton from '../create/AssistantButton.vue'
import AssistantNote from '../create/AssistantNote.vue'
import AssistantDialog from '../create/AssistantDialog.vue'
import { publishFormFields, writingField } from '../create/assistantRun'
import { noteInsert } from '../create/insertNotes'
import FormModeToggle from '../../components/shared/FormModeToggle.vue'
import { formMode } from '../../composables/useFormMode'
import { useTakeMaking } from '../create/takeMaking'
import SheetStart from '../../components/shared/sheet/SheetStart.vue'
import SoundRow from '../../components/shared/sheet/SoundRow.vue'
import SummaryLine from '../../components/shared/sheet/SummaryLine.vue'
import SeedInline from '../../components/shared/sheet/SeedInline.vue'
import SeedField from '../../components/shared/sheet/SeedField.vue'
import type { SummaryItem } from '../../components/shared/sheet/SummaryLine.vue'
import InspectorPanel from '../../components/shared/sheet/InspectorPanel.vue'
import InspectorSection from '../../components/shared/sheet/InspectorSection.vue'
import { useInspector } from '../../components/shared/sheet/useInspector'
import type { InspSection } from '../../components/shared/sheet/useInspector'
import ParamCell from '../../components/shared/params/ParamCell.vue'
import ChevronIcon from '../../components/shared/icons/ChevronIcon.vue'
import LibraryIcon from '../../components/shared/icons/LibraryIcon.vue'
import UploadIcon from '../../components/shared/icons/UploadIcon.vue'
import SingerRow from './SingerRow.vue'
import SingerDialog from './SingerDialog.vue'
import CoverOptions from './CoverOptions.vue'
import PlanDialog from './PlanDialog.vue'
import RemixChip from './RemixChip.vue'
import { remixBpmOk, remixFromDraft } from '../../utils/songChange'
import { useSingerStore } from '../../stores/singer'
import { singerErrorKey, singerFromDraft, singerToDraft } from '../../utils/singer'
import type { AmSinger } from '../../utils/singer'
import { cleanPath, COVER_BPM, coverFromDraft, isFullPath, LORA_SCALE_MAX, loraName, refToDraft, styleFromDraft } from '../../utils/aceMusicRefs'
import type { AmDitLora, AmStyleRef } from '../../utils/aceMusicRefs'
import type { LoraKind } from '../../api/aceMusicLoras'
import LoraFields from './LoraFields.vue'
import { keptPlanFromDraft, planFits } from '../../utils/aceMusicPlan'
import type { AmPlan } from '../../utils/aceMusicPlan'
import type { PlanRequest } from '../../api/aceMusicVoice'
import LibraryPicker from '../../components/editor/LibraryPicker.vue'
import { defaultTitle } from '../../utils/songTitle'

const { t, tm } = useI18n()
const store = useAceMusicStore()
const yue = useYue2Store()
const features = useFeaturesStore()
const ws = useScoreWorkspace()
const notesView = useNotesView()
const { createLabel, ensure: ensureEngine, running: engineRunning, error: engineError } = useEngineStart('ace_music')
/** The lyrics unfolded over the whole form column (lg up, in memory only). Whatever brings a hidden field into view
 *  folds them first: a failed check, an insert that touches more than the words, Settings or the Melody panel opening. */
const { unfolded, toggle: toggleUnfold, fold } = useLyricsUnfold('ace_music')
const making = useTakeMaking()

const caption = ref('')
const lyrics = ref('')
const duration = ref<number | null>(60)
const seed = ref<number | null>(null)
const count = ref<1 | 2 | 3 | 4>(2)
const bpm = ref<number | null>(null)
const keyscale = ref('')
const timesignature = ref<number | null>(null)
const { melody, coverSource, singer, styleRef, keptPlan, remixSource } = storeToRefs(store)
const singerWindow = useSingerStore()
/** The singer in the draft: a string (the draft keeps plain values). One chosen since, or a cover
 *  asked for from another page, stays over the draft's. */
const singerDraft = computed<string>({ get: () => singerToDraft(singer.value), set: (v) => { const s = singerFromDraft(v); if (s && !singer.value && !coverSource.value) store.setSinger(s) } })
/** The same for the cover (the one set aside for a singer too), the sound and what is left of a take's plan. */
const coverDraft = computed<string>({
  get: () => refToDraft(coverSource.value ?? store.singerCover),
  set: (v) => {
    const c = coverFromDraft<AmCoverSource>(v)
    if (!c || coverSource.value || store.singerCover || store.remixSource) return
    if (singer.value) store.singerCover = c
    else store.coverSource = c
  },
})
/** The song to remix; restored after the singer and the cover, which it cannot stand beside. */
const remixDraft = computed<string>({
  get: () => refToDraft(remixSource.value),
  set: (v) => { const r = remixFromDraft(v); if (r && !remixSource.value && !coverSource.value && !store.singerCover && !singer.value) store.remixSource = r },
})
const styleDraft = computed<string>({ get: () => refToDraft(styleRef.value), set: (v) => { const s = styleFromDraft(v); if (s && !styleRef.value) store.setStyleRef(s) } })
const keptPlanDraft = computed<string>({ get: () => refToDraft(keptPlan.value), set: (v) => { const p = keptPlanFromDraft(v); if (p && !keptPlan.value) store.keptPlan = p } })
const STAGES: AmStage[] = ['plan', 'abc', 'music']
const SAMPLING_KEYS = ['temperature', 'top_k', 'top_p', 'penalty', 'window'] as const
type SamplingKey = (typeof SAMPLING_KEYS)[number]
const blank = (): AmSampling => ({ temperature: null, top_k: null, top_p: null, penalty: null, window: null })
// the engine's own defaults per stage (acemusic/options.py SAMPLING_DEFAULTS): an empty field means these
const DEFAULTS: Record<AmStage, Record<SamplingKey, number>> = {
  plan: { temperature: 1, top_k: 30, top_p: 0.9, penalty: 1, window: 0 },
  abc: { temperature: 0.7, top_k: 30, top_p: 0.9, penalty: 1.005, window: 100 },
  music: { temperature: 1, top_k: 100, top_p: 0.95, penalty: 1.2, window: 50 },
}
const sampling = reactive<Record<AmStage, AmSampling>>({ plan: blank(), abc: blank(), music: blank() })
const sampler = ref('')
const steps = ref<number | null>(null)
const cfgScale = ref<number | null>(null)
// off = the song is rendered once at the end; on = the engine renders while it writes (listening while it is made)
const streaming = ref(true)
const lockCaption = ref(false)
/** The filter against hiss: its strength, null = off. */
const hissyfilter = ref<number | null>(null)
/** The LoRA for the audio model: its file or folder on this computer ('' = none) and how strong it is (null = 1). */
const loraPath = ref('')
const loraScale = ref<number | null>(null)
/** The same for the language model: the melody and how the words are sung. */
const lmLoraPath = ref('')
const lmLoraScale = ref<number | null>(null)
const submitting = ref(false)
const error = ref('')
/** The form's notes are the ones ACE Music wrote ("ACE Music writes, I fix"; edits keep it). Notes that come from
 *  anywhere else (an import, a take, YuE2, an empty score started by hand) are the user's own. Kept in the shared
 *  description of the notes (ws.from), which both forms read. */
const aceNotes = computed(() => ws.from.kind === 'ace')
/** The words and the style the notes were last sung or confirmed with (as YuE2's form keeps its own): a big change of
 *  the words is said, the words and the style both changed set the notes aside by themselves. */
const notesLyrics = ref('')
const notesStyle = ref('')
/** The notes' `notesRev` this baseline belongs to (see the workspace store). */
const notesBaseRev = ref(0)

// The notes and their shared state (sung or set aside, whose) are the workspace store's, kept by it for both engines
// (it took them once from the older drafts, this one's "melody: 'notes'" and "notesByAce" too).
let draftHasBase = false
try {
  const d = JSON.parse(localStorage.getItem('remiqora.draft.ace_music') || 'null') as Record<string, unknown> | null
  draftHasBase = !!d && typeof d.notesLyrics === 'string'
} catch { /* a broken draft: the form starts empty */ }
useFormDraft('ace_music', { caption, lyrics, duration, seed, count, bpm, keyscale, timesignature, melody, sampler, steps, cfgScale, streaming, lockCaption, hissyfilter, loraPath, loraScale, lmLoraPath, lmLoraScale, singer: singerDraft, cover: coverDraft, remix: remixDraft, styleRef: styleDraft, keptPlan: keptPlanDraft, notesLyrics, notesStyle, notesBaseRev, plan: sampling.plan, abc: sampling.abc, music: sampling.music })
// the melody here is ACE Music's own way for when the notes are not sung ('plan' or 'new'); "sung" is the shared state
if (melody.value !== 'new' && melody.value !== 'plan') melody.value = 'plan'
if (!draftHasBase) { notesLyrics.value = lyrics.value; notesStyle.value = caption.value }
// the notes changed (or were sung again) while this form was not there (not opened yet, or in YuE2 before a reload):
// they are the notes of this form's words and style as they are, as the watch below would have made them
if (notesBaseRev.value !== ws.notesRev) {
  notesLyrics.value = lyrics.value
  notesStyle.value = caption.value
  notesBaseRev.value = ws.notesRev
}

// the shared score (the workspace store keeps it over a reload): its editor starts from the restored notes
ws.formEditor()
/** The library picker: a cover's track ("Cover"), or a song to take the notes from ("Mine" → From a song). */
const pickerFor = ref<null | 'cover' | 'notes'>(null)

// ---- Settings: what a song does not need to be made (the frame, the seed, the tuning), a panel over the form ----
// Settings are the sheet's inspector now ("Detailed": Melody, Length, Parameters, Fine tuning; useInspector)
const insp = useInspector('ace_music')
/** At most one section open: a header opens its own and closes the other; the open one's header closes it. */
function toggleSection(sec: InspSection): void { insp.toggle(sec) }
/** Brings a field's area into view: the lyrics fold back; the inspector opens on the section that holds it. */
function showArea(area: 'song' | 'melody' | 'length' | 'lora' | 'settings'): void {
  fold()
  if (area === 'song') return
  formMode.value = 'detailed'
  insp.section.value = area === 'settings' ? 'fine' : area
}

const hasScore = computed(() => !!ws.formAbc.trim())
const scoreBars = computed(() => ws.formEditor().score.value.bars)
// notes sent from elsewhere ("Sing with ACE Music" on a fresh page) that no YuE2 form is there to take
watch(() => yue.pendingAbcInsert, (abc) => {
  if (!abc || features.has('yue2')) return
  ws.formEditor().expectNewSong()
  ws.formAbc = abc
  ws.from = normalizeNotesFrom(yue.pendingAbcFrom)
  ws.sing()
  yue.clearPendingAbcInsert()
}, { immediate: true, flush: 'post' })
// Any change of the notes makes them the notes of the words and the style as they are now; notes set aside and sung
// again (here, in YuE2's form, from a take) too: the store bumps `notesRev` for both. Sync, so an undo snapshot's own
// baseline, set right after, wins.
watch(() => ws.notesRev, (rev) => {
  notesLyrics.value = lyrics.value
  notesStyle.value = caption.value
  notesBaseRev.value = rev
}, { flush: 'sync' })
// what the workspace shows beside this form: its words, its style, its name
watchEffect(() => {
  if (notesView.engine.value !== 'ace_music') return
  ws.lyrics = lyrics.value
  ws.style = caption.value
  ws.title = defaultTitle({ lyrics: lyrics.value, style: caption.value })
  ws.plan = 'full'
})

// Fields lit up for a moment after a reuse or its undo (the class is `idea-flash`).
const flash = reactive<Record<string, boolean>>({})
const flashTimers: Record<string, ReturnType<typeof setTimeout>> = {}
async function flashFields(keys: string[]) {
  for (const k of keys) flash[k] = false
  await nextTick() // so the class restarts the animation
  for (const k of keys) {
    flash[k] = true
    clearTimeout(flashTimers[k])
    flashTimers[k] = setTimeout(() => { flash[k] = false }, 1600)
  }
}
const copySampling = (): Record<AmStage, AmSampling> => ({ plan: { ...sampling.plan }, abc: { ...sampling.abc }, music: { ...sampling.music } })

/** The current values of the fields `p` will change, in the vocabulary applyInsert reads ("Put back"). */
function snapshotFor(p: Partial<AmGenerateParams>): Partial<AmGenerateParams> {
  const snap: Partial<AmGenerateParams> = {}
  if (p.caption != null) snap.caption = caption.value
  if (p.lyrics != null) snap.lyrics = lyrics.value
  if (p.duration !== undefined) snap.duration = duration.value
  if (p.seed !== undefined) snap.seed = seed.value
  if (p.bpm !== undefined) snap.bpm = bpm.value
  if (p.keyscale !== undefined) snap.keyscale = keyscale.value
  if (p.timesignature !== undefined) snap.timesignature = timesignature.value
  // the melody choice is ACE Music's own way and the notes' shared state (sung or set aside), which go back together;
  // the score goes back with the choice it was part of, and with where it came from and its words
  if (p.melody || p.sung !== undefined || p.score !== undefined || store.pendingNewSong) { snap.melody = melody.value; snap.sung = ws.sung }
  if (p.score !== undefined) {
    snap.score = ws.formAbc
    snap.from = { ...ws.from }
    snap.notesLyrics = notesLyrics.value
    snap.notesStyle = notesStyle.value
  }
  if (p.sampling) snap.sampling = copySampling()
  if (p.sampler !== undefined) snap.sampler = sampler.value
  if (p.steps !== undefined) snap.steps = steps.value
  if (p.cfgScale !== undefined) snap.cfgScale = cfgScale.value
  if (p.streaming !== undefined) snap.streaming = streaming.value
  if (p.lockCaption !== undefined) snap.lockCaption = lockCaption.value
  if (p.hissyfilter !== undefined) snap.hissyfilter = hissyfilter.value
  if (p.ditLora !== undefined) snap.ditLora = loraSet('dit')
  if (p.lmLora !== undefined) snap.lmLora = loraSet('lm')
  // an undoable insert lets go of the cover's track, and a take brings its singer or none (store.applySinger)
  return { ...snap, ...store.singerSnapshot(p) }
}

// "Reuse" on a take of this engine, or "Cover" on any track, puts settings here; a reuse is undoable and lit up
function applyInsert(p: typeof store.pendingInsert) {
  if (!p) return
  const newSong = store.pendingNewSong
  // anything besides the words brings fields into play that the unfolded lyrics hide
  if (Object.keys(p).some((k) => k !== 'lyrics')) fold()
  const undoable = store.pendingUndoable
  const lit = undoable || store.pendingFlash
  if (undoable) store.insertUndo = snapshotFor(p)
  // "Sing to these notes"' own insert: its "Put back as it was" keeps this snapshot even if the idea line's offer goes
  if (undoable && store.pendingTaken && store.taken) store.taken.undo = store.insertUndo
  const touched: string[] = []
  const singerBefore = singerToDraft(singer.value)
  const coverBefore = refToDraft(coverSource.value)
  const soundBefore = refToDraft(styleRef.value)
  store.applySinger(p, undoable)
  if (singerToDraft(singer.value) !== singerBefore) touched.push('singer')
  if (refToDraft(coverSource.value) !== coverBefore) touched.push('cover')
  if (refToDraft(styleRef.value) !== soundBefore) touched.push('sound')
  void singerWindow.findTitles()
  if (p.caption != null) { caption.value = p.caption; touched.push('caption') }
  if (p.lyrics != null) { lyrics.value = p.lyrics; touched.push('lyrics') }
  if (p.duration !== undefined) { duration.value = p.duration; touched.push('duration') }
  if (p.seed !== undefined) { seed.value = p.seed; touched.push('seed') }
  if (p.bpm !== undefined) { bpm.value = p.bpm ?? null; touched.push('bpm') }
  if (p.keyscale !== undefined) { keyscale.value = p.keyscale ?? ''; touched.push('key') }
  if (p.timesignature !== undefined) { timesignature.value = p.timesignature ?? null; touched.push('metre') }
  // a take brings a new song: undo in the score does not go back into the old one
  // (notes taken away are a step of the score's own history: Ctrl+Z in Notes brings them back)
  if (p.score !== undefined && p.score !== ws.formAbc) { if (p.score.trim()) ws.formEditor().expectNewSong(); ws.formAbc = p.score }
  // where the notes came from: said by the insert (a take, a track) or the snapshot; other notes are the user's own
  if (p.from) ws.from = normalizeNotesFrom(p.from)
  else if (p.score !== undefined) ws.from = { kind: 'own' }
  // after the draft: notes sent here from another page are to be sung ('notes'); another way of ACE Music's sets the
  // notes aside, in both engines (one state); an undo snapshot says both
  if (p.melody) {
    if (p.melody === 'notes') ws.sing()
    else { melody.value = p.melody; if (p.sung !== true) ws.setAside('hand') }
    touched.push('melody')
  }
  if (p.sung === true) ws.sing()
  else if (p.sung === false) ws.setAside('hand')
  // the words and the style the notes were sung with, from an undo snapshot (after the choice above, whose watch sets them)
  // (notes a take brings were sung to the words and the style it brings, even when they are the same notes as before)
  if (typeof p.notesLyrics === 'string') notesLyrics.value = p.notesLyrics
  else if (p.score?.trim()) notesLyrics.value = lyrics.value
  if (typeof p.notesStyle === 'string') notesStyle.value = p.notesStyle
  else if (p.score?.trim()) notesStyle.value = caption.value
  // a new song (the assistant's, the idea's): notes sung in the form are set aside, in YuE2's form too, and ACE Music
  // makes up the melody; the snapshot above keeps the choice for "Put back"
  if (newSong && !p.melody && p.score === undefined && ws.sung && hasScore.value) { ws.setAside('newSong'); touched.push('melody') }
  // every field the take did not set is back to its default (empty)
  if (p.sampling) {
    for (const st of STAGES) Object.assign(sampling[st], blank(), p.sampling[st])
    touched.push('more')
  }
  if (p.sampler !== undefined) sampler.value = p.sampler
  if (p.steps !== undefined) steps.value = p.steps ?? null
  if (p.cfgScale !== undefined) cfgScale.value = p.cfgScale ?? null
  if (p.streaming !== undefined) { streaming.value = p.streaming; touched.push('more') }
  if (p.lockCaption !== undefined) { lockCaption.value = p.lockCaption; touched.push('lock') }
  if (p.hissyfilter !== undefined) { hissyfilter.value = p.hissyfilter ?? null; touched.push('more') }
  if (p.ditLora !== undefined) {
    loraPath.value = p.ditLora?.path ?? ''
    loraScale.value = p.ditLora && p.ditLora.scale !== 1 ? p.ditLora.scale : null
    touched.push('lora')
  }
  if (p.lmLora !== undefined) {
    lmLoraPath.value = p.lmLora?.path ?? ''
    lmLoraScale.value = p.lmLora && p.lmLora.scale !== 1 ? p.lmLora.scale : null
    touched.push('lora')
  }
  // a cover's length is its source's unless one is typed
  if (store.coverSource && p.duration === undefined) duration.value = null
  store.clearPendingInsert()
  if (lit) void flashFields(touched)
}
watch(() => store.pendingInsert, applyInsert, { immediate: true })

// ---- Presets: the form as it is, under a name, kept in this browser (as the other three forms keep theirs) ----
// Not the notes: they are the shared score of Notes, not a setting. The melody way ('plan' / 'new') goes back only
// while the notes are not sung, so a preset never sets the user's notes aside by itself.
interface AmPreset {
  name: string; caption: string; lyrics: string; duration: number | null; seed: number | null
  bpm: number | null; keyscale: string; timesignature: number | null; melody: AmMelody
  sampling: Record<AmStage, AmSampling>; sampler: string; steps: number | null; cfgScale: number | null
  streaming: boolean; lockCaption: boolean
  /** Missing in the presets saved before there was one. */
  singer?: AmSinger | null
  cover?: AmCoverSource | null
  styleRef?: AmStyleRef | null
  hissyfilter?: number | null
  ditLora?: AmDitLora | null
  lmLora?: AmDitLora | null
}
const PRESETS_KEY = 'ace_music_presets'
const presets = ref<AmPreset[]>([])
const selectedPresetName = ref('')
try {
  const raw = localStorage.getItem(PRESETS_KEY)
  const list: unknown = raw ? JSON.parse(raw) : []
  if (Array.isArray(list)) presets.value = list.filter((p): p is AmPreset => !!p && typeof (p as AmPreset).name === 'string')
} catch { /* unreadable: start without presets */ }
function storePresets(): void {
  try { localStorage.setItem(PRESETS_KEY, JSON.stringify(presets.value)) } catch { /* not remembered */ }
}
function saveCurrentPreset(name: string): void {
  name = name.trim()
  if (!name) return
  const preset: AmPreset = {
    name, caption: caption.value, lyrics: lyrics.value, duration: duration.value, seed: seed.value,
    bpm: bpm.value, keyscale: keyscale.value, timesignature: timesignature.value, melody: melody.value,
    sampling: copySampling(), sampler: sampler.value, steps: steps.value, cfgScale: cfgScale.value,
    streaming: streaming.value, lockCaption: lockCaption.value, singer: singer.value ? { ...singer.value } : null,
    cover: coverSource.value ? { ...coverSource.value } : null, styleRef: styleRef.value ? { ...styleRef.value } : null,
    hissyfilter: hissyfilter.value, ditLora: loraSet('dit'), lmLora: loraSet('lm'),
  }
  const i = presets.value.findIndex((p) => p.name === name)
  if (i !== -1) presets.value[i] = preset
  else presets.value.push(preset)
  storePresets()
  selectedPresetName.value = name
}
function applyPreset(name: string): void {
  const p = presets.value.find((x) => x.name === name)
  if (!p) return
  selectedPresetName.value = name
  // through the same insert as a reuse: the changed fields flash and the idea line's "Put back" brings the old values
  // back. A preset saved with an empty description or words leaves the current text alone, and so does one
  // without a singer or a sound the ones of the form.
  const params: Partial<AmGenerateParams> = {
    duration: p.duration ?? null, seed: p.seed ?? null, bpm: p.bpm ?? null, keyscale: p.keyscale ?? '',
    timesignature: p.timesignature ?? null, sampler: p.sampler ?? '', steps: p.steps ?? null, cfgScale: p.cfgScale ?? null,
    streaming: p.streaming !== false, lockCaption: !!p.lockCaption,
    hissyfilter: p.hissyfilter ?? null, ditLora: p.ditLora ? { ...p.ditLora } : null, lmLora: p.lmLora ? { ...p.lmLora } : null,
  }
  if (p.caption?.trim()) params.caption = p.caption
  if (p.lyrics?.trim()) params.lyrics = p.lyrics
  if (p.singer) params.voice = { ...p.singer }
  else if (p.cover) { params.cover = { ...p.cover }; params.voice = null }
  if (p.styleRef) params.styleRef = { ...p.styleRef }
  if (p.sampling) params.sampling = { plan: { ...blank(), ...p.sampling.plan }, abc: { ...blank(), ...p.sampling.abc }, music: { ...blank(), ...p.sampling.music } }
  if (!ws.sung && (p.melody === 'plan' || p.melody === 'new') && p.melody !== melody.value) params.melody = p.melody
  store.requestInsert(params, { undoable: true })
  // the line under the header names the preset (the form takes the insert in its watcher, before the next render)
  void nextTick(() => { if (store.insertUndo) noteInsert('ace_music', toRaw(store.insertUndo), { kind: 'preset', name }) })
}
// what the form holds, for the Assistant window's "will be replaced"
watchEffect(() => publishFormFields('ace_music', { style: !!caption.value.trim(), lyrics: !!lyrics.value.trim(), tempo: false }))
function deletePreset(name: string): void {
  presets.value = presets.value.filter((p) => p.name !== name)
  storePresets()
  if (selectedPresetName.value === name) selectedPresetName.value = ''
}

// what an insert would overwrite
watchEffect(() => { store.formHasText = !!(caption.value.trim() || lyrics.value.trim()) })

// ---- the musical frame ----
const TONICS = ['C', 'C#', 'D', 'E♭', 'E', 'F', 'F#', 'G', 'A♭', 'A', 'B♭', 'B']
const KEYS = [...TONICS.map((k) => `${k} major`), ...TONICS.map((k) => `${k} minor`)]
const METRES = [2, 3, 4, 6]
/** The next takes are sung to the form's notes: the shared state says so, there are notes, and no cover or singer is
 *  set. (With a singer the notes only wait: their state is YuE2's too, so it is left as it is.) */
const byScore = computed(() => !coverSource.value && !remixSource.value && !singer.value && ws.sung && hasScore.value)
/** Sung to the notes, the notes set the length, the tempo, the key and the metre (utils/notesFrame): the form shows
 *  theirs, read-only, and keeps its own values for when the notes are set aside. null when not sung to notes. */
const scoreFrame = computed(() => (byScore.value ? notesFrame(ws.formAbc) : null))
/** A cover's tempo, key and metre are the track's, moved by its own options (under "Cover of a track"): the form's are
 *  shown as such and not sent. Not on an older ACE Music, which has only the form's fields. */
const coverFrame = computed(() => !!coverSource.value && !!features.features.ace_music_cover_options)
/** The same for a cover and a remix (its tempo is set in its own row). */
const trackFrame = computed(() => coverFrame.value || !!remixSource.value)
/** Sung to the notes with no words: the vocal voice is emptied before sending (stores/aceMusic), so with no instrument
 *  part in the notes only their chords, tempo and key reach the engine. The bottom bar says so. */
const chordsOnly = computed(() => {
  if (!byScore.value || !noSungLines(lyrics.value.trim())) return false
  const n = abcNoteCounts(ws.formAbc)
  return n != null && n.ins === 0
})
/** The notes' key as the form shows it: "A дорийский" for a mode (the major or minor ACE Music gets for it is said under
 *  the row), the engine's spelling ("B♭ major") for the rest. */
const scoreKeyText = computed(() => {
  const fr = scoreFrame.value
  if (!fr) return ''
  return fr.keyMode ? `${fr.keyTonic} ${t(`score.chips.modes.${fr.keyMode}`)}` : fr.key
})
/** ACE Music takes the style and the words together up to this many characters (acemusic/options.py). */
const TEXT_LIMIT = 4096
/** The style and the words as the engine counts them (characters, not UTF-16 units), or '' when they fit. */
function textLimitError(): string {
  // (the words of the singer's passage go into the same text)
  const n = [...caption.value.trim()].length + [...lyrics.value.trim()].length + [...(singer.value?.lyrics ?? '')].length
  return n > TEXT_LIMIT ? t('aceMusic.textTooLong', { n, max: TEXT_LIMIT }) : ''
}

// ---- the melody: "Notes first" is the engine's own recipe (it writes a score, then sings it), so it is the default.
// The Melody button and its panel are further down ----
/** "Remove the notes" (shared with YuE2's form): undoable, the idea line's "Put back" (and Ctrl+Z in Notes) returns them. */
function clearNotes(): void {
  if (!hasScore.value) return
  store.requestInsert({ score: '' }, { undoable: true })
}

// ---- "Notes only": the score alone, written by ACE Music into the notes workspace ----
const sketch = reactive({ running: false, status: '', error: '', bars: 0, since: 0, id: '', startedAt: 0, now: 0 })
let sketchTimer: ReturnType<typeof setInterval> | null = null
/** Bumped by every start and by leaving the page: a loop of an older run stops at its next check. */
let sketchRun = 0
/** Polls in a row that got no answer before the engine is taken for gone. */
const SKETCH_MAX_FAILS = 10
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms))
/** Bars of the vocal voice in a score being written (the lines after "V: Vocal", counted by their bar lines). */
function barsWritten(abc: string): number {
  let voice = ''
  let bars = 0
  for (const line of abc.split('\n')) {
    const l = line.trim()
    const v = /^V:\s*(\S+)/.exec(l)
    if (v) { voice = v[1].toLowerCase(); continue }
    if (!l || l.startsWith('%') || /^[A-Za-z]:/.test(l)) continue
    if (voice.startsWith('voc')) bars += (l.match(/\|/g) ?? []).length
  }
  return bars
}
function frame(): Record<string, unknown> {
  const body: Record<string, unknown> = {}
  if (num(bpm.value) != null) body.bpm = num(bpm.value)
  if (keyscale.value) body.keyscale = keyscale.value
  if (num(timesignature.value) != null) body.timesignature = num(timesignature.value)
  return body
}
/** `confirmed`: the Melody panel asked already (its second click), no window to ask again. */
async function writeNotesOnly(confirmed = false): Promise<void> {
  if (sketch.running) return
  error.value = ''
  notesReady.value = false
  sketch.error = ''
  if (singer.value || singerWindow.pending) { sketch.error = t('aceMusic.singer.noWriting'); return }
  if (!caption.value.trim()) { error.value = t('aceMusic.needStyle'); showArea('song'); return }
  const tooLong = textLimitError()
  if (tooLong) { error.value = tooLong; showArea('song'); return }
  const len = lengthOrError()
  if (len === false) { showArea('length'); return }
  if (hasScore.value && !confirmed && !window.confirm(t('aceMusic.sketch.replace'))) return
  const me = ++sketchRun
  const alive = (): boolean => me === sketchRun && sketch.running
  // the notes as they were at the start: changed meanwhile, they are not replaced without asking
  const before = ws.formAbc
  Object.assign(sketch, { running: true, status: '', error: '', bars: 0, since: 0, id: '', startedAt: Date.now(), now: Date.now() })
  if (sketchTimer) clearInterval(sketchTimer)
  sketchTimer = setInterval(() => { sketch.now = Date.now() }, 1000)
  try {
    // the direct call needs the engine process: start it by hand when it is stopped (the queue does that itself)
    if (!engineRunning.value) {
      sketch.status = t('aceMusic.stages.starting_engine')
      if (!(await ensureEngine())) throw new Error(engineError.value)
      if (!alive()) return
    }
    sketch.status = t('aceMusic.stages.loading_models')
    const deadline = Date.now() + 300000
    for (;;) {
      const info = await amApi.engineInfo().catch(() => null)
      if (!alive()) return
      if (info?.readiness === 'ready') break
      if (Date.now() > deadline) throw new Error(t('aceMusic.sketch.notReady'))
      await sleep(2000)
    }
    const body: Record<string, unknown> = { caption: caption.value.trim(), lyrics: lyrics.value.trim(), ...frame(), abc: true, music: false }
    if (len != null) body.duration = len
    const s = seedValue()
    if (s != null) body.seed = s
    const sp = samplingRequest(['plan', 'abc'])
    if (sp) body.sampling = sp
    const id = await amApi.createSession(body)
    // stopped (or the page left) while the session was being made: it is stopped here
    if (!alive()) { void amApi.stopSession(id).catch(() => undefined); return }
    sketch.id = id
    sketch.status = t('aceMusic.stages.writing_abc')
    let latest = ''
    let status = ''
    let failure = ''
    let fails = 0
    while (alive()) {
      await sleep(1500)
      if (!alive()) break
      const page = await amApi.sessionEvents(sketch.id, sketch.since).catch(() => null)
      if (!page) {
        // the engine stopped answering (it died or was stopped): no endless waiting
        if (++fails >= SKETCH_MAX_FAILS) throw new Error(t('aceMusic.sketch.lost'))
        continue
      }
      fails = 0
      for (const ev of page.events ?? []) {
        if (typeof ev.seq === 'number') sketch.since = Math.max(sketch.since, ev.seq)
        if ((ev.event === 'abc' || ev.event === 'abc_final') && typeof ev.text === 'string') latest = ev.text
        if (ev.event === 'lm_progress' && ev.stage === 'plan') sketch.status = t('aceMusic.stages.writing_plan')
        if (ev.event === 'lm_progress' && ev.stage === 'abc') sketch.status = t('aceMusic.stages.writing_abc')
        if (ev.event === 'error' && ev.message) failure = ev.message
      }
      if (latest) sketch.bars = barsWritten(latest)
      status = page.status
      if (['complete', 'failed', 'stopped'].includes(status)) break
    }
    if (!alive() || status === 'stopped') return
    if (status !== 'complete') throw new Error(failure || t('aceMusic.sketch.failed'))
    const written = (await amApi.sessionScore(sketch.id).catch(() => '')) || amApi.cleanAbc(latest)
    if (!alive()) return
    if (!written.trim()) throw new Error(t('aceMusic.sketch.failed'))
    // the notes were edited (or replaced) while ACE Music wrote: the user's own are not lost without asking
    if (ws.formAbc !== before && ws.formAbc.trim() && !window.confirm(t('aceMusic.sketch.changed'))) return
    // notes written over: the idea line's "Put back" returns them with their state
    const undo = hasScore.value && written !== ws.formAbc ? snapshotFor({ score: '' }) : null
    ws.formEditor().expectNewSong()
    ws.formAbc = written
    if (undo) store.insertUndo = undo
    // after the notes: their own watchers take any new notes for the user's
    ws.from = { kind: 'ace' }
    coverSource.value = null
    mineOpen.value = false
    ws.sing()
    sayNotesReady()
  } catch (e) {
    // in the app's words: what failed and what to do (its own checks already say it so)
    if (me === sketchRun) sketch.error = notesWriteError(e, 'ACE Music', t, [t('aceMusic.sketch.lost'), t('aceMusic.sketch.failed')]).text
  } finally {
    // a newer run owns the state and the timer now
    if (me === sketchRun) {
      sketch.running = false
      sketch.status = ''
      if (sketchTimer) clearInterval(sketchTimer)
      sketchTimer = null
    }
  }
}
function stopSketch(): void {
  const id = sketch.id
  sketch.running = false
  if (id) void amApi.stopSession(id).catch(() => undefined)
}
// leaving the page ends the run: its loop stops, and the engine stops writing notes nobody will get
onBeforeUnmount(() => {
  if (sketch.running) stopSketch()
  sketchRun++
  if (sketchTimer) clearInterval(sketchTimer)
  sketchTimer = null
})
// the notes workspace's "Create from these notes" waits while the form sends or writes notes
watchEffect(() => { store.formBusy = submitting.value || sketch.running })
// the notes workspace's "Write the notes" (its empty start): the Melody panel's "ACE Music writes, I fix", with the run
// and its error said there too (the form may be out of sight)
watchEffect(() => { store.writingNotes = sketch.running })
watch(() => sketch.error, (v) => { store.writeNotesError = v }, { immediate: true })
watch(() => store.writeNotesRequest, () => {
  if (sketch.running || submitting.value) return
  disarm()
  melodyMenu.value = false
  coverOpen.value = false
  if (!singer.value) coverSource.value = null
  void writeNotesOnly()
})
onBeforeUnmount(() => { store.formBusy = false; store.writingNotes = false; store.writeNotesError = '' })
const sketchLine = computed(() => {
  const secs = Math.max(0, Math.round((sketch.now - sketch.startedAt) / 1000))
  const bars = sketch.bars ? ` · ${t('score.chips.bars', { n: sketch.bars }, sketch.bars)}` : ''
  return `${sketch.status || t('aceMusic.stages.queued')} · ${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')}${bars}`
})

// ---- "From a song..." in the notes workspace: the song goes to the library and becomes the cover's source ----
const songFile = ref<HTMLInputElement | null>(null)
const uploading = ref(false)
async function onSongPicked(e: Event): Promise<void> {
  const input = e.target as HTMLInputElement
  const file = input.files?.[0]
  input.value = ''
  if (!file) return
  uploading.value = true
  error.value = ''
  try {
    const trk = await uploadTrack(file)
    store.takeCover({ trackId: trk.id, title: trk.title || file.name, origin: trk.model })
  } catch (err) {
    error.value = err instanceof Error ? err.message : String(err)
  } finally {
    uploading.value = false
  }
}

// ---- checks and the request ----
const num = (v: unknown): number | null => (typeof v === 'number' && Number.isFinite(v) ? v : null)
/** The length to send: null = the model's choice (a cover: the source's); false when out of range (error set). */
function lengthOrError(): number | null | false {
  const d = num(duration.value)
  if (d == null) return null
  if (d < 10 || d > 600) { error.value = t('aceMusic.needLength'); return false }
  return d
}
function seedValue(): number | null {
  const s = num(seed.value)
  return s != null && s >= 0 ? Math.floor(s) : null
}
const RANGES: Record<SamplingKey, [number, number]> = { temperature: [0.05, 2], top_k: [1, 1000], top_p: [0.01, 1], penalty: [1, 2], window: [0, 100] }
const WHOLE: SamplingKey[] = ['top_k', 'window']
function samplingRequest(stages: AmStage[]): Record<string, Record<string, number>> | null {
  const out: Record<string, Record<string, number>> = {}
  for (const st of stages) {
    for (const k of SAMPLING_KEYS) {
      const v = num(sampling[st][k])
      if (v != null) (out[st] ??= {})[k] = v
    }
  }
  return Object.keys(out).length ? out : null
}
function rangeError(): string {
  for (const st of stagesUsed.value) {
    for (const k of SAMPLING_KEYS) {
      const v = num(sampling[st][k])
      const [lo, hi] = RANGES[k]
      if (v != null && (v < lo || v > hi || (WHOLE.includes(k) && !Number.isInteger(v)))) {
        return t('aceMusic.outOfRange', { field: `${t(`aceMusic.more.stages.${st}`)} → ${t(`aceMusic.more.params.${k}`)}`, range: `${lo} – ${hi}` })
      }
    }
  }
  const b = scoreFrame.value || trackFrame.value ? null : num(bpm.value)
  if (b != null && (b < 30 || b > 300)) return t('aceMusic.outOfRange', { field: t('aceMusic.bpm'), range: '30 – 300' })
  const st = num(steps.value)
  if (st != null && (st < 1 || st > 100 || !Number.isInteger(st))) return t('aceMusic.outOfRange', { field: t('aceMusic.more.params.steps'), range: '1 – 100' })
  const c = num(cfgScale.value)
  if (c != null && (c < 1 || c > 20)) return t('aceMusic.outOfRange', { field: t('aceMusic.more.params.cfg'), range: '1 – 20' })
  const h = num(hissyfilter.value)
  if (h != null && (h < 0 || h > 1)) return t('aceMusic.outOfRange', { field: t('aceMusic.hiss.strength'), range: '0 – 1' })
  return ''
}
/** The LoRA as set for a part of ACE Music; null = none. */
function loraSet(kind: LoraKind): AmDitLora | null {
  const path = cleanPath(kind === 'dit' ? loraPath.value : lmLoraPath.value)
  return path ? { path, scale: num(kind === 'dit' ? loraScale.value : lmLoraScale.value) ?? 1 } : null
}
/** The same, of an install that can take it: the one that is sent. */
const loraSent = (kind: LoraKind): AmDitLora | null => ((kind === 'dit' ? features.features.ace_music_dit_lora : features.features.ace_music_lm_lora) ? loraSet(kind) : null)
/** What of the LoRAs would be refused; '' when nothing. */
function loraError(): string {
  for (const l of [loraSent('dit'), loraSent('lm')]) {
    if (!l) continue
    if (!isFullPath(l.path)) return t('aceMusic.lora.badPath')
    if (l.scale < 0 || l.scale > LORA_SCALE_MAX) return t('aceMusic.outOfRange', { field: t('aceMusic.lora.scale'), range: `0 – ${LORA_SCALE_MAX}` })
  }
  return ''
}
/** The cover's own fields under it: its tempo. */
function coverError(): string {
  const b = coverFrame.value ? coverSource.value?.bpm : null
  return b != null && (b < COVER_BPM[0] || b > COVER_BPM[1]) ? t('aceMusic.outOfRange', { field: t('aceMusic.bpm'), range: `${COVER_BPM[0]} – ${COVER_BPM[1]}` }) : ''
}
/** The sound chosen before on an install that cannot take it now. */
const soundProblem = (): string => (styleRef.value && features.features.ace_music_style === false
  ? t(`aceMusic.from.why.${features.features.ace_music_style_reason ?? 'not_installed'}`) : '')

/** What a song with a singer lacks, in words; '' when nothing. */
function singerProblem(): string {
  if (singerWindow.pending) return t(singerWait.value)
  if (!singer.value) return ''
  const f = features.features
  if (f.ace_music_voice === false) return t(`aceMusic.singer.why.${f.ace_music_voice_reason ?? 'not_installed'}`)
  return noSungLines(lyrics.value) ? t('aceMusic.singer.needLyrics') : ''
}
/** "Create". (Not `send` itself: a click hands over its event.) */
async function submit(): Promise<void> { await send() }
/** What the plan's window made of the song: these fields over the form's. */
type PlanFields = Pick<AmGenerateParams, 'duration' | 'seed' | 'bpm' | 'keyscale' | 'timesignature' | 'planCaption' | 'language'>
async function send(byPlan?: PlanFields): Promise<boolean> {
  // the notes workspace's "Create from these notes" comes here too, past the disabled button
  if (submitting.value || sketch.running) return false
  error.value = ''
  notesReady.value = false
  const lacks = singerProblem() || soundProblem()
  if (lacks) { error.value = lacks; showArea('song'); return false }
  if (!caption.value.trim()) { error.value = t('aceMusic.needStyle'); showArea('song'); return false }
  const tooLong = textLimitError()
  if (tooLong) { error.value = tooLong; showArea('song'); return false }
  // sung to the notes: their length (the whole score), the form's own otherwise
  const fr = scoreFrame.value
  const len = fr ? fr.seconds : lengthOrError()
  if (len === false) { showArea('length'); return false }
  if (melodyWay.value === 'mine' && !hasScore.value) { error.value = t('aceMusic.melody.hintNoNotes'); showArea('melody'); return false }
  if (remixSource.value && !remixBpmOk(remixSource.value.bpm)) { error.value = t('aceMusic.remix.badTempo'); showArea('song'); return false }
  const badCover = coverError()
  if (badCover) { error.value = badCover; showArea('melody'); return false }
  const badLora = loraError()
  if (badLora) { error.value = badLora; showArea('lora'); return false }
  const bad = rangeError()
  if (bad) { error.value = bad; showArea('settings'); return false }
  submitting.value = true
  try {
    const sp = samplingRequest(stagesUsed.value)
    await store.generate({
      caption: caption.value.trim(),
      lyrics: lyrics.value.trim(),
      duration: len,
      seed: seedValue(),
      count: count.value,
      // sung to the notes: the engine takes the tempo, the key and the metre from the score's header (a value sent here
      // would win over it); only a tempo it cannot read there (a bare "Q:120") is sent, and a key it cannot read there
      // (a mode: K:Ador): the plan only knows major and minor, so it gets "A minor" (the score itself is unchanged)
      // (a cover: the track's, moved by the cover's own options)
      bpm: fr ? (fr.bpmUnread ? fr.bpm : null) : trackFrame.value ? null : num(bpm.value),
      keyscale: fr ? fr.keySend : trackFrame.value ? '' : keyscale.value,
      timesignature: fr || trackFrame.value ? null : num(timesignature.value),
      melody: byScore.value ? 'notes' : melody.value,
      score: byScore.value ? ws.formAbc : undefined,
      // whose notes are sung, kept with the takes (their rows say it)
      from: byScore.value ? { ...ws.from } : undefined,
      sampling: (sp ?? undefined) as Partial<Record<AmStage, AmSampling>> | undefined,
      sampler: sampler.value || undefined,
      steps: num(steps.value),
      cfgScale: num(cfgScale.value),
      streaming: streaming.value,
      lockCaption: lockCaption.value,
      coverOf: coverSource.value?.trackId ?? null,
      // (an older ACE Music covers a track only as it is)
      cover: coverSource.value ? (coverFrame.value ? { ...coverSource.value } : { trackId: coverSource.value.trackId, title: coverSource.value.title, origin: null }) : null,
      voice: singer.value ? { ...singer.value } : null,
      remix: remixSource.value ? { ...remixSource.value } : null,
      styleRef: styleRef.value ? { ...styleRef.value } : null,
      hissyfilter: features.features.ace_music_hissyfilter ? num(hissyfilter.value) : null,
      ditLora: loraSent('dit'),
      lmLora: loraSent('lm'),
      ...(keptPlan.value && !remixSource.value && features.features.ace_music_plan ? { planCaption: keptPlan.value.planCaption, language: keptPlan.value.language } : {}),
      ...byPlan,
    })
    // a take's notes sung: the flow is done (the notes stay in the form, sung, saying where they came from)
    store.endTaken()
    return true
  } catch (err) {
    const key = singer.value && err instanceof Error ? singerErrorKey(err.message) : null
    error.value = key ? t(`aceMusic.singer.errors.${key}`) : err instanceof Error ? err.message : t('aceMusic.failed')
    return false
  } finally {
    submitting.value = false
  }
}

// ---- "Plan first": the plan of the song in a window, to be read and changed; the song is made from there ----
const planFor = ref<PlanRequest | null>(null)
/** The song's frame is the track's or the notes': there is nothing for the plan to decide, so there is no button. */
const planBlocked = computed(() => trackFrame.value || !!coverSource.value || byScore.value)
function openPlan(): void {
  if (submitting.value || sketch.running || planBlocked.value || singerWindow.pending) return
  error.value = ''
  if (!caption.value.trim()) { error.value = t('aceMusic.needStyle'); showArea('song'); return }
  const tooLong = textLimitError()
  if (tooLong) { error.value = tooLong; showArea('song'); return }
  const len = lengthOrError()
  if (len === false) { showArea('length'); return }
  const bad = rangeError()
  if (bad) { error.value = bad; showArea('settings'); return }
  planFor.value = {
    caption: caption.value.trim(), lyrics: lyrics.value.trim(), seed: seedValue() ?? undefined, duration: len ?? undefined,
    bpm: num(bpm.value) ?? undefined, keyscale: keyscale.value || undefined, timesignature: num(timesignature.value) ?? undefined,
  }
}
/** "Create by this plan": the plan's description is followed word for word, so "Keep my style as written" is not sent
 *  beside it (the window starts from the user's own text then). */
async function createByPlan(p: AmPlan, planSeed: number | null): Promise<void> {
  const sent = await send({
    duration: p.duration, seed: planSeed, bpm: p.bpm, keyscale: p.keyscale, timesignature: p.timesignature,
    planCaption: p.planCaption, language: p.language,
  })
  if (sent) planFor.value = null
}
// what a repeated take's plan had goes with the style and the words it was written for, and with the user's own style
// kept as written
watch([caption, lyrics], () => { if (keptPlan.value && !planFits(keptPlan.value, caption.value, lyrics.value)) store.keptPlan = null })
watch(lockCaption, (on) => { if (on) store.keptPlan = null })
// the error line, for the notes workspace too: its "Create from these notes" checks this form, which may be out of sight
watch(error, (v) => { store.formError = v }, { immediate: true })
onBeforeUnmount(() => { store.formError = '' })
// "Create from these notes" in the notes workspace
watch(() => store.submitRequest, () => {
  if (submitting.value || sketch.running) return
  // the singer is not dropped for it: the user says which of the two
  if (singer.value || singerWindow.pending) { error.value = t('aceMusic.singer.noNotes'); return }
  coverSource.value = null
  store.removeRemix()
  ws.sing()
  void nextTick(submit)
})

// ---- More settings: the shared parameter rows, each showing the engine default it falls back to ----
const SHAPES: Record<SamplingKey, { min: number; max: number; step: number }> = {
  temperature: { min: 0.05, max: 2, step: 0.05 },
  top_k: { min: 1, max: 300, step: 1 },
  top_p: { min: 0.05, max: 1, step: 0.01 },
  penalty: { min: 1, max: 1.5, step: 0.005 },
  window: { min: 0, max: 100, step: 1 },
}
const defaultSteps = computed(() => (sampler.value === 'euler16' ? 16 : 15))
/** The model writes the notes itself: only then its "Notes" stage runs (a cover or a given score skips it, and so
 *  does a song sung at once; with a singer the engine always writes them). Its values are shown, checked and sent only then. */
const abcStage = computed(() => !!singer.value || (melody.value !== 'new' && !byScore.value && !coverSource.value && !remixSource.value))
const stagesUsed = computed<AmStage[]>(() => (abcStage.value ? STAGES : ['plan', 'music']))
function samplingRow(st: AmStage, k: SamplingKey): ParamRowSpec {
  return {
    kind: 'slider', id: `${st}_${k}`, label: t(`aceMusic.more.params.${k}`), tech: `${st}.${k}`,
    value: num(sampling[st][k]), def: DEFAULTS[st][k], ...SHAPES[k], set: (v) => { sampling[st][k] = v },
  }
}
/** The filter against hiss: a switch, and how strong it is while it is on. */
const HISS = 0.6
const hissOff = computed(() => features.features.ace_music_hissyfilter === false)
const hissRows = computed<ParamRowSpec[]>(() => {
  if (features.features.ace_music_hissyfilter === undefined) return []
  const v = num(hissyfilter.value)
  const on = !!v && !hissOff.value
  return [
    { kind: 'toggle', id: 'hiss', label: t('aceMusic.hiss.label'), tech: 'hissyfilter', value: on, def: false, disabled: hissOff.value, hint: hissOff.value ? undefined : t(on ? 'aceMusic.hiss.onHint' : 'aceMusic.hiss.hint'),
      set: (x) => { hissyfilter.value = x ? HISS : null } },
    ...(on ? [{ kind: 'slider' as const, id: 'hiss_strength', label: t('aceMusic.hiss.strength'), tech: 'hissyfilter', value: v, def: HISS, min: 0.1, max: 1, step: 0.1,
      note: (x: number) => t(`aceMusic.hiss.${x < 0.4 ? 'low' : x < 0.75 ? 'mid' : 'high'}`),
      // (reset with the switch: it stays off)
      set: (x: number | null) => { if (hissyfilter.value != null) hissyfilter.value = x == null ? HISS : x || null } }] : []),
  ]
})
const manualGroups = computed<ParamGroupSpec[]>(() => {
  const g = (id: string) => ({ id, title: t(`aceMusic.more.groups.${id}.title`), sub: t(`aceMusic.more.groups.${id}.sub`) })
  const groups: ParamGroupSpec[] = [{ ...g('plan'), column: 0, rows: SAMPLING_KEYS.map((k) => samplingRow('plan', k)) }]
  if (abcStage.value) groups.push({ ...g('abc'), column: 0, rows: SAMPLING_KEYS.map((k) => samplingRow('abc', k)) })
  groups.push({ ...g('music'), column: 1, rows: SAMPLING_KEYS.map((k) => samplingRow('music', k)) })
  groups.push({
    ...g('render'), column: 1,
    rows: [
      ...hissRows.value,
      { kind: 'select', id: 'sampler', label: t('aceMusic.more.params.sampler'), tech: 'sampler', value: sampler.value || 'ab3', def: 'ab3',
        options: [{ value: 'ab3', label: 'AB3' }, { value: 'euler16', label: 'Euler 16' }], set: (v) => { sampler.value = v === 'ab3' ? '' : v } },
      { kind: 'slider', id: 'steps', label: t('aceMusic.more.params.steps'), title: t('formMode.params.stepsTitle'), tech: 'steps', value: num(steps.value), def: defaultSteps.value, min: 1, max: 50, step: 1, set: (v) => { steps.value = v } },
      { kind: 'toggle', id: 'render_end', label: t('aceMusic.more.params.renderEnd'), tech: 'streaming=false', value: !streaming.value, def: false, set: (v) => { streaming.value = !v } },
      { kind: 'slider', id: 'cfg', label: t('aceMusic.more.params.cfg'), tech: 'cfg_scale', value: num(cfgScale.value), def: 1, min: 1, max: 10, step: 0.1, set: (v) => { cfgScale.value = v } },
    ],
  })
  return groups
})
const manualRows = computed(() => manualGroups.value.flatMap((x) => x.rows))
const manualChanged = computed(() => manualRows.value.filter(rowMarked).length)
function resetManual(): void {
  for (const r of manualRows.value) resetRow(r)
  // the "Notes" stage out of view: its values go too, or they would come back with the stage
  if (!abcStage.value) Object.assign(sampling.abc, blank())
}
/** The frame's hint under the inspector's parameters: what an empty field means now. */
const frameHint = computed(() => (coverFrame.value ? t('aceMusic.coverOpts.frameHint') : coverSource.value ? t('aceMusic.cover.frameHint') : byScore.value ? t('aceMusic.frameHintNotes') : t('aceMusic.form.frameHint')))
/** The inspector's "Parameters": the musical frame (tempo, key, metre) and the seed. Sung to the notes, the frame
 *  is the notes': shown, not editable. */
const mainParams = computed<ParamRowSpec[]>(() => {
  const fr = scoreFrame.value
  const ofTrack = trackFrame.value ? { disabled: true, why: t('aceMusic.coverOpts.fromTrack') } : {}
  const auto = t('aceMusic.autoModel')
  const fromNotes = (v: string) => ({ disabled: true, why: `${v || auto} · ${t('aceMusic.fromNotes')}` })
  return [
    { kind: 'slider', id: 'bpm', label: t('aceMusic.bpm'), tech: 'bpm', value: num(bpm.value), def: 0, auto, min: 30, max: 300, step: 1,
      set: (v) => { bpm.value = v }, ...(fr ? fromNotes(fr.bpm != null ? String(fr.bpm) : '') : ofTrack) },
    { kind: 'select', id: 'key', label: t('aceMusic.key'), tech: 'keyscale', value: keyscale.value, def: '',
      options: [{ value: '', label: auto }, ...KEYS.map((k) => ({ value: k, label: k }))], set: (v) => { keyscale.value = v }, ...(fr ? fromNotes(scoreKeyText.value) : ofTrack) },
    { kind: 'select', id: 'metre', label: t('aceMusic.metre'), tech: 'timesignature', value: timesignature.value == null ? '' : String(timesignature.value), def: '',
      options: [{ value: '', label: auto }, ...METRES.map((m) => ({ value: String(m), label: m === 6 ? '6/8' : `${m}/4` }))],
      set: (v) => { timesignature.value = v ? Number(v) : null }, ...(fr ? fromNotes(fr.metre) : ofTrack) },
    { kind: 'slider', id: 'seed', label: t('aceMusic.seed'), tech: 'seed', value: num(seed.value), def: 0, auto: t('aceMusic.seedPlaceholder'), min: 0, max: 2147483647, step: 1,
      set: (v) => { seed.value = v } },
  ]
})
/** Sent too, and not said by the simple sheet: the key and the metre. */
const paramsHidden = computed(() => mainParams.value.filter((r) => (r.id === 'key' || r.id === 'metre') && rowMarked(r)).length)
/** The seed row of "Parameters": the sheet's bottom line shows the same value and sets it through the same `set`. */
const seedRow = computed(() => mainParams.value.find((r) => r.id === 'seed') as ParamSlider)
// a track made the cover's source (the Cover menu, a file, a track's menu): the Melody button says it, in view
watch(coverSource, (c) => { if (c) { coverOpen.value = false; fold() } })
/** A track picked in the library: it is the cover's source (its id is in the audio url). */
function onPicked(payload: { sourceUrl: string; sourceLabel: string }): void {
  const purpose = pickerFor.value
  pickerFor.value = null
  if (purpose === 'notes') { void store.notesFromLibrary(payload); return }
  const m = /\/tracks\/(\d+)\//.exec(payload.sourceUrl)
  if (m) store.takeCover({ trackId: Number(m[1]), title: payload.sourceLabel, origin: null })
}

// ---- the engine's example songs ----
const examples = ref<AmExample[]>([])
const exLanguage = ref('')
const exFamily = ref('')
const exPicked = ref('')
/** The examples' row under the header: opened by its button there. */
const examplesOpen = ref(false)
const { locale } = useI18n()
void amApi.loadExamples().then((list) => {
  examples.value = list
  // the UI language when there are examples in it, else all of them
  const own = String(locale.value).split('-')[0]
  if (list.some((e) => e.language === own)) exLanguage.value = own
}).catch(() => undefined)
const exLanguages = computed(() => [...new Set(examples.value.map((e) => e.language))].sort())
const exFamilies = computed(() => [...new Set(examples.value.filter((e) => !exLanguage.value || e.language === exLanguage.value).map((e) => e.family))].sort())
const exList = computed(() => examples.value.filter((e) => (!exLanguage.value || e.language === exLanguage.value) && (!exFamily.value || e.family === exFamily.value)))
watch([exLanguage, exFamily], () => { exPicked.value = '' })
function useExample(): void {
  const e = examples.value.find((x) => x.id === exPicked.value)
  if (!e) return
  // an instrumental's lyrics are a bare tag: the field stays empty
  const words = /^\s*\[Instrumental\]\s*$/i.test(e.lyrics ?? '') ? '' : (e.lyrics ?? '')
  store.requestInsert({ caption: e.caption, lyrics: words }, { undoable: true })
}

// ---- The lyrics: the sheet (LyricsSheet, YuE2's) shows them as blocks or as the text with its tags ----
const LYRICS_VIEW_KEY = 'remiqora_ace_music_lyrics_view'
const readLyricsView = (): 'blocks' | 'text' => { try { return localStorage.getItem(LYRICS_VIEW_KEY) === 'text' ? 'text' : 'blocks' } catch { return 'blocks' } }
const lyricsView = ref<'blocks' | 'text'>(readLyricsView())
watch(lyricsView, (v) => { try { localStorage.setItem(LYRICS_VIEW_KEY, v) } catch { /* private window */ } })
/** The line being edited in the workspace's "By words" view (opened for ACE Music): the sheet lights it. */
const lyricWant = computed<{ text: string; nth: number } | null>(() => {
  if (notesView.engine.value !== 'ace_music' || !notesView.isOpen.value || ws.mode !== 'form') return null
  const ui = ws.editor?.ui
  return ui?.view === 'simple' ? ui.simpleLine ?? null : null
})
/** The header's button: unfolding closes the Melody panel, so nothing hidden stays open ("Advanced" keeps its own
 *  remembered state: it is out of sight while the words are unfolded). */
function onUnfold(): void {
  if (!unfolded.value) melodyMenu.value = false
  toggleUnfold()
}
/** The unfolded row's buttons: the form comes back and the focus goes to the field (the style, or the Melody button). */
function foldTo(sel: string): void {
  fold()
  void nextTick(() => document.querySelector<HTMLElement>(sel)?.focus())
}

// ---- Melody: a button that says the choice and opens a panel above it, YuE2's way. Four ways: ACE Music makes it up
// (its "notes first" a question under it), ACE Music writes the notes and the user fixes them, the user's own notes,
// a cover of a track. The checked one always says what Create will do. ----
const RADIO = 'flex w-full items-start gap-2.5 rounded-lg px-2.5 py-2 text-start transition-colors disabled:cursor-not-allowed disabled:opacity-50'
const DOT = 'mt-0.5 h-4 w-4 shrink-0 rounded-full border-2'
const DOT_ON = 'border-accent1 bg-accent1 shadow-[inset_0_0_0_3px_var(--color-panel)]'
const DOT_OFF = 'border-text-dim/60'
const QUIET = 'inline-flex h-7 items-center gap-1.5 rounded-md px-2 text-xs text-text-dim transition-colors hover:bg-panel-2 hover:text-text focus-visible:outline-2 focus-visible:outline-accent1 disabled:opacity-40 [&>svg]:h-3.5 [&>svg]:w-3.5 [&>svg]:shrink-0'
/** The Melody section open in the inspector ("Detailed"): what the old panel's open state was. Closing is the
 *  accordion's (another section opens), so a "close" here only tidies up (the watchers below). */
const melodyMenu = computed<boolean>({
  get: () => formMode.value === 'detailed' && insp.section.value === 'melody',
  set: (open) => { if (open) { formMode.value = 'detailed'; insp.section.value = 'melody' } },
})
/** "Cover" picked with no track yet: the way stays checked on its two sources. Not kept over a reload. */
const coverOpen = ref(false)
/** "Mine" was picked with no notes yet: the way stays checked on the ways to them. Not kept over a reload. */
const mineOpen = ref(false)
watch(hasScore, (has) => { if (has) mineOpen.value = false; else store.endTaken() })
// other notes than the ones "Sing to these notes" put here (an import, a melody from a song, notes written anew): the
// flow's line goes
watch(() => JSON.stringify(ws.from), (f) => { if (store.taken && f !== store.taken.fromKey) store.endTaken() })
// the notes set aside (by hand, by a repeat in either engine): Create no longer sings them, so the flow's line goes
watch(() => ws.sung, (s) => { if (!s && store.taken) store.endTaken() })
// a singer chosen: the ways that do not go with it close
watch(singer, (v) => { if (v) { coverOpen.value = false; mineOpen.value = false; disarm() } })
/** The notes or the cover that wait while there is a singer, in one line. */
const waitsForSinger = computed(() => (!singer.value ? '' : store.singerCover ? t('aceMusic.singer.coverWait')
  : ws.sung && hasScore.value ? t('aceMusic.singer.notesWait') : ''))
const singerWait = computed(() => (singerWindow.phase === 'ready' ? 'aceMusic.singer.waitCheck'
  : singerWindow.phase === 'error' ? 'aceMusic.singer.waitFailed' : 'aceMusic.singer.wait'))
type MelodyWay = 'model' | 'write' | 'mine' | 'track'
const melodyWay = computed<MelodyWay>(() => {
  if (coverSource.value || coverOpen.value) return 'track'
  if (sketch.running) return 'write'
  if (byScore.value) return aceNotes.value ? 'write' : 'mine'
  if (mineOpen.value && !hasScore.value) return 'mine'
  return 'model'
})
/** The song is sung to notes or follows a track: the button's border says it. */
const followsNotes = computed(() => !!coverSource.value || ((melodyWay.value === 'write' || melodyWay.value === 'mine') && hasScore.value))
const barsText = computed(() => t('score.chips.bars', { n: scoreBars.value }, scoreBars.value))
const melodyValue = computed(() => {
  if (sketch.running) return t('aceMusic.form.writing')
  if (remixSource.value) return `${t('aceMusic.remix.label')}: ${remixSource.value.title}`
  if (coverSource.value) return t('aceMusic.form.coverValue', { title: coverSource.value.title || t('aceMusic.singer.someSong') })
  if (melodyWay.value === 'track') return t('aceMusic.form.coverDots')
  if (melodyWay.value === 'write') return `${t('aceMusic.form.aceNotes')}, ${barsText.value}`
  if (melodyWay.value === 'mine') return hasScore.value ? `${t('yueGen.melody.mine')}, ${barsText.value}` : t('yueGen.melody.mineDots')
  return t('aceMusic.form.byModel')
})
/** The two-click confirmations of the panel: writing over the user's notes, and writing ACE Music's anew. */
const armed = ref<null | 'write' | 'rewrite'>(null)
let disarmTimer: ReturnType<typeof setTimeout> | null = null
function arm(which: 'write' | 'rewrite'): void {
  armed.value = which
  if (disarmTimer) clearTimeout(disarmTimer)
  disarmTimer = setTimeout(() => { armed.value = null }, 4000)
}
function disarm(): void {
  armed.value = null
  if (disarmTimer) clearTimeout(disarmTimer)
  disarmTimer = null
}
onBeforeUnmount(disarm)
// the panel closed: a pending confirmation and an unchosen cover go
watch(melodyMenu, (open) => { if (!open) { disarm(); coverOpen.value = false } })
/** "ACE Music makes it up": the notes stay in the form unused; the question under it says whether it writes its own first. */
function pickModelMelody(): void {
  disarm()
  store.removeRemix()
  coverOpen.value = false
  coverSource.value = null
  mineOpen.value = false
  // the notes are set aside, in YuE2's form too (one state)
  ws.setAside('hand')
}
function setNotesFirst(on: boolean): void { melody.value = on ? 'plan' : 'new' }
/** Notes set aside come back ("Sing to them"), in both engines. */
function singTheNotes(): void {
  store.removeRemix()
  coverSource.value = null
  coverOpen.value = false
  ws.sing()
}
/** "Don't sing to them" (the drift line): the notes stay, ACE Music makes up the melody its own way. */
function setNotesAside(): void {
  ws.setAside('hand')
}
/** "ACE Music writes, I fix": its notes written before are sung again; none yet, it writes them now (the panel closes,
 *  so a missing style is seen); the user's own notes are replaced only on a second click. */
function pickWriteMelody(): void {
  if (sketch.running) return
  coverOpen.value = false
  if (hasScore.value && aceNotes.value) { disarm(); singTheNotes(); return }
  if (hasScore.value && armed.value !== 'write') { arm('write'); return }
  disarm()
  melodyMenu.value = false
  store.removeRemix()
  coverSource.value = null
  void writeNotesOnly(true)
}
/** "Write anew" under the checked second way: two clicks. */
function rewriteNotes(): void {
  if (sketch.running) return
  if (armed.value !== 'rewrite') { arm('rewrite'); return }
  disarm()
  melodyMenu.value = false
  void writeNotesOnly(true)
}
/** "Mine": the song is sung to the form's notes; with none yet the card shows the ways to them. */
function pickOwnMelody(): void {
  disarm()
  // ACE Music's notes become the user's own; notes from anywhere else keep saying where they came from
  if (aceNotes.value) ws.from = { kind: 'own' }
  if (!hasScore.value) mineOpen.value = true
  singTheNotes()
}
/** "Cover": a track's melody and chords; with no track yet its two sources show under the way. */
function pickCover(): void {
  disarm()
  if (!coverSource.value) coverOpen.value = true
}
function coverFromFile(): void {
  melodyMenu.value = false
  songFile.value?.click()
}
function coverFromLibrary(): void {
  melodyMenu.value = false
  pickerFor.value = 'cover'
}
/** "Mine" → From a song: the song's notes go into the form's score (SheetSage2), not a cover of it. */
const notesFile = ref<HTMLInputElement | null>(null)
function notesFromFile(): void {
  notesFile.value?.click()
}
function onNotesFilePicked(e: Event): void {
  const input = e.target as HTMLInputElement
  const file = input.files?.[0]
  input.value = ''
  if (file) void store.notesFromSong(file)
}
function notesFromLibrary(): void {
  pickerFor.value = 'notes'
}
function cancelCover(): void {
  coverSource.value = null
  coverOpen.value = false
}
// (whose the notes are: new notes in an empty score, a whole-score replace and notes sent from another page are the
// user's own, said by the shared store and by YuE2's form; edits keep them ACE Music's: "ACE Music writes, I fix")

// ---- The words rewritten while the song is sung to the notes (as in YuE2's form) ----
const lyricsDrift = computed(() => byScore.value && lyricsDrifted(notesLyrics.value, lyrics.value))
/** "Keep": these words and this style are the notes' now. */
function keepNotesForLyrics(): void {
  notesLyrics.value = lyrics.value
  notesStyle.value = caption.value
}
// the words AND the style changed since the notes were last sung: another song, the notes are set aside by themselves
useNotesAutoAside({
  // not while a take's notes are being sung again: that flow is about its notes
  active: () => byScore.value && !store.taken,
  base: () => ({ lyrics: notesLyrics.value, style: notesStyle.value }),
  now: () => ({ lyrics: lyrics.value, style: caption.value }),
  aside: () => ws.setAside('changed'),
})
/** The notes were set aside by themselves: said under the Melody button, with the way back. */
const asideChanged = computed(() => ws.asideWhy === 'changed' && hasScore.value && !ws.sung && !coverSource.value && !singer.value && !sketch.running)
/** "Notes ready, press Create": after the sketch, until Create or a while. */
const notesReady = ref(false)
let notesReadyTimer: ReturnType<typeof setTimeout> | null = null
function sayNotesReady(): void {
  notesReady.value = true
  if (notesReadyTimer) clearTimeout(notesReadyTimer)
  notesReadyTimer = setTimeout(() => { notesReady.value = false }, 30000)
}
onBeforeUnmount(() => { if (notesReadyTimer) clearTimeout(notesReadyTimer) })
/** Stopped: Create starts the engine; one dim line under it says what that costs (as in the other forms). */
const engineStopped = computed(() => (useOrchestratorStore().statuses.ace_music?.status ?? 'stopped') === 'stopped')
// says when the next take sings the form's notes; set aside, the button stays plain and a line says so (footer)
const createText = computed(() => createLabel(remixSource.value ? t('aceMusic.remix.create') : coverSource.value ? t('aceMusic.cover.generate') : byScore.value ? t('notesHead.create') : t('aceMusic.generate'), byScore.value))
/** Create's tooltip: its text, then its shortcut (the template adds the keys). */
const createTitle = computed(() => createText.value)
const notesAsideByCreate = computed(() => hasScore.value && !ws.sung && !coverSource.value && !remixSource.value && !singer.value)
/** One quiet line under the Melody button: ACE Music writing the notes, or the notes ready. */
const statusLine = computed(() => {
  if (sketch.running) return `${t('aceMusic.sketch.running')} ${sketchLine.value}`
  if (uploading.value) return t('aceMusic.cover.uploading')
  if (store.transcribeStage === 'switching') return t('aceMusic.notes.switching')
  if (store.transcribeStage === 'recognizing') return t('aceMusic.notes.recognizing')
  if (store.transcribeStage === 'done') return t('yueGen.abcExtracted')
  if (notesReady.value) return t('yueGen.melody.writtenStatus', { button: createText.value })
  return ''
})

// ---- Length: seconds, or by the lyrics (a cover: the source's) ----
const LENGTH_CHIPS = [30, 60, 120, 180]
const lengthIsAuto = computed(() => num(duration.value) == null)
const lengthValue = computed(() => {
  const fr = scoreFrame.value
  if (fr) return fr.seconds != null ? `${fr.seconds} ${t('common.secondsUnit')} · ${t('aceMusic.fromNotes')}` : t('aceMusic.fromNotes')
  return lengthIsAuto.value ? t(coverSource.value || remixSource.value ? 'aceMusic.coverOpts.lengthTrack' : 'yueGen.length.auto') : `${duration.value} ${t('common.secondsUnit')}`
})
/** Sung to the notes: the length row says the notes' length (the score and a short tail), read-only. */
const notesLengthHint = computed(() => {
  const fr = scoreFrame.value
  if (!fr) return ''
  return fr.seconds != null ? t('aceMusic.lengthFromNotes', { score: Math.round(fr.scoreSec), n: fr.seconds }) : t('aceMusic.lengthFromNotesNone')
})
const lengthRowHint = computed(() => (lengthIsAuto.value
  ? t(coverSource.value || remixSource.value ? 'aceMusic.form.lengthCover' : 'aceMusic.form.lengthAuto')
  : t('formMode.length.range', { min: 10, max: 600 })))
/** The unfolded row's short line of the hidden Melody and Length (their own texts), and what it reads as. */
const choicesSummary = computed(() => ({
  text: `${melodyValue.value} · ${lengthValue.value}`,
  label: `${t('yueGen.melody.label')}: ${melodyValue.value}, ${t('yueGen.length.label')}: ${lengthValue.value}`,
}))

// ---- help ----
const helpOpen = ref<null | 'style' | 'lyrics' | 'melody' | 'advanced'>(null)
/** An example from the help goes into its field (undoable, as a preset is), and the help closes. */
function useHelpExample(field: 'caption' | 'lyrics', text: string): void {
  store.requestInsert({ [field]: text }, { undoable: true })
  helpOpen.value = null
}
const fmt = (n: number): string => String(n)
/** A field's defaults for the help: per stage, or the one value. */
function helpDefaults(key: string): string {
  if ((SAMPLING_KEYS as readonly string[]).includes(key)) {
    const k = key as SamplingKey
    return STAGES.map((st) => `${t(`aceMusic.more.stages.${st}`)} ${fmt(DEFAULTS[st][k])}`).join(' · ')
  }
  return key === 'render_end' ? t('aceMusic.help.off') : key === 'sampler' ? 'AB3' : key === 'steps' ? '15 (Euler 16: 16)' : '1'
}
function helpRange(key: string): string {
  if ((SAMPLING_KEYS as readonly string[]).includes(key)) { const [lo, hi] = RANGES[key as SamplingKey]; return `${lo} – ${hi}` }
  return key === 'render_end' ? t('aceMusic.help.onOff') : key === 'sampler' ? 'AB3, Euler 16' : key === 'steps' ? '1 – 100' : '1 – 20'
}
/** "Apply" in the help: the fix goes into the fields, and the help closes. */
function applyHelpFix(id: string): void {
  if (id === 'variety') sampling.music.temperature = 1.15
  else if (id === 'steady') sampling.music.temperature = 0.85
  else if (id === 'robotic') { sampler.value = 'euler16'; steps.value = 50; sampling.music.penalty = 1; streaming.value = false }
  else resetManual()
  helpOpen.value = null
}

const INPUT = 'w-full rounded-[10px] border border-border bg-panel-2 px-3.5 py-2.5 text-[14.5px] leading-[1.6] text-text placeholder:text-text-dim/70 focus:border-accent1 focus:outline-1 focus:outline-accent1'
const SMALL = 'w-full rounded-lg border border-border bg-panel-2 px-2 py-1.5 text-sm tabular-nums text-text placeholder:text-text-dim/70 focus:border-accent1 focus:outline-1 focus:outline-accent1'

// ---- the sheet: its bottom line, its empty state, and the inspector's section values ----
/** The bottom line: the melody, the length and the tempo; each opens its inspector section. */
const summaryItems = computed<SummaryItem[]>(() => [
  { label: t('sheet.melody'), value: melodyValue.value, section: 'melody' },
  { label: t('sheet.length'), value: lengthValue.value, section: 'length' },
  { label: t('sheet.tempo'), value: trackFrame.value ? ((coverSource.value ?? remixSource.value)?.bpm != null ? String((coverSource.value ?? remixSource.value)?.bpm) : t('aceMusic.coverOpts.fromTrack')) : scoreFrame.value?.bpm != null ? String(scoreFrame.value.bpm) : num(bpm.value) != null ? String(bpm.value) : t('aceMusic.autoModel'), section: coverFrame.value ? 'melody' : 'params' },
  ...(loraSent('dit') || loraSent('lm') ? [{ label: 'LoRA', value: loraValue.value, section: 'lora' as const }] : []),
])
const loraValue = computed(() => [loraSet('dit'), loraSet('lm')].filter((x) => x != null).map((x) => loraName(x.path)).join(', ') || t('aceMusic.lora.none'))
/** The Parameters header, closed: the tempo, the key and the metre (each "auto" while the model picks it). */
const paramsValue = computed(() => {
  const auto = t('aceMusic.autoModel')
  const fr = scoreFrame.value
  if (trackFrame.value) return t('aceMusic.coverOpts.frameValue')
  if (fr) return [fr.bpm ?? auto, scoreKeyText.value || auto, fr.metre || auto].join(' · ')
  const m = num(timesignature.value)
  return [num(bpm.value) ?? auto, keyscale.value || auto, m == null ? auto : m === 6 ? '6/8' : `${m}/4`].join(' · ')
})
/** No words yet and nothing asked of the sheet: "Where to start" stands in the words' place (a cover keeps its own). */
const ownStart = ref(false)
const sheetEmpty = computed(() => !ownStart.value && !coverSource.value && !remixSource.value && !lyrics.value.trim())
/** Blocks | Text: on an empty sheet the pick opens the words in that view (empty), as "Paste your text" does. */
function pickView(v: 'blocks' | 'text'): void {
  if (sheetEmpty.value) ownStart.value = true
  lyricsView.value = v
}
/** "Paste your text" (the text view) or "Start with a verse" (a first verse block): the sheet opens on the words. */
function startOwnText(view: 'text' | 'blocks', first: 'Verse' | 'Chorus' = 'Verse'): void {
  ownStart.value = true
  lyricsView.value = view
  if (view === 'blocks') lyrics.value = `[${first}]\n`
  void nextTick(() => document.querySelector<HTMLElement>('#am-panel-song textarea')?.focus())
}
/** The melody beside the lines: while the song is sung by the form's notes (the Create button's "by the notes"). */
/** The words are wide enough for the strips (the sheet says): the switch is shown only then. */
const stripsFit = ref(true)
const sheetMelody = useSheetMelody(byScore, lyrics, notesLyrics, 'ACE Music')
</script>

<template>
  <div class="lg:flex lg:min-h-0 lg:flex-1 lg:flex-col">
    <!-- The song sheet: the examples and the mode on top, the idea, the style's description, then the words (the
         sheet's one scroll) and the bottom bar with Create. "Detailed" adds the inspector beside it (teleported below).
         Spacing: engineForm.css -->
    <div v-ef-panel class="ef-panel flex flex-col overflow-hidden rounded-xl border border-border bg-panel lg:min-h-0 lg:flex-1" @keydown="onCreateShortcut" :class="{ 'ef-unfolded': unfolded }">
      <div v-show="!unfolded" class="ef-head flex shrink-0 flex-wrap items-center border-b border-border" data-assist-form="ace_music">
        <button
          v-if="examples.length" type="button"
          class="inline-flex h-8 items-center gap-2 rounded-lg border px-3 text-[13px] transition-colors focus-visible:outline-2 focus-visible:outline-accent1"
          :class="examplesOpen ? 'border-accent1/60 bg-accent1/10 text-text' : 'border-border text-text-dim hover:text-text'"
          :aria-expanded="examplesOpen" aria-controls="am-examples" @click="examplesOpen = !examplesOpen"
        ><span class="ef-long">{{ t('aceMusic.examples.title') }}</span><span class="ef-short" aria-hidden="true">{{ t('aceMusic.examples.short') }}</span><ChevronIcon class="h-3.5 w-3.5 shrink-0 transition-transform" :class="examplesOpen && 'rotate-180'" /></button>
        <!-- the assistant: its window writes the description and the lyrics into the sheet -->
        <AssistantButton engine="ace_music" />
        <div class="ms-auto flex items-center gap-2">
          <FormModeToggle />
          <PresetMenu compact :presets="presets" :selected="selectedPresetName" @apply="applyPreset" @save="saveCurrentPreset" @remove="deletePreset" />
        </div>
      </div>
      <!-- what the last insert was (the assistant, a preset, an example), with Put back; the assistant's progress line -->
      <AssistantNote v-show="!unfolded" engine="ace_music" />
      <AssistantDialog engine="ace_music" :has-examples="examples.length > 0" />
      <!-- "Remix" on a song: its melody and words under the style below -->
      <RemixChip v-show="!unfolded" />
      <!-- Style: the description, one line folded (the same block as the other engines' style), the whole of it with
           "Keep my style as written" unfolded -->
      <SoundRow
        v-show="!unfolded" text :model-value="caption" :label="t('sheet.style')" :placeholder="t(remixSource ? 'aceMusic.remix.stylePlaceholder' : 'aceMusic.stylePlaceholder')"
        editor-id="am-caption" :hint="t('sheet.styleHint.ace_music')"
        :class="{ 'idea-flash': flash.caption || flash.lock, 'idea-writing': writingField('ace_music') === 'style' }"
      >
        <template #actions><HelpIconButton :topic="t('sheet.style')" @click="helpOpen = 'style'" /></template>
        <!-- kept as written: said on the folded line too, as the box lives in the editor -->
        <template v-if="lockCaption" #folded>
          <span class="shrink-0 whitespace-nowrap text-[13px] text-text-dim" aria-hidden="true">{{ t('sheet.styleKept') }}</span>
        </template>
        <textarea id="am-caption" v-model="caption" rows="2" :class="[INPUT, { 'idea-flash': flash.caption }]" class="ef-field block min-h-0 resize-none py-[7px] text-[14px] leading-[22px]" :placeholder="t(remixSource ? 'aceMusic.remix.stylePlaceholder' : 'aceMusic.stylePlaceholder')"></textarea>
        <label class="ef-check flex min-h-7 cursor-pointer items-center gap-2.5 text-[13.5px] text-text-dim" :class="{ 'idea-flash': flash.lock }" :title="t('aceMusic.lockCaptionHint')">
          <input v-model="lockCaption" type="checkbox" class="h-4 w-4 rounded border-border accent-accent1" />
          {{ t('aceMusic.lockCaption') }}
        </label>
        <p v-if="coverSource" class="ef-hint text-text-dim">{{ t('aceMusic.cover.styleHint') }}</p>
      </SoundRow>
      <!-- what is taken from other songs: a singer's voice, a sound, a melody to cover (chosen in a window) -->
      <SingerRow v-show="!unfolded" :disabled="sketch.running || submitting" :flash="{ voice: flash.singer, sound: flash.sound, melody: flash.cover }" @melody="showArea('melody')" @drop-melody="cancelCover" />
      <SingerDialog />
      <!-- a take made by a plan is repeated: its description and language, which have no fields here -->
      <div v-if="keptPlan && features.features.ace_music_plan" v-show="!unfolded" class="flex min-h-[2.875rem] shrink-0 items-center gap-2 border-b border-border py-1 pe-3 ps-4 text-[13px]">
        <span class="w-[4.75rem] shrink-0 text-text-dim">{{ t('aceMusic.plan.row') }}</span>
        <span class="min-w-0 flex-1 truncate text-text" :title="keptPlan.planCaption">{{ keptPlan.planCaption || t('aceMusic.plan.rowLanguage') }}</span>
        <button
          type="button" class="flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-text-dim hover:bg-panel-2 hover:text-text focus-visible:outline-2 focus-visible:outline-accent1"
          :title="t('aceMusic.plan.rowRemove')" :aria-label="t('aceMusic.plan.rowRemove')" @click="store.keptPlan = null"
        ><span aria-hidden="true">✕</span></button>
      </div>
      <PlanDialog
        :request="planFor" :kept="lockCaption ? caption : null" :sending="submitting" :error="error"
        @close="planFor = null" @create="createByPlan"
      />
      <!-- "Sing to these notes": a take's notes, words and style are here; one dim line under the style, no box -->
      <div v-if="store.taken" v-show="!unfolded" class="shrink-0 border-b border-border px-4 py-1.5">
        <NotesTakenLine
          :n="store.taken.n" :title="store.taken.title" :open="notesView.isOpen.value && ws.mode === 'form'"
          @open="notesView.open({ engine: 'ace_music' })" @undo="store.cancelTaken()"
        />
      </div>

      <div class="ef-stage relative flex min-h-0 flex-1 flex-col">
      <!-- the words: the sheet's one scroll -->
      <div id="am-panel-song" class="ef-body flex min-h-0 flex-1 flex-col overflow-y-auto">
        <!-- the engine's own example songs: pick one to fill the style and the lyrics ("Put back" undoes it) -->
        <div v-if="examplesOpen && examples.length" v-show="!unfolded" id="am-examples" class="ef-span shrink-0 space-y-2.5 rounded-lg border border-border bg-panel-2/40 p-3">
          <div class="grid grid-cols-2 gap-2">
            <label class="space-y-1 text-xs text-text-dim">{{ t('aceMusic.examples.language') }}
              <select v-model="exLanguage" :class="SMALL">
                <option value="">{{ t('aceMusic.examples.all') }}</option>
                <option v-for="l in exLanguages" :key="l" :value="l">{{ l === 'instrumental' ? t('aceMusic.examples.instrumental') : l }}</option>
              </select>
            </label>
            <label class="space-y-1 text-xs text-text-dim">{{ t('aceMusic.examples.family') }}
              <select v-model="exFamily" :class="SMALL">
                <option value="">{{ t('aceMusic.examples.all') }}</option>
                <option v-for="f in exFamilies" :key="f" :value="f">{{ f }}</option>
              </select>
            </label>
          </div>
          <label class="block space-y-1 text-xs text-text-dim">{{ t('aceMusic.examples.pick', { n: exList.length }) }}
            <select v-model="exPicked" :class="SMALL">
              <option value="">–</option>
              <option v-for="e in exList" :key="e.id" :value="e.id">{{ e.language }} · {{ e.style || e.family }} · {{ e.caption.slice(0, 50) }}</option>
            </select>
          </label>
          <button type="button" class="h-8 rounded-lg border border-border px-3 text-[13px] text-text hover:bg-panel-2 disabled:opacity-40" :disabled="!exPicked" @click="useExample">{{ t('aceMusic.examples.use') }}</button>
        </div>

        <div class="ef-main ef-group gap-2">
          <!-- the words' row, the same in every engine's sheet (an empty sheet too: the view is a way in) -->
          <div class="ef-gtitle !mb-0.5">
            <label for="am-lyrics" class="ef-gtitle-text">{{ t('aceMusic.lyrics') }}</label>
            <!-- sung by the notes: their melody beside each line, or the words alone (only the blocks have the strips) -->
            <span class="ms-auto"></span>
            <MelodySwitch v-if="byScore && lyricsView === 'blocks' && stripsFit" />
            <div v-roving class="ef-seg inline-flex shrink-0 overflow-hidden rounded-lg border border-border" role="radiogroup" :aria-label="t('yueGen.sheet.view')">
              <button
                v-for="v in (['blocks', 'text'] as const)" :key="v" type="button" role="radio" :aria-checked="lyricsView === v"
                class="transition-colors" :class="lyricsView === v ? 'bg-accent1/20 font-medium text-text' : 'text-text-dim hover:text-text'"
                @click="pickView(v)"
              >{{ t(`yueGen.sheet.${v}`) }}</button>
            </div>
            <!-- the words over the whole form column, and back (lg up) -->
            <LyricsUnfoldButton v-if="!sheetEmpty" :unfolded="unfolded" controls="am-panel-song" @toggle="onUnfold" />
            <HelpIconButton :topic="t('aceMusic.lyrics')" @click="helpOpen = 'lyrics'" />
          </div>
          <!-- ACE Music's tags carry notes ("[Chorus - Full Band]"): the blocks show them and keep them -->
          <!-- nothing yet: where to begin, in the words' place (an instrumental is a song left without words: "Paste
               your text" opens the field for one) -->
          <SheetStart v-if="sheetEmpty" engine="ace_music" :writing="writingField('ace_music') === 'lyrics'" @paste="startOwnText('text')" @verse="startOwnText('blocks')" @chorus="startOwnText('blocks', 'Chorus')" />
          <LyricsSheet
            v-else v-model="lyrics" annotated :view="lyricsView" input-id="am-lyrics" :flash="flash.lyrics" :line="lyricWant"
            :class="{ 'idea-writing': writingField('ace_music') === 'lyrics' }"
            :melody="sheetMelody" @strips-fit="(fit: boolean) => (stripsFit = fit)" @notes="(focus) => notesView.open({ focus, engine: 'ace_music' })"
            :placeholder="t('aceGen.lyricsPlaceholder')" describedby="am-lyrics-hint"
          />
          <!-- the tags' advice: on screen in "Text" (where they are typed), read with the field in "Blocks" (the blocks
               name the sections themselves; the ? help says it too). In "Blocks" with no words yet, a newcomer still
               sees that an empty song is an instrumental. A cover's own line always shows -->
          <p v-if="!coverSource && !singer && lyricsView === 'blocks' && !lyrics.trim()" v-show="!sheetEmpty" id="am-lyrics-hint" class="ef-hint text-text-dim">{{ t('aceMusic.lyricsEmptyHint') }}</p>
          <p v-else id="am-lyrics-hint" class="ef-hint text-text-dim" :class="{ 'sr-only': lyricsView === 'blocks' && !coverSource && !singer }">{{ coverSource ? t('aceMusic.cover.lyricsHint') : singer ? t('aceMusic.singer.lyricsHint') : t('aceMusic.lyricsHint') }}</p>
        </div>

        <!-- the notes or the cover that wait until the singer is taken off -->
        <p v-if="waitsForSinger && !unfolded" class="ef-hint text-text-dim" role="status">{{ waitsForSinger }}</p>

        <!-- the notes' state and what ACE Music is doing with them, under the words -->
        <template v-if="!unfolded || statusLine || sketch.error || store.transcribeError">
          <!-- the words changed a lot while the song is sung to the notes (as in YuE2's form) -->
          <NotesDriftNote v-if="lyricsDrift" @aside="setNotesAside" @keep="keepNotesForLyrics" />
          <!-- the words and the style both changed: the notes were set aside by themselves, and the way back -->
          <NotesAsideNote v-if="asideChanged" @sing="singTheNotes" />
          <!-- "ACE Music writes, I fix" at work, then "Notes ready"; a cover's file on its way -->
          <p v-if="statusLine" class="text-xs text-text-dim" role="status">{{ statusLine }}</p>
          <p v-if="sketch.error" class="rounded-lg bg-status-failed/10 p-2 text-xs text-status-failed" role="alert">{{ sketch.error }}</p>
          <p v-if="store.transcribeError" class="rounded-lg bg-status-failed/10 p-2 text-xs text-status-failed" role="alert">{{ store.transcribeError }}</p>
        </template>
        <!-- a cover's file: the Melody panel asks for it -->
        <input ref="songFile" type="file" accept="audio/*" class="hidden" @change="onSongPicked" />
        <!-- "Mine" → From a song: the song's notes -->
        <input ref="notesFile" type="file" accept="audio/*" class="hidden" @change="onNotesFilePicked" />
      </div>

      <!-- Always in view: how many takes, and Create, in one row -->
      <!-- on a phone it sticks to the bottom of the screen with a solid background, so Create is always in reach -->
      <div v-ef-foot class="ef-foot sticky bottom-0 z-10 shrink-0 space-y-2.5 rounded-b-xl border-t border-border bg-panel-2 lg:static lg:bg-panel-2/60">
        <p v-if="error" class="rounded-lg bg-status-failed/10 p-2 text-xs text-status-failed" role="alert">{{ error }}</p>
        <!-- what the inspector holds, as one line: each value opens its section ("Detailed") -->
        <SummaryLine v-if="!unfolded" :items="summaryItems" :changed="manualChanged" :changed-params="paramsHidden" :current="insp.shown.value" @open="insp.linkToggle">
          <template #after><SeedInline id="am-seed-bar" :value="seedRow.value" @update="seedRow.set" /></template>
        </SummaryLine>
        <div class="flex flex-wrap items-center gap-x-3 gap-y-2">
          <!-- lyrics unfolded: the style and the hidden choices as one thin line left of Create (the takes' count shows
               on the button as "× n"); each folds the form back onto its field -->
          <LyricsUnfoldSummary
            v-if="unfolded" :style-text="caption" :summary="choicesSummary.text" :summary-label="choicesSummary.label"
            @style="foldTo('#am-caption')" @summary="fold(); insp.open('melody')"
          >
            <template #icon>
              <PianoKeysIcon class="h-3.5 w-3.5 shrink-0" :class="followsNotes ? 'text-status-done' : 'text-text-dim'" />
            </template>
          </LyricsUnfoldSummary>
          <div v-else class="flex items-center gap-2.5 text-[13.5px]">
            <span class="ef-takes-label text-text-dim">{{ t('aceMusic.takes') }}</span>
            <div v-roving class="ef-seg ef-seg-big inline-flex overflow-hidden rounded-lg border border-border" role="radiogroup" :aria-label="t('aceMusic.takes')">
              <button
                v-for="n in [1, 2, 3, 4] as const" :key="n" type="button" role="radio" :aria-checked="count === n"
                class="tabular-nums" :class="count === n ? 'bg-accent1/20 font-medium text-text' : 'text-text-dim hover:bg-panel-2'"
                @click="count = n"
              >{{ n }}</button>
            </div>
          </div>
          <!-- the plan alone, before the song: in a window, which makes the song too -->
          <button
            v-if="!unfolded && !planBlocked && features.features.ace_music_plan !== undefined" type="button" data-plan-first
            class="ef-plan min-h-11 shrink-0 rounded-[10px] border border-border px-3.5 text-[14px] text-text hover:bg-panel focus-visible:outline-2 focus-visible:outline-accent1 disabled:opacity-50"
            aria-haspopup="dialog" :title="t('aceMusic.plan.tip')" :disabled="submitting || sketch.running || singerWindow.pending" @click="openPlan"
          >{{ t('aceMusic.plan.button') }}</button>
          <!-- the one Create; beside the unfolded row it keeps to its own width -->
          <button type="button" class="ef-go accent-gradient min-w-0 rounded-[10px] py-2.5 font-semibold text-white disabled:opacity-50" :title="`${createTitle} (${CREATE_KEYS})`" aria-keyshortcuts="Control+Enter Meta+Enter" :class="unfolded ? 'flex-none px-4' : 'flex-auto px-3'" :disabled="submitting || sketch.running || singerWindow.pending" @click="submit">
            {{ createText }}<span v-if="!submitting && count > 1" class="ms-1.5 font-normal">× {{ count }}</span>
          </button>
        </div>
        <!-- the one notice line, kept in its place when empty so the bar has one height in every engine (engineForm.css) -->
        <div class="ef-notice">
        <!-- sung to the form's notes: whose and how long, in one dim line (nothing when they are not sung, or a cover) -->
        <!-- the notes in the session's place: the take being made, in the one notice line (useTakeMaking) -->
        <p v-if="making.shown.value" role="status" class="ef-hint truncate tabular-nums text-text-dim" :title="making.text.value">{{ making.text.value }}</p>
        <!-- a singer on its way: Create waits for it; chosen: no listening before the song is whole -->
        <p v-else-if="singerWindow.pending" class="ef-hint text-text-dim">{{ t(singerWait) }}</p>
        <p v-else-if="singer || styleRef" class="ef-hint text-text-dim">{{ t(singer ? 'aceMusic.singer.whole' : 'aceMusic.from.whole') }}</p>
        <template v-else-if="byScore">
          <NotesSungLine />
          <!-- no words and no instrument part in the notes: only the chords go into the take -->
          <p v-if="chordsOnly" class="ef-hint text-text-dim">{{ t('aceMusic.chordsOnlyNotice') }}</p>
        </template>
        <!-- notes in the form but set aside: this take's melody is the engine's own, said by the button -->
        <p v-else-if="notesAsideByCreate" class="ef-hint text-text-dim">{{ t('notesAside.byCreate', { engine: 'ACE Music' }) }}</p>
        <!-- stopped: Create starts the engine; what that costs, in one dim line -->
        <EngineStartNotice v-else-if="engineStopped" model-id="ace_music" line />
        </div>
      </div>
      </div>
    </div>

    <!-- The inspector ("Settings ACE Music", "Detailed"): an accordion, one section open, in the page's inspector
         column or drawer (CreatePage). Mounted in "Simple" too (its box is hidden then), so a check can open a field -->
    <Teleport defer to="#sheet-insp-ace_music">
      <InspectorPanel model-id="ace_music">
        <InspectorSection
          engine="ace_music" name="melody" :title="t('sheet.melody')" :value="singer ? t('aceMusic.singer.melodyValue') : melodyValue"
          :open="insp.section.value === 'melody'" @toggle="toggleSection('melody')"
        >
          <div id="am-choices">
              <!-- four ways; no v-roving here: its arrow keys choose (click), and the second way starts writing notes -->
              <p v-if="singer" class="mb-2 text-xs leading-relaxed text-text-dim">{{ t('aceMusic.singer.melodyHint') }}</p>
              <div class="space-y-0.5" role="radiogroup" aria-labelledby="am-melody-label">
                <button type="button" role="radio" :aria-checked="melodyWay === 'model'" :disabled="sketch.running" :class="[RADIO, melodyWay === 'model' ? 'bg-accent1/10' : 'enabled:hover:bg-panel-2']" @click="pickModelMelody">
                  <span :class="[DOT, melodyWay === 'model' ? DOT_ON : DOT_OFF]" aria-hidden="true"></span>
                  <span class="min-w-0">
                    <span class="block text-[13px] font-semibold text-text">{{ t('aceMusic.form.byModel') }}</span>
                    <span class="block text-xs text-text-dim">{{ hasScore ? t('aceMusic.form.byModelKept') : t('aceMusic.form.byModelHint') }}</span>
                  </span>
                </button>
                <!-- ACE Music composes: writes the notes first (kept with the take), or sings at once -->
                <MelodyCheck
                  v-if="melodyWay === 'model' && !singer" id="am-notes-first" :label="t('aceMusic.form.notesFirst')" :hint="t('aceMusic.form.notesFirstHint')"
                  :checked="melody === 'plan'" @change="setNotesFirst"
                />
                <!-- notes left in the form, unused: how many, the way back to them, a look at them, and the way to be rid of them -->
                <div v-if="melodyWay === 'model' && hasScore && !singer" class="pb-1 ps-7">
                  <p class="flex flex-wrap items-center gap-x-1.5 px-2 py-1 text-xs text-text-dim">
                    <i18n-t keypath="notesAside.panelKept" tag="span" scope="global"><template #bars><b class="font-medium tabular-nums text-text">{{ barsText }}</b></template></i18n-t>
                    <span aria-hidden="true">·</span>
                    <button
                      type="button" class="-my-1 inline-flex min-h-6 items-center rounded-md px-1 text-accent1-text underline-offset-2 hover:underline focus-visible:outline-2 focus-visible:outline-accent1"
                      @click="singTheNotes"
                    >{{ t('notesAside.sing') }}</button>
                  </p>
                  <div class="flex flex-wrap items-center gap-1">
                    <button type="button" :class="QUIET" @click="notesView.open({ engine: 'ace_music' })"><ScoreIcon name="notes" />{{ t('create.notes.open') }}</button>
                    <button type="button" :class="QUIET" @click="clearNotes"><ScoreIcon name="trash" />{{ t('yueGen.melody.clear') }}</button>
                  </div>
                </div>
                <button
                  type="button" role="radio" :aria-checked="melodyWay === 'write'" :disabled="!!singer" :class="[RADIO, melodyWay === 'write' ? 'bg-accent1/10' : 'enabled:hover:bg-panel-2']"
                  @click="pickWriteMelody" @pointerleave="armed === 'write' && disarm()"
                >
                  <span :class="[DOT, melodyWay === 'write' ? DOT_ON : DOT_OFF]" aria-hidden="true"></span>
                  <span class="min-w-0">
                    <span class="block text-[13px] font-semibold text-text">{{ t('aceMusic.form.writeTitle') }}</span>
                    <span v-if="armed === 'write'" class="block text-xs text-[#facc15]" role="status">{{ t('yueGen.melody.replaceConfirm') }}</span>
                    <span v-else class="block text-xs text-text-dim">{{ t('aceMusic.form.writeHint') }}</span>
                  </span>
                </button>
                <!-- while ACE Music writes: what it does, and the way to stop it -->
                <div v-if="sketch.running" class="flex flex-wrap items-center gap-x-3 gap-y-1 pb-1 pe-2.5 ps-7 text-xs text-text-dim" role="status">
                  <span class="min-w-0 flex-1 tabular-nums">{{ sketchLine }}</span>
                  <button type="button" class="rounded-md border border-border px-2 py-0.5 hover:border-status-failed/50 hover:text-status-failed" @click="stopSketch">{{ t('create.stop') }}</button>
                </div>
                <!-- ACE Music's notes in the form: open them to fix, or have them written anew -->
                <div v-else-if="melodyWay === 'write' && hasScore" class="flex flex-wrap items-center gap-1 pb-1 ps-7">
                  <button type="button" :class="QUIET" @click="notesView.open({ engine: 'ace_music' })"><ScoreIcon name="notes" />{{ t('create.notes.open') }}</button>
                  <button type="button" :class="[QUIET, armed === 'rewrite' && 'text-[#facc15] hover:text-[#facc15]']" @click="rewriteNotes" @pointerleave="armed === 'rewrite' && disarm()">
                    <ScoreIcon name="wand" />{{ armed === 'rewrite' ? t('yueGen.melody.replaceConfirm') : t('yueGen.melody.writeAgain') }}
                  </button>
                </div>
                <button type="button" role="radio" :aria-checked="melodyWay === 'mine'" :disabled="sketch.running || !!singer" :class="[RADIO, melodyWay === 'mine' ? 'bg-accent1/10' : 'enabled:hover:bg-panel-2']" @click="pickOwnMelody">
                  <span :class="[DOT, melodyWay === 'mine' ? DOT_ON : DOT_OFF]" aria-hidden="true"></span>
                  <span class="min-w-0">
                    <span class="block text-[13px] font-semibold text-text">{{ t('yueGen.melody.mine') }}</span>
                    <span class="block text-xs text-text-dim">{{ t('aceMusic.form.mineLead') }}</span>
                  </span>
                </button>
                <!-- the user's notes as a card (edited in "Notes" beside the form), or the ways to them; "From a song"
                     writes the song's melody down as notes (a cover is the fourth way) -->
                <ScoreCard
                  v-if="melodyWay === 'mine'" class="mb-1 ms-7" engine="ace_music" :extracting="store.transcribing || uploading" :writing="sketch.running"
                  @from-file="notesFromFile" @from-library="notesFromLibrary" @clear="clearNotes"
                  @rewrite="melodyMenu = false; writeNotesOnly(true)"
                />
                <button type="button" role="radio" :aria-checked="melodyWay === 'track'" :disabled="sketch.running || !!singer" :class="[RADIO, melodyWay === 'track' ? 'bg-accent1/10' : 'enabled:hover:bg-panel-2']" @click="pickCover">
                  <span :class="[DOT, melodyWay === 'track' ? DOT_ON : DOT_OFF]" aria-hidden="true"></span>
                  <span class="min-w-0">
                    <span class="block text-[13px] font-semibold text-text">{{ t('aceMusic.fromTrack.title') }}</span>
                    <span class="block text-xs text-text-dim">{{ t('aceMusic.fromTrack.hint') }}</span>
                  </span>
                </button>
                <!-- the cover's track, or where it comes from -->
                <div v-if="melodyWay === 'track'" class="space-y-1 pb-1 ps-7">
                  <CoverOptions v-if="coverSource" :flash="flash.cover" @cancel="cancelCover" />
                  <p v-else class="px-2 py-1 text-xs text-text-dim">{{ t('aceMusic.form.coverPick') }}</p>
                  <div class="flex flex-wrap items-center gap-1">
                    <button type="button" :class="QUIET" :disabled="uploading" @click="coverFromFile"><UploadIcon />{{ t('yueGen.melody.fromFile') }}</button>
                    <button type="button" :class="QUIET" :disabled="uploading" @click="coverFromLibrary"><LibraryIcon />{{ t('yueGen.melody.fromLibrary') }}</button>
                  </div>
                  <p v-if="coverSource" class="px-2 text-xs text-text-dim">{{ t('aceMusic.fromTrack.retake') }}</p>
                </div>
              </div>
              <div class="flex justify-end pt-1">
                <HelpIconButton :topic="t('yueGen.melody.label')" @click="melodyMenu = false; helpOpen = 'melody'" />
              </div>
          </div>
        </InspectorSection>
        <InspectorSection
          engine="ace_music" name="length" :title="t('sheet.length')" :value="lengthValue"
          :open="insp.section.value === 'length'" @toggle="toggleSection('length')"
        >
        <!-- the length in seconds: common lengths, or the seconds themselves; Auto leaves it to the lyrics -->
        <div v-if="scoreFrame" id="am-length" >
          <p class="ef-label">{{ t('yueGen.length.label') }}</p>
          <p class="text-[14.5px] font-semibold tabular-nums text-text">{{ lengthValue }}</p>
          <p class="ef-hint mt-1 text-text-dim">{{ notesLengthHint }}</p>
        </div>
        <LengthRow
          v-else id="am-length"  :class="{ 'idea-flash': flash.duration }" input-id="am-length-seconds"
          :model-value="duration ?? 60" :presets="LENGTH_CHIPS" :min="10" :max="600" :step="1"
          :hint="lengthRowHint" who="ACE Music" auto :is-auto="lengthIsAuto"
          @update:model-value="(s) => { duration = s }" @auto="duration = null"
        />
        </InspectorSection>
        <InspectorSection
          engine="ace_music" name="params" :title="t('sheet.params')" :value="paramsValue"
          :open="insp.section.value === 'params'" @toggle="toggleSection('params')"
        >
          <div>
            <div class="ef-params">
              <ParamCell
                v-for="row in mainParams" :key="row.id" :row="row" :field-id="`am-${row.id}`"
                :class="{ 'idea-flash': (row.id === 'bpm' && flash.bpm) || (row.id === 'key' && flash.key) || (row.id === 'metre' && flash.metre) || (row.id === 'seed' && flash.seed) }"
              >
                <template v-if="row.id === 'seed'" #default="{ id }"><SeedField :id="id" :value="seedRow.value" :label="row.label" @update="seedRow.set" /></template>
              </ParamCell>
            </div>
            <p class="mt-1.5 text-xs text-text-dim">
              <template v-if="scoreFrame">{{ t('aceMusic.fromNotes') }} · </template>{{ frameHint }}
            </p>
            <p v-if="scoreFrame && scoreFrame.keyMode" id="am-key-mode" class="text-xs text-text-dim">{{ t('aceMusic.keyModeHint', { key: scoreKeyText, ace: scoreFrame.key }) }}</p>
          </div>

        </InspectorSection>
        <!-- LoRAs, for the sound and for the melody and words: files on this computer, picked from a list -->
        <InspectorSection
          v-if="features.features.ace_music_dit_lora !== undefined" engine="ace_music" name="lora" title="LoRA" :value="loraValue"
          :open="insp.section.value === 'lora'" @toggle="toggleSection('lora')"
        >
          <div :class="{ 'idea-flash': flash.lora }">
            <LoraFields v-model:dit="loraPath" v-model:dit-scale="loraScale" v-model:lm="lmLoraPath" v-model:lm-scale="lmLoraScale" />
          </div>
        </InspectorSection>
        <InspectorSection
          engine="ace_music" name="fine" fill :title="t('sheet.fine')" :value="t('sheet.byDefault')" :changed="manualChanged"
          :open="insp.section.value === 'fine'" @toggle="toggleSection('fine')" @reset="resetManual"
        >
          <!-- the tuning: every parameter of the three stages, in groups -->
          <div id="am-panel-tuning" class="insp-fine">
            <section class="insp-grp">
              <h4 class="insp-gh">{{ t('yueGen.tuningTitle') }}<HelpIconButton class="self-center" :topic="t('aceMusic.more.title')" @click="helpOpen = 'advanced'" /></h4>
              <ParamGroups dense :class="{ 'idea-flash': flash.more }" :groups="manualGroups" />
              <p v-if="hissOff" class="mt-2 text-xs text-text-dim">{{ t(`aceMusic.hiss.why.${features.features.ace_music_hissyfilter_reason ?? 'not_installed'}`) }} <router-link to="/models#ace-music" class="text-accent1-text underline-offset-2 hover:underline">{{ t('aceMusic.singer.openModels') }}</router-link></p>
              <p class="mt-2 text-xs text-text-dim">
                {{ t('aceMusic.more.loopDepth') }}
                <router-link to="/models#ace-music" class="text-accent1-text underline-offset-2 hover:underline">{{ t('aceMusic.more.loopDepthLink') }}</router-link>
              </p>
            </section>
          </div>
        </InspectorSection>
      </InspectorPanel>
    </Teleport>
    <LibraryPicker v-if="pickerFor" mode="pick" @pick="onPicked" @close="pickerFor = null" />


    <HelpModal :open="helpOpen === 'style'" :title="t('promptHelp.aceMusic.style.title')" wide @close="helpOpen = null">
      <PromptHelp topic="aceMusic.style" pickable @pick="(text) => useHelpExample('caption', text)" />
    </HelpModal>
    <HelpModal :open="helpOpen === 'lyrics'" :title="t('promptHelp.aceMusic.lyrics.title')" wide @close="helpOpen = null">
      <PromptHelp topic="aceMusic.lyrics" pickable @pick="(text) => useHelpExample('lyrics', text)" />
    </HelpModal>
    <HelpModal :open="helpOpen === 'melody'" :title="t('aceMusic.help.melody.title')" wide @close="helpOpen = null">
      <HelpBody :lead="t('aceMusic.help.melody.lead')">
        <HelpTable
          :columns="[{ key: 'mode', label: t('aceMusic.help.melody.modeHeader'), nowrap: true }, { key: 'what', label: t('aceMusic.help.melody.whatHeader') }]"
          :rows="tm('aceMusic.help.melody.rows') as { mode: string; what: string }[]"
        />
        <HelpSection :title="t('aceMusic.help.text.tipsTitle')" tone="tips">
          <HelpList :items="tm('aceMusic.help.melody.tips') as string[]" />
        </HelpSection>
      </HelpBody>
    </HelpModal>
    <HelpModal :open="helpOpen === 'advanced'" :title="t('aceMusic.help.advanced.title')" wide @close="helpOpen = null">
      <div class="space-y-7">
        <p class="text-[15px] leading-relaxed text-text">{{ t('aceMusic.help.advanced.lead') }}</p>
        <HelpSection :title="t('aceMusic.help.advanced.stagesTitle')">
          <HelpList :items="tm('aceMusic.help.advanced.stages') as string[]" />
        </HelpSection>
        <section>
          <h4 class="mb-2.5 text-sm font-semibold text-text">{{ t('aceMusic.help.advanced.fixesTitle') }}</h4>
          <div class="grid gap-3 sm:grid-cols-2">
            <div v-for="x in (tm('aceMusic.help.advanced.fixes') as { id: string; problem: string; fix: string }[])" :key="x.id" class="flex gap-3 rounded-lg border border-accent1/25 bg-accent1/[0.06] p-3">
              <div class="min-w-0 flex-1">
                <p class="font-medium text-text">{{ x.problem }}</p>
                <p class="mt-1 text-[13px] leading-relaxed">{{ x.fix }}</p>
              </div>
              <button type="button" class="h-fit shrink-0 rounded-lg border border-accent1/40 px-2.5 py-1 text-xs text-accent1 hover:bg-accent1/10" @click="applyHelpFix(x.id)">{{ t('aceMusic.help.advanced.apply') }}</button>
            </div>
          </div>
        </section>
        <section>
          <h4 class="mb-1 text-sm font-semibold text-text">{{ t('aceMusic.help.advanced.fieldsTitle') }}</h4>
          <p class="mb-3 text-xs leading-relaxed">{{ t('aceMusic.help.advanced.fieldsIntro') }}</p>
          <div class="grid gap-3 sm:grid-cols-2">
            <div v-for="f in (tm('aceMusic.help.advanced.fields') as { key: string; name: string; text: string; when: string }[])" :key="f.key" class="flex flex-col rounded-lg border border-border/60 bg-panel-2/50 p-4">
              <p class="text-[15px] font-medium text-text">{{ f.name }}</p>
              <div class="mt-2 flex flex-wrap gap-2 text-xs tabular-nums">
                <span class="inline-flex items-center gap-1.5 rounded-md border border-border/70 bg-panel px-2 py-0.5">
                  <span class="text-text-dim">{{ t('aceMusic.help.advanced.defaultLabel') }}</span><span class="text-text">{{ helpDefaults(f.key) }}</span>
                </span>
                <span class="inline-flex items-center gap-1.5 rounded-md border border-border/70 bg-panel px-2 py-0.5">
                  <span class="text-text-dim">{{ t('aceMusic.help.advanced.rangeLabel') }}</span><span class="text-text">{{ helpRange(f.key) }}</span>
                </span>
              </div>
              <p class="mt-3 text-[13px] leading-relaxed">{{ f.text }}</p>
              <p class="mt-3 rounded-md bg-accent1/[0.07] px-3 py-2 text-[13px] leading-relaxed text-text"><span class="me-1 inline-block text-accent1 rtl:-scale-x-100">→</span>{{ f.when }}</p>
            </div>
          </div>
        </section>
        <section class="rounded-lg border border-border/60 bg-panel-2/50 p-4">
          <h4 class="mb-1 text-sm font-semibold text-text">{{ t('aceMusic.help.advanced.loopTitle') }}</h4>
          <p class="text-[13px] leading-relaxed">{{ t('aceMusic.help.advanced.loopText') }}
            <router-link to="/models#ace-music" class="text-accent1-text underline-offset-2 hover:underline" @click="helpOpen = null">{{ t('aceMusic.help.advanced.loopLink') }}</router-link>
          </p>
        </section>
      </div>
    </HelpModal>
  </div>
</template>
