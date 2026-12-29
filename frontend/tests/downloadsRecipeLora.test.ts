// Downloading (sizes, the order and limits of an archive), a song's settings file (what it names found on this computer,
// the refusals in words, the way into the form) and LoRA files looked at before they are copied.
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
const d = await import('../src/utils/downloads.ts')
const r = await import('../src/utils/recipe.ts')
const { loraKindOf, readLoraFile } = await import('../src/utils/loraFile.ts')
const { samePath, loraFromParams } = await import('../src/utils/aceMusicRefs.ts')
const { useTakes } = await import('../src/composables/useTakes.ts')
const { useAceMusicStore } = await import('../src/stores/aceMusic.ts')
const { useYue2Store } = await import('../src/stores/yue2.ts')
const { useGenQueueStore } = await import('../src/stores/genQueue.ts')
beforeEach(() => { kept.clear(); setActivePinia(createPinia()) })

const recipe = (over: Record<string, unknown> = {}) => ({
  version: 1, engine: 'ace_music', title: 'Snow', lyrics: '[Verse]\nla la\n\nla', seed: 42, duration: 180, settings: { caption: 'pop' }, notes: null,
  references: [], made_with: {}, ignored: [], ...over,
}) as Parameters<typeof r.recipeTake>[0]
const song = (id: number, title: string, over: Record<string, unknown> = {}) => ({ id, title, model: 'ace_music', ...over }) as never
const lora = (name: string, kind: 'dit' | 'lm' | null) => ({ name, path: `D:\\loras\\${name}.safetensors`, kind, size: 1, source: 'folder' as const, last_scale: null })

test('the size is told from the length; lossless ones roughly, and an unknown length tells nothing', () => {
  assert.deepEqual(d.sizeGuess('mp3', 200), { mb: 8, rough: false })
  assert.deepEqual(d.sizeGuess('opus', 200), { mb: 5, rough: false })
  assert.deepEqual(d.sizeGuess('wav', 200), { mb: 40, rough: true })
  assert.deepEqual(d.sizeGuess('mp3', 10), { mb: 0.4, rough: false })
  assert.equal(d.sizeGuess('mp3', null), null)
  assert.equal(d.sizeGuess('mp3', 0), null)
})

test('only the formats this computer makes are offered, and a remembered one that is gone gives way', () => {
  assert.deepEqual(d.offeredFormats(['wav', 'mp3', 'flac', 'ogg']), ['mp3', 'flac', 'wav', 'ogg'])
  assert.deepEqual(d.missingFormats(['wav', 'mp3', 'flac', 'ogg']), ['m4a', 'opus'])
  assert.deepEqual(d.offeredFormats(undefined), ['mp3', 'flac', 'wav'])
  assert.deepEqual(d.missingFormats(undefined), [])
  assert.equal(d.usableFormat('opus', ['mp3', 'wav']), 'mp3')
  assert.equal(d.usableFormat('wav', ['mp3', 'wav']), 'wav')
})

test('an archive goes in the order of the screen, each song once; ones out of sight go last', () => {
  assert.deepEqual(d.archiveOrder([5, 9, 1, 7, 5], [1, 5, 7]), [1, 5, 7, 9])
  assert.equal(d.ARCHIVE_MAX, 200)
  assert.equal(d.archiveUrl([3, 1], 'mp3', { stems: ['vocals', 'instrumental'], album: ' Зима & снег ' }), `/api/tracks/export.zip?${new URLSearchParams({ ids: '3,1', format: 'mp3', stems: 'vocals,instrumental', album: 'Зима & снег' })}`)
  assert.equal(d.archiveUrl([3], 'wav', { album: '  ' }), '/api/tracks/export.zip?ids=3&format=wav')
})

test('what an archive would lack: a missing part leaves its song in and is said once', () => {
  const p = (id: number, code: string, stem: string | null = null) => ({ id, title: 'x', reason: '', code, stem })
  const problems = [p(1, 'no_stem', 'vocals'), p(1, 'no_stem', 'instrumental'), p(2, 'audio_missing'), p(4, 'track_not_found'), p(5, 'new_code')]
  assert.deepEqual(d.problemLines(problems).map((x) => [x.id, x.key]), [[1, 'stem'], [2, 'file'], [4, 'deleted'], [5, 'other']])
  assert.deepEqual(d.withParts({ ok: [1, 3], problems }), [3])
})

