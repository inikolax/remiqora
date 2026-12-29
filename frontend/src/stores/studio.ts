import { acceptHMRUpdate, defineStore } from 'pinia'
import * as api from '../api/aceMusicStudio'
import type { StudioInfo, StudioKind, StudioModel, StudioPrep, StudioRequest, StudioStatus, TrackSplit, TrackWords } from '../api/aceMusicStudio'
import { ApiError } from '../api/http'
import { listTracks } from '../api/tracks'
import type { SavedTrack } from '../api/tracks'
import { isOver, troubleOf, voiceChangeOf, wordCounts, wordsLanguage } from '../utils/studio'
import type { StudioTrouble } from '../utils/studio'
import { useEnginesStore } from './engines'
import { useFeaturesStore } from './features'

/** One piece of work on one song: its models being downloaded, then the task itself, then how it ended. */
export interface StudioTask {
  kind: StudioKind
  trackId: number
  /** null while the models are downloaded and while the request is on its way. */
  id: string | null
  status: 'downloading' | StudioStatus
  progress: number | null
  /** The text of a failure, 'lost' when the backend forgot the task; what it means, when it is known. */
  error: string
  trouble: StudioTrouble | null
  /** It failed while the models were downloaded. */
  downloadFailed: boolean
  newTrackId: number | null
  /** What was asked, to try the same again; null for a task picked up after the page was loaded. */
  request: StudioRequest | null
  models: string[]
  /** Bytes of the models being downloaded. */
  got: number
  total: number
}

const POLL_MS = 1000
/** Polls in a row without an answer before a task is taken for lost. */
const MAX_FAILS = 15
const sleep = (ms: number): Promise<void> => new Promise((r) => setTimeout(r, ms))
const textOf = (e: unknown): string => (e instanceof Error ? e.message : String(e))
const keyOf = (kind: StudioKind, trackId: number): string => `${kind}:${trackId}`
/** The run of each task: a loop of an older one stops at its next check. */
const runs = new Map<string, number>()
let resumed = false

/**
 * ACE Music's tools for finished songs: another voice, the check of the words, a separation. The work goes on with the
 * window or the panel closed and the page left, so it lives here, a task for each song; after a reload the backend says
 * what is still going. What was found (the words, the separations) is kept beside it.
 */
