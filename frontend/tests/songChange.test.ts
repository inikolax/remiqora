// "Change the song" (ACE Music 0.4.3): the passage and the ticked lines become the retake of a job, the limits are said
// before it is sent, a remix of the form, and the window's store (the backend answered by a stub).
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
const { changeJob, useSongChangeStore } = await import('../src/stores/songChange.ts')
const { useTakes } = await import('../src/composables/useTakes.ts')
const c = await import('../src/utils/songChange.ts')

const LYRICS = '[Verse]\none\ntwo\n\n[Chorus]\nthree\nfour'
//               0       1    2    3  4         5      6
const SRC = { trackId: 7, caption: 'folk, guitar', lyrics: LYRICS, duration: 100 }
type Draft = ReturnType<typeof c.newDraft>
const draft = (over: Partial<Draft>): Draft => ({ ...c.newDraft({ duration: 100, lyrics: LYRICS }), from: 40, to: 55, ...over })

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
beforeEach(() => {
  kept.clear()
  calls = []
  answers = {}
  setActivePinia(createPinia())
})

// ---- replace
test('a replaced part with its lines rewritten: the whole new lyrics and the line after them', () => {
  assert.deepEqual(c.retakeOf(draft({ lines: [1, 2], edits: { 2: 'TWO' } }), SRC), {
    track_id: 7, seconds: 40, until: 55, next_line: 6, lyrics: '[Verse]\none\nTWO\n\n[Chorus]\nthree\nfour',
  })
})
test('ticked but unchanged words are not sent; nothing ticked: the next line is not known', () => {
  assert.deepEqual(c.retakeOf(draft({ lines: [1, 1] }), SRC), { track_id: 7, seconds: 40, until: 55, next_line: 3 })
  assert.deepEqual(c.retakeOf(draft({}), SRC), { track_id: 7, seconds: 40, until: 55, next_line: 0 })
})
test('the last lines: nothing is sung after, one past the end', () => {
  assert.equal(c.retakeOf(draft({ lines: [5, 6] }), SRC).next_line, 8)
})
test('one line rewritten as two moves the next line; an emptied line leaves', () => {
  const two = c.retakeOf(draft({ lines: [1, 1], edits: { 1: '' } }), SRC)
  assert.equal(two.lyrics, '[Verse]\ntwo\n\n[Chorus]\nthree\nfour')
  assert.equal(two.next_line, 2)
})
test('the next line said by hand, or left out', () => {
  assert.equal(c.retakeOf(draft({ lines: [1, 1], after: 5 }), SRC).next_line, 6)
  assert.equal(c.retakeOf(draft({ lines: [1, 1], after: -1 }), SRC).next_line, 0)
})
test('a length of its own is sent, the old one is not; a song without words has no next line', () => {
  assert.equal(c.retakeOf(draft({ length: 20 }), SRC).length, 20)
  assert.equal(c.retakeOf(draft({ length: 15 }), SRC).length, undefined)
  assert.deepEqual(c.retakeOf(draft({ lyrics: '' }), { ...SRC, lyrics: '' }), { track_id: 7, seconds: 40, until: 55 })
})
test('ticks are one run of lines', () => {
  const lines = c.linesOf(LYRICS)
  assert.deepEqual(c.tickLine(null, 2, lines), [2, 2])
  assert.deepEqual(c.tickLine([2, 2], 5, lines), [2, 5])
  assert.deepEqual(c.tickLine([2, 5], 2, lines), [5, 5])
  assert.deepEqual(c.tickLine([2, 5], 5, lines), [2, 2])
  assert.equal(c.tickLine([2, 2], 2, lines), null)
})

