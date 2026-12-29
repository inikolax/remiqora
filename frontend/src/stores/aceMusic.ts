import { acceptHMRUpdate, defineStore } from 'pinia'
import { toRaw } from 'vue'
import * as tracksApi from '../api/tracks'
import type { SavedTrack } from '../api/tracks'
import { jobTime } from '../api/jobs'
import type { ServerJob } from '../api/jobs'
import type { JobStatus, TrackOrigin } from '../types'
import { useGenQueueStore } from './genQueue'
import { fileTitle, useScoreWorkspace } from './scoreWorkspace'
import type { NotesFrom } from './scoreWorkspace'
import { transcribeSong } from '../api/aceMusic'
import { abcChordsOnly, instrumentalAbc, noSungLines } from '../utils/abcInstrumental'
import { i18n } from '../i18n'
import { defaultTitle } from '../utils/songTitle'
import { singerFromParams } from '../utils/singer'
import type { AmSinger } from '../utils/singer'
import { coverOptionsRequest, loraName, styleRequest } from '../utils/aceMusicRefs'
import type { AmCoverOptions, AmDitLora, AmStyleRef } from '../utils/aceMusicRefs'
import type { AmKeptPlan } from '../utils/aceMusicPlan'
import { applyRemix } from '../utils/songChange'
import type { RemixSource } from '../utils/songChange'

/** One take of ACE Music V1 Flash: a row of the session. A batch of N takes is N rows sharing one queue job. */
export interface AmJob {
  id: string
  status: JobStatus
  createdAt: number
  startedAt?: number | null
  serverJobId?: number | null
  title: string
  caption: string
  lyrics: string
  seed: number | null
  durationSec: number | null
  wallSec: number | null
  progress: number
  error?: string
  audioUrl?: string
  savedFilename?: string | null
  dbId?: number | null
  params: Record<string, unknown>
  /** A saved take that kept its score (GET /api/tracks/{id}/abc). */
  hasAbc?: boolean
  /** The score itself, of a take that is not in the library (a settings file). */
  abc?: string
  /** The queue's stage while it runs ("writing abc", "paused"...). */
  stage?: string | null
  /** The engine's song id while it runs: live listening reads its audio. */
  engineTaskId?: string | null
}

/** Whose melody the song gets: the model's own (new), a score it writes first and keeps (plan), or the notes of the
 *  workspace (notes). The form keeps only the first two as its choice (`melody` of the store): whether the notes are
 *  sung is the shared state of the notes (scoreWorkspace `source`), and 'notes' is what a request or an insert says. */
export type AmMelody = 'new' | 'plan' | 'notes'

export type AmStage = 'plan' | 'abc' | 'music'

/** "Sing to these notes" into ACE Music's form: a take's (or a track's) notes, words and style are in the form (one
 *  undoable insert), the form says so in one line and the next Create sings them. Not kept over a reload. */
export interface AmTaken {
  /** The take's row key (or `track:<id>`) and its number as its row shows it (none from the library). */
  takeKey: string
  n: number | null
  title: string
  /** Where the notes came from, as the form's description says it (JSON): other notes end the flow. */
  fromKey: string
  /** What the insert overwrote (the form hands its snapshot over): "Put back as it was" returns it. */
  undo: Partial<AmGenerateParams> | null
}
export interface AmSampling { temperature: number | null; top_k: number | null; top_p: number | null; penalty: number | null; window: number | null }

