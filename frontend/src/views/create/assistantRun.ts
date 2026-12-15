// The Create page's assistant: one writing at a time, for the form it was started from (fixed when "Write into the
// form" is pressed), its "Assistant" window, what each form's window last chose, and the error each form shows until
// its next insert. Shared by the header button, the window and the line under the header of the three song forms.
import { reactive, shallowReactive } from 'vue'
import { PromptCancelled } from '../../api/assistant'
import type { WriteProgress } from '../../api/assistant'
import type { ModelId } from '../../types'
import { writeIntoForm } from './assistantWrite'
import type { SaWriteKind } from './assistantWrite'
import type { AssistField } from './insertNotes'

export const run = reactive({
  writing: false,
  stopping: false,
  /** The engine being written for. */
  engine: null as ModelId | null,
  /** The fields ticked for this writing: only they are lit while the text streams. */
  fields: [] as AssistField[],
  progress: null as WriteProgress | null,
})
let cancel: (() => void) | null = null

/** The last failure of each form's writing, with the idea it was written from ("Open again" brings it back). */
export const errors = shallowReactive<Partial<Record<ModelId, { message: string; idea: string }>>>({})

/** The window: which form's it is, while open. */
export const dialog = reactive({ engine: null as ModelId | null })
export function openAssistant(engine: ModelId): void {
  dialog.engine = engine
}
export function closeAssistant(): void {
  dialog.engine = null
}

// --- each form's own choices in the window, kept in this browser ----------------------------------------------------
export interface AssistChoices {
  fields: Record<AssistField, boolean>
  /** '' = from the idea's letters. */
  language: string
  noVocals: boolean
}
const CHOICES_KEY = (engine: ModelId) => `remiqora.assistant.choices.${engine}`
export function loadChoices(engine: ModelId): AssistChoices {
  const c: AssistChoices = { fields: { style: true, lyrics: true, tempo: true }, language: '', noVocals: false }
  try {
    const s = JSON.parse(localStorage.getItem(CHOICES_KEY(engine)) || '{}')
    if (s.fields && typeof s.fields === 'object') for (const k of ['style', 'lyrics', 'tempo'] as const) if (typeof s.fields[k] === 'boolean') c.fields[k] = s.fields[k]
    if (typeof s.language === 'string') c.language = s.language
    if (typeof s.noVocals === 'boolean') c.noVocals = s.noVocals
  } catch { /* a private window: the defaults */ }
  return c
}
export function saveChoices(engine: ModelId, c: AssistChoices): void {
  try { localStorage.setItem(CHOICES_KEY(engine), JSON.stringify(c)) } catch { /* not kept; nothing depends on it */ }
}

// --- what each form holds now, for the window's "will be replaced" warning (each form publishes its own) ------------
export const formFields = shallowReactive<Partial<Record<ModelId, Record<AssistField, boolean>>>>({})
export function publishFormFields(engine: ModelId, filled: Record<AssistField, boolean>): void {
  formFields[engine] = filled
}

/** Stable Audio's form: "Sound" picked there is written for as a sound; with "Music", the form's default, the
 *  assistant reads the kind in the idea. */
let saKind: SaWriteKind = 'auto'
export function publishSaKind(kind: 'music' | 'sfx'): void {
  saKind = kind === 'sfx' ? 'sfx' : 'auto'
}

const STREAM_KEYS: Record<AssistField, string[]> = { style: ['style', 'caption', 'prompt'], lyrics: ['lyrics'], tempo: ['bpm', 'keyscale'] }
/** The field the assistant is writing now, when it is one of those ticked for `engine`'s form: lit in the form. */
export function writingField(engine: ModelId): AssistField | null {
  const p = run.progress
  if (!run.writing || run.engine !== engine || !p || (p.stage !== 'writing' && p.stage !== 'retrying')) return null
  // the last key that has appeared in the streamed JSON is the one being written (an escaped quote does not count)
  let last: AssistField | null = null
  let at = -1
  for (const f of ['style', 'lyrics', 'tempo'] as const) {
    for (const k of STREAM_KEYS[f]) {
      const m = new RegExp(`(?<!\\\\)"${k}"\\s*:`).exec(p.preview)
      if (m && m.index > at) { at = m.index; last = f }
    }
  }
  return last && run.fields.includes(last) ? last : null
}

/** Writes `idea` into `engine`'s form; the window has closed by then. Stopped by hand: no error, the form as it was. */
export async function startWrite(engine: ModelId, idea: string, opts: { language: string; noVocals: boolean; fields: AssistField[] }): Promise<void> {
  if (run.writing) return
  run.writing = true
  run.stopping = false
  run.engine = engine
  run.fields = opts.fields
  run.progress = null
  delete errors[engine]
  const r = writeIntoForm(engine, idea, { ...opts, saKind }, (p) => { run.progress = p })
  cancel = r.cancel
  try {
    await r.done
  } catch (e) {
    if (!(e instanceof PromptCancelled)) errors[engine] = { message: e instanceof Error ? e.message : String(e), idea }
  } finally {
    run.writing = false
    run.stopping = false
    run.engine = null
    run.fields = []
    run.progress = null
    cancel = null
  }
}
export function stopWrite(): void {
  run.stopping = true
  cancel?.()
}
