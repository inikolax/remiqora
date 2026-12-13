import { abcToScore } from '../audio/score/parse'
import { scoreToMidi } from '../audio/score/exportMidi'
import { scoreToMusicXml } from '../audio/score/exportMusicXml'

/** The files a score (YuE2's or ACE Music's ABC) can be saved as. */
export const SCORE_FORMATS = ['abc', 'mid', 'musicxml'] as const
export type ScoreFormat = (typeof SCORE_FORMATS)[number]
export const SCORE_FORMAT_LABEL: Record<ScoreFormat, string> = { abc: 'ABC', mid: 'MIDI', musicxml: 'MusicXML' }

/** Saves the ABC score as a file: as it is, or read into the editor's model and written as MIDI or MusicXML. */
export function downloadScore(abc: string, baseName: string, format: ScoreFormat): void {
  const base = baseName.replace(/\.[^.]+$/, '').replace(/[\\/:*?"<>|]+/g, '_') || 'score'
  let blob: Blob
  if (format === 'abc') blob = new Blob([abc], { type: 'text/vnd.abc;charset=utf-8' })
  else {
    const { score } = abcToScore(abc)
    blob = format === 'mid'
      ? new Blob([scoreToMidi(score) as BlobPart], { type: 'audio/midi' })
      : new Blob([scoreToMusicXml(score)], { type: 'application/vnd.recordare.musicxml+xml;charset=utf-8' })
  }
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `${base}.${format}`
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