export interface AmGenerateParams {
  caption: string
  lyrics: string
  /** Seconds; null lets the model pick. */
  duration: number | null
  /** null = random. */
  seed: number | null
  count: number
  bpm?: number | null
  keyscale?: string
  timesignature?: number | null
  melody?: AmMelody
  /** The score to follow (melody 'notes'). */
  score?: string
  /** An insert only (never sent): the notes' shared state (sung or set aside), where they came from, and the words and
   *  the style they were last sung with, as an undo snapshot or a sender says them. `from` also goes with a Create that
   *  sings the score: kept with the takes (`notes_from`, never sent to the engine), so their rows say whose notes. */
  sung?: boolean
  from?: NotesFrom
  notesLyrics?: string
  notesStyle?: string
  /** The cover's track with how its melody is moved: of a take or in a "Put back" snapshot (null = no cover), and beside
   *  `coverOf` in a Create. */
  cover?: AmCoverSource | null
  sampling?: Partial<Record<AmStage, AmSampling>>
  sampler?: string
  steps?: number | null
  cfgScale?: number | null
  /** false: the song is rendered once at the end (no listening while it is made). */
  streaming?: boolean
  /** The style is kept as written, not rewritten by the model's plan. */
  lockCaption?: boolean
  /** A library track whose score (or transcription) the song follows. */
  coverOf?: number | null
  /** The singer by reference: the song is sung with a voice like the one of this passage. It goes with neither notes nor
   *  a cover. In an insert null takes the form's singer off, and a missing key leaves it alone. */
  voice?: AmSinger | null
  /** The song it is a remix of: its melody (and words, when there are none here) under this style. It goes with neither
   *  notes, a cover nor a singer. In an insert null ends the form's remix, and a missing key leaves it alone. */
  remix?: RemixSource | null
  /** The sound by reference: the song sounds like this passage of a track. In an insert as `voice`: null takes it off. */
  styleRef?: AmStyleRef | null
  /** The strength of the filter against hiss (0..1); null = off. */
  hissyfilter?: number | null
  /** The LoRA for the audio model; null = none. */
  ditLora?: AmDitLora | null
  /** The LoRA for the language model (the melody and the words); null = none. */
  lmLora?: AmDitLora | null
  /** The plan's own description and the language, for a song made by a plan (the rest of a plan are the fields above). */
  planCaption?: string
  language?: string
  /** An insert only: the same two of a take made by a plan (null = none). */
  keptPlan?: AmKeptPlan | null
}

/** The track a cover follows, and how its melody is moved: the options are the cover's own and go with it. */
export interface AmCoverSource extends AmCoverOptions { trackId: number; title: string; origin: TrackOrigin | null }

function fromTrack(trk: SavedTrack): AmJob {
  return {
    id: `saved_${trk.id}`,
    status: 'done',
    createdAt: new Date(trk.created_at).getTime() || Date.now(),
    title: trk.title,
    caption: (trk.params.caption as string) || trk.title,
    lyrics: trk.lyrics || '',
    seed: trk.seed,
    durationSec: trk.duration_ms ? trk.duration_ms / 1000 : null,
    wallSec: trk.wall_ms ? trk.wall_ms / 1000 : null,
    progress: 100,
    audioUrl: trk.audio_url,
    savedFilename: trk.filename,
    dbId: trk.id,
    params: trk.params,
    hasAbc: !!trk.abc_url,
  }
}

function fromServerJob(j: ServerJob, i: number): AmJob {
  const req = j.request || {}
  const save = j.save || ({} as ServerJob['save'])
  return {
    id: `job_${j.id}_${i}`,
    serverJobId: j.id,
    status: j.status,
    createdAt: jobTime(j.created_at) ?? Date.now(),
    startedAt: jobTime(j.started_at),
    title: save.title || j.title || String(req.caption || ''),
    caption: String(req.caption || save.style || ''),
    lyrics: String(req.lyrics || save.lyrics || ''),
    seed: typeof req.seed === 'number' && req.seed >= 0 ? req.seed : null,
    durationSec: null,
    wallSec: null,
    progress: Math.round((j.progress ?? 0) * 100),
    error: j.error ?? undefined,
    params: (save.params || {}) as Record<string, unknown>,
    stage: j.status === 'running' ? j.stage : null,
    // only the take being made now has the engine's song
    engineTaskId: j.status === 'running' && i === (j.tracks?.length ?? 0) ? j.engine_task_id ?? null : null,
  }
}

const plain = <T>(x: T): T => JSON.parse(JSON.stringify(x)) as T
const isNum = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v)
/** How long "the melody is in the form" stays, and an error of "From a song" (it goes with the next try too). */
const SAID_MS = 15000
const ERROR_MS = 60000
let saidTimer: ReturnType<typeof setTimeout> | null = null

