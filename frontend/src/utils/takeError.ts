/**
 * A take's error as a person can read it. The backend reports what went wrong in its own words (English, technical:
 * gen_queue.py, orchestrator/process.py, the engines' own texts); this turns such a text into the keys of a localized
 * one-line title (what happened) and one line of advice (what to do), plus a link where the fix lives. The raw text
 * is always kept, for the "What the engine said" fold and bug reports.
 *
 * Pure (no i18n inside): a Take carries the result (useTakes), and every place that shows it translates the keys
 * with its own `t` (TakeRow, CreatePage's live region, ModelOfflineBanner).
 */

export type TakeErrorKind =
  | 'smartAppControl' | 'outOfMemory' | 'notInstalled' | 'adapterMissing' | 'weightsMissing'
  | 'startTimeout' | 'startFailed' | 'startCancelled' | 'engineStopped' | 'engineRestarted'
  | 'noAudio' | 'loraFailed' | 'tooLongToContinue' | 'cannotContinue' | 'trackGone' | 'internal' | 'unknown'

export interface TakeError {
  kind: TakeErrorKind
  /** i18n keys of the title and the advice, and the params both take. */
  title: string
  advice: string
  params: Record<string, string>
  /** Where the fix is (the Models page), with the i18n key of the link's text. */
  link?: { to: string; label: string }
  /** The text as the backend wrote it. */
  raw: string
  /** False for a text no pattern knows: the row shows the raw text itself, as before. */
  known: boolean
}

const MODELS_LINK = { to: '/models', label: 'create.errors.toModels' }
/** The engines' names as the backend's "X is not installed" spells them, and as the UI names them. */
const ENGINE_NAMES: [RegExp, string][] = [[/yue\s*2/i, 'YuE2'], [/ace[- ]?step/i, 'ACE-Step'], [/stable\s*audio/i, 'Stable Audio 3']]

/** In this order: the first match wins (a failed start can carry an out-of-memory log, a stopped engine a start's error). */
const RULES: { kind: TakeErrorKind; test: RegExp; link?: boolean }[] = [
  // Windows error 4551: Smart App Control refused an unsigned file (process.py startup_hint)
  { kind: 'smartAppControl', test: /error\W{0,3}4551\b|application control policy|smart app control/i },
  // "cuda" + "memory" only together with a failure word: a start's log lists the card's memory on success too
  { kind: 'outOfMemory', test: /out of memory|outofmemory|\boom\b|not enough memory|failed to allocate|cuda[^\n]*(fail|insufficient|exhaust)[^\n]*memory|cuda[^\n]*memory[^\n]*(fail|insufficient|exhaust)/i },
  { kind: 'adapterMissing', test: /instrumental adapter is not installed/i, link: true },
  { kind: 'weightsMissing', test: /weights are not downloaded/i, link: true },
  { kind: 'notInstalled', test: /\bis not installed\b/i, link: true },
  { kind: 'startTimeout', test: /did not become healthy/i },
  { kind: 'startFailed', test: /exited during startup|start interrupted|failed to start/i },
  { kind: 'startCancelled', test: /engine start was cancelled/i },
  { kind: 'engineRestarted', test: /no longer knows this (task|job)/i },
  { kind: 'engineStopped', test: /\bengine stopped\b/i },
  { kind: 'noAudio', test: /returned no audio|unreadable audio|came back without audio|did not return a (task|job) id/i },
  { kind: 'loraFailed', test: /\blora\b[^\n]*could not be (loaded|unloaded)|could not be (loaded|unloaded)[^\n]*\blora\b/i },
  { kind: 'tooLongToContinue', test: /too long to continue/i },
  { kind: 'cannotContinue', test: /cannot be continued|no semantic tokens/i },
  { kind: 'trackGone', test: /to continue does not exist|track no longer exists/i },
  { kind: 'internal', test: /^\s*internal error\b/i },
]

/** `engine`: the take's engine name for a "not installed" text that names none. */
export function describeTakeError(raw: string | null | undefined, engine = ''): TakeError {
  const text = (raw ?? '').trim()
  const rule = RULES.find((r) => r.test.test(text))
  const kind: TakeErrorKind = rule?.kind ?? 'unknown'
  const named = ENGINE_NAMES.find(([re]) => re.test(text))?.[1]
  return {
    kind,
    title: `create.errors.${kind}.title`,
    advice: `create.errors.${kind}.advice`,
    params: { engine: named || engine },
    ...(rule?.link ? { link: MODELS_LINK } : {}),
    raw: text,
    known: kind !== 'unknown',
  }
}
