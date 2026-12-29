import { acceptHMRUpdate, defineStore } from 'pinia'
import { computed, effectScope, ref, shallowRef, watch } from 'vue'
import type { EffectScope } from 'vue'
import { createScoreEditor } from '../components/score/useScoreEditor'
import type { ScoreEditorCtx } from '../components/score/useScoreEditor'
import type { Score } from '../audio/score'
import type { TrackOrigin } from '../types'

/**
 * The YuE2 score's workspace ("Ноты"): the form's ABC and the one editor over it, shared by the form's score card
 * and the wide editor that takes the session's place on Create. The form's `abc` field IS `formAbc` here (kept by
 * this store over a reload, NOTES_STORE_KEY), so an edit in the workspace is an edit of the form: no copy, no "apply".
 *
 * A take's (or a library track's) score can be opened too, VIEW-ONLY: the workspace shows it with an editor of its
 * own that plays and shows but never changes it. To change or sing those notes they are taken into the form ("Sing to
 * these notes"), never edited where they are.
 */
export interface TakeCopy {
  /** The take's row key, so opening the same take again keeps the view where it was. */
  key: string
  /** What the editor's header says (the song and the take). */
  title: string
  /** The song's own name and the take's number as its row shows it (none from the library), for the banner. */
  song?: string
  /** The take's (the track's) title as it is saved: a retake from a bar is saved under it, so the session keeps the
   *  new take under the same song. */
  trackTitle?: string
  n?: number | null
  lyrics: string
  style: string
  /** The library track the score belongs to, and what made it (ACE Music's takes can be redone from a bar). */
  trackId?: number | null
  engine?: TrackOrigin | null
  /** Where these notes come from once they are taken into the form ("Sing to these notes"). */
  from?: NotesFrom
  /** The take's own settings in its engine's insert vocabulary: put back when the same engine sings the notes. */
  settings?: Record<string, any> | null
}

/**
 * Where the form's notes came from, said by the forms and the Create line ("sung to the notes of take 3"). 'own' is
 * anything the user brought or made (drawn, played, a MIDI file, ABC pasted) or a description that is not known;
 * 'yue' / 'ace' were written by the engine ("writes, I fix": edits keep it); 'take' a take of the session (its number
 * as its row shows it, when known); 'track' a library track or a song file whose melody was taken down.
 */
export type NotesFrom =
  | { kind: 'own' }
  | { kind: 'yue' }
  | { kind: 'ace' }
  | { kind: 'take'; n?: number | null; title?: string }
  | { kind: 'track'; title: string }

/** A stored or passed description made safe: anything unknown is the user's own. */
export function normalizeNotesFrom(v: unknown): NotesFrom {
  const o = (v && typeof v === 'object' ? v : {}) as Record<string, unknown>
  if (o.kind === 'yue' || o.kind === 'ace') return { kind: o.kind }
  if (o.kind === 'take') {
    const n = typeof o.n === 'number' && Number.isFinite(o.n) ? o.n : null
    return typeof o.title === 'string' && o.title.trim() ? { kind: 'take', n, title: o.title.trim() } : { kind: 'take', n }
  }
  if (o.kind === 'track' && typeof o.title === 'string' && o.title.trim()) return { kind: 'track', title: o.title.trim() }
  return { kind: 'own' }
}

/** A song file's name as a title: no extension. */
export const fileTitle = (name: string): string => name.replace(/\.[a-z0-9]{2,4}$/i, '').trim() || name

/** Where the form's notes and their shared state are kept (the drafts' own key format, `remiqora.draft.<name>`). */
export const NOTES_STORE_KEY = 'remiqora.draft.notes'

/** What the workspace keeps over a reload: the form's notes and their shared state (both engines read it). */
export interface SavedNotes {
  abc: string
  source: 'new' | 'notes'
  asideWhy: 'hand' | 'newSong' | 'changed'
  from: NotesFrom
  /** Bumped by every change of the notes and by their being sung again: a form compares its words' baseline with it. */
  rev: number
}

/** The saved notes, read safely; without them (the first start of this version) they come from where the forms kept
 *  them before: YuE2's draft (`abc`, `melodySource`, `melodyOrigin`, `notesFrom`) and ACE Music's older one (its
 *  `melody: 'notes'` and `notesByAce`, from before the state was shared). `migrated`: nothing of our own was there. */