test('why a settings file is refused', () => {
  assert.equal(r.recipeProblem(400, 'the recipe was made by a newer Remiqora: update to open it'), 'newer')
  assert.equal(r.recipeProblem(400, "the recipe is for an engine this Remiqora does not have ('x')"), 'engine')
  assert.equal(r.recipeProblem(400, 'this file is not a song recipe'), 'notRecipe')
  assert.equal(r.recipeProblem(400, 'the recipe does not say its version'), 'notRecipe')
  assert.equal(r.recipeProblem(413, 'the file is larger than 1 MB'), 'notRecipe')
  assert.equal(r.recipeProblem(400, 'seed must be a whole number'), 'damaged')
  assert.equal(r.recipeProblem(500, 'oops'), 'failed')
  assert.equal(r.sungLines('[Verse]\nla la\n\n[Chorus]\nla'), 2)
})

test('a song is found by its name only when there is one such song', () => {
  const ref = { kind: 'cover' as const, title: ' snow ' }
  assert.equal(r.matchSong(ref, [song(1, 'Snow'), song(2, 'Rain')])?.id, 1)
  assert.equal(r.matchSong(ref, [song(1, 'Snow'), song(2, 'SNOW')]), null)
  assert.equal(r.matchSong({ kind: 'cover', title: '' }, [song(1, '')]), null)
  assert.equal(r.matchSong({ kind: 'retake', title: 'Snow' }, [song(1, 'Snow')]), null)
  assert.equal(r.matchSong({ kind: 'continue', title: 'Snow' }, [song(1, 'Snow')]), null)
  assert.equal(r.matchSong({ kind: 'continue', title: 'Snow' }, [song(1, 'Snow', { model: 'yue2', can_continue: true })])?.id, 1)
})

test('a singer is ready when the same passage was prepared here', () => {
  const v = { id: 1, track_id: 7, title: 'Snow', start: 72.5, end: 87, lyrics: 'la', used_at: '' }
  assert.equal(r.matchVoice({ kind: 'singer', title: 'Snow', start: 72.52 }, [v]), v)
  assert.equal(r.matchVoice({ kind: 'singer', title: 'Snow', start: 10 }, [v]), null)
  assert.equal(r.matchVoice({ kind: 'singer', title: 'Snow', start: 72.5 }, [v], 8), null)
})

test('a LoRA is found by its name, for its own part of the engine first', () => {
  const all = [lora('kino', 'lm'), lora('kino', null), lora('Kino', 'dit')]
  assert.equal(r.matchLora({ kind: 'dit_lora', title: 'kino.safetensors' }, all), all[2])
  assert.equal(r.matchLora({ kind: 'lm_lora', title: 'KINO' }, all), all[0])
  assert.equal(r.matchLora({ kind: 'lm_lora', title: 'kino' }, [lora('kino', 'dit')]), null)
  assert.equal(r.matchLora({ kind: 'dit_lora', title: 'kino' }, [lora('kino', null)])?.kind, null)
})

test('the file goes into the form as a repeated take: chosen references in, the others out, the notes as given', () => {
  const am = useAceMusicStore()
  const refs = [{ kind: 'singer', title: 'A', start: 5, end: 20 }, { kind: 'style', title: 'B', start: 100, end: 120, turn: true }, { kind: 'lm_lora', title: 'kino', scale: 0.7 }, { kind: 'dit_lora', title: 'x' }]
  const voice = { trackId: 7, title: 'A', start: 5, end: 20, lyrics: 'la' }
  useTakes().reuse(r.recipeTake(recipe({ references: refs, notes: { abc: 'X:1\nK:C\nC', given: true } }), [
    { song: { id: 7, title: 'A', durationSec: 60 }, voice }, { song: { id: 8, title: 'B', durationSec: 60 } }, { lora: { path: '/l/kino.safetensors', name: 'kino' } }, undefined,
  ]))
  const ins = am.pendingInsert as unknown as Record<string, unknown>
  assert.deepEqual(ins.voice, voice)
  // the chosen song is shorter than the passage of the file: its beginning
  assert.deepEqual(ins.styleRef, { trackId: 8, title: 'B', start: 0, end: 20, stronger: true })
  assert.deepEqual(ins.lmLora, { path: '/l/kino.safetensors', scale: 0.7 })
  assert.equal(ins.ditLora, null)
  assert.equal(ins.seed, 42)

  useTakes().reuse(r.recipeTake(recipe({ notes: { abc: 'X:1\nK:C\nC', given: true } })))
  assert.deepEqual([am.pendingInsert?.melody, am.pendingInsert?.score], ['notes', 'X:1\nK:C\nC'])
  useTakes().reuse(r.recipeTake(recipe({ notes: { abc: 'X:1\nK:C\nC', given: false } })))
  assert.equal(am.pendingInsert?.score, undefined)
})

