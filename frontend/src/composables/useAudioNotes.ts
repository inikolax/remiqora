// "Notes from this audio" in the Editor: an audio clip's notes on a new track right below it, one undo step.
// Accurate: MuScriptor on the video card (the midi API; it starts YuE2 and so stops the engine that runs). Quick: the
// browser's one-voice pitch tracker (audio/pitchTrack.ts), run in slices so the page stays responsive. The source is
// the stem the clip plays, else the whole song. One job at a time, with its progress line and Cancel.
import { onBeforeUnmount, reactive } from 'vue'
import type { Ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { useEditorStore } from '../stores/editor'
import * as midiApi from '../api/midi'
import type { MidiSource, MidiStatus } from '../api/midi'
import { ApiError } from '../api/http'
import { parseMidiBytes } from '../audio/miniMidiPlayer'
import type { MidiNote } from '../audio/miniMidiPlayer'
import { PITCH_RANGES, drumHits, runInSlices, segmentNotes, trackPitchSteps } from '../audio/pitchTrack'
import type { DetectedNote } from '../audio/pitchTrack'
import { audioNotesToClip, newLaneSound, withSound } from '../audio/noteClips'
import type { LaneSound, NoteLaneKind } from '../audio/noteClips'
import { gmToPad } from '../audio/samplerProject'
import type { Clip } from '../audio/timelineTypes'

export type StemName = 'vocals' | 'drums' | 'bass' | 'other'
const STEM_URL = /\/api\/tracks\/(\d+)\/stems\/(vocals|drums|bass|other)\b/
const TRACK_URL = /\/api\/tracks\/(\d+)\/audio\b/

/** The library track and stem an audio clip plays (stem null: the whole song; trackId null: not a library track). */
export function audioSourceOf(clip: Pick<Clip, 'sourceUrl'>): { trackId: number | null; stem: StemName | null } {
  const url = clip.sourceUrl ?? ''
  const s = STEM_URL.exec(url)
  if (s) return { trackId: Number(s[1]), stem: s[2] as StemName }
  const t = TRACK_URL.exec(url)
  return { trackId: t ? Number(t[1]) : null, stem: null }
}

/** Why MuScriptor could not be asked at all (a text of sampler.editor.audioNotes), not what went wrong in its work. */
export class NotesError extends Error {
  reason: 'busy' | 'startFailed'
  constructor(reason: 'busy' | 'startFailed') {
    super(reason)
    this.reason = reason
  }
}

const POLL_MS = 2000
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms))
/** Fewer notes than this on a MIDI channel of the whole mix: not a part of its own. */
const MIN_CHANNEL_NOTES = 4
const MAX_LANES = 6

export type TranscribeState = 'starting' | 'queued' | 'running' | 'reading'

/**
 * MuScriptor's notes of a library track's stem (or of the whole song), in its seconds: made once per track and source
 * and kept. Null when it was stopped; `going` turning false stops the work on the video card too.
 */
export async function transcribe(trackId: number, source: MidiSource, o: { going: () => boolean; onState: (s: TranscribeState) => void }): Promise<MidiNote[] | null> {
  // made before (also before a restart): read it, without starting anything on the video card
  let s: MidiStatus = await midiApi.getMidiStatus(trackId)
  const state = () => s.sources[source]?.status
  if (!(state() === 'done' && s.urls[source])) {
    if (!o.going()) return null
    if (state() !== 'queued' && state() !== 'running') {
      try {
        s = await midiApi.startTranscription(trackId, source)
      } catch (e) {
        if (e instanceof ApiError && e.status === 409) throw new NotesError('busy')
        if (e instanceof ApiError && e.status === 502) throw new NotesError('startFailed')
        throw e
      }
    }
    while (state() === 'queued' || state() === 'running') {
      o.onState(state() as 'queued' | 'running')
      if (o.going()) await sleep(POLL_MS)
      if (!o.going()) {
        void midiApi.cancelTranscription(trackId, source).catch(() => {})
        return null
      }
      try {
        s = await midiApi.getMidiStatus(trackId)
      } catch {
        // a dropped request: ask again on the next round
      }
    }
    if (state() === 'cancelled') return null
    if (state() !== 'done' || !s.urls[source]) throw new Error(s.sources[source]?.error || state() || '?')
  }
  o.onState('reading')
  const resp = await fetch(s.urls[source] as string)
  if (!resp.ok) throw new Error(`HTTP ${resp.status}`)
  const { notes } = parseMidiBytes(await resp.arrayBuffer())
  return o.going() ? notes : null
}

