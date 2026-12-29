<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { useScoreWorkspace } from '../../stores/scoreWorkspace'
import { useYue2Store } from '../../stores/yue2'
import { useAceMusicStore } from '../../stores/aceMusic'
import { useFeaturesStore } from '../../stores/features'
import { useSingFromNotes } from '../../composables/useSingFromNotes'
import type { NotesSource, SingEngine } from '../../composables/useSingFromNotes'
import { useDismiss } from '../../composables/useDismiss'
import type { ModelId } from '../../types'
import { useNotesView } from '../../composables/useNotesView'
import { notesWhere } from '../../utils/notesFromText'
import { provideNotesEngine } from '../../components/score/checksEngine'
import { sectionAt } from '../../audio/score'
import { abcCutBefore } from '../../utils/abcRetakeCut'
import ScoreEditor from '../../components/score/ScoreEditor.vue'
import ScoreIcon from '../../components/score/ScoreIcon.vue'
import ChevronIcon from '../../components/shared/icons/ChevronIcon.vue'
import NotesHelpButton from '../../components/score/help/NotesHelpButton.vue'
import LibraryPicker from '../../components/editor/LibraryPicker.vue'
import NotesTakenLine from '../yue2/NotesTakenLine.vue'
import '../../components/score/score.css'

/**
 * "Notes" on Create (YuE2's and ACE Music's: one shared score, either engine sings it): the score editor in the
 * session's place, on the whole width. It edits the form's own score (the workspace store's editor), so there is no
 * save or apply. The header says it all: whose notes, whether the next take sings them (a switch, the same state as the
 * forms' Melody), and "Create from the notes" for either engine. A take's notes open VIEW-ONLY with a banner: listen
 * and compare, "Sing to these notes" takes them into a form, "Close" goes back to the form's.
 */
/** `beside`: a window wide enough (2400 px) shows the session next to the notes, so the header's way back to the
 *  session makes no sense there: a plain close takes its place. */
const props = defineProps<{ narrow: boolean; formShown: boolean; engine: ModelId; beside?: boolean }>()
const emit = defineEmits<{ toggleForm: [] }>()
const { t } = useI18n()
const ws = useScoreWorkspace()
const yue = useYue2Store()
const am = useAceMusicStore()
const features = useFeaturesStore()
const singFrom = useSingFromNotes()
const ace = computed(() => props.engine === 'ace_music')
// the notes are for the engine beside them: its checks, its help, its words in the editor
provideNotesEngine(computed(() => (ace.value ? 'ace_music' : 'yue2')))
const notes = useNotesView()
const editorView = ref<InstanceType<typeof ScoreEditor> | null>(null)

function fromSong(): void {
  // "From a song..." fills the form's score: a take's copy steps aside first
  if (ws.mode === 'copy') ws.closeCopy()
  // ACE Music: the workspace picks the file and the backend runs SheetSage2 (YuE2's form runs it itself)
  if (ace.value) songInput.value?.click()
  else ws.fromSongRequest++
}

// ---- ACE Music: a song's notes (SheetSage2 on the GPU, switched by the backend) into the form's score; the store runs
// it, so the form's "Mine" card and this workspace show the same run ----
const songInput = ref<HTMLInputElement | null>(null)
/** "From a song" is running: YuE2's form's or ACE Music's. */
const extracting = computed(() => ws.extracting || am.transcribing)
const songStatus = computed(() => (am.transcribeStage === 'switching' ? t('aceMusic.notes.switching')
  : am.transcribeStage === 'recognizing' ? t('aceMusic.notes.recognizing')
    : am.transcribeStage === 'done' ? t('yueGen.abcExtracted') : ''))
