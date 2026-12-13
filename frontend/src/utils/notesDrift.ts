// How far the words and the style moved from the ones the form's notes were last sung (or confirmed) with. Shared by
// YuE2's and ACE Music's forms: a big change of the words alone is said (the yellow line, "Keep" / "Don't sing to
// them"); the words AND the style changed means another song, and the notes are set aside by themselves. The style
// alone never counts: "Same notes, another style" changes it on purpose.

/** The words and the style a decision compares. */
export interface NotesText { lyrics: string; style: string }

/** A text's sung lines as compared: no section tags, case, punctuation or spacing (none of it changes the syllables). */
export function comparedLines(text: string): string[] {
  return text.split(/\r?\n/)
    .filter((l) => l.trim() && !/^\s*\[.*\]\s*$/.test(l))
    .map((l) => l.toLowerCase().replace(/[\p{P}\p{S}]/gu, '').replace(/\s+/g, ' ').trim())
    .filter(Boolean)
}

/** At least half the lines (and two or more) are not among the notes' words. Notes made before any words (drawn,
 *  imported, taken from a song) are waiting for words: writing them is no change. */
export function lyricsDrifted(base: string, now: string): boolean {
  const known = new Set(comparedLines(base))
  if (!known.size) return false
  const lines = comparedLines(now)
  const fresh = lines.filter((l) => !known.has(l)).length
  return fresh >= 2 && fresh * 2 >= lines.length
}

/** A style's words (tags or a caption), lowercased, two letters or more. */
export function styleWords(text: string): Set<string> {
  return new Set((text.toLowerCase().match(/[\p{L}\p{N}]{2,}/gu) ?? []))
}

/** The style is another one: fewer than half of the words of both are shared (a tag added or dropped is no change).
 *  A style written after the notes (none before) or being retyped (none now) is no change either. */
export function styleChanged(base: string, now: string): boolean {
  const a = styleWords(base)
  const b = styleWords(now)
  if (!a.size || !b.size) return false
  let shared = 0
  for (const w of a) if (b.has(w)) shared++
  return shared / (a.size + b.size - shared) < 0.5
}

/** 'none': the notes fit; 'drift': the words changed a lot (said, the user decides); 'aside': the words and the style
 *  both changed, so the notes belong to another song and are set aside. */
export function notesChange(base: NotesText, now: NotesText): 'none' | 'drift' | 'aside' {
  if (!lyricsDrifted(base.lyrics, now.lyrics)) return 'none'
  return styleChanged(base.style, now.style) ? 'aside' : 'drift'
}