export const useStudioStore = defineStore('studio', {
  state: () => ({
    info: null as StudioInfo | null,
    tasks: {} as Record<string, StudioTask>,
    /** The words of a track; null: it was not checked. */
    words: {} as Record<number, TrackWords | null>,
    /** What the marks on the takes say, from the list of tracks and from every check made here. */
    counts: {} as Record<number, { bad: number; total: number }>,
    splits: {} as Record<number, TrackSplit[]>,
    /** Songs whose voice was changed: the engines' own lists do not have them. */
    voiced: [] as SavedTrack[],
    /** Bumped by every new track made here: the library reads its list again. */
    madeSeq: 0,
  }),
  getters: {
    taskOf: (s) => (kind: StudioKind, trackId: number | null | undefined): StudioTask | null => (trackId == null ? null : s.tasks[keyOf(kind, trackId)] ?? null),
    going(): (kind: StudioKind, trackId: number | null | undefined) => boolean {
      return (kind, trackId) => { const x = this.taskOf(kind, trackId); return !!x && (x.status === 'downloading' || !isOver(x.status)) }
    },
    /** Another task of these is at work: the backend does one at a time. */
    busyWithOther: (s) => (kind: StudioKind, trackId: number | null | undefined): boolean =>
      Object.values(s.tasks).some((x) => !(x.kind === kind && x.trackId === trackId) && (x.status === 'downloading' || !isOver(x.status))),
  },
  actions: {
    async loadInfo() {
      try {
        this.info = await api.getStudio()
      } catch {
        // an older backend: there is nothing to offer, the features say so
      }
    },
    /** The language of a song's words as the backend names it; null: it has to be heard. */
    languageOf(params: Record<string, unknown>, lyrics: string): string | null {
      return wordsLanguage(params, lyrics, this.info?.languages ?? {})
    },
    /** The models can be downloaded right here; else the Models page is all there is. */
    canDownload: (models: Pick<StudioModel, 'part'>[]): boolean => models.every((m) => !!m.part),
    /** `models`: what is to be downloaded first; the task then starts by itself. */
    async start(kind: StudioKind, request: StudioRequest, models: { id: string; bytes: number }[] = []) {
      const trackId = request.track_id
      if (this.going(kind, trackId)) return
      const key = keyOf(kind, trackId)
      const me = (runs.get(key) ?? 0) + 1
      runs.set(key, me)
      this.tasks[key] = {
        kind, trackId, id: null, status: models.length ? 'downloading' : 'starting', progress: null, error: '', trouble: null, downloadFailed: false, newTrackId: null, request,
        models: models.map((m) => m.id), got: 0, total: models.reduce((n, m) => n + m.bytes, 0),
      }
      const mine = (): boolean => runs.get(key) === me
      try {
        if (models.length) {
          await this._download(key, models, mine)
          if (!mine()) return
          this.tasks[key].status = 'starting'
        }
        const prep = await api.startStudio(kind, request)
        // stopped while the request was on its way
        if (!mine()) { void api.cancelStudio(kind, prep.id).catch(() => undefined); return }
        await this._follow(key, prep, mine)
      } catch (e) {
        if (mine()) this._fail(key, e)
      }
    },
    _fail(key: string, e: unknown) {
      const task = this.tasks[key]
      const error = textOf(e)
      Object.assign(task, { downloadFailed: task.status === 'downloading', status: 'error', progress: null, error, trouble: troubleOf(error, e instanceof ApiError ? e.code : null) })
      // the reason may be that the engine or a model is gone
      void useFeaturesStore().refresh()
    },
    /** One model after another, as the Models page downloads them; one downloaded there already counts. */
    async _download(key: string, models: { id: string; bytes: number }[], mine: () => boolean) {
      const engines = useEnginesStore()
      const task = this.tasks[key]
      const now = (id: string) => this.info?.models.find((m) => m.id === id)
      let before = 0
      for (const m of models) {
        if (!engines.state) await engines.load().catch(() => undefined)
        // another part on its way there goes first
        while (mine() && engines.state?.downloading && engines.state.downloading !== now(m.id)?.part) { await sleep(POLL_MS); await engines.load() }
        await this.loadInfo()
        if (!mine()) return
        const model = now(m.id)
        if (!model?.part) throw new Error(m.id)
        if (!model.installed && model.download?.status !== 'running') await engines.download(model.part)
        for (;;) {
          await this.loadInfo()
          if (!mine()) return
          const x = now(m.id)
          if (!x || x.installed) break
          if (x.download?.status === 'failed' || x.download?.status === 'cancelled') throw new Error(x.download.error || x.download.status)
          task.got = before + (x.download?.done ?? 0)
          await sleep(POLL_MS)
        }
        before += m.bytes
        task.got = before
      }
      await useFeaturesStore().refresh()
    },
    async _follow(key: string, first: StudioPrep, mine: () => boolean) {
      const task = this.tasks[key]
      let prep = first
      task.id = prep.id
      let fails = 0
      for (;;) {
        Object.assign(task, { status: prep.status, progress: prep.progress })
        if (isOver(prep.status)) break
        await sleep(POLL_MS)
        if (!mine()) return
        try {
          prep = await api.studioPrep(task.kind, prep.id)
          fails = 0
        } catch (e) {
          // 404: the backend was restarted and forgot it
          if ((e instanceof ApiError && e.status === 404) || ++fails >= MAX_FAILS) throw new Error('lost', { cause: e })
        }
        if (!mine()) return
      }
      if (prep.status === 'error') { this._fail(key, new ApiError(prep.error || 'lost', 0, prep.code ?? null)); return }
      if (prep.status !== 'ready') return
      if (task.kind === 'words') await this.loadWords(task.trackId, true)
      else if (task.kind === 'split') await this.loadSplits(task.trackId)
      else {
        task.newTrackId = prep.new_track_id ?? null
        await this.loadTracks()
        this.madeSeq++
      }
    },
    async stop(kind: StudioKind, trackId: number) {
      const key = keyOf(kind, trackId)
      const task = this.tasks[key]
      if (!task || !this.going(kind, trackId)) return
      runs.set(key, (runs.get(key) ?? 0) + 1)
      const { id, status, models } = task
      Object.assign(task, { status: 'cancelled', progress: null })
      if (status === 'downloading') {
        const engines = useEnginesStore()
        const part = this.info?.models.find((m) => models.includes(m.id) && m.download?.status === 'running')?.part
        if (part) await engines.cancel(part).catch(() => undefined)
      } else if (id) await api.cancelStudio(kind, id).catch(() => undefined)
    },
    /** What was said of the last task is read: the panel is back at its choice. */
    clear(kind: StudioKind, trackId: number) {
      if (!this.going(kind, trackId)) delete this.tasks[keyOf(kind, trackId)]
    },
    /** After the page was loaded: tasks still going on the backend are followed again. */
    async resume() {
      if (resumed) return
      resumed = true
      let jobs: api.ActivePrep[] = []
      try {
        jobs = await api.getActive()
      } catch {
        return // an older backend has no list
      }
      for (const j of jobs) {
        const kind = j.kind.replace('-', '_') as StudioKind
        // (the list has the ones that ended lately too)
        if (!['voice_change', 'words', 'split'].includes(kind) || isOver(j.status) || this.going(kind, j.track_id)) continue
        const key = keyOf(kind, j.track_id)
        const me = (runs.get(key) ?? 0) + 1
        runs.set(key, me)
        this.tasks[key] = { kind, trackId: j.track_id, id: j.id, status: j.status, progress: j.progress, error: '', trouble: null, downloadFailed: false, newTrackId: null, request: null, models: [], got: 0, total: 0 }
        const mine = (): boolean => runs.get(key) === me
        void this._follow(key, { ...j, error: null }, mine).catch((e: unknown) => { if (mine()) this._fail(key, e) })
      }
    },

    // ---- what was found ----
    async loadWords(trackId: number, fresh = false) {
      if (!fresh && this.words[trackId] !== undefined) return
      try {
        const found = await api.trackWords(trackId)
        this.words[trackId] = found
        this.counts[trackId] = wordCounts(found)
      } catch (e) {
        // 404: not checked yet
        if (e instanceof ApiError && e.status === 404) { this.words[trackId] = null; delete this.counts[trackId] } else if (fresh) throw e
      }
    },
    async loadSplits(trackId: number) {
      try {
        this.splits[trackId] = await api.trackSplits(trackId)
      } catch {
        // an older backend, or one restarting
        this.splits[trackId] ??= []
      }
    },
    async removeSplit(trackId: number, model: string) {
      await api.deleteSplit(trackId, model)
      await this.loadSplits(trackId)
    },
    /** Reads the marks and the songs with another voice out of the list of tracks. */
    noteTracks(tracks: SavedTrack[]) {
      this.voiced = tracks.filter((x) => !x.deleted_at && voiceChangeOf(x.params))
      for (const x of tracks) {
        if (x.words && typeof x.words.bad === 'number' && typeof x.words.total === 'number') this.counts[x.id] = { bad: x.words.bad, total: x.words.total }
        else if (x.words === null) delete this.counts[x.id]
      }
    },
    async loadTracks() {
      try {
        this.noteTracks(await listTracks())
      } catch {
        // the next reload has them
      }
    },
  },
})

if (import.meta.hot) {
  import.meta.hot.accept(acceptHMRUpdate(useStudioStore, import.meta.hot))
}
