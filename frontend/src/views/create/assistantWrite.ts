// The prompt assistant writing into an engine's form, shared by the "Assistant" window of the sheet's header and the ✦
// button in ACE-Step's description field: the same task, the same undoable insert, the same snapshot the line under
// the sheet's header offers to put back.
import { nextTick, toRaw } from 'vue'
import { writePromptLive } from '../../api/assistant'
import type { AssistantTask, WriteProgress } from '../../api/assistant'
import { useEnginesStore } from '../../stores/engines'
import { useOrchestratorStore } from '../../stores/orchestrator'
import { useYue2Store } from '../../stores/yue2'
import { useAceStepStore } from '../../stores/aceStep'
import { useStableAudioStore } from '../../stores/stableAudio'
import { useAceMusicStore } from '../../stores/aceMusic'
import type { AmGenerateParams } from '../../stores/aceMusic'
import { englishLanguageName, withLanguageTag } from '../../utils/vocalLanguages'
import type { ModelId } from '../../types'
import { noteInsert } from './insertNotes'
import type { AssistField } from './insertNotes'

/** What the assistant writes for Stable Audio. Auto lets its classifier read the idea. */
export type SaWriteKind = 'auto' | 'music' | 'instrument' | 'one_shot' | 'sfx'

export interface WriteIntoFormOpts {
  /** The lyrics' language code (YuE2, ACE-Step, ACE Music). */
  language: string
  /** ACE-Step, ACE Music: an instrumental (the assistant writes the style, tempo, key and length, no lyrics). */
  noVocals?: boolean
  /** Stable Audio: the kind to write for. */
  saKind?: SaWriteKind
  /** The fields to put into the form (the window's "What to write"); the others stay as they are. Default: all. The
   *  assistant still writes the whole prompt: only the insert skips them. */
  fields?: AssistField[]
}

/** The fields each engine's assistant fills, in the order it writes them. */
export const ENGINE_FIELDS: Partial<Record<ModelId, AssistField[]>> = {
  yue2: ['style', 'lyrics'],
  ace_step: ['style', 'lyrics', 'tempo'],
  // ACE Music keeps its own frame (tempo, key, metre): the assistant does not put them in
  ace_music: ['style', 'lyrics'],
  // Stable Audio: its description (the sheet's Style); the kind and the length follow what the assistant reads
  stable_audio: ['style'],
}

/** A downloaded model is enough: the assistant starts on the first request. */
export function assistantIsReady(engines: ReturnType<typeof useEnginesStore>): boolean {
  return !!engines.assistant?.ready && !!engines.assistant?.models.some((m) => m.installed)
}

/**
 * The fields an insert really changes, given what is ticked and "No vocals": an instrumental's lyrics are not written
 * (ACE Music's are emptied, as an empty song is its instrumental; ACE-Step keeps them hidden behind its own switch).
 */
export function fieldsWritten(eng: ModelId, fields: AssistField[] | undefined, noVocals: boolean): AssistField[] {
  const all = ENGINE_FIELDS[eng] ?? []
  const picked = all.filter((f) => !fields || fields.includes(f))
  if (!noVocals) return picked
  if (eng === 'ace_music') return [...picked.filter((f) => f !== 'lyrics'), ...(all.includes('lyrics') ? ['lyrics' as const] : [])]
  return picked.filter((f) => f !== 'lyrics')
}

/**
 * Writes for `eng` from `text` and puts the result into its form as an undoable insert (the form applies it, flashes
 * the fields and keeps the snapshot for "Put back"). Only the fields in `opts.fields` go in. `done` resolves once it is
 * in; it rejects with PromptCancelled when stopped, or with the assistant's error.
 */
