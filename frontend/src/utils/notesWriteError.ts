import { ApiError } from '../api/http'
import { describeTakeError } from './takeError'

type T = (key: string, params?: Record<string, unknown>) => string

/**
 * "Write the notes" failed: what to say, in the app's words. The flows throw their own (already translated) texts for
 * what they check themselves (no style, nothing written, the engine lost); everything else comes from the network or
 * the engine in English ("Failed to fetch", "HTTP 503", a Python message), and a person cannot act on that: it says
 * what failed and what to do. The engine's own text stays on the message's hover (`raw`).
 */
export function notesWriteError(err: unknown, engine: string, t: T, own: string[] = []): { text: string; raw: string } {
  const raw = err instanceof Error ? err.message : String(err)
  if (own.includes(raw)) return { text: raw, raw: '' }
  // no answer at all (the engine or the app's server is down, or the request was cut): start it, try again
  const network = (err instanceof TypeError) || /failed to fetch|networkerror|load failed|network request failed|aborted/i.test(raw)
  const status = err instanceof ApiError ? err.status : Number(raw.match(/\bHTTP (\d{3})\b/)?.[1] ?? 0)
  if (network || status === 502 || status === 503 || status === 504) return { text: t('notesWrite.unreachable', { engine }), raw }
  // a failure the take errors know (out of memory, not installed, a failed start): their own title and advice
  const known = describeTakeError(raw, engine)
  if (known.known) return { text: `${t('notesWrite.failed', { engine })} ${t(known.title, known.params)}. ${t(known.advice, known.params)}`, raw }
  return { text: `${t('notesWrite.failed', { engine })} ${t('notesWrite.retry')}`, raw }
}