// the line is ACE Music's: another engine on show does not keep it
watch(() => props.engine, () => am.clearTranscribeStatus())
function onSongPicked(e: Event): void {
  const input = e.target as HTMLInputElement
  const file = input.files?.[0]
  input.value = ''
  if (!file || extracting.value) return
  void am.notesFromSong(file)
}
/** "From the library": YuE2's form's library picker; for ACE Music the workspace's own, the same way as a file. */
const libraryOpen = ref(false)
function fromLibrary(): void {
  if (ws.mode === 'copy') ws.closeCopy()
  if (ace.value) libraryOpen.value = true
  else ws.fromLibraryRequest++
}
function onLibraryPick(payload: { sourceUrl: string; sourceLabel: string }): void {
  libraryOpen.value = false
  if (!extracting.value) void am.notesFromLibrary(payload)
}

// ---- the form's notes: whose, sung or set aside (both engines), and Create from them ----
const hasFormNotes = computed(() => !!ws.formAbc.trim())
/** The header's song name (the take's in a take's view); its tooltip carries it whole when it is cut. */
const songTitle = computed(() => (ws.mode === 'copy' ? ws.copy?.title : ws.title) || t('create.untitled'))
/** "Sung in the next take": the same state as the forms' Melody and the rail's dot. */
function setSung(on: boolean): void {
  if (on) ws.sing()
  else ws.setAside('hand')
}
/** "Create from the notes": the engine's form submits, the notes sung (YuE2: not a continuation). */
function createFromNotes(): void {
  if (!hasFormNotes.value) return
  if (ace.value) {
    if (am.formBusy) return
    ws.sing()
    am.submitRequest++
  } else yue.submitByNotesRequest++
}
/** The form beside may be out of sight (a narrow window, full screen): its error shows here too (ACE Music's: also
 *  the one of writing the notes, which its form starts for the empty start's "Write the notes"). */
const formError = computed(() => (ace.value ? am.formError || am.writeNotesError : yue.formError))

// ---- "Let the engine write them" on the empty start: YuE2's form or ACE Music's writes notes only ----
/** The words of an imported score go into the form beside (the editor asked before replacing others). */
function takeWords(lyrics: string): void {
  if (ace.value) am.requestInsert({ lyrics }, { undoable: true })
  else yue.requestInsertParams({ lyrics, instrumental: false }, { undoable: true })
}

/** Why ACE Music cannot write them here: it is not on this computer. */
const writeOff = computed(() => (ace.value && !features.has('aceMusic') ? t('score.empty.writeOffAce') : ''))
function writeNotes(): void {
  if (ace.value) am.writeNotesRequest++
  else ws.writeNotesRequest++
}
/** "Sing to these notes" put a take's notes into this engine's form: the form's one line, said here too. */
const taken = computed(() => (ace.value ? am.taken : yue.resing))
function undoTaken(): void {
  if (ace.value) am.cancelTaken()
  else yue.cancelResing()
}

// ---- a take's notes, view-only: sing them with an engine, redo an ACE Music take from a bar ----
const singEngines = computed<SingEngine[]>(() => [
  ...(features.has('yue2') ? ['yue2' as const] : []),
  ...(features.has('aceMusic') ? ['ace_music' as const] : []),
])
const ENGINE_NAME: Record<SingEngine, string> = { yue2: 'YuE2', ace_music: 'ACE Music' }
const copySource = computed<NotesSource | null>(() => {
  const c = ws.copy
  if (!c) return null
  return {
    key: c.key, abc: ws.copyAbc, lyrics: c.lyrics, style: c.style, title: c.song || c.title,
    engine: c.engine ?? null, from: c.from ?? { kind: 'own' }, n: c.n ?? null, settings: c.settings ?? null,
  }
})
const viewTitle = computed(() => {
  const c = ws.copy
  if (!c) return ''
  return c.n != null ? t('notesView.title', { n: c.n, title: c.song || c.title }) : t('notesView.titleTrack', { title: c.song || c.title })
})
/** What the form holds meanwhile: nothing, these same notes, or other ones (and whose). */
const viewLead = computed(() => {
  if (!hasFormNotes.value) return t('notesView.leadEmpty')
  if (ws.formAbc.trim() === ws.copyAbc.trim()) return t('notesView.leadSame')
  return t('notesView.leadOther', { where: notesWhere(ws.from, t) })
})
const singOpen = ref(false)
const singBox = ref<HTMLElement | null>(null)
const singBtn = ref<HTMLElement | null>(null)
useDismiss(singOpen, () => [singBox.value, singBtn.value], () => { singOpen.value = false }, { returnTo: () => singBtn.value })
function singWith(engine: SingEngine): void {
  singOpen.value = false
  const src = copySource.value
  if (src) void singFrom.sing(src, engine)
}
function onSingClick(): void {
  if (singEngines.value.length === 1) singWith(singEngines.value[0])
  else singOpen.value = !singOpen.value
}
/** An ACE Music take's notes on view: a new take keeps its bars before the cursor's and writes the rest. The view is the
 *  take's own score, as the engine wrote it (view-only: edits are refused), and the engine keeps only an exact opening
 *  of that text ending on a bar line, so the cut is made in that text (utils/abcRetakeCut) at the last place before
 *  the cursor's bar where every voice has finished a bar, and the button says the bar it really lands on. */
