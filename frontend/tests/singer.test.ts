// ACE Music's singer by reference: the job it makes, a take's singer back in the form, what waits while there is one,
// and the window's preparation (the backend answered by a stub).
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

const { createPinia, setActivePinia } = await import('pinia')
const { useAceMusicStore } = await import('../src/stores/aceMusic.ts')
const { useGenQueueStore } = await import('../src/stores/genQueue.ts')
const { useSingerStore, PREP_LOST } = await import('../src/stores/singer.ts')
const { useFeaturesStore } = await import('../src/stores/features.ts')
const { useScoreWorkspace } = await import('../src/stores/scoreWorkspace.ts')
const { useTakes } = await import('../src/composables/useTakes.ts')
const u = await import('../src/utils/singer.ts')

const SINGER = { trackId: 7, title: 'Snow', start: 72.5, end: 87.2, lyrics: 'the snow lies down' }
const COVER = { trackId: 3, title: 'Water', origin: 'yue2' as const }
const ABC = 'X:1\nK:C\nCDEF|'

type Call = { url: string; method: string; body: any }
let calls: Call[] = []
/** The stub's answers, by "METHOD url": the last one of a list repeats. */
let answers: Record<string, { status?: number; body: unknown }[]> = {}
put('fetch', async (url: string, init?: RequestInit) => {
  const method = init?.method ?? 'GET'
  calls.push({ url, method, body: typeof init?.body === 'string' ? JSON.parse(init.body) : init?.body })
  const list = answers[`${method} ${url}`]
  const a = list ? (list.length > 1 ? list.shift()! : list[0]) : { body: {} }
  return new Response(JSON.stringify(a.body), { status: a.status ?? 200 })
})
const prep = (over: object): { body: unknown } => ({ body: { id: 'p1', status: 'ready', progress: null, error: null, track_id: 7, start: 72.5, end: 87.2, lyrics: 'the snow lies down', ...over } })

beforeEach(() => {
  kept.clear()
  calls = []
  answers = { 'GET /api/ace-music/voices': [{ body: { voices: [] } }] }
  setActivePinia(createPinia())
  useFeaturesStore().features.ace_music_voice = true
  useFeaturesStore().features.ace_music_voice_asr = true
})

/** What generate() hands to the queue. */
async function entryOf(p: object): Promise<any> {
  let sent: any = null
  const queue = useGenQueueStore()
  queue.submit = (async (_engine: string, batch: unknown[]) => { sent = batch[0]; return [] }) as typeof queue.submit
  await useAceMusicStore().generate({ caption: 'pop', lyrics: '[Verse]\nla la', duration: null, seed: 1, count: 1, ...p })
  return sent
}

test('a song with a singer: the job carries voice, and no notes, cover or abc', async () => {
  const e = await entryOf({ voice: SINGER, melody: 'notes', score: ABC, coverOf: 3 })
  assert.deepEqual(e.request.voice, { track_id: 7, start: 72.5, lyrics: 'the snow lies down' })
  for (const k of ['score', 'cover_of', 'abc']) assert.equal(k in e.request, false, k)
  assert.deepEqual(e.save.params.voice, { track_id: 7, start: 72.5, end: 87.2, lyrics: 'the snow lies down' })
  assert.equal(e.save.params.voice_title, 'Snow')
})

test('a song without a singer is sent as before', async () => {
  const e = await entryOf({ voice: null, melody: 'plan' })
  assert.equal('voice' in e.request, false)
  assert.equal(e.request.abc, true)
  assert.equal('voice' in e.save.params, false)
})

function savedTake(params: Record<string, unknown>): any {
  return { engine: 'ace_music', job: { caption: 'pop', lyrics: 'la', seed: 5, dbId: 9, hasAbc: false, params }, params }
}

