import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import type { LocationQueryRaw } from 'vue-router'
import { useScoreWorkspace } from '../stores/scoreWorkspace'
import { useOrchestratorStore } from '../stores/orchestrator'
import { useFeaturesStore } from '../stores/features'
import { MODEL_FEATURE } from './useModelSwitch'
import type { ModelId } from '../types'

const CREATE_ENGINES: ModelId[] = ['yue2', 'ace_step', 'stable_audio', 'ace_music']
const isCreateEngine = (v: unknown): v is ModelId => CREATE_ENGINES.includes(v as ModelId)
/** The engines that sing to notes: both read and write the same ABC layout, so the workspace is shared. */
export const NOTES_ENGINES: ModelId[] = ['yue2', 'ace_music']
export const hasNotes = (id: ModelId): boolean => NOTES_ENGINES.includes(id)
const ENGINE_KEY = 'remiqora_create_engine'
function rememberedEngine(): ModelId | null {
  try { const v = localStorage.getItem(ENGINE_KEY); return isCreateEngine(v) ? v : null } catch { return null }
}
/** The first engine that is on this computer, in the rail's order. ACE-Step is always there, so the list never ends
 *  empty. Until the features are known everything counts as installed (the store's own rule): see `engineChosen`. */
function firstInstalledEngine(): ModelId {
  const features = useFeaturesStore()
  for (const id of CREATE_ENGINES) {
    const f = MODEL_FEATURE[id]
    const there = id === 'stable_audio' ? features.features.stable_audio_env : !f || features.has(f)
    if (there) return id
  }
  return 'ace_step'
}
/** Something already says which engine opens (the address, the one on the GPU, the last used): then the default, which
 *  needs the features, is not in play and nothing has to wait for them. */
export function engineChosen(queryEngine: unknown, activeModel: unknown): boolean {
  return isCreateEngine(queryEngine) || isCreateEngine(activeModel) || rememberedEngine() != null
}
/** Create's engine: the one in the address wins (links and the old addresses carry it); else the one on the GPU,
 *  else the last used (the cover maker on the GPU is no engine of that page: it falls through to the last used);
 *  else, for a first visit, the first installed one (YuE2 left out at install must not open a "not installed" card). */
export function createEngineOf(queryEngine: unknown, activeModel: unknown): ModelId {
  if (isCreateEngine(queryEngine)) return queryEngine
  return (isCreateEngine(activeModel) ? activeModel : null) ?? rememberedEngine() ?? firstInstalledEngine()
}

/**
 * The notes workspace in the address: `/create?engine=yue2&view=notes` (or `engine=ace_music`: the score is shared,
 * either engine sings it). Opening pushes a page of its own, so the browser's Back returns to the session; closing goes
 * back when that page is the one we came from.
 */
export function useNotesView() {
  const route = useRoute()
  const router = useRouter()
  const ws = useScoreWorkspace()
  const orchestrator = useOrchestratorStore()
  /** Create's engine now (the remembered one away from Create). */
  const engine = computed(() => createEngineOf(route.query.engine, orchestrator.activeModel))
  // `view=notes` with an engine that sings no notes on show is no open workspace
  const isOpen = computed(() => route.name === 'create' && route.query.view === 'notes' && hasNotes(engine.value))

  /** Opens the workspace on the form's score (a take's copy closes); `focus` shows those bars once it is up. `engine`:
   *  whose form sits beside it (by default the engine on show, YuE2 when that one has no notes). */
  function open(opts: { focus?: { from: number; to: number; line?: string } | null; keepCopy?: boolean; engine?: ModelId } = {}): Promise<unknown> {
    if (!opts.keepCopy) ws.closeCopy()
    if (opts.focus) ws.focus = opts.focus
    const target = opts.engine && hasNotes(opts.engine) ? opts.engine : hasNotes(engine.value) && route.name === 'create' ? engine.value : 'yue2'
    if (isOpen.value && engine.value === target) return Promise.resolve()
    try { localStorage.setItem(ENGINE_KEY, target) } catch { /* private window */ }
    const query: LocationQueryRaw = { ...route.query, engine: target, view: 'notes' }
    delete query.ace
    return router.push({ name: 'create', query })
  }

  function close(): Promise<unknown> {
    if (!isOpen.value) return Promise.resolve()
    ws.halt()
    ws.formDrawer = false
    // the page before is this one without the workspace: step back to it, so Forward could reopen it
    const back = (window.history.state as { back?: string } | null)?.back
    if (back) {
      const prev = router.resolve(back)
      // only when it is the same engine's page (a missing engine is the one remembered, i.e. this one)
      const sameEngine = prev.query.engine == null || prev.query.engine === route.query.engine
      if (prev.name === 'create' && prev.query.view !== 'notes' && sameEngine) { router.back(); return Promise.resolve() }
    }
    const query: LocationQueryRaw = { ...route.query }
    delete query.view
    return router.replace({ name: 'create', query })
  }

  const toggle = (): Promise<unknown> => (isOpen.value && ws.mode === 'form' ? close() : open())

  return { isOpen, engine, open, close, toggle }
}
