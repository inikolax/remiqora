<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, shallowRef, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import './score.css'
import {
  MAX_XML_BYTES, MusicXmlError, abcToScore, isMusicXmlFile, listMidiParts, lyricsSections, midiToScore, musicXmlText, musicXmlToScore, readMidiFile, readMusicXml, scoreToMidiFile, sectionsFromLyrics,
} from '../../audio/score'
import type { MidiFileInfo, MidiPart, MusicXmlDropped, MusicXmlInfo } from '../../audio/score'
import { VIEW_KEY, createScoreEditor, provideScoreEditor } from './useScoreEditor'
import type { ScoreEditorCtx, ViewMode } from './useScoreEditor'
import ToolPalette from './ToolPalette.vue'
import TransportBar from './TransportBar.vue'
import ScoreGrid from './ScoreGrid.vue'
import StatusBar from './StatusBar.vue'
import PropertiesPanel from './PropertiesPanel.vue'
import EmptyState from './EmptyState.vue'
import MidiTrackPicker from './MidiTrackPicker.vue'
import SheetView from './SheetView.vue'
import PianoInput from './PianoInput.vue'
import SimpleView from './SimpleView.vue'
import SimpleControls from './SimpleControls.vue'
import SongChips from './SongChips.vue'
import ImportMenu from './ImportMenu.vue'
import ScoreIcon from './ScoreIcon.vue'
import { checkText } from './checkText'
import { trackBpm } from './scoreUi'
import type { MidiPick } from './scoreUi'
import { listTracks } from '../../api/tracks'
import { useChecksTitle, useEngineChecks, useNotesEngine } from './checksEngine'

/**
 * The YuE2 melody editor: the form's ABC score as a piano roll with two voices, sections and chords, drawn and edited
 * with four tools, played on a small piano, checked for the engine beside it (YuE2 or ACE Music, see checksEngine). v-model stays the ABC text, the only thing the form and
 * the backend know; the editor reads it and writes every committed edit back.
 *
 * The views ("roll", "sheet", and "simple", the melody over the lyrics) all work on the one Score of the shared
 * editor state (useScoreEditor), so another view plugs in as one more component reading it.
 *
 * One layout, in Create's "Notes" and, larger, over the whole window (the same DOM teleported to the body): a header
 * ("where am I": the views, undo, Import, the panel and full screen), a tool row ("what am I doing": tools, transport,
 * the song's values), the view, and a status row ("what about the result": the engine's check in short, which opens it,
 * follow, metronome, zoom, keys). The side panel has three tabs (Properties, Check, ABC): beside the notes from 1100 px,
 * over their end side below that, so it never takes the notes' height. Slots put the page's parts into the header
 * (`lead`, `tools`) and under it (`banner`).
 */
const props = withDefaults(defineProps<{
  modelValue?: string
  /** An editor made elsewhere (the workspace store's); without it the editor makes its own over v-model. */
  editor?: ScoreEditorCtx | null
  /** The song's lyrics: its section tags shape a new score and are checked against the score's sections. */
  lyrics?: string
  /** The style text: a female singer named there picks the female range. */
  styleText?: string
  /** The form's plan: 'melody' means YuE2 leaves the chords out. */
  plan?: 'off' | 'melody' | 'full'
  /** "From a song..." is running in the form. */
  extracting?: boolean
  /** An empty score offers "Let the engine write it" (the form's own score; YuE2: a song with vocals), and it is being
   *  written. `writeOff`: why it cannot be done here now (shown with the button off), '' when it can. */
  writable?: boolean
  writing?: boolean
  writeOff?: string
  /** The song's title (the page's header shows it; kept for callers). */
  title?: string
  /** The form's "Sing with the chords of the notes", shown at the chords row; null when it has no say here. */
  singChords?: boolean | null
  /** 'manual': the plan is set by hand in the form's settings, the switch is shown but locked. */
  chordsLock?: '' | 'manual'
}>(), { modelValue: '', editor: null, lyrics: '', styleText: '', plan: 'full', extracting: false, writable: false, writing: false, writeOff: '', title: '', singChords: null, chordsLock: '' })
const emit = defineEmits<{ 'update:modelValue': [value: string]; fromSong: []; fromLibrary: []; write: []; 'update:singChords': [on: boolean]; planAuto: []; /** The words of an imported score, for the form's lyrics. */ lyrics: [text: string] }>()
// the root is a Teleport (and the placeholder left behind in full screen): the parent's class goes to the editor
defineOptions({ inheritAttrs: false })
const { t } = useI18n()