test('"reuse" of a take brings its singer back, and one without a singer takes it off', async () => {
  const am = useAceMusicStore()
  const { reuse } = useTakes()
  reuse(savedTake({ voice: { track_id: 7, start: 72.5, end: 87.2, lyrics: 'the snow lies down' }, voice_title: 'Snow' }))
  assert.deepEqual(am.pendingInsert?.voice, SINGER)
  // no word about the melody: the form's notes wait as they are
  assert.equal('melody' in am.pendingInsert!, false)
  am.applySinger(am.pendingInsert!, true)
  assert.deepEqual(am.singer, SINGER)
  reuse(savedTake({ abc: true }))
  assert.equal(am.pendingInsert?.voice, null)
  const undo = am.singerSnapshot(am.pendingInsert!)
  am.applySinger(am.pendingInsert!, true)
  assert.equal(am.singer, null)
  // "Put back"
  am.applySinger(undo, false)
  assert.deepEqual(am.singer, SINGER)
})

test('a broken saved singer is none; the draft keeps a singer as text', () => {
  assert.equal(u.singerFromParams({ voice: { track_id: 7 } }), null)
  assert.equal(u.singerFromParams({}), null)
  assert.deepEqual(u.singerFromDraft(u.singerToDraft(SINGER)), SINGER)
  assert.equal(u.singerToDraft(null), '')
  assert.equal(u.singerFromDraft(''), null)
  assert.equal(u.singerFromDraft('{oops'), null)
})

test('a cover waits while there is a singer and comes back with its removal', () => {
  const am = useAceMusicStore()
  am.coverSource = { ...COVER }
  am.setSinger(SINGER)
  assert.equal(am.coverSource, null)
  assert.deepEqual(am.singerCover, COVER)
  // another singer does not lose it
  am.setSinger({ ...SINGER, trackId: 8 })
  am.removeSinger()
  assert.deepEqual(am.coverSource, COVER)
  assert.equal(am.singerCover, null)
})

test('the notes keep their shared state while there is a singer', () => {
  const am = useAceMusicStore()
  const ws = useScoreWorkspace()
  ws.formAbc = ABC
  assert.equal(ws.sung, true)
  am.setSinger(SINGER)
  assert.equal(ws.sung, true)
  assert.equal(ws.formAbc, ABC)
  am.removeSinger()
  assert.equal(ws.sung, true)
})

test('a cover or notes sent to be sung take the singer off; Put back returns it with the cover', () => {
  const am = useAceMusicStore()
  am.setSinger(SINGER)
  am.requestCover(COVER, 'la')
  assert.equal(am.singer, null)
  assert.deepEqual(am.coverSource, COVER)
  am.setSinger(SINGER)
  const p = { score: ABC, melody: 'notes' as const }
  const undo = am.singerSnapshot(p)
  am.applySinger(p, true)
  assert.equal(am.singer, null)
  assert.equal(am.coverSource, null)
  am.applySinger(undo, false)
  assert.deepEqual(am.singer, SINGER)
  assert.deepEqual(am.singerCover, COVER)
  assert.equal(am.coverSource, null)
})

test('an insert of words alone leaves the singer', () => {
  const am = useAceMusicStore()
  am.setSinger(SINGER)
  am.applySinger({ caption: 'rock', lyrics: 'new' }, true)
  assert.deepEqual(am.singer, SINGER)
})

test('the window: a song is prepared, its words corrected, and the singer goes into the form', async () => {
  const w = useSingerStore()
  answers['POST /api/ace-music/voice'] = [prep({}), prep({ lyrics: 'the snow lies here' })]
  await w.pickTrack({ id: 7, title: 'Snow' })
  assert.deepEqual(calls.find((c) => c.method === 'POST')?.body, { track_id: 7 })
  assert.equal(w.phase, 'ready')
  assert.equal(w.pending, true)
  assert.equal(w.moved, false)
  assert.equal(useAceMusicStore().singer, null)
  w.setWords('the snow lies here')
  await w.accept()
  assert.deepEqual(calls.filter((c) => c.method === 'POST')[1].body, { track_id: 7, start: 72.5, lyrics: 'the snow lies here' })
  assert.equal(useAceMusicStore().singer?.lyrics, 'the snow lies here')
  assert.equal(w.pending, false)
  assert.equal(w.open, false)
})

