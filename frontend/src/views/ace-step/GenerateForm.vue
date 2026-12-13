<script setup lang="ts">
import KeyScalePicker from '../../components/shared/KeyScalePicker.vue'
import { aceKeyScale, formatKeyScale, normalizeKeyScale, parseKeyScale, withScaleHint } from '../../utils/keyScale'
import { withMetaHints } from '../../utils/aceHints'
import { computed, nextTick, onBeforeUnmount, onMounted, reactive, ref, watch, watchEffect } from 'vue'
import { defaultTitle } from '../../utils/songTitle'
import { useI18n } from 'vue-i18n'
import { useAceStepStore } from '../../stores/aceStep'
import { useSystemStore } from '../../stores/system'
import type { GenerateMusicRequest } from '../../api/aceStep'
import type { JobLora } from '../../api/jobs'
import { useLoraRegistry } from '../../composables/useLoraRegistry'
import ChipGroup from '../../components/shared/ChipGroup.vue'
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
import ParamGroups from '../../components/shared/params/ParamGroups.vue'
import SimpleChoices from '../../components/shared/params/SimpleChoices.vue'
import type { SimpleChoice } from '../../components/shared/params/SimpleChoices.vue'
import ParamConsole from '../../components/shared/params/ParamConsole.vue'
import PresetMenu from '../../components/shared/PresetMenu.vue'
import { useEngineStart } from '../../composables/useEngineStart'
import { changedParts, resetRow, rowChanged } from '../../components/shared/params/types'
import type { ParamGroupSpec } from '../../components/shared/params/types'
import SlidersIcon from '../../components/shared/icons/SlidersIcon.vue'
import ClockIcon from '../../components/shared/icons/ClockIcon.vue'
import ChevronIcon from '../../components/shared/icons/ChevronIcon.vue'
import WaveIcon from '../../components/shared/icons/WaveIcon.vue'
import GearIcon from '../../components/shared/icons/GearIcon.vue'
import PopMenu from '../../components/shared/PopMenu.vue'
import EngineStartNotice from '../../components/shared/EngineStartNotice.vue'
import LyricsSheet from '../yue2/LyricsSheet.vue'
import { useOrchestratorStore } from '../../stores/orchestrator'
import { aceVocalLanguage, ACE_VOCAL_LANGUAGES, guessVocalLanguage, vocalLanguageLabel } from '../../utils/vocalLanguages'
import { useEnginesStore } from '../../stores/engines'
import { useFormDraft } from '../../composables/useFormDraft'
import LibraryPicker from '../../components/editor/LibraryPicker.vue'
import { useRouter } from 'vue-router'
import { useLyricsUnfold } from '../../composables/useLyricsUnfold'
import LyricsUnfoldButton from '../../components/shared/LyricsUnfoldButton.vue'
import LyricsUnfoldSummary from '../../components/shared/LyricsUnfoldSummary.vue'
import FormModeToggle from '../../components/shared/FormModeToggle.vue'
import QualityRow from '../../components/shared/QualityRow.vue'
import LengthRow from '../../components/shared/LengthRow.vue'
import { useFormMode } from '../../composables/useFormMode'
import SparklesIcon from '../../components/shared/icons/SparklesIcon.vue'
import { PromptCancelled } from '../../api/assistant'
import type { WriteProgress } from '../../api/assistant'
import { useIdeaStore } from '../../stores/idea'
import { assistantIsReady, writeIntoForm } from '../create/assistantWrite'

const store = useAceStepStore()
/** The lyrics unfolded over the whole form column (lg up, in memory only). Whatever brings a hidden field into view
 *  folds them back first. */
const { unfolded, toggle: toggleUnfold, fold } = useLyricsUnfold('ace_step')
const { t, tm } = useI18n()
const { loras, add: addLora, remove: removeLora } = useLoraRegistry()

type Mode = 'simple' | 'custom'
type TaskType = 'cover' | 'repaint' | 'extract' | 'lego' | 'complete'

interface AcePreset {
  name: string
  mode: Mode
  simpleQuery: string
  customPrompt: string
  instrumental: boolean
  customLyrics: string
  duration: number
  audioFormat: 'mp3' | 'wav' | 'flac'
  bpm: number | null
  keyScale: string
  timeSignature: string
  vocalLanguage: string
  inferenceSteps: number | null
  guidanceScale: number | null
  selectedModel: string
  // added later: presets saved before have none of these and keep the current values
  adv?: Partial<AdvState>
  loraPath?: string
  loraScale?: number
}

const presets = ref<AcePreset[]>([])
const selectedPresetName = ref('')
const newPresetName = ref('')
const showPresetInput = ref(false)

function loadPresets() {
  try {
    const raw = localStorage.getItem('acestep_presets')
    if (raw) presets.value = JSON.parse(raw)
  } catch {}
}

function saveCurrentPreset() {
  const name = newPresetName.value.trim()
  if (!name) return
  const preset: AcePreset = {
    name,
    mode: mode.value,
    simpleQuery: simpleQuery.value,
    customPrompt: customPrompt.value,
    instrumental: instrumental.value,
    customLyrics: customLyrics.value,
    duration: duration.value,
    audioFormat: audioFormat.value,
    bpm: bpm.value,
    keyScale: keyScale.value,
    timeSignature: timeSignature.value,
    vocalLanguage: vocalLanguage.value,
    inferenceSteps: inferenceSteps.value,
    guidanceScale: guidanceScale.value,
    selectedModel: selectedModel.value,
    adv: { ...adv },
    loraPath: selectedLoraPath.value,
    loraScale: loraScaleVal.value,
  }
  const idx = presets.value.findIndex((p) => p.name === preset.name)
  if (idx !== -1) presets.value[idx] = preset
  else presets.value.push(preset)
  localStorage.setItem('acestep_presets', JSON.stringify(presets.value))
  selectedPresetName.value = name
  newPresetName.value = ''
  showPresetInput.value = false
}

/**
 * A preset goes in as an undoable insert (the idea line's path): the fields it changes flash and "Put back" can
 * restore what it overwrote. Its empty texts are left out, so a settings-only preset keeps what is typed.
 */
function applyPreset(name: string) {
  const p = presets.value.find((x) => x.name === name)
  if (!p) return
  const params: Record<string, any> = {
    mode: p.mode === 'custom' ? 'custom' : 'simple',
    instrumental: !!p.instrumental,
    audio_format: p.audioFormat || undefined,
    key_scale: p.keyScale ?? '',
    time_signature: p.timeSignature ?? '',
    vocal_language: p.vocalLanguage || '',
  }
  if (p.simpleQuery) params.simpleQuery = p.simpleQuery
  if (p.customPrompt) params.customPrompt = p.customPrompt
  if (p.customLyrics) params.lyrics = p.customLyrics
  if (p.duration) params.duration = p.duration
  // a preset without these leaves them to the engine (as it did before): reset, not kept
  const reset: string[] = []
  if (p.bpm != null) params.bpm = p.bpm; else reset.push('bpm')
  if (p.inferenceSteps != null) params.inference_steps = p.inferenceSteps; else reset.push('inference_steps')
  if (p.guidanceScale != null) params.guidance_scale = p.guidanceScale; else reset.push('guidance_scale')
  if (reset.length) params.reset = reset
  if (p.selectedModel) params.model = p.selectedModel
  if (p.adv) params.adv = p.adv
  if (p.loraPath != null || typeof p.loraScale === 'number') params.lora = { path: p.loraPath, scale: p.loraScale }
  if (params.audio_format === undefined) delete params.audio_format
  store.requestInsertParams(params, { undoable: true })
}

function deletePreset(name: string) {
  presets.value = presets.value.filter((p) => p.name !== name)
  localStorage.setItem('acestep_presets', JSON.stringify(presets.value))
  if (selectedPresetName.value === name) selectedPresetName.value = ''
}

onMounted(loadPresets)

// Parameters put here from elsewhere (a card's reuse, "From an idea"). Applied on a change and on mount too: when
// they are sent while the engine is stopped, this form only appears once it runs, and they wait in the store.
// Fields lit up for a moment after an idea insert or its undo (the class is `idea-flash`).
const flash = reactive<Record<string, boolean>>({})
const flashTimers: Record<string, ReturnType<typeof setTimeout>> = {}
async function flashFields(keys: string[]) {
  for (const k of keys) flash[k] = false
  await nextTick() // after the mode switch rendered the field, and so the class restarts the animation
  for (const k of keys) {
    flash[k] = true
    clearTimeout(flashTimers[k])
    flashTimers[k] = setTimeout(() => { flash[k] = false }, 1600)
  }
}

/** The current values of the fields `params` will change, in the vocabulary applyInsert reads. */
function snapshotFor(params: Record<string, any>): Record<string, any> {
  const snap: Record<string, any> = {}
  const reset: string[] = []
  // a field the insert sets or resets to the engine's default: either way its value now goes into the snapshot
  const hits = (k: string): boolean => params[k] != null || (Array.isArray(params.reset) && params.reset.includes(k))
  if (params.prompt || params.query || params.mode != null) {
    // a prompt switches to the custom mode, a query to the simple one: put the mode back too
    snap.mode = mode.value
    if (params.prompt) snap.customPrompt = customPrompt.value
    else if (params.query) snap.simpleQuery = simpleQuery.value
  }
  if (params.customPrompt != null) snap.customPrompt = customPrompt.value
  if (params.simpleQuery != null) snap.simpleQuery = simpleQuery.value
  if (params.lyrics != null) snap.lyrics = customLyrics.value
  if (params.instrumental != null) snap.instrumental = instrumental.value
  if (params.duration != null || params.audio_duration != null || params.reuse) {
    snap.duration = duration.value
    // after the duration (which turns it off): a length the model picked comes back as the model's again
    snap.lengthAuto = lengthAuto.value
  }
  if (params.audio_format != null) snap.audio_format = audioFormat.value
  if (hits('bpm')) { if (bpm.value != null) snap.bpm = bpm.value; else reset.push('bpm') }
  if (params.key_scale != null) snap.key_scale = keyScale.value // raw: normalizing it again gives the same
  if (params.time_signature != null) snap.time_signature = timeSignature.value
  if (params.vocal_language != null) snap.vocal_language = vocalLanguage.value
  if (hits('inference_steps')) { if (inferenceSteps.value != null) snap.inference_steps = inferenceSteps.value; else reset.push('inference_steps') }
  if (hits('guidance_scale')) { if (guidanceScale.value != null) snap.guidance_scale = guidanceScale.value; else reset.push('guidance_scale') }
  if (hits('seed')) { if (seedValue.value != null) snap.seed = seedValue.value; else reset.push('seed') }
  if (params.model != null) snap.model = selectedModel.value
  if (params.batch_size != null) snap.batch_size = batchSize.value
  // a reuse puts the whole tuning and the reference-task settings back to the take's: all of it is restorable
  if (params.adv != null || params.reuse) snap.adv = { ...adv }
  if (params.reuse) {
    snap.refTask = {
      coverStrength: coverStrength.value, repaintStart: repaintStart.value, repaintEnd: repaintEnd.value,
      trackName: trackName.value, trackClasses: [...trackClasses.value],
    }
  }
  if (params.lora != null) snap.lora = { path: selectedLoraPath.value, scale: loraScaleVal.value }
  if (reset.length) snap.reset = reset
  return snap
}