// ---- insert, cut, end
test('inserted music: a place and a length; with words, after the line chosen', () => {
  assert.deepEqual(c.retakeOf(draft({ action: 'insert', insertLength: 8 }), SRC), { track_id: 7, seconds: 40, until: 40, length: 8, next_line: 0 })
  assert.deepEqual(c.retakeOf(draft({ action: 'insert', withWords: true, words: 'new\nlines', afterLine: 2 }), SRC), {
    track_id: 7, seconds: 40, until: 40, length: 8, next_line: 8, lyrics: '[Verse]\none\ntwo\nnew\nlines\n\n[Chorus]\nthree\nfour',
  })
})
test('a cut has no length; its lines leave the lyrics only when asked', () => {
  assert.deepEqual(c.retakeOf(draft({ action: 'cut', lines: [5, 6] }), SRC), { track_id: 7, seconds: 40, until: 55, length: 0 })
  assert.equal(c.retakeOf(draft({ action: 'cut', lines: [5, 6], dropLines: true }), SRC).lyrics, '[Verse]\none\ntwo')
})
test('a new end: the second alone keeps the notes; words from a line, a length of the whole song', () => {
  const plain = c.retakeOf(draft({ action: 'end' }), SRC)
  assert.deepEqual(plain, { track_id: 7, seconds: 40 })
  assert.equal(c.losesNotes(plain), false)
  const words = c.retakeOf(draft({ action: 'end', endLine: 5, endWords: '[Chorus]\nother' }), SRC)
  assert.equal(words.lyrics, '[Verse]\none\ntwo\n\n[Chorus]\nother')
  assert.equal(c.losesNotes(words), true)
  assert.deepEqual(c.retakeOf(draft({ action: 'end', total: 130 }), SRC), { track_id: 7, seconds: 40, until: 100, length: 90 })
})

// ---- another version
test('another version: how far, and nothing of a passage', () => {
  assert.deepEqual(c.retakeOf(draft({ action: 'variation', strength: 0.5, lines: [1, 2] }), SRC), { track_id: 7, rerender: true, strength: 0.5 })
  assert.deepEqual(c.retakeOf(draft({ action: 'variation', strength: 1, hissyfilter: 0, caption: 'rock' }), SRC), { track_id: 7, rerender: true, strength: 1, hissyfilter: 0, caption: 'rock' })
})

// ---- what the engine would refuse
test('the opening can only be cut', () => {
  assert.equal(c.problemOf(draft({ from: 0 }), SRC), 'opening')
  assert.equal(c.problemOf(draft({ action: 'insert', from: 1 }), SRC), 'opening')
  assert.equal(c.problemOf(draft({ action: 'cut', from: 0 }), SRC), null)
  assert.equal(c.problemOf(draft({ from: 3 }), SRC), null)
})
test('lengths: ten minutes at most, something left, no emptied field', () => {
  const long = { ...SRC, duration: 595 }
  assert.equal(c.problemOf(draft({ action: 'insert', insertLength: 6 }), long), 'tooLong')
  assert.equal(c.problemOf(draft({ action: 'insert', insertLength: 5 }), long), null)
  assert.equal(c.problemOf(draft({}), { ...SRC, duration: 601 }), 'trackLong')
  assert.equal(c.problemOf(draft({ action: 'cut', from: 0, to: 100 }), SRC), 'nothingLeft')
  assert.equal(c.problemOf(draft({ length: NaN }), SRC), 'shortInsert')
  assert.equal(c.problemOf(draft({ action: 'end', total: 30 }), SRC), 'total')
})
test('words asked for are written and placed', () => {
  assert.equal(c.problemOf(draft({ action: 'insert', withWords: true }), SRC), 'insertWords')
  assert.equal(c.problemOf(draft({ action: 'insert', withWords: true, words: 'x' }), SRC), 'insertLine')
  assert.equal(c.problemOf(draft({ action: 'end', endLine: 5 }), SRC), 'endWords')
  assert.equal(c.problemOf(draft({ caption: 'x'.repeat(4097) }), SRC), 'text')
})
test('what this install lacks: an own song needs no listening model, the plain new end nothing but the engine', () => {
  const no = { ace_music: true, ace_music_edit: false, ace_music_edit_reason: 'engine_too_old', ace_music_encode: false, ace_music_encode_reason: 'encoder_missing' } as const
  assert.equal(c.changeReason(no, 'end', true), null)
  assert.equal(c.changeReason(no, 'cut', true)?.reason, 'engine_too_old')
  assert.equal(c.changeReason(no, 'end', false)?.reason, 'encoder_missing')
  assert.equal(c.changeReason({ ace_music: false }, 'end', true)?.reason, 'not_installed')
})

