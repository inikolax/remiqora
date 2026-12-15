import { getSharedAudioCtx } from '../composables/audioPlayback'
import { detectPitchCore, monoMix, trimToOnset } from './samplerMath'
import type { PitchResult, Zone } from './samplerMath'
import type { KitPad } from './samplerProject'

/**
 * The Sampler's work on whole buffers: hearing a sample's note, laying an instrument's notes or a kit's hits into one
 * file (one library track each), cutting a piece back out, levels. Web Audio buffers, no playback graph.
 */

export function detectPitch(buffer: AudioBuffer): PitchResult | null {
  const chans: Float32Array[] = []
  for (let c = 0; c < buffer.numberOfChannels; c++) chans.push(buffer.getChannelData(c))
  return detectPitchCore(monoMix(chans), buffer.sampleRate)
}

export const dbToGain = (db: number): number => (db <= -60 ? 0 : 10 ** (db / 20))

/** The highest absolute sample over all channels. */
export function peakOf(buf: AudioBuffer): number {
  let peak = 0
  for (let c = 0; c < buf.numberOfChannels; c++) {
    const d = buf.getChannelData(c)
    for (let i = 0; i < d.length; i++) { const v = Math.abs(d[i]); if (v > peak) peak = v }
  }
  return peak
}

/** -1 dBFS: the ceiling of a saved song and the level every zone of an instrument and every pad of a kit gets. */
export const CEILING = 10 ** (-1 / 20)

/** Turns the whole buffer down so its peak is at most -1 dBFS (a render never clips). */
export function limitToCeiling(buf: AudioBuffer): void {
  const peak = peakOf(buf)
  if (peak <= CEILING) return
  const k = CEILING / peak
  for (let c = 0; c < buf.numberOfChannels; c++) {
    const d = buf.getChannelData(c)
    for (let i = 0; i < d.length; i++) d[i] *= k
  }
}

/** A copy of [start, start + dur) seconds of a buffer. */
export function sliceBuffer(buf: AudioBuffer, start: number, dur: number): AudioBuffer {
  const a = Math.max(0, Math.min(buf.length - 1, Math.round(start * buf.sampleRate)))
  const n = Math.max(1, Math.min(buf.length - a, Math.round(dur * buf.sampleRate)))
  const out = new AudioBuffer({ numberOfChannels: buf.numberOfChannels, length: n, sampleRate: buf.sampleRate })
  for (let c = 0; c < buf.numberOfChannels; c++) out.getChannelData(c).set(buf.getChannelData(c).subarray(a, a + n))
  return out
}

/** A piece cut to where it really starts (samplerMath.trimToOnset: the leading silence the engine leaves before a hit
 *  or a note goes, the attack is kept whole behind a 1 ms fade-in), so a hit lands on its beat. */
export function trimBufferToOnset(buf: AudioBuffer): AudioBuffer {
  const chans: Float32Array[] = []
  for (let c = 0; c < buf.numberOfChannels; c++) chans.push(buf.getChannelData(c))
  const cut = trimToOnset(chans, buf.sampleRate)
  const out = new AudioBuffer({ numberOfChannels: buf.numberOfChannels, length: Math.max(1, cut[0].length), sampleRate: buf.sampleRate })
  cut.forEach((c, i) => out.getChannelData(i).set(c))
  return out
}

/** Pieces laid one after another into one buffer, each in a slot of `slotSec` (its own length when 0, plus a short
 *  gap), each cut to its onset and brought to -1 dBFS so the notes or hits start on time and do not jump in loudness. */
function layOut(rawPieces: AudioBuffer[], slotSec: number): { buffer: AudioBuffer; spans: { start: number; dur: number }[] } {
  const pieces = rawPieces.map(trimBufferToOnset)
  const sr = pieces[0]?.sampleRate ?? 44100
  const chans = Math.max(1, ...pieces.map((b) => b.numberOfChannels))
  const gap = Math.round(sr * 0.05)
  const lens = pieces.map((b) => (slotSec > 0 ? Math.min(b.length, Math.round(slotSec * sr)) : b.length))
  const slots = lens.map((l) => (slotSec > 0 ? Math.round(slotSec * sr) : l + gap))
  const total = Math.max(1, slots.reduce((a, b) => a + b, 0))
  const out = new AudioBuffer({ numberOfChannels: chans, length: total, sampleRate: sr })
  const spans: { start: number; dur: number }[] = []
  let at = 0
  pieces.forEach((b, i) => {
    const peak = peakOf(b)
    const k = peak > 0 ? CEILING / peak : 1
    for (let c = 0; c < chans; c++) {
      const src = b.getChannelData(Math.min(c, b.numberOfChannels - 1))
      const dst = out.getChannelData(c)
      for (let j = 0; j < lens[i]; j++) dst[at + j] = src[j] * k
    }
    spans.push({ start: at / sr, dur: lens[i] / sr })
    at += slots[i]
  })
  return { buffer: out, spans }
}

/** Seconds each note of an instrument gets in its file (the audio, then silence). */
export const ZONE_SLOT = 3

/** One file of an instrument's notes, each in its own 3 s slot. */
export function buildInstrument(notes: { buffer: AudioBuffer; root: number }[]): { buffer: AudioBuffer; zones: Zone[] } {
  const { buffer, spans } = layOut(notes.map((n) => n.buffer), ZONE_SLOT)
  return { buffer, zones: spans.map((s, i) => ({ root: notes[i].root, start: s.start, dur: s.dur })) }
}

/** One file of a kit's hits, one after another. */
export function buildKit(hits: { buffer: AudioBuffer; name: string }[]): { buffer: AudioBuffer; pads: KitPad[] } {
  const { buffer, spans } = layOut(hits.map((h) => h.buffer), 0)
  return { buffer, pads: spans.map((s, i) => ({ name: hits[i].name, start: s.start, dur: s.dur })) }
}

/** Plays a buffer (or a piece of it) once as it is, for an audition; returns a stop. */
export function auditionBuffer(buffer: AudioBuffer, gain = 0.8, start = 0, dur?: number): () => void {
  const ctx = getSharedAudioCtx()
  if (ctx.state === 'suspended') void ctx.resume()
  const src = ctx.createBufferSource()
  src.buffer = buffer
  const g = ctx.createGain()
  g.gain.value = gain
  src.connect(g).connect(ctx.destination)
  src.start(ctx.currentTime + 0.01, start, dur)
  return () => {
    try { src.stop() } catch { /* already ended */ }
    g.disconnect()
  }
}
