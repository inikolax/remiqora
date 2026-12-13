import { acceptHMRUpdate, defineStore } from 'pinia'
import { getFeatures } from '../api/system'
import type { Features } from '../api/system'

/** A part the desktop installer lets a user leave out; the app asks for one by these ids. */
export type FeatureId = 'yue2' | 'demucs' | 'aceBase' | 'stableAudio' | 'aceMusic'

/** The desktop app's bridge (desktop/src/preload.js); absent in a browser on a source install. */
interface DesktopBridge {
  addFeatures?: (ids: string[]) => Promise<void>
  /** What the desktop app installed; `aceMusicOffered` is false where its installer has no ACE Music (Linux, Intel Macs). */
  installed?: () => Promise<{ aceMusicOffered?: boolean } | null | undefined>
}
const bridge = (): DesktopBridge | undefined => (window as unknown as { remiqora?: DesktopBridge }).remiqora
/** The app was asked whether it offers ACE Music: its answer does not change while it runs. */
let offerAsked = false

/**
 * What is installed. Until the first answer everything counts as installed, so nothing flickers to
 * "not installed" on load; an older backend without the endpoint also leaves everything on.
 */
export const useFeaturesStore = defineStore('features', {
  state: () => ({
    features: {
      ace_step: true, yue2: true, yue2_precisions: ['q8_0', 'q4_0', 'bf16'], yue2_instrumental: true, demucs: true, ace_base: true, ace_xl: true,
      stable_audio: true, stable_audio_env: true, stable_audio_models: ['medium', 'small-music', 'small-sfx', 'medium-base', 'small-music-base', 'small-sfx-base'],
    } as Features,
    loaded: false,
    /** The desktop app offers ACE Music on this system; false until it says so (an older app has no ACE Music). */
    aceMusicOffered: false,
  }),
  getters: {
    has: (s) => (id: FeatureId): boolean => {
      switch (id) {
        case 'yue2': return s.features.yue2
        case 'demucs': return s.features.demucs
        case 'aceBase': return s.features.ace_base
        case 'stableAudio': return s.features.stable_audio
        case 'aceMusic': return s.features.ace_music ?? true
      }
    },
    /** The desktop app; a source install (a browser, no bridge) runs the setup scripts instead. */
    desktop: (): boolean => typeof bridge()?.addFeatures === 'function',
    /** The desktop app can download this missing part itself: ACE Music only where its installer offers it. */
    canInstall(s): (id: FeatureId) => boolean {
      return (id) => this.desktop && (id !== 'aceMusic' || s.aceMusicOffered)
    },
  },
  actions: {
    async refresh() {
      void this.checkOffered()
      try {
        this.features = await getFeatures()
        this.loaded = true
      } catch {
        // an older backend, or one restarting: keep what we have
      }
    },
    /** Asks the desktop app whether it offers ACE Music here, once. */
    async checkOffered() {
      if (offerAsked || typeof bridge()?.installed !== 'function') return
      offerAsked = true
      try {
        this.aceMusicOffered = (await bridge()?.installed?.())?.aceMusicOffered === true
      } catch {
        // the app did not answer: Install stays off for ACE Music until a later refresh asks again
        offerAsked = false
      }
    },
    /** Opens the desktop app's install screen with this part picked. */
    async install(id: FeatureId) {
      await bridge()?.addFeatures?.([id])
    },
  },
})

if (import.meta.hot) {
  import.meta.hot.accept(acceptHMRUpdate(useFeaturesStore, import.meta.hot))
}
