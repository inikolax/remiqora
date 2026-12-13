// The prompt assistant writing into an engine's form, shared by the idea line above the form and the ✦ button in ACE-Step's
// description field: the same task, the same undoable insert, the same snapshot the line's "Put back" offers.
import { nextTick, toRaw } from 'vue'
import { writePromptLive } from '../../api/assistant'
import type { AssistantTask, WriteProgress } from '../../api/assistant'
import { useEnginesStore } from '../../stores/engines'
import { useOrchestratorStore } from '../../stores/orchestrator'
import { useIdeaStore } from '../../stores/idea'
import { useYue2Store } from '../../stores/yue2'
import { useAceStepStore } from '../../stores/aceStep'
import { useStableAudioStore } from '../../stores/stableAudio'
import { useAceMusicStore } from '../../stores/aceMusic'
import { englishLanguageName, withLanguageTag } from '../../utils/vocalLanguages'
import type { ModelId } from '../../types'

/** What the assistant writes for Stable Audio. Auto lets its classifier read the idea. */
export type SaWriteKind = 'auto' | 'music' | 'instrument' | 'one_shot' | 'sfx'

export interface WriteIntoFormOpts {
  /** The lyrics' language code (YuE2, ACE-Step). */
  language: string
  /** ACE-Step, ACE Music: an instrumental (the assistant writes the style, tempo, key and length, no lyrics). */
  noVocals?: boolean
  /** Stable Audio: the kind to write for. */
  saKind?: SaWriteKind
}

/** A downloaded model is enough: the assistant starts on the first request. */
export function assistantIsReady(engines: ReturnType<typeof useEnginesStore>): boolean {
  return !!engines.assistant?.ready && !!engines.assistant?.models.some((m) => m.installed)
}

/**
 * Writes for `eng` from `text` and puts the result into its form as an undoable insert (the form applies it, flashes
 * the fields and keeps the snapshot for "Put back"). `done` resolves once it is in; it rejects with PromptCancelled
 * when stopped, or with the assistant's error.
 */
export function writeIntoForm(eng: ModelId, text: string, opts: WriteIntoFormOpts, onProgress: (p: WriteProgress) => void): { done: Promise<void>; cancel: () => void } {
  const engines = useEnginesStore()
  const orchestrator = useOrchestratorStore()
  const ideaStore = useIdeaStore()
  const yue2 = useYue2Store()
  const ace = useAceStepStore()
  const sa = useStableAudioStore()
  const am = useAceMusicStore()
  const { language, noVocals = false, saKind = 'auto' } = opts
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
      // the language opens the tags: the one the lyrics were written in, else the idea's
      const lang = typeof f.language === 'string' && f.language ? f.language : englishLanguageName(language)
      // a new song: notes of the one before are set aside, not sung to the new words by accident
      yue2.requestInsertParams({ lyrics: String(f.lyrics ?? ''), style: withLanguageTag(String(f.style ?? ''), lang) }, { undoable: true, newSong: true })
    } else if (eng === 'ace_step') {
      ace.requestInsertParams({
        prompt: String(f.caption ?? ''), lyrics: noVocals ? '' : String(f.lyrics ?? ''), instrumental: noVocals, vocal_language: noVocals ? '' : language,
        bpm: typeof f.bpm === 'number' ? f.bpm : null, key_scale: String(f.keyscale ?? ''),
        ...(typeof f.duration === 'number' ? { duration: Math.max(10, Math.min(300, Math.round(f.duration))) } : {}),
      }, { undoable: true })
    } else if (eng === 'ace_music') {
      // ACE Music's own task: the style and the lyrics with arrangement notes; the form keeps its own frame (tempo,
      // key, metre) and length as the model's choice.
      // A new song: notes sung in the form are set aside (ACE Music makes up the melody, notes first), not sung to the
      // new words by accident; "Put back" brings the choice back
      am.requestInsert({
        // the lyrics were written for the plan to time: the length goes back to Auto (Put back restores it)
        caption: String(f.caption ?? ''), lyrics: noVocals ? '' : String(f.lyrics ?? ''), duration: null,
      }, { undoable: true, newSong: true })
    } else {
      // the kind picked, or the one Stable Audio's classifier read in the idea
      const kind = f.category === 'sfx' || f.category === 'one_shot' ? 'sfx' : 'music'
      sa.requestInsertParams({ kind, prompt: String(f.prompt ?? ''), ...(typeof f.duration === 'number' ? { duration: Math.max(1, Math.round(f.duration)) } : {}) }, { undoable: true })
    }
    // the form takes the insert in its own watcher, before the next render: its snapshot is there after the tick
    await nextTick()
    const store = eng === 'yue2' ? yue2 : eng === 'ace_step' ? ace : eng === 'ace_music' ? am : sa
    ideaStore.assistSnap = toRaw(store.insertUndo) ?? null
    void engines.load()
    if (onGpu) void orchestrator.refresh()
  })()
  return { done, cancel: run.cancel }
}
