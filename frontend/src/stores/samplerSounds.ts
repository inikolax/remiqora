import { acceptHMRUpdate, defineStore } from 'pinia'
import * as tracksApi from '../api/tracks'
import type { SavedTrack } from '../api/tracks'
import type { Sa3ModelId } from '../api/stableAudio'
import { buildInstrument, buildKit, detectPitch, sliceBuffer } from '../audio/samplerAudio'
import {
  CLEAR_PITCH, acceptInHole, acceptRoot, buildRange, dedupeCleaner, dropFarZones, extensionRoots, holeAsks, holeTarget,
  loopPeriod, midiLabel, newRoots, rangeHoles, rangeTriedCovers, variantNote, zoneRoots,
} from '../audio/samplerMath'
import type { RangeHole, Zone } from '../audio/samplerMath'
import { noteLabel } from '../audio/score/theory'
import { DEFAULT_PADS, defaultShaping } from '../audio/samplerProject'
import type { KitPad, KitRef, LoopRef, SampleRef } from '../audio/samplerProject'
import { playHit } from '../audio/samplerEngine'
import { isVariation, variedCaption } from '../audio/soundVariations'
import type { VariationKey } from '../audio/soundVariations'
import { getSharedAudioCtx } from '../composables/audioPlayback'
import { i18n } from '../i18n'
import { audioBufferToWavFile } from '../utils/aiParts'
import { Aborted, runSa3Job, sa3FileUrl } from '../utils/sa3Run'
import { useFeaturesStore } from './features'
import { useOrchestratorStore } from './orchestrator'
import { useStableAudioStore } from './stableAudio'

const t = i18n.global.t

export { VARIATIONS, VARIATION_KEYS, variedCaption } from '../audio/soundVariations'
export type { VariationKey } from '../audio/soundVariations'

/**
 * Sounds made by Stable Audio and kept in the library, for whatever plays them (the Sampler page today): the
 * library's instruments, kits and loops, their decoded audio, and the flows that make new ones. A flow runs for a
 * "target" (any key the caller picks, e.g. a track's id) and leaves its outcome in `gen[target].result` for the
 * caller to take, so the work goes on when the panel that started it is closed. Nothing here knows a project.
 *
 * Measured on the engine (2026-12-15): only the `medium` model makes pitched notes; it lands on the asked note within
 * a few cents most of the time but not always in the asked octave, so each note is judged alone (samplerMath's
 * acceptRoot) and holes are asked again an octave up and down. Drum hits come out clean at 1 s with trim_silence.
 */

export type GenKind = 'instrument' | 'kit' | 'loop'
export type GenStage = 'idle' | 'variants' | 'pick' | 'building' | 'saving' | 'failed' | 'cancelled' | 'done'

export interface SoundVariant { seed: number; url: string }

export type GenResult =
  | { kind: 'instrument'; sound: SampleRef }
  | { kind: 'kit'; sound: KitRef }
  | { kind: 'loop'; loop: LoopRef }

export interface SoundGen {
  kind: GenKind
  stage: GenStage
  /** "Variant 2 of 3", "Note 4 of 9", "Hit 3 of 8". */
  step: number
  steps: number
  error: string | null
  /** A quiet word after a flow: "no further notes in that direction". */
  note: string | null
  caption: string
  model: Sa3ModelId
  /** An instrument: the note the variants were made at. */
  at: number
  variants: SoundVariant[]
  bpm: number
  bars: number
  beatsPerBar: number
  /** The finished sound, waiting for the caller to take it (takeResult). */
  result: GenResult | null
}

/** Whether sounds can be made now, and with what. */
export type EngineState =
  | { ok: true; model: Sa3ModelId; steps: number; cfg: number }
  | { ok: false; reason: 'starting' | 'stopped' | 'notInstalled' | 'noModel' }

const VARIANTS = 3
const NOTE_SEC = 2.5
const HIT_SEC = 1
const LOOP_VARIANTS = 2

export const notePrompt = (words: string, note: number | string): string =>
  `TrackType: SFX. single ${words} note, ${typeof note === 'number' ? midiLabel(note).name : note}, one shot, dry, no reverb`
export const hitPrompt = (words: string, pad: string): string => `TrackType: SFX. single ${words} ${pad} hit, one shot, dry`
export const loopPrompt = (words: string, bpm: number): string => `TrackType: Instrument, ${words}, ${Math.round(bpm)} BPM, seamless loop`

const idleGen = (kind: GenKind = 'instrument'): SoundGen => ({
  kind, stage: 'idle', step: 0, steps: 0, error: null, note: null, caption: '', model: 'medium', at: 60, variants: [], bpm: 120, bars: 2, beatsPerBar: 4, result: null,
})

// decoded audio by URL: outside the store's state (an AudioBuffer must not become a reactive proxy)
const buffers = new Map<string, AudioBuffer>()
const loading = new Map<string, Promise<AudioBuffer | null>>()
const aborts = new Map<string, AbortController>()

