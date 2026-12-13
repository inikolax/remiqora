import { onBeforeUnmount, watch } from 'vue'
import { notesChange } from '../utils/notesDrift'
import type { NotesText } from '../utils/notesDrift'

/** How long the words and the style stay untouched before the change is judged: never in the middle of typing. */
export const NOTES_ASIDE_IDLE_MS = 1500

/**
 * The form's words AND style changed since its notes were last sung or confirmed (`base`): another song, so the notes
 * are set aside by themselves (`aside`, which the form makes undoable: "Sing to them"). Judged once the fields have
 * been still for a moment, and only while the notes are sung (`active`).
 */
export function useNotesAutoAside(o: { active: () => boolean; base: () => NotesText; now: () => NotesText; aside: () => void }): void {
  let timer: ReturnType<typeof setTimeout> | null = null
  const clear = (): void => { if (timer) { clearTimeout(timer); timer = null } }
  watch(() => [o.now().lyrics, o.now().style, o.active()] as const, () => {
    clear()
    if (!o.active()) return
    timer = setTimeout(() => {
      timer = null
      if (o.active() && notesChange(o.base(), o.now()) === 'aside') o.aside()
    }, NOTES_ASIDE_IDLE_MS)
  })
  onBeforeUnmount(clear)
}