const own = !props.editor
const ed = props.editor ?? createScoreEditor({
  getAbc: () => props.modelValue,
  setAbc: (v) => emit('update:modelValue', v),
  lyrics: () => props.lyrics,
  style: () => props.styleText,
})
provideScoreEditor(ed)
const abc = computed(() => ed.abc.value)
const { ui } = ed
const VIEWS: { id: ViewMode; icon: string }[] = [{ id: 'simple', icon: 'words' }, { id: 'roll', icon: 'roll' }, { id: 'sheet', icon: 'staff' }]

// ---- width: beside the form about 860 px, over the whole window much more ----
const root = ref<HTMLDivElement | null>(null)
const head = ref<HTMLDivElement | null>(null)
const lead = ref<HTMLDivElement | null>(null)
const grid = ref<InstanceType<typeof ScoreGrid> | null>(null)
const fullBtn = ref<HTMLButtonElement | null>(null)
const width = ref(860)
const compact = computed(() => width.value < 760)
let ro: ResizeObserver | null = null

// ---- the header's view labels: all of them while they fit, else only the chosen view's (always so under 760) ----
const viewLabels = ref(true)
let collapsedAt = 0
function fitHeader(): void {
  const h = head.value
  if (!h || compact.value) return
  const over = h.scrollWidth > h.clientWidth + 1 || (!!lead.value && lead.value.scrollWidth > lead.value.clientWidth + 1)
  if (viewLabels.value && over) { viewLabels.value = false; collapsedAt = h.clientWidth }
  else if (!viewLabels.value && h.clientWidth > collapsedAt + 24) { viewLabels.value = true; void nextTick(fitHeader) }
}
const showLabel = (v: ViewMode): boolean => ui.view === v || (viewLabels.value && !compact.value)

// ---- the side panel, tabs Properties · Check · ABC. "Docked" (1100 px and more: full screen or a large monitor) it stands
// beside the notes, open as remembered (open at first); below that it slides over the notes' end side, closed at first
// and not remembered, so the notes keep their whole width and height. An empty score has it only for the ABC text
// asked for by hand (to paste notes into). ----
type PanelTab = 'props' | 'checks' | 'abc'
const PANEL_KEY = 'remiqora.score.panel.wide'
function readPanel(): boolean {
  try { return localStorage.getItem(PANEL_KEY) !== '0' } catch { return true }
}
const docked = computed(() => width.value >= 1100)
const dockPref = ref(readPanel())
const overlayOpen = ref(false)
/** The ABC text opened over an empty score: the panel stays while the typed notes become a score. */
const abcHand = ref(false)
const panelOpen = computed(() => (docked.value ? dockPref.value : overlayOpen.value))
const panelShown = computed(() => panelOpen.value && (!ed.isEmpty.value || abcHand.value))
const panelOver = computed(() => panelShown.value && !docked.value)
const panelId = `se-panel-${Math.random().toString(36).slice(2, 8)}`
// a view-only score (a take's) has no Properties tab: its controls edit
const panelTabs = computed<PanelTab[]>(() => (ed.isEmpty.value ? ['abc'] : ed.readOnly ? ['checks', 'abc'] : ['props', 'checks', 'abc']))
const panelTab = ref<PanelTab>('props')
const curTab = computed<PanelTab>(() => (panelTabs.value.includes(panelTab.value) ? panelTab.value : panelTabs.value[0]))
/** The song's values and the selection's are in the panel: the tool row and the grid leave them out. */
const propsShown = computed(() => panelShown.value && curTab.value === 'props')
/** The status row has no room for the position readout: a narrow editor, or the work column beside the panel. */
const statusTight = computed(() => compact.value || width.value - (panelShown.value && docked.value ? 300 + 12 : 0) < 640)
function setPanel(open: boolean): void {
  if (open && ed.isEmpty.value) abcHand.value = true
  if (!open) abcHand.value = false
  if (docked.value) {
    dockPref.value = open
    try { localStorage.setItem(PANEL_KEY, open ? '1' : '0') } catch { /* private window */ }
  } else overlayOpen.value = open
}
const togglePanel = (): void => setPanel(!panelShown.value)
const panel = ref<InstanceType<typeof PropertiesPanel> | null>(null)
const panelBtn = ref<HTMLButtonElement | null>(null)
/** The panel over the notes closed from inside it (its × or Escape): the focus goes to the button that opens it. */
function closeOver(): void {
  setPanel(false)
  void nextTick(() => panelBtn.value?.focus())
}
function openPanel(tab: PanelTab): void {
  panelTab.value = tab
  setPanel(true)
}
// a narrower window closes the panel over the notes; a wider one shows it docked as remembered
watch(docked, () => { overlayOpen.value = false })
watch(() => ed.isEmpty.value, (empty) => { if (empty) abcHand.value = false })

