<script setup lang="ts">
import { computed, nextTick, ref, useId, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { displayChord, parseKey } from '../../audio/score'
import { useScoreWorkspace } from '../../stores/scoreWorkspace'
import { useFeaturesStore } from '../../stores/features'
import { useNotesView } from '../../composables/useNotesView'
import { useDismiss } from '../../composables/useDismiss'
import { provideScoreEditor } from '../../components/score/useScoreEditor'
import { checkText } from '../../components/score/checkText'
import { provideNotesEngine, useEngineChecks } from '../../components/score/checksEngine'
import type { NotesEngine } from '../../components/score/checksEngine'
import { MUSICXML_ACCEPT, fmtTime } from '../../components/score/scoreUi'
import { notesCardTitle } from '../../utils/notesFromText'
import OverviewStrip from '../../components/score/OverviewStrip.vue'
import ScoreIcon from '../../components/score/ScoreIcon.vue'
import NotesHelpButton from '../../components/score/help/NotesHelpButton.vue'
import ChevronIcon from '../../components/shared/icons/ChevronIcon.vue'
import LibraryIcon from '../../components/shared/icons/LibraryIcon.vue'
import UploadIcon from '../../components/shared/icons/UploadIcon.vue'
import '../../components/score/score.css'

/**
 * The form's notes as a short card (YuE2's and ACE Music's forms): where they came from and whether they are sung, the
 * song's settings in a line, the whole song as a strip and what the checks say. The editing is in "Notes", Create's
 * workspace beside the form; "Open" opens it, a bar of the strip too. It reads the same editor as the workspace (the
 * store's), so it follows every edit made there at once.
 *
 * ONE "Replace ▾" holds every way to other notes (a song, a MIDI or MusicXML file, ABC, the model writing them anew) and removing
 * them (undoable). With no notes yet the card is one line that opens Notes' empty start, which has all the ways.
 */
const props = withDefaults(defineProps<{
  extracting?: boolean
  /** The engine is writing notes now ("Write anew" waits). */
  writing?: boolean
  /** The form's model can write notes now (YuE2: a song with vocals, not a continuation). */
  canWrite?: boolean
  /** The form's engine: the checks and the notes help are its own. */
  engine?: NotesEngine
}>(), { extracting: false, writing: false, canWrite: true, engine: 'yue2' })
const emit = defineEmits<{ fromFile: []; fromLibrary: []; rewrite: []; clear: [] }>()
const { t } = useI18n()
const ws = useScoreWorkspace()
const features = useFeaturesStore()
const notes = useNotesView()
const ed = ws.formEditor()
provideScoreEditor(ed)
const engine = computed(() => props.engine)
provideNotesEngine(engine)
const checks = useEngineChecks(ed, engine)
const uid = useId()

const s = computed(() => ed.score.value)
const empty = computed(() => ed.isEmpty.value)
const minor = computed(() => parseKey(s.value.key)?.minorLike ?? false)
const time = computed(() => fmtTime(ed.total.value * ed.spt.value))
const shownHere = computed(() => notes.isOpen.value && ws.mode === 'form')
const hasNotes = computed(() => s.value.voices.vocal.length + s.value.voices.ins.length > 0)
const title = computed(() => notesCardTitle(ws.from, t))
/** Both engines are here: the notes are shared, the card says so. */
const shared = computed(() => features.has('yue2') && features.has('aceMusic'))

const remarks = computed(() => checks.value.filter((c) => c.level === 'warn'))
const remarksText = computed(() => remarks.value.map((c) => checkText(c, s.value.key, t, props.engine).title.toLocaleLowerCase()).join(', '))

function openAt(from: number, to = from + 8): void {
  void notes.open({ focus: { from, to } })
}
function toggle(): void {
  if (shownHere.value) void notes.close()
  else void notes.open()
}

// ---- "Replace ▾": a list under the buttons (the card sits in a scrolling panel: nothing floats out of it) ----
const menuOpen = ref(false)
/** "From a song…" opened its two sources. */
const songOpen = ref(false)
const menuBox = ref<HTMLElement | null>(null)
const menuBtn = ref<HTMLElement | null>(null)
useDismiss(menuOpen, () => [menuBox.value, menuBtn.value], () => { menuOpen.value = false }, { returnTo: () => menuBtn.value })
watch(menuOpen, (open) => {
  songOpen.value = false
  if (open) void nextTick(() => menuBox.value?.querySelector<HTMLElement>('[role=menuitem]')?.focus())
})
function onMenuKey(e: KeyboardEvent): void {
  if (!['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(e.key)) return
  e.preventDefault()
  const items = [...(menuBox.value?.querySelectorAll<HTMLElement>('[role=menuitem]:not([disabled])') ?? [])]
  if (!items.length) return
  const i = items.indexOf(document.activeElement as HTMLElement)
  const to = e.key === 'Home' ? 0 : e.key === 'End' ? items.length - 1
    : (i + (e.key === 'ArrowDown' ? 1 : items.length - 1)) % items.length
  items[to]?.focus()
}
function pick(what: 'file' | 'library' | 'midi' | 'xml' | 'abc' | 'rewrite' | 'clear'): void {
  menuOpen.value = false
  if (what === 'file') emit('fromFile')
  else if (what === 'library') emit('fromLibrary')
  else if (what === 'midi') midiInput.value?.click()
  else if (what === 'xml') xmlInput.value?.click()
  else if (what === 'abc') pasteAbc()
  else if (what === 'rewrite') emit('rewrite')
  else emit('clear')
}

const midiInput = ref<HTMLInputElement | null>(null)
const xmlInput = ref<HTMLInputElement | null>(null)
/** A MIDI or MusicXML file: the workspace reads it. */
function onNotesFile(e: Event): void {
  const input = e.target as HTMLInputElement
  const f = input.files?.[0]
  input.value = ''
  if (!f) return
  ws.pendingMidi = f
  void notes.open()
}
/** ABC text from the clipboard: the workspace takes it (and shows its ABC text to paste into when it cannot). */
function pasteAbc(): void {
  ws.pendingPasteAbc = true
  void notes.open()
}
const ITEM = 'flex min-h-8 w-full items-center gap-2.5 rounded-md px-2 py-1 text-start text-[13px] text-text hover:bg-accent1/15 focus:bg-accent1/15 focus:outline-none disabled:opacity-40 disabled:hover:bg-transparent [&>svg]:h-4 [&>svg]:w-4 [&>svg]:shrink-0 [&>svg]:text-text-dim'
</script>

<template>
  <div class="space-y-2" :class="empty ? '' : 'rounded-lg bg-panel-2/50 p-2.5'">
    <input ref="midiInput" type="file" accept=".mid,.midi,audio/midi" class="hidden" @change="onNotesFile" />
    <input ref="xmlInput" type="file" :accept="MUSICXML_ACCEPT" class="hidden" @change="onNotesFile" />

    <!-- no notes yet: one line; Notes' empty start has every way to them, larger -->
    <p v-if="empty" class="flex flex-wrap items-center gap-x-1.5 gap-y-1 px-1 text-xs text-text-dim">
      <span>{{ shownHere ? t('create.notes.openHere') : t('notesCard.none') }}</span>
      <template v-if="!shownHere">
        <span aria-hidden="true">·</span>
        <button
          type="button" class="-my-1 inline-flex min-h-6 items-center gap-1 rounded-md px-1 text-accent1-text underline-offset-2 hover:underline focus-visible:outline-2 focus-visible:outline-accent1"
          @click="notes.open()"
        >{{ t('notesCard.where') }}<span aria-hidden="true">→</span></button>
      </template>
    </p>

    <template v-else>
      <!-- whose notes, and whether the next take sings them -->
      <div class="flex min-w-0 items-center gap-2">
        <p class="min-w-0 truncate text-[12.5px] font-semibold text-text" :title="title">{{ title }}</p>
        <span
          class="inline-flex h-5 shrink-0 items-center rounded-full px-2 text-[11px] font-medium"
          :class="ws.sung ? 'bg-status-done/12 text-status-done' : 'bg-text-dim/15 text-text-dim'"
        >{{ ws.sung ? t('notesCard.sung') : t('notesCard.aside') }}</span>
      </div>
      <div class="flex flex-wrap items-center justify-between gap-x-2 gap-y-1">
        <p class="min-w-0 text-[12.5px] text-text-dim">
          <b class="font-semibold text-text">{{ displayChord(s.key) }}</b> {{ minor ? t('score.chips.minor') : t('score.chips.major') }}
          · <b class="font-semibold text-text">{{ s.tempo }}</b> BPM · <b class="font-semibold text-text">{{ s.meter[0] }}/{{ s.meter[1] }}</b>
          · <b class="font-semibold text-text">{{ t('score.chips.bars', { n: s.bars }, s.bars) }}</b> ≈ {{ time }}
        </p>
        <NotesHelpButton variant="small" :editor="ed" :plan="ws.plan" @reveal="notes.open()" />
      </div>
      <OverviewStrip v-if="hasNotes" pick :frame="shownHere" @pick="(bar) => openAt(Math.max(0, bar - 2))" />
      <!-- one line; the whole list is in the tooltip and in the workspace's check -->
      <p v-if="remarks.length" class="flex items-center gap-1.5 text-xs text-text-dim" :title="t('create.notes.remarks', { n: remarks.length, list: remarksText }, remarks.length)">
        <span class="grid h-4 w-4 shrink-0 place-items-center rounded-full bg-[#eab308]/15 text-[#facc15]"><ScoreIcon name="warn" class="h-3 w-3" /></span>
        <span class="min-w-0 truncate">{{ t('create.notes.remarks', { n: remarks.length, list: remarksText }, remarks.length) }}</span>
      </p>
      <div class="flex flex-wrap items-center gap-1.5">
        <button type="button" class="se-btn" :class="{ on: shownHere }" :aria-pressed="shownHere" @click="toggle"><ScoreIcon name="notes" />{{ t('notesCard.open') }}</button>
        <button
          ref="menuBtn" type="button" class="se-btn" :class="{ on: menuOpen }" aria-haspopup="menu" :aria-expanded="menuOpen" :aria-controls="`${uid}-replace`"
          @click="menuOpen = !menuOpen"
        >{{ t('notesCard.replace') }}<ChevronIcon class="h-3 w-3 transition-transform motion-reduce:transition-none" :class="menuOpen && 'rotate-180'" /></button>
        <span v-if="shared" class="ms-auto text-[11px] text-text-dim">{{ t('notesCard.shared') }}</span>
      </div>
      <!-- every way to other notes, the same as Notes' empty start; removing them last, undoable -->
      <div
        v-if="menuOpen" :id="`${uid}-replace`" ref="menuBox" role="menu" :aria-label="t('notesCard.replaceTitle')"
        class="rounded-lg border border-border bg-panel p-1" @keydown="onMenuKey"
      >
        <button type="button" role="menuitem" tabindex="-1" :class="ITEM" :aria-expanded="songOpen" :disabled="props.extracting" @click="songOpen = !songOpen">
          <ScoreIcon name="song" />
          <span class="min-w-0 flex-1"><span class="block">{{ t('notesCard.fromSong') }}</span><span class="block text-[11.5px] text-text-dim">{{ t('notesCard.fromSongHint') }}</span></span>
        </button>
        <div v-if="songOpen" class="flex flex-wrap gap-1 pb-1 ps-8">
          <button type="button" role="menuitem" tabindex="-1" class="se-btn" :disabled="props.extracting" @click="pick('file')"><UploadIcon class="h-3.5 w-3.5" />{{ t('yueGen.melody.fromFile') }}</button>
          <button type="button" role="menuitem" tabindex="-1" class="se-btn" :disabled="props.extracting" @click="pick('library')"><LibraryIcon class="h-3.5 w-3.5" />{{ t('yueGen.melody.fromLibrary') }}</button>
        </div>
        <button type="button" role="menuitem" tabindex="-1" :class="ITEM" @click="pick('midi')"><ScoreIcon name="midi" />{{ t('notesCard.midi') }}</button>
        <button type="button" role="menuitem" tabindex="-1" :class="ITEM" @click="pick('xml')"><ScoreIcon name="staff" />{{ t('score.xml.item') }}</button>
        <button type="button" role="menuitem" tabindex="-1" :class="ITEM" @click="pick('abc')"><ScoreIcon name="paste" />{{ t('score.import.paste') }}</button>
        <button v-if="props.canWrite" type="button" role="menuitem" tabindex="-1" :class="ITEM" :disabled="props.writing" @click="pick('rewrite')"><ScoreIcon name="wand" />{{ t('notesCard.rewrite') }}</button>
        <div class="mx-1 my-1 h-px bg-border" role="separator"></div>
        <button type="button" role="menuitem" tabindex="-1" :class="ITEM" :title="t('notesCard.clearTip')" @click="pick('clear')">
          <ScoreIcon name="trash" /><span class="min-w-0 flex-1">{{ t('notesCard.clear') }}</span><kbd class="text-[11px] text-text-dim">Ctrl+Z</kbd>
        </button>
      </div>
    </template>
  </div>
</template>
