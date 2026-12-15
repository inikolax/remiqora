import { computed, ref, watch } from 'vue'

/**
 * The forms' mode, one lever for every engine (YuE2, ACE-Step, Stable Audio, ACE Music): the "Settings" toggle in
 * the sheet's header (FormModeToggle). Not pressed ('simple'): the sheet asks only what a song needs (the words or
 * the description, the style, a quality step, YuE2's melody plan, the length). Pressed ('detailed'): the inspector
 * ("Settings <model>") is shown beside the sheet (or as its drawer, a phone's sheet) and the sheet is the detailed
 * one. The mode only hides: every value stays in the form's own state and is still sent, so switching never loses
 * what was typed or picked. The inspector's "Hide" / "Done" / Escape simply un-press the toggle.
 *
 * Kept in its own key (not in a form's draft): it is the user's way of working, the same on every engine. The values
 * are the ones the old "Simple | Detailed" switch stored, so a saved "Detailed" comes back as the toggle pressed.
 * Not the tuning's own "Simple / By hand" inside Settings: that one stays per engine.
 */
export type FormMode = 'simple' | 'detailed'

const FORM_MODE_KEY = 'remiqora.formMode'
const readFormMode = (): FormMode => {
  try { return localStorage.getItem(FORM_MODE_KEY) === 'detailed' ? 'detailed' : 'simple' } catch { return 'simple' }
}

/** The mode, shared by every form (module-level: one value for the whole app). */
export const formMode = ref<FormMode>(readFormMode())
watch(formMode, (m) => { try { localStorage.setItem(FORM_MODE_KEY, m) } catch { /* private window */ } })
/** The settings were shown by a summary link of the sheet (not by "Settings" itself): the same link clicked again hides
 *  them (useInspector.linkToggle). Forgotten when they hide, and when "Settings" is pressed by hand. In memory only. */
export const openedByLink = ref(false)
watch(formMode, (m) => { if (m === 'simple') openedByLink.value = false })
// the "inspector hidden" flag of the first version of the inspector is gone (Hide un-presses the toggle now): its
// old key, if a browser still has it, is dropped and never read
try { localStorage.removeItem('remiqora.inspectorHidden') } catch { /* private window */ }

export function useFormMode() {
  const simple = computed(() => formMode.value === 'simple')
  /** Presses "Settings": what the simple form hides is needed (an error in Settings, a hidden pill). */
  function toDetailed(): void {
    formMode.value = 'detailed'
  }
  return { formMode, simple, toDetailed }
}
