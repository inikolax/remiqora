import type { Directive } from 'vue'

/**
 * `v-toolbar` on a group of controls (a track's header): the group is one Tab stop and Left / Right (Home / End) move
 * the focus inside it, without pressing anything (unlike v-roving, which chooses). The control last focused keeps the
 * Tab stop. A text field lets the arrows move its caret and passes them on only at its start or end; a slider keeps
 * Up / Down / Page Up / Page Down for its value and gives Left / Right to the group.
 */
const CONTROLS = 'button, input, select, [role="button"]'
const state = new WeakMap<HTMLElement, { onKey: (e: KeyboardEvent) => void; onFocus: (e: FocusEvent) => void; observer: MutationObserver; current: HTMLElement | null }>()

function controls(el: HTMLElement): HTMLElement[] {
  return [...el.querySelectorAll<HTMLElement>(CONTROLS)].filter((x) => !(x as HTMLButtonElement).disabled && x.offsetParent !== null && !x.closest('[data-toolbar-skip]'))
}

function sync(el: HTMLElement): void {
  const s = state.get(el)
  const all = controls(el)
  if (!all.length) return
  const stop = s?.current && all.includes(s.current) ? s.current : all[0]
  for (const x of all) {
    const want = x === stop ? '0' : '-1'
    if (x.getAttribute('tabindex') !== want) x.setAttribute('tabindex', want)
  }
}

/** Whether a text field keeps this arrow for its caret. */
function caretKeeps(x: HTMLElement, key: string): boolean {
  if (!(x instanceof HTMLInputElement) || x.type === 'range' || x.type === 'checkbox' || x.type === 'radio') return false
  if (x.selectionStart == null) return false
  const a = x.selectionStart ?? 0
  const b = x.selectionEnd ?? 0
  if (a !== b) return true
  if (key === 'ArrowLeft' || key === 'Home') return a > 0
  return a < x.value.length
}

export const vToolbar: Directive<HTMLElement> = {
  mounted(el) {
    const onKey = (e: KeyboardEvent): void => {
      if (e.altKey || e.ctrlKey || e.metaKey) return
      if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key)) return
      const target = e.target as HTMLElement | null
      if (!target) return
      const all = controls(el)
      const at = all.indexOf(target)
      if (at < 0) return
      // a slider's Home / End are its value's ends
      if (target instanceof HTMLInputElement && target.type === 'range' && (e.key === 'Home' || e.key === 'End')) return
      if (caretKeeps(target, e.key)) return
      const rtl = getComputedStyle(el).direction === 'rtl'
      const next = e.key === 'Home' ? 0 : e.key === 'End' ? all.length - 1
        : e.key === (rtl ? 'ArrowLeft' : 'ArrowRight') ? at + 1 : at - 1
      e.preventDefault()
      e.stopPropagation()
      all[(next + all.length) % all.length].focus()
    }
    const onFocus = (e: FocusEvent): void => {
      const s = state.get(el)
      const t = e.target as HTMLElement | null
      if (!s || !t || !controls(el).includes(t)) return
      s.current = t
      sync(el)
    }
    el.addEventListener('keydown', onKey)
    el.addEventListener('focusin', onFocus)
    // controls come and go (a frozen lane, a split under way): the tab stop stays on one that is there
    const observer = new MutationObserver(() => sync(el))
    observer.observe(el, { subtree: true, childList: true, attributes: true, attributeFilter: ['disabled'] })
    state.set(el, { onKey, onFocus, observer, current: null })
    sync(el)
  },
  updated: sync,
  unmounted(el) {
    const s = state.get(el)
    if (!s) return
    el.removeEventListener('keydown', s.onKey)
    el.removeEventListener('focusin', s.onFocus)
    s.observer.disconnect()
    state.delete(el)
  },
}

declare module 'vue' {
  interface GlobalDirectives {
    vToolbar: typeof vToolbar
  }
}
