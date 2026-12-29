// Songs made online: what is asked before something may cost money, and that an order is never repeated by itself. Every
// request is answered by a stub here; nothing reaches the backend or the service.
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

;(globalThis as unknown as { window: unknown }).window = globalThis

const { createPinia, setActivePinia } = await import('pinia')
const { useOnlineMusicStore } = await import('../src/stores/onlineMusic.ts')
const { billedKey, canStopOnline, forgetAsks, onlineOrder, onlineProblem, onlineTrouble, resumeAsks } = await import('../src/utils/onlineMusic.ts')

const info = {
  enabled: true, key_set: true, prices_url: '', keys_url: '', terms_url: '', duration: { min: 30, max: 360 }, max_style: 2000, max_count: 4,
  models: [{ id: 'acemusic1.1-preview', label: 'V1.1', notes: true }, { id: 'acemusic1.0', label: 'V1', notes: false }], jobs: [] as unknown[],
}
const form = { model: 'acemusic1.0', style: ' folk ', lyrics: '[Verse]\nla', instrumental: false, auto: true, duration: 180, title: '', count: 2 }

let calls: { url: string; method: string; body: string }[] = []
let answer: (url: string, method: string) => Response | Error
beforeEach(() => {
  calls = []
  answer = () => Response.json(info)
  setActivePinia(createPinia())
  globalThis.fetch = (async (url: string, init?: RequestInit) => {
    calls.push({ url: String(url), method: init?.method ?? 'GET', body: String(init?.body ?? '') })
    const a = answer(String(url), init?.method ?? 'GET')
    if (a instanceof Error) throw a
    return a
  }) as typeof fetch
})
const orders = () => calls.filter((c) => c.method === 'POST' && c.url.endsWith('/songs'))

test('the bill is said as it is known', () => {
  assert.deepEqual([true, false, null].map(billedKey), ['yes', 'no', 'unknown'])
})

test('asking about a lost order is a question first, fetching a billed song is not', () => {
  assert.equal(resumeAsks({ billed: null }), true)
  assert.equal(resumeAsks({ billed: false }), true)
  assert.equal(resumeAsks({ billed: true }), false)
  assert.equal(forgetAsks({ status: 'stopped' }), true)
  assert.equal(forgetAsks({ status: 'unconfirmed' }), true)
  assert.equal(forgetAsks({ status: 'done' }), false)
  assert.equal(canStopOnline('waiting'), true)
  assert.equal(canStopOnline('sending'), false)
})

test('the form is checked as the backend checks it', () => {
  assert.equal(onlineProblem(form, info), null)
  assert.equal(onlineProblem({ ...form, style: ' ' }, info), 'style')
  assert.equal(onlineProblem({ ...form, lyrics: '[Verse]\n\n[Chorus]' }, info), 'lyrics')
  assert.equal(onlineProblem({ ...form, lyrics: '', instrumental: true }, info), null)
  assert.equal(onlineProblem({ ...form, auto: false, duration: 20 }, info), 'length')
  assert.equal(onlineProblem({ ...form, auto: false, duration: Number('') }, info), 'length')
})

test('the order: never more songs than allowed, no words for an instrumental', () => {
  assert.deepEqual(onlineOrder(form, info), { model: 'acemusic1.0', style: 'folk', lyrics: '[Verse]\nla', instrumental: false, duration: null, title: '', count: 2, confirm_billing: true })
  const o = onlineOrder({ ...form, model: 'gone', instrumental: true, auto: false, count: 99 }, info)
  assert.deepEqual([o.model, o.lyrics, o.duration, o.count], ['acemusic1.1-preview', '', 180, 4])
})

test('known errors, and the rest as the service wrote it', () => {
  assert.equal(onlineTrouble('The ACE Music API does not accept this key'), 'key')
  // the backend's code goes before its text
  assert.equal(onlineTrouble('The ACE Music API does not accept this key', 'online_other_key'), 'otherKey')
  assert.equal(onlineTrouble('whatever', 'online_file_unavailable'), 'file')
  assert.equal(onlineTrouble('whatever', 'unknown_code'), 'other')
  assert.equal(onlineTrouble('The ACE Music API could not be reached: nothing was ordered'), 'unreachable')
  assert.equal(onlineTrouble('The answer to the order was lost, so it may have been made and billed.'), 'answerLost')
  assert.equal(onlineTrouble('strange'), 'other')
})

test('an order without an answer is sent once and said to be unsure', async () => {
  const store = useOnlineMusicStore()
  answer = (url, method) => (method === 'POST' ? new TypeError('failed to fetch') : Response.json(info))
  assert.equal(await store.order(onlineOrder(form, info)), false)
  assert.equal(orders().length, 1)
  assert.equal(store.unsure, true)
})

test('a refused order is not unsure; two presses send one order', async () => {
  const store = useOnlineMusicStore()
  answer = (url, method) => (method === 'POST' ? Response.json({ detail: 'style is empty' }, { status: 400 }) : Response.json(info))
  await Promise.all([store.order(onlineOrder(form, info)), store.order(onlineOrder(form, info))])
  assert.equal(orders().length, 1)
  assert.equal(store.unsure, false)
  assert.equal(store.error, 'style is empty')
})

test('the key goes to the backend in the body and stays nowhere in the store', async () => {
  const store = useOnlineMusicStore()
  answer = (url) => (url.endsWith('/key') ? Response.json({ key_set: true, checked: true }) : Response.json(info))
  assert.equal(await store.saveKey('not-a-real-value'), true)
  assert.ok(calls.every((c) => !c.url.includes('not-a-real-value')))
  assert.ok(!JSON.stringify(store.$state).includes('not-a-real-value'))
})