// ---- the status row's check in short: it opens the panel on the check (or, with no notes, on the ABC text) ----
const checksTitle = useChecksTitle()
const notesEngine = useNotesEngine()
const engineChecks = useEngineChecks(ed, notesEngine)
const warnCount = computed(() => engineChecks.value.filter((c) => c.level === 'warn').length)
const remarkText = computed(() => engineChecks.value.filter((c) => c.level === 'warn').map((c) => checkText(c, ed.score.value.key, t, notesEngine.value).title).join(', '))
const statusTab = computed<PanelTab>(() => (ed.isEmpty.value ? 'abc' : 'checks'))
const statusOpen = computed(() => panelShown.value && curTab.value === statusTab.value)
function onStatusLink(): void {
  if (statusOpen.value) setPanel(false)
  else openPanel(statusTab.value)
}
/** "Show" in the panel over the notes: notes under the panel come out from under it. */
function onShown(tick: number): void {
  if (!panelOver.value || ui.view !== 'roll') return
  const x = tick * ui.ppt
  if (x > ui.scrollX + ui.areaW - 320) ui.scrollX = Math.max(0, x - ui.areaW * 0.25)
}
/** The notes help's "Show the check": the panel opens on it; asked before this view was up (from the form's card), it
 *  is taken on mounting, once the width is known. */
function takeShowChecks(on: boolean): void {
  if (!on) return
  ui.showChecks = false
  if (!ed.isEmpty.value) openPanel('checks')
}

// ---- the view: the one last picked is remembered (useScoreEditor reads it). "By words" stays only with lyrics in the
// form and a voice in the notes; else the piano roll opens instead (on opening, when notes come, after an import).
// Such a switch is the editor's, not the user's pick, and is not remembered. ----
let autoView = false
watch(() => ui.view, (v) => {
  if (autoView) { autoView = false; return }
  try { localStorage.setItem(VIEW_KEY, v) } catch { /* private window */ }
}, { flush: 'sync' })
const hasWords = (): boolean => lyricsSections(ed.lyrics()).some((s) => s.lines > 0)
/** Moves "By words" without words or voice to the piano roll; true when it did. */
function fitView(): boolean {
  if (ed.isEmpty.value || ui.view !== 'simple') return false
  if (hasWords() && ed.score.value.voices.vocal.length) return false
  autoView = true
  ui.view = 'roll'
  return true
}
watch(() => ed.isEmpty.value, (empty) => { if (!empty) fitView() })

onMounted(() => {
  if (root.value) {
    width.value = root.value.clientWidth || width.value
    ro = new ResizeObserver(() => {
      width.value = root.value?.clientWidth || width.value
      fitHeader()
    })
    ro.observe(root.value)
  }
  void nextTick(fitHeader)
  fitView()
  watch(() => ui.showChecks, takeShowChecks, { immediate: true })
})
// what the header holds changes its width
watch(() => [ui.view, ed.isEmpty.value, ui.fullscreen, compact.value], () => void nextTick(fitHeader))

// ---- full screen: the same editor teleported over the window; the body does not scroll, Escape clears a selection
// first and then leaves, the focus goes back where it was ----
let lastFocus: HTMLElement | null = null
watch(() => ui.fullscreen, (on) => {
  if (on) {
    lastFocus = document.activeElement as HTMLElement | null
    document.body.style.overflow = 'hidden'
    void nextTick(() => { if (grid.value) grid.value.focusGrid(); else fullBtn.value?.focus() })
  } else {
    document.body.style.overflow = ''
    const back = lastFocus
    lastFocus = null
    void nextTick(() => back?.focus?.())
  }
})
function onRootKey(e: KeyboardEvent): void {
  if (ui.fullscreen && e.key === 'Escape' && !e.defaultPrevented) {
    if (ed.selection.value.size) ed.clearSelection()
    else ui.fullscreen = false
    e.preventDefault()
    return
  }
  ed.onKey(e)
}

