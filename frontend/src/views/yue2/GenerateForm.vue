<script setup lang="ts">
import { computed, nextTick, onMounted, reactive, ref, toRaw, watch, watchEffect } from 'vue'
import { storeToRefs } from 'pinia'
import { useI18n } from 'vue-i18n'
import { CONTINUE_LENGTHS, useYue2Store } from '../../stores/yue2'
import { fileTitle, normalizeNotesFrom, useScoreWorkspace } from '../../stores/scoreWorkspace'
import { createEngineOf, useNotesView } from '../../composables/useNotesView'
import { useRoute } from 'vue-router'
import { useFeaturesStore } from '../../stores/features'
import * as api from '../../api/yue2'
import type { CotMode, GenerateOptions } from '../../api/yue2'
import CollapsibleDetails from '../../components/shared/CollapsibleDetails.vue'
import HelpModal from '../../components/shared/HelpModal.vue'
import MakeCoverOption from '../../components/shared/MakeCoverOption.vue'
import HelpIconButton from '../../components/shared/HelpIconButton.vue'
import HelpBody from '../../components/shared/help/HelpBody.vue'
import PromptHelp from '../../components/shared/help/PromptHelp.vue'
import HelpSection from '../../components/shared/help/HelpSection.vue'
import HelpList from '../../components/shared/help/HelpList.vue'
import HelpTable from '../../components/shared/help/HelpTable.vue'
import TagInput from '../../components/shared/TagInput.vue'
import StyleScriptNote, { hasNonLatinTag } from '../../components/shared/StyleScriptNote.vue'
import PianoKeysIcon from '../../components/shared/icons/PianoKeysIcon.vue'
import ClockIcon from '../../components/shared/icons/ClockIcon.vue'
import ContinueIcon from '../../components/shared/icons/ContinueIcon.vue'
import ScoreCard from './ScoreCard.vue'
import NotesDriftNote from './NotesDriftNote.vue'
import NotesAsideNote from './NotesAsideNote.vue'
import NotesSungLine from './NotesSungLine.vue'
import NotesTakenLine from './NotesTakenLine.vue'
import { lyricsDrifted } from '../../utils/notesDrift'
import { notesWriteError } from '../../utils/notesWriteError'
import { useNotesAutoAside } from '../../composables/useNotesAutoAside'
import MelodyCheck from './MelodyCheck.vue'
import { abcToScore } from '../../audio/score'
import ScoreIcon from '../../components/score/ScoreIcon.vue'
import LyricsSheet from './LyricsSheet.vue'
import ParamGroups from '../../components/shared/params/ParamGroups.vue'
import PresetMenu from '../../components/shared/PresetMenu.vue'
import '../../components/shared/engineForm.css'
import { vEfFoot, vEfPanel, onCreateShortcut, CREATE_KEYS } from '../../components/shared/engineForm'
import AssistantButton from '../create/AssistantButton.vue'
import AssistantNote from '../create/AssistantNote.vue'
import AssistantDialog from '../create/AssistantDialog.vue'
import { publishFormFields, writingField } from '../create/assistantRun'
import { noteInsert } from '../create/insertNotes'
import SoundRow from '../../components/shared/sheet/SoundRow.vue'
import SheetStart from '../../components/shared/sheet/SheetStart.vue'
import SummaryLine from '../../components/shared/sheet/SummaryLine.vue'
import SeedInline from '../../components/shared/sheet/SeedInline.vue'
import SeedField from '../../components/shared/sheet/SeedField.vue'
import type { SummaryItem } from '../../components/shared/sheet/SummaryLine.vue'
import QualitySeg from '../../components/shared/sheet/QualitySeg.vue'
import InspectorPanel from '../../components/shared/sheet/InspectorPanel.vue'
import { formatNum, stepDecimals } from '../../components/shared/sheet/num'
import MelodySwitch from '../../components/shared/sheet/MelodySwitch.vue'
import { useSheetMelody } from '../../components/shared/sheet/useMelodyStrips'
import InspRow from '../../components/shared/sheet/InspRow.vue'
import InspToggle from '../../components/shared/sheet/InspToggle.vue'
import InspectorSection from '../../components/shared/sheet/InspectorSection.vue'
import { useInspector } from '../../components/shared/sheet/useInspector'
import type { InspSection } from '../../components/shared/sheet/useInspector'
import ParamRow from '../../components/shared/params/ParamRow.vue'
import ParamCell from '../../components/shared/params/ParamCell.vue'
import { useEngineStart } from '../../composables/useEngineStart'
import EngineStartNotice from '../../components/shared/EngineStartNotice.vue'
import LibraryPicker from '../../components/editor/LibraryPicker.vue'
import { useOrchestratorStore } from '../../stores/orchestrator'
import { useFormDraft } from '../../composables/useFormDraft'
import { stripChordSymbols } from '../../utils/abcChords'
import { notesFrame } from '../../utils/notesFrame'
import { resetRow, rowMarked } from '../../components/shared/params/types'
import type { ParamGroupSpec, ParamQuick, ParamRowSpec, ParamSlider } from '../../components/shared/params/types'
import { defaultTitle } from '../../utils/songTitle'
import { useLyricsUnfold } from '../../composables/useLyricsUnfold'
import LyricsUnfoldButton from '../../components/shared/LyricsUnfoldButton.vue'
import LyricsUnfoldSummary from '../../components/shared/LyricsUnfoldSummary.vue'
import FormModeToggle from '../../components/shared/FormModeToggle.vue'
import { useFormMode } from '../../composables/useFormMode'
import { useTakeMaking } from '../create/takeMaking'

const store = useYue2Store()
const { t, tm, locale } = useI18n()
/** The lyrics unfolded over the whole form column (lg up, in memory only). Whatever brings a hidden field into view
 *  folds them first: showArea, a failed check, an insert that touches more than the words, Settings opening. */
const { unfolded, toggle: toggleUnfold, fold } = useLyricsUnfold('yue2')

interface Yue2Preset {
  name: string
  lyrics: string
  style: string
  /** An instrumental preset (absent in older ones: with vocals) and its structure. */
  instrumental?: boolean
  structure?: string
  cot: CotMode
  precision: 'q8_0' | 'q4_0' | 'bf16'
  abc: string
  cfgScale: number | null
  numInferenceSteps: number | null
  semantic: Record<string, number | null>
  abcSampling: Record<string, number | null>
}

const presets = ref<Yue2Preset[]>([])
const selectedPresetName = ref('')
const newPresetName = ref('')
const showPresetInput = ref(false)

function loadPresets() {
  try {
    const raw = localStorage.getItem('yue2_presets')
    if (raw) presets.value = JSON.parse(raw)
  } catch {}
}

function saveCurrentPreset() {
  const name = newPresetName.value.trim()
  if (!name) return
  const preset: Yue2Preset = {
    name,
    lyrics: lyrics.value,
    style: style.value,
    instrumental: instrumental.value,
    structure: structure.value,
    // saved as the plan it makes now; reading it back expresses it with the Melody panel's questions (expressPlan)
    cot: plan.value,
    precision: precision.value,
    abc: abc.value,
    cfgScale: cfgScale.value,
    numInferenceSteps: numInferenceSteps.value,
    semantic: { ...semantic },
    abcSampling: { ...abcSampling },
  }
  const idx = presets.value.findIndex((p) => p.name === preset.name)
  if (idx !== -1) presets.value[idx] = preset
  else presets.value.push(preset)
  localStorage.setItem('yue2_presets', JSON.stringify(presets.value))
  selectedPresetName.value = name
  newPresetName.value = ''
  showPresetInput.value = false
}

function applyPreset(name: string) {
  const p = presets.value.find((x) => x.name === name)
  if (!p) return
  // Through the idea line's undo: the changed fields flash and "Put back" brings the old values back. A preset saved
  // with an empty lyrics or style leaves the current text alone.
  const params: Record<string, any> = { cot: p.cot || 'off', precision: p.precision || 'q8_0', abc: p.abc || '' }
  if (p.lyrics?.trim()) params.lyrics = p.lyrics
  if (p.style?.trim()) params.style = p.style
  params.instrumental = !!p.instrumental
  // an empty structure leaves the current one (and the preset's words stay words)
  if (p.structure?.trim()) params.structure = p.structure
  else if (p.instrumental && params.lyrics != null) params.structure = structure.value
  const reset: string[] = []
  if (p.cfgScale != null) params.cfg_scale = p.cfgScale; else reset.push('cfg_scale')
  if (p.numInferenceSteps != null) params.num_inference_steps = p.numInferenceSteps; else reset.push('num_inference_steps')
  params.reset = reset
  if (p.semantic) params.semantic = { ...p.semantic }
  if (p.abcSampling) params.abc_sampling = { ...p.abcSampling }
  store.requestInsertParams(params, { undoable: true })
  // the line under the header names the preset (the form takes the insert before the next render)
  void nextTick(() => { if (store.insertUndo) noteInsert('yue2', toRaw(store.insertUndo), { kind: 'preset', name }) })
}

function deletePreset(name: string) {
  presets.value = presets.value.filter((p) => p.name !== name)
  localStorage.setItem('yue2_presets', JSON.stringify(presets.value))
  if (selectedPresetName.value === name) selectedPresetName.value = ''
}

onMounted(loadPresets)
/** The memory-saving mode (a small card, or the Models page's setting): one line says a take may be longer in the making. */
const savesMemory = ref(false)
onMounted(async () => { savesMemory.value = await api.yue2SavesMemory().catch(() => false) })

// Fields lit up for a moment after an idea insert or its undo (the class is `idea-flash`).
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

/** The current values of the fields `params` will change, in the vocabulary applyInsert reads. `newSong`: the insert
 *  sets the notes aside, so the choice of the Melody goes back too. */
function snapshotFor(params: Record<string, any>, newSong = false): Record<string, any> {
  const snap: Record<string, any> = {}
  const reset: string[] = []
  // the words, the structure and the choice between them go back together
  if (params.lyrics != null || params.structure != null || params.instrumental != null) {
    snap.lyrics = lyrics.value
    snap.structure = structure.value
    snap.instrumental = instrumental.value
  }
  if (params.style != null) snap.style = style.value
  // the plan goes back as the questions and the manual row that made it
  if (params.cot != null) { snap.think = think.value; snap.singChords = singChords.value; snap.planManual = planManual.value }
  if (params.precision != null) snap.precision = precision.value
  if (params.seed != null) snap.seed = seed.value
  if (params.abc != null) {
    snap.abc = abc.value; snap.melodySource = melodySource.value; snap.origin = melodyOrigin.value; snap.from = { ...ws.from }
    snap.notesLyrics = notesLyrics.value; snap.notesStyle = notesStyle.value
  }
  // "Put back" after the assistant's new song or a repeat that set the notes aside: the notes are sung again as they
  // were (the choice is both engines')
  else if (newSong || params.aside) { snap.melodySource = melodySource.value; snap.origin = melodyOrigin.value; snap.from = { ...ws.from } }
  // a field the insert sets or resets: undo puts back its value, or the default when it had none
  const touchesReset = (k: string) => params[k] != null || (Array.isArray(params.reset) && params.reset.includes(k))
  if (touchesReset('cfg_scale')) { if (cfgScale.value != null) snap.cfg_scale = cfgScale.value; else reset.push('cfg_scale') }
  if (touchesReset('num_inference_steps')) { if (numInferenceSteps.value != null) snap.num_inference_steps = numInferenceSteps.value; else reset.push('num_inference_steps') }
  if (params.randomSeed != null) snap.randomSeed = randomSeed.value
  if (params.semantic) snap.semantic = { ...semantic }
  if (params.abc_sampling) snap.abc_sampling = { ...abcSampling }
  if (reset.length) snap.reset = reset
  return snap
}

function applyInsert(params: typeof store.pendingParamsInsert) {
  if (!params) return
  // a preset, a reused take or an idea fills the style and the rest too: the form comes back to show them (words alone,
  // a help example, leave the lyrics unfolded)
  if (Object.keys(params).some((k) => !['lyrics', 'structure', 'instrumental'].includes(k))) fold()
  const undoable = store.pendingUndoable
  const lit = undoable || store.pendingFlash
  const newSong = store.pendingNewSong
  if (undoable) store.insertUndo = snapshotFor(params, newSong)
  // the resing flow's insert: its Cancel keeps this snapshot even if the idea line's offer is dismissed meanwhile
  if (undoable && store.pendingResing && store.resing) store.resing.undo = store.insertUndo
  const touched: string[] = []
  // An instrumental take (params.instrumental) brings its structure as `lyrics`; words without it are a song with
  // vocals (a reused vocal take, an idea). An undo snapshot carries both texts and the choice.
  if (typeof params.instrumental === 'boolean') instrumental.value = params.instrumental
  if (params.structure != null) { structure.value = params.structure; touched.push('lyrics') }
  if (params.lyrics != null) {
    if (params.instrumental === true && params.structure == null) structure.value = params.lyrics
    else {
      lyrics.value = params.lyrics
      if (params.instrumental == null) instrumental.value = false
    }
    touched.push('lyrics')
  }
  if (params.style != null) { style.value = params.style; touched.push('style') }
  if (params.precision != null) precision.value = params.precision
  if (params.seed != null) seed.value = params.seed
  // a reused take wants its own seed, not a random one
  if (typeof params.randomSeed === 'boolean') randomSeed.value = params.randomSeed
  // a reused take or an idea brings a new song: undo in the score does not go back into the old one
  if (params.abc != null && params.abc !== abc.value) {
    // notes taken away are a step of the score's own history too (Ctrl+Z in Notes brings them back)
    if (params.abc.trim()) ws.formEditor().expectNewSong()
    abc.value = params.abc
    // what was said about the notes before (a melody taken from a song) is not about these
    if (!extracting.value) coverStatus.value = ''
  }
  // notes a take or a preset brings are sung (an undo snapshot carries the choice it had)
  if (params.melodySource === 'new' || params.melodySource === 'notes') melodySource.value = params.melodySource
  else if (typeof params.abc === 'string' && params.abc.trim()) melodySource.value = 'notes'
  // where the notes came from: an undo snapshot says it; notes a take, a preset or an idea brings are the user's own
  // (after the abc above: its first notes have just set 'own' through the hasScore watch)
  if (params.origin === 'yue' || params.origin === 'own') melodyOrigin.value = params.origin
  else if (typeof params.abc === 'string' && params.abc.trim()) melodyOrigin.value = 'own'
  // and in more words (a take's number, a track's name): the insert or the snapshot says it
  if (params.from && typeof params.from === 'object') ws.from = normalizeNotesFrom(params.from)
  // notes an insert brings were made for the words and the style it brings (a reused take, a preset), even when they
  // are the same notes as before; an undo snapshot says what they were
  if (typeof params.notesLyrics === 'string') notesLyrics.value = params.notesLyrics
  else if (typeof params.abc === 'string' && params.abc.trim()) notesLyrics.value = lyrics.value
  if (typeof params.notesStyle === 'string') notesStyle.value = params.notesStyle
  else if (typeof params.abc === 'string' && params.abc.trim()) notesStyle.value = style.value
  // the assistant's new song: the notes of the one before are not sung to its words, in either engine (they stay, "Sing
  // to them" brings them back). After the words, which make the form a song with vocals
  if (newSong && hasScore.value && !(typeof params.abc === 'string' && params.abc.trim())) ws.setAside('newSong')
  // a repeat of a take that was not sung to notes: the form's notes stay, set aside (never replaced, never cleared)
  if (params.aside === true) ws.setAside('hand')
  // the plan, after the notes and their choice (whether notes are sung decides how it is expressed). An undo snapshot
  // carries the questions and the manual row themselves; a saved `cot` is put into them (expressPlan). An
  // instrumental take's plan is always full: the choice for songs with vocals stays as it is.
  if (typeof params.think === 'boolean') think.value = params.think
  if (typeof params.singChords === 'boolean') singChords.value = params.singChords
  if (params.planManual === 'auto' || params.planManual === 'off' || params.planManual === 'melody' || params.planManual === 'full') planManual.value = params.planManual
  else if (params.cot != null && (params.instrumental !== true || params.structure != null)) expressPlan(params.cot, scoreGiven.value, abcHasChords(abc.value))
  if (params.cfg_scale != null) cfgScale.value = params.cfg_scale
  if (params.num_inference_steps != null) numInferenceSteps.value = params.num_inference_steps
  if (params.semantic) Object.assign(semantic, params.semantic)
  if (params.abc_sampling) Object.assign(abcSampling, params.abc_sampling)
  if (Array.isArray(params.reset)) {
    for (const k of params.reset) {
      if (k === 'cfg_scale') cfgScale.value = null
      else if (k === 'num_inference_steps') numInferenceSteps.value = null
    }
  }
  store.clearPendingParamsInsert()
  if (lit) flashFields(touched)
}
watch(() => store.pendingParamsInsert, applyInsert)
onMounted(() => applyInsert(store.pendingParamsInsert))

