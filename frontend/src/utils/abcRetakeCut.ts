// "Redo from bar N" of an ACE Music take: the engine keeps the opening of the take's OWN score and writes the rest again
// (acemusic/session.py `fork_score`). It takes only a byte-exact prefix of the score it wrote, ending on a bar line
// ("|", "||", "|]", ":|", "|:"). So the cut is made in the take's own ABC text, never in a score rebuilt from it, and
// only where every voice has finished a bar: ACE Music writes its voices in blocks (four bars of Vocal, then the same
// four of Ins), so inside a block the voices stand at different bars.

export interface AbcCut {
  /** The opening of the take's ABC to send, exactly as written (`abc_prefix`). */
  prefix: string
  /** Whole bars every voice keeps: the new take is written again from bar `bars + 1` (1-based) on. */
  bars: number
}

/** A bar line, as the engine reads one (lm/stages.py `completed_abc_prefix`). */
const BAR = /\|(?:\||\]|:)?|:\|/y
/** A note or a rest: what makes a bar a bar (a "|:" at the start of a line closes none). */
const SOUND = /[A-Ga-gzZxX]/
/** A whole-bar rest of n bars ("Z4"); "Z" alone is one. */
const BAR_REST = /[ZX](\d*)/y

/**
 * The latest place in `abc` where no voice has more than `keep` whole bars and every voice has at least one, or null.
 * `keep` is the number of bars to keep (the cursor's bar, 0-based). The cut keeps the line break after a bar line that
 * ends its line.
 */
export function abcCutBefore(abc: string, keep: number): AbcCut | null {
  if (keep < 1) return null
  const header = /^K:[^\n]*\n/m.exec(abc)
  if (!header) return null
  const bodyStart = header.index + header[0].length
  // every voice of the body (a score without V: is one voice)
  const voices = new Set<string>()
  const counts = new Map<string, number>()
  let voice = '1'
  let best: AbcCut | null = null
  // a voice's bar so far: has it sound, and how many bars it closes (a "Z4" closes four)
  const open = new Map<string, { sound: boolean; bars: number }>()
  const bar = (v: string) => open.get(v) ?? (open.set(v, { sound: false, bars: 1 }), open.get(v)!)

  // the voices first, so a voice that comes in later still counts (it has kept no bars before it comes in)
  for (const line of abc.slice(bodyStart).split('\n')) {
    const v = /^\s*V:\s*(\S+)/.exec(line)
    if (v) voices.add(v[1])
    for (const m of line.matchAll(/\[V:\s*([^\]\s]+)[^\]]*\]/g)) voices.add(m[1])
  }
  if (!voices.size) voices.add('1')
  for (const v of voices) counts.set(v, 0)

  let pos = bodyStart
  for (const rawLine of abc.slice(bodyStart).split('\n')) {
    const lineStart = pos
    const lineEnd = lineStart + rawLine.length
    pos = lineEnd + 1
    const line = rawLine.replace(/\r$/, '')
    const field = /^\s*([A-Za-z]):\s*(.*)$/.exec(line)
    if (field) {
      if (field[1] === 'V') voice = field[2].split(/\s+/)[0] || voice
      continue
    }
    if (/^\s*%/.test(line)) continue
    let i = 0
    while (i < line.length) {
      const c = line[i]
      if (c === '%') break
      if (c === '"') {
        const end = line.indexOf('"', i + 1)
        i = end < 0 ? line.length : end + 1
        continue
      }
      if (c === '[' && /^\[[A-Za-z]:/.test(line.slice(i, i + 3))) {
        const end = line.indexOf(']', i)
        const inner = line.slice(i + 1, end < 0 ? line.length : end)
        if (inner.startsWith('V:')) voice = inner.slice(2).trim().split(/\s+/)[0] || voice
        i = end < 0 ? line.length : end + 1
        continue
      }
      BAR.lastIndex = i
      const b = BAR.exec(line)
      if (b) {
        i += b[0].length
        const st = bar(voice)
        if (!st.sound) continue
        if (!voices.has(voice)) { voices.add(voice); counts.set(voice, 0) }
        counts.set(voice, (counts.get(voice) ?? 0) + st.bars)
        open.set(voice, { sound: false, bars: 1 })
        const kept = [...voices].map((v) => counts.get(v) ?? 0)
        // a voice past the bar: every place after this one keeps too much
        if (Math.max(...kept) > keep) return best
        const least = Math.min(...kept)
        if (least >= 1) {
          // a bar line that ends its line takes the line break with it
          const end = line.slice(i).trim() ? lineStart + i : Math.min(abc.length, lineEnd + 1)
          best = { prefix: abc.slice(0, end), bars: least }
        }
        continue
      }
      BAR_REST.lastIndex = i
      const r = BAR_REST.exec(line)
      if (r) {
        const st = bar(voice)
        st.sound = true
        st.bars = r[1] ? Math.max(1, parseInt(r[1], 10)) : 1
        i += r[0].length
        continue
      }
      if (SOUND.test(c)) bar(voice).sound = true
      i++
    }
  }
  return best
}
