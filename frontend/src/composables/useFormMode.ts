import { computed, ref, watch } from 'vue'

/**
 * "Simple | Detailed": one mode for the three generation forms (YuE2, ACE-Step, Stable Audio). Simple asks only what a
 * song needs (the words or the description, the style, a quality step, YuE2's melody plan, the length); Detailed is
 * the whole form with Settings and the presets. The mode only hides: every value stays in the form's own state and
 * is still sent, so switching never loses what was typed or picked.
 *
 * Kept in its own key (not in a form's draft): it is the user's way of working, the same on every engine.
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

export function useFormMode() {
  const simple = computed(() => formMode.value === 'simple')
  /** Brings the whole form back: what the simple form hides is needed (an error in Settings, a hidden pill). */
  function toDetailed(): void {
    formMode.value = 'detailed'
  }
  return { formMode, simple, toDetailed }
}
