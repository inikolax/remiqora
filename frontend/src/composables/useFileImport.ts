// A file from the computer in the Editor: added as it is, split into stems, or split with each stem's notes written
// under it. Nothing new is run here: the upload and the split are the page's own (EditorPage), the notes are
// MuScriptor's (useAudioNotes.transcribe). Each step lands on the tracks as soon as it is ready, in its own undo
// step, so a stop or a failure keeps what is done. One file at a time.
import { nextTick, onBeforeUnmount, reactive, watch } from 'vue'
import type { Ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { isNoteLane, useEditorStore } from '../stores/editor'
import { NotesError, noteLaneSound, transcribe } from './useAudioNotes'
import type { StemName, TranscribeState } from './useAudioNotes'
import { audioNotesToClip } from '../audio/noteClips'
import { gmToPad } from '../audio/samplerProject'

export type ImportMode = 'asIs' | 'stems' | 'notes'
export type ImportStage = 'add' | 'stems' | 'notes'

const STEMS: readonly StemName[] = ['vocals', 'drums', 'bass', 'other']
/** A stem quieter than this all through (about -50 dB) holds no part: a song without a voice, a track without drums. */
const SILENT_PEAK = 0.003

function isSilent(buf: AudioBuffer): boolean {
  for (let c = 0; c < buf.numberOfChannels; c++) {
    const d = buf.getChannelData(c)
    for (let i = 0; i < d.length; i++) if (Math.abs(d[i]) > SILENT_PEAK) return false
  }
  return true
}

export function useFileImport(deps: {
  buffers: Ref<Map<string, AudioBuffer>>
  /** Uploads the file and puts it on a track; null when it failed (the page says why) or is no longer wanted. */
  addFile: (file: File, wanted: () => boolean) => Promise<{ laneId: string; trackId: number } | null>
  /** Splits that track into stem tracks. Null: cancelled. Throws when it failed. */
  split: (laneId: string) => Promise<string[] | null>
  cancelSplit: (laneId: string) => void
  say: (text: string) => void
}) {
  const store = useEditorStore()
  const { t } = useI18n()

  const state = reactive({
    /** The file the user is asked about. */
    asking: null as File | null,
    /** The file being worked on (its progress is shown), also after a failure that can be tried again. */
    name: '',
    active: false,
    mode: 'asIs' as ImportMode,
    stage: 'add' as ImportStage,
    /** The stem whose notes are written now, and what MuScriptor is doing. */
    stem: null as StemName | null,
    notesState: 'starting' as TranscribeState,
    done: [] as StemName[],
    error: null as string | null,
  })
  let run = 0
  let laneId: string | null = null
  let trackId: number | null = null
  let written = 0

  const stemUrl = (s: StemName): string => `/api/tracks/${trackId}/stems/${s}`
  /** The track that plays this stem now: it may have been moved, cut, or deleted since the split. */
  const stemLane = (s: StemName) => store.project.lanes.find((l) => !isNoteLane(l) && l.clips.some((c) => c.sourceUrl === stemUrl(s)))

  function begin(): () => boolean {
    const mine = ++run
    const session = store.session
    state.active = true
    state.error = null
    return () => mine === run && session === store.session
  }
  function clear(): void {
    run++
    state.active = false
    state.name = ''
    state.error = null
    state.stem = null
  }

  function ask(file: File): void {
    if (state.active) { deps.say(t('editor.import.busy', { name: state.name })); return }
    state.asking = file
  }

  async function start(mode: ImportMode): Promise<void> {
    const file = state.asking
    state.asking = null
    if (!file || state.active) return
    const going = begin()
    Object.assign(state, { name: file.name, mode, stage: 'add', stem: null, done: [] })
    written = 0
    const added = await deps.addFile(file, going)
    if (!going()) return
    if (!added || mode === 'asIs') { clear(); return }
    laneId = added.laneId
    trackId = added.trackId
    await runStems(going)
  }

  async function runStems(going: () => boolean): Promise<void> {
    state.stage = 'stems'
    try {
      const ids = await deps.split(laneId as string)
      if (!going()) return
      // cancelled on the track itself, or the track is gone: there is nothing to go on with
      if (!ids?.length) { clear(); return }
    } catch (e) {
      if (going()) state.error = t('editor.import.stemsFailed', { error: e instanceof Error ? e.message : String(e) })
      return
    }
    if (state.mode === 'notes') await runNotes(going)
    else { clear(); deps.say(t('editor.import.doneStems')) }
  }

  async function runNotes(going: () => boolean): Promise<void> {
    state.stage = 'notes'
    const failed: StemName[] = []
    let reason = ''
    for (const s of STEMS) {
      if (state.done.includes(s)) continue
      const buf = deps.buffers.value.get(stemUrl(s))
      if (!stemLane(s) || (buf && isSilent(buf))) { state.done.push(s); continue }
      state.stem = s
      state.notesState = 'starting'
      try {
        const notes = await transcribe(trackId as number, s, { going, onState: (x) => { if (going()) state.notesState = x } })
        if (!going()) return
        if (!notes) { clear(); deps.say(t('editor.import.stopped')); return }
        place(s, s === 'drums' ? notes.filter((n) => gmToPad(n.note) != null) : notes.filter((n) => n.channel !== 9))
        state.done.push(s)
      } catch (e) {
        if (!going()) return
        // the card is taken or YuE2 does not start: the other stems would end the same way
        if (e instanceof NotesError) {
          state.error = t(`sampler.editor.audioNotes.${e.reason}`)
          return
        }
        failed.push(s)
        reason = e instanceof Error ? e.message : String(e)
      }
    }
    state.stem = null
    if (failed.length) {
      state.error = t('editor.import.notesFailed', { stems: failed.map((s) => t(`library.stems.${s}`)).join(', '), error: reason })
      return
    }
    // the page sees the last track while the import still runs, so it does not scroll to it
    await nextTick()
    if (!going()) return
    const n = written
    clear()
    deps.say(n ? t('editor.import.doneNotes', { n }, n) : t('editor.import.noNotes'))
  }

  /**
   * A stem's notes as one muted track right below it, a note clip under each of its clips. Left as they were played
   * (not pulled to the grid): they lie on the recording.
   */
  function place(s: StemName, notes: Parameters<typeof audioNotesToClip>[0]): void {
    const lane = stemLane(s)
    if (!lane) return
    const label = t(`library.stems.${s}`)
    const drums = s === 'drums'
    const clips = lane.clips
      .filter((c) => c.sourceUrl === stemUrl(s))
      .flatMap((c) => audioNotesToClip(notes, c, store.project.bpm || 120, { label, drums }) ?? [])
    const all = clips.flatMap((c) => c.notes ?? [])
    if (!all.length) return
    written += all.length
    store.soundFromAudio({
      afterLaneId: lane.id,
      lanes: [{ name: t('editor.import.notesLane', { name: label }), kind: drums ? 'drums' : 'instrument', sound: noteLaneSound(all, drums), colorId: lane.colorId, muted: true, clips }],
    })
  }

  /** Goes on from the step that failed: the stems and notes already made stay. */
  function retry(): void {
    if (!state.active || !state.error) return
    const going = begin()
    void (state.stage === 'stems' ? runStems(going) : runNotes(going))
  }

  /** Stops (or, after a failure, closes) it: what is on the tracks stays. */
  function stop(): void {
    const { stage, error } = state
    clear()
    if (stage === 'stems' && laneId) deps.cancelSplit(laneId)
    if (!error) deps.say(t(stage === 'add' ? 'editor.import.stoppedAdd' : 'editor.import.stopped'))
  }

  /** The page or the project is left: the split stops too, so it does not hold the video card for nobody. */
  function leave(): void {
    const splitting = state.active && !state.error && state.stage === 'stems'
    clear()
    if (splitting && laneId) deps.cancelSplit(laneId)
  }

  // another project opened: neither the question nor the work is for it
  watch(() => store.session, () => { state.asking = null; leave() })
  onBeforeUnmount(leave)

  return { state, ask, start, retry, stop }
}
