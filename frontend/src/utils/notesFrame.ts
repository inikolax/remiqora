import { parseAbc } from '../audio/abcParser'
import { OTHER_MODES, parseKey } from '../audio/score/theory'
import type { Mode } from '../audio/score/theory'

// What a score sets for ACE Music when the song is sung by it: its length, tempo, key and metre. The engine reads the
// tempo, the key and the metre from the score's own header (acemusic/options.py `score_metas`), but a value the request
// gives wins over the score's; the length it never reads, so without one the model guesses it (and a form's 60 s cut
// an 86 s score). So a request that sings notes sends the length from here and leaves the other three out.

/** Seconds after the score's last bar, so the last note is not cut off. */
export const NOTES_TAIL_SEC = 2
/** ACE Music's range of a song's length (the form's too). */
export const NOTES_MIN_SEC = 10
export const NOTES_MAX_SEC = 600

export interface NotesFrame {
  /** The score's own length in seconds (its bars at its tempo); 0 when it has no bars. */
  scoreSec: number
  /** The length to ask for: the whole score and a short tail, within ACE Music's range; null without bars. */
  seconds: number | null
  /** Quarter notes per minute, as the engine reads Q: (null without one: the model picks it). */
  bpm: number | null
  /** The Q: line is one the engine cannot read (a bare "Q:120"): the tempo has to be sent for it. */
  bpmUnread: boolean
  /** The key as the engine spells it ("B♭ major"; a mode as its major or minor: A dorian is "A minor"), or the K:
   *  text when it is no key at all. */
  key: string
  /** The key to send as the request's keyscale: the engine does not read this K: line itself (a mode "Ador", "A minor"
   *  written long), so it gets the major or minor of the mode. '' when it reads the line or there is no key. */
  keySend: string
  /** The tonic as written for people ("A", "B♭"); '' when the K: text is no key. */
  keyTonic: string
  /** The mode when it is neither major nor minor (dorian, phrygian, lydian, mixolydian, locrian); '' otherwise. */
  keyMode: Mode | ''
  /** The metre as written ("6/8"), '' without M:. */
  metre: string
}

/** A K: value as ACE Music's plan spells keys ("A minor", "B♭ major", "F# minor"); a mode is its major or minor with the
 *  same third (A dorian, phrygian, locrian: minor; lydian, mixolydian: major). '' when the text is no key. */
export function aceKeyscale(keyText: string): string {
  const info = parseKey(keyText)
  if (!info) return ''
  return `${info.tonicName[0]}${info.tonicName.slice(1).replace('b', '♭')} ${info.minorLike ? 'minor' : 'major'}`
}

/** The frame of an ABC score (see above). Never throws: a score it cannot read has no length. */
export function notesFrame(abc: string): NotesFrame {
  const out: NotesFrame = { scoreSec: 0, seconds: null, bpm: null, bpmUnread: false, key: '', keySend: '', keyTonic: '', keyMode: '', metre: '' }
  if (!abc.trim()) return out
  // the header lines as the engine reads them (whole lines, first match)
  const key = /^K:\s*([A-G])([#b]?)(m|min|minor|maj|major)?\s*$/m.exec(abc)
  const text = /^K:\s*(\S[^\n%]*?)\s*$/m.exec(abc)?.[1] ?? ''
  const info = parseKey(text)
  if (info) {
    out.keyTonic = info.tonicName.replace('#', '♯').replace('b', '♭')
    if ((OTHER_MODES as string[]).includes(info.mode)) out.keyMode = info.mode
  }
  if (key) out.key = `${key[1]}${key[2].replace('b', '♭')} ${['m', 'min', 'minor'].includes(key[3] ?? '') ? 'minor' : 'major'}`
  else if (info) {
    // a mode, or a plain key written long ("A minor"): the engine does not read the line, so the request carries the
    // key for it, a mode as the major or minor with the same third (dorian, phrygian, locrian: minor; lydian, mixolydian: major)
    out.key = aceKeyscale(text)
    out.keySend = out.key
  } else out.key = text
  const metre = /^M:\s*(\d+)\s*\/\s*(\d+)\s*$/m.exec(abc)
  if (metre) out.metre = `${metre[1]}/${metre[2]}`
  const tempo = /^Q:\s*(\d+)\/(\d+)\s*=\s*(\d+(?:\.\d+)?)\s*$/m.exec(abc)
  if (tempo) {
    const bpm = (parseFloat(tempo[3]) * 4 * parseInt(tempo[1], 10)) / parseInt(tempo[2], 10)
    out.bpm = Number.isInteger(bpm) ? bpm : Math.round(bpm * 10) / 10
  } else {
    const bare = /^Q:\s*(\d+(?:\.\d+)?)\s*$/m.exec(abc)
    if (bare) { out.bpm = parseFloat(bare[1]); out.bpmUnread = true }
  }
  try {
    out.scoreSec = parseAbc(abc).durationSec
  } catch { /* unreadable: no length */ }
  if (out.scoreSec > 0) {
    out.seconds = Math.min(NOTES_MAX_SEC, Math.max(NOTES_MIN_SEC, Math.ceil(out.scoreSec + NOTES_TAIL_SEC)))
  }
  return out
}