// Parameters put here from elsewhere (a card's reuse, "From an idea"). Applied on a change and on mount too: when
// they are sent while the engine is stopped, this form only appears once it runs, and they wait in the store.
function applyInsert(params: typeof store.pendingParamsInsert) {
  if (!params) return
  // anything besides the words brings fields into play that the unfolded lyrics hide
  if (Object.keys(params).some((k) => !['lyrics', 'instrumental'].includes(k))) fold()
  const undoable = store.pendingUndoable
  const lit = undoable || store.pendingFlash
  if (undoable) store.insertUndo = snapshotFor(params)
  const touched: string[] = []
  if (params.prompt || params.query) {
    if (params.prompt) {
      mode.value = 'custom'
      customPrompt.value = params.prompt
      touched.push('style')
    } else if (params.query) {
      mode.value = 'simple'
      simpleQuery.value = params.query
      touched.push('simple')
    }
  }
  if (params.lyrics != null) { customLyrics.value = params.lyrics; touched.push('lyrics') }
  if (params.instrumental != null) instrumental.value = params.instrumental
  // a saved request names the length audio_duration, an idea insert duration
  const length = params.duration ?? params.audio_duration
  if (typeof length === 'number' && length > 0) { duration.value = length; lengthAuto.value = false }
  else if (params.reuse) lengthAuto.value = true // a take whose length the model picked
  if (params.audio_format != null) audioFormat.value = params.audio_format
  if (params.bpm != null) bpm.value = params.bpm
  if (params.key_scale != null) keyScale.value = normalizeKeyScale(params.key_scale)
  if (params.time_signature != null) timeSignature.value = normalizeTimeSignature(params.time_signature)
  if (params.vocal_language != null) vocalLanguage.value = aceVocalLanguage(params.vocal_language)
  if (params.inference_steps != null) {
    inferenceSteps.value = params.inference_steps
    // the model switch below must not wipe these steps
    inferenceStepsTouched.value = true
  }
  if (params.guidance_scale != null) guidanceScale.value = params.guidance_scale
  if (params.seed != null) seedValue.value = params.seed
  if (params.model != null) {
    // the insert names the model: a draft's model still waiting for the engine's list must not override it
    draftModel = ''
    pickModel(params.model)
  }
  if (params.batch_size === 1 || params.batch_size === 2 || params.batch_size === 4) batchSize.value = params.batch_size
  if (params.reuse) {
    // a take's request lists only what differed from the defaults: the rest goes back to them
    setAdv(ADV_DEFAULTS)
    setAdv({
      shift: params.shift, inferMethod: params.infer_method, useAdg: params.use_adg, cfgStart: params.cfg_interval_start, cfgEnd: params.cfg_interval_end,
      tiled: params.use_tiled_decode, thinking: params.thinking, lmTemperature: params.lm_temperature, lmCfg: params.lm_cfg_scale, lmTopK: params.lm_top_k,
      lmTopP: params.lm_top_p, lmNegative: params.lm_negative_prompt, cotCaption: params.use_cot_caption,
      // sent off by the form itself when a language was picked: not a choice to carry over
      cotLanguage: params.vocal_language ? undefined : params.use_cot_language,
      coverNoise: params.cover_noise_strength, repaintMode: params.repaint_mode, repaintStrength: params.repaint_strength,
      wavCrossfade: params.repaint_wav_crossfade_sec, latentCrossfade: params.repaint_latent_crossfade_frames,
    })
    if (typeof params.audio_cover_strength === 'number') coverStrength.value = clamp(params.audio_cover_strength, 0, 1)
    if (typeof params.repainting_start === 'number') repaintStart.value = params.repainting_start
    if (typeof params.repainting_end === 'number') repaintEnd.value = params.repainting_end
    if (typeof params.track_name === 'string') trackName.value = normalizePart(params.track_name) || 'vocals'
    if (Array.isArray(params.track_classes)) trackClasses.value = [...new Set(params.track_classes.map(normalizePart).filter(Boolean))]
  }
  // from a preset or an undo snapshot: the tuning, the LoRA (only one still registered), the reference-task values
  if (params.adv && typeof params.adv === 'object') setAdv(params.adv)
  if (params.lora && typeof params.lora === 'object') {
    const path = params.lora.path
    if (typeof path === 'string') selectedLoraPath.value = !path || loras.value.some((l) => l.path === path) ? path : ''
    if (typeof params.lora.scale === 'number') loraScaleVal.value = clamp(params.lora.scale, 0, 1)
  }
  if (params.refTask && typeof params.refTask === 'object') {
    const r = params.refTask
    if (typeof r.coverStrength === 'number') coverStrength.value = clamp(r.coverStrength, 0, 1)
    if (r.repaintStart === null || typeof r.repaintStart === 'number') repaintStart.value = r.repaintStart
    if (r.repaintEnd === null || typeof r.repaintEnd === 'number') repaintEnd.value = r.repaintEnd
    if (typeof r.trackName === 'string') trackName.value = normalizePart(r.trackName) || 'vocals'
    if (Array.isArray(r.trackClasses)) trackClasses.value = r.trackClasses.map(normalizePart).filter(Boolean)
  }
  if (typeof params.lengthAuto === 'boolean') lengthAuto.value = params.lengthAuto
  // from a preset or an undo snapshot: the texts of both modes, then the mode itself, which wins
  if (params.customPrompt != null) { customPrompt.value = params.customPrompt; touched.push('style') }
  if (params.simpleQuery != null) { simpleQuery.value = params.simpleQuery; touched.push('simple') }
  if (Array.isArray(params.reset)) {
    for (const k of params.reset) {
      if (k === 'bpm') bpm.value = null
      else if (k === 'inference_steps') { inferenceSteps.value = null; inferenceStepsTouched.value = false }
      else if (k === 'guidance_scale') guidanceScale.value = null
      else if (k === 'seed') seedValue.value = null
    }
  }
  if (params.mode === 'simple' || params.mode === 'custom') {
    // an undo back to the other mode brings that mode's text back into view: that is what changed for the eye
    if (params.mode !== mode.value) touched.push(params.mode === 'simple' ? 'simple' : 'style')
    mode.value = params.mode
  }
  store.clearPendingParamsInsert()
  if (lit) flashFields(touched)
}
watch(() => store.pendingParamsInsert, applyInsert)
onMounted(() => applyInsert(store.pendingParamsInsert))

const mode = ref<Mode>('simple')
const simpleQuery = ref('')
const customPrompt = ref('')
const instrumental = ref(false)
const customLyrics = ref('')

/** The reference track. There is no switch: a track chosen in the "Reference" pill's panel is what turns the
 *  reference mode on (removing it goes back to a new song). The file cannot be kept in the draft, so neither is the mode. */
const refAudioFile = ref<File | null>(null)
const useRefAudio = computed(() => !!refAudioFile.value)
const taskType = ref<TaskType>('cover')
const repaintStart = ref<number | null>(null)
const repaintEnd = ref<number | null>(null)
const trackName = ref('vocals')
const trackClasses = ref<string[]>([])
const coverStrength = ref(1)

const duration = ref(120)
const batchSize = ref<1 | 2 | 4>(1)

const audioFormat = ref<'mp3' | 'wav' | 'flac'>('mp3')
const bpm = ref<number | null>(null)
const keyScale = ref('')
const timeSignature = ref('')
const vocalLanguage = ref('')
/**
 * "Auto" with lyrics typed in: the language read from their letters. Without vocal_language the API assumes
 * English, and for cover / repaint / extract / lego / complete no LM runs to detect it, so Russian lyrics
 * were sung as English. Empty in "simple" mode and for instrumentals: there the LM writes the lyrics.
 */
const autoVocalLanguage = computed(() =>
  mode.value === 'custom' && !instrumental.value && customLyrics.value.trim() ? guessVocalLanguage(customLyrics.value) : '',
)
const inferenceSteps = ref<number | null>(null)
const inferenceStepsTouched = ref(false)
const guidanceScale = ref<number | null>(null)
const seedValue = ref<number | null>(null)
const selectedModel = ref('')

// What an idea insert would overwrite: the text fields of the mode that is on.
watchEffect(() => {
  store.formHasText = mode.value === 'simple'
    ? !!simpleQuery.value.trim()
    : !!(customLyrics.value.trim() || customPrompt.value.trim())
})

// ---- The assistant in the description field: "From a description" asks for the description itself, so the idea line
// above the form steps aside (CreatePage reads aceDescribing) and the ✦ in the field's corner does what the line did,
// with the field's text as the idea: style, lyrics, tempo and key into "Own lyrics", undoable from the line. ----
const ideaStore = useIdeaStore()
watchEffect(() => { ideaStore.aceDescribing = mode.value === 'simple' })
onBeforeUnmount(() => { ideaStore.aceDescribing = false })
/** The two modes swap the line for the field: a phrase typed in one is offered to the other when that one is empty. */
function setMode(m: Mode): void {
  if (m === mode.value) return
  const phrase = ideaStore.idea.trim()
  if (m === 'simple' && !simpleQuery.value.trim() && phrase) simpleQuery.value = phrase
  else if (m === 'custom' && !phrase && simpleQuery.value.trim()) ideaStore.idea = simpleQuery.value.trim()
  mode.value = m
}
const assistReady = computed(() => assistantIsReady(engines))
/** Known not ready (the state has loaded and says so): the line under the field says so, with the way to the model. */
const assistMissing = computed(() => engines.assistant != null && !assistReady.value)
const assistCan = computed(() => !!simpleQuery.value.trim() && !assistMissing.value)
const assistTitle = computed(() => {
  if (assistMissing.value) return t('create.idea.noAssistant')
  if (!simpleQuery.value.trim()) return t('home.needPhrase')
  return t('aceGen.assistTitle')
})
const assistWriting = ref(false)
const assistStopping = ref(false)
const assistProgress = ref<WriteProgress | null>(null)
const assistError = ref('')
let assistCancel: (() => void) | null = null
const assistStage = computed(() => {
  if (!assistWriting.value) return ''
  if (assistStopping.value) return t('create.idea.stopping')
  const p = assistProgress.value
  if (!p) return t('create.idea.writing')
  const s = t(`promptProgress.stage.${p.stage}`)
  return p.stage === 'writing' || p.stage === 'retrying' ? `${s}, ${p.percent}%` : s
})
async function assistWrite(): Promise<void> {
  const text = simpleQuery.value.trim()
  if (!text || assistWriting.value) return
  if (!assistReady.value) { assistError.value = t('create.idea.noAssistant'); return }
  assistWriting.value = true
  assistStopping.value = false
  assistError.value = ''
  // the language picked in the form, else the one picked in the idea line's settings, else the description's own
  const language = vocalLanguage.value || ideaStore.language || guessVocalLanguage(text)
  const run = writeIntoForm('ace_step', text, { language }, (p) => { assistProgress.value = p })
  assistCancel = run.cancel
  try {
    await run.done
  } catch (e) {
    // stopped by hand: no error, the form stays as it was
    if (!(e instanceof PromptCancelled)) assistError.value = e instanceof Error ? e.message : String(e)
  } finally {
    assistWriting.value = false
    assistStopping.value = false
    assistProgress.value = null
    assistCancel = null
  }
}
function assistStop(): void {
  assistStopping.value = true
  assistCancel?.()
}
// an edit of the description makes an old error stale
watch(simpleQuery, () => { if (!assistWriting.value) assistError.value = '' })

const selectedLoraPath = ref('')
const loraScaleVal = ref(1)
const newLoraName = ref('')
const newLoraPath = ref('')

const submitting = ref(false)
const formError = ref('')
const helpOpen = ref<null | 'style' | 'lyrics' | 'remix' | 'advanced'>(null)
const helpStyleExamples = computed(() => (tm('aceGen.help.style.examples') as string[]).map((text) => ({ text })))
/** An example from the help goes into its field, and the help closes. */
function useStyleExample(i: number) {
  customPrompt.value = (tm('aceGen.help.style.examples') as string[])[i] ?? customPrompt.value
  helpOpen.value = null
}
function useLyricsExample() {
  customLyrics.value = t('aceGen.help.lyrics.example')
  helpOpen.value = null
}

const TASK_TYPES = computed<{ value: TaskType; label: string }[]>(() => [
  { value: 'cover', label: t('aceGen.taskTypes.cover') },
  { value: 'repaint', label: t('aceGen.taskTypes.repaint') },
  { value: 'extract', label: t('aceGen.taskTypes.extract') },
  { value: 'lego', label: t('aceGen.taskTypes.lego') },
  { value: 'complete', label: t('aceGen.taskTypes.complete') },
])
// The parts ACE-Step knows (constants.TRACK_NAMES); another name is not understood by the model.
const TRACK_NAME_OPTIONS = ['vocals', 'backing_vocals', 'drums', 'bass', 'guitar', 'keyboard', 'strings', 'brass', 'woodwinds', 'synth', 'percussion', 'fx']
const trackOptions = computed(() => TRACK_NAME_OPTIONS.map((v) => ({ value: v, label: t(`aiPart.tracks.${v}`) })))
/** A part name from an older request or preset in the engine's vocabulary; '' when it has none. */
function normalizePart(name: string): string {
  if (name === 'piano' || name === 'keys') return 'keyboard'
  return TRACK_NAME_OPTIONS.includes(name) ? name : ''
}
// ACE-Step takes the beats per bar only (constants.VALID_TIME_SIGNATURES: 2, 3, 4, 6), as a string field
const TIME_SIGNATURES = [{ value: '4', label: '4/4' }, { value: '3', label: '3/4' }, { value: '6', label: '6/8' }, { value: '2', label: '2/4' }]
/** '4/4' (older presets and requests) as '4'; a metre the engine does not take is left to it (''). */
function normalizeTimeSignature(v: unknown): string {
  const beats = String(v ?? '').trim().split('/')[0]
  return TIME_SIGNATURES.some((x) => x.value === beats) ? beats : ''
}
const clamp = (v: number, lo: number, hi: number): number => Math.min(hi, Math.max(lo, v))

const engines = useEnginesStore()
const selectedModelInfo = computed(() => store.inventory?.models.find((m) => m.name === selectedModel.value))
/**
 * The checkpoint a take will use. Before the engine answers, the one the Models page starts it with (a base or SFT
 * there must not get Turbo's settings); 'turbo' only when neither is known.
 */
const modelName = computed(() =>
  selectedModelInfo.value?.name || selectedModel.value || store.inventory?.default_model || engines.state?.engines?.ace_step?.settings?.dit_model || 'turbo')
const isTurbo = computed(() => /turbo/i.test(modelName.value))
// ACE-Step's own UI: 8 steps on Turbo (more are cut to 8), 50 on SFT, 32 on base. The API's default is 8 for all.
const defaultSteps = (name: string): number => (/turbo/i.test(name) ? 8 : /sft/i.test(name) ? 50 : 32)
const modelSteps = computed(() => defaultSteps(modelName.value))
/** The checkpoints on disk: the engine's list, else the Models page's; null while neither has loaded. */
const installedModels = computed<string[] | null>(() =>
  store.inventory ? store.inventory.models.map((m) => m.name) : engines.state?.engines?.ace_step?.choices?.dit_model ?? null)
/** A model named by a reused take or a preset, only if it is on disk: the engine would download a missing one (~20 GB). */
function pickModel(name: string) {
  if (installedModels.value?.includes(name)) selectedModel.value = name
}
onMounted(() => { if (!engines.state) void engines.load() })
const supportedTaskTypes = computed<Set<string>>(() => {
  const list = selectedModelInfo.value?.supported_task_types
  return list && list.length ? new Set(list) : new Set(TASK_TYPES.value.map((tt) => tt.value))
})
const taskTypeOptions = computed(() => TASK_TYPES.value.map((tt) => ({ ...tt, disabled: !supportedTaskTypes.value.has(tt.value), reason: t('aceGen.taskUnsupported') })))