// ---- the finished change
test('where the joins are, and the same place in the other version', () => {
  const cut = c.spanOf({ retake_of: 7, retake: { seconds: 40, until: 55, length: 0 } }, 100)!
  assert.deepEqual(cut, { kind: 'cut', from: 40, oldTo: 55, newTo: 40 })
  assert.equal(c.samePlace(60, cut, true), 45)
  assert.equal(c.samePlace(45, cut, false), 60)
  assert.equal(c.samePlace(20, cut, true), 20)
  assert.equal(c.spanOf({ retake_of: 7, retake: { seconds: 40, until: 55 } }, 100)?.kind, 'replace')
  assert.equal(c.spanOf({ retake_of: 7, retake: { seconds: 40, until: 40, length: 8 } }, 100)?.newTo, 48)
  assert.equal(c.spanOf({ retake_of: 7, retake_seconds: 30 })?.kind, 'end')
  assert.equal(c.spanOf({}), null)
})
test('a changed take stays in its song whatever its words are', () => {
  const am = useAceMusicStore()
  const row = (id: number, lyrics: string, params = {}): any => ({ id: `t${id}`, dbId: id, status: 'done', createdAt: id, title: 'Snow', caption: 'folk', lyrics, seed: null, durationSec: 100, wallSec: 1, progress: 100, params })
  am.jobs = [row(1, 'one'), row(2, 'other', { retake_of: 1, retake: { seconds: 40, until: 55 } }), row(3, 'third')]
  assert.deepEqual(useTakes().songs.value.map((s) => s.takes.map((x) => x.dbId)).sort(), [[1, 2], [3]])
})

// ---- the job and the window
test('the job: the new words are the take\'s, the cut is kept without them, a cut-out part is one take', () => {
  const job = changeJob(draft({ lines: [1, 1], edits: { 1: 'ONE' }, takes: 2, seed: 5 }), SRC, { title: 'Snow', params: {} })
  assert.equal(job.takes, 2)
  assert.equal(job.request.seed, 5)
  assert.equal(job.save.title, 'Snow')
  assert.match(job.save.lyrics!, /ONE/)
  assert.deepEqual(job.save.params!.retake, { seconds: 40, until: 55, next_line: 3 })
  assert.equal(job.save.params!.retake_of, 7)
  assert.equal(changeJob(draft({ action: 'cut', takes: 3 }), SRC, { title: 'Snow', params: {} }).takes, 1)
})
const SONG = { trackId: 7, title: 'Snow', name: 'Snow', n: 2, origin: 'upload' as const, durationSec: null, hasNotes: false, lyrics: '', caption: 'Snow', params: {} }
test('a track ACE Music did not make is prepared first; its length comes from the audio', async () => {
  answers['GET /api/ace-music/edit-track/7'] = [{ body: { track_id: 7, engine_song: false, prepared: false, caption: 'Snow', lyrics: '' } }]
  const s = useSongChangeStore()
  await s.openFor(SONG)
  assert.equal(s.view, 'prepare')
  s.setDuration(90)
  assert.deepEqual([s.draft.from, s.draft.to], [30, 45])
  answers['POST /api/ace-music/edit'] = [{ body: { id: 'e1', status: 'ready', progress: null, error: null, track_id: 7 } }]
  await s.prepare()
  assert.equal(s.view, 'edit')
  assert.equal(s.prepared, true)
})
test('what was typed for it is there the next time', async () => {
  answers['GET /api/ace-music/edit-track/7'] = [{ body: { track_id: 7, engine_song: false, prepared: true, caption: 'Snow', lyrics: '' } }]
  const s = useSongChangeStore()
  await s.openFor(SONG)
  s.draft.caption = 'folk'
  s.setLyrics('la la')
  s.close()
  await s.openFor(SONG)
  assert.equal(s.draft.caption, 'folk')
  assert.equal(s.draft.lyrics, 'la la')
})
test('a finished job opens the comparison, a failed one comes back to the choice', async () => {
  const s = useSongChangeStore()
  answers['GET /api/ace-music/edit-track/7'] = [{ body: { track_id: 7, engine_song: true, prepared: true, caption: 'folk', lyrics: '' } }]
  await s.openFor({ ...SONG, origin: 'ace_music', durationSec: 100, params: { session_id: 'x' } })
  assert.equal(s.view, 'edit')
  Object.assign(s, { view: 'making', jobId: 4, waiting: [4] })
  await s.follow([{ id: 4, status: 'failed', error: 'boom', tracks: [] } as any])
  assert.equal(s.view, 'edit')
  assert.deepEqual(s.waiting, [])
  Object.assign(s, { view: 'making', jobId: 5, waiting: [5] })
  answers['GET /api/tracks'] = [{ body: { data: [{ id: 7, title: 'Snow', params: {}, duration_ms: 100000, audio_url: '/a/7' }] } }]
  await s.follow([{ id: 5, status: 'done', error: null, tracks: [{ id: 9, title: 'Snow', params: { retake_of: 7 }, duration_ms: 90000, audio_url: '/a/9' }] } as any])
  assert.equal(s.view, 'compare')
  assert.equal(s.madeSeq, 1)
  assert.equal(s.versions[0].id, 9)
  assert.equal(s.original?.id, 7)
})

