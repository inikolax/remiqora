import { noteName } from '../../audio/score'
import type { Check, SectionType } from '../../audio/score'
import type { NotesEngine } from './checksEngine'
import { fmtTime } from './scoreUi'

/** A check's words: what the checks panel lists and the form's score card sums up. Where a line says what the engine
 *  does, ACE Music has its own words (`score.checks.ace.*`); see checksEngine for its rules. */
type T = (key: string, named?: Record<string, unknown>, plural?: number) => string

const types = (list: string | number | undefined, t: T): string =>
  String(list ?? '').split(',').map((s) => s.trim()).filter(Boolean)
    .map((ty) => t(`score.sectionTypes.${ty as SectionType}`)).join(', ')

export function checkText(c: Check, key: string, t: T, engine: NotesEngine = 'yue2'): { title: string; sub: string } {
  const p = c.params
  const ok = c.level === 'ok'
  const ace = engine === 'ace_music'
  /** The engine's words where they differ. */
  const k = (name: string): string => (ace ? `score.checks.ace.${name}` : `score.checks.${name}`)
  switch (c.id) {
    case 'basics': {
      // ACE Music: a mode (or a long-written key) goes to the plan as its major or minor
      if (ok && ace && p.aceKey) return { title: t('score.checks.basicsOk'), sub: `${p.key} · ${p.tempo} · ${p.meter} · ${t('score.checks.ace.keyAsPlain', { key: p.aceKey })}` }
      if (ok) return { title: t('score.checks.basicsOk'), sub: `${p.key} · ${p.tempo} · ${p.meter}` }
      // ACE Music: the header is there, but not the way it reads it
      if (ace && p.unread) {
        const list = String(p.unread).split(',').map((x) => t(`score.checks.ace.unread.${x}`)).join(', ')
        return { title: t('score.checks.ace.basicsUnread', { list }), sub: t('score.checks.ace.basicsUnreadSub') }
      }
      return { title: t('score.checks.basicsWarn'), sub: '' }
    }
    case 'chords': return ok ? { title: t('score.checks.chordsOk'), sub: t('score.checks.chordsOkSub', { n: p.bars }) } : { title: t('score.checks.chordsWarn', { n: p.missing }, Number(p.missing)), sub: t(k('chordsWarnSub')) }
    case 'emptyVocal': return { title: t('score.checks.emptyVocal'), sub: t(k('emptyVocalSub')) }
    case 'sparseVocal': return { title: t(k('sparseVocal')), sub: t(k('sparseVocalSub'), { notes: p.notes, syllables: p.syllables }) }
    case 'range': {
      const range = `${noteName(Number(p.lo), key)}–${noteName(Number(p.hi), key)}`
      if (ok) return { title: t('score.checks.rangeOk'), sub: t('score.checks.rangeOkSub', { notes: `${noteName(Number(p.min), key)}–${noteName(Number(p.max), key)}`, range }) }
      const parts: string[] = []
      if (Number(p.high)) parts.push(t('score.checks.rangeHigh', { n: p.high }, Number(p.high)))
      if (Number(p.low)) parts.push(t('score.checks.rangeLow', { n: p.low }, Number(p.low)))
      return { title: parts.join(', '), sub: t('score.checks.rangeSub', { range }) }
    }
    case 'sections': {
      if (ok) return { title: t('score.checks.sectionsOk'), sub: t('score.checks.sectionsOkSub', { n: p.score }) }
      const bits = [t('score.checks.sectionsCount', { lyrics: p.lyrics, score: p.score })]
      if (p.lacking) bits.push(t('score.checks.sectionsLacking', { list: types(p.lacking, t) }))
      if (p.extra) bits.push(t('score.checks.sectionsExtra', { list: types(p.extra, t) }))
      if (ace) bits.push(t('score.checks.ace.sectionsSub'))
      return { title: t('score.checks.sectionsWarn'), sub: bits.join('; ') }
    }
    case 'insOverlap': return ok ? { title: t('score.checks.insOk'), sub: t(k('insOkSub')) } : { title: t('score.checks.insInfo', { n: p.bars }, Number(p.bars)), sub: t(k('insOkSub')) }
    case 'length':
      // ACE Music: the song's time (checksEngine); YuE2: the ABC's characters
      if (ace) {
        const time = fmtTime(Number(p.sec))
        return ok ? { title: t('score.checks.ace.lengthOk'), sub: t('score.checks.ace.lengthSub', { time }) }
          : { title: t('score.checks.ace.lengthWarn', { time }), sub: t('score.checks.ace.lengthWarnSub', { limit: p.limit }) }
      }
      return ok ? { title: t('score.checks.lengthOk'), sub: t('score.checks.lengthSub', { n: p.chars }) } : { title: t('score.checks.lengthWarn', { n: p.chars }), sub: t('score.checks.lengthWarnSub', { limit: p.limit }) }
  }
  return { title: c.id, sub: '' }
}
