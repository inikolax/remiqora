import { acceptHMRUpdate, defineStore } from 'pinia'
import * as voiceApi from '../api/aceMusicVoice'
import type { SavedStyle, SavedVoice, VoicePrep, VoicePrepStatus, VoiceRequest } from '../api/aceMusicVoice'
import { ApiError } from '../api/http'
import { CLIP_MAX_S } from '../utils/singer'
import type { AmSinger } from '../utils/singer'
import { roleBlock, styleEnd } from '../utils/aceMusicRefs'
import type { AmRole } from '../utils/aceMusicRefs'
import { useAceMusicStore } from './aceMusic'
import type { AmCoverSource } from './aceMusic'
import { useFeaturesStore } from './features'

/** The singer being chosen in the window: a track, the passage and its words. */
export interface SingerDraft {
  trackId: number
  title: string
  /** Where the passage starts, seconds; null: not chosen by hand, the engine picks it. */
  start: number | null
  /** A place offered on the waveform while nothing better is known (no recogniser: the words are typed from it). */
  guess: number
  words: string
  /** The start the words belong to: at another one they are not the words of the passage any more. */
  wordsAt: number | null
  /** The passage and the words as the engine made them (or as the chosen singer has them); null before the first time. */
  base: { start: number; end: number; lyrics: string } | null
  /** The engine picked this passage itself. */
  auto: boolean
}

/** The sound being chosen in the window: 20 s of a track. Nothing is prepared for it here (there is nothing to check): the
 *  take does it. */
export interface SoundDraft {
  trackId: number
  title: string
  /** Seconds; null: not chosen by hand, `guess` (the loudest place) is offered. */
  start: number | null
  guess: number
  stronger: boolean
}

export type PickStep = 'song' | 'sound' | 'clip'
/** A song picked in the window. */
export interface PickedSong { id: number; title: string; origin: AmCoverSource['origin'] }
const NO_ROLES = (): Record<AmRole, boolean> => ({ voice: false, sound: false, melody: false })

/** idle: nothing was prepared yet, or nothing changed; ready: prepared, its words wait to be checked. */
export type SingerPhase = 'idle' | 'preparing' | 'ready' | 'error'

const POLL_MS = 1000
/** Polls in a row without an answer before the preparation is taken for lost. */
const MAX_FAILS = 15
/** The error of a preparation the backend no longer knows (it was restarted), or that stopped answering. */
export const PREP_LOST = 'lost'

/** Bumped by every preparation and every cancel: a loop of an older one stops at its next check. */
let run = 0
/** A cancel on its way: the backend takes no new preparation before the old one has ended. */
let cancelling: Promise<unknown> = Promise.resolve()
/** What a cancelled or failed preparation goes back to. */
type Before = Pick<SingerDraft, 'start' | 'words' | 'wordsAt'>
let back: { fields: Before; phase: SingerPhase } | null = null
const fieldsOf = (d: SingerDraft): Before => ({ start: d.start, words: d.words, wordsAt: d.wordsAt })
const sleep = (ms: number): Promise<void> => new Promise((r) => setTimeout(r, ms))
const textOf = (e: unknown): string => (e instanceof Error ? e.message : String(e))

/**
 * The «Take from a song» window of the ACE Music form: the song and what is taken from it (its voice, its sound, its
 * melody), then the passage of the sound, then the passage of the voice with its words; and the preparation behind the
 * voice. The preparation goes on with the window closed and the page left; the form's row says when it is ready.
 * The singer chosen in the end is the form's own (stores/aceMusic `singer`).
 */
