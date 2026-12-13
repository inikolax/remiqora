import { computed, inject, provide } from 'vue'
import type { ComputedRef, InjectionKey, Ref } from 'vue'
import { useI18n } from 'vue-i18n'
import type { Check } from '../../audio/score'
import type { ScoreEditorCtx } from './useScoreEditor'
import { aceKeyscale } from '../../utils/notesFrame'

/** The engines that sing to notes: the notes workspace sits beside one of their forms. */
export type NotesEngine = 'yue2' | 'ace_music'
export const NOTES_ENGINE_NAME: Record<NotesEngine, string> = { yue2: 'YuE2', ace_music: 'ACE Music' }

/** The engine the notes are for, provided by the notes workspace (the engine whose form is beside it) and by the
 *  forms' notes card. Without it the notes are YuE2's: the editor was made for it, and its rules are the default. */
const KEY: InjectionKey<Ref<NotesEngine>> = Symbol('notesEngine')

export function provideNotesEngine(engine: Ref<NotesEngine>): void {
  provide(KEY, engine)
}

export function useNotesEngine(): ComputedRef<NotesEngine> {
  const engine = inject(KEY, null)
  return computed(() => engine?.value ?? 'yue2')
}

/** "Check for YuE2" / "Check for ACE Music". */
export function useChecksTitle(): ComputedRef<string> {
  const { t } = useI18n()
  const engine = useNotesEngine()
  return computed(() => t('score.checks.titleFor', { engine: NOTES_ENGINE_NAME[engine.value] }))
}

/** ACE Music's longest song, in seconds (acemusic/lm/contract.py MAX_DURATION_SECONDS; lm/stages.py cuts the plan's
 *  length to it, and no more music tokens are made). */
export const ACE_MAX_SECONDS = 600

// The header lines ACE Music reads the plan's key, meter and tempo from (acemusic/options.py `score_metas`): the key only
// as a major or minor one, the meter in numbers, the tempo as a note length = beats.
const ACE_KEY = /^K:\s*([A-G])([#b]?)(m|min|minor|maj|major)?\s*$/m
const ACE_METER = /^M:\s*(\d+)\/(\d+)\s*$/m
const ACE_TEMPO = /^Q:\s*(\d+)\/(\d+)\s*=\s*(\d+(?:\.\d+)?)\s*$/m

/**
 * The checks as the engine needs them. The editor's own checks (audio/score/checks.ts) are YuE2's; for ACE Music:
 * - key, meter and tempo must be in the header the way ACE Music reads them (else it does not take them from the notes);
 * - the length is the song's time against ACE Music's 600 s, not the ABC's characters against YuE2's prompt;
 * - sections against the lyrics are a note: ACE Music gets the lyrics apart from the notes and lays the lines itself.
 * The rest stand as they are; their words (checkText) name ACE Music where they say what the engine does.
 */
export function checksFor(engine: NotesEngine, checks: Check[], abc: string, seconds: number): Check[] {
  if (engine !== 'ace_music') return checks
  const out: Check[] = []
  for (const c of checks) {
    if (c.id === 'basics' && c.level === 'ok' && abc.trim()) {
      // a key the engine does not read in the header (a mode, K:Ador) is sent with the request as its major or minor
      // (views/ace-music/GenerateForm.vue), so only a text that is no key at all is unread
      const keyText = /^K:\s*(\S[^\n%]*?)\s*$/m.exec(abc)?.[1] ?? ''
      const sentKey = ACE_KEY.test(abc) ? '' : aceKeyscale(keyText)
      const unread = [!ACE_KEY.test(abc) && !sentKey && 'key', !ACE_METER.test(abc) && 'meter', !ACE_TEMPO.test(abc) && 'tempo'].filter(Boolean).join(',')
      out.push(unread ? { ...c, level: 'warn', params: { ...c.params, unread } } : sentKey ? { ...c, params: { ...c.params, aceKey: sentKey } } : c)
    } else if (c.id === 'sections' && c.level === 'warn') {
      out.push({ ...c, level: 'info' })
    } else if (c.id === 'length') {
      const sec = Math.round(seconds)
      out.push({ id: 'length', level: sec > ACE_MAX_SECONDS ? 'warn' : 'ok', params: { sec, limit: ACE_MAX_SECONDS } })
    } else out.push(c)
  }
  return out
}

/** The editor's checks for the engine the notes are for (the injected one by default). */
export function useEngineChecks(ed: ScoreEditorCtx, engine: Ref<NotesEngine> = useNotesEngine()): ComputedRef<Check[]> {
  return computed(() => checksFor(engine.value, ed.checks.value, ed.abc.value, ed.total.value * ed.spt.value))
}