watch(
  () => store.inventory,
  (inv) => {
    if (inv && !selectedModel.value) selectedModel.value = inv.default_model
  },
  { immediate: true },
)

watch([isTurbo, modelSteps], ([turbo]) => {
  if (!inferenceStepsTouched.value) inferenceSteps.value = null // let placeholder show the right default
  else if (turbo && inferenceSteps.value != null && inferenceSteps.value > 8) {
    // Turbo cuts anything above 8 to 8: back to its default
    inferenceSteps.value = null
    inferenceStepsTouched.value = false
  }
  if (turbo) guidanceScale.value = null
}, { immediate: true })

watch(supportedTaskTypes, (set) => {
  if (!set.has(taskType.value)) {
    const fallback = TASK_TYPES.value.find((tt) => set.has(tt.value))
    if (fallback) taskType.value = fallback.value
  }
})

// The LoRA is not put on the engine from here: each job carries the choice (path, name, strength) and the backend's
// queue puts it on ACE-Step before that job runs (also probing <path>/adapter and <path>/adapter/adapter, where the
// trainer's checkpoints keep the PEFT adapter), so a queued job is made with the LoRA chosen when it was sent.
function loraChoice(): JobLora | null {
  const path = selectedLoraPath.value
  if (!path) return null
  return { path, name: loras.value.find((l) => l.path === path)?.name || '', scale: loraScaleVal.value }
}

function onRefFileChange(e: Event) {
  const input = e.target as HTMLInputElement
  const file = input.files?.[0] ?? null
  if (file) refAudioFile.value = file
  input.value = '' // the same file again is a change too
}
// ---- The reference's drop zone and the library picker ----
const refDragOver = ref(false)
const refLoading = ref(false)
const refPickerOpen = ref(false)
function onRefDrop(e: DragEvent) {
  refDragOver.value = false
  const file = e.dataTransfer?.files?.[0]
  if (file && (file.type.startsWith('audio/') || /\.(wav|mp3|flac|ogg|m4a|aac|opus)$/i.test(file.name))) refAudioFile.value = file
}
/** A library track comes in as a file, as an upload would: the request sends the audio itself. */
async function onRefPick(payload: { sourceUrl: string; sourceLabel: string }) {
  refPickerOpen.value = false
  refLoading.value = true
  formError.value = ''
  try {
    const resp = await fetch(payload.sourceUrl)
    if (!resp.ok) throw new Error(`HTTP ${resp.status}`)
    const blob = await resp.blob()
    const ext = (blob.type.split('/')[1] || 'wav').replace('mpeg', 'mp3').replace(/^x-/, '')
    const name = /\.[a-z0-9]{2,4}$/i.test(payload.sourceLabel) ? payload.sourceLabel : `${payload.sourceLabel}.${ext}`
    refAudioFile.value = new File([blob], name, { type: blob.type || 'audio/wav' })
  } catch (err) {
    formError.value = err instanceof Error ? err.message : String(err)
  } finally {
    refLoading.value = false
  }
}
const router = useRouter()
/** "Train your own": ACE-Step's LoRA mode on the Create page. */
function openLoraTraining() {
  void router.push({ name: 'create', query: { engine: 'ace_step', ace: 'lora' } })
}

function registerNewLora() {
  addLora(newLoraName.value, newLoraPath.value)
  newLoraName.value = ''
  newLoraPath.value = ''
}


const system = useSystemStore()
const LM_MIN_VRAM = 8.5 * 1024 ** 3

/** ACE-Step skips its language model on cards up to ~8 GB, so "describe the music" (sample_mode) cannot run there. */
function lmAvailable(): boolean {
  const total = system.resources?.vram?.total
  return total == null || total > LM_MIN_VRAM
}

// Create works while the engine is stopped: the backend's queue starts it for the job.
const { createLabel } = useEngineStart('ace_step')

// Create's line: while the engine is stopped, one dim line under the button says what the start costs
const orchestrator = useOrchestratorStore()
const engineStopped = computed(() => (orchestrator.statuses.ace_step?.status ?? 'stopped') === 'stopped')

// ---- Validation: an error names its field, brings the place that holds it into view and puts the focus there ----
const ERROR_ID = 'ace-form-error'
let invalidEl: HTMLElement | null = null
let invalidDesc: string | null = null // what the field was already described by (the style's hint)
function clearInvalid() {
  if (invalidEl) {
    invalidEl.removeAttribute('aria-invalid')
    if (invalidDesc) invalidEl.setAttribute('aria-describedby', invalidDesc)
    else invalidEl.removeAttribute('aria-describedby')
    invalidEl.removeEventListener('input', onInvalidEdit)
    invalidEl.removeEventListener('change', onInvalidEdit)
  }
  invalidEl = null
  invalidDesc = null
}
/** Editing the field the error named clears the error: it no longer describes what is there. */
function onInvalidEdit() {
  clearInvalid()
  formError.value = ''
}
/**
 * Shows `message` in the footer's alert and marks the field: aria-invalid + aria-describedby on the element `find`
 * returns once its place is shown: the form itself, the Reference pill's panel or Settings. Some fields live in
 * shared components (the tag input, the tuning rows), so the attributes are set on the DOM element rather than
 * bound in this template.
 */
async function fail(message: string, area: FormArea, find: () => HTMLElement | null | undefined) {
  clearInvalid()
  formError.value = message
  // (no check names the lyrics field, so every error's field needs the form back: showArea folds)
  showArea(area)
  await nextTick()
  // the pill's panel puts the focus on its chosen option right after it opens: the field takes it after that
  if (area === 'ref') await new Promise((r) => setTimeout(r))
  const el = find()
  if (!el) return
  invalidEl = el
  invalidDesc = el.getAttribute('aria-describedby')
  el.setAttribute('aria-invalid', 'true')
  el.setAttribute('aria-describedby', [invalidDesc, ERROR_ID].filter(Boolean).join(' '))
  el.addEventListener('input', onInvalidEdit)
  el.addEventListener('change', onInvalidEdit)
  el.focus()
}
const byId = (id: string) => () => document.getElementById(id)

/** After a successful Create: how many takes went into the queue, said politely next to the button. */
const queuedTakes = ref(0)
function toSession() {
  const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  document.getElementById('create-session')?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' })
}

async function submit() {
  formError.value = ''
  clearInvalid()
  queuedTakes.value = 0
  // the length field keeps its value in range; a draft, a preset or a reused take may still bring another
  if (!lengthIsAuto.value) duration.value = clamp(Math.round(duration.value), ACE_MIN_SECONDS, ACE_MAX_SECONDS)

  const req: GenerateMusicRequest = {
    // left to the model (a description, no length picked): not sent, so a reuse of the take leaves it to the model too
    ...(lengthIsAuto.value ? {} : { audio_duration: duration.value }),
    batch_size: batchSize.value,
    audio_format: audioFormat.value,
  }
  let title = ''

  if (mode.value === 'simple') {
    if (!simpleQuery.value.trim()) {
      void fail(t('aceGen.enterDescription'), 'song', byId('ace-simple'))
      return
    }
    title = defaultTitle({ idea: simpleQuery.value })
    if (useRefAudio.value || !lmAvailable()) {
      // sample_mode needs ACE-Step's language model, which it does not load on cards up to ~8 GB
      req.prompt = simpleQuery.value.trim()
      if (!useRefAudio.value) req.lyrics = ''
    } else {
      // the model overwrites the request's length, tempo and key with its own: what was picked goes in words
      req.sample_query = withMetaHints(simpleQuery.value.trim(), {
        seconds: lengthIsAuto.value ? null : duration.value, bpm: bpm.value, key: keyScale.value ? aceKeyScale(keyScale.value) : '',
      })
      req.sample_mode = true
    }
  } else {
    if (!customPrompt.value.trim()) {
      // the style field is the shared tag input: its own <input> takes the focus and the marks
      void fail(t('aceGen.enterStyle'), 'song', () => document.querySelector<HTMLElement>('#ace-style'))
      return
    }
    title = defaultTitle({ lyrics: instrumental.value ? '' : customLyrics.value, style: customPrompt.value })
    req.prompt = customPrompt.value.trim()
    req.lyrics = instrumental.value ? '' : customLyrics.value
  }

  // from a description the language model overwrites these with its own (they went in words above); they are
  // still sent, so the take remembers them for a reuse. The metre has no wording the model follows: not sent there.
  if (bpm.value) req.bpm = bpm.value
  if (keyScale.value) {
    req.key_scale = aceKeyScale(keyScale.value)
    // The key field is major / minor only: another scale is named in the style text too.
    if (req.prompt) req.prompt = withScaleHint(req.prompt, keyScale.value)
  }
  if (timeSignature.value && !modelPicksLength.value) req.time_signature = timeSignature.value
  // a guessed language ACE-Step does not list (Kazakh) goes as its own "unknown", not as the API's default English
  const language = vocalLanguage.value || (autoVocalLanguage.value && (aceVocalLanguage(autoVocalLanguage.value) || 'unknown'))
  if (language) req.vocal_language = language
  // Turbo cuts steps above 8 to 8 but takes fewer; the other models get theirs always: the API's default is Turbo's 8
  if (isTurbo.value) {
    if (inferenceSteps.value) req.inference_steps = clamp(inferenceSteps.value, 1, 8)
  } else {
    req.inference_steps = inferenceSteps.value || modelSteps.value
  }
  if (guidanceScale.value != null && !isTurbo.value) req.guidance_scale = guidanceScale.value
  if (!isTurbo.value && (adv.cfgStart ?? 0) >= (adv.cfgEnd ?? 1)) {
    // the two rows are in the manual tuning: show it and focus the "from" number (ParamRow names it by its label)
    tuningMode.value = 'manual'
    const label = t('aceGen.manual.cfgStart')
    void fail(t('aceGen.cfgIntervalOrder'), 'settings', () =>
      [...document.querySelectorAll<HTMLElement>('#ace-panel-tuning input[type="number"]')].find((x) => x.getAttribute('aria-label') === label))
    return
  }
  if (seedValue.value != null) {
    req.seed = seedValue.value
    req.use_random_seed = false
  } else {
    req.use_random_seed = true
  }
  if (selectedModel.value) req.model = selectedModel.value
  Object.assign(req, advancedFields())

  let refFile: File | null = null
  if (refAudioFile.value) {
    refFile = refAudioFile.value
    req.task_type = taskType.value
    if (taskType.value === 'repaint') {
      const start = typeof repaintStart.value === 'number' ? repaintStart.value : null
      const end = typeof repaintEnd.value === 'number' ? repaintEnd.value : null
      if (end != null && end <= (start ?? 0)) {
        void fail(t('aceGen.repaintOrder'), 'ref', byId('ace-repaint-end'))
        return
      }
      if (start != null) req.repainting_start = start
      if (end != null) req.repainting_end = end
      // the range goes to the model as a 0/1 mask, as ACE-Step's own UI and the editor's AI parts do
      req.chunk_mask_mode = 'explicit'
    }
    if (taskType.value === 'extract' || taskType.value === 'lego') req.track_name = trackName.value
    if (taskType.value === 'complete') req.track_classes = trackClasses.value
    if (taskType.value === 'cover' || taskType.value === 'repaint') req.audio_cover_strength = coverStrength.value
  }

  submitting.value = true
  try {
    // the job goes to the backend's queue with the LoRA chosen here; the form stays as it was filled in
    await store.submit(req, refFile, title, loraChoice())
    queuedTakes.value = batchSize.value
  } catch (err) {
    formError.value = err instanceof Error ? err.message : String(err)
  } finally {
    submitting.value = false
  }
}
// ---- Two levels, as in YuE2's form: the song itself (the words or the description, the style, and one row of
// pills: the reference track, the length, the model), and "Settings" (the seed, the cover, the tuning), a panel that
// drops from the form's header over the body. A field's area says where it lives. ----
type FormArea = 'song' | 'ref' | 'settings'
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
/** Brings a field's area into view: the form (Settings out of the way), the Reference pill's panel, or Settings
 *  (the last two are the detailed form's). */
function showArea(area: FormArea): void {
  fold()
  if (area !== 'song') toDetailed()
  moreOpen.value = area === 'settings'
  refMenu.value = area === 'ref'
}
// Settings opening from anywhere bring the whole form back first
watch(moreOpen, (open) => { if (open) fold() })
/** The header's button: unfolding closes Settings and the row's panels, so nothing hidden stays open. */
function onUnfold(): void {
  if (!unfolded.value) { moreOpen.value = false; refMenu.value = false; modelMenu.value = false }
  toggleUnfold()
}
/** The unfolded row's buttons: the form comes back and the focus goes to the field (the style's input, or the
 *  first button of the choices row). */
function foldTo(sel: string): void {
  fold()
  void nextTick(() => document.querySelector<HTMLElement>(sel)?.focus())
}
// the words are only there in "own words" without "No vocals": leaving that state folds them back
watch([mode, instrumental], ([m, ins]) => { if (m !== 'custom' || ins) fold() })
/** Something in Settings is not the usual: a dot on the button, so the closed panel hides no surprise. */
const moreChanged = computed(() => seedValue.value != null || resettableRows.value.length > 0)

