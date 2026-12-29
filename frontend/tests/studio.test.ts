// ACE Music's tools for finished songs: the lines hard to hear and where they are, the language asked for, what is to be
// downloaded, whose song a take with another voice is, and a task from its start to its end (the backend is a stub).
import { registerHooks } from 'node:module'
import { existsSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { beforeEach, test } from 'node:test'
import assert from 'node:assert/strict'

// the app's modules import each other without an extension, as Vite resolves them
registerHooks({
  resolve(spec, ctx, next) {
    if (spec.startsWith('.') && ctx.parentURL && !ctx.parentURL.includes('node_modules')) {
      for (const end of ['.ts', '/index.ts']) {
        const url = new URL(spec + end, ctx.parentURL)
        if (existsSync(fileURLToPath(url))) return next(url.href, ctx)
      }
    }
    return next(spec, ctx)
  },
})
const kept = new Map<string, string>()
const put = (name: string, value: unknown): void => { Object.defineProperty(globalThis, name, { value, configurable: true, writable: true }) }
put('localStorage', { getItem: (k: string) => kept.get(k) ?? null, setItem: (k: string, v: string) => { kept.set(k, v) }, removeItem: (k: string) => { kept.delete(k) } })
put('window', globalThis)
put('addEventListener', () => undefined)
put('removeEventListener', () => undefined)
put('document', { documentElement: {}, createElement: () => ({}), addEventListener: () => undefined, visibilityState: 'visible' })

import type { LyricsLine, StudioModel, TrackWords } from '../src/api/aceMusicStudio.ts'

const { createPinia, setActivePinia } = await import('pinia')
const { createI18n } = await import('vue-i18n')
const u = await import('../src/utils/studio.ts')
const { useStudioStore } = await import('../src/stores/studio.ts')
const { useSongChangeStore } = await import('../src/stores/songChange.ts')
const { useVoiceChangeStore } = await import('../src/stores/voiceChange.ts')
const { default: ru } = await import('../src/locales/ru.ts')
const { default: en } = await import('../src/locales/en.ts')

const LANGS = { en: 'English', ru: 'Russian', ja: 'Japanese', pt: 'Portuguese' }
type State = LyricsLine['state']
/** A line of lyrics as the check gives it back. */
const line = (n: number, state: State, start: number | null = null, end: number | null = null): LyricsLine => ({ line: n, text: state === 'tag' ? '[Verse]' : `line ${n}`, sung: state !== 'tag', start, end, score: 1, state })
/** [Verse], heard, two hard ones, [Chorus], a third hard one, heard. */
const SONG = [line(0, 'tag'), line(1, 'matched', 10, 14), line(2, 'partial', 14.5, 18), line(3, 'missing'), line(4, 'tag'), line(5, 'estimated', 22, 25.128), line(6, 'matched', 26.337, 30)]
const words = (lines: LyricsLine[] | null, over: Partial<TrackWords> = {}): TrackWords => ({ language: 'English', model: 'qwen3-asr', created_at: '', heard: [{ start: 14, end: 18, text: 'lie two', words: [{ word: 'lie', start: 14.6, end: 15 }, { word: 'two', start: 15.1, end: 16 }] }], lyrics: lines && { fits: true, sung: 5, matched: 2, lines }, ...over })
const model = (id: string, kind: StudioModel['kind'], installed: boolean, over: Partial<StudioModel> = {}): StudioModel => ({ id, kind, bytes: 1e9, license: 'MIT', noncommercial: false, unclear: false, stems: null, installed, default: false, ...over })

let calls: { url: string; method: string; body: any }[] = []
let answers: Record<string, { status?: number; body: unknown }[]> = {}
put('fetch', async (url: string, init?: RequestInit) => {
  const method = init?.method ?? 'GET'
  calls.push({ url, method, body: typeof init?.body === 'string' ? JSON.parse(init.body) : init?.body })
  const list = answers[`${method} ${url}`]
  const a = list ? (list.length > 1 ? list.shift()! : list[0]) : { body: {} }
  return new Response(JSON.stringify(a.body), { status: a.status ?? 200 })
})
beforeEach(() => { kept.clear(); calls = []; answers = { 'GET /api/tracks': [{ body: [] }] }; setActivePinia(createPinia()) })
const VOICE = { track_id: 5, reference: { track_id: 9 }, pitch_shift: 0 as const }

test('neighbouring lines hard to hear are one part, a section tag does not part them', () => {
  assert.deepEqual(u.badRuns(SONG), [[2, 5]])
  assert.deepEqual(u.linesWith(SONG, 3), [2, 5])
  assert.deepEqual(u.linesWith(SONG, 1), [1, 1])
  assert.deepEqual(u.badRuns([line(0, 'partial', 1, 2), line(1, 'matched', 2, 3), line(2, 'partial', 3, 4)]), [[0, 0], [2, 2]])
})

test('the place of the lines: from the first of them to the start of the next one', () => {
  assert.deepEqual(u.linePlace(SONG, [2, 5], 60), { from: 14.5, to: 26.33, shifted: false })
  // the last line ends with itself, inside the song
  assert.deepEqual(u.linePlace(SONG, [6, 6], 29.5), { from: 26.34, to: 29.5, shifted: false })
})

test('a line without a place of its own has none; at the very beginning the part starts later', () => {
  assert.equal(u.linePlace(SONG, [3, 3], 60), null)
  const early = u.linePlace([line(0, 'partial', 0.2, 3), line(1, 'matched', 9, 12)], [0, 0], 60)
  assert.ok(early?.shifted && early.from > 0.2 && early.to === 9)
})

test('the counts and their wording in both languages', () => {
  assert.deepEqual(u.wordCounts(words(SONG)), { bad: 3, total: 5 })
  assert.deepEqual(u.wordCounts(words(null)), { bad: 0, total: 0 })
  const { t, locale } = createI18n({ legacy: false, locale: 'ru', messages: { ru, en } as never, pluralRules: { ru: (n: number) => (n % 10 === 1 && n % 100 !== 11 ? 0 : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? 1 : 2) } }).global
  const said = (n: number): string => (t as (k: string, p: object, n: number) => string)('words.bad', { n }, n)
  assert.deepEqual([1, 3, 5, 11, 21].map(said), ['1 строку слышно плохо', '3 строки слышно плохо', '5 строк слышно плохо', '11 строк слышно плохо', '21 строку слышно плохо'])
  ;(locale as { value: string }).value = 'en'
  assert.deepEqual([1, 2].map(said), ['1 line is hard to hear', '2 lines are hard to hear'])
})

test('the texts of the tools have the same keys in both languages', () => {
  const keys = (x: unknown, at = ''): string[] => (x && typeof x === 'object' ? Object.entries(x).flatMap(([k, v]) => keys(v, `${at}.${k}`)) : [at])
  for (const part of [(m: any) => m.studio, (m: any) => m.words, (m: any) => m.split, (m: any) => m.aceMusic.voice, (m: any) => m.aceMusic.change.marked]) assert.deepEqual(keys(part(en)), keys(part(ru)))
})

test('what the check says of the whole song', () => {
  assert.equal(u.wordsVerdict(words(SONG), 'en', LANGS), 'bad')
  assert.equal(u.wordsVerdict(words([line(0, 'matched', 1, 2)]), 'en', LANGS), 'clear')
  assert.equal(u.wordsVerdict(words(null, { heard: [] }), 'en', LANGS), 'silent')
  const strange = words(SONG); strange.lyrics!.fits = false
  assert.equal(u.wordsVerdict(strange, 'ru', LANGS), 'language')
  assert.equal(u.wordsVerdict(strange, 'en', LANGS), 'other')
  assert.equal(u.wordsVerdict(strange, null, LANGS), 'other')
  assert.equal(u.heardIn(words(SONG), SONG[2]), 'lie two')
})

test('the language: set for the take, then its plan, then the letters; never guessed', () => {
  assert.equal(u.wordsLanguage({ language: 'pt-BR' }, 'слова', LANGS), 'pt')
  assert.equal(u.wordsLanguage({ language: 'auto', plan: { language: 'Russian' } }, '', LANGS), 'ru')
  assert.equal(u.wordsLanguage({}, '[Verse]\nСнег ложится на поля', LANGS), 'ru')
  assert.equal(u.wordsLanguage({}, 'the snow lies down', LANGS), null)
  assert.equal(u.wordsLanguage({ language: 'uk' }, 'сніг лягає', LANGS), null)
  assert.equal(u.languageOfText('Қар жауады далаға'), null)
})

test('the passage of a voice stays within 3 to 30 seconds, the moved edge leads', () => {
  assert.deepEqual(u.voicePlace(5, 60, { from: 5, to: 25 }, 200), { from: 30, to: 60 })
  assert.deepEqual(u.voicePlace(24, 25, { from: 5, to: 25 }, 200), { from: 22, to: 25 })
  assert.deepEqual(u.voicePlace(0, 1, { from: 0, to: 20 }, 2), { from: 0, to: 2 })
})

test('models to download: the task\'s own and the separation, none twice', () => {
  const svc = model('soulx-svc', 'svc', false, { default: true }), sep = model('htdemucs', 'sep', false, { default: true }), mel = model('mel-roformer', 'sep', true)
  const ids = (list: StudioModel[], kind: 'voice_change' | 'split', x?: string): string[] => u.modelsNeeded({ models: list }, kind, x).map((m) => m.id)
  assert.deepEqual(ids([svc, sep], 'voice_change'), ['soulx-svc', 'htdemucs'])
  assert.deepEqual(ids([svc, sep, mel], 'voice_change'), ['soulx-svc'])
  assert.deepEqual(ids([sep, mel], 'split', 'htdemucs'), ['htdemucs'])
  assert.deepEqual(ids([sep, mel], 'split', 'mel-roformer'), [])
  assert.deepEqual(u.sizeOf(1593903776), { n: 1.6, unit: 'gb' })
  assert.deepEqual([null, ['a', 'b'], ['a', 'b', 'c', 'd'], ['a', 'b', 'c', 'd', 'e', 'f']].map((x) => u.wantOf(x)), ['two', 'two', 'four', 'six'])
  assert.deepEqual(['accompaniment', 'instrumental', 'acoustic guitar'].map(u.stemKey), ['instrumental', 'instrumental', 'acoustic_guitar'])
})

test('a take with another voice belongs to the song it was made of, through a changed part too', () => {
  type T = { id: number; title: string; origin: string; params: Record<string, unknown> }
  const first: T = { id: 1, title: 'A', origin: 'yue2', params: {} }
  const voiced: T = { id: 2, title: 'A', origin: 'editor', params: { voice_change: { source_track_id: 1, reference: { title: 'B' } } } }
  const twice: T = { id: 3, title: 'A', origin: 'editor', params: { voice_change: { source_track_id: 2, reference: { title: 'C' } } } }
  const list = [first, voiced, twice]
  assert.equal(u.songRoot(twice, (id) => list.find((x) => x.id === id), (a, b) => a.origin === b.origin), first)
  assert.deepEqual(u.voiceChangeOf(voiced.params), { source: 1, title: 'B' })
})

test('a code says what went wrong, the text does when there is none', () => {
  assert.equal(u.troubleOf('whatever', 'out_of_memory'), 'memory')
  assert.equal(u.troubleOf('A take is being generated', null), 'busyTake')
  assert.equal(u.troubleOf('strange', 'engine_failed'), null)
})

test('a task runs to its end: the new take is known and the lists are read again', async () => {
  answers['POST /api/ace-music/voice-change'] = [{ body: { id: 'v1', status: 'ready', progress: null, error: null, track_id: 5, new_track_id: 77 } }]
  const store = useStudioStore()
  await store.start('voice_change', VOICE)
  assert.deepEqual([store.taskOf('voice_change', 5)?.status, store.taskOf('voice_change', 5)?.newTrackId, store.madeSeq], ['ready', 77, 1])
  assert.deepEqual(calls.find((c) => c.method === 'POST')?.body, VOICE)
})

test('a refusal keeps the text and says what it means', async () => {
  answers['POST /api/ace-music/words'] = [{ status: 409, body: { detail: 'Busy', code: 'busy_generating' } }]
  const store = useStudioStore()
  await store.start('words', { track_id: 5 })
  const task = store.taskOf('words', 5)
  assert.deepEqual([task?.status, task?.trouble, store.going('words', 5)], ['error', 'busyTake', false])
  assert.match(task!.error, /Busy/)
})

test('a stopped task is cancelled on the backend and stays stopped', async () => {
  answers['POST /api/ace-music/split'] = [{ body: { id: 's1', status: 'separating', progress: 0.2, error: null, track_id: 5 } }]
  const store = useStudioStore()
  const run = store.start('split', { track_id: 5, model: 'htdemucs' })
  await new Promise((r) => setTimeout(r, 20))
  assert.equal(store.busyWithOther('words', 5), true)
  await store.stop('split', 5)
  await run
  assert.equal(store.taskOf('split', 5)?.status, 'cancelled')
  assert.ok(calls.some((c) => c.method === 'DELETE' || /cancel/.test(c.url)))
})

test('after a reload what still goes is picked up, what ended is not', async () => {
  answers['GET /api/ace-music/active'] = [{ body: { jobs: [{ kind: 'voice-change', id: 'v1', track_id: 5, status: 'converting', progress: 0.4 }, { kind: 'words', id: 'w1', track_id: 6, status: 'ready', progress: null }] } }]
  const store = useStudioStore()
  await store.resume()
  assert.equal(store.taskOf('voice_change', 5)?.status, 'converting')
  assert.equal(store.taskOf('words', 6), null)
  await store.stop('voice_change', 5)
})

test('the marks come from the list of tracks', () => {
  const store = useStudioStore()
  const row = (id: number, words: unknown, params = {}): never => ({ id, title: '', model: 'editor', params, words, deleted_at: null }) as never
  store.noteTracks([row(1, { bad: 2, total: 9, language: 'English' }), row(2, null, { voice_change: { source_track_id: 1 } })])
  assert.deepEqual(store.counts, { 1: { bad: 2, total: 9 } })
  assert.deepEqual(store.voiced.map((x) => x.id), [2])
})

test('a line sung again opens the window with its place and lines marked', async () => {
  const song = { trackId: 5, title: 'A', name: 'A', n: 1, origin: 'yue2', durationSec: 60, hasNotes: false, lyrics: SONG.map((l) => l.text).join('\n'), caption: 'pop', params: {} }
  const store = useSongChangeStore()
  await store.openFor(song as never, { action: 'replace', from: 14.5, to: 26.34, lines: [2, 5], marked: 'loose' })
  assert.deepEqual([store.draft.action, store.draft.from, store.draft.to, store.draft.lines, store.marked], ['replace', 14.5, 26.34, [2, 5], 'loose'])
  store.setDuration(60)
  assert.deepEqual([store.draft.from, store.draft.to], [14.5, 26.34])
  await store.openFor(song as never)
  assert.equal(store.marked, null)
})

test('the window of the voice asks for just what was chosen', () => {
  const store = useVoiceChangeStore()
  store.openFor({ trackId: 5, title: 'A', name: 'A', n: 1, origin: 'yue2', durationSec: 60, hasNotes: false, lyrics: '', caption: '', params: {} } as never)
  assert.equal(store.request(), null)
  store.pick({ key: 't9', trackId: 9, title: 'B', durationSec: 100, start: null, end: null })
  store.pitch = -12
  const request = store.request()
  assert.deepEqual([request?.track_id, request?.reference, request?.pitch_shift], [5, { track_id: 9 }, -12])
})

test('a model is downloaded first, and the task starts by itself', async () => {
  const seed = (over: object) => ({ body: { models: [model('seed-vc', 'svc', false, { part: 'ace-music-seed-vc', download: null, ...over })], languages: {} } })
  answers['GET /api/ace-music/studio'] = [seed({}), seed({ download: { status: 'running', done: 5e8, total: 1e9, error: null } }), seed({ installed: true })]
  answers['GET /api/engines'] = [{ body: { engines: {}, downloading: null } }]
  answers['POST /api/engines/parts/ace-music-seed-vc/download'] = [{ body: { engines: {}, downloading: 'ace-music-seed-vc' } }]
  answers['POST /api/ace-music/voice-change'] = [{ body: { id: 'v1', status: 'ready', progress: null, error: null, track_id: 5, new_track_id: 77 } }]
  const store = useStudioStore()
  const run = store.start('voice_change', VOICE, [{ id: 'seed-vc', bytes: 1e9 }])
  await new Promise((r) => setTimeout(r, 100))
  assert.deepEqual([store.taskOf('voice_change', 5)?.status, store.taskOf('voice_change', 5)?.got], ['downloading', 5e8])
  await run
  assert.equal(store.taskOf('voice_change', 5)?.status, 'ready')
})

test('a download refused without audio.cpp says so', async () => {
  answers['GET /api/ace-music/studio'] = [{ body: { models: [model('seed-vc', 'svc', false, { part: 'ace-music-seed-vc' })], languages: {} } }]
  answers['GET /api/engines'] = [{ body: { engines: {}, downloading: null } }]
  answers['POST /api/engines/parts/ace-music-seed-vc/download'] = [{ status: 409, body: { detail: 'audiocpp_missing' } }]
  const store = useStudioStore()
  await store.start('voice_change', VOICE, [{ id: 'seed-vc', bytes: 1e9 }])
  assert.deepEqual([store.taskOf('voice_change', 5)?.downloadFailed, store.taskOf('voice_change', 5)?.trouble], [true, 'audiocpp'])
})
