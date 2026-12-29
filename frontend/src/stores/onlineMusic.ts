import { acceptHMRUpdate, defineStore } from 'pinia'
import { ApiError } from '../api/http'
import * as api from '../api/onlineMusic'
import type { OnlineInfo, OnlineJob, OnlineOrder } from '../api/onlineMusic'
import { isOnlineActive, surelyNotOrdered } from '../utils/onlineMusic'
import { useFeaturesStore } from './features'

const POLL_MS = 3000
let timer: ReturnType<typeof setTimeout> | null = null

/**
 * Songs made online with the user's own ACE Music API key. The key passes through saveKey() to the backend and is kept
 * nowhere here. Nothing that may cost money is ever repeated by itself: only the list of songs is read again.
 */
export const useOnlineMusicStore = defineStore('onlineMusic', {
  state: () => ({
    info: null as OnlineInfo | null,
    loadError: false,
    /** The order is on its way to the backend. */
    sending: false,
    /** An order whose fate is not known (the backend did not answer): said until the next one. */
    unsure: false,
    error: '',
    errorCode: null as string | null,
    /** Bumped by every new track: the library reads its list again. */
    madeSeq: 0,
  }),
  getters: {
    jobs: (s): OnlineJob[] => s.info?.jobs ?? [],
    /** Switched on and with a key: songs can be ordered. */
    ready: (s): boolean => !!s.info?.enabled && s.info.key_set,
    /** A song is being made on the service's servers now. */
    working(): boolean { return this.jobs.some((j) => isOnlineActive(j.status)) },
  },
  actions: {
    async load() {
      try {
        this._apply(await api.getOnline())
        this.loadError = false
      } catch {
        this.loadError = true
      }
      this._watch()
    },
    _apply(next: OnlineInfo) {
      const was = new Map(this.jobs.map((j) => [j.id, j.status]))
      const landed = next.jobs.some((j) => j.status === 'done' && was.has(j.id) && was.get(j.id) !== 'done')
      this.info = next
      if (landed) this.madeSeq++
    },
    /** Reads the list while a song is being made; the questions to the service are the backend's. */
    _watch() {
      if (timer || !this.working) return
      timer = setTimeout(() => { timer = null; void this.load() }, POLL_MS)
    },
    async setEnabled(on: boolean) {
      this._apply(await api.setOnlineEnabled(on))
      this._watch()
      await useFeaturesStore().refresh()
    },
    /** True when the service was asked and knows the key. */
    async saveKey(key: string): Promise<boolean> {
      const { checked } = await api.saveOnlineKey(key)
      await this.load()
      void useFeaturesStore().refresh()
      return checked
    },
    async deleteKey() {
      await api.deleteOnlineKey()
      await this.load()
      void useFeaturesStore().refresh()
    },
    /** Orders the songs, once. True when the backend took the order. */
    async order(body: OnlineOrder): Promise<boolean> {
      if (this.sending) return false
      this.sending = true
      this.unsure = false
      this.error = ''
      this.errorCode = null
      try {
        await api.orderSongs(body)
        return true
      } catch (e) {
        if (surelyNotOrdered(e)) this.error = (e as Error).message
        else this.unsure = true
        return false
      } finally {
        await this.load()
        this.sending = false
      }
    },
    async _act(call: Promise<unknown>) {
      this.error = ''
      this.errorCode = null
      try {
        await call
      } catch (e) {
        this.error = e instanceof Error ? e.message : String(e)
        this.errorCode = e instanceof ApiError ? e.code : null
      }
      await this.load()
    },
    stop(id: string) { return this._act(api.stopSong(id)) },
    resume(id: string) { return this._act(api.resumeSong(id)) },
    forget(id: string) { return this._act(api.forgetSong(id)) },
  },
})

if (import.meta.hot) {
  import.meta.hot.accept(acceptHMRUpdate(useOnlineMusicStore, import.meta.hot))
}