// ---- The row under the style: buttons that say the choice and open a panel above ----
const PILL = 'inline-flex h-9 min-w-0 items-center gap-1.5 rounded-lg border border-border bg-panel-2 px-2.5 text-xs transition-colors hover:border-text-dim/60 focus-visible:outline-2 focus-visible:outline-accent1 disabled:opacity-40'
const refMenu = ref(false)
const modelMenu = ref(false)
const refValue = computed(() => (refLoading.value ? t('aceGen.refLoading') : refAudioFile.value?.name ?? t('aceGen.refPillNone')))
const lengthValue = computed(() => (lengthIsAuto.value ? t('yueGen.length.auto') : LENGTHS.includes(duration.value) ? lengthLabel(duration.value) : clock(duration.value)))
/** The unfolded row's short line of the hidden choices (the reference track if any, the length and the model: their
 *  own texts; in the simple form the quality and the length), and what it reads as. */
const choicesSummary = computed(() => {
  const parts: { label: string; text: string }[] = []
  if (simpleForm.value) {
    if (aceQualityOptions.value.length) parts.push({ label: t('yueGen.qualityLabel'), text: t(`yueGen.qualityNames.${aceQuality.value ?? 'own'}`) })
  } else if (refAudioFile.value) parts.push({ label: t('aceGen.refPill'), text: refValue.value })
  parts.push({ label: t('yueGen.length.label'), text: lengthValue.value })
  if (!simpleForm.value && models.value.length > 1) parts.push({ label: t('aceGen.model'), text: shortModel(modelName.value) })
  return { text: parts.map((p) => p.text).join(' · '), label: parts.map((p) => `${p.label}: ${p.text}`).join(', ') }
})
/** The style written in another script than Latin: a quiet note under the field (never blocks Create). */
const styleScript = computed(() => hasNonLatinTag(customPrompt.value))
/** "Choose from the library": the pill's panel steps aside for the library's window. */
function openRefPicker(): void {
  refMenu.value = false
  refPickerOpen.value = true
}

// ---- The words: the sheet (LyricsSheet, YuE2's) shows them as blocks or as the text with its tags ----
const LYRICS_VIEW_KEY = 'remiqora_ace_lyrics_view'
const readLyricsView = (): 'blocks' | 'text' => { try { return localStorage.getItem(LYRICS_VIEW_KEY) === 'text' ? 'text' : 'blocks' } catch { return 'blocks' } }
const lyricsView = ref<'blocks' | 'text'>(readLyricsView())
watch(lyricsView, (v) => { try { localStorage.setItem(LYRICS_VIEW_KEY, v) } catch { /* private window */ } })
/** Sung lines: not empty, not a section tag. */
const sungLines = computed(() => customLyrics.value.split(/\r?\n/).filter((l) => l.trim() && !/^\s*\[.*\]\s*$/.test(l)).length)

// ---- Length: a row of common lengths and a seconds field (LengthRow); the model as a choice ----
const LENGTHS = [30, 60, 120, 180, 240, 300]
/** The row's presets: what fits beside Auto and the seconds field in a 460 px form; the field takes the rest. */
const LENGTH_CHIPS = [30, 60, 120, 180]
/** What ACE-Step makes (the API's own bounds), in whole seconds. */
const ACE_MIN_SECONDS = 10
const ACE_MAX_SECONDS = 300
/** A description written into a song by the language model: it picks the length itself (asked 20 s, got 143). */
const modelPicksLength = computed(() => mode.value === 'simple' && !useRefAudio.value && lmAvailable())
/** No length picked yet: from a description the model then chooses it. Picking one asks the model for it in words. */
const lengthAuto = ref(true)
const lengthIsAuto = computed(() => modelPicksLength.value && lengthAuto.value)
/** A length picked or typed: from a description it goes to the model as a wish (Auto is the row's own chip). */
function setLength(s: number) {
  duration.value = s
  lengthAuto.value = false
}
/** Under the row: the range, or that from a description the model picks the length (the field is empty then). */
const lengthRowHint = computed(() => {
  if (lengthIsAuto.value) return t('aceGen.lengthByModelNote')
  return t(modelPicksLength.value ? 'formMode.length.rangeWish' : 'formMode.length.range', { min: ACE_MIN_SECONDS, max: ACE_MAX_SECONDS })
})
const lengthLabel = (s: number): string => (s < 60 ? `0:${s}` : t('yueGen.length.minutes', { n: s / 60 }))
const clock = (s: number): string => `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, '0')}`
const models = computed(() => store.inventory?.models ?? [])
/** "acestep-v15-turbo" as "Turbo": the part that tells the checkpoints apart. */
function shortModel(name: string): string {
  const short = name.replace(/^ace[-_]?step[-_]?v?[\d.]*[-_]?/i, '') || name
  return short.charAt(0).toUpperCase() + short.slice(1)
}

// ---- The simple form ("Simple | Detailed" in the header, shared by the engines): a quality step is a checkpoint
// with its own steps; the reference track, the model, Settings and the presets are the detailed form's. Their
// values stay and are still sent. ----
const { simple: simpleForm, toDetailed } = useFormMode()
// the simple form has none of these: nothing of the detailed form stays open over it
watch(simpleForm, (on) => { if (on) { moreOpen.value = false; refMenu.value = false; modelMenu.value = false } })
type AceQuality = 'draft' | 'normal' | 'final'
const DIT = 'acestep-v15-'
/** Each step's checkpoint among those on disk (null: none for it): Turbo to try an idea, XL Turbo for most songs
 *  (Turbo without it), and the first SFT or base one for a finished track. */
const aceSteps = computed<Record<AceQuality, string | null>>(() => {
  const list = installedModels.value ?? []
  const first = (...ids: string[]): string | null => ids.map((x) => `${DIT}${x}`).find((id) => list.includes(id)) ?? null
  return { draft: first('turbo'), normal: first('xl-turbo', 'turbo'), final: first('xl-sft', 'sft', 'xl-base', 'base') }
})
/** The steps shown: a step without a checkpoint, or one equal to Normal (no XL Turbo: Draft is Normal), is left out. */
const aceQualityOptions = computed(() => (['draft', 'normal', 'final'] as const)
  .filter((q) => aceSteps.value[q] && (q !== 'draft' || aceSteps.value.draft !== aceSteps.value.normal))
  .map((q) => ({ id: q, label: t(`yueGen.qualityNames.${q}`) })))
/** The step the form holds now: its checkpoint with that checkpoint's own steps; null ("Own") for anything else. */
const aceQuality = computed<AceQuality | null>(() => {
  if (inferenceSteps.value != null && inferenceSteps.value !== modelSteps.value) return null
  return aceQualityOptions.value.map((o) => o.id).find((q) => aceSteps.value[q] === modelName.value) ?? null
})
function setAceQuality(q: AceQuality): void {
  const id = aceSteps.value[q]
  if (!id) return
  selectedModel.value = id
  // the checkpoint's own steps (the model watch leaves an untouched count to it)
  inferenceSteps.value = null
  inferenceStepsTouched.value = false
}
/** "acestep-v15-xl-sft" as "XL SFT", for the hints. */
function aceModelLabel(id: string): string {
  const short = id.replace(/^ace[-_]?step[-_]?v?[\d.]*[-_]?/i, '') || id
  return short.split('-').map((w) => (w === 'xl' || w === 'sft' ? w.toUpperCase() : w.charAt(0).toUpperCase() + w.slice(1))).join(' ')
}
/** The checkpoint the engine has in memory: the running engine's, or the one a stopped engine starts with; null
 *  while that is not known. */
const loadedModel = computed<string | null>(() => {
  if (store.inventory) return store.inventory.models.find((m) => m.is_loaded)?.name ?? ''
  return engineStopped.value ? engines.state?.engines?.ace_step?.settings?.dit_model ?? null : null
})
const aceQualityHint = computed(() => {
  const q = aceQuality.value
  const id = q ? aceSteps.value[q] : null
  if (!q || !id) return ''
  const n = defaultSteps(id)
  const text = t(`formMode.aceQuality.${q}`, { model: aceModelLabel(id), steps: t('formMode.steps', { n }, n) })
  // another checkpoint than the one in memory: ACE-Step loads it for the first take
  return q === 'final' && loadedModel.value !== id ? `${text} ${t('formMode.aceQuality.loads')}` : text
})

// ---- Seed: empty lets the engine pick one for each take ----
const seedRandom = computed(() => seedValue.value == null)
function toggleSeedRandom() {
  seedValue.value = seedRandom.value ? Math.floor(Math.random() * 2147483647) : null
}
function onSeedInput(e: Event) {
  const raw = (e.target as HTMLInputElement).value
  seedValue.value = raw === '' || !Number.isFinite(Number(raw)) ? null : Number(raw)
}

// ---- The tuning: every parameter in groups (the same rows as the other engines' forms) ----
// ---- The API's other parameters, by hand: null (or the default) leaves each to the engine ----
const ADV_DEFAULTS = {
  shift: null as number | null,
  inferMethod: 'ode' as 'ode' | 'sde',
  useAdg: false,
  cfgStart: null as number | null,
  cfgEnd: null as number | null,
  tiled: true,
  thinking: false,
  lmTemperature: null as number | null,
  lmCfg: null as number | null,
  lmTopK: null as number | null,
  lmTopP: null as number | null,
  lmNegative: 'NO USER INPUT',
  cotCaption: true,
  cotLanguage: true,
  coverNoise: null as number | null,
  repaintMode: 'balanced' as 'conservative' | 'balanced' | 'aggressive',
  repaintStrength: null as number | null,
  wavCrossfade: null as number | null,
  latentCrossfade: null as number | null,
}
type AdvState = typeof ADV_DEFAULTS
const adv = reactive<AdvState>({ ...ADV_DEFAULTS })
/** Puts the known keys of `values` into the tuning (a preset or a reused take); unknown or missing keys are skipped. */
function setAdv(values: Partial<Record<keyof AdvState, unknown>>) {
  for (const k of Object.keys(ADV_DEFAULTS) as (keyof AdvState)[]) {
    const v = values[k]
    if (v === undefined) continue
    const def = ADV_DEFAULTS[k]
    // the default's type decides: a number field also takes null (the engine's default)
    if (def === null ? v === null || typeof v === 'number' : typeof v === typeof def) (adv as Record<string, unknown>)[k] = v
  }
  if (adv.lmTopP != null) adv.lmTopP = Math.min(0.99, adv.lmTopP)
}

// ---- The draft: what was typed and picked survives a reload and a visit to another page ----
// Restored here, during setup: a pending insert (reuse, idea, preset) is applied at mount, after it, and wins.
// The model goes through its own ref: a model not on disk must not be selected (pickModel guards that), and the
// engine's list may arrive later. The uploaded reference file cannot be kept, so its switch is not kept either.
const draftModelField = ref('')
useFormDraft('ace_step', {
  mode, simpleQuery, customPrompt, customLyrics, instrumental, duration, lengthAuto, audioFormat, bpm, keyScale, timeSignature,
  vocalLanguage, inferenceSteps, inferenceStepsTouched, guidanceScale, seedValue, batchSize, adv: adv as unknown as Record<string, unknown>,
  loraPath: selectedLoraPath, loraScale: loraScaleVal, model: draftModelField,
  taskType, repaintStart, repaintEnd, trackName, trackClasses, coverStrength,
})
// a draft from an older build or edited by hand: only values the form can hold
if (mode.value !== 'simple' && mode.value !== 'custom') mode.value = 'simple'
if (![1, 2, 4].includes(batchSize.value)) batchSize.value = 1
if (!['mp3', 'wav', 'flac'].includes(audioFormat.value)) audioFormat.value = 'mp3'
if (!TASK_TYPES.value.some((x) => x.value === taskType.value)) taskType.value = 'cover'
if (!(duration.value > 0)) duration.value = 120
keyScale.value = normalizeKeyScale(keyScale.value)
timeSignature.value = normalizeTimeSignature(timeSignature.value)
vocalLanguage.value = aceVocalLanguage(vocalLanguage.value)
trackName.value = normalizePart(trackName.value) || 'vocals'
trackClasses.value = trackClasses.value.filter((x) => typeof x === 'string').map(normalizePart).filter(Boolean)
coverStrength.value = clamp(Number(coverStrength.value) || 0, 0, 1)
loraScaleVal.value = clamp(Number(loraScaleVal.value) || 0, 0, 1)
// a LoRA removed from the list since: none, as a preset does
if (selectedLoraPath.value && !loras.value.some((l) => l.path === selectedLoraPath.value)) selectedLoraPath.value = ''
if (adv.inferMethod !== 'ode' && adv.inferMethod !== 'sde') adv.inferMethod = 'ode'
if (!['conservative', 'balanced', 'aggressive'].includes(adv.repaintMode)) adv.repaintMode = 'balanced'
setAdv({ ...adv }) // clamps top-p
let draftModel = draftModelField.value
watch(installedModels, (list) => {
  if (!list || !draftModel) return
  pickModel(draftModel)
  draftModel = ''
  draftModelField.value = selectedModel.value
}, { immediate: true })
// until the draft's model is settled, the default the inventory picks must not overwrite it in the saved draft
watch(selectedModel, (m) => { if (!draftModel) draftModelField.value = m })
/** The LM writes only from text: a reference-track task never runs it (and it is not loaded on small cards). */
const lmUsed = computed(() => lmAvailable() && !useRefAudio.value)
/** The manual parameters as request fields: only what differs from the engine's own default. */
function advancedFields(): Partial<GenerateMusicRequest> {
  const f: Partial<GenerateMusicRequest> = {}
  const usesGuidance = !isTurbo.value
  // shift acts on Turbo too (measured), though the API's description says base models only
  if (adv.shift != null) f.shift = adv.shift
  if (adv.inferMethod !== 'ode') f.infer_method = adv.inferMethod
  if (usesGuidance && adv.useAdg) f.use_adg = true
  if (usesGuidance && adv.cfgStart != null) f.cfg_interval_start = adv.cfgStart
  if (usesGuidance && adv.cfgEnd != null) f.cfg_interval_end = adv.cfgEnd
  if (!adv.tiled) f.use_tiled_decode = false
  if (lmUsed.value) {
    if (adv.thinking) f.thinking = true
    if (adv.lmTemperature != null) f.lm_temperature = adv.lmTemperature
    if (adv.lmCfg != null) f.lm_cfg_scale = adv.lmCfg
    if (adv.lmTopK != null && adv.lmTopK > 0) f.lm_top_k = adv.lmTopK
    // ACE-Step reads 1.0 as its default 0.9
    if (adv.lmTopP != null) f.lm_top_p = Math.min(0.99, adv.lmTopP)
    if (adv.lmNegative.trim() && adv.lmNegative !== 'NO USER INPUT') f.lm_negative_prompt = adv.lmNegative
    if (!adv.cotCaption) f.use_cot_caption = false
    // with it on the LM's guess replaces a language picked by hand
    if (!adv.cotLanguage || vocalLanguage.value) f.use_cot_language = false
  }
  if (useRefAudio.value && (taskType.value === 'cover' || taskType.value === 'repaint') && adv.coverNoise != null) f.cover_noise_strength = adv.coverNoise
  if (useRefAudio.value && taskType.value === 'repaint') {
    if (adv.repaintMode !== 'balanced') f.repaint_mode = adv.repaintMode
    if (adv.repaintMode === 'balanced' && adv.repaintStrength != null) f.repaint_strength = adv.repaintStrength
    if (adv.wavCrossfade != null) f.repaint_wav_crossfade_sec = adv.wavCrossfade
    if (adv.latentCrossfade != null) f.repaint_latent_crossfade_frames = adv.latentCrossfade
  }
  return f
}

