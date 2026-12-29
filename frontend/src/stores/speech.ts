import { acceptHMRUpdate, defineStore } from 'pinia'
import * as api from '../api/speech'
import type { SpeechInfo, SpeechJob, SpeechRequest } from '../api/speech'
import { ApiError } from '../api/http'
import { deleteTrack, listTracks, trackAudioUrl } from '../api/tracks'
import type { SavedTrack } from '../api/tracks'
import { claimPlayback } from '../composables/audioPlayback'
import { isSpeechOver, speechTrouble } from '../utils/speech'
import type { SpeechTrouble } from '../utils/speech'
import { useFeaturesStore } from './features'

const POLL_MS = 700
/** Polls in a row without an answer before a job is taken for lost. */
const MAX_FAILS = 20
/** The job that only tries a voice, so its track is cleared away after a reload too. */
const SAMPLE_KEY = 'remiqora.speech.sample'
const sleep = (ms: number): Promise<void> => new Promise((r) => setTimeout(r, ms))
const textOf = (e: unknown): string => (e instanceof Error ? e.message : String(e))
function rememberSample(id: string | null): void {
  try { if (id) sessionStorage.setItem(SAMPLE_KEY, id); else sessionStorage.removeItem(SAMPLE_KEY) } catch { /* private window */ }
}
function rememberedSample(): string | null {
  try { return sessionStorage.getItem(SAMPLE_KEY) } catch { return null }
}
// one <audio> for the tried voices, outside the store: an element is not something to make reactive
let audio: HTMLAudioElement | null = null
/** The voices tried so far, by voice, language, speed and phrase: the same one is not made twice. */
const samples = new Map<string, string>()

/**
 * Text read aloud. The backend reads one text at a time, on the processor; the work goes on with the page left, so it is
 * followed here. Trying a voice is the same work on one sentence: its track is taken out of the library again.
 */
export const useSpeechStore = defineStore('speech', {
  state: () => ({
    info: null as SpeechInfo | null,
    loadError: false,
    job: null as SpeechJob | null,
    /** The job tries a voice (this voice), it is not the user's text. */
    trying: null as string | null,
    /** The request is on its way. */
    sending: false,
    trouble: null as SpeechTrouble | null,
    /** The voice being heard. */
    heard: null as string | null,
    tracks: [] as SavedTrack[],
    /** Bumped by every new track: the library reads its list again. */
    madeSeq: 0,
  }),
  getters: {
    going: (s): boolean => s.sending || (!!s.job && !isSpeechOver(s.job.status)),
  },
  actions: {
    async load() {
      try {
        this.info = await api.getSpeech()
        this.loadError = false
      } catch {
        this.loadError = true
        return
      }
      // a text asked for before a reload, or in another tab
      const job = this.info.job
      if (job && !this.going) {
        const sample = rememberedSample() === job.id
        this.trying = sample ? job.voice : null
        void this._follow(job).then(async (done) => {
          this.trying = null
          if (!done) return
          if (sample) return this._clear(done.track_id)
          this.madeSeq++
          await this.loadTracks()
        })
      }
      await this.loadTracks()
    },
    async loadTracks() {
      try {
        this.tracks = await listTracks('speech')
      } catch {
        // the next look has them
      }
    },
    /** Reads the text; its track lands in the library. */
    async read(request: SpeechRequest) {
      if (this.going) return
      this.trying = null
      const done = await this._run(request)
      if (!done) return
      this.madeSeq++
      await this.loadTracks()
    },
    /** Makes one sentence with the voice and plays it (at once when it was made before); a second press stops it. */
    async tryVoice(request: SpeechRequest) {
      if (this.heard) { this.hush(); return }
      const key = JSON.stringify([request.voice, request.language, request.speed, request.text])
      if (!samples.has(key)) {
        if (this.going) return
        this.trying = request.voice
        const done = await this._run(request, true)
        this.trying = null
        if (!done?.track_id) return
        try {
          const resp = await fetch(trackAudioUrl(done.track_id))
          if (!resp.ok) throw new Error(`HTTP ${resp.status}`)
          samples.set(key, URL.createObjectURL(await resp.blob()))
        } catch (e) {
          this.trouble = speechTrouble(textOf(e))
        } finally {
          await this._clear(done.track_id)
        }
      }
      const src = samples.get(key)
      if (src) this._play(src, request.voice)
    },
    _play(src: string, voice: string) {
      if (!audio) {
        audio = new Audio()
        for (const over of ['ended', 'pause', 'error']) audio.addEventListener(over, () => { this.heard = null })
      }
      audio.src = src
      claimPlayback(audio)
      this.heard = voice
      audio.play().catch(() => { this.heard = null })
    },
    hush() {
      audio?.pause()
      this.heard = null
    },
    /** A tried voice leaves nothing behind. */
    async _clear(trackId: number | null) {
      rememberSample(null)
      if (trackId != null) await deleteTrack(trackId, { permanent: true }).catch(() => undefined)
    },
    /** The finished job; null when it failed or was stopped (`trouble` and the job's status say which). */
    async _run(request: SpeechRequest, sample = false): Promise<SpeechJob | null> {
      this.trouble = null
      this.job = null
      this.sending = true
      try {
        const job = await api.startSpeech(request)
        if (sample) rememberSample(job.id)
        return await this._follow(job)
      } catch (e) {
        this.trouble = speechTrouble(textOf(e))
        // the model or the program may be gone, or another tab's text is being read
        void useFeaturesStore().refresh()
        try { this.info = await api.getSpeech() } catch { /* the refusal is said already */ }
        return null
      } finally {
        this.sending = false
      }
    },
    async _follow(first: SpeechJob): Promise<SpeechJob | null> {
      this.job = first
      this.sending = false
      let fails = 0
      while (this.job?.id === first.id && !isSpeechOver(this.job.status)) {
        await sleep(POLL_MS)
        try {
          this.job = await api.speechJob(first.id)
          fails = 0
        } catch (e) {
          // 404: the backend was restarted and forgot it
          if ((e instanceof ApiError && e.status === 404) || ++fails >= MAX_FAILS) {
            this.job = null
            this.trouble = speechTrouble('lost')
            return null
          }
        }
      }
      const last = this.job
      if (last?.status === 'failed') this.trouble = speechTrouble(last.error ?? '')
      return last?.status === 'done' ? last : null
    },
    async stop() {
      const id = this.job?.id
      if (!id) return
      try {
        const now = await api.cancelSpeech(id)
        if (this.job?.id === id) this.job = now
      } catch {
        // the poll says how it ended
      }
    },
  },
})

if (import.meta.hot) {
  import.meta.hot.accept(acceptHMRUpdate(useSpeechStore, import.meta.hot))
}
