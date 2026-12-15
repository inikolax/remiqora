import { computed, ref, watch } from 'vue'
import type { Ref } from 'vue'
import { countSyllables, mapLyrics } from '../../../audio/score/lyricsMap'
import { useScoreWorkspace } from '../../../stores/scoreWorkspace'

/**
 * "With melody | Text only" over the lyrics of a song sung by the form's notes: one choice for the engines, kept over a
 * reload. The strips come from the Notes workspace's own lyrics map (mapLyrics over the form's score and the form's
 * own words, which the Notes editor reads too once they are handed over), so the sheet and the "By words" view always pair a line with the same notes.
 */
const KEY = 'remiqora.sheet.melody'
const read = (): boolean => { try { return localStorage.getItem(KEY) !== 'off' } catch { return true } }
export const melodyStrips = ref(read())
watch(melodyStrips, (on) => { try { localStorage.setItem(KEY, on ? 'on' : 'off') } catch { /* private window */ } })

/** The sheet's `melody` prop: the score and its lyrics map while the song is sung by the notes and the strips are on.
 *  The map is laid with the words the notes were last written or sung for (`notesLyrics`, the forms' snapshot), not
 *  with the words now: the sheet then gives a line a strip only when its words are among those (LyricsSheet), so a
 *  line typed after the notes, or a verse moved, never shows the notes of another line. Notes made before any words
 *  (drawn first, the words typed after) were written for no words: any words go on them, so the map takes these. */
export function useSheetMelody(byNotes: Ref<boolean>, lyrics: Ref<string>, notesLyrics: Ref<string>, engine: string) {
  const ws = useScoreWorkspace()
  return computed(() => {
    if (!byNotes.value || !melodyStrips.value) return null
    const ed = ws.formEditor()
    const score = ed.score.value
    if (!score.voices.vocal.length) return null
    const base = countSyllables(notesLyrics.value) ? notesLyrics.value : lyrics.value
    return { score, map: mapLyrics(score, base), base, engine }
  })
}