const redoable = computed(() => ws.mode === 'copy' && ws.copy?.engine === 'ace_music' && ws.copy.trackId != null)
const cursorBar = computed(() => {
  const ed = ws.editor
  return ed ? ed.barAt(ed.ui.cursorTick) : 0
})
const redoCut = computed(() => (redoable.value && cursorBar.value >= 1 ? abcCutBefore(ws.copyAbc, cursorBar.value) : null))
/** The bar the new take is written again from (1-based), as the cut lands; the cursor's own when there is no cut. */
const redoBar = computed(() => (redoCut.value ? redoCut.value.bars + 1 : cursorBar.value + 1))
const redoTip = computed(() => {
  if (cursorBar.value < 1) return t('aceMusic.retake.barTip')
  if (!redoCut.value) return t('aceMusic.retake.noCut', { want: cursorBar.value + 1 })
  if (redoCut.value.bars < cursorBar.value) return t('aceMusic.retake.snapTip', { want: cursorBar.value + 1, n: redoBar.value })
  return t('aceMusic.retake.barTip')
})
const redoState = ref<'' | 'sending' | 'sent' | string>('')
watch(() => ws.copy?.key, () => { redoState.value = '' })
async function redoFromBar(): Promise<void> {
  const c = ws.copy
  const cut = redoCut.value
  if (!c || c.trackId == null || !cut) return
  redoState.value = 'sending'
  try {
    // saved under the take's own title (as the take row's retake does), not the header's "Wind · Take 3"
    await am.retake({ dbId: c.trackId, title: c.trackTitle ?? c.song ?? c.title, caption: c.style, lyrics: c.lyrics }, { abcPrefix: cut.prefix }, null)
    redoState.value = 'sent'
  } catch (e) {
    redoState.value = e instanceof Error ? e.message : String(e)
  }
}

// ---- requests made before the workspace was up: a MIDI or MusicXML file picked in the form's card, bars to show ----
watch(() => ws.pendingMidi, (file) => {
  if (!file) return
  ws.pendingMidi = null
  void nextTick(() => editorView.value?.importFile(file))
}, { immediate: true })

watch(() => ws.pendingPasteAbc, (asked) => {
  if (!asked) return
  ws.pendingPasteAbc = false
  // the form's score takes it: a take's copy steps aside first
  if (ws.mode === 'copy') ws.closeCopy()
  void nextTick(() => editorView.value?.pasteAbc())
}, { immediate: true })

