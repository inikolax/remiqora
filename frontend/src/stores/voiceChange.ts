import { acceptHMRUpdate, defineStore } from 'pinia'
import type { VoiceChangeRequest } from '../api/aceMusicStudio'
import { listTracks } from '../api/tracks'
import type { SavedTrack } from '../api/tracks'
import { modelFor, voiceChangeOf } from '../utils/studio'
import type { VoicePick } from '../utils/studio'
import { useFeaturesStore } from './features'
import type { ChangeSong } from './songChange'
import { useStudioStore } from './studio'

/** pick: whose voice; record: the microphone; making: on its way; result: the new take next to the old one. */
export type VoiceView = 'pick' | 'record' | 'making' | 'result'

/** Bumped by every opening: what an older one still waits for is dropped. */
let turn = 0

/**
 * «Change the voice»: the same song sung by another voice (views/ace-music/VoiceDialog.vue). Opened from a take's menu and
 * from the library; the result is always a new take. The work is stores/studio's and goes on with the window closed.
 */
export const useVoiceChangeStore = defineStore('voiceChange', {
  state: () => ({
    open: false,
    view: 'pick' as VoiceView,
    song: null as ChangeSong | null,
    /** The song's length, read from the audio when the library does not have it. */
    duration: 0,
    picked: null as VoicePick | null,
    /** The passage of the voice chosen by hand; null: the loudest one with singing. */
    place: null as { from: number; to: number } | null,
    pitch: 0 as VoiceChangeRequest['pitch_shift'],
    model: null as string | null,
    result: null as SavedTrack | null,
    original: null as SavedTrack | null,
    /** The new take cannot be shown. */
    error: '',
  }),
  actions: {
    openFor(song: ChangeSong) {
      turn++
      const studio = useStudioStore()
      void useFeaturesStore().refresh()
      void studio.loadInfo()
      const going = studio.going('voice_change', song.trackId)
      // (a song tried again keeps what was chosen for it)
      if (this.song?.trackId !== song.trackId) Object.assign(this, { picked: null, place: null, pitch: 0 })
      Object.assign(this, { open: true, view: going ? 'making' : 'pick', song, duration: song.durationSec ?? 0, result: null, original: null, error: '' })
      if (!going) studio.clear('voice_change', song.trackId)
    },
    close() {
      turn++
      this.open = false
    },
    pick(voice: VoicePick | null) {
      this.picked = voice
      this.place = null
    },
    /** The body of the request: the passage only when it was chosen, the model only when it is not the usual one. */
    request(): VoiceChangeRequest | null {
      const { song, picked, place } = this
      if (!song || !picked) return null
      const model = modelFor(useStudioStore().info, 'voice_change', this.model)
      const [start, end] = place ? [place.from, place.to] : [picked.start, picked.end]
      return {
        track_id: song.trackId, pitch_shift: this.pitch, ...(model && !model.default ? { model: model.id } : {}),
        reference: { track_id: picked.trackId, ...(start != null && end != null ? { start, end } : {}) },
      }
    },
    /** The new take next to the one it was made of. */
    async showResult(newTrackId: number | null) {
      const me = turn
      try {
        const all = await listTracks()
        if (me !== turn) return
        const made = all.find((x) => x.id === newTrackId) ?? null
        const from = voiceChangeOf(made?.params)?.source ?? this.song?.trackId
        Object.assign(this, { result: made, original: all.find((x) => x.id === from) ?? null })
      } catch (e) {
        if (me !== turn) return
        this.error = e instanceof Error ? e.message : String(e)
      }
      this.view = 'result'
    },
    /** "Compare with the original" on a take that has another voice. */
    async openCompare(song: ChangeSong) {
      turn++
      Object.assign(this, { open: true, view: 'result', song, duration: song.durationSec ?? 0, result: null, original: null, error: '', picked: null, place: null })
      await this.showResult(song.trackId)
    },
  },
})

if (import.meta.hot) {
  import.meta.hot.accept(acceptHMRUpdate(useVoiceChangeStore, import.meta.hot))
}