onBeforeUnmount(() => {
  ro?.disconnect()
  if (ui.fullscreen) document.body.style.overflow = ''
  // an editor of the store outlives this view: only what plays stops
  if (own) ed.dispose()
  else { ed.stop(); ui.fullscreen = false }
})

// ---- MIDI import ----
const midi = shallowRef<{ info: MidiFileInfo; parts: MidiPart[]; name: string; track: { title: string; bpm: number } | null } | null>(null)
/** After a MIDI import without sections: the offer to mark the song's parts by the lyrics' tags. */
const sectionsOffer = ref(false)
const lyricTags = computed(() => lyricsSections(ed.lyrics()).map((s) => s.tag || s.type))
/** A MIDI saved from the library is named "<source>_<track id>.mid": that track's tempo, when its params name one. */
async function trackOfFile(name: string): Promise<{ title: string; bpm: number } | null> {
  const id = Number(name.match(/_(\d+)\.midi?$/i)?.[1])
  if (!id) return null
  try {
    const tr = (await listTracks()).find((x) => x.id === id)
    const bpm = trackBpm(tr?.params as Record<string, unknown> | undefined)
    return tr && bpm ? { title: tr.title, bpm } : null
  } catch {
    return null
  }
}
const notice = ref('')
const noticeError = ref(false)
function say(text: string, error = false): void {
  notice.value = text
  noticeError.value = error
}
async function onMidiFile(file: File): Promise<void> {
  clearImport()
  try {
    const info = readMidiFile(await file.arrayBuffer())
    const parts = listMidiParts(info)
    if (!parts.some((p) => !p.isDrums && p.noteCount)) { say(t('score.midi.empty'), true); return }
    midi.value = { info, parts, name: file.name, track: await trackOfFile(file.name) }
  } catch {
    say(t('score.midi.failed'), true)
  }
}
function onMidiConfirm(pick: MidiPick): void {
  const m = midi.value
  midi.value = null
  if (!m) return
  if (pick.voice !== ui.rangePreset) { ui.rangePreset = pick.voice; ui.rangeTouched = true }
  let r: ReturnType<typeof midiToScore>
  try {
    r = midiToScore(m.info, { vocalPart: pick.vocal, insPart: pick.ins, tempo: pick.tempo, fitOctave: pick.fitOctave ? pick.voice : null })
  } catch {
    say(t('score.midi.failed'), true)
    return
  }
  const title = m.name.replace(/\.midi?$/i, '')
  ed.replaceScore({ ...r.score, title })
  const oct = Math.abs(r.octaveShift) / 12
  say(t('score.midi.done', { notes: r.score.voices.vocal.length + r.score.voices.ins.length, bars: r.score.bars })
    + (oct ? ' ' + t(r.octaveShift > 0 ? 'score.midi.movedUp' : 'score.midi.movedDown', { n: oct }, oct) : '')
    + (r.dropped ? ' ' + t('score.midi.dropped', { n: r.dropped }) : '')
    + (fitView() ? ' ' + t('score.layout.rollOpened') : ''))
  sectionsOffer.value = !r.score.sections.length && lyricTags.value.length > 0
}
function markSections(): void {
  sectionsOffer.value = false
  ed.commit(sectionsFromLyrics(ed.score.value, ed.lyrics()))
}

