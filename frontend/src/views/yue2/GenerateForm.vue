<script setup lang="ts">
import { computed, nextTick, onMounted, reactive, ref, watch, watchEffect } from 'vue'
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
import HelpSection from '../../components/shared/help/HelpSection.vue'
import HelpList from '../../components/shared/help/HelpList.vue'
import HelpTable from '../../components/shared/help/HelpTable.vue'
import HelpExamples from '../../components/shared/help/HelpExamples.vue'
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
import { useNotesAutoAside } from '../../composables/useNotesAutoAside'
import MelodyCheck from './MelodyCheck.vue'
import { abcToScore } from '../../audio/score'
import ScoreIcon from '../../components/score/ScoreIcon.vue'
import LyricsSheet from './LyricsSheet.vue'
import ParamGroups from '../../components/shared/params/ParamGroups.vue'
import ParamConsole from '../../components/shared/params/ParamConsole.vue'
import PresetMenu from '../../components/shared/PresetMenu.vue'
import PopMenu from '../../components/shared/PopMenu.vue'
import ChevronIcon from '../../components/shared/icons/ChevronIcon.vue'
import SlidersIcon from '../../components/shared/icons/SlidersIcon.vue'
import { useEngineStart } from '../../composables/useEngineStart'
import EngineStartNotice from '../../components/shared/EngineStartNotice.vue'
import LibraryPicker from '../../components/editor/LibraryPicker.vue'
import { useOrchestratorStore } from '../../stores/orchestrator'
import { useFormDraft } from '../../composables/useFormDraft'
import { stripChordSymbols } from '../../utils/abcChords'
import { resetRow, rowChanged } from '../../components/shared/params/types'
import type { ParamGroupSpec, ParamQuick, ParamSlider } from '../../components/shared/params/types'
import { defaultTitle } from '../../utils/songTitle'
import { useLyricsUnfold } from '../../composables/useLyricsUnfold'
import LyricsUnfoldButton from '../../components/shared/LyricsUnfoldButton.vue'
import LyricsUnfoldSummary from '../../components/shared/LyricsUnfoldSummary.vue'
import FormModeToggle from '../../components/shared/FormModeToggle.vue'
import QualityRow from '../../components/shared/QualityRow.vue'
import { useFormMode } from '../../composables/useFormMode'

const store = useYue2Store()
const { t, tm } = useI18n()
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
}

function deletePreset(name: string) {
  presets.value = presets.value.filter((p) => p.name !== name)
  localStorage.setItem('yue2_presets', JSON.stringify(presets.value))
  if (selectedPresetName.value === name) selectedPresetName.value = ''
}

onMounted(loadPresets)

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
/** "Think the melody and chords through first" (the Melody panel, under "YuE2 makes it up"): the plan of a song
 *  YuE2 composes itself, full when on, none when off. */
const think = ref(false)
/** The plan set by hand in the manual tuning (the row "Plan"), or 'auto': the Melody panel's questions decide. */
const planManual = ref<'auto' | CotMode>('auto')
const precision = ref<'q8_0' | 'q4_0' | 'bf16'>('q8_0')
// ---- Instrumental: YuE2 loaded with the instrumental adapter. The lyrics field then holds the structure (section
// tags only), kept apart from the words, so switching back and forth loses neither; the plan is always "full". ----
const instrumental = ref(false)
const structure = ref('')
const { simple: simpleForm, toDetailed } = useFormMode()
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
const moreOpen = ref(false)
const moreBtn = ref<HTMLButtonElement | null>(null)
const morePanel = ref<HTMLElement | null>(null)
function toggleMore(): void {
  moreOpen.value = !moreOpen.value
  if (moreOpen.value) void nextTick(() => morePanel.value?.focus({ preventScroll: true }))
}
function closeMore(): void {
  moreOpen.value = false
  moreBtn.value?.focus({ preventScroll: true })
}
/** Brings a field's area into view: the lyrics fold back, and Settings open for anything not on the first level
 *  (in the detailed form: the simple one has no Settings). */
function showArea(area: FormArea): void {
  fold()
  if (area !== 'song') { toDetailed(); moreOpen.value = true }
}
// Settings opening from anywhere (showArea, a help fix) bring the whole form back first
watch(moreOpen, (open) => { if (open) fold() })
/** The header's button: unfolding closes Settings and the row's panels, so nothing hidden stays open. */
function onUnfold(): void {
  if (!unfolded.value) { moreOpen.value = false; melodyMenu.value = false; lengthMenu.value = false }
  toggleUnfold()
}
/** "Choose the length" under a short text: the Length panel, which is the detailed form's. */
function openLength(): void {
  fold()
  toDetailed()
  // after the row is shown again
  void nextTick(() => { lengthMenu.value = true })
}
/** The unfolded row's buttons: the form comes back and the focus goes to the field (the style's input, or the
 *  first button of the Melody / Length row). */
