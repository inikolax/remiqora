// What an ACE Music song takes from other songs and is told beside them (the sound by reference, a cover's options, the
// hiss filter, a LoRA, a plan): the job it makes, a take's settings back in the form, what cannot go together.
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
put('fetch', async () => new Response('{}', { status: 200 }))

const { createPinia, setActivePinia } = await import('pinia')
const { useAceMusicStore } = await import('../src/stores/aceMusic.ts')
const { useGenQueueStore } = await import('../src/stores/genQueue.ts')
const { useSingerStore } = await import('../src/stores/singer.ts')
const { useTakes } = await import('../src/composables/useTakes.ts')
const r = await import('../src/utils/aceMusicRefs.ts')
const p = await import('../src/utils/aceMusicPlan.ts')

const SINGER = { trackId: 7, title: 'Snow', start: 72.5, end: 87.2, lyrics: 'the snow lies down' }
const SOUND = { trackId: 5, title: 'Neon', start: 30, end: 50, stronger: true }
const COVER = { trackId: 3, title: 'Water', origin: null }

beforeEach(() => { kept.clear(); setActivePinia(createPinia()) })

/** What generate() hands to the queue. */
async function entryOf(over: object): Promise<any> {
  let sent: any = null
  const queue = useGenQueueStore()
  queue.submit = (async (_engine: string, batch: unknown[]) => { sent = batch[0]; return [] }) as typeof queue.submit
  await useAceMusicStore().generate({ caption: 'pop', lyrics: '[Verse]\nla la', duration: null, seed: 1, count: 1, ...over })
  return sent
}
/** A take with these params, as the library gives it. */
const takeOf = (params: Record<string, unknown>): any => ({ engine: 'ace_music', params, job: { id: 'saved_1', dbId: 1, caption: 'pop', lyrics: 'la la', seed: 4, durationSec: 100, hasAbc: false, params } })
async function reused(params: Record<string, unknown>): Promise<any> {
  useTakes().reuse(takeOf(params))
  await new Promise((done) => setTimeout(done, 0))
  return useAceMusicStore().pendingInsert
}

test('the sound by reference: request.style, and style_ref in the take (its `style` is the description)', async () => {
  const e = await entryOf({ styleRef: SOUND })
  assert.deepEqual(e.request.style, { track_id: 5, start: 30, slot: true, turn: true })
  assert.deepEqual(e.save.params.style_ref, { track_id: 5, start: 30, end: 50, slot: true, turn: true })
  assert.equal(e.save.params.style_title, 'Neon')
  assert.equal(e.save.style, 'pop')
  assert.equal('style' in e.save.params, false)
  assert.equal((await entryOf({ styleRef: { ...SOUND, stronger: false } })).request.style.turn, false)
})

test('the sound goes with a singer and with a cover', async () => {
  const sung = await entryOf({ styleRef: SOUND, voice: SINGER })
  assert.equal(sung.request.voice.track_id, 7)
  assert.equal(sung.request.style.track_id, 5)
  const cover = await entryOf({ styleRef: SOUND, coverOf: 3, cover: COVER })
  assert.equal(cover.request.cover_of, 3)
  assert.equal(cover.request.style.track_id, 5)
})

test('a cover: only the options that are set are sent, and none without a cover', async () => {
  const plain = await entryOf({ coverOf: 3, cover: { ...COVER, octaves: 0, semitones: null, bpm: null, newChords: false } })
  assert.deepEqual(Object.keys(plain.request).filter((k) => k.startsWith('score')), [])
  assert.equal(plain.save.params.cover_title, 'Water')
  const moved = await entryOf({ coverOf: 3, cover: { ...COVER, octaves: -1, semitones: 3, bpm: 96, newChords: true } })
  assert.deepEqual([moved.request.score_octaves, moved.request.score_semitones, moved.request.score_bpm, moved.request.score_chords], [-1, 3, 96, false])
  assert.equal(moved.save.params.score_octaves, -1)
  assert.equal(moved.save.params.score_chords, false)
  const none = await entryOf({ cover: { ...COVER, semitones: 3 } })
  assert.equal('score_semitones' in none.request, false)
})

