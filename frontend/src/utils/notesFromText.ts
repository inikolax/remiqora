import type { NotesFrom } from '../stores/scoreWorkspace'

type T = (key: string, values?: Record<string, unknown>) => string

/** The notes' card title: "Notes from take 3 “Wind”", "Your notes", "YuE2’s notes"... */
export function notesCardTitle(f: NotesFrom, t: T): string {
  if (f.kind === 'take') {
    if (f.n == null) return t('notesFrom.card.takeNoNumber')
    return f.title ? t('notesFrom.card.takeTitled', { n: f.n, title: f.title }) : t('notesFrom.card.take', { n: f.n })
  }
  if (f.kind === 'track') return t('notesFrom.card.track', { title: f.title })
  return t(`notesFrom.card.${f.kind}`)
}

/** Where the notes came from, as a short phrase after "Notes": "from take 3", "from “Wind”", "written by YuE2", "yours". */
export function notesWhere(f: NotesFrom, t: T): string {
  if (f.kind === 'take') return f.n == null ? t('notesFrom.where.takeNoNumber') : t('notesFrom.where.take', { n: f.n })
  if (f.kind === 'track') return t('notesFrom.where.track', { title: f.title })
  return t(`notesFrom.where.${f.kind}`)
}
