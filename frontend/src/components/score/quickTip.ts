import type { Directive } from 'vue'

/**
 * `v-tip="text"`: the note editor's quick tooltip for its icon buttons, in place of the system `title` (which waits
 * about a second). One shared bubble under the button (over it near the window's bottom), after 300 ms of hover or
 * at once on keyboard focus; a press hides it. The button keeps its own aria-label for screen readers.
 */
type TipEl = HTMLElement & { _tip?: string; _tipOff?: () => void }

let bubble: HTMLDivElement | null = null
let owner: TipEl | null = null
let timer: ReturnType<typeof setTimeout> | null = null
/** When the last tip went away: the next one within a moment shows at once (moving along a toolbar). */
let hiddenAt = 0

function show(el: TipEl): void {
  if (!el._tip || !el.isConnected) return
  if (!bubble) {
    bubble = document.createElement('div')
    bubble.className = 'se-tip'
    bubble.setAttribute('aria-hidden', 'true')
    document.body.appendChild(bubble)
  }
  owner = el
  bubble.textContent = el._tip
  bubble.style.display = 'block'
  const r = el.getBoundingClientRect()
  const w = bubble.offsetWidth
  const h = bubble.offsetHeight
  const left = Math.max(6, Math.min(window.innerWidth - w - 6, r.left + r.width / 2 - w / 2))
  const below = r.bottom + 6
  const top = below + h > window.innerHeight - 6 ? r.top - h - 6 : below
  bubble.style.left = `${left}px`
  bubble.style.top = `${Math.max(6, top)}px`
}
function hide(el?: TipEl): void {
  if (timer) { clearTimeout(timer); timer = null }
  if (el && owner !== el) return
  if (owner) hiddenAt = performance.now()
  owner = null
  if (bubble) bubble.style.display = 'none'
}

export const vTip: Directive<TipEl, string | undefined | null> = {
  mounted(el, b) {
    el._tip = b.value ?? ''
    const enter = (e: PointerEvent): void => {
      if (e.pointerType === 'touch' || !el._tip) return
      if (timer) clearTimeout(timer)
      // a tip was up a moment ago: this one shows at once, as along a toolbar
      timer = setTimeout(() => show(el), performance.now() - hiddenAt < 400 ? 0 : 300)
    }
    const leave = (): void => hide(el)
    const focus = (): void => { if (el.matches(':focus-visible')) show(el) }
    const press = (): void => hide()
    el.addEventListener('pointerenter', enter)
    el.addEventListener('pointerleave', leave)
    el.addEventListener('pointerdown', press)
    el.addEventListener('focus', focus)
    el.addEventListener('blur', leave)
    el._tipOff = () => {
      el.removeEventListener('pointerenter', enter)
      el.removeEventListener('pointerleave', leave)
      el.removeEventListener('pointerdown', press)
      el.removeEventListener('focus', focus)
      el.removeEventListener('blur', leave)
      hide(el)
    }
  },
  updated(el, b) {
    el._tip = b.value ?? ''
    if (owner === el && bubble) {
      if (el._tip) bubble.textContent = el._tip
      else hide(el)
    }
  },
  beforeUnmount(el) {
    el._tipOff?.()
  },
}
