// Speech from text, the parts without a page.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { canStopSpeech, otherScript, samplePhrase, speechLanguage, speechPercent, speechTrouble, voiceParts } from '../src/utils/speech.ts'

test('a voice id becomes a name and a number', () => {
  assert.deepEqual(voiceParts('F2'), { kind: 'female', n: 2 })
  assert.deepEqual(voiceParts('M5'), { kind: 'male', n: 5 })
  assert.equal(voiceParts('new-voice'), null)
})

test('the language starts as the interface\'s when the voices speak it', () => {
  assert.equal(speechLanguage('pt-BR', ['en', 'pt']), 'pt')
  assert.equal(speechLanguage('kk', ['en', 'ru']), 'en')
})

test('a text in other letters than the language\'s is noticed', () => {
  assert.equal(otherScript('Привет, это вступление', 'en'), true)
  assert.equal(otherScript('Привет, это вступление', 'ru'), false)
  assert.equal(otherScript('Песня в стиле rock', 'ru'), false)
  assert.equal(otherScript('東京の夜', 'ja'), false)
  assert.equal(otherScript('Hello there', 'ko'), true)
  assert.equal(otherScript('12', 'ru'), false)
})

test('a voice is tried on the first sentence, not longer than the limit', () => {
  assert.equal(samplePhrase('\n  Привет! Это вступление.'), 'Привет!')
  assert.equal(samplePhrase('... no end here'), '... no end here')
  assert.equal(samplePhrase('Version 2.5 is out. Next.'), 'Version 2.5 is out.')
  assert.equal(samplePhrase('***\n---'), '')
  const long = samplePhrase('слово '.repeat(60))
  assert.ok(long.length <= 120 && long.endsWith('слово'))
})

test('the bar shows only while there are parts to count, and saving cannot be stopped', () => {
  assert.equal(speechPercent({ status: 'running', chunks_done: 3, chunks_total: 12 }), 25)
  assert.equal(speechPercent({ status: 'running', chunks_done: 0, chunks_total: 12 }), null)
  assert.equal(speechPercent({ status: 'running', chunks_done: 0, chunks_total: 1 }), null)
  assert.equal(canStopSpeech('running'), true)
  assert.equal(canStopSpeech('saving'), false)
})

test('the backend\'s refusals (backend/app/speech.py) in known cases', () => {
  const kind = (s: string) => speechTrouble(s).kind
  assert.equal(kind('Another text is being spoken: wait for it or stop it'), 'busy')
  assert.equal(kind('the text has no words'), 'noWords')
  assert.equal(kind('the text is longer than 20000 characters'), 'tooLong')
  assert.equal(kind('The speech model (Supertonic 3, 454 MB) is not downloaded.'), 'missing')
  assert.equal(speechTrouble('The voice cannot read the character \u201c\u2603\u201d: remove it from the text').character, '\u2603')
  assert.equal(kind('the speech engine did not answer (ReadTimeout)'), 'other')
})