test('the hiss filter and the LoRA: sent when set, the LoRA beside the job (it restarts the engine)', async () => {
  const e = await entryOf({ hissyfilter: 0.6, ditLora: { path: 'D:\\loras\\kino.safetensors', scale: 0.8 } })
  assert.equal(e.request.hissyfilter, 0.6)
  assert.equal(e.save.params.hissyfilter, 0.6)
  assert.deepEqual(e.save.dit_lora, { path: 'D:\\loras\\kino.safetensors', scale: 0.8, name: 'kino' })
  assert.equal('dit_lora' in e.request, false)
  const off = await entryOf({ hissyfilter: null, ditLora: null })
  assert.equal('hissyfilter' in off.request, false)
  assert.equal('dit_lora' in off.save, false)
})

test('a song by its plan: the fields go flat, and "keep my style" is not sent beside the plan\'s description', async () => {
  const e = await entryOf({ planCaption: ' A warm ballad. ', language: 'ru', bpm: 96, keyscale: 'A minor', timesignature: 4, duration: 168, seed: 77, lockCaption: true })
  assert.equal(e.request.plan_caption, 'A warm ballad.')
  assert.equal(e.request.caption, 'pop')
  assert.equal('lock_caption' in e.request, false)
  assert.deepEqual([e.request.language, e.request.bpm, e.request.keyscale, e.request.timesignature, e.request.duration, e.request.seed], ['ru', 96, 'A minor', 4, 168, 77])
  assert.equal(e.save.params.plan_caption, 'A warm ballad.')
  assert.equal((await entryOf({ lockCaption: true })).request.lock_caption, true)
})

test('a repeated take brings its sound, cover, filter, LoRA and plan back', async () => {
  const ins = await reused({
    caption: 'pop', style_ref: { track_id: 5, start: 30, end: 50, slot: true, turn: true }, style_title: 'Neon',
    cover_of: 3, cover_title: 'Water', score_octaves: -1, score_chords: false, score_bpm: 96,
    hissyfilter: 0.4, dit_lora: { path: '/loras/kino', scale: 0.8, name: 'kino' }, plan_caption: 'A warm ballad.', language: 'ru', timesignature: '3/4',
  })
  assert.deepEqual(ins.styleRef, SOUND)
  assert.deepEqual(ins.cover, { ...COVER, octaves: -1, semitones: null, bpm: 96, newChords: true })
  assert.equal(ins.hissyfilter, 0.4)
  assert.deepEqual(ins.ditLora, { path: '/loras/kino', scale: 0.8 })
  assert.deepEqual(ins.keptPlan, { planCaption: 'A warm ballad.', language: 'ru', caption: 'pop', lyrics: 'la la' })
  assert.equal(ins.timesignature, 3)
  assert.equal('melody' in ins, false)
})

test('a repeated take without them takes the form\'s off; a take with a singer brings no cover', async () => {
  const ins = await reused({ caption: 'pop' })
  assert.deepEqual([ins.styleRef, ins.cover, ins.hissyfilter, ins.ditLora, ins.keptPlan], [null, null, null, null, null])
  const sung = await reused({ voice: { track_id: 7, start: 72.5, end: 87.2, lyrics: 'x' }, cover_of: 3 })
  assert.equal(sung.cover, null)
  assert.equal(sung.voice.trackId, 7)
})

test('an insert and its undo: the sound, the cover with its options and the plan go and come back', () => {
  const am = useAceMusicStore()
  am.setStyleRef(SOUND)
  am.coverSource = { ...COVER, semitones: 2 }
  am.keptPlan = { planCaption: 'x', language: '', caption: 'a', lyrics: 'b' }
  const next = { styleRef: null, cover: null, keptPlan: null }
  const undo = am.singerSnapshot(next)
  am.applySinger(next, true)
  assert.deepEqual([am.styleRef, am.coverSource, am.keptPlan], [null, null, null])
  am.applySinger(undo, false)
  assert.deepEqual(am.styleRef, SOUND)
  assert.equal(am.coverSource?.semitones, 2)
  assert.equal(am.keptPlan?.planCaption, 'x')
})