function foldTo(sel: string): void {
  fold()
  void nextTick(() => document.querySelector<HTMLElement>(sel)?.focus())
}
/** Something in Settings is not the usual: a dot on the button, so the closed panel hides no surprise. */
const moreChanged = computed(() => (planManual.value !== 'auto' && !continuing.value) || quality.value !== 'normal' || !randomSeed.value || [
    // the token limits a Length choice set belong to the first level

    ...Object.entries(semantic).filter(([k]) => songLength.value === null || (k !== 'min_tokens' && k !== 'max_tokens')).map(([, v]) => v),
    // the score's sampling is not sent without a plan to sample (cot off) or with a given score
    ...(plan.value !== 'off' && !scoreGiven.value ? Object.values(abcSampling) : []),
  ].some((v) => v != null && (v as unknown) !== ''))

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
watch(simpleForm, (on) => { if (on) { moreOpen.value = false; melodyMenu.value = false; lengthMenu.value = false } })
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
const PILL = 'inline-flex h-9 min-w-0 items-center gap-1.5 rounded-lg border border-border bg-panel-2 px-2.5 text-xs transition-colors hover:border-text-dim/60 focus-visible:outline-2 focus-visible:outline-accent1 disabled:opacity-40'
const melodyMenu = ref(false)
const lengthMenu = ref(false)
const melodyValue = computed(() => {
  if (planning.value) return t('yueGen.melody.writing')
  if (melodyWay.value === 'write') return `${t('yueGen.melody.yueNotes')}, ${barsText.value}`
  if (melodyWay.value === 'mine') return hasScore.value ? `${t('yueGen.melody.mine')}, ${barsText.value}` : t('yueGen.melody.mineDots')
  return t('yueGen.melody.byYue')
})
// the panel closed: a pending confirmation and the ways to the user's own notes over YuE2's go
watch(melodyMenu, (open) => { if (!open) { disarm(); ownSources.value = false } })
const lengthValue = computed(() => (songLength.value === 0 ? t('yueGen.length.auto') : songLength.value ? t('yueGen.length.minutes', { n: songLength.value }) : t('yueGen.length.own')))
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
const lengthHint = computed(() => (songLength.value === 0 ? t('yueGen.length.autoHint') : songLength.value ? t('yueGen.length.hint', { n: songLength.value }) : t('yueGen.length.ownHint')))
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
const helpStyleExamples = computed(() => (tm('yueGen.help.style.examples') as string[]).map((text) => ({ text })))
/** An example from the help goes into its field (undoable like the idea line), and the help closes. */
function useStyleExample(i: number) {
  const text = (tm('yueGen.help.style.examples') as string[])[i]
  if (text != null) store.requestInsertParams({ style: text }, { undoable: true })
  helpOpen.value = null
}
function useLyricsExample() {
  store.requestInsertParams({ lyrics: t('yueGen.help.lyrics.example') }, { undoable: true })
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
  // a fix the simple choices cannot show is shown where every value is in view
  if (FIX_TABS[id] === 'tuning' && PERF_ROWS.some((row) => perfActive(row) === null)) tuningMode.value = 'manual'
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

// ---- Manual tuning: every parameter in groups, the simple choices as each group's quick presets ----
const TUNING_MODE_KEY = 'remiqora_yue2_tuning_mode'
const readTuningMode = (): 'simple' | 'manual' => { try { return localStorage.getItem(TUNING_MODE_KEY) === 'manual' ? 'manual' : 'simple' } catch { return 'simple' } }
const tuningMode = ref<'simple' | 'manual'>(readTuningMode())
watch(tuningMode, (m) => { try { localStorage.setItem(TUNING_MODE_KEY, m) } catch { /* private window */ } })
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
    value: num(store[key]), def: perfDefault(target, key), ...(target === 'abc' ? ABC_SHAPES : SEMANTIC_SHAPES)[key],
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
      help: { topic: t('yueGen.help.cot.title'), open: () => { consoleOpen.value = false; helpOpen.value = 'cot' } },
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
        { kind: 'slider', id: 'steps', label: t('yueGen.manual.params.steps'), tech: 'num_inference_steps', value: num(numInferenceSteps.value), def: Number(YUE2_DEFAULTS.numInferenceSteps),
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
      quick: {
        options: LENGTHS.map((m) => ({ id: String(m), label: m === 0 ? t('yueGen.length.auto') : t('yueGen.length.minutes', { n: m }) })),
        active: songLength.value == null ? null : String(songLength.value),
        pick: (id) => setLength(Number(id)),
      },
      rows: ['min_tokens', 'max_tokens'].map((k) => samplingRow('semantic', k)),
    })
  if (plan.value !== 'off' && !scoreGiven.value && !continuing.value) groups.push({ ...g('score'), column: 1, quick: perfQuick('score'), rows: SAMPLING_FIELDS.map((f) => samplingRow('abc', f.key)) })
  return groups
})
const manualRows = computed(() => manualGroups.value.flatMap((x) => x.rows))
const manualChanged = computed(() => manualRows.value.filter(rowChanged).length)
// Reset puts back the tuning rows only: the Sound group (precision, steps, CFG) is the Quality choice of the Song tab
const tuningRows = computed(() => manualGroups.value.filter((g) => g.id !== 'sound').flatMap((x) => x.rows))
const tuningChanged = computed(() => tuningRows.value.filter(rowChanged).length)
function resetManual() {
  for (const r of tuningRows.value) resetRow(r)
}
/** The console: all the groups at once in a window, with what the request will carry. */
const consoleOpen = ref(false)
const requestLine = computed(() => {
  const o = buildOptions()
  const parts: { k: string; v: string; set: boolean }[] = [{ k: 'cot', v: plan.value, set: planManual.value !== 'auto' && !instrumental.value }, { k: 'precision', v: precision.value, set: precision.value !== qualityPresets.value.normal.precision }]
  for (const [k, v] of Object.entries(o)) if (!['style', 'cot', 'abc'].includes(k)) parts.push({ k, v: String(v), set: true })
  if (o.abc) parts.push({ k: 'abc', v: t('yueGen.manual.abcGiven'), set: false })
  parts.push({ k: 'seed', v: randomSeed.value ? t('yueGen.manual.seedRandom') : String(seed.value), set: false })
  return parts
})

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
const submitLabel = computed(() => createLabel(t('yueGen.submit')))
const statusLine = computed(() => planStatus.value || (notesReady.value ? t('yueGen.melody.writtenStatus', { button: submitLabel.value }) : '') || coverStatus.value)
/** Stopped: Create starts the engine, and the line under the button says what that costs. */
const engineStopped = computed(() => (useOrchestratorStore().statuses.yue2?.status ?? 'stopped') === 'stopped')

