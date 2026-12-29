import { acceptHMRUpdate, defineStore } from 'pinia'
import * as editApi from '../api/aceMusicEdit'
import type { EditPrep, EditPrepStatus } from '../api/aceMusicEdit'
import type { JobBatchEntry, ServerJob } from '../api/jobs'
import { ApiError } from '../api/http'
import { listTracks, trackAudioUrl } from '../api/tracks'
import type { SavedTrack } from '../api/tracks'
import type { TrackOrigin } from '../types'
import { singerFromParams } from '../utils/singer'
import { linesOf, newDraft, problemOf, retakeOf } from '../utils/songChange'
import type { ChangeAction, ChangeDraft, ChangeSource } from '../utils/songChange'
import { useFeaturesStore } from './features'
import { useGenQueueStore } from './genQueue'
import { useStudioStore } from './studio'

/** The song the window is opened on, as a take's row or the library knows it. */
export interface ChangeSong {
  trackId: number
  /** The track's title as it is saved: the new take gets it too. */
  title: string
  /** What the page calls the song, and the take's number in it (none from the library). */
  name: string
  n: number | null
  origin: TrackOrigin
  durationSec: number | null
  hasNotes: boolean
  lyrics: string
  caption: string
  params: Record<string, unknown>
}

/** edit: what to change; prepare: a track to be listened to first; making: the new take on its way; compare: it is
 *  ready, next to the original; remix: only why there is none here. */
export type ChangeView = 'edit' | 'prepare' | 'making' | 'compare' | 'remix'

/** The part came from the check of the words: 'place' and lines are marked; 'loose': the place is not exact; 'shifted': the
 *  very beginning cannot be replaced, so it starts later; 'lines': only the lines are known. */
export type ChangeMark = 'place' | 'loose' | 'shifted' | 'lines'

/** One version in the comparison. */
export interface ChangeVersion { id: number; src: string; durationSec: number | null; params: Record<string, unknown>; title: string }
const versionOf = (x: SavedTrack): ChangeVersion => ({ id: x.id, src: x.audio_url || trackAudioUrl(x.id), durationSec: x.duration_ms ? x.duration_ms / 1000 : null, params: x.params ?? {}, title: x.title })

const POLL_MS = 1000
/** Polls in a row without an answer before the preparation is taken for lost. */
const MAX_FAILS = 15
export const PREP_LOST = 'lost'
const sleep = (ms: number): Promise<void> => new Promise((r) => setTimeout(r, ms))
const textOf = (e: unknown): string => (e instanceof Error ? e.message : String(e))
/** Bumped by every opening: what an older one still waits for is dropped. */
let turn = 0
/** Bumped by every preparation and every cancel. */
let run = 0

/** The job of a change: one entry of POST /api/jobs. The words and the style are the new take's; what the engine is asked
 *  is inside `retake`. */
export function changeJob(d: ChangeDraft, src: ChangeSource, song: Pick<ChangeSong, 'title' | 'params'>): JobBatchEntry {
  const retake = retakeOf(d, src)
  const caption = retake.caption ?? src.caption
  const lyrics = retake.lyrics ?? src.lyrics
  const { track_id: _id, caption: _c, lyrics: _l, ...cut } = retake
  // the engine keeps the take's singer: said on the new take's row while it is made too
  const singer = singerFromParams(song.params)
  return {
    request: { caption, lyrics, retake, ...(d.seed != null ? { seed: d.seed } : {}) },
    // a cut comes out the same every time
    takes: d.action === 'cut' ? 1 : d.takes,
    save: {
      title: song.title, lyrics, style: caption,
      params: {
        caption, retake_of: src.trackId, retake: cut, ...(d.seed != null ? { seed: d.seed } : {}),
        ...(singer ? { voice: JSON.parse(JSON.stringify(song.params.voice)) as unknown, ...(singer.title ? { voice_title: singer.title } : {}) } : {}),
      },
    },
  }
}