const lyrics = ref('')
const style = ref('')
// what the form holds, for the Assistant window's "will be replaced"
watchEffect(() => publishFormFields('yue2', { style: !!style.value.trim(), lyrics: !!lyrics.value.trim(), tempo: false }))
/** "Think the melody and chords through first" (the Melody panel, under "YuE2 makes it up"): the plan of a song
 *  YuE2 composes itself, full when on, none when off. On by default (the owner's call): a song made with the default
 *  settings gets the full plan, as the simple form always sends; a draft, preset or take with its own value keeps it. */
const think = ref(true)
/** The plan set by hand in the manual tuning (the row "Plan"), or 'auto': the Melody panel's questions decide. */
const planManual = ref<'auto' | CotMode>('auto')
const precision = ref<'q8_0' | 'q4_0' | 'bf16'>('q8_0')
// ---- Instrumental: YuE2 loaded with the instrumental adapter. The lyrics field then holds the structure (section
// tags only), kept apart from the words, so switching back and forth loses neither; the plan is always "full". ----
const instrumental = ref(false)
const structure = ref('')
const { simple: simpleForm, toDetailed } = useFormMode()
const making = useTakeMaking()
/** The plan sent. An instrumental is always made with the full plan. The manual row wins otherwise, except that the
 *  form's own notes are sung only with a plan ("no plan" becomes "by the melody" while they are sung). With "Auto",
 *  notes are sung with their chords (full) when they have any and "Sing with the chords" is on, else by the melody;
 *  a melody YuE2 composes gets the full plan when it thinks it through first, none otherwise. */
const plan = computed<CotMode>(() => {
  if (instrumental.value) return 'full'
  // the simple form always thinks the song through, melody and chords; notes without chords can only give the melody
  if (simpleForm.value && !continuing.value) return scoreGiven.value && !notesHaveChords.value ? 'melody' : 'full'
  if (planManual.value !== 'auto') return planManual.value === 'off' && scoreGiven.value ? 'melody' : planManual.value
  return autoPlan.value
})
/** Why "Auto" gives the plan it gives now: the end of the manual row's hint. */
const planReason = computed(() => {
  if (scoreGiven.value) return t(`yueGen.manual.planWhy.${!notesHaveChords.value ? 'noChords' : singChords.value ? 'chords' : 'chordsOff'}`)
  return t(`yueGen.manual.planWhy.${think.value ? 'think' : 'yue'}`)
})
/** The plan "Auto" would send (the manual row's hint names it). */
const autoPlan = computed<CotMode>(() => (scoreGiven.value ? (notesHaveChords.value && singChords.value ? 'full' : 'melody') : think.value ? 'full' : 'off'))
/** Puts a saved plan (a take's, a preset's, an old draft's) into the Melody panel's questions, so that the form sends
 *  it again; the manual row takes it only where the questions cannot say it. `sung`: the form's notes are sung after
 *  the insert; `chords`: those notes have chords. */
function expressPlan(saved: CotMode, sung: boolean, chords: boolean): void {
  planManual.value = 'auto'
  if (sung) {
    if (saved === 'full') {
      singChords.value = true
      // notes without chords sing by the melody under "Auto": the row keeps the full plan the song was made with
      if (!chords) planManual.value = 'full'
    } else singChords.value = false
  } else if (saved === 'off') think.value = false
  else if (saved === 'full') think.value = true
  else planManual.value = 'melody'
}
/** The text of the lyrics field: the words, or the structure of an instrumental. */
const fieldText = computed({
  get: () => (instrumental.value ? structure.value : lyrics.value),
  set: (v: string) => { if (instrumental.value) structure.value = v; else lyrics.value = v },
})
/** The take's name: the hook of the words; an instrumental's tags are no words, so it is named by its style. */
const songTitle = () => defaultTitle({ lyrics: instrumental.value ? '' : lyrics.value, style: style.value })
// What an idea insert would overwrite.
watchEffect(() => { store.formHasText = !!(lyrics.value.trim() || structure.value.trim() || style.value.trim()) })
// Only the precisions installed (the installer may have fetched one); a remembered one that is gone falls back.
const features = useFeaturesStore()
// the adapter comes from the Models page; without it the choice falls back to vocals, like a precision that is gone
const instrumentalInstalled = computed(() => features.features.yue2_instrumental === true)
watch([instrumental, instrumentalInstalled], () => {
  if (instrumental.value && !instrumentalInstalled.value) instrumental.value = false
}, { immediate: true })
/** Said under the switch only when it matters: the adapter is not installed, or the choice was just changed. */
const modeNote = ref<'reload' | 'missing' | null>(null)
/** The mode the form opened in (set once the draft is read): going back to it takes the reload note away. */
let modeAtStart: boolean | null = null
function setInstrumental(on: boolean) {
  if (on && !instrumentalInstalled.value) { modeNote.value = 'missing'; return }
  modeAtStart ??= instrumental.value
  modeNote.value = on !== modeAtStart ? 'reload' : null
  instrumental.value = on
}
const precisions = computed(() => (features.features.yue2_precisions.length ? features.features.yue2_precisions : (['q8_0', 'q4_0', 'bf16'] as const)))
watch([precision, precisions], () => {
  if (!precisions.value.includes(precision.value)) precision.value = precisions.value[0]
}, { immediate: true })
// The score is the notes workspace's (Create's "Notes"): the form's card and the wide editor share it, and the store
// keeps it over a reload with its state (sung or set aside, whose), for ACE Music's form too.
const ws = useScoreWorkspace()
const { formAbc: abc, source: melodySource, origin: melodyOrigin, singChords } = storeToRefs(ws)
const hasScore = computed(() => !!abc.value.trim())
/** The words and the style the form's notes were last sung or confirmed with (kept in the draft): a big change of the
 *  words while the notes are sung is said (`lyricsDrift`); the words and the style both changed set the notes aside by
 *  themselves (useNotesAutoAside). Set with any change of the notes, when they are sung again and by "Keep".
 *  `notesBaseRev`: the notes' `notesRev` this baseline belongs to (see the workspace store). */
const notesLyrics = ref('')
const notesStyle = ref('')
const notesBaseRev = ref(0)
/** The form's notes have at least one chord (the editor's score, edits included). */
const notesHaveChords = computed(() => ws.formEditor().score.value.chords.some((c) => !!c.name?.trim()))
/** Chords in an ABC text, read at once (the editor reads a new text only on its next tick). */
function abcHasChords(text: string): boolean {
  if (!text.trim()) return false
  try { return abcToScore(text).score.chords.some((c) => !!c.name?.trim()) } catch { return false }
}
// A given score replaces the plan, so the planner's sampling (abc_*) does nothing (the engine skips the planner).
// an instrumental writes its own plan: the score in the form belongs to a song with vocals and waits for it.
// The "Melody" choice of the Song tab can also leave the form's notes out: "New" keeps them in the form unused.
const scoreGiven = computed(() => !instrumental.value && hasScore.value && melodySource.value === 'notes')
// "Continue the song" (a take's action): Create makes continuations of that take. The backend forces its semantic
// tokens as the start and gives it the take's own score, so the Length, the plan and the score here do not apply.
const continuing = computed(() => store.continuing)
/** The song is sung to the form's notes (a continuation has its take's own). */
const byNotes = computed(() => scoreGiven.value && !continuing.value)
/** Notes that came into the form from elsewhere are meant to be sung; notes set aside come back ("Sing to them").
 *  Notes that were not sung until now are sung to the words as they are: those are the words they are for. */
function singTheNotes(): void {
  // the words and the style as they are become the notes' own (the watch of `melodySource`, below)
  ws.sing()
}
/** "Don't sing to them": the notes stay in the form (and in Notes) and YuE2 makes up the melody itself. Opens nothing:
 *  the simple form's quick way, and the "YuE2 makes it up" choice of the Melody panel. */
function setNotesAside(): void {
  disarm()
  melodyOpen.value = false
  ownSources.value = false
  ws.setAside('hand')
}
/** "Mine" was picked with no notes yet: the block stays open on the ways to get them. Not kept over a reload. */
const melodyOpen = ref(false)
/** "Mine" was picked while the form holds notes YuE2 wrote: the ways to the user's own show, but the choice stays
 *  what Create will do until those notes arrive. Only while the panel is open. */
const ownSources = ref(false)
// ---- The three ways of the "Melody" choice: YuE2 makes it up; YuE2 writes the notes first and the user fixes them;
// the user's own melody. The checked one always says what Create will do. ----
type MelodyWay = 'yue' | 'write' | 'mine'
const melodyWay = computed<MelodyWay>(() => {
  if (planning.value) return 'write'
  if (byNotes.value) return melodyOrigin.value === 'yue' ? 'write' : 'mine'
  if (melodyOpen.value && !hasScore.value) return 'mine'
  return 'yue'
})
/** The two-click confirmations of the panel: writing over the user's notes, and writing YuE2's anew. */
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
function pickYueMelody(): void {
  setNotesAside()
}
/** "YuE2 writes, I fix": notes YuE2 wrote before are sung again; none yet, it writes them now (the panel closes, so a
 *  missing style is seen); the user's own notes are replaced only on a second click, with "Put back" for them. */
function pickWriteMelody(): void {
  if (planning.value) return
  melodyOpen.value = false
  ownSources.value = false
  if (hasScore.value && melodyOrigin.value === 'yue') { disarm(); singTheNotes(); return }
  if (hasScore.value && armed.value !== 'write') { arm('write'); return }
  disarm()
  melodyMenu.value = false
  void writeNotes({ replace: true })
}
/** "Write anew" under the checked second way: two clicks, and "Put back" brings the notes before it. */
function rewriteNotes(): void {
  if (planning.value) return
  if (armed.value !== 'rewrite') { arm('rewrite'); return }
  disarm()
  melodyMenu.value = false
  void writeNotes({ replace: true })
}
function pickOwnMelody(): void {
  disarm()
  // YuE2's notes stay until the user's own come: the ways to them show under the choice
  if (hasScore.value && melodyOrigin.value === 'yue') { ownSources.value = true; return }
  singTheNotes()
  if (!hasScore.value) melodyOpen.value = true
}
const continueLabel = (s: number) => (s < 60 ? t('yueGen.manual.seconds', { n: s }) : t('yueGen.length.minutes', { n: s / 60 }))
const continueBanner = computed(() => {
  const c = continuing.value
  if (!c) return ''
  return t('yueGen.continuing.banner', { title: c.title || t('create.untitled'), length: c.durationSec ? clock(c.durationSec) : '–' })
})

const coverFile = ref<File | null>(null)
const unloadSheetSage = ref(true)
const extracting = ref(false)
/** A melody was taken from a song in this session (the "free the video card" choice matters from then on). */
const extractedOnce = ref(false)
const coverStatus = ref('')
const coverError = ref('')

const seed = ref(831001)
// random by default like the other engines: a fixed seed made two presses of Create give the same song
const randomSeed = ref(true)
const batchSize = ref<1 | 2 | 3 | 4>(1)

const cfgScale = ref<number | null>(null)
const numInferenceSteps = ref<number | null>(null)

// ---- Two levels: the song itself (words, style, melody, length) and "Settings" (quality, the cover, the seed,
// the plan, the sampling), a panel that drops from the form's header over the words. A field's area says where it
// lives: 'song' is the form, the other two are in Settings. ----
type FormArea = 'song' | 'melody' | 'tuning'
// Settings are the sheet's inspector now ("Detailed": Melody, Length, Parameters, Fine tuning; useInspector)
const insp = useInspector('yue2')
/** At most one section open: a header opens its own and closes the other; the open one's header closes it. */
function toggleSection(sec: InspSection): void { insp.toggle(sec) }
/** Brings a field's area into view: the lyrics fold back, and the inspector opens for anything not on the sheet
 *  (the melody's section, or the fine tuning; a check names the very field after this, see fail). */
function showArea(area: FormArea): void {
  fold()
  if (area === 'melody') { toDetailed(); insp.section.value = 'melody' }
  else if (area === 'tuning') { toDetailed(); insp.section.value = 'fine' }
}
/** The header's button: unfolding closes the row's panels, so nothing hidden stays open ("Advanced" keeps its own
 *  remembered state: it is out of sight while the words are unfolded). */
function onUnfold(): void {
  if (!unfolded.value) melodyMenu.value = false
  toggleUnfold()
}
/** "Choose the length" under a short text: the Length panel, which is the detailed form's. */
function openLength(): void {
  fold()
  toDetailed()
  insp.section.value = 'length'
  // after the section is shown: the focus goes to the chosen chip
  void nextTick(() => document.querySelector<HTMLElement>('#yue-length [aria-checked="true"]')?.focus())
}
/** The unfolded row's buttons: the form comes back and the focus goes to the field (the style's input, or the
 *  first button of the Melody / Length row). */
function foldTo(sel: string): void {
  fold()
  void nextTick(() => document.querySelector<HTMLElement>(sel)?.focus())
}


// ---- Length: minutes as the semantic token limits ----
// YuE2 makes 25 semantic tokens a second (measured: a 1000-token cap cut a song at 40.0 s). A length sets the cap a
// little above the target and the floor at 85 % of it: a shorter lyric is sung and played on to about that length,
// a longer one is cut there. "By the lyrics" keeps the engine's own limits (a 200-token floor, about 6 min at most).
const LENGTHS = [0, 1, 2, 3, 4, 6, 8] as const
const TOKENS_PER_SECOND = 25
const lengthTokens = (minutes: number) => ({ min: Math.round(minutes * 60 * TOKENS_PER_SECOND * 0.85), max: minutes * 60 * TOKENS_PER_SECOND + 2 * TOKENS_PER_SECOND })
const songLength = computed<number | null>(() => {
  const lo = semantic.min_tokens
  const hi = semantic.max_tokens
  const unset = (v: number | null | undefined) => v == null || (v as unknown) === ''
  if (unset(lo) && unset(hi)) return 0
  return LENGTHS.find((m) => m > 0 && lengthTokens(m).min === Number(lo) && lengthTokens(m).max === Number(hi)) ?? null
})
function setLength(minutes: number) {
  if (minutes === 0) { semantic.min_tokens = null; semantic.max_tokens = null; return }
  const t = lengthTokens(minutes)
  semantic.min_tokens = t.min
  semantic.max_tokens = t.max
}
/** Sung to the form's notes (they go with the request: not set aside, not a continuation), the notes set the length,
 *  as in ACE Music's form: the whole score and a short tail (utils/notesFrame), as token bounds by the chips' rule.
 *  Token bounds set by hand ("Own") stay the user's; notes whose length cannot be read keep the chosen length.
 *  null when the length is the form's own. */
const notesLength = computed<{ scoreSec: number; seconds: number; min: number; max: number } | null>(() => {
  if (!byNotes.value || songLength.value === null) return null
  const fr = notesFrame(abc.value)
  if (!(fr.scoreSec > 0) || fr.seconds == null) return null
  const tk = lengthTokens(fr.seconds / 60)
  return { scoreSec: fr.scoreSec, seconds: fr.seconds, min: tk.min, max: Math.round(tk.max) }
})

// ---- Quality: the precision, the decoding steps and CFG as one choice ----
// From the field help: 8 steps is a quick sketch and 32 a clean final layer (~4 s more a track on an RTX 4080);
// CFG 1.2 follows the style tags more strictly (above 1.5 the sound turns plastic); q4_0 saves video memory for a
// little quality, bf16 is the model unquantized. "Own" opens the three fields.
type Quality = 'draft' | 'normal' | 'final' | 'own'
type QualityPreset = { precision: 'q8_0' | 'q4_0' | 'bf16'; steps: number | null; cfg: number | null }
const QUALITIES = ['draft', 'normal', 'final', 'own'] as const
function firstInstalled(...wanted: ('q8_0' | 'q4_0' | 'bf16')[]): 'q8_0' | 'q4_0' | 'bf16' {
  return wanted.find((w) => (precisions.value as readonly string[]).includes(w)) ?? precisions.value[0]
}
const qualityPresets = computed<Record<Exclude<Quality, 'own'>, QualityPreset>>(() => ({
  draft: { precision: firstInstalled('q4_0', 'q8_0', 'bf16'), steps: null, cfg: null },
  normal: { precision: firstInstalled('q8_0', 'bf16', 'q4_0'), steps: null, cfg: null },
  final: { precision: firstInstalled('bf16', 'q8_0', 'q4_0'), steps: 32, cfg: 1.2 },
}))
// Draft equals Normal when q4_0 is not installed, and Normal is checked first: it could never show as chosen
const qualityOptions = computed(() => QUALITIES.filter((q) => q !== 'draft' || qualityPresets.value.draft.precision !== qualityPresets.value.normal.precision))
const ownQuality = ref(false)
const quality = computed<Quality>(() => {
  if (ownQuality.value) return 'own'
  const steps = numInferenceSteps.value ?? null
  const cfg = cfgScale.value ?? null
  for (const q of ['normal', 'draft', 'final'] as const) {
    const p = qualityPresets.value[q]
    if (p.precision === precision.value && p.steps === steps && p.cfg === cfg) return q
  }
  return 'own'
})
function setQuality(q: Quality) {
  if (q === 'own') { ownQuality.value = true; return }
  ownQuality.value = false
  const p = qualityPresets.value[q]
  precision.value = p.precision
  numInferenceSteps.value = p.steps
  cfgScale.value = p.cfg
}
// the simple choices say what the song gets and how long it takes; the model's code is "Own"'s
const qualityHint = computed(() => t(`yueGen.qualityHints.${quality.value}`))