// Bars asked for (a strip's line, a section): kept until the editor is there (opening the workspace mounts it a
// moment after the address changes), then shown in the view on screen. "By words" scrolls its list to the line;
// the staff cannot scroll to a bar, so it hands over to the piano roll.
watch(() => [ws.focus, ws.editor] as const, ([f, ed]) => {
  if (!f || !ed) return
  ws.focus = null
  const { ui } = ed
  if (ui.view === 'simple') {
    const sec = sectionAt(ed.score.value, f.from)
    if (sec) ui.simpleSection = sec.id
    // the line's card (by its words), else the section's first line, once the list has drawn
    void nextTick(() => requestAnimationFrame(() => {
      const box = document.querySelector<HTMLElement>('.se-simple')
      const cards = [...(box?.querySelectorAll<HTMLElement>('[data-key]') ?? [])]
      const inSec = sec ? cards.filter((c) => c.dataset.key?.startsWith(`${sec.id}:`)) : cards
      const el = (f.line != null ? inSec.find((c) => c.dataset.line === f.line) ?? cards.find((c) => c.dataset.line === f.line) : null) ?? inSec[0]
      // the list's own scroll, not the page's
      if (el && box) box.scrollTo({ top: box.scrollTop + el.getBoundingClientRect().top - box.getBoundingClientRect().top - 40, behavior: window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })
    }))
    return
  }
  if (ui.view === 'sheet') ui.view = 'roll'
  const at = ed.barStart(f.from)
  ui.cursorTick = at
  // a grid mounting now takes these bars as its first view; one already up shows them now, and again once it has
  // measured its real width (the cursor too: the editor's own first view puts it at the start of the music)
  ui.pendingBars = [f.from, f.to]
  ed.showBars(f.from, f.to)
  setTimeout(() => requestAnimationFrame(() => { ed.showBars(f.from, f.to); if (!ui.playing) ui.cursorTick = at }), 150)
}, { immediate: true })

/** The close beside the session: the workspace goes away with its button, so the focus goes to the rail's "Notes",
 *  which opens it again, rather than being dropped on the page. */
async function closeBeside(): Promise<void> {
  await notes.close()
  await nextTick()
  document.getElementById('create-notes-toggle')?.focus()
}

onBeforeUnmount(() => ws.halt())
</script>

