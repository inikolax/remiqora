import { computed, reactive, ref } from 'vue'
import type { ModelId } from '../types'

/**
 * "The lyrics unfold over the whole form": a form's lyrics take its whole column, the rest of the form steps aside
 * behind a thin summary row by Create. Kept in memory only, per engine (each form has its own), collapsed on load.
 * The page reads it too: the idea line above the form is hidden while the shown engine's lyrics are unfolded.
 *
 * Desktop only: under lg the form is one long page and unfolding means nothing. Going under lg folds everything
 * back, so a state left unfolded never surprises on the way up again.
 */
const LG = '(min-width: 1024px)'
const lgQuery = typeof window !== 'undefined' ? window.matchMedia?.(LG) : undefined
const lg = ref(!!lgQuery?.matches)
const state = reactive<Partial<Record<ModelId, boolean>>>({})
lgQuery?.addEventListener('change', (e) => {
  lg.value = e.matches
  if (!e.matches) for (const k of Object.keys(state) as ModelId[]) state[k] = false
})

/** The engine's lyrics are unfolded now (false under lg whatever was set). */
export function lyricsUnfolded(engine: ModelId): boolean {
  return lg.value && !!state[engine]
}

export function useLyricsUnfold(engine: ModelId) {
  /** Unfolded and on a desktop layout: what the form's template reads. */
  const unfolded = computed(() => lyricsUnfolded(engine))
  function toggle(): void {
    state[engine] = !unfolded.value
  }
  /** Back to the whole form: anything that brings a hidden field into view calls this first. */
  function fold(): void {
    state[engine] = false
  }
  return { unfolded, toggle, fold }
}