// ---- The simple form ("Simple | Detailed" in the header, shared by the engines): the quality as a row of the form
// itself, and always the full plan (see `plan`); the Melody and Length panels, Settings and the presets are the detailed form's.
// Their values stay and are still sent. ----
// the simple form has none of these: nothing of the detailed form stays open over it
watch(simpleForm, (on) => { if (on) melodyMenu.value = false })
/** The quality steps: the same as Settings' (a step equal to another is left out); null = "Own", set by hand. */
const simpleQuality = computed(() => ({
  options: qualityOptions.value.filter((q) => q !== 'own').map((q) => ({ id: q, label: t(`yueGen.qualityNames.${q}`) })),
  value: quality.value === 'own' ? null : quality.value,
}))
/** The simple form's Melody row, while the form holds notes: sung to them, or set aside (YuE2 composes; the notes
 *  stay). None for an instrumental or a continuation (sung to its take's own score), nor while YuE2 writes notes in
 *  place of set-aside ones (the status line says so). */
const notesRow = computed<null | 'sung' | 'aside'>(() => {
  if (!hasScore.value || instrumental.value || continuing.value) return null
  if (byNotes.value) return 'sung'
  return melodySource.value === 'new' && !planning.value ? 'aside' : null
})
/** What the row says of sung notes: the user's own, or YuE2's ("YuE2 writes, I fix"). */
const sungText = computed(() => t(melodyOrigin.value === 'yue' ? 'notesAside.sungYue' : 'formMode.plan.byNotes'))
/** The simple form's one Melody row: "Melody: to the notes · 24 bars" or "Melody: notes set aside · 24 bars". The same
 *  words as ACE Music's form. Why they were set aside by themselves is a small second line (`asideWhyText`). */
const notesRowText = computed(() => `${t('notesAside.rowLabel')}: ${t(notesRow.value === 'sung' ? 'notesAside.rowSung' : 'notesAside.rowAside')} · ${barsText.value}`)
const asideWhyText = computed(() => {
  if (notesRow.value !== 'aside') return ''
  if (ws.asideWhy === 'changed') return t('notesAside.changedWhy')
  if (ws.asideWhy === 'newSong') return t('notesAside.newSongWhy')
  return ''
})
/** The notes were set aside by themselves (the words and the style both changed): said under the Melody button. */
const asideChanged = computed(() => ws.asideWhy === 'changed' && hasScore.value && melodySource.value === 'new' && !instrumental.value && !continuing.value && !planning.value)
const semantic = reactive<Record<string, number | null>>({
  temperature: null, top_p: null, top_k: null, repetition_penalty: null, penalty_window: null, min_tokens: null, max_tokens: null,
})
const abcSampling = reactive<Record<string, number | null>>({
  temperature: null, top_p: null, top_k: null, repetition_penalty: null, penalty_window: null, min_tokens: null, max_tokens: null,
})

// What is typed survives a reload and a visit to another page. Set up here, during setup and so before the mount
// (where a pending insert is applied): a reuse or an idea insert wins over the draft. The notes and their state (sung
// or set aside, whose) are not the form's: the workspace store keeps them for both engines (it took them from this
// draft once).
// a draft from before the Melody panel's questions: it kept the three-way plan switch (`cot`), put into them below
let legacyCot: CotMode | null = null
// a draft from before the notes remembered their words: the words it holds are taken as theirs
let draftHasNotesLyrics = false
let draftHasNotesStyle = false
try {
  const d = JSON.parse(localStorage.getItem('remiqora.draft.yue2') || 'null') as Record<string, unknown> | null
  draftHasNotesLyrics = !!d && typeof d.notesLyrics === 'string'
  draftHasNotesStyle = !!d && typeof d.notesStyle === 'string'
  if (d && !('think' in d) && (d.cot === 'off' || d.cot === 'melody' || d.cot === 'full')) legacyCot = d.cot
} catch { /* a broken draft: the form starts empty */ }
useFormDraft('yue2', { lyrics, structure, instrumental, style, think, singChords, planManual, precision, notesLyrics, notesStyle, notesBaseRev, seed, randomSeed, batchSize, cfgScale, numInferenceSteps, ownQuality, unloadSheetSage, semantic, abcSampling })
if (!draftHasNotesLyrics) notesLyrics.value = lyrics.value
if (!draftHasNotesStyle) notesStyle.value = style.value
// the notes changed (or were sung again) while this form was not there (not opened yet, or in ACE Music before a
// reload): they are the notes of this form's words and style as they are, as the watch below would have made them
if (notesBaseRev.value !== ws.notesRev) {
  notesLyrics.value = lyrics.value
  notesStyle.value = style.value
  notesBaseRev.value = ws.notesRev
}
// a remembered manual plan of another shape (a broken draft) is "Auto"
if (!['auto', 'off', 'melody', 'full'].includes(planManual.value)) planManual.value = 'auto'
// the editor starts from the restored score (not an undo step away from an empty one)
ws.formEditor()
// the old plan as the questions: the plan the old draft sent is sent again (an instrumental's was always full and
// says nothing about the choice for songs with vocals)
if (legacyCot && !instrumental.value) expressPlan(legacyCot, scoreGiven.value, abcHasChords(abc.value))
// the first notes of a song (drawn, imported, written) are there to be sung, whatever the choice was before them
// (sync: an undo that brings the notes back sets its own choice right after them)
// (the store makes them sung and the user's own: "Write the notes" sets 'yue' after)
watch(hasScore, (has) => {
  // the notes are gone (cleared, or the last one deleted): the choice is back to YuE2's own melody, and a take's
  // re-singing has nothing left to sing
  if (!has) { melodyOpen.value = false; if (store.resing) store.endResing() }
}, { flush: 'sync' })
// other notes than the ones "Sing to these notes" put here (an import, a melody from a song, notes written anew): the
// flow's line goes
watch(() => JSON.stringify(ws.from), (f) => { if (store.resing && f !== store.resing.fromKey) store.endResing() })
// the notes set aside (by hand, by a repeat in either engine): Create no longer sings them, so the flow's line goes
watch(melodySource, (s) => { if (s !== 'notes' && store.resing) store.endResing() })
// Any change of the notes (an insert, "Write the notes", a melody from a song, an edit in Notes) makes them the notes
// of the words as they are now; notes set aside and sung again (here, in ACE Music's form, from a take) too: the store
// bumps `notesRev` for both. Sync, so an undo snapshot's own words, set right after its notes, win (applyInsert).
watch(() => ws.notesRev, (rev) => {
  notesLyrics.value = lyrics.value
  notesStyle.value = style.value
  notesBaseRev.value = rev
}, { flush: 'sync' })
/** "Clear the notes": the form's score goes, and the idea line's "Put back" brings it back with the choice it had. */
function clearNotes(): void {
  store.requestInsertParams({ abc: '' }, { undoable: true })
}
const melodyBars = computed(() => ws.formEditor().score.value.bars)
/** "24 bars", for the Melody button, the simple form's row and the panel's set-aside notes. */
const barsText = computed(() => t('score.chips.bars', { n: melodyBars.value }, melodyBars.value))
// ---- The row under the style: "Melody" and "Length" are buttons that say the choice and open a panel above ----
// the Melody panel's radios, and its quiet actions (no border, a background on hover, an icon)
const RADIO = 'flex w-full items-start gap-2.5 rounded-lg px-2.5 py-2 text-start transition-colors disabled:cursor-not-allowed disabled:opacity-50'
const DOT = 'mt-0.5 h-4 w-4 shrink-0 rounded-full border-2'
const DOT_ON = 'border-accent1 bg-accent1 shadow-[inset_0_0_0_3px_var(--color-panel)]'
const DOT_OFF = 'border-text-dim/60'
const QUIET = 'inline-flex h-7 items-center gap-1.5 rounded-md px-2 text-xs text-text-dim transition-colors hover:bg-panel-2 hover:text-text focus-visible:outline-2 focus-visible:outline-accent1 [&>svg]:h-3.5 [&>svg]:w-3.5 [&>svg]:shrink-0'
/** The Melody section open in the inspector ("Detailed"): what the old panel's open state was. Closing is the
 *  accordion's (another section opens), so a "close" here is a no-op beyond its watcher's tidy-up. */
const melodyMenu = computed<boolean>({
  get: () => !simpleForm.value && insp.section.value === 'melody',
  set: (open) => { if (open) { toDetailed(); insp.section.value = 'melody' } else { disarm(); ownSources.value = false } },
})
const melodyValue = computed(() => {
  if (planning.value) return t('yueGen.melody.writing')
  if (melodyWay.value === 'write') return `${t('yueGen.melody.yueNotes')}, ${barsText.value}`
  if (melodyWay.value === 'mine') return hasScore.value ? `${t('yueGen.melody.mine')}, ${barsText.value}` : t('yueGen.melody.mineDots')
  return t('yueGen.melody.byYue')
})
// the panel closed: a pending confirmation and the ways to the user's own notes over YuE2's go
watch(melodyMenu, (open) => { if (!open) { disarm(); ownSources.value = false } })
const lengthValue = computed(() => (notesLength.value
  ? `${notesLength.value.seconds} ${t('common.secondsUnit')} · ${t('aceMusic.fromNotes')}`
  : songLength.value === 0 ? t('yueGen.length.auto') : songLength.value ? t('yueGen.length.minutes', { n: songLength.value }) : t('yueGen.length.own')))
/** The unfolded row's short line of the hidden Melody and Length buttons (their own texts), and what it reads as.
 *  A continuation has neither: its length is the banner's. */
const choicesSummary = computed(() => {
  // the simple form: its own quality row, and the notes when it holds some (sung, or set aside)
  if (simpleForm.value) {
    const parts = [{ label: t('yueGen.qualityLabel'), text: t(`yueGen.qualityNames.${quality.value}`) }]
    if (notesRow.value) parts.push({ label: t('yueGen.melody.label'), text: notesRow.value === 'sung' ? sungText.value : t('notesAside.summary') })
    return { text: parts.map((p) => p.text).join(' · '), label: parts.map((p) => `${p.label}: ${p.text}`).join(', ') }
  }
  if (continuing.value) return { text: '', label: '' }
  const length = `${t('yueGen.length.label')}: ${lengthValue.value}`
  if (instrumental.value) return { text: lengthValue.value, label: length }
  return { text: `${melodyValue.value} · ${lengthValue.value}`, label: `${t('yueGen.melody.label')}: ${melodyValue.value}, ${length}` }
})
const lengthHint = computed(() => (notesLength.value
  ? t('aceMusic.lengthFromNotes', { score: Math.round(notesLength.value.scoreSec), n: notesLength.value.seconds })
  : songLength.value === 0 ? t('yueGen.length.autoHint') : songLength.value ? t('yueGen.length.hint', { n: songLength.value }) : t('yueGen.length.ownHint')))
/** What is said under "YuE2 makes it up": the song at once, and that unused notes are still in the form. */
const melodyHint = computed(() => t(hasScore.value ? 'yueGen.melody.byYueKept' : 'yueGen.melody.byYueHint'))
/** Why the form's notes may belong to another text (the notes of an earlier song are still here), or "". Two of the
 *  score's own checks say it: far fewer notes than the words have syllables, and sections of the lyrics the notes lack. */
const staleNotes = computed(() => {
  if (!byNotes.value) return ''
  const ed = ws.formEditor()
  const why: string[] = []
  for (const c of ed.checks.value) {
    if (c.level !== 'warn') continue
    if (c.id === 'sparseVocal') why.push(t('yueGen.melody.staleSparse', { notes: c.params.notes, syllables: c.params.syllables }))
    else if (c.id === 'sections' && c.params.lacking) {
      const list = String(c.params.lacking).split(',').map((s) => s.trim()).filter(Boolean).map((ty) => t(`score.sectionTypes.${ty}`))
      why.push(t('yueGen.melody.staleSections', { list: [...new Set(list)].join(', ') }))
    }
  }
  return why.join('; ')
})
// ---- The words rewritten while the song is sung to notes: the notes remember the words and the style they were last
// sung with (`notesLyrics`, `notesStyle`). A big change of the words says that the new words go onto the old melody;
// the words AND the style changed set the notes aside by themselves. The style alone never counts: "Same notes,
// another style" changes it on purpose. ----
/** At least half the lines (and two or more) are not among the notes' words (utils/notesDrift). */
const lyricsDrift = computed(() => byNotes.value && lyricsDrifted(notesLyrics.value, lyrics.value))
/** "Keep": these words (and this style) are the notes' now; the line comes back only with the next big change. */
function keepNotesForLyrics(): void {
  notesLyrics.value = lyrics.value
  notesStyle.value = style.value
}
// The words AND the style changed since the notes were last sung: another song, the notes are set aside by themselves
// ("Sing to them" brings them back). Not while a take is being sung again: that flow is about its notes.
useNotesAutoAside({
  active: () => byNotes.value && !instrumental.value && !store.resing,
  base: () => ({ lyrics: notesLyrics.value, style: notesStyle.value }),
  now: () => ({ lyrics: lyrics.value, style: style.value }),
  aside: () => ws.setAside('changed'),
})
// what the workspace shows of the form: the words (sections, the simple view), the style (the singer's range), the
// name, the plan, the extraction and the writing of notes. Beside ACE Music's form (the score is shared) that form
// says it.
const notesEngine = useNotesView().engine
watchEffect(() => {
  if (notesEngine.value === 'ace_music') return
  ws.lyrics = fieldText.value
  ws.style = style.value
  ws.title = fieldText.value.trim() ? songTitle() : ''
  ws.plan = plan.value
  // "Sing with the chords from the notes" has a say while the song is sung to the form's notes; the manual row locks it
  ws.chordsChoice = byNotes.value
  ws.chordsLock = planManual.value !== 'auto' ? 'manual' : ''
  ws.canWrite = !instrumental.value && !continuing.value
})
// this form's "From a song" runs beside ACE Music's form too (the workspace's library pick, a file): always mirrored,
// so the flag never sticks
watch(extracting, (x) => { ws.extracting = x }, { immediate: true })
// the workspace's "Back to Auto" (the locked switch at its chords row)
watch(() => ws.planAutoRequest, () => { planManual.value = 'auto' })
// "Let YuE2 write them" asked for in the workspace: this form has the words, the style and the engine
watch(() => ws.writeNotesRequest, () => void writeNotes())
// "From a song..." asked for in the workspace: the file picker of this form
watch(() => ws.fromSongRequest, () => songFile.value?.click())
// "From the library" asked for in the workspace: the library picker of this form
watch(() => ws.fromLibraryRequest, () => { libraryOpen.value = true })

const submitting = ref(false)
const formError = ref('')
/** After a successful Create: the status line next to the button shows the takes still in the queue. */
const justCreated = ref(false)
const queuedTakes = computed(() => store.jobs.filter((j) => j.status === 'queued' || j.status === 'running').length)
const helpOpen = ref<null | 'style' | 'lyrics' | 'cot' | 'advanced' | 'melody'>(null)
/** An example from the help goes into its field (undoable, as a preset is), and the help closes. */
function useHelpExample(field: 'style' | 'lyrics', text: string) {
  store.requestInsertParams({ [field]: text }, { undoable: true })
  helpOpen.value = null
}
/** The plans with what each is for and how the form gets to it, as rows of the help's table. */
const cotHelpRows = computed(() => (['off', 'melody', 'full'] as const).map((mode) => ({
  mode: t(`yueGen.planNames.${mode}`),
  key: mode,
  when: `${t(`yueGen.cotHints.${mode}`).replace(/^\w+:\s*/, '')} ${t(`yueGen.help.cot.${mode}Note`)}`,
  where: t(`yueGen.help.cot.${mode}Where`),
})))
/** What the Melody panel's questions show and say. `planLocked`: the line that replaces their hint while the manual
 *  row sets the plan ('' = they can be changed). */
const planLocked = computed(() => (planManual.value !== 'auto' ? t('yueGen.melody.planManual', { plan: t(`yueGen.planNames.${plan.value}`) }) : ''))
/** Where "Sing with the chords from the notes" stands: under YuE2's notes or under the user's own, while they are
 *  sung (the panel has no such question for a melody YuE2 composes). */