test('a YuE2 file: its notes only when the song was sung to them', () => {
  const yue = useYue2Store()
  const file = (given: boolean) => recipe({ engine: 'yue2', settings: { style: 'rock', cot: 'full', precision: 'bf16' }, notes: { abc: 'X:1', given } })
  useTakes().reuse(r.recipeTake(file(true)))
  const first = yue.pendingParamsInsert as Record<string, unknown>
  assert.deepEqual([first.abc, first.style, first.cot, first.precision, first.seed], ['X:1', 'rock', 'full', 'bf16', 42])
  useTakes().reuse(r.recipeTake(file(false)))
  assert.equal((yue.pendingParamsInsert as Record<string, unknown>).abc, undefined)
})

test('both LoRAs go with a job, each under its own name', async () => {
  let job: { save: Record<string, unknown> } | undefined
  useGenQueueStore().submit = (async (_: string, jobs: { save: Record<string, unknown> }[]) => { job = jobs[0] }) as never
  await useAceMusicStore().generate({ caption: 'pop', lyrics: 'la', count: 1, melody: 'new', ditLora: { path: '/l/a.safetensors', scale: 1 }, lmLora: { path: '/l/b.safetensors', scale: 0.5 } } as never)
  assert.deepEqual(job?.save.dit_lora, { path: '/l/a.safetensors', scale: 1, name: 'a' })
  assert.deepEqual(job?.save.lm_lora, { path: '/l/b.safetensors', scale: 0.5, name: 'b' })
  assert.deepEqual(loraFromParams(job?.save.params as Record<string, unknown>, 'lm_lora'), { path: '/l/b.safetensors', scale: 0.5 })
  assert.ok(samePath('D:\\Loras\\a.safetensors', 'd:/loras/A.safetensors'))
  assert.equal(samePath('/l/a', '/l/A'), false)
})

test('a LoRA file is read before it is copied', async () => {
  const file = (header: object, name = 'x.safetensors') => {
    const text = new TextEncoder().encode(JSON.stringify(header))
    const size = new Uint8Array(8)
    new DataView(size.buffer).setBigUint64(0, BigInt(text.length), true)
    return new File([size, text], name)
  }
  const pair = (base: string) => ({ [`${base}.lora_A.weight`]: {}, [`${base}.lora_B.weight`]: {} })
  assert.deepEqual(await readLoraFile(file(pair('base_model.model.model.language_model.layers.0.q')), 1e9), { fits: true, kind: 'lm' })
  assert.deepEqual(await readLoraFile(file(pair('transformer.blocks.0.q')), 1e9), { fits: true, kind: 'dit' })
  assert.deepEqual(await readLoraFile(file(pair('layers.0.q')), 1e9), { fits: true, kind: null })
  assert.equal(loraKindOf({ __metadata__: { target: 'lm' }, ...pair('layers.0.q') }), 'lm')
  assert.deepEqual(await readLoraFile(file({ 'model.weight': {} }), 1e9), { fits: false })
  assert.deepEqual(await readLoraFile(file(pair('a'), 'x.bin'), 1e9), { fits: false })
  assert.deepEqual(await readLoraFile(file(pair('a')), 20), { fits: false })
  assert.deepEqual(await readLoraFile(new File(['not a lora at all'], 'x.safetensors'), 1e9), { fits: false })
})
