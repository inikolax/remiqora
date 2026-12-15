// The Editor's shortcuts and the focused element: text fields keep every key, sliders and checkboxes only their own.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { isHotkeySheetKey, isNavigationKey, keyTarget } from '../src/utils/editorKeys.ts'

test('text fields keep the keys, sliders, checkboxes and buttons let shortcuts through', () => {
  for (const type of ['text', 'number', 'search', 'email', 'url', 'password', '', 'date']) {
    assert.equal(keyTarget({ tagName: 'INPUT', type }), 'text', type)
  }
  assert.equal(keyTarget({ tagName: 'textarea' }), 'text')
  assert.equal(keyTarget({ tagName: 'SELECT' }), 'text')
  assert.equal(keyTarget({ tagName: 'DIV', isContentEditable: true }), 'text')
  for (const type of ['range', 'checkbox', 'radio', 'button']) assert.equal(keyTarget({ tagName: 'INPUT', type }), 'control', type)
  assert.equal(keyTarget({ tagName: 'BUTTON' }), 'control')
  assert.equal(keyTarget({ tagName: 'DIV', role: 'slider' }), 'control')
  assert.equal(keyTarget({ tagName: 'DIV' }), 'other')
  assert.equal(keyTarget(null), 'other')
})

test('navigation keys stay with a focused control', () => {
  for (const k of ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End', 'PageUp', 'PageDown']) assert.ok(isNavigationKey(k), k)
  for (const k of [' ', 's', 'Delete', '+', 'Escape']) assert.ok(!isNavigationKey(k), k)
})

test('isHotkeySheetKey: "?" by the character, or Shift+/ on any layout', () => {
  assert.equal(isHotkeySheetKey({ key: '?', code: 'Slash', shiftKey: true }), true)
  // a Russian layout: "," on the Slash key, "?" on Shift+7
  assert.equal(isHotkeySheetKey({ key: ',', code: 'Slash', shiftKey: true }), true)
  assert.equal(isHotkeySheetKey({ key: '?', code: 'Digit7', shiftKey: true }), true)
  assert.equal(isHotkeySheetKey({ key: '/', code: 'Slash', shiftKey: false }), false)
  assert.equal(isHotkeySheetKey({ key: '&', code: 'Digit7', shiftKey: true }), false)
})