class GoneError extends Error {}

/** A file the engine made (a temporary file, used once: not kept in the cache). */
async function decodeUrl(url: string): Promise<AudioBuffer> {
  const resp = await fetch(url)
  if (!resp.ok) throw new Error(`HTTP ${resp.status}`)
  return getSharedAudioCtx().decodeAudioData(await resp.arrayBuffer())
}

const params = (tr: Pick<SavedTrack, 'params'>): Record<string, unknown> => tr.params ?? {}
export const trackKind = (tr: Pick<SavedTrack, 'params'>): string => String(params(tr).kind ?? '')
export function trackZones(tr: Pick<SavedTrack, 'params'>): Zone[] {
  const z = params(tr).zones
  return Array.isArray(z) ? (z as Zone[]).filter((x) => Number.isFinite(x?.root) && Number.isFinite(x?.start) && x.dur > 0) : []
}

/** A short name for a sample: the words it was made from (and its number, for an older one-shot; its variation,
 *  "warm piano · brighter", in the UI's language). */
export function sampleName(tr: Pick<SavedTrack, 'title' | 'params'>): string {
  const p = params(tr)
  const caption = typeof p.caption === 'string' ? p.caption.trim().replace(/\s+/g, ' ') : ''
  if (!caption) return tr.title
  const short = caption.length > 28 ? `${caption.slice(0, 27)}…` : caption
  const named = typeof p.index === 'number' ? `${short} ${p.index + 1}` : short
  return isVariation(p.variation) ? `${named} · ${t(`sampler.sound.varyName.${p.variation}`)}` : named
}

/** The words a sound is asked with: its own, with its variation's (a varied sound extended stays varied). */
const wordsOf = (s: { caption?: string; variation?: string }): string => variedCaption(s.caption ?? '', s.variation)

/** "C3–C5, 9 notes". */
export function rangeText(zones: readonly Zone[]): string {
  if (!zones.length) return ''
  const rs = zones.map((z) => z.root)
  return t('sampler.sound.range', { from: noteLabel(Math.min(...rs)), to: noteLabel(Math.max(...rs)), n: zones.length }, zones.length)
}

/** A library instrument as a sound of a track. */
export function sampleRefOf(tr: SavedTrack, zones = trackZones(tr)): SampleRef {
  const p = params(tr)
  return {
    type: 'sample', trackId: tr.id, url: tr.audio_url, title: sampleName(tr), kind: trackKind(tr) === 'instrument' ? 'instrument' : 'oneshot', zones,
    ...(typeof p.caption === 'string' ? { caption: p.caption } : {}), ...(Number.isFinite(p.seed) ? { seed: Number(p.seed) } : {}),
    ...(typeof p.model === 'string' ? { model: p.model } : {}),
    ...(isVariation(p.variation) ? { variation: p.variation } : {}), ...(p.slicer === true ? { slicer: true } : {}),
  }
}
export function kitRefOf(tr: SavedTrack): KitRef | null {
  const p = params(tr)
  const pads = Array.isArray(p.pads) ? (p.pads as KitRef['pads']).filter((x) => Number.isFinite(x?.start) && x.dur > 0) : []
  if (!pads.length) return null
  return {
    type: 'kit', trackId: tr.id, url: tr.audio_url, title: sampleName(tr), pads,
    ...(typeof p.caption === 'string' ? { caption: p.caption } : {}), ...(Number.isFinite(p.seed) ? { seed: Number(p.seed) } : {}),
    ...(typeof p.model === 'string' ? { model: p.model } : {}),
    ...(isVariation(p.variation) ? { variation: p.variation } : {}), ...(p.slicer === true ? { slicer: true } : {}),
  }
}
export function loopRefOf(tr: SavedTrack): LoopRef {
  const p = params(tr)
  return { trackId: tr.id, url: tr.audio_url, title: sampleName(tr), bpm: Number(p.bpm), bars: Number(p.bars) || 2, beatsPerBar: Number(p.beats_per_bar) || 4 }
}

type Run = { eng: EngineState & { ok: true }; signal: AbortSignal }
/** A generated note kept for an instrument: its audio, the root it sounds, how clear its pitch was (0..1). */
type MadeNote = { buffer: AudioBuffer; root: number; clean: number }