// ---- MusicXML import: the same dialog for the voices; what the notes cannot hold is said in the message ----
const xml = shallowRef<{ info: MusicXmlInfo; parts: MidiPart[]; name: string } | null>(null)
/** The words of the score just imported: offered for the form's lyrics. */
const wordsOffer = ref('')
/** The last import's message and offers go: another file is being read. */
function clearImport(): void {
  say('')
  sectionsOffer.value = false
  wordsOffer.value = ''
}
function xmlFailed(e: unknown): void {
  const code = e instanceof MusicXmlError ? e.code : 'broken'
  say(t(`score.xml.error.${code}`, { mb: MAX_XML_BYTES / 1024 / 1024 }), true)
}
async function onXmlFile(file: File): Promise<void> {
  clearImport()
  try {
    // before it is read into memory
    if (file.size > MAX_XML_BYTES) throw new MusicXmlError('tooBig')
    const info = readMusicXml(await musicXmlText(await file.arrayBuffer()))
    if (!info.parts.some((p) => !p.isDrums)) throw new MusicXmlError('empty')
    const parts = info.parts.map((p) => (p.voiceNo ? { ...p, name: t('score.xml.voice', { part: p.name, n: p.voiceNo }) } : p))
    xml.value = { info, parts, name: file.name }
  } catch (e) {
    xmlFailed(e)
  }
}
/** What was left out, as a list in one sentence; '' when everything came through. */
function droppedText(d: MusicXmlDropped, others: string[]): string {
  const list = [
    others.length ? t('score.xml.drop.parts', { list: others.slice(0, 4).join(', ') + (others.length > 4 ? '…' : '') }) : '',
    d.chordNotes ? t('score.xml.drop.chordNotes', { n: d.chordNotes }) : '',
    d.grace ? t('score.xml.drop.grace', { n: d.grace }) : '',
    d.badChords ? t('score.xml.drop.badChords', { n: d.badChords }) : '',
    d.tempoChanges ? t('score.xml.drop.tempo') : '',
    d.keyChanges ? t('score.xml.drop.key') : '',
    d.marks.length ? t('score.xml.drop.marks', { list: d.marks.slice(0, 4).join(', ') + (d.marks.length > 4 ? '…' : '') }) : '',
    d.expression ? t('score.xml.drop.expression') : '',
  ].filter(Boolean)
  return list.length ? t('score.xml.dropped', { list: list.join('; ') }) : ''
}
function onXmlConfirm(pick: MidiPick): void {
  const x = xml.value
  xml.value = null
  if (!x) return
  if (pick.voice !== ui.rangePreset) { ui.rangePreset = pick.voice; ui.rangeTouched = true }
  let r: ReturnType<typeof musicXmlToScore>
  try {
    r = musicXmlToScore(x.info, { vocalPart: pick.vocal, insPart: pick.ins, tempo: pick.tempo, fitOctave: pick.fitOctave ? pick.voice : null })
  } catch (e) {
    xmlFailed(e)
    return
  }
  ed.replaceScore({ ...r.score, title: r.score.title ?? x.name.replace(/\.(musicxml|xml|mxl)$/i, '') })
  const oct = Math.abs(r.octaveShift) / 12
  const others = x.parts.filter((p) => p.index !== pick.vocal && p.index !== pick.ins).map((p) => p.name)
  say([
    t('score.midi.done', { notes: r.score.voices.vocal.length + r.score.voices.ins.length, bars: r.score.bars }),
    oct ? t(r.octaveShift > 0 ? 'score.midi.movedUp' : 'score.midi.movedDown', { n: oct }, oct) : '',
    r.expanded ? t('score.xml.expanded') : '',
    r.dropped.repeats ? t('score.xml.repeats') : '',
    r.pickup ? t('score.xml.pickup') : '',
    r.dropped.rounded ? t('score.xml.rounded', { n: r.dropped.rounded }) : '',
    r.dropped.microtones ? t('score.xml.microtones', { n: r.dropped.microtones }) : '',
    droppedText(r.dropped, others),
    fitView() ? t('score.layout.rollOpened') : '',
  ].filter(Boolean).join(' '))
  wordsOffer.value = r.lyrics.trim() === ed.lyrics().trim() ? '' : r.lyrics
  // the score's own words say more about its parts than the form's tags
  sectionsOffer.value = !r.score.sections.length && !r.lyrics && lyricTags.value.length > 0
}
function takeWords(): void {
  if (ed.lyrics().trim() && !window.confirm(t('score.xml.wordsConfirm'))) return
  emit('lyrics', wordsOffer.value)
  wordsOffer.value = ''
}
/** A file picked outside this view (the form's card): whichever of the two kinds it is. */
async function onNotesFile(file: File): Promise<void> {
  if (await isMusicXmlFile(file)) await onXmlFile(file)
  else await onMidiFile(file)
}
// the offer goes once the score has sections some other way
watch(() => ed.score.value.sections.length, (n) => { if (n) sectionsOffer.value = false })