const singSpot = computed<null | 'write' | 'mine'>(() => {
  if (!byNotes.value || planning.value) return null
  return melodyWay.value === 'write' || melodyWay.value === 'mine' ? melodyWay.value : null
})
/** The question itself, or a dim line when the notes have no chord to sing with. */
const singCheck = computed(() => (notesHaveChords.value
  ? { id: 'yue-sing-chords', label: t('yueGen.melody.singChords'), hint: t(singChords.value ? 'yueGen.melody.singChordsOn' : 'yueGen.melody.singChordsOff'), checked: planLocked.value ? plan.value === 'full' : singChords.value, locked: planLocked.value }
  : { id: 'yue-no-chords', label: t('yueGen.melody.noChords'), quiet: true, locked: planLocked.value }))
function setThink(on: boolean): void { think.value = on }
function setSingChords(on: boolean): void { singChords.value = on }
function planToAuto(): void { planManual.value = 'auto' }
// min/max are what audio.cpp's request validation accepts (src/models/yue2/request.cpp); it rejects the
// whole request otherwise, so the form checks them before sending. max_tokens additionally must be
// >= min_tokens of the same stage.
// (the names in messages are the localized row labels, yueGen.manual.params.*)
type NumberField = { key: string; step: string; min: number; max?: number }
const SAMPLING_FIELDS: NumberField[] = [
  { key: 'temperature', step: '0.01', min: 0.01, max: 5 },
  { key: 'top_p', step: '0.01', min: 0.01, max: 1 },
  { key: 'top_k', step: '1', min: 1 },
  { key: 'repetition_penalty', step: '0.01', min: 0.01 },
  { key: 'penalty_window', step: '1', min: 1 },
  { key: 'min_tokens', step: '1', min: 0 },
  { key: 'max_tokens', step: '1', min: 0 },
]
// The model's context is 24576 tokens; the semantic stage stops being useful well before it, as the slider does.
const SEMANTIC_MAX_TOKENS_CAP = 15000
const CFG_FIELD: NumberField = { key: 'cfg_scale', step: '0.01', min: 0, max: 20 }
const STEPS_FIELD: NumberField = { key: 'num_inference_steps', step: '1', min: 1 }
const rangeLabel = (f: NumberField) => (f.max == null ? `≥ ${f.min}` : `${f.min} – ${f.max}`)
// A cleared number input leaves '' (v-model.number keeps what it cannot parse), which must count as
// "not set" rather than be sent to the engine.
const num = (v: unknown): number | null => (typeof v === 'number' && Number.isFinite(v) ? v : null)
// A failed check knows where the field is: its tab and a selector, so the form can take the user to it.
type FormFail = { msg: string; tab: FormArea; sel: string }
// the manual-tuning groups the sampling rows sit in (the rows carry no ids of their own: found by group and label)
const STAGE_GROUP: Record<string, string> = {
  temperature: 'character', top_p: 'character', top_k: 'character', repetition_penalty: 'repeats', penalty_window: 'repeats', min_tokens: 'length', max_tokens: 'length',
}
const rowSel = (stage: PerfTarget, key: string) =>
  `[data-group="${stage === 'abc' ? 'score' : STAGE_GROUP[key]}"] input[type=number][aria-label="${t(`yueGen.manual.params.${key}`).replace(/"/g, '\\"')}"]`
// The first out-of-range field as a user-facing failure, or null when everything is fine.
function rangeError(): FormFail | null {
  // the same names the rows show
  const label = (f: NumberField) => t(`yueGen.manual.params.${f === CFG_FIELD ? 'cfg' : f === STEPS_FIELD ? 'steps' : f.key}`)
  const check = (group: string, f: NumberField, raw: number | null, tab: FormFail['tab'], sel: string): FormFail | null => {
    const v = num(raw)
    if (v == null) return null
    const integer = f.step === '1'
    if (v < f.min || (f.max != null && v > f.max) || (integer && !Number.isInteger(v))) {
      return { msg: t('yueGen.outOfRange', { field: group ? `${group} → ${label(f)}` : label(f), range: rangeLabel(f) }), tab, sel }
    }
    return null
  }
  const checkStage = (stage: PerfTarget, group: string, values: Record<string, number | null>, capped = false): FormFail | null => {
    for (const f of SAMPLING_FIELDS) {
      const err = check(group, f, values[f.key], 'tuning', rowSel(stage, f.key))
      if (err) return err
    }
    if (capped) {
      const m = num(values.max_tokens)
      if (m != null && m > SEMANTIC_MAX_TOKENS_CAP) {
        return { msg: t('yueGen.outOfRange', { field: `${group} → ${t('yueGen.manual.params.max_tokens')}`, range: `0 – ${SEMANTIC_MAX_TOKENS_CAP}` }), tab: 'tuning', sel: rowSel(stage, 'max_tokens') }
      }
    }
    const lo = num(values.min_tokens) ?? YUE2_DEFAULTS_NUM(group, 'min_tokens')
    const hi = num(values.max_tokens) ?? YUE2_DEFAULTS_NUM(group, 'max_tokens')
    if (hi < lo) return { msg: t('yueGen.maxBelowMin', { group }), tab: 'tuning', sel: rowSel(stage, 'max_tokens') }
    return null
  }
  const s = seed.value as unknown
  if (!randomSeed.value && !(typeof s === 'number' && Number.isInteger(s) && s >= 0 && s <= 2147483647)) {
    return { msg: t('yueGen.outOfRange', { field: t('aceGen.seed'), range: '0 – 2147483647' }), tab: 'tuning', sel: '#yue-seed' }
  }
  return (
    check('', CFG_FIELD, cfgScale.value, 'tuning', '#yue-cfg') ||
    check('', STEPS_FIELD, numInferenceSteps.value, 'tuning', '#yue-steps') ||
    // a continuation's token bounds are set by the backend (the take's length + the part added): the fields are not sent
    checkStage('semantic', t('yueGen.semanticSampling'), continuing.value ? { ...semantic, min_tokens: null, max_tokens: null } : semantic, true) ||
    (plan.value !== 'off' && !scoreGiven.value && !continuing.value ? checkStage('abc', t('yueGen.abcPlannerSampling'), abcSampling) : null)
  )
}
// What audio.cpp uses when a field is left empty — shown as the placeholder so the user sees the
// real number, not just "default". Mirrors external/audio.cpp/docs/models/yue2.md and the model's
// sidecars/yue2-generation-config.json; semantic CFG depends on the cot mode.
const YUE2_DEFAULTS = {
  cfgScale: { off: '1.01', melody: '1.0', full: '1.0' } as Record<CotMode, string>,
  numInferenceSteps: '8',
  semantic: { temperature: '1.0', top_p: '0.95', top_k: '100', repetition_penalty: '1.2', penalty_window: '50', min_tokens: '200', max_tokens: '9000' } as Record<string, string>,
  abc: { temperature: '0.7', top_p: '0.9', top_k: '30', repetition_penalty: '1.005', penalty_window: '100', min_tokens: '32', max_tokens: '4096' } as Record<string, string>,
}

// ---- Performance: the sampling fields as the fixes the help gives for each problem ----
// Off notes -> temperature 0.85, every take alike -> 1.1; a phrase looping -> repetition penalty 1.3 with a window
// of 80; a song cut off -> max tokens 12000 (about 8 min instead of 6); a rambling melody -> score temperature 0.55.
type PerfTarget = 'semantic' | 'abc'
type PerfOption = { id: string; values: Record<string, number | null> }
type PerfRow = { id: string; target: PerfTarget; options: PerfOption[] }
const PERF_ROWS: PerfRow[] = [
  { id: 'temperature', target: 'semantic', options: [
    { id: 'steady', values: { temperature: 0.85 } },
    { id: 'normal', values: { temperature: null } },
    { id: 'varied', values: { temperature: 1.1 } },
  ] },
  { id: 'repeats', target: 'semantic', options: [
    { id: 'normal', values: { repetition_penalty: null, penalty_window: null } },
    { id: 'fewer', values: { repetition_penalty: 1.3, penalty_window: 80 } },
  ] },
  { id: 'score', target: 'abc', options: [
    { id: 'normal', values: { temperature: null } },
    { id: 'careful', values: { temperature: 0.55 } },
  ] },
]
const perfStore = (target: PerfTarget) => (target === 'abc' ? abcSampling : semantic)
const perfDefault = (target: PerfTarget, key: string) => Number((target === 'abc' ? YUE2_DEFAULTS.abc : YUE2_DEFAULTS.semantic)[key])
/** The option the fields hold now (a value equal to the engine default counts as the default), or null. */
function perfActive(row: PerfRow): string | null {
  const store = perfStore(row.target)
  const same = (key: string, v: number | null) => {
    const cur = store[key]
    const a = cur == null || (cur as unknown) === '' ? perfDefault(row.target, key) : Number(cur)
    const b = v == null ? perfDefault(row.target, key) : v
    return Math.abs(a - b) < 1e-9
  }
  return row.options.find((o) => Object.entries(o.values).every(([k, v]) => same(k, v)))?.id ?? null
}
function perfSet(row: PerfRow, option: PerfOption) {
  const store = perfStore(row.target)
  for (const [k, v] of Object.entries(option.values)) store[k] = v
}

// --- The advanced-settings help -------------------------------------------------------------
// Each field card draws the engine defaults on a short scale (the span worth showing, not the
// allowed range, which is often unbounded). Sampling keys have two defaults: semantic and ABC.
const HELP_SCALES: Record<string, { lo: number; hi: number }> = {
  cfg_scale: { lo: 0, hi: 3 },
  num_inference_steps: { lo: 1, hi: 48 },
  temperature: { lo: 0, hi: 2 },
  repetition_penalty: { lo: 1, hi: 1.5 },
  min_tokens: { lo: 0, hi: 1000 },
  max_tokens: { lo: 0, hi: 24000 },
}
const scalePct = (key: string, value: string) => {
  const s = HELP_SCALES[key]
  return Math.min(100, Math.max(0, ((Number(value) - s.lo) / (s.hi - s.lo)) * 100))
}
// A tick's label is centred on it, except near the ends where it would spill out of the card.
const tickStyle = (pct: number) => ({ left: `${pct}%`, transform: pct < 12 ? 'none' : pct > 88 ? 'translateX(-100%)' : 'translateX(-50%)' })
const tickAlign = (pct: number) => (pct < 12 ? 'items-start' : pct > 88 ? 'items-end' : 'items-center')
const helpDefaults = (key: string): { semantic: string; abc?: string } => {
  if (key === 'cfg_scale') return { semantic: YUE2_DEFAULTS.cfgScale[plan.value] }
  if (key === 'num_inference_steps') return { semantic: YUE2_DEFAULTS.numInferenceSteps }
  return { semantic: YUE2_DEFAULTS.semantic[key], abc: YUE2_DEFAULTS.abc[key] }
}
const helpRange = (key: string) => rangeLabel([CFG_FIELD, STEPS_FIELD, ...SAMPLING_FIELDS].find((f) => f.key === key)!)
// One-click fixes for the "what to do if…" cards; the locale text says what each one sets.
const HELP_FIXES: Record<string, () => void> = {
  cutoff: () => { semantic.max_tokens = 12000 },
  offbrief: () => { cfgScale.value = 1.2 },
  loop: () => { semantic.repetition_penalty = 1.3; semantic.penalty_window = 80 },
  offkey: () => { semantic.temperature = 0.85; numInferenceSteps.value = 32 },
  // a given score replaces the plan, so there is nothing to make careful
  melody: () => {
    // no plan: YuE2 thinks the melody through first (a manual "no plan" gives way to "Auto" for it)
    if (plan.value === 'off') { if (planManual.value === 'off') planManual.value = 'auto'; think.value = true }
    if (!scoreGiven.value) abcSampling.temperature = 0.55
  },
  same: () => { randomSeed.value = true },
  final: () => { setQuality('final') },
}
/** Where a fix shows, so the change is in view once the help closes. */
const FIX_TABS: Record<string, FormArea> = {
  cutoff: 'song', offbrief: 'tuning', final: 'tuning', melody: 'melody', loop: 'tuning', offkey: 'tuning',
}
function applyHelpFix(id: string) {
  HELP_FIXES[id]?.()
  if (FIX_TABS[id]) showArea(FIX_TABS[id])
  helpOpen.value = null
}
// The engine default as a number, for the min/max-tokens cross-check when one side is left empty.
const YUE2_DEFAULTS_NUM = (group: string, key: string) =>
  Number(group === t('yueGen.abcPlannerSampling') ? YUE2_DEFAULTS.abc[key] : YUE2_DEFAULTS.semantic[key])

watch(
  () => store.pendingAbcInsert,
  (val) => {
    if (!val) return
    // the Melody row says the notes came: in view (notes for ACE Music are shown in its form)
    if (!store.pendingAbcForAce) fold()
    abc.value = val
    // notes sent here are to be sung, in both engines (one state); where they came from, when the sender said it
    melodyOrigin.value = 'own'
    if (store.pendingAbcFrom) ws.from = normalizeNotesFrom(store.pendingAbcFrom)
    singTheNotes()
    store.clearPendingAbcInsert()
  },
  // a score sent from another page (the MIDI panel of an ACE-Step track) is waiting when this form mounts
  { immediate: true },
)

/** "From a song": a track of the library, fetched as a file and extracted like one picked from the disk. A single
 *  stem (the vocals) is a good melody source; "add as stems" means lanes in the editor and here is just the track,
 *  as the other two forms take it. */
const libraryOpen = ref(false)
async function onLibraryPick(payload: { sourceUrl: string; sourceLabel: string }) {
  libraryOpen.value = false
  coverError.value = ''
  try {
    const resp = await fetch(payload.sourceUrl)
    if (!resp.ok) throw new Error(`HTTP ${resp.status}`)
    const blob = await resp.blob()
    const ext = (blob.type.split('/')[1] || 'wav').replace('mpeg', 'mp3').replace(/^x-/, '')
    const name = /\.[a-z0-9]{2,4}$/i.test(payload.sourceLabel) ? payload.sourceLabel : `${payload.sourceLabel}.${ext}`
    coverFile.value = new File([blob], name, { type: blob.type || 'audio/wav' })
  } catch (err) {
    coverError.value = err instanceof Error ? err.message : String(err)
    return
  }
  void extractAbc()
}

/** "From a song...": picking the file starts the extraction, no separate button. */
const songFile = ref<HTMLInputElement | null>(null)
function onSongPicked(e: Event) {
  const input = e.target as HTMLInputElement
  coverFile.value = input.files?.[0] ?? null
  input.value = ''
  if (coverFile.value) void extractAbc()
}

/** "The melody is in the form" stays for a while, like "the notes are ready", and goes at once when other notes come. */
let extractedTimer: ReturnType<typeof setTimeout> | null = null
function sayExtracted(): void {
  const said = t('yueGen.abcExtracted')
  coverStatus.value = said
  if (extractedTimer) clearTimeout(extractedTimer)
  extractedTimer = setTimeout(() => { if (coverStatus.value === said) coverStatus.value = '' }, 15000)
}
async function extractAbc() {
  if (!coverFile.value) return
  coverError.value = ''
  extracting.value = true
  extractedOnce.value = true
  coverStatus.value = t('yueGen.loadingSheetSage')
  try {
    const sheetSage = await api.getSheetSageModelSpec()
    await api.ensureLoaded(sheetSage)
    coverStatus.value = t('yueGen.uploadingAudio')
    const path = await api.uploadFile(coverFile.value)
    coverStatus.value = t('yueGen.recognizingMelody')
    const result = await api.runTask(sheetSage.id, { audio: path, options: {} })
    const extracted = api.abcFromResult(result)
    if (!extracted.trim()) throw new Error(t('yueGen.noAbcReturned'))
    // notes already in the form (YuE2's or the user's) are replaced: "Put it back" returns them
    const before = hasScore.value && extracted !== abc.value ? snapshotFor({ abc: '' }) : null
    if (extracted !== abc.value) ws.formEditor().expectNewSong()
    abc.value = extracted
    singTheNotes()
    ws.from = { kind: 'track', title: fileTitle(coverFile.value?.name ?? '') }
    if (before) store.insertUndo = before
    melodyOpen.value = false
    sayExtracted()
  } catch (err) {
    coverStatus.value = ''
    coverError.value = err instanceof Error ? err.message : String(err)
  } finally {
    if (unloadSheetSage.value) {
      try {
        const sheetSage = await api.getSheetSageModelSpec()
        await api.unloadModelId(sheetSage.id)
      } catch {
        // best-effort VRAM cleanup - a failed unload isn't user-actionable here
      }
    }
    extracting.value = false
  }
}

