/**
 * A small XML reader for score files from anywhere (MusicXML): elements, attributes and text, nothing else. It never
 * fetches or expands anything: a DOCTYPE is skipped whole, with whatever entities it declares, and only the five
 * built-in entities and character numbers are decoded. The nesting and the number of elements are limited, and a file
 * that is not well formed throws `XmlError`. It also runs where there is no DOMParser (the tests).
 */

export interface XmlNode {
  /** Without a namespace prefix. */
  name: string
  attrs: Record<string, string>
  children: XmlNode[]
  /** The element's own text (its children's is theirs). */
  text: string
}

export class XmlError extends Error {}

const MAX_DEPTH = 64
const MAX_ELEMENTS = 2_000_000
const NO_ATTRS: Record<string, string> = Object.freeze(Object.create(null) as Record<string, string>)

const ENTITIES: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'" }

function decode(s: string): string {
  if (!s.includes('&')) return s
  return s.replace(/&(#x[0-9a-f]{1,8}|#\d{1,8}|[a-z]{2,4});/gi, (whole, e: string) => {
    if (e[0] !== '#') return Object.hasOwn(ENTITIES, e) ? ENTITIES[e] : whole
    const code = e[1] === 'x' || e[1] === 'X' ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10)
    return code > 0 && code <= 0x10ffff ? String.fromCodePoint(code) : ''
  })
}

/** The index after a DOCTYPE: its closing ">", outside quotes and the [...] of an internal subset. */
function skipDoctype(s: string, from: number): number {
  let quote = ''
  let depth = 0
  for (let i = from; i < s.length; i++) {
    const c = s[i]
    if (quote) { if (c === quote) quote = '' }
    else if (c === '"' || c === "'") quote = c
    else if (c === '[') depth++
    else if (c === ']') depth--
    else if (c === '>' && depth <= 0) return i + 1
  }
  throw new XmlError('unclosed DOCTYPE')
}

export function parseXml(s: string): XmlNode {
  const nameRe = /[^\s/>=<"']+/y
  const attrRe = /\s+([^\s/>=<"']+)\s*=\s*(?:"([^"<]*)"|'([^'<]*)')/y
  const endRe = /\s*(\/?)>/y
  const stack: XmlNode[] = []
  let root: XmlNode | null = null
  let count = 0
  let i = 0
  const after = (mark: string, from: number): number => {
    const at = s.indexOf(mark, from)
    if (at < 0) throw new XmlError(`no ${mark}`)
    return at
  }
  const local = (name: string): string => name.slice(name.indexOf(':') + 1)
  while (i < s.length) {
    const lt = s.indexOf('<', i)
    const top = stack[stack.length - 1]
    if (top) {
      if (lt < 0) throw new XmlError('the file ends early')
      if (lt > i) top.text += decode(s.slice(i, lt))
    }
    if (lt < 0) break
    if (s.startsWith('<!--', lt)) { i = after('-->', lt + 4) + 3; continue }
    if (s.startsWith('<?', lt)) { i = after('?>', lt + 2) + 2; continue }
    if (s.startsWith('<![CDATA[', lt)) {
      const end = after(']]>', lt + 9)
      if (top) top.text += s.slice(lt + 9, end)
      i = end + 3
      continue
    }
    if (s.startsWith('<!', lt)) {
      if (root) throw new XmlError('a declaration inside the document')
      i = skipDoctype(s, lt + 2)
      continue
    }
    if (s[lt + 1] === '/') {
      const end = after('>', lt)
      if (!top || local(s.slice(lt + 2, end).trim()) !== top.name) throw new XmlError('tags do not match')
      stack.pop()
      i = end + 1
      // what follows the root is of no interest
      if (!stack.length) break
      continue
    }
    nameRe.lastIndex = lt + 1
    const name = nameRe.exec(s)
    if (!name) throw new XmlError('a tag without a name')
    if (++count > MAX_ELEMENTS) throw new XmlError('too many elements')
    const node: XmlNode = { name: local(name[0]), attrs: NO_ATTRS, children: [], text: '' }
    let at = nameRe.lastIndex
    for (;;) {
      attrRe.lastIndex = at
      const a = attrRe.exec(s)
      if (!a) break
      if (node.attrs === NO_ATTRS) node.attrs = Object.create(null) as Record<string, string>
      node.attrs[local(a[1])] = decode(a[2] ?? a[3] ?? '')
      at = attrRe.lastIndex
    }
    endRe.lastIndex = at
    const end = endRe.exec(s)
    if (!end) throw new XmlError('a broken tag')
    if (top) top.children.push(node)
    else root = node
    i = endRe.lastIndex
    if (end[1]) { if (!top) break } // an empty root
    else {
      stack.push(node)
      if (stack.length > MAX_DEPTH) throw new XmlError('nested too deep')
    }
  }
  if (!root || stack.length) throw new XmlError('no document')
  return root
}

export const child = (n: XmlNode | undefined, name: string): XmlNode | undefined => n?.children.find((c) => c.name === name)
export const childrenOf = (n: XmlNode | undefined, name: string): XmlNode[] => n?.children.filter((c) => c.name === name) ?? []
/** The child's text, trimmed; '' when it is not there. */
export const textOf = (n: XmlNode | undefined, name: string): string => child(n, name)?.text.trim() ?? ''
/** The child's number, or null when it is not there or no number. */
export function numOf(n: XmlNode | undefined, name: string): number | null {
  const t = textOf(n, name)
  const v = t ? Number(t) : NaN
  return Number.isFinite(v) ? v : null
}
