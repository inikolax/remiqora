/**
 * The bytes of a .musicxml, .xml or .mxl file as the XML text inside. An .mxl is a ZIP whose META-INF/container.xml
 * names the score; it is unpacked by the platform's DecompressionStream, the score file alone. Files come from
 * anywhere: the size is limited, unpacked too (counted while unpacking, whatever the ZIP claims).
 */
import { childrenOf, parseXml } from './xmlLite.ts'

/** Why a file was not read: `tooBig`, `notMusicXml` (another kind of file), `broken` (damaged), `empty` (no notes). */
export type MusicXmlErrorCode = 'tooBig' | 'notMusicXml' | 'broken' | 'empty'

export class MusicXmlError extends Error {
  readonly code: MusicXmlErrorCode
  constructor(code: MusicXmlErrorCode, detail = '') {
    super(detail || code)
    this.code = code
  }
}

/** The largest file read, and the largest score inside an .mxl: a full orchestral score fits. */
export const MAX_XML_BYTES = 30 * 1024 * 1024
const MAX_ENTRIES = 2000

const isZip = (b: Uint8Array): boolean => b[0] === 0x50 && b[1] === 0x4b

/** A score file by its name, or by how it starts (a ZIP, or XML): the rest is taken for MIDI. */
export async function isMusicXmlFile(f: File): Promise<boolean> {
  if (/\.(musicxml|xml|mxl)$/i.test(f.name)) return true
  if (/\.(midi?|abc|txt)$/i.test(f.name)) return false
  try {
    const b = new Uint8Array(await f.slice(0, 256).arrayBuffer())
    return isZip(b) || /^\s*<(\?xml|!DOCTYPE|score-)/.test(decodeXml(b))
  } catch { return false }
}

/** XML bytes as text: by the byte order mark, else the encoding the declaration names, else UTF-8. */
function decodeXml(b: Uint8Array): string {
  let enc = 'utf-8'
  if ((b[0] === 0xff && b[1] === 0xfe) || (b[0] === 0x3c && b[1] === 0)) enc = 'utf-16le'
  else if ((b[0] === 0xfe && b[1] === 0xff) || (b[0] === 0 && b[1] === 0x3c)) enc = 'utf-16be'
  else {
    const head = String.fromCharCode(...b.subarray(0, 200))
    const named = head.match(/^[^<]*<\?xml[^>]*encoding\s*=\s*["']([\w.:-]+)["']/)?.[1]
    // a declaration read as bytes cannot be UTF-16, whatever it says
    if (named && !/^utf-?16/i.test(named)) enc = named
  }
  try { return new TextDecoder(enc).decode(b) } catch { return new TextDecoder().decode(b) }
}

interface Entry { name: string; method: number; packed: number; size: number; offset: number; flags: number }

function zipEntries(b: Uint8Array): Entry[] {
  const v = new DataView(b.buffer, b.byteOffset, b.byteLength)
  let end = -1
  for (let i = b.length - 22; i >= 0 && i >= b.length - 22 - 0xffff; i--) if (v.getUint32(i, true) === 0x06054b50) { end = i; break }
  if (end < 0) throw new MusicXmlError('broken', 'no ZIP directory')
  const count = v.getUint16(end + 10, true)
  if (count > MAX_ENTRIES) throw new MusicXmlError('tooBig', 'too many files in the ZIP')
  let at = v.getUint32(end + 16, true)
  const out: Entry[] = []
  const dec = new TextDecoder()
  for (let i = 0; i < count; i++) {
    if (at + 46 > b.length || v.getUint32(at, true) !== 0x02014b50) throw new MusicXmlError('broken', 'a broken ZIP directory')
    const nameLen = v.getUint16(at + 28, true)
    out.push({
      flags: v.getUint16(at + 8, true), method: v.getUint16(at + 10, true),
      packed: v.getUint32(at + 20, true), size: v.getUint32(at + 24, true), offset: v.getUint32(at + 42, true),
      name: dec.decode(b.subarray(at + 46, at + 46 + nameLen)),
    })
    at += 46 + nameLen + v.getUint16(at + 30, true) + v.getUint16(at + 32, true)
  }
  return out
}

/** One file of the ZIP unpacked, at most `max` bytes. */
async function unpack(b: Uint8Array, e: Entry, max: number): Promise<Uint8Array> {
  const v = new DataView(b.buffer, b.byteOffset, b.byteLength)
  if (e.flags & 1) throw new MusicXmlError('broken', 'an encrypted ZIP')
  if (e.size > max) throw new MusicXmlError('tooBig')
  if (e.offset + 30 > b.length || v.getUint32(e.offset, true) !== 0x04034b50) throw new MusicXmlError('broken', 'a broken ZIP entry')
  const from = e.offset + 30 + v.getUint16(e.offset + 26, true) + v.getUint16(e.offset + 28, true)
  if (from + e.packed > b.length) throw new MusicXmlError('broken', 'the ZIP ends early')
  const data = b.slice(from, from + e.packed)
  if (e.method === 0) return data
  if (e.method !== 8) throw new MusicXmlError('broken', `ZIP method ${e.method}`)
  const reader = new Blob([data]).stream().pipeThrough(new DecompressionStream('deflate-raw')).getReader()
  const chunks: Uint8Array[] = []
  let total = 0
  for (;;) {
    let r: Awaited<ReturnType<typeof reader.read>>
    try { r = await reader.read() } catch { throw new MusicXmlError('broken', 'broken ZIP data') }
    if (r.done) break
    total += r.value.length
    if (total > max) {
      void reader.cancel().catch(() => { /* already failed */ })
      throw new MusicXmlError('tooBig')
    }
    chunks.push(r.value)
  }
  const out = new Uint8Array(total)
  let at = 0
  for (const c of chunks) { out.set(c, at); at += c.length }
  return out
}

/** The score's XML text of a file's bytes. */
export async function musicXmlText(bytes: ArrayBuffer | Uint8Array, max = MAX_XML_BYTES): Promise<string> {
  const b = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes)
  if (b.length > max) throw new MusicXmlError('tooBig')
  if (!isZip(b)) return decodeXml(b)
  const entries = zipEntries(b)
  let score: Entry | undefined
  const container = entries.find((e) => e.name === 'META-INF/container.xml')
  if (container) {
    const text = decodeXml(await unpack(b, container, Math.min(max, 1 << 20)))
    let files: { path: string; type: string }[] = []
    try {
      files = childrenOf(parseXml(text), 'rootfiles').flatMap((r) => childrenOf(r, 'rootfile'))
        .map((f) => ({ path: f.attrs['full-path'] ?? '', type: f.attrs['media-type'] ?? '' }))
    } catch { /* a broken container: the score is looked for by its name */ }
    // the first is the score; the others are the same score as a PDF, a picture...
    const root = files.find((f) => !f.type || /musicxml|xml$/i.test(f.type))
    score = root && entries.find((e) => e.name === root.path)
  }
  score ??= entries.find((e) => /\.(musicxml|xml)$/i.test(e.name) && !/^(META-INF|__MACOSX)\//i.test(e.name))
  if (!score) throw new MusicXmlError('notMusicXml', 'no score in the ZIP')
  return decodeXml(await unpack(b, score, max))
}