/** The sound a track of heard notes starts with: the drum kit, a bass for low notes, else the plain instrument. */
export function noteLaneSound(notes: readonly { note: number }[], drums: boolean): LaneSound {
  if (drums) return newLaneSound('drums')
  const mean = notes.reduce((a, n) => a + n.note, 0) / Math.max(1, notes.length)
  return mean < 48 ? withSound(newLaneSound('instrument'), { type: 'synth', preset: 'analogBass' }) : newLaneSound('instrument')
}

export function useAudioNotes(deps: {
  buffers: Ref<Map<string, AudioBuffer>>
  /** The magnet's step in seconds (notes snap to it while the magnet is on). */
  gridStepSec: () => number
  /** A line under the toolbar: what was made, or why not. */
  say: (text: string) => void
  fail: (text: string) => void
}) {
  const store = useEditorStore()
  const { t } = useI18n()
  /** The job running now: its line, its percent (null: no number), and how to stop it. */
  const job = reactive({ active: false, text: '', pct: null as number | null, cancelled: false, cancel: null as (() => void) | null })

  function begin(text: string): () => boolean {
    job.active = true
    job.text = text
    job.pct = null
    job.cancelled = false
    job.cancel = () => { job.cancelled = true }
    const session = store.session
    return () => !job.cancelled && session === store.session
  }
  function end(): void {
    job.active = false
    job.cancel = null
    job.pct = null
  }

  // the page is left: the work on the video card stops too
  onBeforeUnmount(() => job.cancel?.())

  const label = (clip: Clip): string => (clip.sourceLabel || '').replace(/\s+/g, ' ').trim().slice(0, 40)

  /** The notes as new tracks under the clip's (one undo step), and the line that says so. */
  function place(laneId: string, clip: Clip, parts: { notes: DetectedNote[] | MidiNote[]; drums: boolean; name?: string }[]): void {
    const snap = store.project.snapEnabled
    const bpm = store.project.bpm || 120
    const specs: { name: string; kind: NoteLaneKind; sound: LaneSound; clips: Clip[] }[] = []
    let count = 0
    for (const p of parts) {
      const nc = audioNotesToClip(p.notes, clip, bpm, { gridSec: deps.gridStepSec(), quantize: snap, label: label(clip), drums: p.drums })
      if (!nc) continue
      const kind: NoteLaneKind = p.drums ? 'drums' : 'instrument'
      const notes = nc.notes ?? []
      count += notes.length
      const sound = noteLaneSound(notes, p.drums)
      const name = p.name ?? t(p.drums ? 'sampler.editor.audioNotes.drumLaneName' : 'sampler.editor.audioNotes.laneName', { name: label(clip) })
      specs.push({ name, kind, sound, clips: [nc] })
    }
    if (!specs.length) { deps.fail(t('sampler.editor.audioNotes.none')); return }
    const ids = store.soundFromAudio({ afterLaneId: laneId, lanes: specs })
    store.selectedLaneId = ids[0] ?? store.selectedLaneId
    store.selectedClipId = store.project.lanes.find((l) => l.id === ids[0])?.clips[0]?.id ?? null
    const drumsOnly = specs.every((s) => s.kind === 'drums')
    const text = drumsOnly ? t('sampler.editor.audioNotes.doneDrums', { n: count }, count) : t('sampler.editor.audioNotes.done', { n: count }, count)
    deps.say(snap ? `${text} ${t('sampler.editor.audioNotes.snapped')}` : text)
  }

  /** The clip's window of its source as one mono signal (source seconds from trimStart). */
  function windowOf(clip: Clip): { x: Float32Array; sr: number } | null {
    const buf = clip.sourceUrl ? deps.buffers.value.get(clip.sourceUrl) : undefined
    if (!buf) return null
    const sr = buf.sampleRate
    const a = Math.max(0, Math.floor(clip.trimStart * sr))
    const b = Math.min(buf.length, Math.ceil(clip.trimEnd * sr))
    if (b - a < sr * 0.1) return null
    const x = new Float32Array(b - a)
    const n = buf.numberOfChannels
    for (let c = 0; c < n; c++) {
      const d = buf.getChannelData(c)
      for (let i = 0; i < x.length; i++) x[i] += d[a + i] / n
    }
    return { x, sr }
  }

  /** Quick: one voice (a drum stem: its hits) heard in the browser. */
  async function quick(laneId: string, clip: Clip): Promise<void> {
    if (job.active) return
    const w = windowOf(clip)
    if (!w) { deps.fail(t('sampler.editor.audioNotes.noAudio')); return }
    const { stem } = audioSourceOf(clip)
    const going = begin(t('sampler.editor.audioNotes.listening', { pct: 0 }))
    job.pct = 0
    try {
      const shift = (n: DetectedNote): DetectedNote => ({ ...n, startSec: n.startSec + clip.trimStart })
      if (stem === 'drums') {
        const hits = drumHits(w.x, w.sr)
        if (!going()) return
        place(laneId, clip, [{ notes: hits.map(shift), drums: true }])
        return
      }
      const range = stem === 'bass' ? PITCH_RANGES.bass : PITCH_RANGES.voice
      const frames = await runInSlices(trackPitchSteps(w.x, w.sr, range), {
        onProgress: (p) => { job.pct = Math.round(p * 100); job.text = t('sampler.editor.audioNotes.listening', { pct: job.pct }) },
        cancelled: () => !going(),
      })
      if (!frames || !going()) { if (job.cancelled) deps.say(t('sampler.editor.audioNotes.cancelled')); return }
      place(laneId, clip, [{ notes: segmentNotes(frames).map(shift), drums: false }])
    } catch (e) {
      deps.fail(t('sampler.editor.audioNotes.failed', { error: e instanceof Error ? e.message : String(e) }))
    } finally {
      end()
    }
  }

  /** Accurate: MuScriptor's notes of the stem (or the whole song), made once per track and source and kept. */
  async function accurate(laneId: string, clip: Clip): Promise<void> {
    if (job.active) return
    const { trackId, stem } = audioSourceOf(clip)
    if (trackId == null) { deps.fail(t('sampler.editor.audioNotes.noTrack')); return }
    const source: MidiSource = stem ?? 'full'
    const going = begin(t('sampler.editor.audioNotes.starting'))
    try {
      const heard = await transcribe(trackId, source, {
        going,
        onState: (x) => { job.text = t(`sampler.editor.audioNotes.${x}`) },
      })
      if (!heard) {
        // stopped here or on the server; another project opened: nothing to say there
        if (job.cancelled || going()) deps.say(t('sampler.editor.audioNotes.cancelled'))
        return
      }
      if (source === 'drums') {
        place(laneId, clip, [{ notes: heard.filter((n) => gmToPad(n.note) != null), drums: true }])
        return
      }
      if (source !== 'full') {
        place(laneId, clip, [{ notes: heard.filter((n) => n.channel !== 9), drums: false }])
        return
      }
      // the whole song: a track per MIDI channel that has a part of its own (channel 10 as drums)
      const byCh = new Map<number, MidiNote[]>()
      for (const n of heard) byCh.set(n.channel, [...(byCh.get(n.channel) ?? []), n])
      const parts = [...byCh.entries()]
        .filter(([, l]) => l.length >= MIN_CHANNEL_NOTES)
        .sort((a, b) => b[1].length - a[1].length)
        .slice(0, MAX_LANES)
        .map(([ch, l], i) => ({
          notes: ch === 9 ? l.filter((n) => gmToPad(n.note) != null) : l, drums: ch === 9,
          name: `${t(ch === 9 ? 'sampler.editor.audioNotes.drumLaneName' : 'sampler.editor.audioNotes.laneName', { name: label(clip) })}${i ? ` ${i + 1}` : ''}`,
        }))
      place(laneId, clip, parts)
    } catch (e) {
      deps.fail(e instanceof NotesError ? t(`sampler.editor.audioNotes.${e.reason}`) : t('sampler.editor.audioNotes.failed', { error: e instanceof Error ? e.message : String(e) }))
    } finally {
      end()
    }
  }

  return { job, quick, accurate }
}