// ---- a remix
const REMIX = { trackId: 3, title: 'Water', hasNotes: true, sourceBpm: 104, chords: true, bpm: null }
test('a remix: the song, its tempo and its chords; nothing else says the melody', async () => {
  const am = useAceMusicStore()
  answers['POST /api/jobs'] = [{ body: [] }]
  const go = async (over: object): Promise<any> => {
    calls = []
    await am.generate({ caption: 'techno', lyrics: 'la', duration: null, seed: null, count: 1, melody: 'plan', remix: { ...REMIX, ...over } } as any).catch(() => undefined)
    const body = calls.find((x) => x.method === 'POST' && x.url === '/api/jobs')!.body
    return JSON.parse(body.get('spec')).batch[0]
  }
  let job = await go({})
  assert.equal(job.request.remix_of, 3)
  for (const k of ['cover_of', 'score', 'abc', 'voice', 'bpm', 'score_chords']) assert.equal(k in job.request, false, k)
  assert.equal(job.save.params.remix_title, 'Water')
  job = await go({ chords: false, bpm: 174 })
  assert.equal(job.request.score_chords, false)
  assert.equal(job.request.bpm, 174)
})
test('a remix takes the place of a cover and a singer, and they of it', () => {
  const am = useAceMusicStore()
  am.coverSource = { trackId: 1, title: 'x', origin: null }
  am.setRemix(REMIX)
  assert.equal(am.coverSource, null)
  am.setSinger({ trackId: 1, title: 'x', start: 0, end: 15, lyrics: 'la' })
  assert.equal(am.remixSource, null)
})
test('the pace the melody keeps when the tempo is far from its own', () => {
  assert.equal(c.melodyPace(174, 104), 87)
  assert.equal(c.melodyPace(120, 104), null)
  assert.equal(c.melodyPace(60, 130), 120)
  assert.equal(c.remixBpmOk(301), false)
})

test('the song to remix survives the draft; a damaged one is dropped', () => {
  const r = { trackId: 3, title: 'Song', hasNotes: true, sourceBpm: 90, chords: false, bpm: null }
  assert.deepEqual(c.remixFromDraft(JSON.stringify(r)), r)
  for (const bad of ['', 'nonsense', '[]', '{"trackId":"3","title":"x"}']) assert.equal(c.remixFromDraft(bad), null)
})
