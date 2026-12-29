import { acceptHMRUpdate, defineStore } from 'pinia'
import { deleteLora, listLoras, uploadLora } from '../api/aceMusicLoras'
import type { AmLora, LoraKind } from '../api/aceMusicLoras'
import { ApiError } from '../api/http'
import { samePath } from '../utils/aceMusicRefs'

/** What the user said a LoRA is for, by its path, where its file does not say it. */
const KINDS_KEY = 'remiqora.loraKinds'
function readKinds(): Record<string, LoraKind> {
  try {
    const v: unknown = JSON.parse(localStorage.getItem(KINDS_KEY) || '{}')
    return v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).filter(([, k]) => k === 'dit' || k === 'lm')) as Record<string, LoraKind> : {}
  } catch {
    return {}
  }
}
let stopper: AbortController | null = null

/** The LoRA files of ACE Music. A file being copied goes on with its window closed. */
export const useAceMusicLorasStore = defineStore('aceMusicLoras', {
  state: () => ({
    loras: [] as AmLora[],
    folder: '',
    maxBytes: 2 * 1024 ** 3,
    loaded: false,
    /** The list could not be read. */
    failed: false,
    kinds: readKinds(),
    /** The file being copied; `share` 0..1. */
    adding: null as { name: string; share: number } | null,
  }),
  getters: {
    kindOf: (s) => (l: AmLora): LoraKind | null => l.kind ?? s.kinds[l.path] ?? null,
    /** The ones for a part of ACE Music, with those nobody knows the part of. */
    listFor(s): (kind: LoraKind) => AmLora[] {
      return (kind) => s.loras.filter((l) => (this.kindOf(l) ?? kind) === kind)
    },
    byPath: (s) => (path: string): AmLora | undefined => s.loras.find((l) => samePath(l.path, path)),
  },
  actions: {
    async load() {
      try {
        const got = await listLoras()
        Object.assign(this, { loras: got.loras, folder: got.folder, maxBytes: got.max_bytes, loaded: true, failed: false })
      } catch {
        this.failed = true
      }
    },
    /** Copies a file into the folder; null when it was stopped. A refusal is thrown. */
    async add(file: File, config: File | null, kind: LoraKind | null): Promise<AmLora | null> {
      if (this.adding) return null
      const mine = new AbortController()
      stopper = mine
      this.adding = { name: file.name, share: 0 }
      try {
        const lora = await uploadLora(file, config, { signal: mine.signal, onProgress: (share) => { if (this.adding) this.adding.share = share } })
        if (!lora.kind && kind) this._remember(lora.path, kind)
        await this.load()
        return this.byPath(lora.path) ?? lora
      } catch (e) {
        if (mine.signal.aborted) return null
        throw e
      } finally {
        this.adding = null
        stopper = null
      }
    },
    stopAdding() {
      stopper?.abort()
    },
    _remember(path: string, kind: LoraKind) {
      this.kinds = { ...this.kinds, [path]: kind }
      try { localStorage.setItem(KINDS_KEY, JSON.stringify(this.kinds)) } catch { /* not remembered */ }
    },
    /** Deletes a file of the folder for good. One that is gone already counts as deleted. */
    async remove(path: string) {
      try {
        await deleteLora(path)
      } catch (e) {
        if (!(e instanceof ApiError && e.status === 404)) throw e
      }
      await this.load()
    },
  },
})

if (import.meta.hot) {
  import.meta.hot.accept(acceptHMRUpdate(useAceMusicLorasStore, import.meta.hot))
}