// ---- paste ABC ----
async function onPasteAbc(): Promise<void> {
  let text = ''
  try { text = await navigator.clipboard.readText() } catch { /* not allowed: fall back to the text pane */ }
  takeAbcText(text)
}
/** ABC text from the clipboard or a file becomes the score; anything else opens the ABC text to paste into by hand. */
function takeAbcText(text: string): void {
  clearImport()
  if (!text.trim() || !/(^|\n)\s*(K:|X:|V:|\|)/.test(text)) {
    say(t('score.layout.pasteFallback'))
    openPanel('abc')
    void nextTick(() => panel.value?.focusAbc())
    return
  }
  if (!ed.isEmpty.value && !window.confirm(t('score.import.replaceConfirm'))) return
  const r = abcToScore(text)
  ed.replaceScore(r.score)
  ed.warnings.value = r.warnings
  if (fitView()) say(t('score.layout.rollOpened'))
}

// ---- export: the notes as an ABC or a MIDI file ----
function fileBase(): string {
  const raw = props.title.trim() || ed.score.value.title?.trim() || 'notes'
  // eslint-disable-next-line no-control-regex
  return raw.replace(/[\\/:*?"<>|\u0000-\u001f]/g, '').replace(/\s+/g, ' ').replace(/^[.\s]+|[.\s]+$/g, '').slice(0, 80) || 'notes'
}
function saveFile(data: BlobPart, type: string, name: string): void {
  const url = URL.createObjectURL(new Blob([data], { type }))
  const a = document.createElement('a')
  a.href = url
  a.download = name
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
function exportAbc(): void {
  ed.flushTyping()
  if (ed.isEmpty.value) return
  saveFile(ed.abc.value, 'text/vnd.abc;charset=utf-8', `${fileBase()}.abc`)
}
function exportMidi(): void {
  ed.flushTyping()
  if (ed.isEmpty.value) return
  saveFile(scoreToMidiFile(ed.score.value), 'audio/midi', `${fileBase()}.mid`)
}

// a message about the last import goes when the score is cleared
watch(() => ed.isEmpty.value, (empty) => { if (empty) clearImport() })

function openPiano(): void {
  ui.pianoOpen = true
  if (ui.view !== 'roll') ui.view = 'roll'
}
function drawInRoll(): void {
  ui.view = 'roll'
  ui.tool = 'pencil'
  ui.activeVoice = 'vocal'
}
function onKeyNote(p: number): void {
  if (ui.pianoOpen && ui.recording) ed.typeNote(p)
}
defineExpose({ importFile: onNotesFile, pasteAbc: onPasteAbc })
</script>

<template>
  <!-- left in the page while the editor is over the whole window -->
  <div v-if="ui.fullscreen" v-bind="$attrs" class="grid place-items-center rounded-lg border border-dashed border-border p-4 text-center text-xs text-text-dim">{{ t('score.full.openNote') }}</div>
  <Teleport to="body" :disabled="!ui.fullscreen">
    <div
      ref="root" v-bind="ui.fullscreen ? {} : $attrs" class="se-root flex min-h-0 flex-col gap-2.5"
      :class="ui.fullscreen ? 'fixed inset-0 z-50 bg-bg p-4 text-text' : 'h-full'"
      :role="ui.fullscreen ? 'dialog' : undefined" :aria-modal="ui.fullscreen ? 'true' : undefined" :aria-label="ui.fullscreen ? t('create.notes.cardTitle') : undefined"
      @keydown="onRootKey"
    >
      <!-- row 1, the header: where am I -->
      <div ref="head" class="flex min-h-8 shrink-0 items-center gap-2" :class="compact ? 'flex-wrap' : 'flex-nowrap'">
        <div ref="lead" class="flex min-w-0 items-center gap-2"><slot name="lead" :fullscreen="ui.fullscreen" :compact="compact" :tight="compact || !viewLabels" /></div>
        <div class="se-tray" role="radiogroup" :aria-label="t('score.toolbar.view')">
          <button
            v-for="v in VIEWS" :key="v.id" type="button" role="radio" :aria-checked="ui.view === v.id" :class="{ on: ui.view === v.id }"
            :disabled="ed.isEmpty.value && !ui.pianoOpen" :title="t(`score.toolbar.views.${v.id}`)"
            :aria-label="showLabel(v.id) ? undefined : t(`score.toolbar.views.${v.id}`)" @click="ui.view = v.id"
          ><ScoreIcon :name="v.icon" /><span v-if="showLabel(v.id)">{{ t(`score.toolbar.views.${v.id}`) }}</span></button>
        </div>
        <span class="min-w-0 flex-1"></span>
        <div v-if="!ed.readOnly" class="flex shrink-0 items-center gap-0.5">
          <button type="button" class="se-q icon" :disabled="!ed.canUndo.value" :title="`${t('score.toolbar.undo')} · Ctrl+Z`" :aria-label="t('score.toolbar.undo')" @click="ed.undo()"><ScoreIcon name="undo" /></button>
          <button type="button" class="se-q icon" :disabled="!ed.canRedo.value" :title="`${t('score.toolbar.redo')} · Ctrl+Shift+Z`" :aria-label="t('score.toolbar.redo')" @click="ed.redo()"><ScoreIcon name="redo" /></button>
        </div>
        <ImportMenu
          v-if="!ed.readOnly" :extracting="extracting" :compact="compact || !viewLabels" :empty="ed.isEmpty.value" @from-song="emit('fromSong')" @midi-file="onMidiFile" @xml-file="onXmlFile"
          @piano="openPiano" @paste-abc="onPasteAbc" @export-abc="exportAbc" @export-midi="exportMidi"
        />
        <slot name="tools" />
        <button
          v-if="!ed.isEmpty.value || panelShown" ref="panelBtn" type="button" class="se-q icon" :aria-pressed="panelShown" :aria-controls="panelShown ? panelId : undefined"
          :title="t('score.layout.panel')" :aria-label="t('score.layout.panel')" @click="togglePanel"
        ><ScoreIcon name="panel" /></button>
        <button
          ref="fullBtn" type="button" class="se-q icon"
          :title="ui.fullscreen ? `${t('score.full.close')} · Esc` : `${t('score.toolbar.fullscreen')} · F`"
          :aria-label="ui.fullscreen ? t('score.full.close') : t('score.toolbar.fullscreen')" @click="ui.fullscreen = !ui.fullscreen"
        ><ScoreIcon :name="ui.fullscreen ? 'min' : 'max'" /></button>
        <!-- the header's very end: a close of the whole workspace, when its host has one -->
        <slot name="end" :fullscreen="ui.fullscreen" />
      </div>
      <slot name="banner" />
      <div v-if="notice" class="flex shrink-0 flex-wrap items-center gap-x-3 gap-y-1.5 rounded-lg p-2 text-xs" :class="noticeError ? 'bg-status-failed/10 text-status-failed' : 'bg-panel-2 text-text-dim'">
        <p class="m-0 w-full" role="status">{{ notice }}</p>
        <template v-if="sectionsOffer">
          <span class="min-w-0 flex-1 truncate text-text-dim">{{ t('score.midi.noSections', { tags: lyricTags.slice(0, 4).join(', ') + (lyricTags.length > 4 ? '…' : '') }) }}</span>
          <button type="button" class="se-btn h-7" @click="markSections">{{ t('score.midi.markSections') }}</button>
        </template>
        <template v-if="wordsOffer">
          <span class="min-w-0 flex-1 truncate text-text-dim">{{ t('score.xml.words') }}</span>
          <button type="button" class="se-btn h-7" :title="wordsOffer" @click="takeWords">{{ t('score.xml.takeWords') }}</button>
        </template>
      </div>

      <!-- the body: the work on the start side, the side panel on the end side (docked) or over the notes' end side -->
      <div class="flex min-h-0 flex-1 gap-3">
        <div class="flex min-h-0 min-w-0 flex-1 flex-col gap-2.5">
          <!-- row 2, the tools: what am I doing -->
          <div v-if="!ed.isEmpty.value || ui.pianoOpen" class="flex min-h-8 shrink-0 flex-wrap items-center gap-x-2 gap-y-1">
            <template v-if="ui.view === 'roll'"><template v-if="!ed.readOnly"><ToolPalette /><span class="se-vsep mx-1"></span></template><TransportBar /></template>
            <SimpleControls v-else-if="ui.view === 'simple'" :compact="compact" />
            <TransportBar v-else />
            <span class="flex-1"></span>
            <SongChips v-if="!propsShown" :compact="width < 900" />
          </div>
          <!-- the stage: the view, the piano, and the panel when it comes over them -->
          <div class="relative flex min-h-0 flex-1 flex-col gap-2.5">
            <div v-if="ed.isEmpty.value && !ui.pianoOpen" class="min-h-0 flex-1 overflow-y-auto">
              <EmptyState :extracting="extracting" :compact="compact" :writable="writable" :writing="writing" :write-off="writeOff" @from-song="emit('fromSong')" @from-library="emit('fromLibrary')" @write="emit('write')" @midi-file="onMidiFile" @xml-file="onXmlFile" @piano="openPiano" @paste-abc="onPasteAbc" @abc-text="takeAbcText" />
            </div>
            <template v-else>
              <div v-if="ui.view === 'roll'" class="min-h-0 flex-1">
                <ScoreGrid ref="grid" size="full" fill :compact="compact" :chords-off="plan === 'melody'" :selection-bar="!propsShown && !ed.readOnly"
                  :sing-chords="singChords" :chords-locked="chordsLock === 'manual'"
                  @key-note="onKeyNote" @update:sing-chords="emit('update:singChords', $event)" @plan-auto="emit('planAuto')"
                />
              </div>
              <SimpleView v-else-if="ui.view === 'simple'" large @from-song="emit('fromSong')" @piano="openPiano" @draw="drawInRoll" />
              <div v-else class="flex min-h-0 flex-1 flex-col"><SheetView :abc="abc" large /></div>
              <PianoInput v-if="ui.pianoOpen" large />
            </template>
            <PropertiesPanel
              v-if="panelOver" :id="panelId" ref="panel" :tab="curTab" @update:tab="panelTab = $event" :tabs="panelTabs" overlay
              class="absolute inset-y-0 end-0 z-20 w-[min(300px,calc(100%-40px))]" @close="closeOver" @shown="onShown"
            />
          </div>

          <!-- the status row: what about the result; the check in short opens it in the side panel -->
          <StatusBar
            class="shrink-0"
            :roll="ui.view === 'roll' && !ed.isEmpty.value" :compact="statusTight" :empty="ed.isEmpty.value"
            :hint="ui.view === 'simple' && ed.score.value.voices.vocal.length ? t('score.simple.hintShort') : ''"
            :hint-title="ui.snapKey ? t('score.simple.hintKey') : t('score.simple.hintFree')"
          >
            <template #start>
              <button
                type="button" class="se-q !shrink min-w-0 max-w-full" :aria-expanded="statusOpen" :aria-controls="statusOpen ? panelId : undefined"
                :title="!ed.isEmpty.value && remarkText ? remarkText : undefined" @click="onStatusLink"
              >
                <template v-if="!ed.isEmpty.value">
                  <ScoreIcon name="shield" />
                  <b class="shrink-0">{{ checksTitle }}</b>
                  <span v-if="warnCount" class="se-count warn shrink-0">{{ t('score.checks.warnCount', { n: warnCount }, warnCount) }}</span>
                  <span v-else class="se-count ok shrink-0">{{ t('score.checks.allOk') }}</span>
                  <span v-if="warnCount && !compact" class="dim min-w-0 truncate text-[12px]">{{ remarkText }}</span>
                </template>
                <template v-else>
                  <ScoreIcon name="abc" />
                  <b class="shrink-0">{{ t('score.abc.title') }}</b>
                  <span v-if="ui.abcTyping" class="dim min-w-0 truncate text-[12px]">{{ t('score.abc.reading') }}</span>
                  <span v-else-if="ed.warnings.value.length" class="se-count warn shrink-0">{{ t('score.abc.warnings', { n: ed.warnings.value.length }, ed.warnings.value.length) }}</span>
                </template>
              </button>
            </template>
          </StatusBar>
        </div>
        <PropertiesPanel
          v-if="panelShown && docked" :id="panelId" ref="panel" :tab="curTab" @update:tab="panelTab = $event" :tabs="panelTabs"
          class="w-[300px] shrink-0" @shown="onShown"
        />
      </div>

      <MidiTrackPicker v-if="midi" :parts="midi.parts" :file-name="midi.name" :replacing="!ed.isEmpty.value" :src="midi.info" :voice="ui.rangePreset" :track="midi.track" @confirm="onMidiConfirm" @cancel="midi = null" />
      <MidiTrackPicker v-if="xml" :parts="xml.parts" :file-name="xml.name" :replacing="!ed.isEmpty.value" :xml="xml.info" :voice="ui.rangePreset" @confirm="onXmlConfirm" @cancel="xml = null" />
    </div>
  </Teleport>
</template>
