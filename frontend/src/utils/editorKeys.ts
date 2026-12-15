/**
 * What the Editor's keyboard shortcuts do with the focused element. A text field keeps every key (typing, its own
 * undo); a control that is not for typing (a slider, a checkbox, a button) lets the shortcuts through but keeps its
 * own navigation keys (arrows, Home, End, Page Up/Down), which move a slider.
 */
export type KeyTarget = 'text' | 'control' | 'other'

/** Input types that are not typed into. */
const NON_TEXT_INPUTS = new Set(['range', 'checkbox', 'radio', 'button', 'submit', 'reset', 'color', 'file', 'image'])

export function keyTarget(el: { tagName?: string; type?: string; isContentEditable?: boolean; role?: string | null } | null): KeyTarget {
  if (!el || !el.tagName) return 'other'
  if (el.isContentEditable) return 'text'
  const tag = el.tagName.toUpperCase()
  if (tag === 'TEXTAREA' || tag === 'SELECT') return 'text'
  if (tag === 'INPUT') return NON_TEXT_INPUTS.has((el.type || 'text').toLowerCase()) ? 'control' : 'text'
  if (tag === 'BUTTON' || el.role === 'slider') return 'control'
  return 'other'
}

/**
 * Playing from the computer keyboard in the piano roll: physical keys (e.code, so a Russian layout plays the same keys)
 * to semitones over the octave's C. A S D F G H J K are the white keys C to the next C, W E T Y U the black ones.
 */
const PLAY_KEYS: Record<string, number> = {
  KeyA: 0, KeyW: 1, KeyS: 2, KeyE: 3, KeyD: 4, KeyF: 5, KeyT: 6, KeyG: 7, KeyY: 8, KeyH: 9, KeyU: 10, KeyJ: 11, KeyK: 12,
}

/** The MIDI note a physical key plays with `octaveC` (the C it starts from, 60 = C4), or null when it plays none. */
export function keyboardNote(code: string, octaveC: number): number | null {
  const s = PLAY_KEYS[code]
  if (s === undefined) return null
  const n = octaveC + s
  return n >= 0 && n <= 127 ? n : null
}

/** Z and X move the keyboard's octave down and up: -1, 1, or 0 for any other key. */
export function octaveKey(code: string): -1 | 0 | 1 {
  return code === 'KeyZ' ? -1 : code === 'KeyX' ? 1 : 0
}

/** Keys a focused control uses itself: the Editor does not also move the playhead with them. */
export function isNavigationKey(key: string): boolean {
  return key === 'ArrowLeft' || key === 'ArrowRight' || key === 'ArrowUp' || key === 'ArrowDown'
    || key === 'Home' || key === 'End' || key === 'PageUp' || key === 'PageDown'
}

/**
 * The shortcut sheet's key: "?" as typed, or the physical key that has it on an English keyboard (Shift+/), whatever
 * the layout. A Russian layout gives "," on that key and puts "?" on Shift+7, which the character check covers.
 */
export function isHotkeySheetKey(e: { key: string; code?: string; shiftKey?: boolean }): boolean {
  return e.key === '?' || (!!e.shiftKey && e.code === 'Slash')
}
