import type { Take } from '../../composables/useTakes'
import type { AmJob } from '../../stores/aceMusic'
import { MODEL_LABELS } from '../../composables/useModelSwitch'
import { formatClock } from '../../composables/formatCreated'

type T = (key: string, params?: Record<string, unknown>) => string

/** ACE Music names its own stages (writing the plan, the notes, the music; paused). */
export const AM_STAGES = ['starting engine', 'loading models', 'transcribing score', 'uploading singer', 'separating singer', 'recognising words', 'encoding singer', 'uploading style', 'encoding style', 'uploading track', 'encoding track', 'planning', 'queued', 'writing plan', 'writing abc', 'writing music', 'rendering', 'paused', 'saving']

/** What the backend is doing with a running take, in words: starting the engine, loading the model or a LoRA,
 *  saving; anything else (making it, or a word of the engine's own) is "Making". The session's row and the sheet's line
 *  while the notes are open (takeMaking) say the same. */
export function takeStageText(take: Take, t: T): string {
  const am = take.engine === 'ace_music' ? take.job as AmJob : null
  const st = take.stage ?? am?.stage ?? null
  switch (st) {
    case 'starting engine': return t('create.stage.starting', { name: MODEL_LABELS[take.engine] })
    case 'loading model': return t('create.stage.loadingModel')
    case 'loading LoRA': return t('create.stage.loadingLora')
    case 'saving': return t('create.stage.saving')
    default: return am && st && AM_STAGES.includes(st) ? t(`aceMusic.stages.${st.replace(/ /g, '_')}`) : t('create.making')
  }
}

/** The engine's percent of a running take, when it reports one; a 0% from the queue is "no report yet". */
export function takePercent(take: Take): number | null {
  const p = take.progress
  return take.status === 'running' && p != null && p > 0 && p < 100 ? p : null
}

/** How far a running take is: the engine's percent, else the time it has run (counted from when the backend began
 *  it, so a reload or a second tab shows the same time); nothing while it waits. */
export function takeProgressText(take: Take, now: number): string {
  if (take.status !== 'running') return ''
  const p = takePercent(take)
  if (p != null) return `${Math.round(p)}%`
  return formatClock(Math.max(0, (now - (take.startedAt ?? take.createdAt)) / 1000))
}
