import * as sa3Api from '../api/stableAudio'
import type { Sa3JobRequest, Sa3JobState } from '../api/stableAudio'

/**
 * One Stable Audio job on the GPU engine, from submit to its files, without saving anything (the sfx store's jobs
 * save every result into the library; the Notes sampler keeps only what the user picks, made into one file). The
 * poll ends with the job, on an abort (the job is cancelled on the engine too) or after a time limit, so nothing is
 * left polling when the user goes away.
 */

const POLL_MS = 400
const LIMIT_MS = 5 * 60 * 1000

export class Aborted extends Error {
  constructor() { super('aborted') }
}

const sleep = (ms: number, signal: AbortSignal): Promise<void> => new Promise((resolve, reject) => {
  if (signal.aborted) { reject(new Aborted()); return }
  const id = setTimeout(() => { signal.removeEventListener('abort', onAbort); resolve() }, ms)
  const onAbort = (): void => { clearTimeout(id); reject(new Aborted()) }
  signal.addEventListener('abort', onAbort, { once: true })
})

/** Runs the job; resolves with its finished state (status 'done'), throws on a failure, an abort or the time limit.
 *  `onProgress` gets 0..100 while it runs. */
export async function runSa3Job(req: Sa3JobRequest, signal: AbortSignal, onProgress?: (p: number) => void): Promise<Sa3JobState> {
  if (signal.aborted) throw new Aborted()
  const created = await sa3Api.submitJob(req)
  const id = created.job_id
  const cancel = (): void => { void sa3Api.cancelJob(id).catch(() => {}) }
  // stopped while the job was being sent: it is cancelled on the engine too
  if (signal.aborted) { cancel(); throw new Aborted() }
  signal.addEventListener('abort', cancel, { once: true })
  try {
    const deadline = Date.now() + LIMIT_MS
    while (Date.now() < deadline) {
      await sleep(POLL_MS, signal)
      let st: Sa3JobState | undefined
      try {
        st = (await sa3Api.queryJobs([id]))[0]
      } catch {
        continue // the engine is busy answering or restarting: the next tick asks again
      }
      if (!st) continue
      if (st.status === 'done') return st
      if (st.status === 'failed') throw new Error(st.error || 'Stable Audio failed')
      if (st.status === 'cancelled') throw new Aborted()
      onProgress?.(st.progress)
    }
    cancel()
    throw new Error('Stable Audio did not answer in time')
  } finally {
    signal.removeEventListener('abort', cancel)
  }
}

/** The browser URL of a finished job's i-th file. */
export function sa3FileUrl(st: Sa3JobState, i = 0): string | null {
  const f = st.files[i]
  return f ? sa3Api.audioUrl(f) : null
}