// ---- Manual tuning: every parameter in groups, the simple choices as each group's quick presets. The window shows
// them all at once (the old Simple | Manual switch only chose what to show, never what is sent) ----
const clock = (sec: number) => `${Math.floor(sec / 60)}:${String(Math.round(sec % 60)).padStart(2, '0')}`
type SliderShape = Pick<ParamSlider, 'min' | 'max' | 'step' | 'note'>
// The sliders' ranges cover the values that make sense; the number field takes anything the engine accepts.
const SEMANTIC_SHAPES: Record<string, SliderShape> = {
  temperature: { min: 0.01, max: 2, step: 0.05 },
  top_p: { min: 0.05, max: 1, step: 0.01 },
  top_k: { min: 1, max: 200, step: 1 },
  repetition_penalty: { min: 1, max: 2, step: 0.01 },
  penalty_window: { min: 1, max: 200, step: 1, note: (v) => t('yueGen.manual.seconds', { n: (v / TOKENS_PER_SECOND).toFixed(1) }) },
  min_tokens: { min: 0, max: 12000, step: 25, note: (v) => clock(v / TOKENS_PER_SECOND) },
  max_tokens: { min: 250, max: 15000, step: 250, note: (v) => clock(v / TOKENS_PER_SECOND) },
}
const ABC_SHAPES: Record<string, SliderShape> = {
  temperature: { min: 0.01, max: 2, step: 0.05 },
  top_p: { min: 0.05, max: 1, step: 0.01 },
  top_k: { min: 1, max: 200, step: 1 },
  repetition_penalty: { min: 1, max: 1.5, step: 0.005 },
  penalty_window: { min: 1, max: 200, step: 1 },
  min_tokens: { min: 0, max: 4096, step: 16 },
  max_tokens: { min: 32, max: 4096, step: 32 },
}
function samplingRow(target: PerfTarget, key: string): ParamSlider {
  const store = perfStore(target)
  return {
    kind: 'slider', id: `${target}_${key}`, label: t(`yueGen.manual.params.${key}`), tech: `${target}_${key}`,
    value: target === 'semantic' && notesLength.value && (key === 'min_tokens' || key === 'max_tokens') ? notesLength.value[key === 'min_tokens' ? 'min' : 'max'] : num(store[key]),
    def: perfDefault(target, key), ...(target === 'abc' ? ABC_SHAPES : SEMANTIC_SHAPES)[key],
    // the token bounds while the form's Length chips set them: the form's choice, not a change made here
    formOwned: target === 'semantic' && (key === 'min_tokens' || key === 'max_tokens') && songLength.value !== null,
    set: (v) => { store[key] = v },
  }
}
function perfQuick(rowId: string): ParamQuick {
  const row = PERF_ROWS.find((r) => r.id === rowId)!
  return {
    options: row.options.map((o) => ({ id: o.id, label: t(`yueGen.perf.${rowId}.options.${o.id}`) })),
    active: perfActive(row),
    pick: (id) => perfSet(row, row.options.find((o) => o.id === id)!),
  }
}
const manualGroups = computed<ParamGroupSpec[]>(() => {
  const g = (id: string) => ({ id, title: t(`yueGen.manual.groups.${id}.title`), sub: t(`yueGen.manual.groups.${id}.sub`) })
  const groups: ParamGroupSpec[] = []
  // the plan by hand, for those who know it: "Auto" leaves it to the Melody panel's questions. Not in a continuation
  // (sung to its take's own score); an instrumental is always made with the full plan
  if (!continuing.value) {
    const planOptions = (['auto', 'off', 'melody', 'full'] as const)
      // "no plan" does nothing while the song is sung to notes
      .filter((v) => v !== 'off' || !byNotes.value)
      .map((v) => ({ value: v, label: v === 'auto' ? t('yueGen.manual.planAuto') : t(`yueGen.planNames.${v}`) }))
    groups.push({
      ...g('melody'), column: 1,
      help: { topic: t('yueGen.help.cot.title'), open: () => { helpOpen.value = 'cot' } },
      rows: [{
        kind: 'select', id: 'plan', label: t('yueGen.manual.params.cot'), tech: 'cot',
        // a manual "no plan" is sung by the melody while there are notes: the row says what is sent
        value: planManual.value === 'off' && byNotes.value ? 'melody' : planManual.value, def: 'auto', options: planOptions,
        set: (v) => { planManual.value = v as typeof planManual.value },
        disabled: instrumental.value, why: instrumental.value ? t('yueGen.manual.planInstrumental') : undefined,
        hint: planManual.value === 'auto' ? t('yueGen.manual.planAutoHint', { plan: t(`yueGen.planNames.${autoPlan.value}`), reason: planReason.value }) : undefined,
      }],
    })
  }
  groups.push(
    {
      ...g('sound'), column: 0,
      quick: {
        options: qualityOptions.value.filter((q) => q !== 'own').map((q) => ({ id: q, label: t(`yueGen.qualityNames.${q}`) })),
        active: quality.value === 'own' ? null : quality.value,
        pick: (id) => setQuality(id as Quality),
      },
      rows: [
        { kind: 'select', id: 'precision', label: t('yueGen.manual.params.precision'), tech: 'precision', value: precision.value, def: qualityPresets.value.normal.precision,
          options: precisions.value.map((x) => ({ value: x, label: x })), set: (v) => { precision.value = v as typeof precision.value } },
        { kind: 'slider', id: 'steps', label: t('yueGen.manual.params.steps'), title: t('formMode.params.stepsTitle'), tech: 'num_inference_steps', value: num(numInferenceSteps.value), def: Number(YUE2_DEFAULTS.numInferenceSteps),
          min: 1, max: 48, step: 1, set: (v) => { numInferenceSteps.value = v } },
        { kind: 'slider', id: 'cfg', label: t('yueGen.manual.params.cfg'), tech: 'cfg_scale', value: num(cfgScale.value), def: Number(YUE2_DEFAULTS.cfgScale[plan.value]),
          min: 0, max: 3, step: 0.01, set: (v) => { cfgScale.value = v } },
      ],
    },
    { ...g('character'), column: 0, quick: perfQuick('temperature'), rows: ['temperature', 'top_p', 'top_k'].map((k) => samplingRow('semantic', k)) },
    { ...g('repeats'), column: 0, quick: perfQuick('repeats'), rows: ['repetition_penalty', 'penalty_window'].map((k) => samplingRow('semantic', k)) },
  )
  // a continuation's length is the Add choice of its banner
  if (!continuing.value) groups.push({
      ...g('length'), column: 1,
      // sung to the notes, the notes set the length: no chips to pick (as the form's own Length row)
      ...(notesLength.value ? {} : { quick: {
        options: LENGTHS.map((m) => ({ id: String(m), label: m === 0 ? t('yueGen.length.auto') : t('yueGen.length.minutes', { n: m }) })),
        active: songLength.value == null ? null : String(songLength.value),
        pick: (id: string) => setLength(Number(id)),
      } }),
      rows: ['min_tokens', 'max_tokens'].map((k) => samplingRow('semantic', k)),
    })
  if (plan.value !== 'off' && !scoreGiven.value && !continuing.value) groups.push({ ...g('score'), column: 1, quick: perfQuick('score'), rows: SAMPLING_FIELDS.map((f) => samplingRow('abc', f.key)) })
  return groups
})
// Reset puts back the tuning rows only: the Sound group (precision, steps, CFG) is the Quality choice of the Song tab
const tuningRows = computed(() => manualGroups.value.filter((g) => g.id !== 'sound').flatMap((x) => x.rows))
function resetManual() {
  for (const r of tuningRows.value) resetRow(r)
}
/** The detailed form's "Parameters": the knobs a musician reaches for, the window's own rows (the same state). The
 *  quality as a select (the window has its steps), the character's temperature and the repeats' penalty; the seed
 *  is the form's own cell (with its dice). */
const mainParams = computed<ParamRowSpec[]>(() => [
  { kind: 'select', id: 'quality', label: t('yueGen.qualityLabel'), tech: 'quality', value: quality.value, def: 'normal',
    options: qualityOptions.value.map((q) => ({ value: q, label: t(`yueGen.qualityNames.${q}`) })), set: (v) => setQuality(v as Quality) },
  // the CFG field as the window's own row ("Style guidance"; empty = the engine default for the plan)
  ...manualGroups.value.flatMap((g) => g.rows).filter((r) => r.id === 'cfg'),
])
/** The window's groups: the sound group's precision, steps and CFG are its "Main" block already (with the quality). */
const windowGroups = computed(() => manualGroups.value.filter((g) => g.id !== 'sound'))
/** The precision and the steps: the quality's own rows, shown above the tuning. */
const soundRows = computed(() => {
  // a parameter lives in one place: what "Parameters" shows (the style guidance) is not repeated here
  const inParams = new Set(mainParams.value.map((r) => r.id))
  return (manualGroups.value.find((g) => g.id === 'sound')?.rows ?? []).filter((r) => !inParams.has(r.id))
})
/** The seed cell (in "Parameters" and on the bottom line): empty (or unreadable) is a random seed (the dice on), a
 *  number is that seed. */
function setSeed(v: number | null): void {
  if (v == null || !Number.isFinite(v)) { randomSeed.value = true; return }
  seed.value = Math.max(0, Math.min(2147483647, Math.round(v)))
  randomSeed.value = false
}

function buildOptions(): GenerateOptions {
  const options: GenerateOptions = { style: style.value.trim(), cot: plan.value }
  const cfg = num(cfgScale.value)
  if (cfg != null) options.cfg_scale = cfg
  const steps = num(numInferenceSteps.value)
  if (steps != null) options.num_inference_steps = steps
  for (const f of SAMPLING_FIELDS) {
    // a continuation's token bounds come from the backend
    if (continuing.value && (f.key === 'min_tokens' || f.key === 'max_tokens')) continue
    const v = num(semantic[f.key])
    if (v != null) options[`semantic_${f.key}`] = v
  }
  // sung to the notes: their length, not the chips' (requests without notes are as before)
  if (notesLength.value) {
    options.semantic_min_tokens = notesLength.value.min
    options.semantic_max_tokens = notesLength.value.max
  }
  // a continuation is sung to the take's own score, which the backend adds (or it falls back to no plan)
  if (plan.value !== 'off' && !continuing.value) {
    // by the melody alone (no "Sing with the chords", or notes without chords): the chords stay out of what is sung
    if (scoreGiven.value) options.abc = plan.value === 'melody' ? stripChordSymbols(abc.value).trim() : abc.value.trim()
    else {
      for (const f of SAMPLING_FIELDS) {
        const v = num(abcSampling[f.key])
        if (v != null) options[`abc_${f.key}`] = v
      }
    }
  }
  return options
}

// Create works while the engine is stopped: the backend's queue starts it for the takes.
const { createLabel, ensure: ensureEngine, running: engineRunning, error: engineError } = useEngineStart('yue2')
/** The main button's label: Create (or "Start the engine and create"), also for a take's notes taken into the form.
 *  The status lines that name the button use it as it is written. */
// says when the next take sings the form's notes; set aside, the button stays plain and a line says so (footer)
const submitLabel = computed(() => createLabel(byNotes.value ? t('notesHead.create') : t('yueGen.submit'), byNotes.value))
/** Create's tooltip: its text, then its shortcut (the template adds the keys). */
const createTitle = computed(() => submitLabel.value)
const statusLine = computed(() => planStatus.value || (notesReady.value ? t('yueGen.melody.writtenStatus', { button: submitLabel.value }) : '') || coverStatus.value)
/** Stopped: Create starts the engine, and the line under the button says what that costs. */
const engineStopped = computed(() => (useOrchestratorStore().statuses.yue2?.status ?? 'stopped') === 'stopped')

// ---- "Write the notes": the planner alone (stop_after abc), its score lands in the form as a given score ----
const planning = ref(false)
const planStatus = ref('')
/** "Notes ready, press Create": a flag, not a text, since the button's label it names can change meanwhile. */
const notesReady = ref(false)
const planError = ref('')
/** The engine's own words behind a failed "Write the notes" (the message's hover). */
const planErrorRaw = ref('')
watch(planning, (v) => { ws.writing = v }, { immediate: true })
/** "Notes ready" goes after a while, or when Create is pressed. */
let planStatusTimer: ReturnType<typeof setTimeout> | null = null
function sayNotesReady(): void {
  notesReady.value = true
  if (planStatusTimer) clearTimeout(planStatusTimer)
  planStatusTimer = setTimeout(() => { notesReady.value = false }, 15000)
}
const route = useRoute()
const orchestrator = useOrchestratorStore()
/** The user is on Create with this form shown (not elsewhere in the app, not on another engine's form). */
const onYueCreate = computed(() => route.name === 'create' && createEngineOf(route.query.engine, orchestrator.activeModel) === 'yue2')
/** `replace`: notes already in the form are written over (asked for twice in the panel); "Put back" brings them back. */
async function writeNotes(opts: { replace?: boolean } = {}) {
  if (planning.value || continuing.value || instrumental.value) return
  if (hasScore.value && !opts.replace) return
  // asked for in the workspace too, where the form's style is out of sight: say what is missing
  if (!style.value.trim()) { fail({ msg: t('yueGen.enterStyle'), tab: 'song', sel: '#yue-style' }); return }
  planError.value = ''
  notesReady.value = false
  planStatus.value = t('yueGen.writingNotes')
  planning.value = true
  try {
    // the direct call needs the engine process: start it by hand when it is stopped (Create's queue does that itself)
    if (!engineRunning.value && !(await ensureEngine())) throw new Error(engineError.value)
    // the planner's request only: the sampling of the semantic stage and the sound settings do nothing before the score
    // YuE2's notes are always written with the melody and the chords ("Sing with the chords" decides later whether
    // the song takes the chords); only a manual plan row can ask for the melody alone
    const options: GenerateOptions = { style: style.value.trim(), cot: planManual.value === 'melody' || planManual.value === 'full' ? planManual.value : 'full', stop_after: 'abc' }
    for (const f of SAMPLING_FIELDS) {
      const v = num(abcSampling[f.key])
      if (v != null) options[`abc_${f.key}`] = v
    }
    const seedValue = randomSeed.value || !Number.isInteger(seed.value) ? Math.floor(Math.random() * 2147483648) : seed.value
    // loaded like a generation (same precision, and the adapter for an instrumental), so the Create that follows
    // does not load it again
    const spec = await api.getYue2ModelSpec()
    await api.ensureLoaded(spec, await (instrumental.value ? api.instrumentalSessionOptions(precision.value) : api.precisionSessionOptions(precision.value)))
    // an instrumental's structure goes as it is typed ([instrumental] when empty, as the queue sends it)
    const result = await api.runTask(spec.id, { lyrics: fieldText.value.trim() || (instrumental.value ? '[instrumental]' : ''), seed: seedValue, options })
    const written = api.abcFromResult(result)
    if (!written.trim()) throw new Error(t('yueGen.noNotesReturned'))
    // what is there now (edits made while it wrote included) is what "Put back" restores
    const before = hasScore.value ? snapshotFor({ abc: '' }) : null
    if (written !== abc.value) ws.formEditor().expectNewSong()
    abc.value = written
    melodySource.value = 'notes'
    melodyOrigin.value = 'yue'
    melodyOpen.value = false
    if (before) store.insertUndo = before
    planStatus.value = ''
    sayNotesReady()
    // "I fix" is the next step: the notes open beside the form, unless the user has gone elsewhere meanwhile
    if (onYueCreate.value && !notesView.isOpen.value) void notesView.open()
  } catch (err) {
    planStatus.value = ''
    // in the app's words: what failed and what to do (the engine's text stays on the hover)
    const said = notesWriteError(err, 'YuE2', t, [engineError.value, t('yueGen.noNotesReturned')].filter(Boolean))
    planError.value = said.text
    planErrorRaw.value = said.raw
  } finally {
    planning.value = false
  }
}

// ---- The lyrics: the sheet (LyricsSheet) shows them as blocks or as text, and how much there is ----
const notesView = useNotesView()
// the notes opened beside the form (from the melody's panel or anywhere else): the panel steps aside
watch(() => notesView.isOpen.value, (is) => { if (is) melodyMenu.value = false })
/** The line being edited in the workspace's "By words" view: the sheet lights it. */
const lyricWant = computed<{ text: string; nth: number } | null>(() => {
  if (!notesView.isOpen.value || ws.mode !== 'form') return null
  const ui = ws.editor?.ui
  return ui?.view === 'simple' ? ui.simpleLine ?? null : null
})
/** The words as blocks (a section each, named in the app's language), or as the text with its tags. */
const LYRICS_VIEW_KEY = 'remiqora_yue2_lyrics_view'
const lyricsView = ref<'blocks' | 'text'>(localStorage.getItem(LYRICS_VIEW_KEY) === 'text' ? 'text' : 'blocks')
watch(lyricsView, (v) => { try { localStorage.setItem(LYRICS_VIEW_KEY, v) } catch { /* private window */ } })
// an instrumental's structure: the bare lowercase tags the adapter knows, in song order
const STRUCTURE_PLACEHOLDER = '[intro]\n[verse]\n[chorus]\n[verse]\n[chorus]\n[outro]'
/** Sung lines: not empty, not a section tag. */
const sungLines = (text: string): number => text.split(/\r?\n/).filter((l) => l.trim() && !/^\s*\[.*\]\s*$/.test(l)).length
/**
 * Seconds a sung line took in the songs made here so far (the median), once there are enough of them: the only
 * honest basis for "about how long". Songs with a chosen length are counted too; the spread is in the median.
 */
