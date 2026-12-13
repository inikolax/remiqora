// Chord symbols of an ABC score: the quoted names over the notes ("Dm" z4, "G7/B" c2). Annotations are quoted too but
// begin with a placement sign (^ _ < > @), so they stay; header and field lines (T:, w: lyrics, V:...) and comments are
// never touched.

/** A quoted text that names a chord: a letter A-G first (a "(Am)" in brackets too), or "no chord". */
const CHORD = /^\s*\(?\s*(?:[A-G]|N\.?C\.?\s*$)/

/** The score without its chord symbols: what YuE2 gets when it sings by the melody alone (plan 'melody'). */
export function stripChordSymbols(abc: string): string {
  return abc.split(/(\r?\n)/).map((part) => {
    if (part === '\n' || part === '\r\n') return part
    // a field line (the header, V:, w: lyrics...) or a whole comment line
    if (/^\s*(?:[A-Za-z]:|%)/.test(part)) return part
    // the notes before a comment; the comment itself is kept as it is
    const cut = commentStart(part)
    const body = cut < 0 ? part : part.slice(0, cut)
    const rest = cut < 0 ? '' : part.slice(cut)
    return body.replace(/"([^"\n]*)"/g, (whole, text: string) => (CHORD.test(text) ? '' : whole)) + rest
  }).join('')
}

/** Where a line's comment starts (a % outside quotes), or -1. */
function commentStart(line: string): number {
  let quoted = false
  for (let i = 0; i < line.length; i++) {
    const c = line[i]
    if (c === '"') quoted = !quoted
    else if (c === '%' && !quoted && line[i - 1] !== '\\') return i
  }
  return -1
}