export const useSamplerSoundsStore = defineStore('samplerSounds', {
  state: () => ({
    /** Load state of each URL's audio. */
    status: {} as Record<string, 'loading' | 'ready' | 'failed'>,
    /** Bumped when a sound's audio becomes ready, so what plays it can pick it up. */
    rev: 0,
    /** The library's sounds (instruments, one-shots, kits and loops), newest first. */
    library: [] as SavedTrack[],
    libraryLoaded: false,
    libraryError: null as string | null,
    gen: {} as Record<string, SoundGen>,
  }),
  getters: {
    /** Sounds for an instrument track: instruments first, then plain one-shots. */
    instruments: (s): SavedTrack[] => [
      ...s.library.filter((tr) => trackKind(tr) === 'instrument' && trackZones(tr).length),
      ...s.library.filter((tr) => trackKind(tr) === 'oneshot'),
    ],
    kits: (s): SavedTrack[] => s.library.filter((tr) => trackKind(tr) === 'kit' && Array.isArray(params(tr).pads)),
    loops: (s): SavedTrack[] => s.library.filter((tr) => trackKind(tr) === 'loop' && Number(params(tr).bpm) > 0),
  },
  actions: {
    genOf(target: string): SoundGen {
      return this.gen[target] ?? idleGen()
    },

    /** The decoded audio of a URL if it is there now (and starts loading it if not). */
    buffer(url: string): AudioBuffer | null {
      const b = buffers.get(url)
      // later, not now: this is read inside a computed, which must not change state
      if (!b && this.status[url] !== 'failed') queueMicrotask(() => { void this.load(url) })
      return b ?? null
    },
    /** The decoded audio of a URL, loading it once; null when it fails. */
    load(url: string): Promise<AudioBuffer | null> {
      const have = buffers.get(url)
      if (have) return Promise.resolve(have)
      let p = loading.get(url)
      if (p) return p
      this.status[url] = 'loading'
      p = (async () => {
        try {
          const resp = await fetch(url)
          if (resp.status === 404 || resp.status === 410) throw new GoneError()
          if (!resp.ok) throw new Error(`HTTP ${resp.status}`)
          const buf = await getSharedAudioCtx().decodeAudioData(await resp.arrayBuffer())
          buffers.set(url, buf)
          this.status[url] = 'ready'
          this.rev++
          return buf
        } catch {
          this.status[url] = 'failed'
          return null
        } finally {
          loading.delete(url)
        }
      })()
      loading.set(url, p)
      return p
    },
    /** Puts a buffer made here into the cache under the URL it was saved at (no need to fetch it back). */
    _keep(url: string, buf: AudioBuffer) {
      buffers.set(url, buf)
      this.status[url] = 'ready'
      this.rev++
    },

    async refreshLibrary() {
      try {
        const all = await tracksApi.listTracks('editor')
        // a lane frozen to audio is a project's working file, not a sound to choose
        this.library = all.filter((tr) => !!params(tr).sfx && !params(tr).frozen_lane && !tr.deleted_at)
        this.libraryError = null
        this.libraryLoaded = true
      } catch (e) {
        this.libraryError = e instanceof Error ? e.message : String(e)
      }
    },
    /** Moves a sound to the library's trash (it can be restored there). */
    async deleteSound(tr: SavedTrack) {
      await tracksApi.deleteTrack(tr.id)
      this.library = this.library.filter((x) => x.id !== tr.id)
    },

    /** A library instrument or one-shot as a track's sound; a one-shot's note is heard (C4 when it is unclear). */
    async sampleFromLibrary(tr: SavedTrack): Promise<SampleRef | null> {
      const zones = trackZones(tr)
      if (zones.length) { void this.load(tr.audio_url); return sampleRefOf(tr, zones) }
      const buf = await this.load(tr.audio_url)
      if (!buf) return null
      const p = detectPitch(buf)
      return sampleRefOf(tr, [{ root: p && p.confidence >= CLEAR_PITCH ? p.midi : 60, start: 0, dur: buf.duration }])
    },

    /** Making a sound or a loop needs Stable Audio's `medium` model on the GPU (the small models give no clear
     *  notes); a -base checkpoint stands in with its own settings. */
    engine(): EngineState {
      const orchestrator = useOrchestratorStore()
      const features = useFeaturesStore()
      const sa3 = useStableAudioStore()
      const status = orchestrator.statuses.stable_audio?.status
      if (!features.has('stableAudio')) return { ok: false, reason: 'notInstalled' }
      if (status === 'starting') return { ok: false, reason: 'starting' }
      if (orchestrator.activeModel !== 'stable_audio' || status !== 'running') return { ok: false, reason: 'stopped' }
      const reported = sa3.models.filter((m) => m.available).map((m) => m.id as string)
      const have = reported.length ? reported : (features.features.stable_audio_models as string[])
      // the post-trained checkpoint is tuned for 8 steps without CFG; a -base one needs about 50 and CFG 7 (as sfx.ts)
      if (have.includes('medium')) return { ok: true, model: 'medium', steps: 8, cfg: 1 }
      if (have.includes('medium-base')) return { ok: true, model: 'medium-base', steps: 50, cfg: 7 }
      return { ok: false, reason: 'noModel' }
    },
    /** Starts a flow for a target: the engine's settings, or the stage set to failed with why. */
    _begin(target: string, gen: SoundGen): Run | null {
      aborts.get(target)?.abort()
      this.gen[target] = gen
      const g = this.gen[target]
      const e = this.engine()
      if (!e.ok) {
        g.stage = 'failed'
        g.error = t(`sampler.sound.engine.${e.reason}`)
        return null
      }
      g.model = e.model
      const ac = new AbortController()
      aborts.set(target, ac)
      return { eng: e, signal: ac.signal }
    },
    _fail(target: string, e: unknown) {
      const g = this.gen[target]
      if (!g) return
      if (e instanceof Aborted) { g.stage = 'cancelled'; return }
      g.stage = 'failed'
      g.error = e instanceof Error ? e.message : String(e)
    },
    _done(target: string, result: GenResult, note: string | null = null) {
      const g = this.gen[target]
      if (!g) return
      g.stage = 'done'
      g.result = result
      g.note = note
      aborts.delete(target)
      void this.refreshLibrary()
    },
    cancelGen(target: string) {
      aborts.get(target)?.abort()
      aborts.delete(target)
      const g = this.gen[target]
      if (g && (g.stage === 'variants' || g.stage === 'building')) g.stage = 'cancelled'
    },
    dismissGen(target: string) {
      aborts.get(target)?.abort()
      aborts.delete(target)
      delete this.gen[target]
    },
    /** The finished sound of a target, once: the caller applies it to its track. */
    takeResult(target: string): GenResult | null {
      const g = this.gen[target]
      if (!g?.result) return null
      const r = g.result
      g.result = null
      return r
    },

    async _job(run: Run, prompt: string, seed: number, duration: number): Promise<string | null> {
      const st = await runSa3Job({
        task: 'text', model: run.eng.model, prompt, duration, steps: run.eng.steps, cfg_scale: run.eng.cfg, seed, batch_size: 1, trim_silence: true,
      }, run.signal)
      return sa3FileUrl(st)
    },

    // ---- instruments ----

    /** Step 1 of a new instrument: three variants (three seeds) at the track's middle note, to audition. */
    async makeVariants(target: string, caption: string, pitches: number[]) {
      const words = caption.trim()
      if (!words) { this.gen[target] = { ...idleGen(), stage: 'failed', error: t('sampler.sound.needWords') }; return }
      const run = this._begin(target, { ...idleGen('instrument'), caption: words, at: variantNote(pitches, words) })
      if (!run) return
      const g = this.gen[target]
      g.stage = 'variants'
      g.steps = VARIANTS
      try {
        for (let i = 0; i < VARIANTS; i++) {
          g.step = i + 1
          const seed = Math.floor(Math.random() * 2 ** 31)
          const url = await this._job(run, notePrompt(words, g.at), seed, NOTE_SEC)
          if (url) g.variants.push({ seed, url })
        }
        g.stage = g.variants.length ? 'pick' : 'failed'
        if (!g.variants.length) g.error = t('sampler.sound.noResults')
      } catch (e) {
        this._fail(target, e)
      }
    },

    /** One note: the audio, the root it is kept at and how clear its pitch is (null: unclear or another note). For a
     *  hole, the note counts only when it lands inside it. */
    async _note(run: Run, words: string, seed: number, ask: number, hole?: RangeHole): Promise<MadeNote | null> {
      const url = await this._job(run, notePrompt(words, ask), seed, NOTE_SEC)
      if (!url) return null
      const buffer = await decodeUrl(url)
      const p = detectPitch(buffer)
      const root = hole ? acceptInHole(hole, ask, p) : acceptRoot(ask, p)
      return root != null ? { buffer, root, clean: p?.confidence ?? 0 } : null
    },

    /**
     * The notes of one seed (the same instrument) over a range: each wanted root asked once and kept wherever it
     * lands if it is the asked note in some octave; then, up to two rounds, every hole of more than 4 semitones in
     * the range (with `others`, roots the instrument already has, counted as covering) is asked again: its middle,
     * then the same note an octave up and down, kept only when it lands inside the hole. Notes more than 6 semitones
     * outside the range are dropped, and of two within half a semitone the clearer one stays. A hole still wider than
     * 5 semitones after that is asked once more with other seeds.
     */
    async _makeNotes(target: string, run: Run, words: string, seed: number, wanted: number[], start: MadeNote[] = [], range?: { lo: number; hi: number }, others: number[] = []): Promise<MadeNote[]> {
      const g = this.gen[target]
      const lo = range?.lo ?? Math.min(...wanted)
      const hi = range?.hi ?? Math.max(...wanted)
      const made = [...start]
      g.steps = wanted.length
      let step = 0
      for (const root of wanted) {
        g.step = ++step
        const r = await this._note(run, words, seed, root)
        if (r) made.push(r)
      }
      let kept = dedupeCleaner(dropFarZones(made, lo, hi))
      for (let round = 0; round < 2; round++) {
        const holes = rangeHoles([...others, ...kept.map((z) => z.root)], lo, hi)
        if (!holes.length) break
        g.steps = step + holes.length * 3
        let filled = false
        for (const h of holes) {
          for (const ask of holeAsks(holeTarget(h, lo, hi))) {
            g.step = ++step
            const r = await this._note(run, words, seed, ask, h)
            if (r) { kept = dedupeCleaner([...kept, r]); filled = true; break }
          }
        }
        if (!filled) break
      }
      // Holes still wider than 5 semitones: the same notes once more with other seeds (another take of the same words
      // often lands where this seed would not). What is still missing then shows on the sound's line (widestHole).
      const left = rangeHoles([...others, ...kept.map((z) => z.root)], lo, hi, 5)
      if (left.length) {
        g.steps = step + left.length * 3
        for (const [i, h] of left.entries()) {
          for (const [j, ask] of holeAsks(holeTarget(h, lo, hi)).entries()) {
            g.step = ++step
            const r = await this._note(run, words, seed + 7919 * (i * 3 + j + 1), ask, h)
            if (r) { kept = dedupeCleaner([...kept, r]); break }
          }
        }
      }
      return kept
    },

    /** Step 2: the chosen variant's seed at a note every 3 semitones over the track's range, made into one file and
     *  saved as one library track (kind 'instrument'). The variant itself is the first note if it is clear. */
    async buildFromVariant(target: string, index: number, pitches: number[]) {
      const prev = this.gen[target]
      const v = prev?.variants[index]
      if (!prev || !v) return
      const run = this._begin(target, { ...prev, variants: [...prev.variants], error: null })
      if (!run) return
      const g = this.gen[target]
      g.stage = 'building'
      try {
        const vb = await decodeUrl(v.url)
        const vp = detectPitch(vb)
        const vr = acceptRoot(g.at, vp)
        const made = await this._makeNotes(target, run, g.caption, v.seed, zoneRoots(pitches, g.caption),
          vr != null ? [{ buffer: vb, root: vr, clean: vp?.confidence ?? 0 }] : [], buildRange(pitches, g.caption))
        if (made.length < 2) { g.stage = 'failed'; g.error = t('sampler.sound.unclearWords'); return }
        g.stage = 'saving'
        const saved = await this._saveInstrument(made, { caption: g.caption, seed: v.seed, model: run.eng.model })
        this._done(target, { kind: 'instrument', sound: sampleRefOf(saved) })
      } catch (e) {
        this._fail(target, e)
      }
    },

    async _saveInstrument(made: MadeNote[], meta: { caption: string; seed: number; model: Sa3ModelId; variation?: VariationKey }): Promise<SavedTrack> {
      const inst = buildInstrument(made)
      const saved = await tracksApi.saveTrack({
        model: 'editor', title: meta.caption, lyrics: '', duration_ms: Math.round(inst.buffer.duration * 1000),
        params: {
          sfx: true, kind: 'instrument', caption: meta.caption, prompt: notePrompt(variedCaption(meta.caption, meta.variation), '<note>'), engine: 'sa3', seed: meta.seed,
          model: meta.model, zones: inst.zones, ...(meta.variation ? { variation: meta.variation } : {}),
        },
      }, audioBufferToWavFile(inst.buffer, 'instrument.wav'), 'wav')
      this._keep(saved.audio_url, inst.buffer)
      return saved
    },

    /** The roots an instrument still needs to reach a track's notes: none while it is close enough, and none for a
     *  range an earlier "Extend" already tried without getting a new note. */
    missingRoots(s: SampleRef | null, pitches: number[]): number[] {
      if (!s || s.kind !== 'instrument' || s.seed == null || !s.caption) return []
      if (rangeTriedCovers(s.tried, pitches)) return []
      return extensionRoots(s.zones.map((z) => z.root), pitches)
    },
    /** "Extend to the track's range": the missing roots asked by the same rule with the stored seed and words, added
     *  to the instrument's file and saved as a new track (the API cannot replace a file; the old one stays: other
     *  tracks and projects may play it). When nothing new comes, the result is the same sound with the range marked as tried, and a note. */
    async extend(target: string, s: SampleRef, pitches: number[]) {
      const wanted = this.missingRoots(s, pitches)
      if (!wanted.length || s.seed == null || !s.caption) return
      const run = this._begin(target, { ...idleGen('instrument'), caption: s.caption })
      if (!run) return
      const g = this.gen[target]
      g.stage = 'building'
      try {
        const buf = await this.load(s.url)
        if (!buf) throw new Error(t('sampler.sound.loadFailed'))
        const made = await this._makeNotes(target, run, wordsOf(s), s.seed, wanted, [], undefined, s.zones.map((z) => z.root))
        const fresh = new Set(newRoots(s.zones.map((z) => z.root), made.map((m) => m.root)))
        const added = made.filter((m) => fresh.has(m.root))
        if (!added.length) {
          const tried: [number, number] = [Math.min(...pitches), Math.max(...pitches)]
          this._done(target, { kind: 'instrument', sound: { ...s, tried } }, t('sampler.sound.extendNoGain'))
          return
        }
        g.stage = 'saving'
        // the instrument's own notes count as clear: a new one never replaces them
        const kept = s.zones.map((z) => ({ buffer: sliceBuffer(buf, z.start, z.dur), root: z.root, clean: 2 }))
        const saved = await this._saveInstrument(dedupeCleaner([...kept, ...added]), { caption: s.caption, seed: s.seed, model: run.eng.model, ...(isVariation(s.variation) ? { variation: s.variation } : {}) })
        this._done(target, { kind: 'instrument', sound: sampleRefOf(saved) })
      } catch (e) {
        this._fail(target, e)
      }
    },

    // ---- drum kits ----

    async _hit(run: Run, words: string, pad: string, seed: number): Promise<AudioBuffer | null> {
      const url = await this._job(run, hitPrompt(words, pad), seed, HIT_SEC)
      return url ? decodeUrl(url) : null
    },
    async _saveKit(hits: { buffer: AudioBuffer; name: string }[], meta: { caption: string; seed: number; model: Sa3ModelId; variation?: VariationKey }): Promise<SavedTrack> {
      const kit = buildKit(hits)
      const saved = await tracksApi.saveTrack({
        model: 'editor', title: meta.caption, lyrics: '', duration_ms: Math.round(kit.buffer.duration * 1000),
        params: {
          sfx: true, kind: 'kit', caption: meta.caption, prompt: hitPrompt(variedCaption(meta.caption, meta.variation), '<pad>'), engine: 'sa3', seed: meta.seed,
          model: meta.model, pads: kit.pads, ...(meta.variation ? { variation: meta.variation } : {}),
        },
      }, audioBufferToWavFile(kit.buffer, 'kit.wav'), 'wav')
      this._keep(saved.audio_url, kit.buffer)
      return saved
    },
    /** "Describe the kit": one hit per pad (kick, snare, hats, clap, tom, rim, crash), each brought to -1 dBFS, laid
     *  into one file and saved as one library track (kind 'kit'). A pad that comes back empty is left silent. */
    async makeKit(target: string, caption: string) {
      const words = caption.trim()
      if (!words) { this.gen[target] = { ...idleGen('kit'), stage: 'failed', error: t('sampler.sound.needWords') }; return }
      const run = this._begin(target, { ...idleGen('kit'), caption: words })
      if (!run) return
      const g = this.gen[target]
      g.stage = 'building'
      g.steps = DEFAULT_PADS.length
      const seed = Math.floor(Math.random() * 2 ** 31)
      try {
        const hits: { buffer: AudioBuffer; name: string }[] = []
        for (const [i, pad] of DEFAULT_PADS.entries()) {
          g.step = i + 1
          const b = await this._hit(run, words, pad, seed + i)
          hits.push({ buffer: b ?? new AudioBuffer({ numberOfChannels: 1, length: 64, sampleRate: 44100 }), name: pad })
        }
        g.stage = 'saving'
        const saved = await this._saveKit(hits, { caption: words, seed, model: run.eng.model })
        const ref = kitRefOf(saved)
        if (!ref) throw new Error(t('sampler.sound.noResults'))
        this._done(target, { kind: 'kit', sound: ref })
      } catch (e) {
        this._fail(target, e)
      }
    },
    /** "Make this hit again": one pad with a new seed; the kit is saved anew with it, the old one goes to the trash. */
    async remakePad(target: string, kit: KitRef, pad: number) {
      const name = kit.pads[pad]?.name || DEFAULT_PADS[pad]
      if (!kit.caption || !name) return
      const run = this._begin(target, { ...idleGen('kit'), caption: kit.caption })
      if (!run) return
      const g = this.gen[target]
      g.stage = 'building'
      g.steps = 1
      g.step = 1
      try {
        const buf = await this.load(kit.url)
        if (!buf) throw new Error(t('sampler.sound.loadFailed'))
        const fresh = await this._hit(run, wordsOf(kit), name, Math.floor(Math.random() * 2 ** 31))
        if (!fresh) throw new Error(t('sampler.sound.noResults'))
        g.stage = 'saving'
        const hits = kit.pads.map((p, i) => ({ buffer: i === pad ? fresh : sliceBuffer(buf, p.start, p.dur), name: p.name }))
        const saved = await this._saveKit(hits, { caption: kit.caption, seed: kit.seed ?? 0, model: run.eng.model, ...(isVariation(kit.variation) ? { variation: kit.variation } : {}) })
        const ref = kitRefOf(saved)
        if (!ref) throw new Error(t('sampler.sound.noResults'))
        if (kit.trackId != null) await tracksApi.deleteTrack(kit.trackId).catch(() => {})
        this._done(target, { kind: 'kit', sound: ref })
      } catch (e) {
        this._fail(target, e)
      }
    },

    // ---- variations: the same seed, a few more words ----

    /** Whether a sound can be remade as a variation: it was made here (its words and seed are known). */
    canVary(s: SampleRef | KitRef | null | undefined): boolean {
      return !!s && s.seed != null && !!s.caption?.trim() && !s.slicer
    },
    /**
     * "Brighter", "Softer", "Shorter", "Darker" for an instrument or one-shot: its notes asked again with the same seed
     * and its words plus the variation's (audio/soundVariations VARIATIONS), at the roots it has, holes filled as when it was
     * built; saved as a new library track. The old one is kept (the lane's undo goes back to it).
     */
    async vary(target: string, s: SampleRef, key: VariationKey) {
      if (!this.canVary(s) || !isVariation(key)) return
      const caption = s.caption!.trim()
      const run = this._begin(target, { ...idleGen('instrument'), caption })
      if (!run) return
      const g = this.gen[target]
      g.stage = 'building'
      try {
        const roots = [...new Set((s.zones.length ? s.zones : [{ root: 60 }]).map((z) => Math.round(z.root)))].sort((a, b) => a - b)
        const made = await this._makeNotes(target, run, variedCaption(caption, key), s.seed!, roots, [], { lo: roots[0], hi: roots[roots.length - 1] })
        if (!made.length) { g.stage = 'failed'; g.error = t('sampler.sound.unclearWords'); return }
        g.stage = 'saving'
        const saved = await this._saveInstrument(made, { caption, seed: s.seed!, model: run.eng.model, variation: key })
        this._done(target, { kind: 'instrument', sound: sampleRefOf(saved) })
      } catch (e) {
        this._fail(target, e)
      }
    },
    /** A kit's variation: every pad asked again with its seed (the kit's seed plus the pad's number, as makeKit). */
    async varyKit(target: string, kit: KitRef, key: VariationKey) {
      if (!this.canVary(kit) || !isVariation(key)) return
      const caption = kit.caption!.trim()
      const run = this._begin(target, { ...idleGen('kit'), caption })
      if (!run) return
      const g = this.gen[target]
      g.stage = 'building'
      const names = kit.pads.length ? kit.pads.map((p, i) => p.name || DEFAULT_PADS[i] || 'drum') : [...DEFAULT_PADS]
      g.steps = names.length
      try {
        const words = variedCaption(caption, key)
        const hits: { buffer: AudioBuffer; name: string }[] = []
        for (const [i, name] of names.entries()) {
          g.step = i + 1
          const b = await this._hit(run, words, name, kit.seed! + i)
          hits.push({ buffer: b ?? new AudioBuffer({ numberOfChannels: 1, length: 64, sampleRate: 44100 }), name })
        }
        g.stage = 'saving'
        const saved = await this._saveKit(hits, { caption, seed: kit.seed!, model: run.eng.model, variation: key })
        const ref = kitRefOf(saved)
        if (!ref) throw new Error(t('sampler.sound.noResults'))
        this._done(target, { kind: 'kit', sound: ref })
      } catch (e) {
        this._fail(target, e)
      }
    },

    // ---- sounds made from a piece of any audio (the Editor's clip menu) ----

    /** A piece of audio as a one-shot sound at `root` (its whole length one zone), saved to the library; `source`: the
     *  clip it was cut from (the library's second line says it). */
    async saveOneShot(buf: AudioBuffer, root: number, title: string, source?: string): Promise<SampleRef> {
      const saved = await tracksApi.saveTrack({
        model: 'editor', title, lyrics: '', duration_ms: Math.round(buf.duration * 1000),
        params: { sfx: true, kind: 'oneshot', from_audio: true, ...(source ? { source } : {}), zones: [{ root, start: 0, dur: buf.duration }] },
      }, audioBufferToWavFile(buf, 'sound.wav'), 'wav')
      this._keep(saved.audio_url, buf)
      void this.refreshLibrary()
      return sampleRefOf(saved)
    },
    /** A piece of audio cut into a slicer instrument (`zones`: soundFromAudio.slicerZones), the file as it is. */
    async saveSlicer(buf: AudioBuffer, zones: Zone[], title: string, source?: string): Promise<SampleRef> {
      const saved = await tracksApi.saveTrack({
        model: 'editor', title, lyrics: '', duration_ms: Math.round(buf.duration * 1000),
        params: { sfx: true, kind: 'instrument', from_audio: true, slicer: true, ...(source ? { source } : {}), zones },
      }, audioBufferToWavFile(buf, 'slices.wav'), 'wav')
      this._keep(saved.audio_url, buf)
      void this.refreshLibrary()
      return sampleRefOf(saved, zones)
    },
    /** A piece of audio cut into a kit of up to 8 pads (`pads` point into the file as it is: nothing normalised). */
    async saveSliceKit(buf: AudioBuffer, pads: KitPad[], title: string, source?: string): Promise<KitRef> {
      const saved = await tracksApi.saveTrack({
        model: 'editor', title, lyrics: '', duration_ms: Math.round(buf.duration * 1000),
        params: { sfx: true, kind: 'kit', from_audio: true, slicer: true, ...(source ? { source } : {}), pads },
      }, audioBufferToWavFile(buf, 'slices.wav'), 'wav')
      this._keep(saved.audio_url, buf)
      void this.refreshLibrary()
      const ref = kitRefOf(saved)
      if (!ref) throw new Error(t('sampler.sound.noResults'))
      return ref
    },
    /**
     * Each pad's audio of a kit (the built-in one rendered, 1 s a pad), 8 pads: a library kit's pieces cut out, a pad
     * it lacks silent.
     */
    async padBuffers(kit: KitRef | null): Promise<{ buffer: AudioBuffer; name: string }[]> {
      const sr = getSharedAudioCtx().sampleRate
      const silent = (): AudioBuffer => new AudioBuffer({ numberOfChannels: 1, length: 64, sampleRate: sr })
      if (kit) {
        const buf = await this.load(kit.url)
        if (!buf) throw new Error(t('sampler.sound.loadFailed'))
        return DEFAULT_PADS.map((name, i) => {
          const p = kit.pads[i]
          return p ? { buffer: sliceBuffer(buf, p.start, p.dur), name: p.name || name } : { buffer: silent(), name }
        })
      }
      const sound = { type: 'synthKit' as const }
      const track = { sound, shaping: defaultShaping(sound), padGains: DEFAULT_PADS.map(() => 1) }
      return Promise.all(DEFAULT_PADS.map(async (name, i) => {
        const ctx = new OfflineAudioContext(1, sr * HIT_SEC, sr)
        playHit(ctx, ctx.destination, track, i, 0, 127)
        return { buffer: await ctx.startRendering(), name }
      }))
    },
    /** A kit with one pad's audio replaced (the others as they were), saved as a new library kit. */
    async saveKitWithPad(hits: { buffer: AudioBuffer; name: string }[], title: string, from: KitRef | null): Promise<KitRef> {
      const kit = buildKit(hits)
      const saved = await tracksApi.saveTrack({
        model: 'editor', title, lyrics: '', duration_ms: Math.round(kit.buffer.duration * 1000),
        params: {
          sfx: true, kind: 'kit', from_audio: true, pads: kit.pads,
          // a kit made by Stable Audio keeps its words and seed: "Make this hit again" still works on its other pads
          ...(from?.caption ? { caption: from.caption } : {}), ...(from?.seed != null ? { seed: from.seed } : {}), ...(from?.model ? { model: from.model } : {}),
        },
      }, audioBufferToWavFile(kit.buffer, 'kit.wav'), 'wav')
      this._keep(saved.audio_url, kit.buffer)
      void this.refreshLibrary()
      const ref = kitRefOf(saved)
      if (!ref) throw new Error(t('sampler.sound.noResults'))
      return ref
    },

    // ---- loops ----

    /** Two variants at the project's tempo and meter (the engine keeps the tempo), to audition. */
    async makeLoop(target: string, caption: string, o: { tempo: number; beatsPerBar: number; bars: number }) {
      const words = caption.trim()
      if (!words) { this.gen[target] = { ...idleGen('loop'), stage: 'failed', error: t('sampler.sound.needWords') }; return }
      const bpm = Math.max(30, Math.min(300, Math.round(o.tempo)))
      const run = this._begin(target, { ...idleGen('loop'), caption: words, bpm, bars: o.bars, beatsPerBar: o.beatsPerBar })
      if (!run) return
      const g = this.gen[target]
      g.stage = 'variants'
      g.steps = 1
      g.step = 1
      try {
        const st = await runSa3Job({
          task: 'text', model: run.eng.model, prompt: loopPrompt(words, bpm), duration: loopPeriod(o.bars, bpm, o.beatsPerBar),
          steps: run.eng.steps, cfg_scale: run.eng.cfg, seed: -1, batch_size: LOOP_VARIANTS,
        }, run.signal)
        for (let i = 0; i < st.files.length; i++) {
          const url = sa3FileUrl(st, i)
          if (url) g.variants.push({ seed: (st.seed ?? 0) + i, url })
        }
        g.stage = g.variants.length ? 'pick' : 'failed'
        if (!g.variants.length) g.error = t('sampler.sound.noResults')
      } catch (e) {
        this._fail(target, e)
      }
    },
    /** Saves the chosen loop variant to the library. */
    async chooseLoopVariant(target: string, index: number) {
      const g = this.gen[target]
      const v = g?.variants[index]
      if (!g || !v) return
      g.stage = 'saving'
      try {
        const resp = await fetch(v.url)
        if (!resp.ok) throw new Error(`HTTP ${resp.status}`)
        const saved = await tracksApi.saveTrack({
          model: 'editor', title: g.caption, lyrics: '',
          params: { sfx: true, kind: 'loop', caption: g.caption, prompt: loopPrompt(g.caption, g.bpm), engine: 'sa3', model: g.model, bpm: g.bpm, bars: g.bars, beats_per_bar: g.beatsPerBar, seed: v.seed },
        }, await resp.blob(), 'wav')
        void this.load(saved.audio_url)
        this._done(target, { kind: 'loop', loop: loopRefOf(saved) })
      } catch (e) {
        this._fail(target, e)
      }
    },
  },
})

if (import.meta.hot) {
  import.meta.hot.accept(acceptHMRUpdate(useSamplerSoundsStore, import.meta.hot))
}
