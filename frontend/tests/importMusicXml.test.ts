// MusicXML into the Notes editor: small scores written here by hand, one for each thing the importer handles, a
// round trip through our own export, and files that are broken or made to be huge.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { deflateRawSync } from 'node:zlib'
import { MusicXmlError, isMusicXmlFile, musicXmlText } from '../src/audio/score/musicXmlFile.ts'
import { defaultMusicXmlParts, musicXmlToScore, readMusicXml } from '../src/audio/score/importMusicXml.ts'
import type { MusicXmlImportOptions } from '../src/audio/score/importMusicXml.ts'
import { scoreToMusicXml } from '../src/audio/score/exportMusicXml.ts'
import { scoreToAbc } from '../src/audio/score/write.ts'
import { abcToScore } from '../src/audio/score/parse.ts'
import { parseXml } from '../src/audio/score/xmlLite.ts'
import { chordTick, meterAt } from '../src/audio/score/types.ts'
import type { Note, Score } from '../src/audio/score/types.ts'
import { makeZip } from '../src/utils/zip.ts'

// ---- writing small scores: 12 divisions a quarter unless a test says otherwise ----
interface N { dur?: number; voice?: number; extra?: string; chord?: boolean; lyric?: string }
const n = (p: string, o: N = {}): string => {
  const m = p.match(/^([A-G])([#b]?)(\d)$/)!
  const alter = m[2] ? `<alter>${m[2] === '#' ? 1 : -1}</alter>` : ''
  return `<note>${o.chord ? '<chord/>' : ''}<pitch><step>${m[1]}</step>${alter}<octave>${m[3]}</octave></pitch>` +
    `<duration>${o.dur ?? 12}</duration><voice>${o.voice ?? 1}</voice>${o.extra ?? ''}${o.lyric ?? ''}</note>`
}
const rest = (dur = 12): string => `<note><rest/><duration>${dur}</duration><voice>1</voice></note>`
const attrs = (o: { time?: string; key?: string; more?: string } = {}): string =>
  `<attributes><divisions>12</divisions><key>${o.key ?? '<fifths>0</fifths><mode>major</mode>'}</key>` +
  `<time>${(o.time ?? '4/4').split('/').map((x, i) => (i ? `<beat-type>${x}</beat-type>` : `<beats>${x}</beats>`)).join('')}</time>${o.more ?? ''}</attributes>`
const mark = (text: string): string => `<direction><direction-type><rehearsal>${text}</rehearsal></direction-type></direction>`
const syl = (text: string, syllabic = 'single', number = 1): string => `<lyric number="${number}"><syllabic>${syllabic}</syllabic><text>${text}</text></lyric>`
const doc = (parts: { name: string; measures: string[] }[], head = ''): string =>
  `<?xml version="1.0" encoding="UTF-8"?><!DOCTYPE score-partwise PUBLIC "-//Recordare//DTD MusicXML 4.0 Partwise//EN" "http://www.musicxml.org/dtds/partwise.dtd">` +
  `<score-partwise version="4.0">${head}<part-list>${parts.map((p, i) => `<score-part id="P${i + 1}"><part-name>${p.name}</part-name></score-part>`).join('')}</part-list>` +
  parts.map((p, i) => `<part id="P${i + 1}">${p.measures.map((m, k) => (m.startsWith('<measure') ? m : `<measure number="${k + 1}">${m}</measure>`)).join('')}</part>`).join('') + '</score-partwise>'
const one = (...measures: string[]): string => doc([{ name: 'Voice', measures }])
const load = (xml: string, opts?: MusicXmlImportOptions) => musicXmlToScore(readMusicXml(xml), opts)
const flat = (notes: Note[]): number[][] => notes.map((x) => [x.pitch, x.start, x.dur])
const code = (c: string) => (e: unknown): boolean => e instanceof MusicXmlError && e.code === c
const enc = (s: string): Uint8Array => new TextEncoder().encode(s)

// ---- what comes through ----

test('notes, rests, key, meter and title', () => {
  const r = load(doc([{ name: 'Voice', measures: [
    attrs({ time: '3/4', key: '<fifths>-1</fifths><mode>minor</mode>' }) + n('D4') + n('F4', { dur: 6 }) + n('C#4', { dur: 6 }) + rest(),
    n('Bb4', { dur: 36 }),
  ] }], '<work><work-title>Small &amp; made up</work-title></work>'))
  assert.equal(r.score.key, 'Dm')
  assert.deepEqual(r.score.meter, [3, 4])
  assert.equal(r.score.bars, 2)
  assert.equal(r.score.title, 'Small & made up')
  assert.deepEqual(flat(r.score.voices.vocal), [[62, 0, 24], [65, 24, 12], [61, 36, 12], [70, 72, 72]])
  assert.equal(r.expanded || r.pickup, false)
})

test('a key without a mode is minor when the notes say so', () => {
  const key = '<fifths>0</fifths>'
  assert.equal(load(one(attrs({ key }) + n('A4', { dur: 24 }) + n('C5') + n('E5'), n('A4', { dur: 24 }) + n('E4') + n('G#4'))).score.key, 'Am')
  assert.equal(load(one(attrs({ key }) + n('C4', { dur: 24 }) + n('E4') + n('G4'), n('C4', { dur: 24 }) + n('G4') + n('B4'))).score.key, 'C')
})

test('parts: the one with words is the melody, the choice is the caller\'s, drums cannot be chosen', () => {
  const drum = '<note><unpitched><display-step>C</display-step><display-octave>5</display-octave></unpitched><duration>48</duration></note>'
  const info = readMusicXml(doc([
    { name: 'Flute', measures: [attrs() + n('C6', { dur: 48 })] },
    { name: 'Soprano', measures: [attrs() + n('C5', { dur: 48, lyric: syl('la') })] },
    { name: 'Kit', measures: [attrs() + drum] },
  ]))
  assert.deepEqual(info.parts.map((p) => [p.name, p.noteCount, p.isDrums]), [['Flute', 1, false], ['Soprano', 1, false], ['Kit', 1, true]])
  assert.deepEqual(defaultMusicXmlParts(info), { vocal: 1, ins: 0 })
  const r = musicXmlToScore(info, { vocalPart: 0, insPart: null })
  assert.deepEqual(flat(r.score.voices.vocal), [[84, 0, 96]])
  assert.equal(r.score.voices.ins.length, 0)
})

test('voices of one part are listed apart, backup and forward are followed', () => {
  const info = readMusicXml(one(attrs() + n('E5', { dur: 24 }) + n('F5', { dur: 24 }) + '<backup><duration>48</duration></backup><forward><duration>12</duration></forward>' + n('C4', { voice: 2, dur: 36 })))
  assert.deepEqual(info.parts.map((p) => [p.voiceNo, p.lo, p.hi]), [[1, 76, 77], [2, 60, 60]])
  const r = musicXmlToScore(info, { vocalPart: 1, insPart: 0 })
  assert.deepEqual(flat(r.score.voices.vocal), [[60, 24, 72]])
  assert.deepEqual(flat(r.score.voices.ins), [[76, 0, 48], [77, 48, 48]])
})

test('ties are one note over the barline; a chord keeps its top note and says so', () => {
  const start = '<tie type="start"/>'
  const stop = '<tie type="stop"/>'
  const r = load(one(attrs() + n('C4', { dur: 36 }) + n('E4', { extra: start }), n('E4', { dur: 24, extra: stop + start }) + n('E4', { dur: 12, extra: stop }) + n('E4'),
    n('C4', { dur: 48 }) + n('G4', { dur: 48, chord: true })))
  assert.deepEqual(flat(r.score.voices.vocal), [[60, 0, 72], [64, 72, 96], [64, 168, 24], [67, 192, 96]])
  assert.equal(r.dropped.chordNotes, 1)
})

test('triplets are exact; a quintuplet is moved to steps the notes can hold', () => {
  const t = '<time-modification><actual-notes>3</actual-notes><normal-notes>2</normal-notes></time-modification>'
  const r = load(one(attrs() + n('C4', { dur: 4, extra: t }) + n('D4', { dur: 4, extra: t }) + n('E4', { dur: 4, extra: t }) + n('F4', { dur: 36 })))
  assert.deepEqual(flat(r.score.voices.vocal).map((x) => x.slice(1)), [[0, 8], [8, 8], [16, 8], [24, 72]])
  assert.equal(r.dropped.rounded, 0)
  const q = load(one('<attributes><divisions>5</divisions></attributes>' + ['C4', 'D4', 'E4', 'F4', 'G4'].map((p) => n(p, { dur: 1 })).join('') + n('A4', { dur: 15 })))
  assert.equal(q.score.voices.vocal.length, 6)
  assert.ok(q.dropped.rounded > 0)
  // what is shown is what the ABC holds
  assert.deepEqual(flat(abcToScore(scoreToAbc(q.score)).score.voices.vocal), flat(q.score.voices.vocal))
})

test('a pickup bar becomes a whole bar that starts with a rest', () => {
  const r = load(one(`<measure number="0" implicit="yes">${attrs()}${n('G4')}</measure>`, n('C5', { dur: 48 }), n('D5', { dur: 36 })))
  assert.ok(r.pickup)
  assert.equal(r.score.bars, 3)
  assert.deepEqual(r.score.meters, [])
  assert.deepEqual(flat(r.score.voices.vocal), [[67, 72, 24], [72, 96, 96], [74, 192, 72]])
})

test('meter changes, an additive meter, an odd bar and whole-bar rests of any length', () => {
  const time = (b: string, t: number): string => `<attributes><time><beats>${b}</beats><beat-type>${t}</beat-type></time></attributes>`
  const r = load(one(attrs() + n('C4', { dur: 48 }), time('3+2', 8) + n('D4', { dur: 30 }), time('3', 4) + '<note><rest measure="yes"/><duration>48</duration></note>',
    n('E4', { dur: 24 }), n('F4', { dur: 36 })))
  assert.deepEqual([0, 1, 2, 3, 4].map((b) => meterAt(r.score, b).join('/')), ['4/4', '5/8', '3/4', '2/4', '3/4'])
  assert.deepEqual(flat(r.score.voices.vocal).map((x) => x[1]), [0, 96, 96 + 60 + 72, 96 + 60 + 72 + 48])
})

test('the first tempo and key stay, later changes are counted', () => {
  const metro = '<direction><direction-type><metronome><beat-unit>quarter</beat-unit><beat-unit-dot/><per-minute>60</per-minute></metronome></direction-type></direction>'
  const info = readMusicXml(one(attrs() + metro + n('C4', { dur: 48 }), '<sound tempo="120"/><attributes><key><fifths>2</fifths></key></attributes>' + n('D4', { dur: 48 })))
  assert.equal(info.tempo, 90)
  const r = musicXmlToScore(info)
  assert.deepEqual([r.score.tempo, r.score.key, r.dropped.tempoChanges, r.dropped.keyChanges], [90, 'C', 1, 1])
  assert.equal(musicXmlToScore(info, { tempo: 77 }).score.tempo, 77)
})

// ---- repeats ----
const bar = (p: string, extra = ''): string => n(p, { dur: 48 }) + extra
const line = (loc: string, inner: string): string => `<barline location="${loc}">${inner}</barline>`
const FWD = line('left', '<repeat direction="forward"/>')
const back = (times = ''): string => line('right', `<repeat direction="backward"${times && ` times="${times}"`}/>`)
const tune = (xml: string): string => load(xml).score.voices.vocal.map((x) => 'C D EF G A B'[x.pitch - 60]).join('')

test('repeats are written out, with their count and endings', () => {
  assert.equal(tune(one(attrs() + bar('C4'), FWD + bar('D4'), bar('E4', back()), bar('F4'))), 'CDEDEF')
  assert.equal(tune(one(attrs() + bar('C4', back('3')), bar('D4'))), 'CCCD')
  const e = (num: string, type: string): string => `<ending number="${num}" type="${type}"/>`
  const voltas = one(attrs() + bar('C4'), line('left', e('1, 2', 'start')) + bar('D4', line('right', e('1, 2', 'stop') + '<repeat direction="backward"/>')),
    line('left', e('3', 'start')) + bar('E4', line('right', e('3', 'discontinue'))), bar('F4', back()), bar('G4'))
  assert.equal(tune(voltas), 'CDCDCEFFG')
  assert.ok(load(voltas).expanded)
})

test('D.C. al Fine and D.S. al Coda are followed; signs that lead nowhere leave the bars as written', () => {
  const s = (a: string): string => `<sound ${a}/>`
  assert.equal(tune(one(attrs() + bar('C4'), bar('D4', s('fine="yes"')), bar('E4', s('dacapo="yes"')))), 'CDECD')
  assert.equal(tune(one(attrs() + bar('C4'), s('segno="1"') + bar('D4', s('tocoda="1"')), bar('E4', s('dalsegno="1"')), s('coda="1"') + bar('F4'))), 'CDEDF')
  const lost = load(one(attrs() + bar('C4'), bar('D4', s('dalsegno="1"'))))
  assert.equal(lost.score.bars, 2)
  assert.ok(lost.dropped.repeats)
})

test('a bar cut in two by a repeat sign is whole again when it is played', () => {
  const r = load(one(`<measure implicit="yes">${attrs()}${n('G4')}</measure>`, n('C4', { dur: 48 }), n('D4', { dur: 36 }) + back()))
  // pickup, C, D + pickup, C, D
  assert.equal(r.score.bars, 5)
  assert.deepEqual(r.score.meters, [])
  assert.deepEqual(flat(r.score.voices.vocal).map((x) => x[1]), [72, 96, 192, 264, 288, 384])
})

// ---- words, chords, sections, transposition ----

test('words come as lyrics text with section tags, the second verse on the repeat', () => {
  const two = (a: string, b: string, s = 'single'): string => syl(a, s, 1) + syl(b, s, 2)
  const r = load(one(mark('Verse') + attrs() + n('C4', { lyric: two('hel', 'see', 'begin') }) + n('D4', { lyric: two('lo', 'ing', 'end') }) + n('E4', { lyric: two('sun', 'moon') }) + rest(),
    n('C4', { dur: 48, lyric: two('up', 'down') }) + back(),
    mark('Chorus 2') + n('G4', { dur: 24, lyric: syl('ah') }) + n('G4', { dur: 24 })))
  assert.equal(r.lyrics, '[Verse]\nhello sun\nup\n\n[Verse]\nseeing moon\ndown\n\n[Chorus 2]\nah')
  assert.deepEqual(r.score.sections.map((s) => [s.type, s.label, s.startBar, s.bars]), [['verse', 'Verse', 0, 2], ['verse', 'Verse', 2, 2], ['chorus', 'Chorus 2', 4, 1]])
})

test('the pickup goes with the section it leads into, notes and words', () => {
  const r = load(one(`<measure implicit="yes">${attrs()}${n('G4', { lyric: syl('oh') })}</measure>`, mark('Verse') + n('C4', { dur: 48, lyric: syl('sun') }), mark('Chorus') + n('D4', { dur: 48, lyric: syl('up') })))
  assert.deepEqual(r.score.sections.map((s) => [s.startBar, s.bars]), [[0, 2], [2, 1]])
  assert.equal(r.lyrics, '[Verse]\noh sun\n\n[Chorus]\nup')
})

test('chord symbols with their place, bass and degrees; marks that name no section are listed', () => {
  const h = (root: string, kind: string, more = '', text = ''): string => `<harmony><root><root-step>${root[0]}</root-step>${root[1] ? '<root-alter>-1</root-alter>' : ''}</root><kind${text && ` text="${text}"`}>${kind}</kind>${more}</harmony>`
  const r = load(one(attrs() + mark('A') + h('C', 'major-seventh', '', '△7') + n('C4', { dur: 24 }) + h('Bb', 'major', '<bass><bass-step>D</bass-step></bass>') + n('D4', { dur: 24 }),
    h('G', 'dominant', '<degree><degree-value>9</degree-value><degree-alter>-1</degree-alter><degree-type>add</degree-type></degree>') + h('A', 'half-diminished', '<offset>24</offset>') + n('E4', { dur: 48 }),
    h('F', 'none') + h('F', 'Neapolitan') + n('F4', { dur: 48 })))
  assert.deepEqual(r.score.chords.map((c) => [c.name, chordTick(c, r.score)]), [['Cmaj7', 0], ['Bb/D', 48], ['G7b9', 96], ['Am7b5', 144]])
  assert.equal(r.dropped.badChords, 1)
  assert.deepEqual(r.dropped.marks, ['A'])
})

test('a transposing instrument comes at its sounding pitch, key and chords too', () => {
  const more = '<transpose><diatonic>-1</diatonic><chromatic>-2</chromatic><octave-change>-1</octave-change></transpose>'
  const r = load(one(attrs({ key: '<fifths>2</fifths><mode>major</mode>', more }) + '<harmony><root><root-step>D</root-step></root><kind>major</kind></harmony>' + n('D5', { dur: 48 })))
  assert.deepEqual(flat(r.score.voices.vocal), [[60, 0, 96]])
  assert.equal(r.score.key, 'C')
  assert.equal(r.score.chords[0].name, 'C')
})

test('grace notes, cue notes, quarter tones and expression marks are counted, not kept', () => {
  const grace = '<note><grace/><pitch><step>B</step><octave>3</octave></pitch><voice>1</voice></note>'
  const cue = '<note><cue/><pitch><step>B</step><octave>3</octave></pitch><duration>12</duration><voice>1</voice></note>'
  const quarter = '<note><pitch><step>E</step><alter>-0.5</alter><octave>4</octave></pitch><duration>12</duration><voice>1</voice></note>'
  const r = load(one(attrs() + '<direction><direction-type><dynamics><f/></dynamics></direction-type></direction>' + grace + n('C4') + cue + quarter + n('D4')))
  assert.deepEqual(flat(r.score.voices.vocal).map((x) => x[1]), [0, 48, 72])
  assert.deepEqual([r.dropped.grace, r.dropped.microtones, r.dropped.expression], [1, 1, true])
})

test('a timewise score reads the same as a partwise one', () => {
  const xml = `<score-timewise><part-list><score-part id="P1"><part-name>Voice</part-name></score-part></part-list><measure number="1"><part id="P1">${attrs()}${bar('C4')}</part></measure><measure number="2"><part id="P1">${bar('D4')}</part></measure></score-timewise>`
  assert.equal(tune(xml), 'CD')
})

// ---- our own export and back ----

test('a round trip through our own export returns the same notes', () => {
  const abc = ['X:1', 'T:Round trip', 'M:4/4', 'L:1/32', 'Q:1/4=97', 'V: Vocal clef=treble name="Vocal Melody" snm="Vocal"', 'V: Ins clef=treble name="Ins Melody" snm="Inst."', 'K:Ebm',
    '% intro', 'V: Vocal', '"Ebm"Z|"Abm7"z8(3e4f4g4=a8b7c\'-|', 'V: Ins', 'E,16B,,16|G,,32-|',
    '% verse', 'V: Vocal', 'M:7/8', '"Bb7sus4"c\'12"Gb/Bb"_b3a13|', 'V: Ins', 'M:7/8', 'G,,4z24|',
    '% chorus', 'V: Vocal', 'M:4/4', '(3e8f8g8b16|Z|', 'V: Ins', 'M:4/4', 'Z|E,32|'].join('\n')
  const score = abcToScore(abc).score
  assert.ok(score.voices.vocal.length > 8 && score.voices.ins.length > 3)
  const same = (a: Score, b: Score): void => {
    assert.deepEqual(flat(b.voices.vocal), flat(a.voices.vocal))
    assert.deepEqual(flat(b.voices.ins), flat(a.voices.ins))
    assert.deepEqual([b.key, b.tempo, b.meter, b.meters, b.bars, b.title], [a.key, a.tempo, a.meter, a.meters, a.bars, a.title])
    assert.deepEqual(b.chords, a.chords)
    assert.deepEqual(b.sections.map(({ type, label, startBar, bars }) => ({ type, label, startBar, bars })), a.sections.map(({ type, label, startBar, bars }) => ({ type, label, startBar, bars })))
  }
  const r = load(scoreToMusicXml(score))
  same(score, r.score)
  assert.equal(r.dropped.rounded, 0)
  // only an instrument: it stays the instrument
  const ins = { ...score, chords: [], voices: { vocal: [], ins: score.voices.ins } }
  same(ins, load(scoreToMusicXml(ins)).score)
})

test('a round trip of random lines in every key and several meters', () => {
  let seed = 7
  const rnd = (k: number): number => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return (seed >> 8) % k }
  const keys = ['C', 'G', 'F#', 'Gb', 'Db', 'Bm', 'D#m', 'Ador', 'Bbmix', 'Cphr', 'Flyd', 'Bloc']
  for (const key of keys) {
    const meter = ([[4, 4], [3, 4], [6, 8], [5, 4]] as [number, number][])[rnd(4)]
    const make = (lo: number): Note[] => {
      const out: Note[] = []
      for (let t = rnd(8) * 3; t < 8 * 96;) { const dur = (1 + rnd(20)) * 3; out.push({ id: `${lo}-${t}`, pitch: lo + rnd(24), start: t, dur }); t += dur + rnd(3) * 6 }
      return out
    }
    const raw: Score = { key, tempo: 60 + rnd(100), meter, meters: [], unit: 32, bars: 14, sections: [], chords: [], voices: { vocal: make(60), ins: make(40) } }
    const score = abcToScore(scoreToAbc(raw)).score
    const r = load(scoreToMusicXml(score)).score
    assert.deepEqual(flat(r.voices.vocal), flat(score.voices.vocal), key)
    assert.deepEqual(flat(r.voices.ins), flat(score.voices.ins), key)
    assert.equal(r.key, score.key)
    assert.equal(r.bars, score.bars)
  }
})

// ---- files ----

const CONTAINER = '<container><rootfiles><rootfile full-path="scores/a.xml" media-type="application/vnd.recordare.musicxml+xml"/></rootfiles></container>'
/** A ZIP with deflated entries, as programs write an .mxl. */
function deflatedZip(files: [string, Uint8Array][], claim?: number): Uint8Array {
  const local: Buffer[] = []
  const central: Buffer[] = []
  let offset = 0
  for (const [name, data] of files) {
    const packed = deflateRawSync(data)
    const size = claim ?? data.length
    const l = Buffer.alloc(30); l.writeUInt32LE(0x04034b50, 0); l.writeUInt16LE(8, 8); l.writeUInt32LE(packed.length, 18); l.writeUInt32LE(size, 22); l.writeUInt16LE(name.length, 26)
    const c = Buffer.alloc(46); c.writeUInt32LE(0x02014b50, 0); c.writeUInt16LE(8, 10); c.writeUInt32LE(packed.length, 20); c.writeUInt32LE(size, 24); c.writeUInt16LE(name.length, 28); c.writeUInt32LE(offset, 42)
    local.push(l, Buffer.from(name), packed)
    central.push(c, Buffer.from(name))
    offset += 30 + name.length + packed.length
  }
  const cd = Buffer.concat(central)
  const e = Buffer.alloc(22); e.writeUInt32LE(0x06054b50, 0); e.writeUInt16LE(files.length, 8); e.writeUInt16LE(files.length, 10); e.writeUInt32LE(cd.length, 12); e.writeUInt32LE(offset, 16)
  return new Uint8Array(Buffer.concat([...local, cd, e]))
}

test('.mxl: the score its container names, deflated or stored, or the only score there', async () => {
  const xml = one(attrs() + bar('C4'))
  const files: [string, Uint8Array][] = [['META-INF/container.xml', enc(CONTAINER)], ['other.xml', enc('<other/>')], ['scores/a.xml', enc(xml)]]
  assert.equal(await musicXmlText(deflatedZip(files)), xml)
  const stored = await makeZip(files.map(([name, data]) => ({ name, data }))).arrayBuffer()
  assert.equal(await musicXmlText(stored), xml)
  assert.equal(await musicXmlText(deflatedZip([['a.musicxml', enc(xml)]])), xml)
  await assert.rejects(musicXmlText(deflatedZip([['word/document.txt', enc('x')]])), code('notMusicXml'))
})

test('UTF-16 and a named encoding are read', async () => {
  const xml = one(attrs() + bar('C4')).replace('Voice', 'Голос')
  const utf16 = new Uint8Array(Buffer.concat([Buffer.from([0xff, 0xfe]), Buffer.from(xml.replace('UTF-8', 'UTF-16'), 'utf16le')]))
  assert.equal(readMusicXml(await musicXmlText(utf16)).parts[0].name, 'Голос')
  const latin = Buffer.from(xml.replace('Голос', 'Fl\u00fbte').replace('UTF-8', 'ISO-8859-1'), 'latin1')
  assert.equal(readMusicXml(await musicXmlText(new Uint8Array(latin))).parts[0].name, 'Fl\u00fbte')
})

test('files too large are refused, unpacked size included, whatever the ZIP claims', async () => {
  await assert.rejects(musicXmlText(new Uint8Array(2000), 1000), code('tooBig'))
  const bomb: [string, Uint8Array][] = [['a.xml', new Uint8Array(5_000_000).fill(32)]]
  await assert.rejects(musicXmlText(deflatedZip(bomb), 1_000_000), code('tooBig'))
  await assert.rejects(musicXmlText(deflatedZip(bomb, 10), 1_000_000), code('tooBig'))
  assert.throws(() => readMusicXml(one(...new Array(2001).fill(rest(48)))), code('tooBig'))
  // repeats cannot blow a score up either
  const many = load(one(attrs() + bar('C4'), ...new Array(100).fill(bar('D4', back('50')))))
  assert.ok(many.score.bars <= 2000)
  assert.ok(many.dropped.repeats)
  assert.throws(() => load(one(attrs() + '<sound tempo="1e999"/>' + `<note><pitch><step>C</step><octave>4</octave></pitch><duration>-5</duration></note>`)), code('empty'))
  const long = load(one(attrs() + n('C4', { dur: 1e12 }) + n('D4', { dur: 1e12 }), bar('E4')))
  assert.equal(long.score.bars, 2)
})

test('broken files end in an error with a code, never in a crash', async () => {
  const xml = one(attrs() + bar('C4'))
  assert.throws(() => readMusicXml('MThd not xml'), code('notMusicXml'))
  assert.throws(() => readMusicXml('<html><body/></html>'), code('notMusicXml'))
  assert.throws(() => readMusicXml(''), code('notMusicXml'))
  assert.throws(() => readMusicXml(xml.slice(0, -30)), code('broken'))
  assert.throws(() => readMusicXml(xml.replace('</part>', '</prt>')), code('broken'))
  assert.throws(() => readMusicXml('<a>'.repeat(5000)), code('broken'))
  assert.throws(() => load(one(attrs() + rest(48))), code('empty'))
  assert.throws(() => load('<score-partwise/>'), code('empty'))
  const zip = deflatedZip([['a.xml', enc(xml)]])
  await assert.rejects(musicXmlText(zip.slice(0, 60)), code('broken'))
  const bad = zip.slice()
  bad.fill(0xff, 40, 90)
  await assert.rejects(musicXmlText(bad), code('broken'))
  // every cut and a lot of flipped characters: a score or a MusicXmlError
  const full = one(attrs() + mark('Verse') + n('C4', { lyric: syl('la') }) + n('D4', { chord: true }) + rest(24), FWD + bar('D4', back()))
  for (let i = 0; i < full.length; i += 3) {
    for (const t of [full.slice(0, i), full.slice(0, i) + '9' + full.slice(i + 1), full.slice(0, i) + '-' + full.slice(i + 1)]) {
      try { load(t) } catch (e) { assert.ok(e instanceof MusicXmlError, `${i}: ${e}`) }
    }
  }
})

test('nothing outside the file is fetched and declared entities are not expanded', () => {
  const evil = '<!DOCTYPE score-partwise [<!ENTITY x SYSTEM "file:///etc/passwd"><!ENTITY a "aaaa">]>'
  const xml = one(attrs() + bar('C4')).replace(/<!DOCTYPE[^>]*>/, evil).replace('Voice', '&x;&a; &lt;b&gt; &#1043;')
  assert.equal(readMusicXml(xml).parts[0].name, '&x;&a; <b> Г')
  assert.deepEqual(parseXml('<a b="1 &amp; 2"><![CDATA[<x>]]><!-- <y> --></a>'), { name: 'a', attrs: Object.assign(Object.create(null), { b: '1 & 2' }), children: [], text: '<x>' })
})

test('a score file is told from MIDI by its name or its start', async () => {
  const f = (name: string, data: string): File => new File([data], name)
  assert.ok(await isMusicXmlFile(f('a.MXL', '')))
  assert.ok(await isMusicXmlFile(f('a', '<?xml version="1.0"?><score-partwise/>')))
  assert.ok(await isMusicXmlFile(f('a.mscz', 'PK\u0003\u0004')))
  assert.equal(await isMusicXmlFile(f('a.mid', 'MThd')), false)
  assert.equal(await isMusicXmlFile(f('a', 'X:1\nK:C\n')), false)
})
