import type { DrumSound, InstrumentSound } from './samplerProject'
import { cutoffHz, playHit, playNote, silence } from './samplerEngine'
import type { Voice } from './samplerEngine'
import type { LaneVoice } from './noteClipEngine'
import { capVoices, drumPadOf, planClip, planClipNotes } from './noteClips'
import type { PlannedNote } from './noteClips'
import type { Clip } from './timelineTypes'

/** "Hear a sound on the track's own notes": the sound menu's preview, outside the project's transport. */

/** The opening of a track: its notes from the first one on, `sec` seconds of them, timed from 0. */
export function openingOf(clips: readonly Clip[], bpm: number, sec = 4): PlannedNote[] {
  const all = clips.filter((c) => c.type === 'midi').flatMap((c) => planClipNotes(planClip(c, bpm), 0)).sort((a, b) => a.at - b.at)
  if (!all.length) return []
  const from = all[0].at
  return capVoices(all.filter((n) => n.at < from + sec).map((n) => ({ ...n, at: n.at - from, held: Math.min(n.held, from + sec - n.at) })), 24)
}

/** A short example for a track with no notes yet, in the register the sound is meant for. */
export function exampleFor(sound: InstrumentSound | DrumSound): PlannedNote[] {
  const note = (n: number, at: number, held: number): PlannedNote => ({ note: n, at, held, vel: 100, prev: null })
  if (sound.type === 'synthKit' || sound.type === 'kit') return [36, 42, 38, 42, 36, 36, 38, 46].map((n, i) => note(n, i * 0.2, 0.15))
  if (sound.type === 'synth' && sound.preset === 'analogBass') return [40, 40, 43, 45].map((n, i) => note(n, i * 0.35, 0.3))
  if (sound.type === 'synth' && sound.preset === 'warmPad') return [57, 60, 64].map((n) => note(n, 0, 2))
  // a made sound near the notes it has
  const roots = sound.type === 'sample' ? sound.zones.map((z) => z.root).sort((a, b) => a - b) : []
  const base = roots.length ? Math.round(roots[Math.floor(roots.length / 2)]) : 60
  return [0, 4, 7, 12].map((d, i) => note(base + d, i * 0.28, i === 3 ? 0.9 : 0.26))
}

/** Plays notes with a track's voice straight to the speakers; returns how long it lasts and how to stop it. */
export function playPreview(ctx: AudioContext, voice: LaneVoice, notes: readonly PlannedNote[]): { seconds: number; stop: () => void } {
  if (ctx.state === 'suspended') void ctx.resume()
  const out = ctx.createGain()
  out.gain.value = 0.8
  const tone = ctx.createBiquadFilter()
  tone.type = 'lowpass'
  tone.frequency.value = cutoffHz(voice.shaping.cutoff)
  out.connect(tone).connect(ctx.destination)
  const t0 = ctx.currentTime + 0.03
  const voices: Voice[] = []
  let end = 0
  for (const n of notes) {
    let v: Voice | null = null
    if (voice.kind === 'drums') {
      const pad = drumPadOf(n.note)
      if (pad != null) v = playHit(ctx, out, voice, pad, t0 + n.at, n.vel)
    } else v = playNote(ctx, out, voice, n.note, t0 + n.at, n.held, n.vel, n.prev)
    if (v) voices.push(v)
    end = Math.max(end, n.at + n.held)
  }
  let gone = false
  return {
    seconds: end + 0.3,
    stop: () => {
      if (gone) return
      gone = true
      silence(ctx, voices)
      setTimeout(() => { out.disconnect(); tone.disconnect() }, 200)
    },
  }
}
