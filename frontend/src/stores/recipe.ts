import { toRaw, watch } from 'vue'
import { acceptHMRUpdate, defineStore } from 'pinia'
import { ApiError } from '../api/http'
import { listTracks } from '../api/tracks'
import type { SavedTrack } from '../api/tracks'
import { importRecipe } from '../api/trackFiles'
import { RECIPE_MAX_BYTES, isSongRef, matchLora, matchSong, matchVoice, passageIn, recipeProblem, recipeTake } from '../utils/recipe'
import type { Recipe, RecipePick, RecipeProblem } from '../utils/recipe'
import { useTakes } from '../composables/useTakes'
import { noteInsert } from '../views/create/insertNotes'
import type { ModelId } from '../types'
import { useAceMusicStore } from './aceMusic'
import { useAceMusicLorasStore } from './aceMusicLoras'
import { useAceStepStore } from './aceStep'
import { useFeaturesStore } from './features'
import { useSingerStore } from './singer'
import { useStableAudioStore } from './stableAudio'
import { CONTINUE_LENGTHS, useYue2Store } from './yue2'

/** Bumped by every file opened and by closing: the answer of an older one is dropped. */
let turn = 0
const asPick = (x: SavedTrack): NonNullable<RecipePick['song']> => ({ id: x.id, title: x.title, durationSec: x.duration_ms ? x.duration_ms / 1000 : null })

/**
 * «Settings from a file»: a song's settings file (Download, "Song settings") read back, what it names looked for on
 * this computer, and the form filled the way "Repeat with these settings" does it. Nothing is made by it.
 */
export const useRecipeStore = defineStore('recipe', {
  state: () => ({
    open: false,
    reading: false,
    fileName: '',
    recipe: null as Recipe | null,
    problem: null as RecipeProblem | null,
    /** The backend's text of a refusal. */
    said: '',
    songs: [] as SavedTrack[],
    /** What stands for each reference, by its place in the file. */
    picks: [] as (RecipePick | undefined)[],
  }),
  actions: {
    async openFile(file: File) {
      const me = ++turn
      Object.assign(this, { open: true, reading: true, fileName: file.name, recipe: null, problem: null, said: '', songs: [], picks: [] })
      void useFeaturesStore().refresh()
      try {
        if (file.size > RECIPE_MAX_BYTES) { this.problem = 'notRecipe'; return }
        const recipe = await importRecipe(file)
        if (me !== turn) return
        const loras = useAceMusicLorasStore()
        const singer = useSingerStore()
        const kinds = new Set(recipe.references.map((x) => x.kind))
        const [songs] = await Promise.all([
          recipe.references.length ? listTracks().catch(() => []) : [],
          kinds.has('singer') ? singer.loadVoices() : undefined,
          kinds.has('dit_lora') || kinds.has('lm_lora') ? loras.load() : undefined,
        ])
        if (me !== turn) return
        this.songs = songs
        this.picks = recipe.references.map((ref): RecipePick | undefined => {
          const lora = matchLora(ref, loras.loras.map((l) => ({ ...l, kind: loras.kindOf(l) })))
          if (lora) return { lora: { path: lora.path, name: lora.name } }
          const voice = ref.kind === 'singer' ? matchVoice(ref, singer.voices) : null
          const song = voice ? songs.find((x) => x.id === voice.track_id) : matchSong(ref, songs)
          return song ? this._songPick(ref.kind === 'singer', song, ref.start) : undefined
        })
        // several songs have the name, but one of them is already known to be meant by another reference
        recipe.references.forEach((ref, i) => {
          if (this.picks[i] || !isSongRef(ref.kind) || ref.kind === 'continue') return
          const twin = recipe.references.findIndex((x, j) => x.title === ref.title && !!this.picks[j]?.song)
          const song = songs.find((x) => x.id === this.picks[twin]?.song?.id)
          if (song) this.picks[i] = this._songPick(ref.kind === 'singer', song, ref.start)
        })
        this.recipe = recipe
      } catch (e) {
        if (me !== turn) return
        this.said = e instanceof ApiError ? e.message : ''
        this.problem = e instanceof ApiError ? recipeProblem(e.status, e.message) : 'failed'
      } finally {
        if (me === turn) this.reading = false
      }
    },
    /** A chosen song; for a singer, with its passage when it was prepared here before. */
    _songPick(singer: boolean, x: SavedTrack, start?: number): RecipePick {
      const v = singer ? matchVoice({ kind: 'singer', title: x.title, start }, useSingerStore().voices, x.id) : null
      return { song: asPick(x), ...(v ? { voice: { trackId: x.id, title: x.title, start: v.start, end: v.end, lyrics: v.lyrics } } : {}) }
    },
    async pickSong(i: number, trackId: number) {
      const ref = this.recipe?.references[i]
      if (!ref) return
      // a file added in the picker is a new song of the library
      if (!this.songs.some((x) => x.id === trackId)) this.songs = await listTracks().catch(() => this.songs)
      const song = this.songs.find((x) => x.id === trackId)
      if (song) this.picks[i] = this._songPick(ref.kind === 'singer', song, ref.start)
    },
    pickLora(i: number, lora: { path: string; name: string }) {
      this.picks[i] = { lora: { path: lora.path, name: lora.name } }
    },
    dropPick(i: number) {
      this.picks[i] = undefined
    },
    close() {
      turn++
      this.open = false
      this.reading = false
    },
    /** Puts the settings into the engine's form; the engine whose form it is, for the page to show it. */
    fill(): ModelId | null {
      const recipe = this.recipe
      if (!recipe) return null
      const picks = toRaw(this.picks)
      const store = { yue2: useYue2Store, ace_step: useAceStepStore, stable_audio: useStableAudioStore, ace_music: useAceMusicStore }[recipe.engine]()
      const { fileName } = this
      const before = toRaw(store.insertUndo)
      // the form takes the settings once it is on the page and leaves what it overwrote; a form that never came is let go
      const stop = watch(() => store.insertUndo, (snap) => {
        if (!snap || toRaw(snap) === before) return
        end()
        noteInsert(recipe.engine, toRaw(snap), { kind: 'file', name: fileName })
        this._after(recipe, picks)
      }, { flush: 'post' })
      const timer = setTimeout(() => stop(), 10_000)
      const end = (): void => { clearTimeout(timer); stop() }
      useTakes().reuse(recipeTake(recipe, picks))
      this.close()
      return recipe.engine
    },
    /** What a form's insert cannot carry: the song to continue, and a voice that has to be prepared first (its window
     *  opens at the passage; nothing is started). */
    _after(recipe: Recipe, picks: (RecipePick | undefined)[]) {
      recipe.references.forEach((ref, i) => {
        const pick = picks[i]
        if (!pick?.song) return
        if (ref.kind === 'continue') {
          const yue = useYue2Store()
          yue.startContinuing({ trackId: pick.song.id, title: pick.song.title, durationSec: pick.song.durationSec })
          const length = CONTINUE_LENGTHS.find((x) => x === ref.seconds)
          if (length) yue.continueSeconds = length
        } else if (ref.kind === 'singer' && !pick.voice) {
          const { start } = passageIn(ref, pick.song.durationSec)
          useSingerStore().$patch({
            open: true, step: 'clip', phase: 'idle', error: '', sound: null, after: null,
            draft: { trackId: pick.song.id, title: pick.song.title, start, guess: start, words: '', wordsAt: null, base: null, auto: false },
          })
        }
      })
    },
  },
})

if (import.meta.hot) {
  import.meta.hot.accept(acceptHMRUpdate(useRecipeStore, import.meta.hot))
}