export function readSavedNotes(storage: Pick<Storage, 'getItem'>): { notes: SavedNotes; migrated: boolean } {
  const parse = (key: string): Record<string, unknown> | null => {
    try {
      const v = JSON.parse(storage.getItem(key) || 'null') as unknown
      return v && typeof v === 'object' && !Array.isArray(v) ? v as Record<string, unknown> : null
    } catch { return null }
  }
  const notes: SavedNotes = { abc: '', source: 'notes', asideWhy: 'hand', from: { kind: 'own' }, rev: 0 }
  const own = parse(NOTES_STORE_KEY)
  if (own) {
    if (typeof own.abc === 'string') notes.abc = own.abc
    if (own.source === 'new' || own.source === 'notes') notes.source = own.source
    if (own.asideWhy === 'hand' || own.asideWhy === 'newSong' || own.asideWhy === 'changed') notes.asideWhy = own.asideWhy
    notes.from = normalizeNotesFrom(own.from)
    if (typeof own.rev === 'number' && Number.isFinite(own.rev)) notes.rev = own.rev
    return { notes, migrated: false }
  }
  const yue = parse('remiqora.draft.yue2')
  if (yue && typeof yue.abc === 'string') {
    notes.abc = yue.abc
    if (yue.melodySource === 'new' || yue.melodySource === 'notes') notes.source = yue.melodySource
    // a draft from before the "Melody" choice: its notes were sung only with a plan on, so with none they stay unused
    else if (yue.cot === 'off' && yue.abc.trim()) notes.source = 'new'
    notes.from = yue.notesFrom && typeof yue.notesFrom === 'object' ? normalizeNotesFrom(yue.notesFrom)
      : yue.melodyOrigin === 'yue' ? { kind: 'yue' } : { kind: 'own' }
  }
  // ACE Music's draft from before the shared state: its "Mine" sang the notes, and it knew when it had written them
  const ace = parse('remiqora.draft.ace_music')
  if (ace && !('notesShared' in ace) && notes.abc.trim() && ace.melody === 'notes') {
    notes.source = 'notes'
    if (ace.notesByAce === true) notes.from = { kind: 'ace' }
  }
  return { notes, migrated: true }
}

