// Whether a newer Remiqora is out (backend/app/updates.py): the footer names it, General settings has the switch and
// the button. The backend asks GitHub at most once a day, so reading it often costs nothing.
import { acceptHMRUpdate, defineStore } from 'pinia'
import { checkAppUpdate, getAppUpdate, setAppUpdateEnabled, type AppUpdate } from '../api/system'

const EVERY_MS = 6 * 3600 * 1000
let timer: ReturnType<typeof setInterval> | undefined

export const useAppUpdateStore = defineStore('appUpdate', {
  state: () => ({
    /** null: not read yet, or an older backend without the check. */
    state: null as AppUpdate | null,
    checking: false,
    /** The backend itself did not answer the button or the switch. */
    failed: false,
  }),
  actions: {
    /** Read now, and again while the window stays open for days. */
    start() {
      void this.load()
      clearInterval(timer)
      timer = setInterval(() => void this.load(), EVERY_MS)
    },
    stop() {
      clearInterval(timer)
    },
    async load() {
      try {
        this.state = await getAppUpdate()
      } catch {
        // nothing to say: the check is not what the user came for
      }
    },
    async check() {
      if (this.checking) return
      this.checking = true
      this.failed = false
      try {
        this.state = await checkAppUpdate()
      } catch {
        this.failed = true
      } finally {
        this.checking = false
      }
    },
    async setEnabled(on: boolean) {
      this.failed = false
      try {
        this.state = await setAppUpdateEnabled(on)
        if (on) void this.load()
      } catch {
        this.failed = true
      }
    },
  },
})

if (import.meta.hot) {
  import.meta.hot.accept(acceptHMRUpdate(useAppUpdateStore, import.meta.hot))
}