const manualGroups = computed<ParamGroupSpec[]>(() => [
  {
    id: 'sound', title: t('yueGen.manual.groups.sound.title'), sub: t('yueGen.manual.groups.sound.sub'), column: 0,
    quick: models.value.length > 1 && models.value.length <= 4
      ? { options: models.value.map((m) => ({ id: m.name, label: shortModel(m.name) })), active: selectedModel.value, pick: (id) => { selectedModel.value = id } }
      : undefined,
    rows: [
      {
        kind: 'select', id: 'model', label: t('aceGen.model'), tech: 'model', value: selectedModel.value, def: store.inventory?.default_model ?? selectedModel.value,
        // while the engine is stopped it has no list yet: the checkpoints on disk (the Models page's), and none picked
        // is the one the engine starts with, said as such rather than an empty box
        options: [
          ...(selectedModel.value ? [] : [{ value: '', label: t('aceGen.modelDefault', { name: shortModel(modelName.value).toLowerCase() }) }]),
          ...(models.value.length ? models.value.map((m) => m.name) : installedModels.value ?? []).map((n) => ({ value: n, label: n })),
        ],
        set: (v) => { selectedModel.value = v },
      },
      {
        kind: 'slider', id: 'steps', label: t('yueGen.manual.params.steps'), tech: 'inference_steps', value: inferenceSteps.value, def: modelSteps.value, min: 1, max: isTurbo.value ? 8 : 200, step: 1,
        warn: isTurbo.value ? t('aceGen.manual.turboSteps') : undefined,
        set: (v) => {
          const steps = v == null ? null : clamp(Math.round(v), 1, isTurbo.value ? 8 : 200)
          inferenceSteps.value = steps
          inferenceStepsTouched.value = steps != null
        },
      },
      {
        kind: 'slider', id: 'guidance', label: t('yueGen.manual.params.cfg'), tech: 'guidance_scale', value: guidanceScale.value, def: 7, min: 1, max: 15, step: 0.1,
        disabled: isTurbo.value, why: t('aceGen.guidanceUnused'), set: (v) => { guidanceScale.value = v },
      },
      {
        kind: 'select', id: 'lora', label: 'LoRA', tech: 'lora', value: selectedLoraPath.value, def: '',
        options: [{ value: '', label: t('aceGen.noLora') }, ...loras.value.map((l) => ({ value: l.path, label: l.name }))], set: (v) => { selectedLoraPath.value = v },
      },
      {
        kind: 'slider', id: 'loraScale', label: t('aceGen.manual.loraScale'), tech: 'lora scale', value: loraScaleVal.value, def: 1, min: 0, max: 1, step: 0.05,
        // the engine takes 0..1 only
        disabled: !selectedLoraPath.value, why: t('aceGen.manual.pickLora'), set: (v) => { loraScaleVal.value = v == null ? 1 : clamp(v, 0, 1) },
      },
      {
        kind: 'slider', id: 'shift', label: t('aceGen.manual.shift'), tech: 'shift', value: adv.shift, def: 3, min: 1, max: 5, step: 0.1,
        set: (v) => { adv.shift = v },
      },
      {
        kind: 'select', id: 'infer', label: t('aceGen.manual.infer'), tech: 'infer_method', value: adv.inferMethod, def: 'ode',
        options: [{ value: 'ode', label: t('aceGen.manual.ode') }, { value: 'sde', label: t('aceGen.manual.sde') }], warn: !isTurbo.value && adv.inferMethod === 'sde' ? t('aceGen.manual.sdeBaseWarn') : undefined,
        set: (v) => { adv.inferMethod = v as 'ode' | 'sde' },
      },
      {
        kind: 'toggle', id: 'adg', label: t('aceGen.manual.adg'), tech: 'use_adg', value: adv.useAdg, def: false,
        disabled: isTurbo.value, why: t('aceGen.manual.baseOnly'), set: (v) => { adv.useAdg = v },
      },
      {
        kind: 'slider', id: 'cfgStart', label: t('aceGen.manual.cfgStart'), tech: 'cfg_interval_start', value: adv.cfgStart, def: 0, min: 0, max: 1, step: 0.01,
        disabled: isTurbo.value, why: t('aceGen.manual.baseOnly'), set: (v) => { adv.cfgStart = v },
      },
      {
        kind: 'slider', id: 'cfgEnd', label: t('aceGen.manual.cfgEnd'), tech: 'cfg_interval_end', value: adv.cfgEnd, def: 1, min: 0, max: 1, step: 0.01,
        disabled: isTurbo.value, why: t('aceGen.manual.baseOnly'), set: (v) => { adv.cfgEnd = v },
      },
    ],
  },
  {
    id: 'music', title: t('aceGen.manual.musicTitle'), sub: t('aceGen.manual.musicSub'), column: 1,
    rows: [
      // from a description the language model sets these itself (modelPicksLength: the same case)
      {
        kind: 'slider', id: 'bpm', label: t('aceGen.manual.bpm'), tech: 'bpm', value: bpm.value, def: 120, min: 30, max: 300, step: 1, auto: t('aceGen.bpmPlaceholder'),
        set: (v) => { bpm.value = v == null ? null : clamp(Math.round(v), 30, 300) },
      },
      { kind: 'slot', id: 'key', label: t('aceGen.keyScale'), tech: 'key_scale', changed: keyScale.value !== '', reset: () => { keyScale.value = '' } },
      {
        kind: 'select', id: 'time', label: t('aceGen.timeSignature'), tech: 'time_signature', value: timeSignature.value, def: '',
        options: [{ value: '', label: t('aceGen.timeSignatureAuto') }, ...TIME_SIGNATURES], set: (v) => { timeSignature.value = v },
        disabled: modelPicksLength.value, why: t('aceGen.manual.metaByModel'),
      },
      {
        kind: 'select', id: 'language', label: t('aceGen.vocalLanguage'), tech: 'vocal_language', value: vocalLanguage.value, def: '',
        options: [
          { value: '', label: aceVocalLanguage(autoVocalLanguage.value) ? `${t('aceGen.vocalLanguageAuto')}: ${vocalLanguageLabel(autoVocalLanguage.value)}` : t('aceGen.vocalLanguageAuto') },
          ...ACE_VOCAL_LANGUAGES.map((l) => ({ value: l.code, label: l.label })),
        ],
        set: (v) => { vocalLanguage.value = v },
      },
    ],
  },
  {
    id: 'lm', title: t('aceGen.manual.lmTitle'), sub: t('aceGen.manual.lmSub'), column: 1,
    rows: (() => {
      const off = !lmUsed.value
      const why = lmAvailable() ? t('aceGen.manual.noLmWithRef') : t('aceGen.manual.noLm')
      const picked = !!vocalLanguage.value
      const rows: ParamGroupSpec['rows'] = [
        { kind: 'toggle', id: 'thinking', label: t('aceGen.manual.thinking'), tech: 'thinking', value: adv.thinking, def: false, disabled: off, why, set: (v) => { adv.thinking = v } },
        { kind: 'slider', id: 'lmTemp', label: t('yueGen.manual.params.temperature'), tech: 'lm_temperature', value: adv.lmTemperature, def: 0.85, min: 0, max: 2, step: 0.05, disabled: off, why, set: (v) => { adv.lmTemperature = v } },
        { kind: 'slider', id: 'lmCfg', label: t('aceGen.manual.lmCfg'), tech: 'lm_cfg_scale', value: adv.lmCfg, def: 2.5, min: 1, max: 5, step: 0.1, disabled: off, why, set: (v) => { adv.lmCfg = v } },
        // ACE-Step reads 1.0 as its default 0.9: 0.99 is the most it takes
        { kind: 'slider', id: 'lmTopP', label: t('yueGen.manual.params.top_p'), tech: 'lm_top_p', value: adv.lmTopP, def: 0.9, min: 0.05, max: 0.99, step: 0.01, disabled: off, why, set: (v) => { adv.lmTopP = v == null ? null : clamp(v, 0.01, 0.99) } },
        { kind: 'slider', id: 'lmTopK', label: t('yueGen.manual.params.top_k'), tech: 'lm_top_k', value: adv.lmTopK, def: 0, min: 0, max: 200, step: 1, auto: t('aceGen.manual.off'), disabled: off, why, set: (v) => { adv.lmTopK = v } },
        { kind: 'text', id: 'lmNeg', label: t('aceGen.manual.lmNegative'), tech: 'lm_negative_prompt', value: adv.lmNegative, def: 'NO USER INPUT', disabled: off, why, set: (v) => { adv.lmNegative = v || 'NO USER INPUT' } },
        {
          kind: 'toggle', id: 'cotCaption', label: t('aceGen.manual.cotCaption'), tech: 'use_cot_caption', value: adv.cotCaption, def: true, disabled: off, why,
          warn: adv.cotCaption && mode.value === 'custom' ? t('aceGen.manual.cotCaptionHint') : undefined, set: (v) => { adv.cotCaption = v },
        },
        // a language picked by hand is sent with this off: on, the LM's guess would replace it
        {
          kind: 'toggle', id: 'cotLanguage', label: t('aceGen.manual.cotLanguage'), tech: 'use_cot_language', value: adv.cotLanguage, def: true,
          disabled: off || picked, why: off ? why : t('aceGen.manual.cotLanguagePicked'), set: (v) => { adv.cotLanguage = v },
        },
      ]
      return rows
    })(),
  },
  {
    id: 'ref', title: t('aceGen.manual.refTitle'), sub: t('aceGen.manual.refSub'), column: 0,
    rows: (() => {
      const noRef = !useRefAudio.value
      const coverLike = taskType.value === 'cover' || taskType.value === 'repaint'
      const repaint = taskType.value === 'repaint'
      const whyRef = t('aceGen.manual.needRef')
      const rows: ParamGroupSpec['rows'] = [
        {
          kind: 'slider', id: 'coverNoise', label: t('aceGen.manual.coverNoise'), tech: 'cover_noise_strength', value: adv.coverNoise, def: 0, min: 0, max: 1, step: 0.05,
          disabled: noRef || !coverLike, why: noRef ? whyRef : t('aceGen.manual.coverRepaintOnly'), set: (v) => { adv.coverNoise = v },
        },
        {
          kind: 'select', id: 'repaintMode', label: t('aceGen.manual.repaintMode'), tech: 'repaint_mode', value: adv.repaintMode, def: 'balanced',
          options: (['conservative', 'balanced', 'aggressive'] as const).map((m) => ({ value: m, label: t(`aceGen.manual.repaintModes.${m}`) })),
          disabled: noRef || !repaint, why: noRef ? whyRef : t('aceGen.manual.repaintOnly'), set: (v) => { adv.repaintMode = v as typeof adv.repaintMode },
        },
        {
          kind: 'slider', id: 'repaintStrength', label: t('aceGen.manual.repaintStrength'), tech: 'repaint_strength', value: adv.repaintStrength, def: 0.5, min: 0, max: 1, step: 0.05,
          disabled: noRef || !repaint || adv.repaintMode !== 'balanced', why: noRef ? whyRef : !repaint ? t('aceGen.manual.repaintOnly') : t('aceGen.manual.balancedOnly'), set: (v) => { adv.repaintStrength = v == null ? null : clamp(v, 0, 1) },
        },
        {
          kind: 'slider', id: 'wavCrossfade', label: t('aceGen.manual.wavCrossfade'), tech: 'repaint_wav_crossfade_sec', value: adv.wavCrossfade, def: 0, min: 0, max: 2, step: 0.05,
          note: (v) => t('yueGen.manual.seconds', { n: v.toFixed(2) }), disabled: noRef || !repaint, why: noRef ? whyRef : t('aceGen.manual.repaintOnly'), set: (v) => { adv.wavCrossfade = v },
        },
        {
          kind: 'slider', id: 'latentCrossfade', label: t('aceGen.manual.latentCrossfade'), tech: 'repaint_latent_crossfade_frames', value: adv.latentCrossfade, def: 10, min: 0, max: 50, step: 1,
          note: (v) => t('yueGen.manual.seconds', { n: (v / 25).toFixed(2) }), disabled: noRef || !repaint, why: noRef ? whyRef : t('aceGen.manual.repaintOnly'), set: (v) => { adv.latentCrossfade = v },
        },
      ]
      return rows
    })(),
  },
  {
    id: 'result', title: t('sa3Gen.manual.resultTitle'), sub: t('aceGen.manual.resultSub'), column: 1,
    rows: [
      {
        kind: 'select', id: 'format', label: t('aceGen.format'), tech: 'audio_format', value: audioFormat.value, def: 'mp3',
        options: ['mp3', 'wav', 'flac'].map((x) => ({ value: x, label: x })), set: (v) => { audioFormat.value = v as 'mp3' | 'wav' | 'flac' },
      },
      { kind: 'slider', id: 'duration', label: t('aceGen.manual.length'), tech: 'audio_duration', value: lengthIsAuto.value ? null : duration.value, def: 120, min: 10, max: 300, step: 5, note: clock,
        ...(modelPicksLength.value ? { auto: t('aceGen.simple.auto') } : {}),
        set: (v) => { if (v == null) { if (modelPicksLength.value) lengthAuto.value = true; else duration.value = 120 } else { duration.value = v; lengthAuto.value = false } } },
      { kind: 'toggle', id: 'tiled', label: t('aceGen.manual.tiled'), tech: 'use_tiled_decode', value: adv.tiled, def: true, set: (v) => { adv.tiled = v } },
    ],
  },
])
const manualRows = computed(() => manualGroups.value.flatMap((g) => g.rows))
const manualChanged = computed(() => manualRows.value.filter((r) => !r.disabled && rowChanged(r)).length)
// The model and the length are the form's own pills too: Reset in the tuning leaves them, so it never changes
// what the form shows under Settings without the user seeing it.
const SONG_ROWS = new Set(['model', 'duration'])
const resettableRows = computed(() => manualRows.value.filter((r) => !r.disabled && !SONG_ROWS.has(r.id) && rowChanged(r)))
function resetManual() {
  for (const r of resettableRows.value) resetRow(r)
}