// ---- "Write the notes": the planner alone (stop_after abc), its score lands in the form as a given score ----
const planning = ref(false)
const planStatus = ref('')
/** "Notes ready, press Create": a flag, not a text, since the button's label it names can change meanwhile. */
const notesReady = ref(false)
const planError = ref('')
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
    await api.ensureLoaded(spec, instrumental.value ? await api.instrumentalSessionOptions(precision.value) : api.precisionSessionOptions(precision.value))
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
    planError.value = err instanceof Error ? err.message : String(err)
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
  if (songLength.value !== 0 || secondsPerLine.value == null) return { text: t('yueGen.lines', { n }), hint: '' }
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
  if (f.sel !== '#yue-lyrics') showArea(f.tab)
  // a tuning row is only there in the manual mode
  if (f.tab === 'tuning' && f.sel.startsWith('[data-group')) tuningMode.value = 'manual'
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
</script>

<template>
  <div class="lg:flex lg:min-h-0 lg:flex-1 lg:flex-col">
    <div class="flex flex-col rounded-xl border border-border bg-panel lg:min-h-0 lg:flex-1">
      <!-- What is made, a song with vocals or an instrumental (YuE2 with the instrumental adapter, from the Models page);
           at the right the form's mode, and in the detailed form Settings and the presets, as icons so the row stays one -->
      <!-- out of sight while the lyrics are unfolded over the whole form -->
      <div v-show="!unfolded" class="flex shrink-0 flex-wrap items-center gap-x-2 gap-y-1.5 border-b border-border px-3 py-2.5">
        <div v-roving class="inline-flex overflow-hidden rounded-lg border border-border text-xs" role="radiogroup" :aria-label="t('yueGen.instrumental.label')">
          <!-- without the adapter the choice still answers: it says where the adapter comes from -->
          <button
            v-for="on in [false, true]" :key="String(on)" type="button" role="radio" :aria-checked="instrumental === on"
            class="px-3 py-1.5 transition-colors" :class="instrumental === on ? 'bg-accent1/20 font-medium text-text' : 'text-text-dim hover:bg-panel-2 hover:text-text'"
            @click="setInstrumental(on)"
          >{{ on ? t('yueGen.instrumental.instrumental') : t('yueGen.instrumental.vocals') }}</button>
        </div>
        <div class="ms-auto flex items-center gap-1">
          <template v-if="!simpleForm">
            <button
              ref="moreBtn" type="button" class="relative inline-flex h-[1.875rem] w-[1.875rem] items-center justify-center rounded-lg border text-xs transition-colors focus-visible:outline-2 focus-visible:outline-accent1"
              :class="moreOpen ? 'border-accent1/60 bg-accent1/10 text-text' : 'border-border text-text-dim hover:text-text'" :aria-expanded="moreOpen" aria-controls="yue-more" :title="t('yueGen.more')"
              :aria-label="moreChanged ? `${t('yueGen.more')}, ${t('yueGen.tabs.changed')}` : t('yueGen.more')" @click="toggleMore"
            >
              <SlidersIcon class="h-3.5 w-3.5 shrink-0" />
              <span v-if="moreChanged" class="absolute -end-0.5 -top-0.5 h-1.5 w-1.5 rounded-full bg-accent2" aria-hidden="true"></span>
            </button>
            <PresetMenu
              compact :presets="presets" :selected="selectedPresetName"
              @apply="(name) => { selectedPresetName = name; applyPreset(name) }" @save="(name) => { newPresetName = name; saveCurrentPreset() }" @remove="deletePreset"
            />
          </template>
          <FormModeToggle />
        </div>
        <p v-if="modeNote === 'missing'" class="basis-full text-xs text-text-dim" role="status">{{ t('yueGen.instrumental.notInstalled') }} <router-link to="/models" class="text-accent1-text underline-offset-2 hover:underline">{{ t('yueGen.instrumental.link') }}</router-link></p>
        <p v-else-if="modeNote === 'reload'" class="basis-full text-xs text-text-dim" role="status">{{ t('yueGen.instrumental.reloadNote') }}</p>
      </div>
      <!-- "Continue the song": which take Create continues, how much it adds, and the way back to a normal take -->
      <div v-if="continuing" class="flex shrink-0 flex-wrap items-center gap-x-3 gap-y-1.5 border-b border-border px-4 py-2 text-xs">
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
      <div class="relative flex min-h-0 flex-1 flex-col">
      <!-- The song itself. The words take the height that is left; the style and one row of choices sit under them.
           It scrolls only when the window is too low for all three -->
      <div id="yue-panel-song" class="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto p-4">
        <div class="flex flex-col gap-1.5 lg:min-h-48 lg:flex-1">
          <div class="flex items-center gap-2">
            <label for="yue-lyrics" class="shrink-0 text-[13px] font-medium text-text">{{ instrumental ? t('yueGen.instrumental.structure') : t('aceGen.lyricsLabel') }}</label>
            <!-- how the estimate was made: on hover, and read with the field (the hidden text below) -->
            <span class="ms-auto min-w-0 truncate text-xs tabular-nums text-text-dim" :title="lyricsInfo.hint || lyricsInfo.text || undefined">{{ lyricsInfo.text }}</span>
            <div v-roving class="inline-flex shrink-0 overflow-hidden rounded-md border border-border text-xs" role="radiogroup" :aria-label="t('yueGen.sheet.view')">
              <button
                v-for="v in (['blocks', 'text'] as const)" :key="v" type="button" role="radio" :aria-checked="lyricsView === v"
                class="px-2 py-0.5 transition-colors" :class="lyricsView === v ? 'bg-accent1/20 font-medium text-text' : 'text-text-dim hover:text-text'"
                @click="lyricsView = v"
              >{{ t(`yueGen.sheet.${v}`) }}</button>
            </div>
            <!-- the words over the whole form column, and back (lg up) -->
            <LyricsUnfoldButton :unfolded="unfolded" controls="yue-panel-song" @toggle="onUnfold" />
            <HelpIconButton v-if="!instrumental" :topic="t('aceGen.lyricsLabel')" @click="helpOpen = 'lyrics'" />
          </div>
          <LyricsSheet
            v-model="fieldText" :view="lyricsView" input-id="yue-lyrics" :instrumental="instrumental" :flash="flash.lyrics" :line="lyricWant"
            :placeholder="instrumental ? STRUCTURE_PLACEHOLDER : t('aceGen.lyricsPlaceholder')"
            :describedby="instrumental ? 'yue-structure-hint' : lyricsInfo.hint ? 'yue-lyrics-hint' : undefined"
          />
          <p v-if="instrumental" id="yue-structure-hint" class="text-xs text-text-dim">{{ t('yueGen.instrumental.structureHint') }}</p>
          <p v-else-if="lyricsInfo.hint" id="yue-lyrics-hint" class="sr-only">{{ lyricsInfo.hint }}</p>
          <!-- Length "Auto" and a text for a short song: one quiet line, and the way to the length -->
          <p v-if="shortSongNote" class="flex flex-wrap items-center gap-x-1.5 text-xs text-status-queued">
            <span>{{ shortSongNote }}</span>
            <button
              type="button" class="-my-1 inline-flex min-h-6 items-center rounded-md px-1 text-accent1-text underline-offset-2 hover:underline focus-visible:outline-2 focus-visible:outline-accent1"
              @click="openLength"
            >{{ t('yueGen.shortSongLength') }}</button>
          </p>
        </div>

        <div v-show="!unfolded" class="shrink-0 space-y-1.5">
          <div class="flex items-center gap-2">
            <label id="yue-style-label" for="yue-style" class="shrink-0 text-[13px] font-medium text-text">{{ t('aceGen.styleLabel') }}</label>
            <!-- a short word of advice, the whole of it on hover and read with the field -->
            <span class="ms-auto min-w-0 truncate text-xs text-text-dim" :title="t('yueGen.styleHintFull')" aria-hidden="true">{{ t('yueGen.styleHint') }}</span>
            <HelpIconButton :topic="t('aceGen.styleLabel')" @click="helpOpen = 'style'" />
          </div>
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
        </div>

        <!-- the simple form: the notes, when it holds some, and the quality step; the plan is always the full one, so
             there is no row for it -->
        <div v-if="simpleForm" v-show="!unfolded" class="shrink-0 space-y-3">
          <NotesDriftNote v-if="lyricsDrift" @aside="setNotesAside" @keep="keepNotesForLyrics" />
          <!-- the form's notes, sung or set aside, as ONE row (the same words as ACE Music's form): the quick way between
               the two (never a delete: that is the detailed form's and Notes', undoable). One button for both, so the
               focus stays on it -->
          <div v-if="notesRow" class="flex items-center gap-2 rounded-lg border border-border bg-panel-2/50 px-3 py-2 text-xs" role="group" :aria-label="t('yueGen.melody.label')">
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
          <QualityRow
            id="yue-quality" :options="simpleQuality.options" :value="simpleQuality.value" :hint="qualityHint"
            @pick="(q) => setQuality(q as Quality)" @normal="setQuality('normal')"
          />
        </div>

        <!-- whose melody the song gets and how long it is: two buttons that say the choice, each opens a panel above -->
        <!-- unfolded lyrics and the simple form hide the two buttons; the status and error lines under them stay -->
        <div v-if="!continuing" v-show="(!unfolded && !simpleForm) || statusLine || coverError || planError" class="shrink-0 space-y-2">
          <div v-show="!unfolded && !simpleForm" id="yue-choices" class="relative flex flex-wrap gap-2">
            <PopMenu
              v-if="!instrumental" v-model:open="melodyMenu" :label="t('yueGen.melody.label')" :button-label="`${t('yueGen.melody.label')}: ${melodyValue}`"
              :button-class="[PILL, 'flex-1', byNotes && 'border-status-done/50']"
            >
              <template #button>
                <span v-if="planning" class="mx-0.5 h-3 w-3 shrink-0 animate-spin rounded-full border-[1.5px] border-accent1/30 border-t-accent1 motion-reduce:animate-none" aria-hidden="true"></span>
                <PianoKeysIcon v-else class="h-4 w-4 shrink-0" :class="byNotes ? 'text-status-done' : 'text-text-dim'" />
                <span id="yue-melody-label" class="text-text-dim">{{ t('yueGen.melody.label') }}</span>
                <span class="min-w-0 truncate font-semibold text-text">{{ melodyValue }}</span>
                <span v-if="staleNotes" class="h-1.5 w-1.5 shrink-0 rounded-full bg-status-queued" aria-hidden="true"></span>
                <ChevronIcon class="ms-auto h-3.5 w-3.5 shrink-0 text-text-dim" />
              </template>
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
                    <i18n-t keypath="notesAside.panelKept" tag="span"><template #bars><b class="font-medium tabular-nums text-text">{{ barsText }}</b></template></i18n-t>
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
            </PopMenu>
            <PopMenu v-model:open="lengthMenu" :label="t('yueGen.length.label')" :button-label="`${t('yueGen.length.label')}: ${lengthValue}`" :button-class="[PILL, instrumental && 'flex-1']">
              <template #button>
                <ClockIcon class="h-4 w-4 shrink-0 text-text-dim" />
                <span class="text-text-dim">{{ t('yueGen.length.label') }}</span>
                <span class="min-w-0 truncate font-semibold tabular-nums text-text">{{ lengthValue }}</span>
                <ChevronIcon class="ms-auto h-3.5 w-3.5 shrink-0 text-text-dim" />
              </template>
              <div v-roving class="grid grid-cols-7 overflow-hidden rounded-lg border border-border text-xs" role="radiogroup" :aria-label="t('yueGen.length.label')">
                <button
                  v-for="m in LENGTHS" :key="m" type="button" role="radio" :aria-checked="songLength === m"
                  class="px-1 py-2 tabular-nums transition-colors" :class="songLength === m ? 'bg-accent1/20 font-medium text-text' : 'text-text-dim hover:bg-panel-2 hover:text-text'"
                  @click="setLength(m)"
                >{{ m === 0 ? t('yueGen.length.auto') : t('yueGen.length.minutes', { n: m }) }}</button>
              </div>
              <p class="px-1 pt-2 text-xs text-text-dim">{{ lengthHint }}</p>
            </PopMenu>
          </div>
          <!-- the words changed a lot while the song is sung to the notes: said here, not only inside the Melody panel -->
          <NotesDriftNote v-if="lyricsDrift && !simpleForm" v-show="!unfolded" @aside="setNotesAside" @keep="keepNotesForLyrics" />
          <!-- the words and the style both changed: the notes were set aside by themselves, and the way back -->
          <NotesAsideNote v-if="asideChanged && !simpleForm" v-show="!unfolded" @sing="singTheNotes" />
          <!-- "From a song" and "YuE2 writes, I fix" at work, then "Notes ready"; they are asked for in the workspace too -->
          <p v-if="statusLine" class="text-xs text-text-dim" role="status">{{ statusLine }}</p>
          <p v-if="coverError || planError" class="rounded-lg bg-status-failed/10 p-2 text-xs text-status-failed">{{ planError || coverError }}</p>
        </div>
        <!-- "From a song...": the workspace asks for it too -->
        <input ref="songFile" type="file" accept="audio/*" class="hidden" @change="onSongPicked" />
      </div>

      <!-- Settings: what a song does not need to be made. The panel drops from the header over the words and scrolls
           inside itself; the form keeps its height, Create stays in reach -->
      <div v-show="moreOpen" class="absolute inset-0 z-30 bg-bg/60" aria-hidden="true" @click="moreOpen = false"></div>
      <div
        v-show="moreOpen" id="yue-more" ref="morePanel" role="dialog" :aria-label="t('yueGen.more')" tabindex="-1"
        class="absolute inset-x-0 top-0 z-30 flex max-h-full flex-col rounded-b-xl border-b border-text-dim/25 bg-panel shadow-2xl outline-none" @keydown.esc.stop="closeMore"
      >
        <div class="flex shrink-0 items-center gap-2 px-4 pb-2 pt-3">
          <p class="text-sm font-semibold text-text">{{ t('yueGen.more') }}</p>
          <button
            type="button" class="ms-auto flex h-7 w-7 items-center justify-center rounded text-text-dim hover:bg-panel-2 hover:text-text focus-visible:outline-2 focus-visible:outline-accent1"
            :title="t('common.close')" :aria-label="t('common.close')" @click="closeMore"
          ><svg viewBox="0 0 24 24" class="h-4 w-4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" /></svg></button>
        </div>
        <div class="min-h-0 flex-1 space-y-4 overflow-y-auto px-4 pb-4 pt-1">
          <div class="space-y-1.5">
            <label class="text-[13px] font-medium text-text">{{ t('yueGen.qualityLabel') }}</label>
            <div class="grid overflow-hidden rounded-lg border border-border text-xs" :class="qualityOptions.length === 4 ? 'grid-cols-4' : 'grid-cols-3'" v-roving role="radiogroup" :aria-label="t('yueGen.qualityLabel')">
              <button
                v-for="q in qualityOptions" :key="q" type="button" role="radio" :aria-checked="quality === q"
                class="px-2 py-2 transition-colors" :class="quality === q ? 'bg-accent1/20 font-medium text-text' : 'text-text-dim hover:bg-panel-2 hover:text-text'"
                @click="setQuality(q)"
              >{{ t(`yueGen.qualityNames.${q}`) }}</button>
            </div>
            <p class="text-xs text-text-dim">{{ qualityHint }}</p>
            <div v-if="quality === 'own'" class="grid grid-cols-3 gap-2 rounded-lg border border-border bg-panel-2/40 p-2.5">
              <div>
                <label for="yue-precision" class="text-xs font-medium text-text">{{ t('yueGen.precisionLabel') }}</label>
                <select id="yue-precision" v-model="precision" class="w-full rounded-lg border border-border bg-panel-2 p-2 text-sm text-text">
                  <option v-for="p in precisions" :key="p" :value="p">{{ p }}</option>
                </select>
              </div>
              <div>
                <label for="yue-steps" class="text-xs font-medium text-text">{{ t('aceGen.inferenceSteps') }}</label>
                <input id="yue-steps" v-model.number="numInferenceSteps" type="number" :step="STEPS_FIELD.step" :min="STEPS_FIELD.min" :title="rangeLabel(STEPS_FIELD)" class="w-full rounded-lg border border-border bg-panel-2 p-2 text-sm text-text" :placeholder="YUE2_DEFAULTS.numInferenceSteps" />
              </div>
              <div>
                <label for="yue-cfg" class="text-xs font-medium text-text">{{ t('yueGen.cfgScale') }}</label>
                <input id="yue-cfg" v-model.number="cfgScale" type="number" :step="CFG_FIELD.step" :min="CFG_FIELD.min" :max="CFG_FIELD.max" :title="rangeLabel(CFG_FIELD)" class="w-full rounded-lg border border-border bg-panel-2 p-2 text-sm text-text" :placeholder="YUE2_DEFAULTS.cfgScale[plan]" />
              </div>
            </div>
          </div>

          <MakeCoverOption />

          <div class="flex flex-wrap items-center gap-x-2 gap-y-1.5 text-xs">
            <div class="flex items-center gap-1.5">
              <label for="yue-seed" class="text-text-dim">{{ t('aceGen.seed') }}</label>
              <input id="yue-seed" v-model.number="seed" type="number" min="0" max="2147483647" step="1" :disabled="randomSeed" class="w-28 rounded-lg border border-border bg-panel-2 px-2 py-1.5 text-xs tabular-nums text-text disabled:opacity-40" />
              <button
                type="button" class="min-h-6 min-w-6 rounded-lg border px-2 py-1.5" :class="randomSeed ? 'border-accent1/60 bg-accent1/15 text-text' : 'border-border text-text-dim hover:text-text'"
                :aria-pressed="randomSeed" :title="t('yueGen.randomSeed')" :aria-label="t('yueGen.randomSeed')" @click="randomSeed = !randomSeed"
              >🎲</button>
            </div>
          </div>

          <label v-if="unloadShown" class="flex items-center gap-2 text-xs text-text-dim">
            <input v-model="unloadSheetSage" type="checkbox" class="rounded border-border" />
            {{ t('yueGen.unloadSheetSage') }}
          </label>

          <div id="yue-panel-tuning" class="space-y-3">
            <p class="text-[13px] font-medium text-text">{{ t('yueGen.tuningTitle') }}</p>
            <div class="flex flex-wrap items-center gap-2">
              <div v-roving class="inline-flex overflow-hidden rounded-lg border border-border text-xs" role="radiogroup" :aria-label="t('yueGen.tuningTitle')">
                <button
                  v-for="m in (['simple', 'manual'] as const)" :key="m" type="button" role="radio" :aria-checked="tuningMode === m"
                  class="px-3 py-1.5 transition-colors" :class="tuningMode === m ? 'bg-accent1/20 font-medium text-text' : 'text-text-dim hover:bg-panel-2 hover:text-text'"
                  @click="tuningMode = m"
                >{{ t(`yueGen.manual.${m}`) }}</button>
              </div>
              <HelpIconButton :topic="t('yueGen.tuningTitle')" @click="helpOpen = 'advanced'" />
              <!-- Reset in Simple too: a help fix (a cut-off song's max tokens) changes rows Simple does not show -->
              <span class="ms-auto text-xs text-text-dim">{{ t('yueGen.manual.changed', { n: tuningChanged, total: tuningRows.length }) }}</span>
              <button type="button" class="min-h-6 rounded-lg border border-border px-2 py-1 text-xs text-text-dim hover:text-text disabled:opacity-40" :disabled="!tuningChanged" @click="resetManual">{{ t('yueGen.manual.reset') }}</button>
              <button type="button" class="min-h-6 min-w-6 rounded-lg border border-border px-2 py-1 text-xs text-text-dim hover:text-text" :title="t('yueGen.manual.console')" :aria-label="t('yueGen.manual.console')" @click="consoleOpen = true"><span aria-hidden="true">⤢</span></button>
            </div>
            <div v-if="tuningMode === 'simple'" class="space-y-3">
              <div v-for="row in PERF_ROWS" v-show="row.target !== 'abc' || (plan !== 'off' && !scoreGiven && !continuing)" :key="row.id" class="space-y-1">
                <div class="flex flex-wrap items-center justify-between gap-2">
                  <span class="text-[13px] font-medium text-text">{{ t(`yueGen.perf.${row.id}.label`) }}</span>
                  <div v-roving class="inline-flex overflow-hidden rounded-lg border border-border text-xs" role="radiogroup" :aria-label="t(`yueGen.perf.${row.id}.label`)">
                    <button
                      v-for="o in row.options" :key="o.id" type="button" role="radio" :aria-checked="perfActive(row) === o.id"
                      class="px-2.5 py-1.5 transition-colors" :class="perfActive(row) === o.id ? 'bg-accent1/20 font-medium text-text' : 'text-text-dim hover:bg-panel-2 hover:text-text'"
                      @click="perfSet(row, o)"
                    >{{ t(`yueGen.perf.${row.id}.options.${o.id}`) }}</button>
                  </div>
                </div>
                <p class="text-xs text-text-dim">{{ t(`yueGen.perf.${row.id}.hint`) }}<template v-if="perfActive(row) === null">{{ ' ' + t('yueGen.perf.manualNow') }}</template></p>
              </div>
            </div>
            <ParamGroups v-else :groups="manualGroups" />
            <p v-if="scoreGiven && plan !== 'off'" class="text-xs text-text-dim">{{ t('yueGen.scoreGivenNote') }}</p>
          </div>
        </div>
      </div>
      </div>

      <!-- Always in view: how many takes, and Create, in one row -->
      <!-- on a phone it sticks to the bottom of the screen with a solid background, so Create is always in reach -->
      <div class="sticky bottom-0 z-10 shrink-0 space-y-2.5 rounded-b-xl border-t border-border bg-panel-2 px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 lg:static lg:bg-panel-2/60">
        <p v-if="formError" :id="ERROR_ID" role="alert" class="rounded-lg bg-status-failed/10 p-2 text-xs text-status-failed">{{ formError }}</p>
        <div class="flex flex-wrap items-center gap-x-3 gap-y-2">
          <!-- lyrics unfolded: the style and the hidden choices as one thin line left of Create (the takes' count shows
               on the button as "× n"); each folds the form back onto its field -->
          <LyricsUnfoldSummary
            v-if="unfolded" :style-text="style" :summary="choicesSummary.text" :summary-label="choicesSummary.label"
            @style="foldTo('#yue-style')" @summary="foldTo(simpleForm ? '#yue-quality [aria-checked=true]' : '#yue-choices button[aria-expanded]')"
          >
            <template #icon>
              <ClockIcon v-if="instrumental" class="h-3.5 w-3.5 shrink-0 text-text-dim" />
              <PianoKeysIcon v-else class="h-3.5 w-3.5 shrink-0" :class="byNotes ? 'text-status-done' : 'text-text-dim'" />
            </template>
          </LyricsUnfoldSummary>
          <div v-else class="flex items-center gap-2 text-xs">
            <span class="text-text-dim">{{ t('yueGen.takes') }}</span>
            <div v-roving class="inline-flex overflow-hidden rounded-lg border border-border" role="radiogroup" :aria-label="t('yueGen.takes')">
              <button
                v-for="n in [1, 2, 3, 4] as const" :key="n" type="button" role="radio" :aria-checked="batchSize === n"
                class="min-w-8 px-2 py-1.5 tabular-nums" :class="batchSize === n ? 'bg-accent1/20 font-medium text-text' : 'text-text-dim hover:bg-panel-2'"
                @click="batchSize = n"
              >{{ n }}</button>
            </div>
          </div>
          <!-- beside the takes while it fits; a longer name ("Start YuE2-3B and create") takes the next row whole -->
          <!-- the one Create; beside the unfolded row it keeps to its own width -->
          <button type="button" class="accent-gradient min-w-0 rounded-lg py-2.5 text-sm font-semibold text-white disabled:opacity-50" :class="unfolded ? 'flex-none px-4' : 'flex-auto px-3'" :disabled="submitting" @click="submit">
            {{ submitting ? t('yueGen.submitting') : submitLabel }}<span v-if="!submitting && batchSize > 1" class="ms-1.5 font-normal">× {{ batchSize }}</span>
          </button>
          <!-- after Create: how many takes wait, as a link to the session list (visible on a phone, where the list is below) -->
          <p v-if="justCreated && queuedTakes" role="status" class="shrink-0 text-xs lg:sr-only">
            <a href="#create-session" class="inline-flex min-h-6 items-center text-accent1 underline" @click.prevent="toSession">{{ t('yueGen.queued', { n: queuedTakes }) }}</a>
          </p>
        </div>
        <!-- sung to the form's notes: whose and how long, in one dim line (nothing when they are not sung) -->
        <NotesSungLine v-if="byNotes" />
        <!-- stopped: Create starts the engine; what that costs, in one dim line -->
        <EngineStartNotice v-if="engineStopped" model-id="yue2" line />
      </div>
    </div>

    <!-- "From a song": a library track as the melody's source (opened from the Melody panel or the Notes workspace) -->
    <LibraryPicker v-if="libraryOpen" mode="pick" @pick="onLibraryPick" @close="libraryOpen = false" />

    <ParamConsole
      :open="consoleOpen" :title="t('yueGen.manual.consoleTitle')" :groups="manualGroups" :changed="manualChanged" :total="manualRows.length"
      :request="requestLine" :note="t('yueGen.manual.sendsRest')" @close="consoleOpen = false" @reset="resetManual"
    />

    <!-- The help windows, in the editor guide's look (HelpBody, HelpSection, HelpTable) -->
    <HelpModal :open="helpOpen === 'style'" :title="t('yueGen.help.style.title')" wide @close="helpOpen = null">
      <HelpBody :lead="t('yueGen.help.style.intro')">
        <HelpTable
          :columns="[{ key: 'dim', label: t('yueGen.help.style.dimHeader'), nowrap: true }, { key: 'examples', label: t('yueGen.help.style.examplesHeader') }]"
          :rows="tm('yueGen.help.style.rows') as { dim: string; examples: string }[]"
        />
        <HelpSection :title="t('yueGen.help.style.tipsTitle')" tone="tips">
          <HelpList :items="tm('yueGen.help.style.tips') as string[]" />
        </HelpSection>
        <HelpSection :title="t('yueGen.help.style.examplesTitle')">
          <HelpExamples :items="helpStyleExamples" mono pickable @pick="useStyleExample" />
        </HelpSection>
      </HelpBody>
    </HelpModal>
    <HelpModal :open="helpOpen === 'lyrics'" :title="t('yueGen.help.lyrics.title')" wide @close="helpOpen = null">
      <!-- what the person sees first: the words and the section buttons; the tags of the "Text" view after them -->
      <HelpBody :lead="t('yueGen.help.lyrics.intro')">
        <HelpSection :title="t('yueGen.help.lyrics.sectionsTitle')">
          <HelpList :items="tm('yueGen.help.lyrics.sections') as string[]" />
        </HelpSection>
        <HelpSection :title="t('yueGen.help.lyrics.textTitle')" :intro="t('yueGen.help.lyrics.textIntro')">
          <HelpTable
            :columns="[{ key: 'tag', label: t('yueGen.help.lyrics.tagHeader'), mono: true, nowrap: true }, { key: 'purpose', label: t('yueGen.help.lyrics.purposeHeader') }]"
            :rows="tm('yueGen.help.lyrics.rows') as { tag: string; purpose: string }[]"
          />
        </HelpSection>
        <HelpSection :title="t('yueGen.help.lyrics.tipsTitle')" tone="tips">
          <HelpList :items="tm('yueGen.help.lyrics.tips') as string[]" />
        </HelpSection>
        <HelpSection :title="t('yueGen.help.lyrics.exampleTitle')">
          <HelpExamples :items="[{ text: t('yueGen.help.lyrics.example') }]" mono pickable @pick="useLyricsExample" />
        </HelpSection>
      </HelpBody>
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
