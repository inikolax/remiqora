import { nextTick } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRoute, useRouter } from 'vue-router'
import type { LocationQueryRaw } from 'vue-router'
import { normalizeNotesFrom, useScoreWorkspace } from '../stores/scoreWorkspace'
import type { NotesFrom } from '../stores/scoreWorkspace'
import { useYue2Store } from '../stores/yue2'
import { useAceMusicStore } from '../stores/aceMusic'
import type { TrackOrigin } from '../types'

/** The engines that sing to notes. */
export type SingEngine = 'yue2' | 'ace_music'

/** Notes to be sung (a take's, a library track's) with the words and the style they were sung with. */
export interface NotesSource {
  /** The take's row key, or `track:<id>`. */
  key: string
  abc: string
  lyrics: string
  style: string
  /** The song's name: a YuE2 take sung again keeps it, so it lands in the same song. */
  title: string
  /** What made it: the same engine also gets the take's own settings back (`settings`). */
  engine: TrackOrigin | null
  from: NotesFrom
  /** The take's number as its row shows it; none from the library. */
  n?: number | null
  settings?: Record<string, any> | null
}

/**
 * "Sing to these notes": the notes, the words and the style go into the chosen engine's form as ONE undoable insert
 * (the form's "Put back as it was" returns what was there), the notes are sung (the state both engines share) and say
 * where they came from, and Create shows that engine's form. Nothing is sent: the user fixes the notes or the style
 * and presses Create. Replaces "To the form", "Change the melody and sing again", "Same notes, another style" and
 * "Sing with ACE Music".
 */
export function useSingFromNotes() {
  const route = useRoute()
  const router = useRouter()
  const ws = useScoreWorkspace()
  const yue = useYue2Store()
  const am = useAceMusicStore()
  const { t } = useI18n()

  /**
   * `notesOnly` (the Editor's "Make a song from this melody"): only the notes go in, the form keeps its words, style
   * and settings; when Create already holds other notes the user is asked first (the form's undo returns them).
   * Returns false when the user said no.
   */
  async function sing(src: NotesSource, engine: SingEngine, opts: { notesOnly?: boolean } = {}): Promise<boolean> {
    if (!src.abc.trim()) return false
    if (opts.notesOnly) {
      const had = ws.formAbc.trim()
      if (had && had !== src.abc.trim() && !window.confirm(t('editor.clipMenu.replaceNotes'))) return false
    }
    const settings = opts.notesOnly ? {} : src.engine === engine && src.settings ? src.settings : {}
    const words = (k: string, v: string): Record<string, string> => (opts.notesOnly ? {} : { [k]: v })
    // as the form will keep it (the forms compare it to end the flow when other notes come)
    const fromKey = JSON.stringify(normalizeNotesFrom(src.from))
    const taken = { takeKey: src.key, n: src.n ?? null, title: src.title, fromKey }
    // a take's view steps aside: its notes are the form's now
    ws.closeCopy()
    if (engine === 'yue2') {
      am.endTaken()
      yue.cancelContinuing()
      yue.requestInsertParams({
        ...settings, ...words('lyrics', src.lyrics), ...words('style', src.style), instrumental: false,
        abc: src.abc, melodySource: 'notes', origin: 'own', from: src.from,
      }, { undoable: true, resing: !opts.notesOnly })
      // after the request (sync, before the form applies it): the form hands its undo snapshot to this flow
      // (an Editor sketch is no take: no "sung again" flow, the form's own undo puts the old notes back)
      if (!opts.notesOnly) yue.startResing(taken)
    } else {
      yue.endResing()
      am.coverSource = null
      am.requestInsert({ ...settings, ...words('caption', src.style), ...words('lyrics', src.lyrics), score: src.abc, melody: 'notes', from: src.from }, { undoable: true, taken: !opts.notesOnly })
      if (!opts.notesOnly) am.startTaken(taken)
    }
    try { localStorage.setItem('remiqora_create_engine', engine) } catch { /* private window */ }
    // Create on that engine (Notes stay open when they are: they show the form's notes, the taken ones now)
    if (route.name !== 'create' || route.query.engine !== engine) {
      const query: LocationQueryRaw = route.name === 'create' ? { ...route.query, engine } : { engine }
      delete query.ace
      await router.push({ name: 'create', query })
    }
    await nextTick()
    // the form takes the focus, as for a repeat: a keyboard or a screen reader lands where the notes went
    document.getElementById(`create-panel-${engine}`)?.focus({ preventScroll: window.matchMedia?.('(min-width: 1024px)').matches ?? false })
    return true
  }

  return { sing }
}