// ---- Removing a LoRA from the list takes two clicks on the same button, as a take's bin does ----
const armedLora = ref('')
let disarmLoraTimer: ReturnType<typeof setTimeout> | null = null
function askRemoveLora(path: string) {
  if (disarmLoraTimer) clearTimeout(disarmLoraTimer)
  if (armedLora.value === path) {
    armedLora.value = ''
    if (selectedLoraPath.value === path) selectedLoraPath.value = ''
    removeLora(path)
    return
  }
  armedLora.value = path
  disarmLoraTimer = setTimeout(() => { armedLora.value = '' }, 4000)
}
onBeforeUnmount(() => { if (disarmLoraTimer) clearTimeout(disarmLoraTimer) })
// ---- The tuning (in Settings): a few plain choices, or every parameter by hand; the console shows them all at once ----
const TUNING_MODE_KEY = 'remiqora_ace_tuning_mode'
const readTuningMode = (): 'simple' | 'manual' => { try { return localStorage.getItem(TUNING_MODE_KEY) === 'manual' ? 'manual' : 'simple' } catch { return 'simple' } }
const tuningMode = ref<'simple' | 'manual'>(readTuningMode())
watch(tuningMode, (m) => { try { localStorage.setItem(TUNING_MODE_KEY, m) } catch { /* private window */ } })
const consoleOpen = ref(false)
// Turbo has no "more" (it stops at 8); the others double their own default (base 64, SFT 100)
const moreSteps = computed(() => modelSteps.value * 2)
const SIMPLE_TEMPOS = [{ id: 'slow', bpm: 80 }, { id: 'medium', bpm: 110 }, { id: 'fast', bpm: 140 }]
const simpleRows = computed<SimpleChoice[]>(() => [
  ...(isTurbo.value ? [] : [{
    id: 'steps', label: t('params.simple.steps'), hint: t('params.simple.stepsHint'),
    options: [{ id: 'normal', label: t('params.simple.normal', { n: modelSteps.value }) }, { id: 'more', label: t('params.simple.more', { n: moreSteps.value }) }],
    active: inferenceSteps.value == null ? 'normal' : inferenceSteps.value === moreSteps.value ? 'more' : null,
    pick: (id: string) => { inferenceSteps.value = id === 'more' ? moreSteps.value : null; inferenceStepsTouched.value = id === 'more' },
  }]),
  // no length here: it is the form's Length pill (one control, with Auto); the manual tuning's slider is the same value
  {
    id: 'tempo', label: t('aceGen.simple.tempo'), hint: t(modelPicksLength.value ? 'aceGen.simple.tempoWish' : 'aceGen.simple.tempoHint'),
    options: [{ id: 'auto', label: t('aceGen.simple.auto') }, ...SIMPLE_TEMPOS.map((x) => ({ id: x.id, label: t(`aceGen.simple.${x.id}`, { n: x.bpm }) }))],
    active: bpm.value == null ? 'auto' : SIMPLE_TEMPOS.find((x) => x.bpm === bpm.value)?.id ?? null,
    pick: (id: string) => { bpm.value = SIMPLE_TEMPOS.find((x) => x.id === id)?.bpm ?? null },
  },
  {
    id: 'key', label: t('aceGen.simple.key'), hint: t(modelPicksLength.value ? 'aceGen.simple.keyWish' : 'aceGen.simple.keyHint'),
    options: [{ id: 'auto', label: t('aceGen.simple.auto') }, { id: 'major', label: t('aceGen.simple.major') }, { id: 'minor', label: t('aceGen.simple.minor') }],
    active: !keyScale.value ? 'auto' : (['major', 'minor'].includes(parseKeyScale(keyScale.value)?.mode.id ?? '') ? parseKeyScale(keyScale.value)!.mode.id : null),
    // no tonic chosen yet: the plainest keys, C major and A minor; a tonic set by hand stays
    pick: (id: string) => { keyScale.value = id === 'auto' ? '' : formatKeyScale(parseKeyScale(keyScale.value)?.tonic || (id === 'major' ? 'C' : 'A'), id) },
  },
  {
    id: 'format', label: t('aceGen.format'), hint: t('aceGen.simple.formatHint'),
    options: ['mp3', 'wav', 'flac'].map((x) => ({ id: x, label: x })), active: audioFormat.value,
    pick: (id) => { audioFormat.value = id as 'mp3' | 'wav' | 'flac' },
  },
])
/** What the request will carry: the takes and the seed, then what was set by hand. */
const requestLine = computed(() => [
  { k: 'batch_size', v: String(batchSize.value), set: false },
  { k: 'seed', v: seedValue.value == null ? t('yueGen.manual.seedRandom') : String(seedValue.value), set: false },
  ...changedParts(manualRows.value, { key: keyScale.value }),
])
</script>

