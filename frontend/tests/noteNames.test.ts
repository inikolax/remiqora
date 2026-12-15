// One spelling of note and key names on screen: the piano roll, the sound menus and the AI arranger's key.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { displayAccidentals, noteLabel } from '../src/audio/score/theory.ts'

test('noteLabel: spelled for the key, else C♯ E♭ F♯ A♭ B♭', () => {
  assert.equal(noteLabel(60), 'C4')
  assert.equal(noteLabel(61), 'C♯4')
  assert.equal(noteLabel(63), 'E♭4')
  assert.equal(noteLabel(70), 'B♭4')
  // a flat key spells with flats, a sharp key with sharps
  assert.equal(noteLabel(61, 'Ab'), 'D♭4')
  assert.equal(noteLabel(63, 'E'), 'D♯4')
  assert.equal(noteLabel(66, 'Bb'), 'G♭4')
  // the octave follows MIDI (60 = C4) and a fractional pitch is rounded
  assert.equal(noteLabel(47.6), 'C3')
})

test('displayAccidentals: # and b after a letter become ♯ and ♭', () => {
  assert.equal(displayAccidentals('F#'), 'F♯')
  assert.equal(displayAccidentals('Bb'), 'B♭')
  assert.equal(displayAccidentals('C'), 'C')
})