export const useAceMusicStore = defineStore('aceMusic', {
  state: () => ({
    jobs: [] as AmJob[],
    historyLoaded: false,
    /** "Reuse" on a take: the form picks these up. */
    pendingInsert: null as Partial<AmGenerateParams> | null,
    /** The pending insert asks for an undo snapshot / a flash on the fields it changes (the idea line's "Put back"). */
    pendingUndoable: false,
    pendingFlash: false,
    /** The pending insert is a new song (the assistant's, the idea's): notes sung in the form are set aside, ACE Music
     *  makes up the melody (notes first), and the undo snapshot brings the choice back. Said by the caller. */
    pendingNewSong: false,
    /** What the last undoable insert overwrote, as params: requestInsert(insertUndo) puts it back. */
    insertUndo: null as Partial<AmGenerateParams> | null,
    /** "Sing to these notes" is in the form (see AmTaken); `pendingTaken`: the pending insert is that flow's own. */
    taken: null as AmTaken | null,
    pendingTaken: false,
    /** Kept by the form: it holds text an insert would replace. */
    formHasText: false,
    /** Kept by the form: it is sending takes or writing notes only, so "Create from these notes" waits. */
    formBusy: false,
    /** ACE Music's own way when the notes are not sung: it writes a score first ('plan', its recipe) or sings at once
     *  ('new'). Whether the notes are sung is the shared state (scoreWorkspace `source`), for YuE2's form too. */
    melody: 'plan' as AmMelody,
    /** "Cover" on a track: the form makes the next takes follow its notes. */
    coverSource: null as AmCoverSource | null,
    /** The singer by reference the next takes are sung with (prepared: its words were checked). While there is one the
     *  form's notes are not sung (their shared state is left alone, YuE2's form reads it too) and the cover waits in
     *  `singerCover`; both are back when the singer goes. */
    singer: null as AmSinger | null,
    singerCover: null as AmCoverSource | null,
    /** The sound by reference; it goes with a singer, a cover, a remix and notes alike. */
    styleRef: null as AmStyleRef | null,
    /** What a reused take's plan had and the form has no field for. */
    keptPlan: null as AmKeptPlan | null,
    /** "Remix" on a track: the next takes are that song in the style of the form (views/ace-music/RemixChip.vue). */
    remixSource: null as RemixSource | null,
    /** Bumped by the notes workspace's "Create from these notes": the form submits with the workspace's score. */
    submitRequest: 0,
    /** Bumped by the notes workspace's "From a song..." while ACE Music is the engine: the form picks the file. */
    fromSongRequest: 0,
    /** The form's error line, mirrored so the notes workspace can show it while the form is out of sight. */
    formError: '',
    /** Bumped by the notes workspace's "Write the notes" (its empty start): the form writes notes only, the way of its
     *  Melody panel's "ACE Music writes, I fix". The form mirrors the run (`writingNotes`) and its error. */
    writeNotesRequest: 0,
    writingNotes: false,
    writeNotesError: '',
    /** "From a song" (a file or a library track) is being written down as notes (SheetSage2 on the GPU, switched by
     *  the backend), for the form's "Mine" card and the notes workspace alike. `transcribeStage` says where it is,
     *  'done' for a while after the notes came. */
    transcribing: false,
    transcribeStage: '' as '' | 'switching' | 'recognizing' | 'done',
    transcribeError: '',
    /** Bumped by every insert into the form: a reuse that waits for the take's notes drops its insert when another came first. */
    insertSeq: 0,
    /** A saved take's row id -> the queue row it was made in (`saved_7` -> `job_3_0`): live listening follows it there. */
    madeIn: {} as Record<string, string>,
    _saved: {} as Record<string, AmJob>,
    _pending: [] as AmJob[],
    _deleted: [] as number[],
  }),
  actions: {
    /** `taken`: the insert is "Sing to these notes"' own; any other one replaces what that flow put in, and ends it. */
    requestInsert(p: Partial<AmGenerateParams>, opts?: { undoable?: boolean; flash?: boolean; newSong?: boolean; taken?: boolean }) {
      if (!opts?.taken) this.taken = null
      this.pendingTaken = !!opts?.taken
      this.insertSeq++
      this.pendingUndoable = !!opts?.undoable
      this.pendingFlash = !!opts?.flash
      this.pendingNewSong = !!opts?.newSong
      this.pendingInsert = { ...p }
    },
    clearPendingInsert() {
      this.pendingTaken = false
      this.pendingInsert = null
      this.pendingUndoable = false
      this.pendingFlash = false
      this.pendingNewSong = false
    },
    clearInsertUndo() {
      this.insertUndo = null
    },
    startTaken(t: Omit<AmTaken, 'undo'>) {
      this.taken = { ...t, undo: null }
    },
    endTaken() {
      this.taken = null
    },
    /** "Put back as it was": what the flow's insert overwrote goes back (the idea line's offer too, when it is the same
     *  snapshot), and the flow ends. */
    cancelTaken() {
      const undo = this.taken?.undo ?? null
      if (undo && toRaw(this.insertUndo) === toRaw(undo)) this.insertUndo = null
      this.taken = null
      if (undo) this.requestInsert(undo, { flash: true })
    },
    /** Chooses the singer: a cover is set aside, and "Sing to these notes" ends (a singer sings no given notes). */
    setSinger(s: AmSinger) {
      if (this.coverSource) this.singerCover = this.coverSource
      this.coverSource = null
      this.remixSource = null
      this.taken = null
      this.singer = { ...s }
    },
    /** Takes the singer off. `restore`: the cover set aside for it comes back (not when something else takes its place). */
    removeSinger(restore = true) {
      const cover = this.singerCover
      this.singer = null
      this.singerCover = null
      if (restore && cover && !this.coverSource) this.coverSource = cover
    },
    /** Chooses the cover's track and leaves the style and the words as they are (a track's own "Cover" brings its words:
     *  requestCover). Undone by the insert's "Put back". */
    takeCover(src: AmCoverSource) {
      this.requestInsert({ cover: { ...src }, duration: null }, { undoable: true })
    },
    setStyleRef(s: AmStyleRef) {
      this.styleRef = { ...s }
    },
    removeStyleRef() {
      this.styleRef = null
    },
    /** What an insert would change of the singer, the sound and the cover, for its undo snapshot. */
    singerSnapshot(p: Partial<AmGenerateParams>): Partial<AmGenerateParams> {
      const snap: Partial<AmGenerateParams> = {}
      if (p.voice !== undefined || p.melody === 'notes') snap.voice = this.singer ? { ...this.singer } : null
      const cover = this.coverSource ?? this.singerCover
      if (cover) snap.cover = { ...cover }
      else if (p.cover) snap.cover = null
      if (p.styleRef !== undefined) snap.styleRef = this.styleRef ? { ...this.styleRef } : null
      if (p.keptPlan !== undefined || this.keptPlan) snap.keptPlan = this.keptPlan ? { ...this.keptPlan } : null
      if (p.remix !== undefined || this.remixSource) snap.remix = this.remixSource ? { ...this.remixSource } : null
      return snap
    },
    /** The singer, the sound and the cover of an insert. Notes sent here to be sung take the singer off. */
    applySinger(p: Partial<AmGenerateParams>, undoable: boolean) {
      // a take's settings are for a song of its own: not a cover of another track
      if (undoable) { this.coverSource = null; this.singerCover = null; this.remixSource = null }
      if (p.voice) this.setSinger(p.voice)
      else if (p.voice === null || p.melody === 'notes') this.removeSinger(false)
      if (p.styleRef !== undefined) this.styleRef = p.styleRef ? { ...p.styleRef } : null
      if (p.keptPlan !== undefined) this.keptPlan = p.keptPlan ? { ...p.keptPlan } : null
      if (p.cover === null) { this.coverSource = null; this.singerCover = null }
      if (p.cover) {
        if (this.singer) this.singerCover = { ...p.cover }
        else this.coverSource = { ...p.cover }
      }
      if (p.remix) this.setRemix(p.remix)
      else if (p.remix === null || p.voice || p.cover || p.melody === 'notes') this.remixSource = null
    },
    /** Chooses the song to remix: its notes are the melody, so a cover and a singer go. */
    setRemix(r: RemixSource) {
      this.coverSource = null
      this.removeSinger(false)
      this.taken = null
      this.remixSource = { ...r }
    },
    removeRemix() {
      this.remixSource = null
    },
    /** The line of "From a song" goes (the engine switched, a while passed). A running transcription keeps its own. */
    clearTranscribeStatus() {
      if (saidTimer) clearTimeout(saidTimer)
      saidTimer = null
      if (!this.transcribing) this.transcribeStage = ''
      this.transcribeError = ''
    },
    _sayLater() {
      if (saidTimer) clearTimeout(saidTimer)
      saidTimer = setTimeout(() => this.clearTranscribeStatus(), this.transcribeError ? ERROR_MS : SAID_MS)
    },
    /** A song's notes into the form's score, and the melody turns to "Mine". Notes already there (and different) are
     *  replaced the way YuE2's "From a song" does it: the idea line's "Put back" returns them, with the melody choice. */
    async notesFromSong(file: File) {
      if (this.transcribing) return
      const t = i18n.global.t
      const ws = useScoreWorkspace()
      if (saidTimer) clearTimeout(saidTimer)
      this.transcribeError = ''
      this.transcribing = true
      this.transcribeStage = 'switching'
      // the backend answers once, at the end: the second stage is told by time
      const timer = setTimeout(() => { if (this.transcribing) this.transcribeStage = 'recognizing' }, 12000)
      try {
        const { abc } = await transcribeSong(file)
        if (!abc?.trim()) throw new Error(t('yueGen.noAbcReturned'))
        const before: Partial<AmGenerateParams> | null = ws.formAbc.trim() && abc !== ws.formAbc
          ? { score: ws.formAbc, melody: this.melody, sung: ws.sung, from: { ...ws.from } }
          : null
        if (abc !== ws.formAbc) ws.formEditor().expectNewSong()
        ws.formAbc = abc
        // the song's melody is sung (in YuE2's form too: one state), and the line under Create names the song
        ws.from = { kind: 'track', title: fileTitle(file.name) }
        ws.sing()
        this.coverSource = null
        this.singerCover = null
        if (before) this.insertUndo = before
        this.transcribeStage = 'done'
      } catch (err) {
        this.transcribeStage = ''
        this.transcribeError = err instanceof Error ? err.message : String(err)
      } finally {
        clearTimeout(timer)
        this.transcribing = false
        this._sayLater()
      }
    },
    /** "From a song" with a library track (LibraryPicker mode="pick"): fetched as a file, then the same way. */
    async notesFromLibrary(payload: { sourceUrl: string; sourceLabel: string }) {
      if (this.transcribing) return
      let file: File
      try {
        const resp = await fetch(payload.sourceUrl)
        if (!resp.ok) throw new Error(`HTTP ${resp.status}`)
        const blob = await resp.blob()
        const ext = (blob.type.split('/')[1] || 'wav').replace('mpeg', 'mp3').replace(/^x-/, '')
        const name = /\.[a-z0-9]{2,4}$/i.test(payload.sourceLabel) ? payload.sourceLabel : `${payload.sourceLabel}.${ext}`
        file = new File([blob], name, { type: blob.type || 'audio/wav' })
      } catch (err) {
        this.transcribeStage = ''
        this.transcribeError = err instanceof Error ? err.message : String(err)
        this._sayLater()
        return
      }
      await this.notesFromSong(file)
    },
    /** A track's notes become the next song's melody (any engine's track); its words go into the form. */
    requestCover(src: AmCoverSource, lyrics: string) {
      this.taken = null
      this.pendingTaken = false
      this.insertSeq++
      // not an undoable reuse left pending: that one would take the cover off again
      this.pendingUndoable = false
      this.pendingFlash = false
      this.pendingNewSong = false
      this.removeSinger(false)
      this.remixSource = null
      this.coverSource = { ...src }
      this.pendingInsert = { lyrics, caption: '' }
    },
    _rebuild() {
      this.jobs = [...this._pending, ...Object.values(this._saved)].sort((a, b) => b.createdAt - a.createdAt)
    },
    async loadHistory() {
      try {
        const tracks = await tracksApi.listTracks('ace_music')
        const saved: Record<string, AmJob> = {}
        for (const trk of tracks) {
          if (this._deleted.includes(trk.id)) continue
          saved[`saved_${trk.id}`] = fromTrack(trk)
        }
        this._saved = saved
        this.syncServerJobs(useGenQueueStore().jobsOf('ace_music'))
      } finally {
        this.historyLoaded = true
      }
    },
    /** The queue's ACE Music jobs: saved takes as tracks, the rest as a row a take. */
    syncServerJobs(list: ServerJob[]) {
      const pending: AmJob[] = []
      for (const j of list) {
        const tracks = j.tracks || []
        tracks.forEach((trk, i) => { this.madeIn[`saved_${trk.id}`] = `job_${j.id}_${i}` })
        for (const trk of tracks) {
          if (this._deleted.includes(trk.id) || this._saved[`saved_${trk.id}`]) continue
          this._saved[`saved_${trk.id}`] = fromTrack(trk)
        }
        if (j.status === 'done' && !j.error) continue
        for (let i = tracks.length; i < Math.max(1, j.takes || 1); i++) {
          const card = fromServerJob(j, i)
          if (j.status === 'done') Object.assign(card, { status: 'failed' })
          // the takes after the one being made still wait
          if (j.status === 'running' && i > tracks.length) Object.assign(card, { status: 'queued', progress: 0, stage: null })
          pending.push(card)
        }
      }
      this._pending = pending
      this._rebuild()
    },
    async generate(p: AmGenerateParams) {
      const request: Record<string, unknown> = { caption: p.caption, lyrics: p.lyrics }
      if (p.duration != null) request.duration = p.duration
      if (p.seed != null) request.seed = p.seed
      if (isNum(p.bpm)) request.bpm = p.bpm
      if (p.keyscale?.trim()) request.keyscale = p.keyscale.trim()
      if (isNum(p.timesignature)) request.timesignature = p.timesignature
      // a singer: no given notes and no cover, and `abc` is not sent: the engine turns it on by itself
      if (p.voice) request.voice = { track_id: p.voice.trackId, start: p.voice.start, lyrics: p.voice.lyrics }
      else if (p.coverOf != null) Object.assign(request, { cover_of: p.coverOf }, coverOptionsRequest(p.cover ?? {}))
      else if (p.melody === 'notes' && p.score?.trim()) {
        // nothing to sing (no words, or section tags alone): the engine would sing the notes' vocal melody without
        // words, so the vocal voice goes empty
        request.score = noSungLines(p.lyrics) ? instrumentalAbc(p.score.trim()) : p.score.trim()
      }
      // the engine writes a score first unless told not to: "New" says so, "Notes first" is its own recipe
      else request.abc = p.melody !== 'new'
      // per stage, only what was set: an empty field is the engine's default
      const sampling: Record<string, Record<string, number>> = {}
      for (const [stage, values] of Object.entries(p.sampling ?? {})) {
        const set = Object.fromEntries(Object.entries(values ?? {}).filter(([, v]) => isNum(v))) as Record<string, number>
        if (Object.keys(set).length) sampling[stage] = set
      }
      if (Object.keys(sampling).length) request.sampling = sampling
      if (p.sampler) request.sampler = p.sampler
      if (isNum(p.steps)) request.steps = p.steps
      if (isNum(p.cfgScale)) request.cfg_scale = p.cfgScale
      if (p.streaming === false) request.streaming = false
      // a plan's own description is followed word for word already
      if (p.planCaption?.trim()) request.plan_caption = p.planCaption.trim()
      else if (p.lockCaption) request.lock_caption = true
      if (p.language) request.language = p.language
      if (p.styleRef) request.style = styleRequest(p.styleRef)
      if (p.hissyfilter) request.hissyfilter = p.hissyfilter
      if (p.remix) applyRemix(request, p.remix)
      const params: Record<string, unknown> = { caption: p.caption, duration: p.duration ?? undefined, seed: p.seed ?? undefined }
      for (const k of ['bpm', 'keyscale', 'timesignature', 'cover_of', 'abc', 'sampler', 'steps', 'cfg_scale', 'streaming', 'lock_caption',
        'plan_caption', 'language', 'hissyfilter', 'score_octaves', 'score_semitones', 'score_bpm', 'score_chords'] as const) {
        if (request[k] != null) params[k] = request[k]
      }
      if (p.remix) {
        params.remix_of = p.remix.trackId
        params.remix_title = p.remix.title
        if (request.score_chords === false) params.score_chords = false
      }
      // the engine's words for the passage replace `voice` once it is made; the title is only ours
      if (request.voice && p.voice) {
        params.voice = { track_id: p.voice.trackId, start: p.voice.start, end: p.voice.end, lyrics: p.voice.lyrics }
        if (p.voice.title) params.voice_title = p.voice.title
      }
      // `style_ref`: a take's `style` is its description
      if (p.styleRef) {
        params.style_ref = { ...styleRequest(p.styleRef), end: p.styleRef.end }
        if (p.styleRef.title) params.style_title = p.styleRef.title
      }
      if (request.cover_of != null && p.cover?.title) params.cover_title = p.cover.title
      const loraJob = (l?: AmDitLora | null) => (l?.path ? { path: l.path, scale: l.scale, name: loraName(l.path) } : null)
      const lora = loraJob(p.ditLora)
      if (lora) params.dit_lora = lora
      const lmLora = loraJob(p.lmLora)
      if (lmLora) params.lm_lora = lmLora
      if (request.score) {
        params.by_notes = true
        // the score sent has no notes in either voice (a song without words over notes with no instrument part): only
        // its chords, tempo and key reach the engine, and the take's row says so instead of "by your notes"
        if (abcChordsOnly(String(request.score))) params.notes_chords_only = true
        if (p.from) params.notes_from = { ...p.from }
      }
      await useGenQueueStore().submit('ace_music', [{
        request,
        takes: p.count,
        save: { title: defaultTitle({ lyrics: p.lyrics, style: p.caption }), lyrics: p.lyrics, style: p.caption, params: plain(params), ...(lora ? { dit_lora: lora } : {}), ...(lmLora ? { lm_lora: lmLora } : {}) },
      }])
    },
    /** A new take that keeps the start of this one (seconds of audio, or the opening bars of its score) and writes the
     *  rest again; the caption and the lyrics come from the take. */
    async retake(job: Pick<AmJob, 'title' | 'caption' | 'lyrics' | 'dbId'> & Partial<Pick<AmJob, 'params'>>, cut: { seconds: number } | { abcPrefix: string }, seed: number | null) {
      if (job.dbId == null) return
      const retake: Record<string, unknown> = { track_id: job.dbId }
      if ('seconds' in cut) retake.seconds = Math.round(cut.seconds * 100) / 100
      else retake.abc_prefix = cut.abcPrefix
      const request: Record<string, unknown> = { caption: job.caption, lyrics: job.lyrics, retake }
      if (seed != null) request.seed = seed
      const from = 'seconds' in cut ? { retake_seconds: retake.seconds } : { retake_bars: true }
      // the engine keeps the take's singer: said on the new take's row while it is made too
      const singer = singerFromParams(job.params)
      if (singer) Object.assign(from, { voice: job.params?.voice, voice_title: singer.title || undefined })
      await useGenQueueStore().submit('ace_music', [{
        request,
        takes: 1,
        save: { title: job.title, lyrics: job.lyrics, style: job.caption, params: plain({ caption: job.caption, seed: seed ?? undefined, retake_of: job.dbId, ...from }) },
      }])
    },
    async pause(jobId: string, resume = false) {
      const job = this.jobs.find((j) => j.id === jobId)
      if (job?.serverJobId != null) await useGenQueueStore().pause(job.serverJobId, resume)
    },
    async cancel(jobId: string) {
      const job = this.jobs.find((j) => j.id === jobId)
      if (job?.serverJobId != null) await useGenQueueStore().cancel(job.serverJobId)
    },
    async deleteJob(job: AmJob) {
      if (job.dbId != null) {
        this._deleted.push(job.dbId)
        try {
          await tracksApi.deleteTrack(job.dbId)
        } catch {
          // still remove locally so the row does not get stuck
        }
        delete this._saved[job.id]
        this._rebuild()
      } else if (job.serverJobId != null) {
        await useGenQueueStore().dismiss(job.serverJobId)
      }
    },
    async renameJob(job: AmJob, title: string) {
      if (job.dbId == null) return
      await tracksApi.renameTrack(job.dbId, title)
      const target = this.jobs.find((j) => j.id === job.id)
      if (target) target.title = title
    },
  },
})

if (import.meta.hot) {
  import.meta.hot.accept(acceptHMRUpdate(useAceMusicStore, import.meta.hot))
}