test('the window: another start has its words recognised again, and they are checked before they are taken', async () => {
  const w = useSingerStore()
  answers['POST /api/ace-music/voice'] = [prep({}), prep({ start: 30, end: 44, lyrics: 'other words' })]
  await w.pickTrack({ id: 7, title: 'Snow' })
  w.setStart(30)
  assert.equal(w.moved, true)
  assert.equal(w.words, '')
  // back at the prepared start its words are there again
  w.setStart(72.5)
  assert.equal(w.words, 'the snow lies down')
  w.setStart(30)
  await w.accept()
  assert.deepEqual(calls.filter((c) => c.method === 'POST')[1].body, { track_id: 7, start: 30 })
  assert.equal(useAceMusicStore().singer, null)
  assert.equal(w.words, 'other words')
  await w.accept()
  assert.equal(useAceMusicStore().singer?.end, 44)
})

test('the window without the recogniser: nothing is sent before the words are typed', async () => {
  useFeaturesStore().features.ace_music_voice_asr = false
  const w = useSingerStore()
  await w.pickTrack({ id: 7, title: 'Snow' })
  assert.equal(calls.some((c) => c.method === 'POST'), false)
  assert.equal(w.phase, 'idle')
  w.draft!.guess = 40
  w.setWords('by ear')
  answers['POST /api/ace-music/voice'] = [prep({ start: 40, end: 52, lyrics: 'by ear' })]
  await w.prepare()
  assert.deepEqual(calls.find((c) => c.method === 'POST')?.body, { track_id: 7, start: 40, lyrics: 'by ear' })
  assert.equal(w.phase, 'ready')
})

test('the window: a refusal is said and the passage stays as it was', async () => {
  const w = useSingerStore()
  answers['POST /api/ace-music/voice'] = [prep({}), { status: 409, body: { detail: 'a take is being generated: the singer can be prepared when it is done' } }]
  await w.pickTrack({ id: 7, title: 'Snow' })
  w.setWords('changed')
  await w.accept()
  assert.equal(w.phase, 'error')
  assert.equal(w.words, 'changed')
  assert.equal(u.singerErrorKey(w.error), 'takeRunning')
  assert.equal(u.singerErrorKey('something new'), null)
})

test('the window: a preparation the backend forgot is lost; a cancelled one is stopped there too', async () => {
  const w = useSingerStore()
  answers['POST /api/ace-music/voice'] = [prep({ status: 'separating', start: null, end: null, lyrics: null })]
  answers['GET /api/ace-music/voice/p1'] = [{ status: 404, body: { detail: 'preparation not found' } }]
  await w.pickTrack({ id: 7, title: 'Snow' })
  assert.equal(w.error, PREP_LOST)
  w.anotherSong()
  answers['GET /api/ace-music/voice/p1'] = [prep({ status: 'separating' })]
  const going = w.pickTrack({ id: 7, title: 'Snow' })
  await new Promise((r) => setTimeout(r, 50))
  assert.equal(w.phase, 'preparing')
  w.open = true
  w.cancelPreparing()
  assert.equal(w.step, 'song')
  assert.equal(w.pending, false)
  await going
  assert.equal(calls.some((c) => c.url === '/api/ace-music/voice/p1/cancel' && c.method === 'POST'), true)
  assert.equal(w.pending, false)
})

test('the steps of a preparation, and a first place to listen to', () => {
  assert.deepEqual(u.singerSteps('separating', true).map((s) => s.state), ['done', 'done', 'now', 'wait', 'wait'])
  assert.deepEqual(u.singerSteps('encoding', false).map((s) => s.step), ['engine', 'song', 'vocal', 'voice'])
  const peaks = Array.from({ length: 100 }, (_, i) => (i >= 60 && i < 80 ? 1 : 0.2))
  assert.equal(u.guessStart(peaks, 100), 60)
  assert.equal(u.guessStart(peaks, 15), 0)
  assert.equal(u.clampStart(-2, 100), 0)
  assert.equal(u.clampStart(99, 100), 97)
  assert.equal(u.clampStart(12.34, 100), 12.3)
})
