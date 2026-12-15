// A sound's range against its track's notes, as piano keys: which of them it plays cleanly and which are stretched far
// from a recorded note (more than 4 semitones).

export type KeyState = 'clean' | 'stretched' | ''
export interface RangeKey { midi: number; black: boolean; state: KeyState }
export interface SoundRange {
  keys: RangeKey[]
  /** The stretches of neighbouring keys of each kind, as [from, to] notes. */
  clean: [number, number][]
  stretched: [number, number][]
}

const BLACK = new Set([1, 3, 6, 8, 10])
const FAR = 4
/** The keyboard never shows less than this: a short range keeps its place and scale. */
const MIN_KEYS = 48

/**
 * `roots`: the notes the sound was recorded at; null for a built-in one, which plays any note as it is.
 * `pitches`: the notes on the track. Null when there is nothing to show (a built-in sound and no notes).
 */
export function soundRange(roots: readonly number[] | null, pitches: readonly number[]): SoundRange | null {
  const rs = roots ? roots.map(Math.round) : []
  const all = [...rs, ...pitches]
  if (!all.length) return null
  const from = Math.min(...pitches)
  const to = Math.max(...pitches)
  const stateOf = (m: number): KeyState => {
    const onTrack = m >= from && m <= to
    if (!roots) return onTrack ? 'clean' : ''
    const inSound = rs.length > 0 && m >= Math.min(...rs) && m <= Math.max(...rs)
    if (!onTrack && !inSound) return ''
    return rs.some((r) => Math.abs(r - m) <= FAR) ? 'clean' : 'stretched'
  }
  // whole octaves around everything, evenly widened
  let a = Math.floor(Math.min(...all) / 12) * 12
  let b = Math.floor(Math.max(...all) / 12) * 12 + 12
  for (let down = true; b - a < MIN_KEYS; down = !down) {
    if ((down && a >= 12) || b >= 120) a -= 12
    else b += 12
  }
  a = Math.max(0, a)
  b = Math.min(127, b)
  const keys: RangeKey[] = []
  for (let m = a; m <= b; m++) keys.push({ midi: m, black: BLACK.has(m % 12), state: stateOf(m) })
  const runs = (s: KeyState): [number, number][] => {
    const out: [number, number][] = []
    for (const k of keys) {
      if (k.state !== s) continue
      const last = out[out.length - 1]
      if (last && last[1] === k.midi - 1) last[1] = k.midi
      else out.push([k.midi, k.midi])
    }
    return out
  }
  return { keys, clean: runs('clean'), stretched: runs('stretched') }
}