const secondsPerLine = computed(() => {
  const xs = store.jobs
    .filter((j) => j.status === 'done' && j.durationSec && sungLines(j.lyrics) >= 4)
    .map((j) => (j.durationSec as number) / sungLines(j.lyrics))
    .sort((a, b) => a - b)
  return xs.length >= 5 ? xs[Math.floor(xs.length / 2)] : null
})
const lyricsInfo = computed(() => {
  // an instrumental has no sung lines to count
  const n = instrumental.value ? 0 : sungLines(lyrics.value)
  if (!n) return { text: '', hint: '' }
  // the estimate is for the "auto" length: a chosen length decides by itself
  if (songLength.value !== 0 || notesLength.value || secondsPerLine.value == null) return { text: t('yueGen.lines', { n }), hint: '' }
  return { text: t('yueGen.linesAbout', { n, time: clock(n * secondsPerLine.value) }), hint: t('yueGen.linesAboutHint', { s: secondsPerLine.value.toFixed(1) }) }
})
/** Length "Auto" with a text that is enough only for a short song: a quiet line under the words says so ('' = fine).
 *  With earlier songs to go by it names the estimate; without them, a few lines are a short song anyway. */
const SHORT_SONG_SEC = 40
const SHORT_SONG_LINES = 6
const shortSongNote = computed(() => {
  // sung to the form's notes, the song is as long as the notes are, whatever the number of lines
  if (instrumental.value || continuing.value || scoreGiven.value || songLength.value !== 0) return ''
  const n = sungLines(lyrics.value)
  if (!n) return ''
  if (secondsPerLine.value != null) {
    const sec = n * secondsPerLine.value
    return sec < SHORT_SONG_SEC ? t('yueGen.shortSong', { time: clock(sec) }) : ''
  }
  return n < SHORT_SONG_LINES ? t('yueGen.shortSongLines') : ''
})
/** "Free the video card after extracting the melody" matters only where a melody is taken from a song: the user's
 *  own melody, notes in the form, or an extraction running or done in this session. */
const unloadShown = computed(() => !instrumental.value && !continuing.value
  && (melodyWay.value === 'mine' || ownSources.value || hasScore.value || extracting.value || extractedOnce.value))
/** The style written in another script than Latin: a quiet note under the field (never blocks Create). */
const styleScript = computed(() => hasNonLatinTag(style.value))

/** The status line's link: to the session list below the form (CreatePage's `create-session`). */
function toSession() {
  const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  document.getElementById('create-session')?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' })
}

// ---- A failed check takes the user to the field: its tab, focus, aria-invalid and the error as its description ----
const ERROR_ID = 'yue-form-error'
let invalidEl: HTMLElement | null = null
let invalidDesc: string | null = null // what the field was already described by (the lyrics hint)
function clearInvalid() {
  invalidEl?.removeAttribute('aria-invalid')
  if (invalidDesc) invalidEl?.setAttribute('aria-describedby', invalidDesc)
  else invalidEl?.removeAttribute('aria-describedby')
  invalidEl = null
  invalidDesc = null
}
function fail(f: FormFail) {
  clearInvalid()
  formError.value = f.msg
  // the words are in view unfolded too; any other field brings the form back
  if (f.sel !== '#yue-lyrics') { showArea(f.tab); insp.reveal(f.sel) }
  void nextTick(() => {
    const hit = document.querySelector<HTMLElement>(f.sel)
    // the style field is a component: its input is inside the element the id sits on
    const el = hit?.matches('input,textarea,select') ? hit : hit?.querySelector<HTMLElement>('input,textarea,select')
    if (!el) return
    el.setAttribute('aria-invalid', 'true')
    invalidDesc = el.getAttribute('aria-describedby')
    el.setAttribute('aria-describedby', [invalidDesc, ERROR_ID].filter(Boolean).join(' '))
    invalidEl = el
    el.focus()
  })
}
// editing anything takes the mark and the message off
watch(() => [lyrics.value, structure.value, instrumental.value, style.value, seed.value, randomSeed.value, cfgScale.value, numInferenceSteps.value, JSON.stringify(semantic), JSON.stringify(abcSampling)], () => {
  if (!invalidEl) return
  clearInvalid()
  formError.value = ''
})

// a Create asked for from outside (Notes), with everything it checks; its error shows there too
watch(() => store.submitRequest, () => { if (!submitting.value) void submit() })
// Notes' "Create from the notes": the notes are sung (not a continuation of a take), then this form's Create
watch(() => store.submitByNotesRequest, () => {
  if (submitting.value || planning.value) return
  if (instrumental.value) { formError.value = t('notesHead.instrumental'); return }
  if (!hasScore.value) return
  store.cancelContinuing()
  singTheNotes()
  void nextTick(submit)
})
watch(formError, (v) => { store.formError = v }, { immediate: true })
// a take's re-singing starts clean: an error left from before would read as this flow's in the Notes banner
watch(() => store.resing?.takeKey, (key) => { if (key) { clearInvalid(); formError.value = '' } })
// "Sing to these notes": the form comes back, with the flow's line under the style
watch(() => store.resing?.takeKey ?? null, (key) => { if (key) fold() })

async function submit() {
  formError.value = ''
  notesReady.value = false
  clearInvalid()
  // an instrumental's structure may be empty: the model picks the form
  if (!instrumental.value && !lyrics.value.trim()) return fail({ msg: t('yueGen.enterLyrics'), tab: 'song', sel: '#yue-lyrics' })
  if (instrumental.value && !instrumentalInstalled.value) return fail({ msg: t('yueGen.instrumental.notInstalled'), tab: 'song', sel: '#yue-lyrics' })
  if (!style.value.trim()) return fail({ msg: t('yueGen.enterStyle'), tab: 'song', sel: '#yue-style' })
  const invalid = rangeError()
  if (invalid) return fail(invalid)
  submitting.value = true
  try {
    // the takes go to the backend's queue, which starts YuE2 when it is their turn; the form stays as it was filled in
    await store.generateBatch({
      lyrics: fieldText.value.trim(),
      style: style.value.trim(),
      cot: plan.value,
      precision: precision.value,
      baseSeed: Number.isFinite(seed.value) ? seed.value : 831001,
      randomSeed: randomSeed.value,
      batchSize: batchSize.value,
      options: buildOptions(),
      // a re-sung take keeps its song's name, so it lands in the same song block (a renamed take, an idea's title)
      title: store.resing?.title || songTitle(),
      ...(continuing.value ? { continueFrom: continuing.value.trackId, continueSeconds: store.continueSeconds } : {}),
      ...(instrumental.value ? { instrumental: true } : {}),
      // whose notes are sung, kept with the take (its row says it); the store keeps it only when notes go with it
      notesFrom: byNotes.value ? { ...ws.from } : null,
      ...(notesLength.value ? { lengthFromNotes: true } : {}),
    })
    justCreated.value = true
    // a take's notes sung: the flow is done (the notes stay in the form, sung, saying where they came from)
    if (store.resing) store.endResing()
  } catch (err) {
    formError.value = err instanceof Error ? err.message : String(err)
  } finally {
    submitting.value = false
  }
}

// ---- the sheet: its bottom line, its empty state, and the inspector's section values ----
/** The bottom line: the melody and the length, and in "Detailed" the quality (the quality steps stand at the line's
 *  end in "Simple"). Each opens its inspector section. */
const summaryItems = computed<SummaryItem[]>(() => [
  ...(!instrumental.value && !continuing.value ? [{ label: t('sheet.melody'), value: melodyValue.value, section: 'melody' as const }] : []),
  ...(!continuing.value ? [{ label: t('sheet.length'), value: lengthValue.value, section: 'length' as const }] : []),
  ...(!simpleForm.value ? [{ label: t('sheet.quality'), value: t(`yueGen.qualityNames.${quality.value}`), section: 'params' as const }] : []),
])
/** The Parameters header, closed: the quality, the style guidance and the seed. */
const paramsValue = computed(() => [
  t(`yueGen.qualityNames.${quality.value}`),
  // as the field shows it: the step's decimals, the language's separator ("1,0")
  formatNum(Number(cfgScale.value ?? YUE2_DEFAULTS.cfgScale[plan.value]), locale.value, stepDecimals((mainParams.value.find((r) => r.id === 'cfg') as { step?: number } | undefined)?.step ?? 0.1)),
  randomSeed.value ? t('formMode.params.random') : String(seed.value),
].join(' · '))
/** What the fine tuning changed from the defaults (its dots), for its header and its Reset. */
const fineChangedN = computed(() => tuningRows.value.filter(rowMarked).length)
/** No words yet and nothing asked of the sheet: "Where to start" stands in the words' place. */
const ownStart = ref(false)
const sheetEmpty = computed(() => !instrumental.value && !continuing.value && !ownStart.value && !fieldText.value.trim())
/** Blocks | Text: on an empty sheet the pick opens the words in that view (empty), as "Paste your text" does. */
function pickView(v: 'blocks' | 'text'): void {
  if (sheetEmpty.value) ownStart.value = true
  lyricsView.value = v
}
/** "No vocal": the instrumental's choice, kept where it was (setInstrumental); without the adapter the box stays off. */
function onNoVocal(e: Event): void {
  const box = e.target as HTMLInputElement
  setInstrumental(box.checked)
  box.checked = instrumental.value
}
/** "Paste your text" (the text view) or "Start with a verse" (a first verse block): the sheet opens on the words. */
function startOwnText(view: 'text' | 'blocks', first: 'verse' | 'chorus' = 'verse'): void {
  ownStart.value = true
  lyricsView.value = view
  if (view === 'blocks') fieldText.value = `[${first}]\n`
  void nextTick(() => document.querySelector<HTMLElement>('#yue-panel-song textarea')?.focus())
}
/** The melody beside the lines: while the song is sung by the form's notes (the Create button's "by the notes"). */
/** The words are wide enough for the strips (the sheet says): the switch is shown only then. */
const stripsFit = ref(true)
const sheetMelody = useSheetMelody(byNotes, fieldText, notesLyrics, 'YuE2')
</script>