export const useScoreWorkspace = defineStore('scoreWorkspace', () => {
  // the notes and their state as they were left (or as the forms' older drafts kept them, once)
  const saved = (() => {
    try { return readSavedNotes(localStorage) } catch { return readSavedNotes({ getItem: () => null }) }
  })()
  // ---- the form's side (kept here, over a reload too: both engines' forms read it, mounted or not) ----
  const formAbc = ref(saved.notes.abc)
  const lyrics = ref('')
  const style = ref('')
  /** The form's song name, for the header ("" = untitled). */
  const title = ref('')
  /** The form's melody plan: 'melody' means YuE2 leaves the chords out. */
  const plan = ref<'off' | 'melody' | 'full'>('full')
  /** "Sing with the chords of the notes": one switch shown twice, in the form's Melody panel and at the chords row
   *  of the workspace. On, the notes are sung with the plan "melody and chords"; off, "by the melody" (YuE2 makes
   *  the accompaniment itself). The form keeps it in its draft and reads it when it builds the plan. */
  const singChords = ref(true)
  /** The switch has a say now (kept by the form): a song with vocals sung to the form's notes, not a continuation.
   *  Whether the notes have any chords at all is the editor's to see (`editor.score`), not part of this. */
  const chordsChoice = ref(false)
  /** The plan is set by hand in the form's expert row, so the switch is shown but cannot be changed ('' = it can). */
  const chordsLock = ref<'' | 'manual'>('')
  /** Bumped to ask the form to put its expert plan row back to "Auto" (the way out of `chordsLock`). */
  const planAutoRequest = ref(0)
  /** Whether the next song is sung to the form's notes: 'notes' = sung, 'new' = set aside (they stay in the form and
   *  in Notes, unused). ONE state for both engines that share the notes (YuE2 and ACE Music): "Sing to them" anywhere
   *  makes both sing them, setting them aside in one sets them aside in the other. Kept by this store
   *  (NOTES_STORE_KEY). 'notes' is also what an older draft without the choice meant. */
  const source = ref<'new' | 'notes'>(saved.notes.source)
  /** `source` as a yes/no. */
  const sung = computed<boolean>({
    get: () => source.value === 'notes',
    set: (v) => { source.value = v ? 'notes' : 'new' },
  })
  /** Why the notes are set aside: by hand, by the assistant's new song (the forms say "the previous song's"), or because
   *  both the words and the style changed since the notes were last sung ('changed'). Kept with the notes. */
  const asideWhy = ref<'hand' | 'newSong' | 'changed'>(saved.notes.asideWhy)
  /** Where the form's notes came from (see NotesFrom). Kept with the notes. */
  const from = ref<NotesFrom>(saved.notes.from)
  /** Bumped by every change of the notes and whenever they are sung again (kept with them). Each form keeps, in its own
   *  draft, the words and the style its notes were last sung with and the `notesRev` they belong to: a form that was
   *  not there when the notes changed (not opened yet, or before a reload) sees another number and takes its words as
   *  they are now, as it would have done had it been there. */
  const notesRev = ref(saved.notes.rev)
  watch(formAbc, () => { notesRev.value++ }, { flush: 'sync' })
  watch(source, (now, before) => { if (now === 'notes' && before !== 'notes') notesRev.value++ }, { flush: 'sync' })
  /** The older two-way view of `from` that YuE2's form reads: 'yue' only when "Write the notes" put them there (edits
   *  keep it: "YuE2 writes, I fix"). Setting 'own' makes them the user's own (a caller that knows more sets `from`
   *  right after). */
  const origin = computed<'yue' | 'own'>({
    get: () => (from.value.kind === 'yue' ? 'yue' : 'own'),
    set: (v) => { from.value = v === 'yue' ? { kind: 'yue' } : { kind: 'own' } },
  })
  /** The notes are sung again ("Sing to them", "Mine", notes sent to be sung). */
  function sing(): void {
    source.value = 'notes'
  }
  /** The notes are set aside (only when there are any): both engines make up the melody until "Sing to them". */
  function setAside(why: 'hand' | 'newSong' | 'changed' = 'hand'): void {
    if (!formAbc.value.trim()) return
    source.value = 'new'
    asideWhy.value = why
  }
  /** "From a song..." is running in YuE2's form (mirrored by it; ACE Music's has its own flag, `transcribing` of its store). */
  const extracting = ref(false)
  /** Bumped to ask the form to pick an audio file for "From a song..." (the form owns that flow). */
  const fromSongRequest = ref(0)
  /** Bumped to ask the form to pick a library track for "From a song" (the form owns the picker and the extraction). */
  const fromLibraryRequest = ref(0)
  /** "Let YuE2 write them": the form can do it now (a song with vocals, not a continuation), and is doing it. */
  const canWrite = ref(true)
  const writing = ref(false)
  /** Bumped to ask the form to have YuE2 write the notes (the form has the words, the style and the engine). */
  const writeNotesRequest = ref(0)
  /** Bumped by every whole-score replace of the form's notes (MIDI, ABC paste or file, a drawn scaffold): ACE Music's
   *  form takes them for the user's own then. */
  const replaced = ref(0)

  // ---- the editors: created on first use, inside a scope of their own (a store action has no component). The form
  // creates its editor right after its draft is read, so the restored score is the editor's start, not an undo step.
  let formScope: EffectScope | null = null
  const formEd = shallowRef<ScoreEditorCtx | null>(null)
  function formEditor(): ScoreEditorCtx {
    if (!formEd.value) {
      formScope = effectScope(true)
      const ed = formScope.run(() => createScoreEditor({
        getAbc: () => formAbc.value,
        setAbc: (v) => { formAbc.value = v },
        lyrics: () => lyrics.value,
        style: () => style.value,
      }))!
      // every whole-score replace (MIDI, ABC paste or file, a drawn scaffold) brings the user's own notes: one hook
      // here instead of one in each caller
      const replace = ed.replaceScore
      ed.replaceScore = (next) => { origin.value = 'own'; replaced.value++; replace(next) }
      // the last score with notes in it, for `originOf` (sync: an edit that empties the score shows the empty one first)
      formScope.run(() => watch(ed.score, (sc) => { if (sc.bars || sc.voices.vocal.length || sc.voices.ins.length) lastFull = sc }, { flush: 'sync', immediate: true }))
      formEd.value = ed
    }
    return formEd.value
  }

  // the first notes of a song (drawn, imported, written, sent from a take) are there to be sung, whatever the choice was
  // before them, and they are the user's own until the one who brought them says more (sync: a caller sets `from`, an
  // undo its own choice, right after the notes). Notes that come back by Undo / Redo in Notes (after "Remove the
  // notes", or an edit that emptied the score) are not new: they come back with what they were, kept with the score
  // they were when they went.
  let lastFull: Score | null = null
  const originOf = new WeakMap<Score, { source: 'new' | 'notes'; asideWhy: 'hand' | 'newSong' | 'changed'; from: NotesFrom }>()
  watch(() => !!formAbc.value.trim(), (has, had) => {
    if (!has && had) {
      if (lastFull) originOf.set(lastFull, { source: source.value, asideWhy: asideWhy.value, from: { ...from.value } })
      return
    }
    if (!has || had) return
    const ed = formEd.value
    const back = ed?.isReplaying() ? originOf.get(ed.score.value) : undefined
    source.value = back?.source ?? 'notes'
    from.value = back ? { ...back.from } : { kind: 'own' }
    asideWhy.value = back?.asideWhy ?? 'hand'
  }, { flush: 'sync' })

  const copy = shallowRef<TakeCopy | null>(null)
  const copyAbc = ref('')
  let copyScope: EffectScope | null = null
  const copyEd = shallowRef<ScoreEditorCtx | null>(null)
  function openCopy(c: TakeCopy, abc: string): void {
    if (copy.value?.key === c.key && copyEd.value) return
    closeCopy()
    copy.value = c
    copyAbc.value = abc
    copyScope = effectScope(true)
    // view-only: it plays and shows the take's notes, its edits are refused (they would be lost anyway)
    copyEd.value = copyScope.run(() => createScoreEditor({
      getAbc: () => copyAbc.value,
      setAbc: () => { /* view-only */ },
      lyrics: () => c.lyrics,
      style: () => c.style,
      readOnly: true,
    }))!
  }
  function closeCopy(): void {
    copyEd.value?.dispose()
    copyScope?.stop()
    copyScope = null
    copyEd.value = null
    copy.value = null
    copyAbc.value = ''
  }

  /** What the workspace shows: the take's copy while one is open, else the form's score. */
  const mode = computed<'form' | 'copy'>(() => (copy.value && copyEd.value ? 'copy' : 'form'))
  /** The editor on show; null until the form has set its score up (GenerateForm calls formEditor() after its draft). */
  const editor = computed<ScoreEditorCtx | null>(() => (mode.value === 'copy' ? copyEd.value : formEd.value))

  // ---- requests for the workspace (it may not be mounted yet when they are made) ----
  /** Bars to show once the workspace is up: a bar of the card's strip or a section chip. */
  // bars to show once the workspace is up; `line`: the sung line asked for ("By words" scrolls to it)
  const focus = ref<{ from: number; to: number; line?: string } | null>(null)
  /** A MIDI or MusicXML file picked in the form's card: the workspace opens its part picker for it. */
  const pendingMidi = shallowRef<File | null>(null)
  /** "ABC" pressed in the form's card: the workspace takes ABC text from the clipboard. */
  const pendingPasteAbc = ref(false)
  /** The form's drawer on a narrow window. */
  const formDrawer = ref(false)

  /** Stops what plays when the workspace is left. */
  function halt(): void {
    formEd.value?.stop()
    copyEd.value?.stop()
  }

  // ---- kept over a reload: written shortly after a change (and at once when the page goes), like the forms' drafts,
  // which no longer hold any of it (so a form's draft written on leaving cannot put older notes back)
  const snapshot = (): SavedNotes => ({ abc: formAbc.value, source: source.value, asideWhy: asideWhy.value, from: { ...from.value }, rev: notesRev.value })
  const save = (): void => {
    try { localStorage.setItem(NOTES_STORE_KEY, JSON.stringify(snapshot())) } catch { /* full or private: nothing to keep */ }
  }
  // what the forms' older drafts held is ours from now on, at once (their next write leaves those fields out)
  if (saved.migrated) save()
  let saveTimer: ReturnType<typeof setTimeout> | null = null
  watch(() => JSON.stringify(snapshot()), () => {
    if (saveTimer) clearTimeout(saveTimer)
    saveTimer = setTimeout(() => { saveTimer = null; save() }, 400)
  })
  const flushSave = (): void => { if (saveTimer) { clearTimeout(saveTimer); saveTimer = null; save() } }
  if (typeof window !== 'undefined') {
    window.addEventListener('pagehide', flushSave)
    // a hot update makes the store again: the old one's listener goes (with what it still had to write)
    import.meta.hot?.dispose(() => { flushSave(); window.removeEventListener('pagehide', flushSave) })
  }

  return {
    formAbc, lyrics, style, title, plan, singChords, chordsChoice, chordsLock, planAutoRequest, source, sung, asideWhy, from, origin, notesRev, sing, setAside, extracting, fromSongRequest, fromLibraryRequest, canWrite, writing, writeNotesRequest, replaced,
    formEditor, copy, copyAbc, openCopy, closeCopy, mode, editor,
    focus, pendingMidi, pendingPasteAbc, formDrawer, halt,
  }
})

if (import.meta.hot) {
  import.meta.hot.accept(acceptHMRUpdate(useScoreWorkspace, import.meta.hot))
}