<template>
  <section class="flex min-h-0 min-w-0 flex-col rounded-xl border border-border bg-panel p-3 sm:p-4" :aria-label="t('score.workspace.label')">
    <input ref="songInput" type="file" accept="audio/*" class="hidden" @change="onSongPicked" />
    <p v-if="ace && (songStatus || am.transcribeError)" class="m-0 mb-2 text-xs" :class="am.transcribeError ? 'text-status-failed' : 'text-text-dim'" :role="am.transcribeError ? 'alert' : 'status'">{{ am.transcribeError || songStatus }}</p>
    <ScoreEditor
      v-if="ws.editor" :key="ws.mode" ref="editorView" :editor="ws.editor"
      :plan="ws.mode === 'form' && !ace ? ws.plan : 'full'" :extracting="extracting" :title="ws.mode === 'copy' ? ws.copy?.title : ws.title"
      :writable="ws.mode === 'form' && (ace || ws.canWrite)" :writing="ace ? am.writingNotes : ws.writing" :write-off="writeOff"
      :sing-chords="ws.mode === 'form' && !ace && ws.chordsChoice ? (ws.chordsLock ? ws.plan === 'full' : ws.singChords) : null" :chords-lock="ace ? '' : ws.chordsLock"
      class="min-h-0 flex-1" @from-song="fromSong" @from-library="fromLibrary" @write="writeNotes" @lyrics="takeWords"
      @update:sing-chords="ws.singChords = $event" @plan-auto="ws.planAutoRequest++"
    >
      <template #lead="{ fullscreen, compact, tight }">
        <button v-if="!fullscreen && !props.beside" type="button" class="se-q" :title="t('score.workspace.backTip')" :aria-label="compact ? t('create.session') : undefined" @click="notes.close()">
          <ScoreIcon name="right" class="chev rotate-180 rtl:rotate-0" /><span v-if="!compact">{{ t('create.session') }}</span>
        </button>
        <!-- a grid, not a flex row: its least width is the word "Notes" (and whose notes), not the song's whole name,
             so the name truncates with an ellipsis before the view switch, and a lead that still does not fit makes
             the editor fold its view labels (it measures the lead's overflow) -->
        <h2 class="m-0 grid min-w-min grid-cols-[auto_minmax(0,max-content)_auto] items-baseline overflow-hidden text-[15px] font-semibold">
          <span>{{ t('score.workspace.title') }}</span>
          <span dir="auto" class="ms-1.5 min-w-0 truncate text-[13px] font-medium text-text-dim" :title="songTitle">{{ songTitle }}</span>
          <!-- whose the form's notes are -->
          <span v-if="ws.mode === 'form' && hasFormNotes && !tight" class="ms-1.5 whitespace-nowrap text-[12px] font-normal text-text-dim">{{ notesWhere(ws.from, t) }}</span>
        </h2>
        <!-- the form's notes: sung in the next take or set aside (both engines; the forms' Melody and the rail's dot) -->
        <button
          v-if="ws.mode === 'form' && hasFormNotes" type="button" role="switch" :aria-checked="ws.sung"
          class="inline-flex h-[24px] shrink-0 items-center gap-1.5 rounded-full px-2 text-[11.5px] font-medium transition-colors focus-visible:outline-2 focus-visible:outline-accent1"
          :class="ws.sung ? 'bg-status-done/12 text-status-done hover:bg-status-done/20' : 'bg-text-dim/12 text-text-dim hover:bg-text-dim/20'"
          :title="ws.sung ? t('notesHead.sungTip') : t('notesHead.asideTip')" :aria-label="t('notesHead.sung')" @click="setSung(!ws.sung)"
        >
          <span class="relative h-3.5 w-6 shrink-0 rounded-full transition-colors" :class="ws.sung ? 'bg-status-done' : 'bg-text-dim/40'" aria-hidden="true">
            <span class="absolute top-0.5 h-2.5 w-2.5 rounded-full bg-white transition-[inset-inline-start] motion-reduce:transition-none" :class="ws.sung ? 'start-3' : 'start-0.5'"></span>
          </span>
          <!-- a tight header says the state in a word; the switch's name stays the whole phrase -->
          <span v-if="!compact" aria-hidden="true">{{ tight ? (ws.sung ? t('notesCard.sung') : t('notesCard.aside')) : t('notesHead.sung') }}</span>
        </button>
        <span v-else-if="ws.mode === 'copy'" class="inline-flex h-[22px] shrink-0 items-center rounded-full bg-sky-500/15 px-2 text-[11.5px] font-medium text-sky-300" :title="t('notesView.badgeTip')">{{ t('notesView.badge') }}</span>
      </template>
      <template #tools>
        <NotesHelpButton :editor="ws.editor" :plan="ace ? 'full' : ws.plan" label-from="never" />
        <!-- secondary beside the form, whose Create is the one primary button (it says "from the notes" itself when the
             next take sings them); primary in full screen, where the form is out of sight -->
        <button
          v-if="ws.mode === 'form'" type="button" class="se-btn" :class="ws.editor?.ui.fullscreen ? 'grad' : 'soft'" :disabled="!hasFormNotes || (ace && am.formBusy) || (!ace && ws.writing)"
          :title="t('notesHead.createTip', { engine: ace ? 'ACE Music' : 'YuE2' })" @click="createFromNotes"
        >{{ t('notesHead.create') }}</button>
        <button v-if="props.narrow" type="button" class="se-q" :aria-pressed="props.formShown" @click="emit('toggleForm')">{{ t('score.workspace.form') }}</button>
      </template>
      <template #end="{ fullscreen }">
        <!-- the session is in sight beside the notes: the end of the header closes them (the rail's "Notes" too) -->
        <button
          v-if="props.beside && !fullscreen" type="button" class="se-q icon" :title="t('score.workspace.closeTip')" :aria-label="t('score.workspace.close')"
          @click="closeBeside"
        ><svg viewBox="0 0 24 24" class="h-4 w-4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg></button>
      </template>
      <template #banner>
        <!-- a take's notes, view-only: what they are, what the form holds, and what can be done with them -->
        <div v-if="ws.mode === 'copy' && ws.copy" class="flex flex-wrap items-center gap-x-3 gap-y-2 rounded-xl border border-sky-500/30 bg-sky-500/[0.07] px-3.5 py-2.5">
          <div class="min-w-[14rem] flex-1">
            <p class="m-0 text-[13px] font-semibold">{{ viewTitle }}</p>
            <p class="m-0 text-[11.5px] text-text-dim">{{ viewLead }}</p>
          </div>
          <div v-if="singEngines.length" class="relative">
            <button
              ref="singBtn" type="button" class="se-btn grad" :aria-haspopup="singEngines.length > 1 ? 'menu' : undefined" :aria-expanded="singEngines.length > 1 ? singOpen : undefined"
              :title="t('notesView.singTip')" @click="onSingClick"
            >
              <ScoreIcon name="import" />{{ singEngines.length > 1 ? t('notesView.sing') : t('notesView.singWith', { engine: ENGINE_NAME[singEngines[0]] }) }}
              <ChevronIcon v-if="singEngines.length > 1" class="h-3 w-3" />
            </button>
            <div v-if="singOpen" ref="singBox" role="menu" :aria-label="t('notesView.sing')" class="absolute end-0 top-full z-30 mt-1 w-56 rounded-xl border border-border bg-panel-2 p-1 shadow-2xl">
              <button
                v-for="e in singEngines" :key="e" type="button" role="menuitem"
                class="flex w-full flex-col items-start rounded-md px-2 py-1.5 text-start text-[13px] text-text hover:bg-accent1/15 focus:bg-accent1/15 focus:outline-none"
                @click="singWith(e)"
              >
                <span>{{ ENGINE_NAME[e] }}</span>
                <span class="text-[11.5px] text-text-dim">{{ t('notesView.singHint') }}</span>
              </button>
            </div>
          </div>
          <button
            v-if="redoable" type="button" class="se-btn" :disabled="!redoCut || redoState === 'sending'"
            :title="redoTip" @click="redoFromBar"
          >{{ t('aceMusic.retake.fromBar', { n: redoBar }) }}</button>
          <button type="button" class="se-btn" @click="ws.closeCopy()">{{ t('score.common.close') }}</button>
          <p v-if="redoable && !redoState && cursorBar >= 1 && !redoCut" class="m-0 w-full text-[11.5px] text-text-dim" role="status">{{ redoTip }}</p>
          <p v-if="redoable && redoState" class="m-0 w-full text-[11.5px]" :class="redoState === 'sent' || redoState === 'sending' ? 'text-text-dim' : 'text-status-failed'" role="status">
            {{ redoState === 'sent' ? t('aceMusic.retake.sent') : redoState === 'sending' ? '…' : redoState }}
          </p>
        </div>
        <!-- the form's notes: "Sing to these notes" brought a take's (the form's one line, said here too), and the
             form's error for "Create from the notes" (the form may be out of sight: a narrow window, full screen) -->
        <template v-else-if="ws.mode === 'form' && (taken || formError)">
          <div v-if="taken" class="rounded-xl bg-accent1/[0.07] px-3.5 py-2">
            <NotesTakenLine :n="taken.n" :title="taken.title" open @undo="undoTaken" />
          </div>
          <p v-if="formError" class="m-0 rounded-xl bg-status-failed/10 px-3.5 py-2.5 text-xs text-status-failed" role="alert">{{ formError }}</p>
        </template>
      </template>
    </ScoreEditor>
    <LibraryPicker v-if="libraryOpen" mode="pick" @pick="onLibraryPick" @close="libraryOpen = false" />
  </section>
</template>