<template>
  <div class="lg:flex lg:min-h-0 lg:flex-1 lg:flex-col">
    <!-- The song sheet: what is made and the mode on top, the idea, the sound, then the words (the sheet's one scroll)
         and the bottom bar with Create. "Detailed" adds the inspector beside it (teleported below). Spacing:
         engineForm.css -->
    <div v-ef-panel class="ef-panel flex flex-col overflow-hidden rounded-xl border border-border bg-panel lg:min-h-0 lg:flex-1" @keydown="onCreateShortcut" :class="{ 'ef-unfolded': unfolded }">
      <!-- The assistant on the left, the page's mode and the presets on the right (a song or an instrumental is the "No
           vocal" box above the words, as in ACE-Step). Out of sight while the lyrics are unfolded -->
      <div v-show="!unfolded" class="ef-head flex shrink-0 flex-wrap items-center border-b border-border" data-assist-form="yue2">
        <!-- the assistant: its window writes the style and the lyrics into the sheet -->
        <AssistantButton engine="yue2" />
        <div class="ms-auto flex items-center gap-2">
          <FormModeToggle />
          <PresetMenu
            compact :presets="presets" :selected="selectedPresetName"
            @apply="(name) => { selectedPresetName = name; applyPreset(name) }" @save="(name) => { newPresetName = name; saveCurrentPreset() }" @remove="deletePreset"
          />
        </div>
      </div>
      <!-- what the last insert was (the assistant, a preset), with Put back; the assistant's progress line -->
      <AssistantNote v-show="!unfolded" engine="yue2" />
      <AssistantDialog engine="yue2" />
      <!-- "Continue the song": which take Create continues, how much it adds, and the way back to a normal take -->
      <div v-if="continuing" class="ef-banner flex shrink-0 flex-wrap items-center gap-x-3 gap-y-1.5 border-b border-border py-2 text-[13px]">
        <ContinueIcon class="h-4 w-4 shrink-0 text-text-dim" />
        <p class="min-w-0 flex-1 text-text-dim" role="status">{{ continueBanner }}</p>
        <div class="flex items-center gap-2">
          <span class="text-text-dim">{{ t('yueGen.continuing.add') }}</span>
          <div v-roving class="inline-flex overflow-hidden rounded-lg border border-border" role="radiogroup" :aria-label="t('yueGen.continuing.add')">
            <button
              v-for="s in CONTINUE_LENGTHS" :key="s" type="button" role="radio" :aria-checked="store.continueSeconds === s"
              class="min-w-10 px-2 py-1 tabular-nums" :class="store.continueSeconds === s ? 'bg-accent1/20 font-medium text-text' : 'text-text-dim hover:bg-panel-2'"
              @click="store.continueSeconds = s"
            >{{ continueLabel(s) }}</button>
          </div>
          <button
            type="button" class="flex h-6 w-6 items-center justify-center rounded text-text-dim hover:bg-panel-2 hover:text-text focus-visible:outline-2 focus-visible:outline-accent1"
            :title="t('yueGen.continuing.cancel')" :aria-label="t('yueGen.continuing.cancel')" @click="store.cancelContinuing()"
          ><span aria-hidden="true">✕</span></button>
        </div>
      </div>
      <!-- Sound: the style's tags in one line, unfolding into their editor in place -->
      <SoundRow
        v-show="!unfolded" :model-value="style" :label="t('sheet.style')" :placeholder="t('yueGen.stylePlaceholder')"
        :class="{ 'idea-writing': writingField('yue2') === 'style' }" editor-id="yue-style" :hint="t('sheet.styleHint.yue2')"
      >
        <template #actions><HelpIconButton :topic="t('aceGen.styleLabel')" @click="helpOpen = 'style'" /></template>
        <p id="yue-style-hint" class="sr-only">{{ t('yueGen.styleHintFull') }}</p>
        <TagInput
          id="yue-style" v-model="style" :class="{ 'idea-flash': flash.style }" :placeholder="t('yueGen.stylePlaceholder')"
          :describedby="styleScript ? 'yue-style-hint yue-style-script' : 'yue-style-hint'"
        />
        <StyleScriptNote id="yue-style-script" :style-text="style" :text="t('yueGen.styleNonLatin', { engine: 'YuE2' })" />
        <!-- "Sing to these notes": a take's notes, words and style are here; one dim line, no box -->
        <NotesTakenLine
          v-if="store.resing" :n="store.resing.n" :title="store.resing.title" :open="notesView.isOpen.value && ws.mode === 'form'"
          @open="notesView.open({ engine: 'yue2' })" @undo="store.cancelResing()"
        />
      </SoundRow>
      <div class="ef-stage relative flex min-h-0 flex-1 flex-col">
      <!-- the words: the sheet's one scroll -->
      <div id="yue-panel-song" class="ef-body flex min-h-0 flex-1 flex-col overflow-y-auto">
        <div class="ef-main ef-group gap-2">
          <!-- the words' row, the same in every engine's sheet (an empty sheet too: the vocal box and the view are its way in) -->
          <div class="ef-gtitle !mb-0.5">
            <label for="yue-lyrics" class="ef-gtitle-text">{{ instrumental ? t('yueGen.instrumental.structure') : t('aceGen.lyricsLabel') }}</label>
            <!-- how the estimate was made: on hover, and read with the field (the hidden text below). Whole or not at
                 all («Строк: 20, приме…» says nothing): an empty first item holds the one visible line, so a text wider
                 than the room left wraps to the clipped second line; the hover title still has it -->
            <span class="ms-auto flex h-5 min-w-0 flex-1 flex-wrap justify-end overflow-hidden text-[13px] leading-5 tabular-nums text-text-dim" :title="lyricsInfo.hint || lyricsInfo.text || undefined">
              <span class="h-5 w-0" aria-hidden="true"></span><span class="whitespace-nowrap">{{ lyricsInfo.text }}</span>
            </span>
            <MelodySwitch v-if="byNotes && lyricsView === 'blocks' && stripsFit" />
            <div v-roving class="ef-seg inline-flex shrink-0 overflow-hidden rounded-lg border border-border" role="radiogroup" :aria-label="t('yueGen.sheet.view')">
              <button
                v-for="v in (['blocks', 'text'] as const)" :key="v" type="button" role="radio" :aria-checked="lyricsView === v"
                class="transition-colors" :class="lyricsView === v ? 'bg-accent1/20 font-medium text-text' : 'text-text-dim hover:text-text'"
                @click="pickView(v)"
              >{{ t(`yueGen.sheet.${v}`) }}</button>
            </div>
            <!-- a song or an instrumental (YuE2 with the instrumental adapter, from the Models page); without the adapter
                 the box still answers: the line under the row says where the adapter comes from -->
            <label class="flex min-h-8 shrink-0 cursor-pointer items-center gap-2 text-[13px] text-text-dim">
              <input type="checkbox" class="rounded border-border" :checked="instrumental" data-no-vocal @change="onNoVocal" />
              {{ t('aceGen.noVocal') }}
            </label>
            <!-- the words over the whole form column, and back (lg up) -->
            <LyricsUnfoldButton v-if="!sheetEmpty" :unfolded="unfolded" controls="yue-panel-song" @toggle="onUnfold" />
            <HelpIconButton v-if="!instrumental" :topic="t('aceGen.lyricsLabel')" @click="helpOpen = 'lyrics'" />
          </div>
          <p v-if="modeNote === 'missing'" class="ef-hint text-text-dim" role="status">{{ t('yueGen.instrumental.notInstalled') }} <router-link to="/models" class="text-accent1-text underline-offset-2 hover:underline">{{ t('yueGen.instrumental.link') }}</router-link></p>
          <p v-else-if="modeNote === 'reload'" class="ef-hint text-text-dim" role="status">{{ t('yueGen.instrumental.reloadNote') }}</p>
          <!-- nothing yet: where to begin, in the words' place (the user's own text opens the sheet itself) -->
          <SheetStart v-if="sheetEmpty" engine="yue2" :writing="writingField('yue2') === 'lyrics'" @paste="startOwnText('text')" @verse="startOwnText('blocks')" @chorus="startOwnText('blocks', 'chorus')" />
          <LyricsSheet
            v-else v-model="fieldText" :view="lyricsView" input-id="yue-lyrics" :instrumental="instrumental" :flash="flash.lyrics" :line="lyricWant"
            :class="{ 'idea-writing': writingField('yue2') === 'lyrics' }"
            :placeholder="instrumental ? STRUCTURE_PLACEHOLDER : t('aceGen.lyricsPlaceholder')"
            :describedby="instrumental ? 'yue-structure-hint' : lyricsInfo.hint ? 'yue-lyrics-hint' : undefined"
            :seconds-per-line="!instrumental && songLength === 0 && !notesLength ? secondsPerLine : null" :melody="sheetMelody" @strips-fit="(fit: boolean) => (stripsFit = fit)"
            @notes="(focus) => notesView.open({ focus, engine: 'yue2' })"
          />
          <p v-if="instrumental" id="yue-structure-hint" class="ef-hint text-text-dim">{{ t('yueGen.instrumental.structureHint') }}</p>
          <p v-else-if="lyricsInfo.hint" id="yue-lyrics-hint" class="sr-only">{{ lyricsInfo.hint }}</p>
          <!-- Length "Auto" and a text for a short song: one quiet line, and the way to the length -->
          <p v-if="shortSongNote" class="ef-hint flex flex-wrap items-center gap-x-1.5 text-status-queued">
            <span>{{ shortSongNote }}</span>
            <button
              type="button" class="-my-1 inline-flex min-h-6 items-center rounded-md px-1 text-accent1-text underline-offset-2 hover:underline focus-visible:outline-2 focus-visible:outline-accent1"
              @click="openLength"
            >{{ t('yueGen.shortSongLength') }}</button>
          </p>
        </div>

        <!-- the notes' state and what YuE2 is doing with them, under the words -->
        <template v-if="!unfolded">
          <NotesDriftNote v-if="lyricsDrift && simpleForm" @aside="setNotesAside" @keep="keepNotesForLyrics" />
          <!-- the form's notes, sung or set aside, as ONE row (the same words as ACE Music's form): the quick way between
               the two (never a delete: that is the detailed form's and Notes', undoable). One button for both, so the
               focus stays on it -->
          <div v-if="notesRow && simpleForm" class="flex items-center gap-2 rounded-lg border border-border bg-panel-2/50 px-3 py-2 text-xs" role="group" :aria-label="t('yueGen.melody.label')">
            <PianoKeysIcon class="h-4 w-4 shrink-0" :class="notesRow === 'sung' ? 'text-status-done' : 'text-text-dim/60'" />
            <span class="min-w-0" role="status" :title="notesRow === 'sung' ? sungText : asideWhyText || undefined">
              <span class="block truncate tabular-nums" :class="notesRow === 'sung' ? 'text-text' : 'text-text-dim'">{{ notesRowText }}</span>
              <span v-if="asideWhyText" class="block truncate text-[11.5px] text-text-dim">{{ asideWhyText }}</span>
            </span>
            <button
              v-if="notesRow === 'sung'" type="button"
              class="-my-1 ms-auto inline-flex min-h-6 shrink-0 items-center rounded-md px-1 text-accent1-text underline-offset-2 hover:underline focus-visible:outline-2 focus-visible:outline-accent1"
              @click="notesView.open()"
            >{{ t('notesAside.openShort') }}</button>
            <button
              type="button" class="-my-1 inline-flex h-7 shrink-0 items-center rounded-md px-2.5 transition-colors focus-visible:outline-2 focus-visible:outline-accent1"
              :class="notesRow === 'sung' ? 'text-text-dim hover:bg-panel-2 hover:text-text' : 'ms-auto border border-border bg-panel-2 text-text hover:border-text-dim/60'"
              @click="notesRow === 'sung' ? setNotesAside() : singTheNotes()"
            >{{ notesRow === 'sung' ? t('notesAside.setAside') : t('notesAside.sing') }}</button>
          </div>
          <!-- the words changed a lot while the song is sung to the notes: said here, not only inside the Melody panel -->
          <NotesDriftNote v-if="lyricsDrift && !simpleForm" @aside="setNotesAside" @keep="keepNotesForLyrics" />
          <!-- the words and the style both changed: the notes were set aside by themselves, and the way back -->
          <NotesAsideNote v-if="asideChanged && !simpleForm" @sing="singTheNotes" />
          <!-- "From a song" and "YuE2 writes, I fix" at work, then "Notes ready"; they are asked for in the workspace too -->
          <p v-if="statusLine" class="text-xs text-text-dim" role="status">{{ statusLine }}</p>
          <p v-if="coverError || planError" class="rounded-lg bg-status-failed/10 p-2 text-xs text-status-failed" role="alert" :title="planError && planErrorRaw || undefined">{{ planError || coverError }}</p>
        </template>
        <!-- "From a song...": the workspace asks for it too -->
        <input ref="songFile" type="file" accept="audio/*" class="hidden" @change="onSongPicked" />
      </div>

      <!-- Always in view: how many takes, and Create, in one row -->
      <!-- on a phone it sticks to the bottom of the screen with a solid background, so Create is always in reach -->
      <div v-ef-foot class="ef-foot sticky bottom-0 z-10 shrink-0 space-y-2.5 rounded-b-xl border-t border-border bg-panel-2 lg:static lg:bg-panel-2/60">
        <p v-if="formError" :id="ERROR_ID" role="alert" class="rounded-lg bg-status-failed/10 p-2 text-xs text-status-failed">{{ formError }}</p>
        <!-- what the inspector holds, as one line: each value opens its section ("Detailed"); in "Simple" the quality
             steps at its end -->
        <SummaryLine v-if="!unfolded" :items="summaryItems" :changed="fineChangedN" :current="insp.shown.value" @open="insp.linkToggle">
          <template #after><SeedInline id="yue-seed-bar" :value="randomSeed ? null : seed" :kept="seed" @update="setSeed" /></template>
          <QualitySeg
            v-if="simpleForm" id="yue-quality" :label="t('yueGen.qualityLabel')" :hint="qualityHint"
            :options="simpleQuality.options" :value="simpleQuality.value" @pick="(q) => setQuality(q as Quality)"
          />
        </SummaryLine>
        <div class="flex flex-wrap items-center gap-x-3 gap-y-2">
          <!-- lyrics unfolded: the style and the hidden choices as one thin line left of Create (the takes' count shows
               on the button as "× n"); each folds the form back onto its field -->
          <LyricsUnfoldSummary
            v-if="unfolded" :style-text="style" :summary="choicesSummary.text" :summary-label="choicesSummary.label"
            @style="foldTo('#yue-style')" @summary="fold(); insp.open(instrumental ? 'length' : 'melody')"
          >
            <template #icon>
              <ClockIcon v-if="instrumental" class="h-3.5 w-3.5 shrink-0 text-text-dim" />
              <PianoKeysIcon v-else class="h-3.5 w-3.5 shrink-0" :class="byNotes ? 'text-status-done' : 'text-text-dim'" />
            </template>
          </LyricsUnfoldSummary>
          <div v-else class="flex items-center gap-2.5 text-[13.5px]">
            <span class="ef-takes-label text-text-dim">{{ t('yueGen.takes') }}</span>
            <div v-roving class="ef-seg ef-seg-big inline-flex overflow-hidden rounded-lg border border-border" role="radiogroup" :aria-label="t('yueGen.takes')">
              <button
                v-for="n in [1, 2, 3, 4] as const" :key="n" type="button" role="radio" :aria-checked="batchSize === n"
                class="tabular-nums" :class="batchSize === n ? 'bg-accent1/20 font-medium text-text' : 'text-text-dim hover:bg-panel-2'"
                @click="batchSize = n"
              >{{ n }}</button>
            </div>
          </div>
          <!-- beside the takes while it fits; a longer name ("Start YuE2-3B and create") takes the next row whole -->
          <!-- the one Create; beside the unfolded row it keeps to its own width -->
          <button type="button" class="ef-go accent-gradient min-w-0 rounded-[10px] py-2.5 font-semibold text-white disabled:opacity-50" :title="`${createTitle} (${CREATE_KEYS})`" aria-keyshortcuts="Control+Enter Meta+Enter" :class="unfolded ? 'flex-none px-4' : 'flex-auto px-3'" :disabled="submitting" @click="submit">
            {{ submitting ? t('yueGen.submitting') : submitLabel }}<span v-if="!submitting && batchSize > 1" class="ms-1.5 font-normal">× {{ batchSize }}</span>
          </button>
          <!-- after Create: how many takes wait, as a link to the session list (visible on a phone, where the list is below) -->
          <p v-if="justCreated && queuedTakes" role="status" class="shrink-0 text-xs lg:sr-only">
            <a href="#create-session" class="inline-flex min-h-6 items-center text-accent1 underline" @click.prevent="toSession">{{ t('yueGen.queued', { n: queuedTakes }) }}</a>
          </p>
        </div>
        <!-- the one notice line, kept in its place when empty so the bar has one height in every engine (engineForm.css) -->
        <div class="ef-notice">
        <!-- the notes in the session's place: the take being made, in the one notice line (useTakeMaking) -->
        <p v-if="making.shown.value" role="status" class="ef-hint truncate tabular-nums text-text-dim" :title="making.text.value">{{ making.text.value }}</p>
        <!-- sung to the form's notes: whose and how long, in one dim line (nothing when they are not sung) -->
        <NotesSungLine v-else-if="byNotes" />
        <!-- notes in the form but set aside: this take's melody is the engine's own, said by the button -->
        <p v-else-if="notesRow === 'aside'" class="ef-hint text-text-dim">{{ t('notesAside.byCreate', { engine: 'YuE2' }) }}</p>
        <!-- stopped: Create starts the engine; what that costs, in one dim line (one notice at most) -->
        <EngineStartNotice v-else-if="engineStopped" model-id="yue2" line />
        </div>
        <p v-if="savesMemory" class="ef-hint text-text-dim">{{ t('models.yue2.memoryNote') }}</p>
      </div>
      </div>
    </div>

    <!-- The inspector ("Settings YuE2", "Detailed"): an accordion, one section open, in the page's inspector column or
         drawer (CreatePage). Mounted in "Simple" too (its box is hidden then), so a check can open a field in it -->
    <Teleport defer to="#sheet-insp-yue2">
      <InspectorPanel model-id="yue2">
        <InspectorSection
          v-if="!instrumental && !continuing" engine="yue2" name="melody" :title="t('sheet.melody')" :value="melodyValue"
          :open="insp.section.value === 'melody'" @toggle="toggleSection('melody')"
        >
              <!-- three ways; no v-roving here: its arrow keys choose (click), and the second way starts writing notes -->
              <div class="space-y-0.5" role="radiogroup" aria-labelledby="yue-melody-label">
                <button type="button" role="radio" :aria-checked="melodyWay === 'yue'" :disabled="planning" :class="[RADIO, melodyWay === 'yue' ? 'bg-accent1/10' : 'enabled:hover:bg-panel-2']" @click="pickYueMelody">
                  <span :class="[DOT, melodyWay === 'yue' ? DOT_ON : DOT_OFF]" aria-hidden="true"></span>
                  <span class="min-w-0">
                    <span class="block text-[13px] font-semibold text-text">{{ t('yueGen.melody.byYue') }}</span>
                    <span class="block text-xs text-text-dim">{{ melodyHint }}</span>
                  </span>
                </button>
                <!-- YuE2 composes: think the melody and the chords through first (the full plan), or sing at once -->
                <MelodyCheck
                  v-if="melodyWay === 'yue'" id="yue-think" :label="t('yueGen.melody.think')" :hint="t('yueGen.melody.thinkHint')"
                  :checked="planLocked ? plan === 'full' : think" :locked="planLocked" @change="setThink" @auto="planToAuto"
                />
                <!-- notes left in the form, unused: how many, the way back to them, a look at them, and the way to be rid
                     of an old song's (undoable) -->
                <div v-if="melodyWay === 'yue' && hasScore" class="pb-1 ps-7">
                  <p class="flex flex-wrap items-center gap-x-1.5 px-2 py-1 text-xs text-text-dim">
                    <i18n-t keypath="notesAside.panelKept" tag="span" scope="global"><template #bars><b class="font-medium tabular-nums text-text">{{ barsText }}</b></template></i18n-t>
                    <span aria-hidden="true">·</span>
                    <button
                      type="button" class="-my-1 inline-flex min-h-6 items-center rounded-md px-1 text-accent1-text underline-offset-2 hover:underline focus-visible:outline-2 focus-visible:outline-accent1"
                      @click="singTheNotes"
                    >{{ t('notesAside.sing') }}</button>
                  </p>
                  <div class="flex flex-wrap items-center gap-1">
                    <button type="button" :class="QUIET" @click="notesView.open()"><ScoreIcon name="notes" />{{ t('create.notes.open') }}</button>
                    <button type="button" :class="QUIET" @click="clearNotes"><ScoreIcon name="trash" />{{ t('yueGen.melody.clear') }}</button>
                  </div>
                </div>
                <button
                  type="button" role="radio" :aria-checked="melodyWay === 'write'" :class="[RADIO, melodyWay === 'write' ? 'bg-accent1/10' : 'hover:bg-panel-2']"
                  @click="pickWriteMelody" @pointerleave="armed === 'write' && disarm()"
                >
                  <span :class="[DOT, melodyWay === 'write' ? DOT_ON : DOT_OFF]" aria-hidden="true"></span>
                  <span class="min-w-0">
                    <span class="block text-[13px] font-semibold text-text">{{ t('yueGen.melody.writeTitle') }}</span>
                    <span v-if="armed === 'write'" class="block text-xs text-[#facc15]" role="status">{{ t('yueGen.melody.replaceConfirm') }}</span>
                    <span v-else class="block text-xs text-text-dim">{{ t('yueGen.melody.writeHint') }}</span>
                  </span>
                </button>
                <!-- YuE2's notes in the form: open them to fix, or have them written anew (undoable) -->
                <div v-if="melodyWay === 'write' && hasScore && !planning" class="flex flex-wrap items-center gap-1 pb-1 ps-7">
                  <button type="button" :class="QUIET" @click="notesView.open()"><ScoreIcon name="notes" />{{ t('create.notes.open') }}</button>
                  <button type="button" :class="[QUIET, armed === 'rewrite' && 'text-[#facc15] hover:text-[#facc15]']" @click="rewriteNotes" @pointerleave="armed === 'rewrite' && disarm()">
                    <ScoreIcon name="wand" />{{ armed === 'rewrite' ? t('yueGen.melody.replaceConfirm') : t('yueGen.melody.writeAgain') }}
                  </button>
                </div>
                <!-- while YuE2 writes: no question yet, only what it writes -->
                <MelodyCheck v-if="planning" id="yue-writes-both" quiet :label="t('yueGen.melody.writesBoth')" />
                <MelodyCheck v-else-if="singSpot === 'write'" v-bind="singCheck" @change="setSingChords" @auto="planToAuto" />
                <button type="button" role="radio" :aria-checked="melodyWay === 'mine'" :disabled="planning" :class="[RADIO, melodyWay === 'mine' ? 'bg-accent1/10' : 'enabled:hover:bg-panel-2']" @click="pickOwnMelody">
                  <span :class="[DOT, melodyWay === 'mine' ? DOT_ON : DOT_OFF]" aria-hidden="true"></span>
                  <span class="min-w-0">
                    <span class="block text-[13px] font-semibold text-text">{{ t('yueGen.melody.mine') }}</span>
                    <span class="block text-xs text-text-dim">{{ t('yueGen.melody.mineLead') }}</span>
                  </span>
                </button>
              </div>
              <!-- the user's notes as a card (edited in "Notes" beside the form), or the ways to them -->
              <ScoreCard
                v-if="melodyWay === 'mine' || ownSources" class="mt-1 ms-7" :extracting="extracting" :writing="planning" :can-write="!instrumental && !continuing"
                @from-file="melodyMenu = false; songFile?.click()" @from-library="melodyMenu = false; libraryOpen = true"
                @rewrite="melodyMenu = false; writeNotes({ replace: true })" @clear="clearNotes"
              />
              <!-- the user's notes are sung: with their chords, or YuE2 makes up the accompaniment -->
              <MelodyCheck v-if="singSpot === 'mine'" class="mt-1" v-bind="singCheck" @change="setSingChords" @auto="planToAuto" />
              <p v-if="staleNotes" class="mt-2 flex items-start gap-1.5 px-1 text-xs text-[#facc15]" role="status">
                <svg viewBox="0 0 24 24" class="mt-0.5 h-3.5 w-3.5 shrink-0" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4 21 20H3z" /><path d="M12 10v4M12 17v.01" /></svg>
                <span>{{ t('yueGen.melody.stale', { why: staleNotes }) }}</span>
              </p>
              <div class="flex justify-end pt-1">
                <HelpIconButton :topic="t('yueGen.melody.label')" @click="melodyMenu = false; helpOpen = 'melody'" />
              </div>
        </InspectorSection>
        <InspectorSection
          v-if="!continuing" engine="yue2" name="length" :title="t('sheet.length')" :value="lengthValue"
          :open="insp.section.value === 'length'" @toggle="toggleSection('length')"
        >
          <!-- sung to the notes: the notes' length, read-only (as in ACE Music's form); the chips come back with the
               notes set aside -->
          <div v-if="notesLength" id="yue-length">
            <p class="ef-label">{{ t('yueGen.length.label') }}</p>
            <p class="text-[14.5px] font-semibold tabular-nums text-text">{{ lengthValue }}</p>
            <p class="ef-hint mt-1 text-text-dim">{{ lengthHint }}</p>
          </div>
          <div v-else id="yue-length">
            <!-- the label, and the choice's word of advice beside it (the whole of it on hover, read with the choices) -->
            <div class="ef-label">
              <span id="yue-length-label" class="shrink-0">{{ t('yueGen.length.label') }}</span>
              <span id="yue-length-hint" class="ms-auto min-w-0 truncate text-[12.5px]" :title="lengthHint">{{ lengthHint }}</span>
            </div>
            <div v-roving class="ef-lenchips" role="radiogroup" aria-labelledby="yue-length-label" aria-describedby="yue-length-hint">
              <button
                v-for="m in LENGTHS" :key="m" type="button" role="radio" :aria-checked="songLength === m"
                class="transition-colors" :class="songLength === m ? 'bg-accent1/20 font-medium text-text' : 'text-text-dim hover:bg-panel-2 hover:text-text'"
                @click="setLength(m)"
              >{{ m === 0 ? t('yueGen.length.auto') : t('yueGen.length.minutes', { n: m }) }}</button>
            </div>
          </div>
        </InspectorSection>
        <InspectorSection
          engine="yue2" name="params" :title="t('sheet.params')" :value="paramsValue"
          :open="insp.section.value === 'params'" @toggle="toggleSection('params')"
        >
          <div class="ef-params">
            <!-- the quality as its steps (as in "Simple"); none checked while values set by hand make it "Own" -->
            <InspRow :label="t('yueGen.qualityLabel')" :title="qualityHint">
              <QualitySeg :label="t('yueGen.qualityLabel')" :hint="qualityHint" :options="simpleQuality.options" :value="simpleQuality.value" @pick="(q) => setQuality(q as Quality)" />
            </InspRow>
            <ParamCell v-for="row in mainParams.filter((r) => r.id !== 'quality')" :key="row.id" :row="row" :field-id="row.id === 'cfg' ? 'yue-cfg' : undefined" />
            <ParamCell field-id="yue-seed" :row="{ kind: 'slot', id: 'seed', label: t('aceGen.seed'), tech: 'seed', changed: !randomSeed, reset: () => { randomSeed = true } }">
              <template #default="{ id }"><SeedField :id="id" :value="randomSeed ? null : seed" :kept="seed" :label="t('aceGen.seed')" @update="setSeed" /></template>
            </ParamCell>
          </div>
        </InspectorSection>
        <InspectorSection
          engine="yue2" name="fine" fill :title="t('sheet.fine')" :value="t('sheet.byDefault')" :changed="fineChangedN"
          :open="insp.section.value === 'fine'" @toggle="toggleSection('fine')" @reset="resetManual"
        >
          <div class="insp-fine">
          <!-- the checkpoint's precision and its steps: the quality's own (Draft, Normal, Final set them), not marked -->
          <section class="insp-grp">
            <h4 class="insp-gh">{{ t('sheet.model') }}<span>{{ t('sheet.modelSub') }}</span></h4>
            <ParamRow
              v-for="r in soundRows" :key="r.id" dense :row="{ ...r, formOwned: true }"
              :field-id="r.id === 'precision' ? 'yue-precision' : r.id === 'steps' ? 'yue-steps' : undefined"
            />
          </section>
          <section class="insp-grp">
            <h4 class="insp-gh">{{ t('sheet.after') }}</h4>
            <MakeCoverOption row />
            <InspRow v-if="unloadShown" :label="t('yueGen.unloadSheetSage')">
              <InspToggle :value="unloadSheetSage" :label="t('yueGen.unloadSheetSage')" @update="(v) => { unloadSheetSage = v }" />
            </InspRow>
          </section>

          <section id="yue-panel-tuning" class="insp-grp">
            <h4 class="insp-gh">{{ t('yueGen.tuningTitle') }}<HelpIconButton class="self-center" :topic="t('yueGen.tuningTitle')" @click="helpOpen = 'advanced'" /></h4>
            <!-- every group at once (the simple choices are each group's quick presets): nothing behind a switch -->
            <ParamGroups dense :groups="windowGroups" />
            <p v-if="scoreGiven && plan !== 'off'" class="mt-2 text-xs text-text-dim">{{ t('yueGen.scoreGivenNote') }}</p>
          </section>
          </div>
        </InspectorSection>
      </InspectorPanel>
    </Teleport>

    <!-- "From a song": a library track as the melody's source (opened from the Melody panel or the Notes workspace) -->
    <LibraryPicker v-if="libraryOpen" mode="pick" @pick="onLibraryPick" @close="libraryOpen = false" />


    <!-- The help windows, in the editor guide's look (HelpBody, HelpSection, HelpTable) -->
    <HelpModal :open="helpOpen === 'style'" :title="t('promptHelp.yue2.style.title')" wide @close="helpOpen = null">
      <PromptHelp topic="yue2.style" pickable @pick="(text) => useHelpExample('style', text)" />
    </HelpModal>
    <HelpModal :open="helpOpen === 'lyrics'" :title="t('promptHelp.yue2.lyrics.title')" wide @close="helpOpen = null">
      <PromptHelp topic="yue2.lyrics" pickable @pick="(text) => useHelpExample('lyrics', text)" />
    </HelpModal>
    <HelpModal :open="helpOpen === 'cot'" :title="t('yueGen.help.cot.title')" wide @close="helpOpen = null">
      <HelpBody :lead="t('yueGen.help.cot.lead')">
        <HelpTable
          :columns="[{ key: 'mode', label: t('yueGen.help.cot.modeHeader'), nowrap: true }, { key: 'when', label: t('yueGen.help.cot.whenHeader') }, { key: 'where', label: t('yueGen.help.cot.whereHeader') }]"
          :rows="cotHelpRows"
          :current="(r) => r.key === plan"
        />
        <HelpSection tone="note">
          <p>{{ t('yueGen.help.cot.precisionNote') }}</p>
        </HelpSection>
        <HelpSection :title="t('yueGen.help.cot.abcTitle')" :intro="t('yueGen.help.cot.abcIntro')">
          <HelpTable :columns="[{ key: 'tag', mono: true, nowrap: true }, { key: 'purpose' }]" :rows="tm('yueGen.help.cot.abcRows') as { tag: string; purpose: string }[]" />
          <p class="mt-2 text-xs">{{ t('yueGen.help.cot.abcFooter') }}</p>
        </HelpSection>
      </HelpBody>
    </HelpModal>
    <HelpModal :open="helpOpen === 'melody'" :title="t('yueGen.help.melody.title')" wide @close="helpOpen = null">
      <HelpBody :lead="t('yueGen.help.melody.lead')">
        <HelpSection :title="t('yueGen.help.melody.waysTitle')">
          <HelpList :items="tm('yueGen.help.melody.ways') as string[]" ordered />
        </HelpSection>
        <HelpSection :title="t('yueGen.help.melody.sourcesTitle')">
          <HelpList :items="tm('yueGen.help.melody.sources') as string[]" ordered />
        </HelpSection>
        <HelpSection :title="t('yueGen.help.melody.tipsTitle')" tone="tips">
          <HelpList :items="tm('yueGen.help.melody.tips') as string[]" />
        </HelpSection>
        <HelpSection :title="t('yueGen.help.melody.rollTitle')">
          <HelpList :items="tm('yueGen.help.melody.roll') as string[]" />
        </HelpSection>
      </HelpBody>
    </HelpModal>
    <!-- Same look as the app's main help (AppHelpModal): lead, numbered cards, bordered cards, tinted tips box -->
    <HelpModal :open="helpOpen === 'advanced'" :title="t('yueGen.help.advanced.title')" wide @close="helpOpen = null">
      <div class="space-y-7">
        <p class="text-[15px] leading-relaxed text-text">{{ t('yueGen.help.advanced.lead') }}</p>

        <HelpSection :title="t('yueGen.help.advanced.choicesTitle')" :intro="t('yueGen.help.advanced.choicesIntro')">
          <HelpList :items="tm('yueGen.help.advanced.choices') as string[]" />
        </HelpSection>

        <!-- Symptom → one-click fix. Comes first: this is what people open the help for. -->
        <section>
          <h4 class="mb-2.5 text-sm font-semibold text-text">{{ t('yueGen.help.advanced.fixesTitle') }}</h4>
          <div class="grid gap-3 sm:grid-cols-2">
            <div v-for="x in (tm('yueGen.help.advanced.fixes') as { id: string; problem: string; fix: string }[])" :key="x.id" class="flex gap-3 rounded-lg border border-accent1/25 bg-accent1/[0.06] p-3">
              <div class="min-w-0 flex-1">
                <p class="font-medium text-text">{{ x.problem }}</p>
                <p class="mt-1 text-[13px] leading-relaxed">{{ x.fix }}</p>
              </div>
              <button type="button" class="h-fit shrink-0 rounded-lg border border-accent1/40 px-2.5 py-1 text-xs text-accent1 hover:bg-accent1/10" @click="applyHelpFix(x.id)">{{ t('yueGen.help.advanced.apply') }}</button>
            </div>
          </div>
        </section>

        <!-- Each field, grouped by what it changes, with the defaults drawn on a scale -->
        <section>
          <h4 class="mb-1 text-sm font-semibold text-text">{{ t('yueGen.help.advanced.fieldsTitle') }}</h4>
          <p class="mb-3 text-xs leading-relaxed">{{ t('yueGen.help.advanced.fieldsLead') }}</p>
          <div class="space-y-4">
            <div v-for="g in (tm('yueGen.help.advanced.groups') as { title: string; fields: { key: string; name: string; text: string; left: string; right: string; when: string }[] }[])" :key="g.title">
              <p class="mb-1.5 text-xs font-semibold uppercase tracking-wide text-text-dim">{{ g.title }}</p>
              <div class="grid gap-3 sm:grid-cols-2">
                <div v-for="f in g.fields" :key="f.key" class="flex flex-col rounded-lg border border-border/60 bg-panel-2/50 p-4">
                  <p class="text-[15px] font-medium text-text">{{ f.name }}</p>
                  <!-- default and range as two separate pills, so they never read as one string -->
                  <div class="mt-2 flex flex-wrap gap-2 text-xs tabular-nums">
                    <span class="inline-flex items-center gap-1.5 rounded-md border border-border/70 bg-panel px-2 py-0.5">
                      <span class="text-text-dim">{{ t('yueGen.help.advanced.defaultLabel') }}</span>
                      <span class="text-text">● {{ helpDefaults(f.key).semantic }}</span>
                      <span v-if="helpDefaults(f.key).abc" class="text-text">○ {{ helpDefaults(f.key).abc }}</span>
                    </span>
                    <span class="inline-flex items-center gap-1.5 rounded-md border border-border/70 bg-panel px-2 py-0.5">
                      <span class="text-text-dim">{{ t('yueGen.help.advanced.rangeLabel') }}</span>
                      <span class="text-text">{{ helpRange(f.key) }}</span>
                    </span>
                  </div>
                  <p class="mt-3 text-[13px] leading-relaxed">{{ f.text }}</p>
                  <!-- A ruler, not a slider: what "lower" and "higher" mean, the span's ends as numbers, and
                       the defaults as labelled ticks (audio above the line, score below it) -->
                  <div dir="ltr" class="mt-4 rounded-md border border-border/50 bg-panel/60 px-3 pb-2 pt-2.5">
                    <div class="flex justify-between text-xs text-text-dim">
                      <span>← {{ f.left }}</span>
                      <span>{{ f.right }} →</span>
                    </div>
                    <div class="relative mt-7 h-0.5 rounded-full bg-border" :class="helpDefaults(f.key).abc ? 'mb-7' : 'mb-2'">
                      <!-- audio default: label, then a tick standing on the line -->
                      <div class="absolute bottom-0 flex flex-col" :class="tickAlign(scalePct(f.key, helpDefaults(f.key).semantic))" :style="tickStyle(scalePct(f.key, helpDefaults(f.key).semantic))">
                        <span class="mb-0.5 whitespace-nowrap text-xs font-semibold leading-none tabular-nums text-accent1">{{ helpDefaults(f.key).semantic }}<span v-if="helpDefaults(f.key).abc" class="ms-1 font-normal text-text-dim">{{ t('yueGen.help.advanced.scaleSemantic') }}</span></span>
                        <span class="h-2.5 w-0.5 rounded bg-accent1" aria-hidden="true"></span>
                      </div>
                      <!-- score default: a tick hanging from the line, then its label -->
                      <div v-if="helpDefaults(f.key).abc" class="absolute top-0 flex flex-col" :class="tickAlign(scalePct(f.key, helpDefaults(f.key).abc!))" :style="tickStyle(scalePct(f.key, helpDefaults(f.key).abc!))">
                        <span class="h-2.5 w-0.5 rounded bg-text-dim" aria-hidden="true"></span>
                        <span class="mt-0.5 whitespace-nowrap text-xs font-semibold leading-none tabular-nums text-text">{{ helpDefaults(f.key).abc }}<span class="ms-1 font-normal text-text-dim">{{ t('yueGen.help.advanced.scaleAbc') }}</span></span>
                      </div>
                    </div>
                    <div class="flex justify-between text-xs tabular-nums text-text-dim">
                      <span>{{ HELP_SCALES[f.key].lo }}</span>
                      <span>{{ HELP_SCALES[f.key].hi }}</span>
                    </div>
                  </div>
                  <p class="mt-4 rounded-md bg-accent1/[0.07] px-3 py-2 text-[13px] leading-relaxed text-text"><span class="me-1 inline-block text-accent1 rtl:-scale-x-100">→</span>{{ f.when }}</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        <CollapsibleDetails :summary="t('yueGen.help.advanced.rareTitle')">
          <p class="text-xs leading-relaxed">{{ t('yueGen.help.advanced.rareIntro') }}</p>
          <div class="grid gap-2 sm:grid-cols-3">
            <div v-for="f in (tm('yueGen.help.advanced.rare') as { key: string; name: string; text: string }[])" :key="f.key" class="rounded-lg border border-border/60 bg-panel-2/50 p-4">
              <p class="font-medium text-text">{{ f.name }}</p>
              <div class="mt-2 flex flex-wrap gap-2 text-xs tabular-nums">
                <span class="inline-flex items-center gap-1.5 rounded-md border border-border/70 bg-panel px-2 py-0.5 text-text">● {{ helpDefaults(f.key).semantic }} <span>○ {{ helpDefaults(f.key).abc }}</span></span>
                <span class="inline-flex items-center gap-1.5 rounded-md border border-border/70 bg-panel px-2 py-0.5"><span class="text-text-dim">{{ t('yueGen.help.advanced.rangeLabel') }}</span><span class="text-text">{{ helpRange(f.key) }}</span></span>
              </div>
              <p class="mt-3 text-[13px] leading-relaxed">{{ f.text }}</p>
            </div>
          </div>
        </CollapsibleDetails>

        <section class="rounded-lg border border-status-queued/30 bg-status-queued/[0.05] p-3">
          <h4 class="mb-1.5 text-sm font-semibold text-text">{{ t('yueGen.help.advanced.rulesTitle') }}</h4>
          <ol class="list-decimal space-y-1.5 ps-4">
            <li v-for="x in (tm('yueGen.help.advanced.rules') as string[])" :key="x">{{ x }}</li>
          </ol>
        </section>

        <p class="text-xs text-text-dim">{{ t('yueGen.help.advanced.note') }}</p>
      </div>
    </HelpModal>
  </div>
</template>