/**
 * «Change the song»: one window (views/ace-music/SongChangeDialog.vue) for everything ACE Music does with a finished song.
 * It is opened from a take's menu and from the library; the result is always a new take. What is being made, and the
 * preparation of a track ACE Music did not make, go on with the window closed.
 */
export const useSongChangeStore = defineStore('songChange', {
  state: () => ({
    open: false,
    view: 'edit' as ChangeView,
    song: null as ChangeSong | null,
    /** The text the engine has for the song, and its length (the audio's own once it is read). */
    source: null as ChangeSource | null,
    draft: newDraft(),
    /** ACE Music made it: nothing has to be prepared. */
    own: true,
    prepared: true,
    /** What describes the track is only its title: the window offers to describe it. */
    undescribed: false,
    marked: null as ChangeMark | null,
    loading: false,
    sending: false,
    /** The backend's text of a refusal or a failed job. */
    error: '',
    jobId: null as number | null,
    /** Every job sent from here that is not over yet, also of a window closed or opened on another song. */
    waiting: [] as number[],
    /** Of these, the ones that sing badly heard lines again, with the language of the words: the new takes are checked too. */
    recheck: {} as Record<number, string>,
    /** The job as it was last seen: the queue's list may drop it. */
    job: null as ServerJob | null,
    versions: [] as ChangeVersion[],
    original: null as ChangeVersion | null,
    /** The original is not in the library any more. */
    originalGone: false,
    /** A track being prepared (one at a time; it goes on with the window closed). */
    prep: null as { trackId: number; id: string | null; status: EditPrepStatus; progress: number | null; error: string } | null,
    /** Words and descriptions typed for tracks that came without, by track: kept while the page is open. */
    texts: {} as Record<number, { caption: string; lyrics: string }>,
    /** Bumped by every new take made here: the library reads its list again. */
    madeSeq: 0,
  }),
  getters: {
    preparing: (s): boolean => !!s.prep && s.prep.trackId === s.song?.trackId && !['ready', 'error', 'cancelled'].includes(s.prep.status),
    problem: (s) => (s.source ? problemOf(s.draft, s.source) : null),
  },
  actions: {
    /** `at`: where the song is being played, to start the passage there. `from`, `to`, `lines` (0-based, the first and the
     *  last one): the part is known already (the check of the words); `marked` says how well. */
    async openFor(song: ChangeSong, opts: { action?: ChangeAction; at?: number | null; from?: number; to?: number; lines?: [number, number]; marked?: ChangeMark } = {}) {
      const me = ++turn
      void useFeaturesStore().refresh()
      const own = song.origin === 'ace_music' && !!song.params.session_id
      const src: ChangeSource = { trackId: song.trackId, caption: song.caption, lyrics: song.lyrics, duration: song.durationSec ?? 0 }
      Object.assign(this, { open: true, view: 'edit', song, source: src, own, prepared: own, undescribed: false, marked: opts.marked ?? null, loading: true, sending: false, error: '', jobId: null, job: null, versions: [], original: null, originalGone: false })
      this.draft = newDraft({ at: opts.at, duration: src.duration, lyrics: src.lyrics })
      if (opts.action) this.draft.action = opts.action
      if (opts.from != null && opts.to != null) Object.assign(this.draft, { from: opts.from, to: opts.to })
      if (opts.lines) this.draft.lines = opts.lines
      try {
        const known = await editApi.editTrack(song.trackId)
        if (me !== turn) return
        this.own = known.engine_song
        this.prepared = known.prepared
        this.undescribed = !known.engine_song && !['caption', 'style', 'prompt'].some((k) => typeof song.params[k] === 'string' && (song.params[k] as string).trim())
        Object.assign(this.source!, { caption: known.caption, lyrics: known.lyrics })
        const typed = this.texts[song.trackId]
        this.draft.lyrics = typed?.lyrics || known.lyrics
        this.draft.caption = typed?.caption ?? ''
        // the lines were counted in the lyrics the page knows: in other ones they are other lines
        if (opts.lines && linesOf(this.draft.lyrics).join('\n') !== linesOf(song.lyrics).join('\n')) { this.draft.lines = null; this.marked = null }
      } catch (e) {
        // an older backend: what the page knows of the track is used
        if (me !== turn) return
        if (e instanceof ApiError && e.status === 404) this.error = e.message
      } finally {
        if (me === turn) this.loading = false
      }
      // (with the part marked already there is something to see first: the song is prepared together with the new take)
      if (this.view === 'edit' && !this.prepared && !opts.marked) this.view = 'prepare'
    },
    /** "Remix" where it cannot be done: why. */
    whyNoRemix(song: ChangeSong) {
      turn++
      Object.assign(this, { open: true, view: 'remix', song, source: null, loading: false, error: '' })
    },
    close() {
      this.open = false
      this._keepText()
    },
    /** The audio's own length: an uploaded file has none in the library. */
    setDuration(sec: number) {
      if (!this.source || !(sec > 0) || Math.abs(sec - this.source.duration) < 0.005) return
      const first = !this.source.duration
      this.source.duration = sec
      // (a part that came with the song stays where it is)
      if (first && !(this.marked && this.marked !== 'lines')) {
        const { from, to } = newDraft({ duration: sec })
        Object.assign(this.draft, { from, to })
      } else if (this.draft.to > sec) {
        this.draft.to = sec
        this.draft.from = Math.min(this.draft.from, sec)
      }
    },
    /** Text typed for a track that came without is offered again the next time. */
    _keepText() {
      if (!this.source || this.own) return
      const { caption, lyrics } = this.draft
      if (caption.trim() || lyrics.trim() !== this.source.lyrics.trim()) this.texts[this.source.trackId] = { caption, lyrics }
    },
    /** Another text of the whole song: the ticked lines were of the old one. */
    setLyrics(text: string) {
      if (text === this.draft.lyrics) return
      Object.assign(this.draft, { lyrics: text, lines: null, edits: {}, after: null, afterLine: null, endLine: null, endWords: '' })
    },

    // ---- a track ACE Music did not make ----
    async prepare() {
      const trackId = this.song?.trackId
      if (trackId == null || (this.prep && !['ready', 'error', 'cancelled'].includes(this.prep.status))) return
      this._keepText()
      const me = ++run
      this.prep = { trackId, id: null, status: 'starting', progress: null, error: '' }
      const fail = (text: string): void => { if (this.prep) Object.assign(this.prep, { status: 'error', error: text }) }
      try {
        let prep: EditPrep = await editApi.startEditPrep(trackId)
        if (me !== run) { void editApi.cancelEditPrep(prep.id).catch(() => undefined); return }
        this.prep.id = prep.id
        let fails = 0
        for (;;) {
          Object.assign(this.prep, { status: prep.status, progress: prep.progress, error: prep.error ?? '' })
          if (prep.status === 'ready' || prep.status === 'error' || prep.status === 'cancelled') break
          await sleep(POLL_MS)
          if (me !== run) return
          try {
            prep = await editApi.editPrep(prep.id)
            fails = 0
          } catch (e) {
            if ((e instanceof ApiError && e.status === 404) || ++fails >= MAX_FAILS) throw new Error(PREP_LOST, { cause: e })
          }
          if (me !== run) return
        }
        if (prep.status === 'ready' && this.song?.trackId === trackId) {
          this.prepared = true
          if (this.view === 'prepare') this.view = 'edit'
        }
      } catch (e) {
        if (me === run) fail(textOf(e))
      }
    },
    /** The engine cannot stop once it listens to the track: only what comes before that is stopped. */
    async cancelPrepare() {
      const id = this.prep?.id
      run++
      this.prep = null
      if (id) await editApi.cancelEditPrep(id).catch(() => undefined)
    },

    // ---- the change ----
    async submit() {
      if (!this.song || !this.source || this.sending || this.problem) return
      const me = turn
      this.error = ''
      this.sending = true
      this._keepText()
      try {
        const [job] = await useGenQueueStore().submit('ace_music', [changeJob(this.draft, this.source, this.song)])
        if (job) this.waiting.push(job.id)
        if (job && this.marked) this.recheck[job.id] = useStudioStore().languageOf(this.song.params, this.source.lyrics) ?? ''
        if (me !== turn) return
        this.job = job ?? null
        this.jobId = job?.id ?? null
        this.view = 'making'
      } catch (e) {
        if (me === turn) this.error = textOf(e)
      } finally {
        if (me === turn) this.sending = false
      }
    },
    /** The queue's list changed: where the job of this window is now. */
    async follow(jobs: ServerJob[]) {
      for (const j of jobs) {
        if (!this.waiting.includes(j.id) || j.status === 'queued' || j.status === 'running') continue
        this.waiting = this.waiting.filter((id) => id !== j.id)
        if (j.tracks.length) this.madeSeq++
        const language = this.recheck[j.id]
        delete this.recheck[j.id]
        // one after another: the backend does one at a time
        if (language != null) void (async () => { for (const x of j.tracks) await useStudioStore().start('words', { track_id: x.id, ...(language ? { language } : {}) }) })()
      }
      if (this.jobId == null || this.view !== 'making') return
      const job = jobs.find((j) => j.id === this.jobId)
      if (!job) return
      this.job = job
      if (job.status === 'queued' || job.status === 'running') return
      this.jobId = null
      if (job.tracks.length) {
        this.versions = job.tracks.map(versionOf)
        await this._findOriginal(this.song?.trackId ?? null)
        if (this.open) this.view = 'compare'
      } else {
        this.error = job.error ?? ''
        this.view = 'edit'
      }
    },
    async stopMaking() {
      if (this.jobId != null) await useGenQueueStore().cancel(this.jobId)
    },
    /** "Compare with the original" on a take that was changed from another one. */
    async openCompare(song: ChangeSong) {
      const me = ++turn
      const from = song.params.retake_of
      Object.assign(this, {
        open: true, view: 'compare', song, source: null, own: true, prepared: true, loading: true, error: '', jobId: null, job: null, original: null, originalGone: false,
        versions: [{ id: song.trackId, src: trackAudioUrl(song.trackId), durationSec: song.durationSec, params: song.params, title: song.title }],
      })
      await this._findOriginal(typeof from === 'number' ? from : null, me)
      if (me === turn) this.loading = false
    },
    async _findOriginal(id: number | null, me = turn) {
      let found: SavedTrack | undefined
      try {
        found = id == null ? undefined : (await listTracks()).find((x) => x.id === id)
      } catch (e) {
        if (me === turn) this.error = textOf(e)
        return
      }
      if (me !== turn) return
      this.original = found ? versionOf(found) : null
      this.originalGone = !found
    },
    /** "Once more": the same song, with what was chosen before (or a new choice, after a comparison opened by itself). */
    async again() {
      if (this.source && this.song) {
        Object.assign(this, { view: 'edit', error: '', versions: [], original: null })
        return
      }
      const o = this.original
      const all = o ? await listTracks().catch(() => [] as SavedTrack[]) : []
      const trk = all.find((x) => x.id === o?.id)
      if (trk) await this.openFor(songOf(trk))
    },
  },
})

/** A track of the library as the window takes it. */
export function songOf(x: SavedTrack, name = x.title): ChangeSong {
  const p = x.params ?? {}
  return {
    trackId: x.id, title: x.title, name, n: null, origin: x.model, durationSec: x.duration_ms ? x.duration_ms / 1000 : null, hasNotes: !!x.abc_url,
    lyrics: x.lyrics || '', caption: String(p.caption || p.style || p.prompt || x.title), params: p,
  }
}

if (import.meta.hot) {
  import.meta.hot.accept(acceptHMRUpdate(useSongChangeStore, import.meta.hot))
}
