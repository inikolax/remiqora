import { computed, nextTick, ref, watch } from 'vue'
import { formMode, openedByLink } from '../../../composables/useFormMode'

/**
 * The song sheet's inspector ("Settings <model>", shown while the sheet's "Settings" is pressed): an accordion with
 * exactly one section open. Its content lives in the engine's form (the same state) and is teleported to the page's
 * inspector column or drawer (CreatePage: `#sheet-insp-<engine>`). It stays mounted when hidden too, so a check
 * or a help fix can find a field in it and open its section at once (reveal).
 */
export type InspSection = 'melody' | 'length' | 'params' | 'lora' | 'fine'
const SECTIONS: InspSection[] = ['melody', 'length', 'params', 'lora', 'fine']

export function useInspector(engine: string) {
  const KEY = `remiqora.inspector.${engine}`
  /** The open section; null: all closed (its open header clicked again). 'none' in the stored key. */
  const read = (): InspSection | null => {
    try {
      const v = localStorage.getItem(KEY)
      return v === 'none' ? null : v && SECTIONS.includes(v as InspSection) ? v as InspSection : 'params'
    } catch { return 'params' }
  }
  const section = ref<InspSection | null>(read())
  watch(section, (s) => { try { localStorage.setItem(KEY, s ?? 'none') } catch { /* private window */ } })
  /** A section's header: a true toggle. The open one closes (all may be closed); a closed one opens and the other
   *  closes. Code that opens a given section (a summary value, a check, a help fix) sets it, never toggles it. */
  function toggle(s: InspSection): void {
    section.value = section.value === s ? null : s
  }

  /** The section's header button, for the focus after a jump from the sheet's summary line. */
  const headId = (s: InspSection): string => `${engine}-insp-${s}`
  /** "Detailed", that section open, and the focus on its header (the summary line's values point here). */
  function open(s: InspSection): void {
    formMode.value = 'detailed'
    section.value = s
    // after the drawer's own focus (CreatePage, also on the next tick): this section's header, not the first one
    void nextTick(() => requestAnimationFrame(() => document.getElementById(headId(s))?.focus()))
  }
  /** "Detailed" and the section holding the field `sel` open (a failed check, a help fix): synchronous, so a focus
   *  after the next tick finds the field shown. Nothing when the field is not in the inspector (the sheet's own). */
  function reveal(sel: string): boolean {
    const el = document.querySelector(`#sheet-insp-${engine} ${sel}`) ?? document.querySelector(sel)
    const s = el?.closest<HTMLElement>('[data-insp]')?.dataset.insp as InspSection | undefined
    if (!s || !SECTIONS.includes(s)) return false
    formMode.value = 'detailed'
    section.value = s
    return true
  }
  /** The section open and in sight now (the settings shown), else null: the summary links' aria-expanded. */
  const shown = computed<InspSection | null>(() => (formMode.value === 'detailed' ? section.value : null))
  /** A summary link in the sheet's bottom bar, a toggle. First click: the settings shown on its section (pressing
   *  "Settings" when they were hidden, remembered as opened by a link). Again while that section is in sight: settings
   *  opened by a link hide again; settings the user had open himself only fold that section. */
  function linkToggle(s: InspSection): void {
    if (shown.value === s) {
      if (openedByLink.value) formMode.value = 'simple'
      else section.value = null
      return
    }
    const byLink = formMode.value === 'simple' || openedByLink.value
    open(s)
    openedByLink.value = byLink
  }
  return { section, open, reveal, headId, toggle, shown, linkToggle }
}
