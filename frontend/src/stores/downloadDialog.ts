import { acceptHMRUpdate, defineStore } from 'pinia'
import type { TrackOrigin } from '../types'

/** What the window saves for one song. `words`: the lyrics with their times; `recipe`: the song's settings file. */
export type DownloadWhat = 'song' | 'vocals' | 'instrumental' | 'words' | 'recipe'

/** A song as the window needs it: a take's row, the library and the bulk bar can all give this. */
export interface DownloadTrack {
  id: number
  /** The name on screen: the window's heading and the file's name. */
  title: string
  origin: TrackOrigin
  /** For the sizes; null: not known (no size is said). */
  durationSec: number | null
}

/**
 * The download window (components/shared/DownloadDialog.vue), mounted once in App. `open(tracks, { what })`: one song
 * offers everything it has, with `what` ticked; several make a ZIP in the order given.
 */
export const useDownloadDialogStore = defineStore('downloadDialog', {
  state: () => ({
    isOpen: false,
    tracks: [] as DownloadTrack[],
    what: 'song' as DownloadWhat,
    /** Bumped by every opening: what an older one still waits for is dropped. */
    turn: 0,
  }),
  actions: {
    open(tracks: DownloadTrack[], opts: { what?: DownloadWhat } = {}) {
      if (!tracks.length) return
      this.tracks = tracks.map(({ id, title, origin, durationSec }) => ({ id, title, origin, durationSec }))
      this.what = opts.what ?? 'song'
      this.turn++
      this.isOpen = true
    },
    close() {
      this.isOpen = false
    },
  },
})

if (import.meta.hot) {
  import.meta.hot.accept(acceptHMRUpdate(useDownloadDialogStore, import.meta.hot))
}
