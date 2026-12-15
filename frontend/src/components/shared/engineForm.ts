import type { Directive } from 'vue'

/**
 * On an engine form's footer: its height as `--ef-foot-h` on the form's panel, for whatever has to keep clear of
 * it.
 */
const observers = new WeakMap<HTMLElement, ResizeObserver>()
export const vEfFoot: Directive<HTMLElement> = {
  mounted(el) {
    const ro = new ResizeObserver(() => {
      el.closest<HTMLElement>('.ef-panel')?.style.setProperty('--ef-foot-h', `${el.offsetHeight}px`)
    })
    ro.observe(el)
    observers.set(el, ro)
  },
  beforeUnmount(el) {
    observers.get(el)?.disconnect()
    observers.delete(el)
  },
}

/**
 * On an engine form's panel: `data-ef-short` while the form sits in a low window-high column, for the compact spacing
 * (engineForm.css), so the groups and Create fit better on a 768 px screen. Keyed on the panel's own box, not the
 * window's: what the page puts above it varies. Only on lg up, where the column is as tall as the window.
 */
const SHORT_BELOW = 760
const LG = 1024
/**
 * Also on the panel: `data-ef-more` on the body (the form's one scroll) while there is more below, for a soft fade at
 * its bottom edge (engineForm.css): a group cut by the footer then reads as "scroll for more", not as a clipped title.
 * Checked on scroll, on resize and when the form's content changes (a block opening in place makes the body taller
 * inside without resizing it).
 */
function markMoreBelow(panel: HTMLElement): void {
  const box = panel.querySelector<HTMLElement>('.ef-body')
  if (!box) return
  const more = box.scrollHeight > box.clientHeight + 1 && box.scrollTop + box.clientHeight < box.scrollHeight - 2
  if (more !== box.hasAttribute('data-ef-more')) box.toggleAttribute('data-ef-more', more)
}
/**
 * A press of the pointer that is not over yet. A field that folds when the focus leaves it (the sheet's description,
 * the style's tags) folds at once, except while the press that moved the focus is still down: folding then would
 * move what was pressed (the lyrics under it) out from under the pointer before the click lands. `afterPress` runs
 * its callback at once, or right after that press ends (after its click).
 */
let pressing = false
const afterRelease: (() => void)[] = []
if (typeof document !== 'undefined') {
  document.addEventListener('pointerdown', () => { pressing = true }, true)
  const up = (): void => {
    pressing = false
    // after the click that follows the release (dispatched in the same task)
    setTimeout(() => { for (const fn of afterRelease.splice(0)) fn() }, 0)
  }
  document.addEventListener('pointerup', up, true)
  document.addEventListener('pointercancel', up, true)
}
export function afterPress(fn: () => void): void {
  if (pressing) afterRelease.push(fn)
  else fn()
}

const panelCleanup = new WeakMap<HTMLElement, () => void>()
export const vEfPanel: Directive<HTMLElement> = {
  mounted(el) {
    // the description row (.ef-desc, folded by CSS when the focus leaves it): held unfolded while the press that took
    // the focus elsewhere in the form is down, folded right after it (engineForm.css `.ef-desc-hold`)
    const onDown = (e: PointerEvent): void => {
      const desc = el.querySelector<HTMLElement>('.ef-desc')
      if (!desc || !desc.contains(document.activeElement) || desc.contains(e.target as Node)) return
      desc.classList.add('ef-desc-hold')
      afterPress(() => desc.classList.remove('ef-desc-hold'))
    }
    el.addEventListener('pointerdown', onDown, true)
    let frame = 0
    const later = () => { if (!frame) frame = requestAnimationFrame(() => { frame = 0; markMoreBelow(el) }) }
    const ro = new ResizeObserver(() => {
      const short = window.innerWidth >= LG && el.offsetHeight < SHORT_BELOW
      if (short !== el.hasAttribute('data-ef-short')) el.toggleAttribute('data-ef-short', short)
      later()
    })
    ro.observe(el)
    // scroll does not bubble: caught on the way down
    el.addEventListener('scroll', later, { capture: true, passive: true })
    const mo = new MutationObserver(later)
    mo.observe(el, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['style', 'class'] })
    panelCleanup.set(el, () => { ro.disconnect(); mo.disconnect(); el.removeEventListener('scroll', later, { capture: true }); el.removeEventListener('pointerdown', onDown, true); cancelAnimationFrame(frame) })
  },
  beforeUnmount(el) {
    panelCleanup.get(el)?.()
    panelCleanup.delete(el)
  },
}

/** The keys of the forms' Create shortcut, as the button's tooltip says them. */
export const CREATE_KEYS = typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent) ? '⌘ Enter' : 'Ctrl+Enter'

/**
 * On an engine form's panel (keydown): Ctrl+Enter (⌘ Enter on a Mac) anywhere in the form is a press of its Create
 * button. A click on the button itself, so it runs the very same handler (start the engine and create included), and
 * only when the button is there and enabled. Not from inside a dialog or a menu of the form (the Settings panel, a
 * menu's list): they are their own place. Plain Enter is left alone (a new line in the words).
 */
export function onCreateShortcut(e: KeyboardEvent): void {
  if (e.key !== 'Enter' || !(e.ctrlKey || e.metaKey) || e.altKey || e.shiftKey || e.repeat || e.isComposing || e.defaultPrevented) return
  const panel = e.currentTarget as HTMLElement | null
  const from = e.target as HTMLElement | null
  if (!panel || from?.closest('[role="dialog"], [role="menu"], [role="listbox"]')) return
  const go = panel.querySelector<HTMLButtonElement>('.ef-go')
  if (!go || go.disabled || !go.offsetParent) return
  e.preventDefault()
  go.click()
}