export function writeIntoForm(eng: ModelId, text: string, opts: WriteIntoFormOpts, onProgress: (p: WriteProgress) => void): { done: Promise<void>; cancel: () => void } {
  const engines = useEnginesStore()
  const orchestrator = useOrchestratorStore()
  const yue2 = useYue2Store()
  const ace = useAceStepStore()
  const sa = useStableAudioStore()
  const am = useAceMusicStore()
  const { language, noVocals = false, saKind = 'auto', fields } = opts
  const want = (f: AssistField) => !fields || fields.includes(f)
  // set to the GPU, the assistant unloads a running engine to write
  const onGpu = engines.assistant?.settings.device === 'cuda'
  const task: AssistantTask = eng === 'yue2' ? 'yue2-song'
    : eng === 'ace_music' ? (noVocals ? 'ace-music-instrumental' : 'ace-music-song')
    : eng === 'ace_step' ? (noVocals ? 'ace-instrumental' : 'ace-song') : 'sa3'
  const extra = eng === 'stable_audio' ? (saKind === 'auto' ? {} : { kind: saKind }) : { language }
  const run = writePromptLive(task, text, extra, onProgress, { unloadsEngine: onGpu && !!orchestrator.activeModel })
  const done = (async () => {
    const f = (await run.result).fields
    // switched away meanwhile: the request still goes to eng's store, its form (kept mounted) takes it in
    if (eng === 'yue2') {
      const p: Record<string, string> = {}
      // the language opens the tags: the one the lyrics were written in, else the idea's
      const lang = typeof f.language === 'string' && f.language ? f.language : englishLanguageName(language)
      if (want('lyrics')) p.lyrics = String(f.lyrics ?? '')
      if (want('style')) p.style = withLanguageTag(String(f.style ?? ''), lang)
      // new words are a new song: notes of the one before are set aside, not sung to them by accident
      yue2.requestInsertParams(p, { undoable: true, newSong: 'lyrics' in p })
    } else if (eng === 'ace_step') {
      const p: Record<string, unknown> = {}
      // the style switches the form to "Own lyrics"; without it the mode is said outright
      if (want('style')) p.prompt = String(f.caption ?? '')
      else p.mode = 'custom'
      if (noVocals) { p.instrumental = true; p.vocal_language = '' }
      else if (want('lyrics')) { p.lyrics = String(f.lyrics ?? ''); p.instrumental = false; p.vocal_language = language }
      if (want('tempo')) { p.bpm = typeof f.bpm === 'number' ? f.bpm : null; p.key_scale = String(f.keyscale ?? '') }
      // the length follows the words when they are written, else the tempo
      const lengthGoes = !noVocals && want('lyrics') ? true : want('tempo')
      if (lengthGoes && typeof f.duration === 'number') p.duration = Math.max(10, Math.min(300, Math.round(f.duration)))
      ace.requestInsertParams(p, { undoable: true })
    } else if (eng === 'ace_music') {
      // ACE Music's own task: the style and the lyrics with arrangement notes; the form keeps its own frame (tempo,
      // key, metre). An instrumental is a song without words: its lyrics are emptied whatever is ticked.
      const p: Partial<AmGenerateParams> = {}
      if (want('style')) p.caption = String(f.caption ?? '')
      const words = noVocals || want('lyrics')
      if (words) {
        p.lyrics = noVocals ? '' : String(f.lyrics ?? '')
        // the lyrics were written for the plan to time: the length goes back to Auto (Put back restores it)
        p.duration = null
      }
      // a new song: notes sung in the form are set aside (ACE Music makes up the melody, notes first), not sung to the
      // new words by accident; "Put back" brings the choice back
      am.requestInsert(p, { undoable: true, newSong: words })
    } else {
      // the kind picked, or the one Stable Audio's classifier read in the idea
      const kind = f.category === 'sfx' || f.category === 'one_shot' ? 'sfx' : 'music'
      sa.requestInsertParams({ kind, prompt: String(f.prompt ?? ''), ...(typeof f.duration === 'number' ? { duration: Math.max(1, Math.round(f.duration)) } : {}) }, { undoable: true })
    }
    // the form takes the insert in its own watcher, before the next render: its snapshot is there after the tick
    await nextTick()
    const store = eng === 'yue2' ? yue2 : eng === 'ace_step' ? ace : eng === 'ace_music' ? am : sa
    const snap = toRaw(store.insertUndo)
    if (snap) noteInsert(eng, snap, { kind: 'assistant', fields: fieldsWritten(eng, fields, noVocals) })
    void engines.load()
    if (onGpu) void orchestrator.refresh()
  })()
  return { done, cancel: run.cancel }
}
