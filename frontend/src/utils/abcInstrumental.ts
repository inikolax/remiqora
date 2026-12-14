// A song without words that follows notes: the engine sings whatever the score's vocal voice holds (a wordless
// vocalise when there is nothing to sing), so the vocal voice is emptied before the score is sent. The form's own
// notes stay as they are.
import { abcToScore, clearVoice, scoreToAbc } from '../audio/score'
import { comparedLines } from './notesDrift'

/** The lyrics have nothing to sing: empty, or section tags alone. */
export const noSungLines = (lyrics: string): boolean => comparedLines(lyrics).length === 0

/** The score without its vocal melody (the instrument voice, chords, sections, key, tempo and meters kept).
 *  A score without vocal notes, or one that cannot be read, comes back as it is. */
export function instrumentalAbc(abc: string): string {
  try {
    const { score } = abcToScore(abc)
    if (!score.voices.vocal.length) return abc
    return scoreToAbc(clearVoice(score, 'vocal'))
  } catch {
    return abc
  }
}
