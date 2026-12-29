// What made a form's last undoable insert, for the slim line under the sheet's header: the assistant (and which fields
// it filled), a preset (and its name) or a settings file (and its name). Compared with the form's undo snapshot by identity: a later insert of any
// kind (an example, a reuse, a help example) replaces the snapshot, and the line then says the neutral "The form was
// changed". Not saved: it lives as long as the tab, as the snapshot does.
import { shallowReactive } from 'vue'
import type { ModelId } from '../../types'

/** The parts of a form the assistant fills, as the window's "What to write" names them. */
export type AssistField = 'style' | 'lyrics' | 'tempo'

export type InsertNote =
  | { snap: object; kind: 'assistant'; fields: AssistField[] }
  | { snap: object; kind: 'preset' | 'file'; name: string }

const notes = shallowReactive<Partial<Record<ModelId, InsertNote>>>({})

type NoteBody = { kind: 'assistant'; fields: AssistField[] } | { kind: 'preset' | 'file'; name: string }

/** Says what made the snapshot `snap` (raw) of `engine`'s form. */
export function noteInsert(engine: ModelId, snap: object, body: NoteBody): void {
  notes[engine] = { snap, ...body } as InsertNote
}

/** The note of `engine`'s form when it is about `snap` (the form's current undo snapshot, raw), else null. */
export function insertNoteFor(engine: ModelId, snap: unknown): InsertNote | null {
  const n = notes[engine]
  return n && snap != null && n.snap === snap ? n : null
}