export const useSingerStore = defineStore('singer', {
  state: () => ({
    open: false,
    step: 'song' as PickStep,
    /** The first step is the form's «Voice» row: only whose voice. Else the sound and the melody are taken from a song. */
    voiceOnly: false,
    /** What is ticked for the song in the first step. */
    roles: NO_ROLES(),
    sound: null as SoundDraft | null,
    /** Taken once the sound's passage is chosen: the song's melody, and its voice (the next step). */
    after: null as { cover: PickedSong | null; voice: PickedSong | null } | null,
    draft: null as SingerDraft | null,
    phase: 'idle' as SingerPhase,
    prepId: null as string | null,
    status: 'starting' as VoicePrepStatus,
    progress: null as number | null,
    /** The words of this preparation are to be recognised (a step of the list). */
    recognises: false,
    /** The backend's text, or PREP_LOST. */
    error: '',
    voices: [] as SavedVoice[],
    styles: [] as SavedStyle[],
  }),
  getters: {
    asr: (): boolean => useFeaturesStore().features.ace_music_voice_asr === true,
    /** A singer is on its way: being prepared, waiting for its words to be checked, or failed. Create waits for it. */
    pending: (s): boolean => !!s.draft && s.phase !== 'idle',
    /** The start as it is on the waveform. */
    shownStart: (s): number => s.draft?.start ?? s.draft?.base?.start ?? s.draft?.guess ?? 0,
    /** Another start than the prepared one (or none prepared yet): the end and the words are not known. */
    moved(s): boolean {
      return !!s.draft && (!s.draft.base || this.shownStart !== s.draft.base.start)
    },
    /** The words belong to the passage shown. Without the recogniser they are the user's own at any start. */
    wordsHere(s): boolean {
      return !!s.draft && (!this.asr || s.draft.wordsAt === this.shownStart)
    },
    /** The words of the passage, as the field shows them ('' = not known yet). */
    words(s): string {
      return s.draft && this.wordsHere ? s.draft.words : ''
    },
    edited(s): boolean {
      return !!s.draft && this.wordsHere && s.draft.words.trim() !== (s.draft.base?.lyrics ?? '').trim()
    },
  },
  actions: {
    async loadVoices() {
      try {
        this.voices = await voiceApi.listVoices()
      } catch {
        // an older backend, or one restarting: no recent singers
      }
    },
    async loadStyles() {
      try {
        this.styles = await voiceApi.listStyles()
      } catch {
        // the same: no recent sounds
      }
    },
    /** The form's button: the songs, with one thing ticked already when it is being replaced. A singer on its way goes on. */
    openPicker(role?: AmRole) {
      this.open = true
      this._pick(role)
      void useFeaturesStore().refresh()
    },
    _pick(role?: AmRole) {
      this.sound = null
      this.after = null
      this.voiceOnly = role === 'voice'
      this.roles = { ...NO_ROLES(), ...(role ? { [role]: true } : {}) }
      if (this.pending) { this.step = 'song'; void this.loadVoices() } else this._toSongs()
      void this.loadStyles()
    },
    /** The row of a singer on its way: its passage and words. */
    openWindow() {
      if (!this.pending) { this.openPicker('voice'); return }
      this.open = true
      this.step = 'clip'
    },
    /** "Change" on the chosen sound. */
    openSound() {
      const s = useAceMusicStore().styleRef
      if (!s) { this.openPicker('sound'); return }
      this.open = true
      this.step = 'sound'
      this.after = null
      this.sound = { trackId: s.trackId, title: s.title, start: s.start, guess: s.start, stronger: s.stronger }
    },
    /** Why a thing cannot be taken now, for the song picked in the window (utils/aceMusicRefs). */
    blockOf(role: AmRole) {
      const am = useAceMusicStore()
      return roleBlock(role, { singer: !!am.singer, preparing: this.pending, cover: !!am.coverSource, remix: !!am.remixSource, picked: this.roles })
    },
    /** The first step's button: the sound's passage comes first (it is chosen at once), then the voice's. */
    async takeSong(song: PickedSong) {
      const want = (r: AmRole): boolean => this.roles[r] && !this.blockOf(r)
      const [voice, sound, melody] = [want('voice'), want('sound'), want('melody')]
      if (sound) {
        this.sound = { trackId: song.id, title: song.title, start: null, guess: 0, stronger: false }
        this.after = { cover: melody ? song : null, voice: voice ? song : null }
        this.step = 'sound'
        return
      }
      if (melody) this._cover(song)
      if (voice) await this.pickTrack(song)
      else if (melody) this.close()
    },
    _cover(song: PickedSong) {
      useAceMusicStore().takeCover({ trackId: song.id, title: song.title, origin: song.origin })
    },
    /** "Take this sound": `duration` of the song, as the passage ends with it at the latest. */
    async acceptSound(duration: number) {
      const s = this.sound
      if (!s) return
      const start = s.start ?? s.guess
      const { cover = null, voice = null } = this.after ?? {}
      this.sound = null
      this.after = null
      if (cover) this._cover(cover)
      useAceMusicStore().setStyleRef({ trackId: s.trackId, title: s.title, start, end: styleEnd(start, duration), stronger: s.stronger })
      if (voice) await this.pickTrack(voice)
      else this.close()
    },
    /** A sound prepared before. */
    useRecentStyle(v: SavedStyle) {
      useAceMusicStore().setStyleRef({ trackId: v.track_id, title: v.title, start: v.start, end: v.end, stronger: false })
      this.close()
    },
    async forgetStyle(id: number) {
      this.error = ''
      try {
        await voiceApi.deleteStyle(id)
        this.styles = this.styles.filter((v) => v.id !== id)
      } catch (e) {
        this.error = textOf(e)
      }
    },
    /** "Change" on the chosen singer: its passage and words. */
    openChosen() {
      const s = useAceMusicStore().singer
      this.open = true
      if (this.pending) { this.step = 'clip'; return }
      if (!s) { this.openPicker('voice'); return }
      this.phase = 'idle'
      this.error = ''
      this.step = 'clip'
      this.draft = { trackId: s.trackId, title: s.title, start: s.start, guess: s.start, words: s.lyrics, wordsAt: s.start, base: { start: s.start, end: s.end, lyrics: s.lyrics }, auto: false }
    },
    _toSongs() {
      this.draft = null
      this.phase = 'idle'
      this.error = ''
      this.step = 'song'
      void this.loadVoices()
    },
    /** The window goes; a singer on its way stays (the form's row leads back to it), changes not sent do not. */
    close() {
      this.open = false
      this.sound = null
      this.after = null
      if (!this.pending) { this.draft = null; this.error = '' }
    },
    /** A song is picked: its voice is prepared at once; without the recogniser the words are typed first. */
    async pickTrack(t: { id: number; title: string }) {
      this.error = ''
      this.phase = 'idle'
      this.step = 'clip'
      this.draft = { trackId: t.id, title: t.title, start: null, guess: 0, words: '', wordsAt: null, base: null, auto: false }
      if (this.asr) await this.prepare()
    },
    /** A singer prepared before: ready at once, its words were checked. */
    useRecent(v: SavedVoice) {
      useAceMusicStore().setSinger({ trackId: v.track_id, title: v.title, start: v.start, end: v.end, lyrics: v.lyrics })
      this.open = false
      this._done()
    },
    async forgetVoice(id: number) {
      this.error = ''
      try {
        await voiceApi.deleteVoice(id)
        this.voices = this.voices.filter((v) => v.id !== id)
      } catch (e) {
        this.error = textOf(e)
      }
    },
    setStart(sec: number) {
      if (this.draft) this.draft.start = sec
    },
    setWords(text: string) {
      if (!this.draft) return
      this.draft.words = text
      this.draft.wordsAt = this.shownStart
    },
    /** "Pick the place for me": the engine chooses the passage and the words are recognised there. */
    async pickPlace() {
      if (!this.draft) return
      const before = fieldsOf(this.draft)
      Object.assign(this.draft, { start: null, words: '', wordsAt: null })
      await this.prepare({ auto: true, before })
    },
    /** What is sent for the draft as it is: words typed by hand go with the start they were typed for; at another start
     *  the engine recognises them again. */
    requestOf(d: SingerDraft, auto = false): VoiceRequest {
      if (auto) return { track_id: d.trackId }
      const words = this.words.trim()
      const given = !!words && (this.edited || this.moved || !this.asr)
      // the start is said when the words are given: they are sung there
      const start = given ? this.shownStart : d.start
      return { track_id: d.trackId, ...(start != null ? { start } : {}), ...(given ? { lyrics: words } : {}) }
    },
    /** Prepares the draft on the engine. `accept`: the singer is taken as soon as it is ready (only the words were
     *  corrected, there is nothing new to check). */
    async prepare(opts: { accept?: boolean; auto?: boolean; before?: Before } = {}) {
      const d = this.draft
      if (!d || this.phase === 'preparing') return
      const me = ++run
      const before = opts.before ?? fieldsOf(d)
      back = { fields: before, phase: this.phase === 'ready' ? 'ready' : 'idle' }
      const req = this.requestOf(d, opts.auto)
      Object.assign(this, { phase: 'preparing', status: 'starting', progress: null, error: '', prepId: null, recognises: !req.lyrics })
      try {
        await cancelling
        if (me !== run) return
        let prep: VoicePrep = await voiceApi.startVoice(req)
        // cancelled while the request was on its way
        if (me !== run) { cancelling = voiceApi.cancelVoice(prep.id).catch(() => undefined); return }
        this.prepId = prep.id
        let fails = 0
        for (;;) {
          this.status = prep.status
          this.progress = prep.progress
          if (prep.status === 'ready' || prep.status === 'error' || prep.status === 'cancelled') break
          await sleep(POLL_MS)
          if (me !== run) return
          try {
            prep = await voiceApi.voicePrep(prep.id)
            fails = 0
          } catch (e) {
            // 404: the backend was restarted and forgot it
            if ((e instanceof ApiError && e.status === 404) || ++fails >= MAX_FAILS) throw new Error(PREP_LOST, { cause: e })
          }
          if (me !== run) return
        }
        if (prep.status !== 'ready' || prep.start == null || prep.end == null) throw new Error(prep.error || PREP_LOST)
        Object.assign(d, {
          start: prep.start, words: prep.lyrics ?? '', wordsAt: prep.start, auto: req.start == null,
          base: { start: prep.start, end: prep.end, lyrics: prep.lyrics ?? '' },
        })
        this.phase = 'ready'
        void this.loadVoices()
        if (opts.accept) this.accept()
      } catch (e) {
        if (me !== run) return
        Object.assign(d, before)
        this.error = textOf(e)
        this.phase = 'error'
      }
    },
    /** "Sing with this voice": the prepared singer goes into the form; corrected words are prepared first. (Another
     *  start is prepared on its own, `prepare`: its end and words are to be seen before they are taken.) */
    async accept() {
      const d = this.draft
      if (!d?.base || this.phase === 'preparing') return
      if (this.moved || this.edited) { await this.prepare({ accept: !this.moved }); return }
      useAceMusicStore().setSinger({ trackId: d.trackId, title: d.title, ...d.base })
      this._done()
    },
    _done() {
      // (the window may be at another song by now)
      if (this.step === 'clip') this.open = false
      this.draft = null
      this.phase = 'idle'
      this.error = ''
    },
    _stopPreparing() {
      run++
      const id = this.prepId
      this.prepId = null
      if (this.phase === 'preparing' && id) cancelling = voiceApi.cancelVoice(id).catch(() => undefined)
    },
    /** "Cancel" of a preparation: back to the passage as it was, or to the songs when there was none yet. */
    cancelPreparing() {
      if (this.phase !== 'preparing') return
      this._stopPreparing()
      if (this.draft && (this.draft.base || !this.asr)) {
        if (back) Object.assign(this.draft, back.fields)
        this.phase = back?.phase ?? 'idle'
        return
      }
      this._toSongs()
    },
    /** The singer on its way is given up; the one chosen before (if any) stays. */
    discard() {
      this._stopPreparing()
      this._done()
    },
    /** "Another song" for the voice or the sound. */
    anotherSong() {
      const role: AmRole = this.step === 'sound' ? 'sound' : 'voice'
      if (role === 'voice') { this._stopPreparing(); this.phase = 'idle' }
      this._pick(role)
    },
    /** What a reused take brought without its song's title: looked up in the library. */
    async findTitles() {
      const am = useAceMusicStore()
      const nameless = (): (AmSinger | AmCoverSource | { trackId: number; title: string })[] =>
        [am.singer, am.styleRef, am.coverSource].filter((x) => x != null).filter((x) => !x.title)
      if (!nameless().length) return
      try {
        const { listTracks } = await import('../api/tracks')
        const names = new Map((await listTracks()).map((x) => [x.id, x.title]))
        for (const x of nameless()) x.title = names.get(x.trackId) ?? ''
      } catch { /* the row says "a song from the library" */ }
    },
  },
})

/** Where the passage ends on the waveform: as prepared, or as far as it may go from a start not prepared yet. */
export const clipEnd = (d: SingerDraft, start: number, moved: boolean, duration: number): number =>
  (!moved && d.base ? d.base.end : Math.min(duration || Infinity, start + CLIP_MAX_S))

if (import.meta.hot) {
  import.meta.hot.accept(acceptHMRUpdate(useSingerStore, import.meta.hot))
}