<template>
  <div class="lg:flex lg:min-h-0 lg:flex-1 lg:flex-col">
    <div class="flex flex-col rounded-xl border border-border bg-panel lg:min-h-0 lg:flex-1">
      <!-- What to start from, a description or your own words; at the right the form's mode, and in the detailed form
           Settings and the presets, as icons so the row stays one -->
      <!-- out of sight while the lyrics are unfolded over the whole form -->
      <div v-show="!unfolded" class="flex shrink-0 flex-wrap items-center gap-x-2 gap-y-1.5 border-b border-border px-3 py-2.5">
        <div v-roving class="inline-flex overflow-hidden rounded-lg border border-border text-xs" role="radiogroup" :aria-label="t('aceGen.modeLabel')">
          <button
            v-for="m in (['simple', 'custom'] as const)" :key="m" type="button" role="radio" :aria-checked="mode === m"
            class="px-3 py-1.5 transition-colors" :class="mode === m ? 'bg-accent1/20 font-medium text-text' : 'text-text-dim hover:bg-panel-2 hover:text-text'"
            @click="setMode(m)"
          >{{ t(m === 'simple' ? 'aceGen.modeDescribe' : 'aceGen.modeOwn') }}</button>
        </div>
        <div class="ms-auto flex items-center gap-1">
          <template v-if="!simpleForm">
            <button
              ref="moreBtn" type="button" class="relative inline-flex h-[1.875rem] w-[1.875rem] items-center justify-center rounded-lg border text-xs transition-colors focus-visible:outline-2 focus-visible:outline-accent1"
              :class="moreOpen ? 'border-accent1/60 bg-accent1/10 text-text' : 'border-border text-text-dim hover:text-text'" :aria-expanded="moreOpen" aria-controls="ace-more" :title="t('yueGen.more')"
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
      </div>

      <div class="relative flex min-h-0 flex-1 flex-col">
      <!-- The song itself. The description, or the words, take the height that is left; the style and one row of
           choices sit under them. It scrolls only when the window is too low for all of it -->
      <div id="ace-panel-song" class="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto p-4">
        <!-- From a description: the engine's language model writes the song -->
        <div v-if="mode === 'simple'" class="flex flex-col gap-1.5 lg:min-h-48 lg:flex-1">
          <label class="shrink-0 text-[13px] font-medium text-text" for="ace-simple">{{ t('aceGen.simpleLabel') }}</label>
          <div class="relative lg:min-h-0 lg:flex-1">
            <textarea
              id="ace-simple" v-model="simpleQuery" rows="7" :class="{ 'idea-flash': flash.simple }"
              class="block min-h-48 w-full resize-none rounded-lg border border-border bg-panel-2 p-2.5 pb-12 text-sm leading-relaxed text-text lg:h-full lg:min-h-0"
              :placeholder="t('aceGen.simplePlaceholder')" :readonly="assistWriting" aria-describedby="ace-simple-note"
            ></textarea>
            <!-- the assistant, quiet in the field's corner: pale until there is a description to write from -->
            <div class="absolute bottom-2 end-2 flex items-center gap-1.5">
              <button
                v-if="assistWriting" type="button"
                class="inline-flex min-h-7 items-center gap-1.5 rounded-md border border-border bg-panel px-2.5 py-1 text-xs text-text-dim transition-colors hover:border-status-failed/60 hover:text-status-failed focus-visible:outline-2 focus-visible:outline-accent1 disabled:opacity-50"
                :disabled="assistStopping" @click="assistStop"
              ><SparklesIcon class="h-3.5 w-3.5 animate-pulse text-accent1-text motion-reduce:animate-none" />{{ t('create.idea.stop') }}</button>
              <button
                v-else type="button"
                class="inline-flex min-h-7 items-center gap-1.5 rounded-md border border-accent1/40 bg-accent1/10 px-2.5 py-1 text-xs font-medium text-accent1-text transition-colors hover:bg-accent1/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent1 disabled:cursor-default disabled:border-border disabled:bg-transparent disabled:text-text-dim disabled:opacity-60"
                :disabled="!assistCan" :title="assistTitle" @click="assistWrite"
              ><SparklesIcon class="h-3.5 w-3.5" />{{ t('create.idea.write') }}</button>
            </div>
          </div>
          <!-- what the ✦ does, or how it goes: the stage while it writes, its error, or the way to its model -->
          <p id="ace-simple-note" class="shrink-0 text-xs leading-relaxed" :class="assistError ? 'text-status-failed' : 'text-text-dim'" role="status" aria-live="polite">
            <span v-if="assistWriting" class="tabular-nums">{{ assistStage }}</span>
            <template v-else-if="assistError">{{ assistError }}</template>
            <template v-else-if="assistMissing">
              {{ t('aceGen.assistNote') }} {{ t('create.idea.noAssistantNote') }}
              <router-link to="/models" class="rounded text-accent1-text underline-offset-2 hover:underline focus-visible:outline-2 focus-visible:outline-accent1">{{ t('create.idea.noAssistantLink') }}</router-link>
            </template>
            <template v-else>{{ t('aceGen.assistNote') }}</template>
          </p>
          <p v-if="!lmAvailable()" class="shrink-0 text-xs leading-relaxed text-text-dim">
            {{ t('aceGen.noLmNote') }}
            <template v-if="selectedModel && !isTurbo">{{ t('aceGen.noLmBaseNote') }}</template>
          </p>
        </div>

        <!-- Your own words, as section blocks or as the text with its tags, and the style under them -->
        <template v-else>
          <div class="flex flex-col gap-1.5 lg:min-h-48 lg:flex-1">
            <div class="flex items-center gap-2">
              <label for="ace-lyrics" class="shrink-0 text-[13px] font-medium text-text">{{ t('aceGen.lyricsLabel') }}</label>
              <span class="ms-auto min-w-0 truncate text-xs tabular-nums text-text-dim max-sm:invisible">{{ !instrumental && sungLines ? t('yueGen.lines', { n: sungLines }) : '' }}</span>
              <div v-if="!instrumental" v-roving class="inline-flex shrink-0 overflow-hidden rounded-md border border-border text-xs" role="radiogroup" :aria-label="t('yueGen.sheet.view')">
                <button
                  v-for="v in (['blocks', 'text'] as const)" :key="v" type="button" role="radio" :aria-checked="lyricsView === v"
                  class="px-2 py-0.5 transition-colors" :class="lyricsView === v ? 'bg-accent1/20 font-medium text-text' : 'text-text-dim hover:text-text'"
                  @click="lyricsView = v"
                >{{ t(`yueGen.sheet.${v}`) }}</button>
              </div>
              <label class="flex shrink-0 cursor-pointer items-center gap-1.5 text-xs text-text-dim">
                <input v-model="instrumental" type="checkbox" class="rounded border-border" />
                {{ t('aceGen.noVocal') }}
              </label>
              <!-- the words over the whole form column, and back (lg up); there are none to unfold for an instrumental -->
              <LyricsUnfoldButton v-if="!instrumental" :unfolded="unfolded" controls="ace-panel-song" @toggle="onUnfold" />
              <HelpIconButton :topic="t('aceGen.lyricsLabel')" @click="helpOpen = 'lyrics'" />
            </div>
            <LyricsSheet
              v-if="!instrumental" v-model="customLyrics" :view="lyricsView" input-id="ace-lyrics" :flash="flash.lyrics"
              :placeholder="t('aceGen.lyricsPlaceholder')"
            />
            <!-- an instrumental: no words; the place they had says why, and the style below sets the music -->
            <p v-else class="flex min-h-24 items-center justify-center rounded-lg bg-panel-2/50 px-3 py-2 text-center text-xs text-text-dim lg:min-h-0 lg:flex-1">{{ t('aceGen.noVocalHint') }}</p>
          </div>

          <div v-show="!unfolded" class="shrink-0 space-y-1.5">
            <div class="flex items-center gap-2">
              <label for="ace-style" class="shrink-0 text-[13px] font-medium text-text">{{ t('aceGen.styleLabel') }}</label>
              <!-- a short word of advice, the whole of it on hover and read with the field -->
              <span class="ms-auto min-w-0 truncate text-xs text-text-dim" :title="t('aceGen.styleHintFull')" aria-hidden="true">{{ t('aceGen.styleHint') }}</span>
              <HelpIconButton :topic="t('aceGen.styleLabel')" @click="helpOpen = 'style'" />
            </div>
            <p id="ace-style-hint" class="sr-only">{{ t('aceGen.styleHintFull') }}</p>
            <!-- the id lands on the tag input's own <input>: the label points at it and validation focuses it -->
            <TagInput
              id="ace-style" v-model="customPrompt" :class="{ 'idea-flash': flash.style }" :placeholder="t('aceGen.stylePlaceholder')"
              :describedby="styleScript ? 'ace-style-hint ace-style-script' : 'ace-style-hint'"
            />
            <StyleScriptNote id="ace-style-script" :style-text="customPrompt" :text="t('yueGen.styleNonLatin', { engine: 'ACE-Step' })" />
          </div>
        </template>

        <!-- the simple form: the quality step (a checkpoint and its steps) in place of the model and Settings -->
        <QualityRow
          v-if="simpleForm && aceQualityOptions.length" v-show="!unfolded" id="ace-quality" class="shrink-0"
          :options="aceQualityOptions" :value="aceQuality" :hint="aceQualityHint"
          @pick="(q) => setAceQuality(q as AceQuality)" @normal="setAceQuality('normal')"
        />

        <!-- the reference track and the model: buttons that say the choice, each opens a panel above (the detailed form) -->
        <div v-show="!unfolded && !simpleForm" id="ace-choices" class="relative flex shrink-0 flex-wrap gap-2">
          <PopMenu
            v-model:open="refMenu" :label="t('aceGen.refPill')" :button-label="`${t('aceGen.refPill')}: ${refValue}`" :title="refAudioFile ? `${t('aceGen.taskTypes.' + taskType)}: ${refAudioFile.name}` : undefined"
            :button-class="[PILL, 'grow basis-40', useRefAudio && 'border-accent1/50 bg-accent1/15']"
          >
            <template #button>
              <WaveIcon class="h-4 w-4 shrink-0" :class="useRefAudio ? 'text-accent1-text' : 'text-text-dim'" />
              <span class="shrink-0 text-text-dim">{{ t('aceGen.refPill') }}</span>
              <span class="min-w-0 truncate font-semibold text-text">{{ refValue }}</span>
              <ChevronIcon class="ms-auto h-3.5 w-3.5 shrink-0 text-text-dim" />
            </template>
            <!-- A reference track: a cover, a redone range, a part taken out or added -->
            <div class="space-y-3 p-1.5">
              <div class="flex items-center justify-between">
                <span class="text-[13px] font-medium text-text">{{ t('aceGen.refAudio') }}</span>
                <HelpIconButton :topic="t('aceGen.refAudio')" @click="helpOpen = 'remix'" />
              </div>
              <p class="text-xs text-text-dim">{{ t('aceGen.refOff') }}</p>
              <!-- the drop zone: a file dropped or chosen, or a library track; a chosen one turns the reference mode on -->
              <div
                class="flex flex-col items-center gap-2 rounded-lg border-2 border-dashed px-3 py-4 text-center transition-colors"
                :class="refDragOver ? 'border-accent1 bg-accent1/10' : refAudioFile ? 'border-accent1/40 bg-accent1/[0.04]' : 'border-border'"
                @dragover.prevent="refDragOver = true" @dragleave="refDragOver = false" @drop.prevent="onRefDrop"
              >
                <p v-if="refLoading" class="text-xs text-text-dim">{{ t('aceGen.refLoading') }}</p>
                <p v-else-if="refAudioFile" class="max-w-full truncate text-sm font-medium text-text" :title="refAudioFile.name">{{ refAudioFile.name }}</p>
                <p v-else class="text-xs text-text-dim">{{ t('aceGen.refDrop') }}</p>
                <div class="flex flex-wrap justify-center gap-2">
                  <!-- the real input is sr-only: the label shows where the keyboard focus is -->
                  <label class="cursor-pointer rounded-md border border-border px-3 py-1.5 text-xs text-text hover:bg-panel-2 focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-accent1">
                    {{ t('aceGen.refChoose') }}
                    <input id="ace-ref-file" type="file" accept="audio/*" class="sr-only" :aria-label="t('aceGen.refFile')" @change="onRefFileChange" />
                  </label>
                  <button type="button" class="rounded-md border border-border px-3 py-1.5 text-xs text-text hover:bg-panel-2" @click="openRefPicker">{{ t('aceGen.refFromLibrary') }}</button>
                  <button v-if="refAudioFile" type="button" class="rounded-md px-3 py-1.5 text-xs text-text-dim hover:text-text" @click="refAudioFile = null">{{ t('aceGen.refRemove') }}</button>
                </div>
              </div>

              <ChipGroup v-model="taskType" :options="taskTypeOptions" :aria-label="t('aceGen.taskType')" />

              <div v-if="taskType === 'repaint'" class="grid grid-cols-2 gap-2">
                <div>
                  <label class="text-[13px] font-medium text-text" for="ace-repaint-start">{{ t('aceGen.repaintStart') }}</label>
                  <input id="ace-repaint-start" v-model.number="repaintStart" type="number" min="0" class="w-full rounded-lg border border-border bg-panel-2 p-2 text-sm text-text" />
                </div>
                <div>
                  <label class="text-[13px] font-medium text-text" for="ace-repaint-end">{{ t('aceGen.repaintEnd') }}</label>
                  <input id="ace-repaint-end" v-model.number="repaintEnd" type="number" min="0" class="w-full rounded-lg border border-border bg-panel-2 p-2 text-sm text-text" />
                </div>
              </div>

              <div v-if="taskType === 'extract' || taskType === 'lego'">
                <label class="text-[13px] font-medium text-text" for="ace-track-part">{{ t('aceGen.trackPart') }}</label>
                <select id="ace-track-part" v-model="trackName" class="w-full rounded-lg border border-border bg-panel-2 p-2 text-sm text-text">
                  <option v-for="opt in trackOptions" :key="opt.value" :value="opt.value">{{ opt.label }}</option>
                </select>
              </div>

              <div v-if="taskType === 'complete'">
                <!-- a chip group is not labelable: its name goes in as aria-label -->
                <p class="mb-1 block text-[13px] font-medium text-text">{{ t('aceGen.trackPartsToAdd') }}</p>
                <ChipGroup v-model="trackClasses" multiple :options="trackOptions" :aria-label="t('aceGen.trackPartsToAdd')" />
              </div>

              <div v-if="taskType === 'cover' || taskType === 'repaint'">
                <!-- audio_cover_strength 1 keeps the most of the source: the slider runs the other way, from close to free -->
                <label class="text-[13px] font-medium text-text" for="ace-cover-strength">{{ t('aceGen.closeness') }}</label>
                <input
                  id="ace-cover-strength" type="range" min="0" max="1" step="0.05" class="w-full accent-accent1"
                  :value="1 - coverStrength" :aria-valuetext="`${t('aceGen.closeness')}: ${coverStrength.toFixed(2)}`"
                  @input="coverStrength = clamp(1 - Number(($event.target as HTMLInputElement).value), 0, 1)"
                />
                <span class="flex justify-between text-xs text-text-dim" aria-hidden="true"><span>{{ t('aceGen.closenessLow') }}</span><span>{{ t('aceGen.closenessHigh') }}</span></span>
                <p class="mt-1 text-xs text-text-dim">{{ t('aceGen.closenessHint') }}</p>
              </div>
            </div>
          </PopMenu>

          <PopMenu v-if="models.length > 1" v-model:open="modelMenu" :label="t('aceGen.model')" :button-label="`${t('aceGen.model')}: ${shortModel(modelName)}`" :title="t('aceGen.model')" :button-class="[PILL, 'grow']">
            <template #button>
              <GearIcon class="h-4 w-4 shrink-0 text-text-dim" />
              <span id="ace-model-label" class="sr-only">{{ t('aceGen.model') }}</span>
              <span class="min-w-0 truncate font-semibold text-text">{{ shortModel(modelName) }}</span>
              <ChevronIcon class="ms-auto h-3.5 w-3.5 shrink-0 text-text-dim" />
            </template>
            <div v-roving class="space-y-0.5" role="radiogroup" aria-labelledby="ace-model-label">
              <button
                v-for="m in models" :key="m.name" type="button" role="radio" :aria-checked="selectedModel === m.name"
                class="flex w-full items-start gap-2.5 rounded-lg px-2.5 py-2 text-start transition-colors" :class="selectedModel === m.name ? 'bg-accent1/10' : 'hover:bg-panel-2'"
                @click="selectedModel = m.name"
              >
                <span class="mt-0.5 h-4 w-4 shrink-0 rounded-full border-2" :class="selectedModel === m.name ? 'border-accent1 bg-accent1 shadow-[inset_0_0_0_3px_var(--color-panel)]' : 'border-text-dim/60'" aria-hidden="true"></span>
                <span class="min-w-0">
                  <span class="block text-[13px] font-semibold text-text">{{ shortModel(m.name) }}</span>
                  <span class="block truncate text-xs text-text-dim">{{ m.name }}</span>
                </span>
              </button>
            </div>
            <p class="px-2.5 pt-2 text-xs text-text-dim">{{ t('aceGen.modelNote') }}</p>
          </PopMenu>
        </div>

        <!-- the length in seconds, in both forms: common lengths, or the seconds themselves; from a description Auto
             leaves it to the model -->
        <LengthRow
          v-show="!unfolded" id="ace-length" class="shrink-0" input-id="ace-length-seconds"
          :model-value="duration" :presets="LENGTH_CHIPS" :min="ACE_MIN_SECONDS" :max="ACE_MAX_SECONDS" :step="1"
          :hint="lengthRowHint" who="ACE-Step" :auto="modelPicksLength" :is-auto="lengthIsAuto"
          @update:model-value="setLength" @auto="lengthAuto = true"
        />
      </div>

      <!-- Settings: what a song does not need to be made. The panel drops from the header over the body and scrolls
           inside itself; the form keeps its height, Create stays in reach -->
      <div v-show="moreOpen" class="absolute inset-0 z-30 bg-bg/60" aria-hidden="true" @click="moreOpen = false"></div>
      <div
        v-show="moreOpen" id="ace-more" ref="morePanel" role="dialog" :aria-label="t('yueGen.more')" tabindex="-1"
        class="absolute inset-x-0 top-0 z-30 flex max-h-full flex-col rounded-b-xl border-b border-text-dim/25 bg-panel shadow-2xl outline-none" @keydown.esc.stop="closeMore"
      >
        <div class="flex shrink-0 items-center gap-2 px-4 pb-2 pt-3">
          <p class="text-sm font-semibold text-text">{{ t('yueGen.more') }} <span class="ms-1 text-xs font-normal text-text-dim">ACE-Step</span></p>
          <button
            type="button" class="ms-auto flex h-7 w-7 items-center justify-center rounded text-text-dim hover:bg-panel-2 hover:text-text focus-visible:outline-2 focus-visible:outline-accent1"
            :title="t('common.close')" :aria-label="t('common.close')" @click="closeMore"
          ><svg viewBox="0 0 24 24" class="h-4 w-4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" /></svg></button>
        </div>
        <div class="min-h-0 flex-1 space-y-4 overflow-y-auto px-4 pb-4 pt-1">
          <!-- the seed: empty (the dice pressed) lets the engine pick one for each take -->
          <div class="flex flex-wrap items-center justify-between gap-2">
            <label for="ace-seed" class="text-[13px] font-medium text-text">{{ t('aceGen.seed') }}</label>
            <div class="flex items-center gap-1.5 text-xs">
              <input
                id="ace-seed" type="number" :value="seedValue ?? ''" :disabled="seedRandom" :placeholder="t('aceGen.seedPlaceholder')"
                class="w-36 rounded-lg border border-border bg-panel-2 px-2 py-1.5 text-xs tabular-nums text-text disabled:text-text-dim" @change="onSeedInput"
              />
              <!-- a toggle: pressed = a new random seed for each take -->
              <button
                type="button" class="min-h-6 min-w-6 rounded-lg border px-2 py-1.5" :class="seedRandom ? 'border-accent1/60 bg-accent1/15 text-text' : 'border-border text-text-dim hover:text-text'"
                :aria-pressed="seedRandom" :title="t('yueGen.randomSeed')" :aria-label="t('yueGen.randomSeed')" @click="toggleSeedRandom"
              ><span aria-hidden="true">🎲</span></button>
            </div>
          </div>

          <MakeCoverOption engine="ace_step" />

          <!-- The tuning: a few plain choices, or every parameter in groups -->
          <div id="ace-panel-tuning" class="space-y-3">
            <p class="text-[13px] font-medium text-text">{{ t('aceGen.tuningTitle') }}</p>
            <div class="flex flex-wrap items-center gap-2">
              <div v-roving class="inline-flex overflow-hidden rounded-lg border border-border text-xs" role="radiogroup" :aria-label="t('aceGen.tuningTitle')">
                <button
                  v-for="m in (['simple', 'manual'] as const)" :key="m" type="button" role="radio" :aria-checked="tuningMode === m"
                  class="px-3 py-1.5 transition-colors" :class="tuningMode === m ? 'bg-accent1/20 font-medium text-text' : 'text-text-dim hover:bg-panel-2 hover:text-text'"
                  @click="tuningMode = m"
                >{{ t(`yueGen.manual.${m}`) }}</button>
              </div>
              <HelpIconButton :topic="t('aceGen.tuningTitle')" @click="helpOpen = 'advanced'" />
              <template v-if="tuningMode === 'manual'">
                <span class="ms-auto text-xs text-text-dim">{{ t('yueGen.manual.changed', { n: resettableRows.length, total: manualRows.filter((r) => !SONG_ROWS.has(r.id)).length }) }}</span>
                <!-- only the tuning's own rows: the model and the length are the form's pills and stay -->
                <button type="button" class="min-h-6 rounded-lg border border-border px-2 py-1 text-xs text-text-dim hover:text-text disabled:cursor-not-allowed disabled:opacity-40" :disabled="!resettableRows.length" @click="resetManual">{{ t('yueGen.manual.reset') }}</button>
              </template>
              <!-- the console (every group at once, in a window) opens from Simple too -->
              <button type="button" class="min-h-6 min-w-6 rounded-lg border border-border px-2 py-1 text-xs text-text-dim hover:text-text" :class="tuningMode === 'manual' ? '' : 'ms-auto'" :title="t('yueGen.manual.console')" :aria-label="t('yueGen.manual.console')" @click="consoleOpen = true"><span aria-hidden="true">⤢</span></button>
            </div>
            <SimpleChoices v-if="tuningMode === 'simple'" :rows="simpleRows" />
            <!-- the LoRA in plain view too: the one in use (or none) and the way to train one -->
            <div v-if="tuningMode === 'simple'" class="flex flex-wrap items-center justify-between gap-2">
              <label for="ace-simple-lora" class="text-[13px] font-medium text-text">{{ t('aceGen.loraSimple') }}</label>
              <span class="flex items-center gap-2 text-xs">
                <select id="ace-simple-lora" v-model="selectedLoraPath" class="max-w-[12rem] rounded-lg border border-border bg-panel-2 px-2 py-1.5 text-xs text-text">
                  <option value="">{{ t('aceGen.noLora') }}</option>
                  <option v-for="l in loras" :key="l.path" :value="l.path">{{ l.name }}</option>
                </select>
                <span class="text-text-dim" aria-hidden="true">·</span>
                <button type="button" class="text-accent1-text hover:underline" @click="openLoraTraining">{{ t('aceGen.loraTrain') }}</button>
              </span>
            </div>
            <ParamGroups v-else :groups="manualGroups">
              <template #key><KeyScalePicker v-model="keyScale" :empty-label="t('keyScale.notSet')" /></template>
            </ParamGroups>

            <!-- the LoRA list: adapters are registered by a name and a folder -->
            <CollapsibleDetails v-if="tuningMode === 'manual'" :summary="t('aceGen.manual.myLoras', { n: loras.length })">
              <div class="flex items-center gap-2">
                <input
                  v-model="newLoraName" type="text" :placeholder="t('aceGen.loraNamePlaceholder')" :aria-label="t('aceGen.loraName')"
                  class="w-1/3 rounded-lg border border-border bg-panel-2 p-1.5 text-xs text-text"
                />
                <input
                  v-model="newLoraPath" type="text" :placeholder="t('aceGen.loraPathPlaceholder')" :aria-label="t('aceGen.loraPath')"
                  class="min-w-0 flex-1 rounded-lg border border-border bg-panel-2 p-1.5 text-xs text-text"
                />
                <button
                  type="button" class="min-h-6 rounded-lg border border-border px-2 py-1.5 text-xs text-text-dim hover:text-text"
                  :title="t('aceGen.addLora')" :aria-label="t('aceGen.addLora')" @click="registerNewLora"
                ><span aria-hidden="true">+</span></button>
              </div>
              <ul v-if="loras.length" class="space-y-1">
                <li v-for="l in loras" :key="l.path" class="flex items-center justify-between gap-2 text-xs text-text">
                  <span class="truncate" :title="l.path">{{ l.name }}</span>
                  <!-- the first click turns it into "Remove?" for a few seconds, the second removes -->
                  <button
                    type="button" class="min-h-6 shrink-0 rounded-lg px-2"
                    :class="armedLora === l.path ? 'border border-status-failed/60 bg-status-failed/15 font-medium text-status-failed' : 'text-status-failed hover:underline'"
                    :aria-label="armedLora === l.path ? t('aceGen.removeLoraConfirm') : t('aceGen.removeLoraNamed', { name: l.name })"
                    @click="askRemoveLora(l.path)"
                  >{{ armedLora === l.path ? t('aceGen.removeLoraConfirm') : t('aceGen.removeLora') }}</button>
                </li>
              </ul>
            </CollapsibleDetails>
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
            v-if="unfolded" :style-text="customPrompt" :summary="choicesSummary.text" :summary-label="choicesSummary.label"
            @style="foldTo('#ace-style')" @summary="foldTo(simpleForm ? '#ace-length-seconds' : '#ace-choices button[aria-expanded]')"
          >
            <template #icon>
              <ClockIcon class="h-3.5 w-3.5 shrink-0 text-text-dim" />
            </template>
          </LyricsUnfoldSummary>
          <div v-else class="flex items-center gap-2 text-xs">
            <span id="ace-takes-label" class="text-text-dim">{{ t('yueGen.takes') }}</span>
            <!-- named by the visible word next to it (WCAG 2.5.3: the spoken name matches the label) -->
            <div v-roving class="inline-flex overflow-hidden rounded-lg border border-border" role="radiogroup" aria-labelledby="ace-takes-label">
              <button
                v-for="n in ([1, 2, 4] as const)" :key="n" type="button" role="radio" :aria-checked="batchSize === n"
                class="min-w-8 px-2 py-1.5 tabular-nums" :class="batchSize === n ? 'bg-accent1/20 font-medium text-text' : 'text-text-dim hover:bg-panel-2'"
                @click="batchSize = n"
              >{{ n }}</button>
            </div>
          </div>
          <!-- beside the takes while it fits; a longer name ("Start ACE-Step and create") takes the next row whole -->
          <button type="button" class="accent-gradient min-w-0 rounded-lg py-2.5 text-sm font-semibold text-white disabled:opacity-50" :class="unfolded ? 'flex-none px-4' : 'flex-auto px-3'" :disabled="submitting" @click="submit">
            {{ submitting ? t('aceGen.submitting') : createLabel(t('aceGen.submit')) }}<span v-if="!submitting && batchSize > 1" class="ms-1.5 font-normal">× {{ batchSize }}</span>
          </button>
        </div>
        <!-- the engine is stopped: Create starts it; one dim line says what that costs -->
        <EngineStartNotice v-if="engineStopped" model-id="ace_step" line class="-mt-1" />
        <!-- the live region is always there (an inserted one is often not read); from lg the session is beside the form -->
        <p role="status" class="text-center text-xs text-text empty:-mt-2.5 lg:sr-only">
          <a v-if="queuedTakes" href="#create-session" class="underline underline-offset-2 hover:text-accent1" @click.prevent="toSession">{{ t('aceGen.queuedStatus', { n: queuedTakes }) }}</a>
        </p>
      </div>
    </div>

    <LibraryPicker v-if="refPickerOpen" mode="pick" @pick="onRefPick" @close="refPickerOpen = false" />

    <ParamConsole
      :open="consoleOpen" :title="t('params.consoleTitle', { name: 'ACE-Step' })" :groups="manualGroups" :changed="manualChanged" :total="manualRows.length"
      :request="requestLine" :note="t('params.consoleNote')" @close="consoleOpen = false" @reset="resetManual"
    >
      <template #key><KeyScalePicker v-model="keyScale" :empty-label="t('keyScale.notSet')" /></template>
    </ParamConsole>

    <!-- The help windows, in the editor guide's look (HelpBody, HelpSection, HelpTable) -->
    <HelpModal :open="helpOpen === 'style'" :title="t('aceGen.help.style.title')" wide @close="helpOpen = null">
      <HelpBody :lead="t('aceGen.help.style.intro')">
        <HelpTable
          :columns="[{ key: 'dim', label: t('aceGen.help.style.dimHeader'), nowrap: true }, { key: 'examples', label: t('aceGen.help.style.examplesHeader') }]"
          :rows="tm('aceGen.help.style.rows') as { dim: string; examples: string }[]"
        />
        <HelpSection :title="t('aceGen.help.style.tipsTitle')" tone="tips">
          <HelpList :items="tm('aceGen.help.style.tips') as string[]" />
        </HelpSection>
        <HelpSection :title="t('aceGen.help.style.examplesTitle')">
          <HelpExamples :items="helpStyleExamples" mono pickable @pick="useStyleExample" />
        </HelpSection>
      </HelpBody>
    </HelpModal>
    <HelpModal :open="helpOpen === 'lyrics'" :title="t('aceGen.help.lyrics.title')" wide @close="helpOpen = null">
      <!-- what the person sees first: the words and the section buttons; the tags of the "Text" view after them -->
      <HelpBody :lead="t('aceGen.help.lyrics.intro')">
        <HelpSection :title="t('aceGen.help.lyrics.sectionsTitle')">
          <HelpList :items="tm('aceGen.help.lyrics.sections') as string[]" />
        </HelpSection>
        <HelpSection :title="t('aceGen.help.lyrics.textTitle')" :intro="t('aceGen.help.lyrics.textIntro')">
          <HelpTable
            :columns="[{ key: 'tag', label: t('aceGen.help.lyrics.tagHeader'), mono: true, nowrap: true }, { key: 'purpose', label: t('aceGen.help.lyrics.purposeHeader') }]"
            :rows="tm('aceGen.help.lyrics.rows') as { tag: string; purpose: string }[]"
          />
        </HelpSection>
        <HelpSection :title="t('aceGen.help.lyrics.marksTitle')" :intro="t('aceGen.help.lyrics.marksIntro')">
          <HelpTable :columns="[{ key: 'tag', mono: true, nowrap: true }, { key: 'purpose' }]" :rows="tm('aceGen.help.lyrics.marks') as { tag: string; purpose: string }[]" />
        </HelpSection>
        <HelpSection :title="t('aceGen.help.lyrics.tipsTitle')" tone="tips">
          <HelpList :items="tm('aceGen.help.lyrics.tips') as string[]" />
        </HelpSection>
        <HelpSection :title="t('aceGen.help.lyrics.exampleTitle')">
          <HelpExamples :items="[{ text: t('aceGen.help.lyrics.example') }]" mono pickable @pick="useLyricsExample" />
        </HelpSection>
      </HelpBody>
    </HelpModal>
    <HelpModal :open="helpOpen === 'remix'" :title="t('aceGen.help.remix.title')" wide @close="helpOpen = null">
      <HelpBody>
        <HelpTable
          :columns="[
            { key: 'scenario', label: t('aceGen.help.remix.scenarioHeader') },
            { key: 'what', label: t('aceGen.help.remix.whatHeader') },
            { key: 'tune', label: t('aceGen.help.remix.tuneHeader') },
          ]"
          :rows="tm('aceGen.help.remix.rows') as { scenario: string; what: string; tune: string }[]"
          min-width="36rem"
        />
        <HelpSection :title="t('aceGen.help.remix.paramsTitle')">
          <HelpList :items="tm('aceGen.help.remix.params') as string[]" html />
        </HelpSection>
        <HelpSection :title="t('aceGen.help.remix.unavailableTitle')" tone="note">
          <p>{{ t('aceGen.help.remix.unavailable') }}</p>
        </HelpSection>
      </HelpBody>
    </HelpModal>
    <HelpModal :open="helpOpen === 'advanced'" :title="t('aceGen.help.advanced.title')" wide @close="helpOpen = null">
      <HelpBody>
        <HelpTable
          :columns="[{ key: 'param', label: t('aceGen.help.advanced.paramHeader'), nowrap: true }, { key: 'what', label: t('aceGen.help.advanced.whatHeader') }]"
          :rows="tm('aceGen.help.advanced.rows') as { param: string; what: string }[]"
        />
        <HelpSection tone="note">
          <p>{{ t('aceGen.help.advanced.footer') }}</p>
        </HelpSection>
      </HelpBody>
    </HelpModal>
  </div>
</template>