test('what cannot be taken together', () => {
  const none = { voice: false, sound: false, melody: false }
  const s = { singer: false, preparing: false, cover: false, remix: false, picked: none }
  assert.deepEqual((['voice', 'sound', 'melody'] as const).map((x) => r.roleBlock(x, s)), [null, null, null])
  assert.equal(r.roleBlock('voice', { ...s, cover: true }), 'coverFirst')
  assert.equal(r.roleBlock('voice', { ...s, remix: true }), 'remixFirst')
  assert.equal(r.roleBlock('voice', { ...s, preparing: true }), 'preparing')
  assert.equal(r.roleBlock('melody', { ...s, singer: true }), 'singerFirst')
  assert.equal(r.roleBlock('melody', { ...s, picked: { ...none, voice: true } }), 'together')
  assert.equal(r.roleBlock('voice', { ...s, picked: { ...none, melody: true } }), 'together')
  assert.equal(r.roleBlock('sound', { singer: true, preparing: true, cover: true, remix: true, picked: { voice: true, sound: true, melody: true } }), null)
})

test('the window: the melody and the sound of one song; the sound is taken with the passage chosen', async () => {
  const w = useSingerStore()
  const am = useAceMusicStore()
  const song = { id: 3, title: 'Water', origin: null }
  w._pick()
  Object.assign(w.roles, { sound: true, melody: true })
  await w.takeSong(song)
  assert.equal(w.step, 'sound')
  assert.equal(am.pendingInsert, null)
  w.sound!.start = 90
  await w.acceptSound(100)
  assert.deepEqual(am.styleRef, { trackId: 3, title: 'Water', start: 90, end: 100, stronger: false })
  assert.equal(am.pendingInsert?.cover?.trackId, 3)
  assert.equal(w.open, false)
})

test('the draft keeps the sound and the cover; anything else is dropped', () => {
  assert.deepEqual(r.styleFromDraft(r.refToDraft(SOUND)), SOUND)
  assert.deepEqual(r.coverFromDraft(r.refToDraft({ ...COVER, octaves: 1 })), { ...COVER, octaves: 1 })
  assert.equal(r.styleFromDraft('{"trackId":"5"}'), null)
  assert.equal(r.coverFromDraft('nonsense'), null)
  assert.equal(p.keptPlanFromDraft('{"planCaption":1}'), null)
})

test('a LoRA\'s path: as Windows copies it, and only a full one', () => {
  assert.equal(r.cleanPath(' "D:\\loras\\kino.safetensors" '), 'D:\\loras\\kino.safetensors')
  assert.deepEqual(['D:\\a', 'd:/a', '\\\\nas\\a', '/home/a', 'loras/a', 'a.safetensors'].map(r.isFullPath), [true, true, true, true, false, false])
  assert.equal(r.loraName('/loras/soft-piano/'), 'soft-piano')
})

test('the plan as the backend gives it, and what ACE Music would refuse of it', () => {
  const plan = p.planFromApi({ plan_caption: 'A ballad.', bpm: 104, keyscale: 'Bb minor', timesignature: '4', language: 'ru', duration: 168 })
  assert.deepEqual(plan, { planCaption: 'A ballad.', bpm: 104, keyscale: 'B♭ minor', timesignature: 4, language: 'ru', duration: 168 })
  assert.equal(p.planProblem(plan), null)
  assert.equal(p.planProblem({ ...plan, planCaption: ' ' }), 'caption')
  assert.equal(p.planProblem({ ...plan, bpm: 20 }), 'bpm')
  assert.equal(p.planProblem({ ...plan, duration: 5 }), 'length')
  assert.deepEqual(p.planFromApi(null), { planCaption: '', bpm: null, keyscale: '', timesignature: null, language: '', duration: null })
  assert.deepEqual([p.readLength('2:48'), p.readLength('90'), p.readLength(''), p.readLength('a')], [168, 90, null, null])
  assert.equal(p.moveKey('A minor', 3), 'C minor')
  assert.equal(p.moveKey('C major', -1), 'B major')
  assert.equal(p.planErrorKey('a take is being generated: wait for it'), 'takeRunning')
})
