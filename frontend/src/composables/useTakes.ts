import { computed } from 'vue'
import { useYue2Store } from '../stores/yue2'
import type { Yue2Job } from '../stores/yue2'
import * as tracksApi from '../api/tracks'
import { useAceStepStore } from '../stores/aceStep'
import type { AceJob } from '../stores/aceStep'
import { useStableAudioStore } from '../stores/stableAudio'
import type { Sa3GenerateParams, Sa3Job } from '../stores/stableAudio'
import { useAceMusicStore } from '../stores/aceMusic'
import type { AmJob, AmMelody, AmSampling, AmStage } from '../stores/aceMusic'
import { useGenQueueStore } from '../stores/genQueue'
import type { NotesFrom } from '../stores/scoreWorkspace'
import type { NotesSource } from './useSingFromNotes'
import { friendlyTitle, songName } from '../utils/trackTitle'
import { stripMetaHints } from '../utils/aceHints'
import { describeTakeError } from '../utils/takeError'
import { singerFromParams } from '../utils/singer'
import { songBpm } from '../utils/songChange'
import { songRoot, voiceChangeOf } from '../utils/studio'
import { useStudioStore } from '../stores/studio'
import { coverFromParams, loraFromParams, styleFromParams } from '../utils/aceMusicRefs'
import { keptPlanFromParams, metreNumber } from '../utils/aceMusicPlan'
import type { TakeError } from '../utils/takeError'
import type { JobStatus, ModelId } from '../types'

/**
 * A take: one piece of audio an engine made (or is making), whichever engine it was. The three engines keep
 * their own job lists; the session and the player read them through this one shape.
 */
export interface Take {
  key: string
  engine: ModelId
  title: string
  /** The style tags or the prompt it was made from. */
  style: string
  lyrics: string
  createdAt: number
  /** When the backend began making it; the time a running take has run is counted from here. */
  startedAt: number | null
  status: JobStatus
  audioUrl: string | null
  durationSec: number | null
  wallSec: number | null
  dbId: number | null
  seed: number | null
  filename: string | null
  /** 0..100 while it is being made, when the engine reports it. */
  progress: number | null
  error: string | null
  /** A failed take's error in words a person can read (keys to translate); null unless it failed with a text. */
  failure: TakeError | null
  /** What the backend is doing with it now, as the queue reports it ("starting engine", "loading model", "generating",
   *  "saving", or the engine's own word); null when it is not being made. */
  stage: string | null
  params: Record<string, unknown>
  /** How many takes this job will give (ACE-Step reports a batch as one job until it is done). */
  pending: number
  job: Yue2Job | AceJob | Sa3Job | AmJob
  /** Its voice was changed: the take it was made of (its database id) and whose voice it has. It stays with that take's
   *  song and shows its engine; no engine's own list has it. */
  voiced?: { source: number; title: string } | null
}

/** Takes of one song: the same engine, name and text. */
export interface Song {
  key: string
  engine: ModelId
  title: string
  /** What the list calls it (the name, else the first sung line) and the line under it (the style). */
  name: string
  sub: string
  style: string
  takes: Take[]
  /** The newest take's time: songs are ordered by it. */
  latest: number
  inProgress: boolean
}

export const ENGINE_SHORT: Record<ModelId, string> = { yue2: 'YuE2', ace_step: 'ACE-Step', stable_audio: 'Stable Audio', ace_music: 'ACE Music' }

// the description without the line of wishes (length, tempo, key) the form adds for the model
const aceStyle = (job: AceJob): string => String(job.params?.prompt || stripMetaHints(String(job.params?.sample_query || '')))

/** A take before the queue's stage and the readable error are added (useTakes.takes adds them). */
type RawTake = Omit<Take, 'failure' | 'stage'>

function fromYue(job: Yue2Job): RawTake {
  return {
    key: `yue2:${job.id}`, engine: 'yue2', title: job.title, style: job.style, lyrics: job.lyrics, createdAt: job.createdAt, startedAt: job.startedAt ?? null, status: job.status,
    audioUrl: job.audioUrl ?? null, durationSec: job.durationSec ?? null, wallSec: job.wallSec ?? null, dbId: job.dbId ?? null, seed: job.seed,
    filename: job.savedFilename ?? null, progress: null, error: job.error ?? job.saveError ?? null, params: job.params ?? {}, pending: 1, job,
  }
}
function fromSa(job: Sa3Job): RawTake {
  return {
    key: `stable_audio:${job.id}`, engine: 'stable_audio', title: job.title, style: job.prompt, lyrics: '', createdAt: job.createdAt, startedAt: job.startedAt ?? null, status: job.status,
    audioUrl: job.audioUrl ?? null, durationSec: job.durationSec, wallSec: job.wallSec, dbId: job.dbId ?? null, seed: job.seed,
    filename: job.savedFilename ?? null, progress: job.status === 'running' ? job.progress : null, error: job.error ?? job.saveError ?? null, params: job.params, pending: 1, job,
  }
}
function fromAm(job: AmJob): RawTake {
  return {
    key: `ace_music:${job.id}`, engine: 'ace_music', title: job.title, style: job.caption, lyrics: job.lyrics, createdAt: job.createdAt, startedAt: job.startedAt ?? null, status: job.status,
    audioUrl: job.audioUrl ?? null, durationSec: job.durationSec, wallSec: job.wallSec, dbId: job.dbId ?? null, seed: job.seed,
    filename: job.savedFilename ?? null, progress: job.status === 'running' ? job.progress : null, error: job.error ?? null, params: job.params, pending: 1, job,
  }
}
function fromAce(job: AceJob): RawTake[] {
  const base = {
    engine: 'ace_step' as const, title: job.title, style: aceStyle(job), lyrics: job.lyrics, createdAt: job.createdAt, startedAt: job.startedAt ?? null, wallSec: null,
    seed: null, filename: null, error: job.error ?? null, params: (job.params ?? {}) as Record<string, unknown>, job,
  }
  // done: a take an audio; before that the whole batch is one row with the job's progress
  if (job.status === 'done' && job.audioUrls.length) {
    return job.audioUrls.map((url, i) => ({
      ...base, key: `ace_step:${job.id}:${i}`, status: 'done' as const, audioUrl: url, durationSec: job.durationSec ?? null, dbId: job.dbIds[i] ?? null, progress: null, pending: 1,
    }))
  }
  return [{ ...base, key: `ace_step:${job.id}`, status: job.status, audioUrl: null, durationSec: null, dbId: null, progress: job.status === 'running' ? job.progress : null, pending: Math.max(1, job.batchSize) }]
}

/** A take with another voice, for the session of the take it was made of. */
function fromVoiced(x: tracksApi.SavedTrack, voiced: { source: number; title: string }, of: RawTake): RawTake {
  return {
    key: `voice:${x.id}`, engine: of.engine, title: x.title, style: of.style, lyrics: x.lyrics || of.lyrics, createdAt: new Date(x.created_at).getTime() || of.createdAt, startedAt: null,
    status: 'done', audioUrl: x.audio_url, durationSec: x.duration_ms ? x.duration_ms / 1000 : of.durationSec, wallSec: null, dbId: x.id, seed: null, filename: x.filename,
    progress: null, error: null, params: x.params ?? {}, pending: 1, job: { id: `voice-${x.id}` } as unknown as AmJob, voiced,
  }
}

const isActive = (t: { status: JobStatus }): boolean => t.status === 'queued' || t.status === 'running'

/** A YuE2 take's text, style and settings in the vocabulary of the form's insert (GenerateForm's applyInsert). */
function yueFormParams(job: Yue2Job): Record<string, any> {
  const p = job.params || {}
  // the take saved its sampling as flat option keys; the form wants the two stages as objects with every key
  // present (null = the engine default), so a field the take did not set goes back to its default
  const stage = (prefix: string) => Object.fromEntries(
    ['temperature', 'top_p', 'top_k', 'repetition_penalty', 'penalty_window', 'min_tokens', 'max_tokens'].map((k) => [k, typeof p[`${prefix}_${k}`] === 'number' ? p[`${prefix}_${k}`] : null]),
  )
  const reset = ['cfg_scale', 'num_inference_steps'].filter((k) => typeof p[k] !== 'number')
  // token bounds the notes' length set (length_from_notes): the form leaves the length to the notes again
  const semantic = p.length_from_notes === true ? { ...stage('semantic'), min_tokens: null, max_tokens: null } : stage('semantic')
  return {
    ...p, lyrics: job.lyrics || p.lyrics || '', style: job.style || p.style || '', cot: job.cot || p.cot || 'off', precision: job.precision || p.precision || 'q8_0',
    seed: job.seed ?? p.seed, abc: job.abcPlan || p.abc || '', semantic, abc_sampling: stage('abc'), reset, randomSeed: false,
  }
}

/** Where a take's notes come from, for the line under Create and the notes' card: the take by its number in the
 *  session (`n`, as its row shows it) and its song's name, or a library track by its name (no number there). */
function notesFromTake(take: Pick<Take, 'title' | 'style' | 'lyrics'>, n?: number | null): NotesFrom {
  const title = songName(take.title, take.style, take.lyrics).name || friendlyTitle(take.title)
  if (n != null) return title ? { kind: 'take', n, title } : { kind: 'take', n }
  return title ? { kind: 'track', title } : { kind: 'take', n: null }
}

/** An ACE Music take's settings in its form's insert vocabulary (the frame, the length, the tuning); what the take did
 *  not set goes back to empty. */
function amFormSettings(job: AmJob): Record<string, any> {
  const p = job.params || {}
  const num = (v: unknown): number | null => (typeof v === 'number' && Number.isFinite(v) ? v : null)
  const samp = (p.sampling ?? {}) as Partial<Record<AmStage, Record<string, unknown>>>
  const sampling = Object.fromEntries((['plan', 'abc', 'music'] as AmStage[]).map((st) => [st,
    { temperature: num(samp[st]?.temperature), top_k: num(samp[st]?.top_k), top_p: num(samp[st]?.top_p), penalty: num(samp[st]?.penalty), window: num(samp[st]?.window) }])) as Record<AmStage, AmSampling>
  return {
    // no length set = the model picked it: the form's length stays empty, not the take's own
    duration: num(p.duration), bpm: num(p.bpm), keyscale: typeof p.keyscale === 'string' ? p.keyscale : '', timesignature: metreNumber(p.timesignature),
    sampling, sampler: typeof p.sampler === 'string' ? p.sampler : '', steps: num(p.steps), cfgScale: num(p.cfg_scale),
    streaming: p.streaming !== false, lockCaption: p.lock_caption === true, hissyfilter: num(p.hissyfilter) || null, ditLora: loraFromParams(p),
    lmLora: loraFromParams(p, 'lm_lora'),
  }
}

export function useTakes() {
  const yue = useYue2Store()
  const ace = useAceStepStore()
  const sa = useStableAudioStore()
  const am = useAceMusicStore()
  const queue = useGenQueueStore()
  const studio = useStudioStore()

  const takes = computed<Take[]>(() => {
    // the stage lives on the queue's job; a take of a saved track has none
    const stages = new Map(queue.jobs.map((j) => [j.id, j.stage]))
    const finish = (x: RawTake): Take => {
      const id = (x.job as { serverJobId?: number | null }).serverJobId
      return {
        ...x,
        stage: isActive(x) && id != null ? stages.get(id) ?? null : null,
        failure: x.status === 'failed' && x.error ? describeTakeError(x.error, ENGINE_SHORT[x.engine]) : null,
      }
    }
    const list: RawTake[] = [...yue.jobs.map(fromYue), ...ace.jobs.flatMap(fromAce), ...sa.jobs.map(fromSa), ...am.jobs.map(fromAm)]
    if (studio.voiced.length) {
      const byId = new Map(list.filter((x) => x.dbId != null).map((x) => [x.dbId as number, x]))
      // oldest first: a voice may be changed twice
      for (const x of [...studio.voiced].sort((a, b) => a.id - b.id)) {
        const voiced = voiceChangeOf(x.params)
        const of = voiced ? byId.get(voiced.source) : undefined
        if (!voiced || !of || byId.has(x.id)) continue
        const take = fromVoiced(x, voiced, of)
        byId.set(x.id, take)
        list.push(take)
      }
    }
    return list.map(finish)
  })

  /** Songs, newest first; a song's takes in the order they were made. */
  const songs = computed<Song[]>(() => {
    const map = new Map<string, Song>()
    // a take changed from another one stays with its song, whatever its words are now
    const saved = new Map(takes.value.filter((x) => x.dbId != null).map((x) => [x.dbId as number, x]))
    for (const take of takes.value) {
      const root = songRoot(take, (id) => saved.get(id), (a, b) => a.engine === b.engine)
      const key = `${take.engine}|${root.title.trim().toLowerCase()}|${(root.lyrics || root.style).trim().toLowerCase()}`
      let song = map.get(key)
      if (!song) {
        song = { key, engine: take.engine, title: friendlyTitle(root.title), ...songName(root.title, root.style, root.lyrics), style: root.style, takes: [], latest: 0, inProgress: false }
        map.set(key, song)
      }
      song.takes.push(take)
      song.latest = Math.max(song.latest, take.createdAt)
      if (isActive(take)) song.inProgress = true
    }
    const list = [...map.values()]
    for (const song of list) song.takes.sort((a, b) => a.createdAt - b.createdAt || a.key.localeCompare(b.key))
    // what is being made now comes first, then by the newest take
    return list.sort((a, b) => Number(b.inProgress) - Number(a.inProgress) || b.latest - a.latest)
  })

  /** The saved tracks and the backend queue's jobs: a fresh page rebuilds everything, takes still made included. */
  async function loadAll(): Promise<void> {
    // whichever comes last, each engine store lays the queue's jobs over the tracks it read
    await Promise.allSettled([queue.refresh(), yue.loadHistory(), ace.loadHistory(), sa.loadHistory(), am.loadHistory(), studio.loadTracks()])
  }

  /** Stops a waiting or running take on the backend (an ACE-Step or Stable Audio batch stops whole). */
  function cancel(take: Take): void {
    if (take.engine === 'yue2') void yue.cancel(take.job.id)
    else if (take.engine === 'ace_step') void ace.cancel(take.job.id)
    else if (take.engine === 'ace_music') void am.cancel(take.job.id)
    else void sa.cancel(take.job.id)
  }
  /** Deletes a saved take's track; a failed or stopped take is taken off the queue's list (its job whole). */
  async function remove(take: Take): Promise<void> {
    if (take.voiced && take.dbId != null) {
      await tracksApi.deleteTrack(take.dbId)
      await studio.loadTracks()
    } else if (take.engine === 'yue2') await yue.deleteJob(take.job as Yue2Job)
    else if (take.engine === 'ace_step') await ace.removeJob(take.job.id)
    else if (take.engine === 'ace_music') await am.deleteJob(take.job as AmJob)
    else await sa.deleteJob(take.job as Sa3Job)
  }
  async function rename(take: Take, title: string): Promise<void> {
    if (take.voiced && take.dbId != null) {
      await tracksApi.renameTrack(take.dbId, title)
      await studio.loadTracks()
    } else if (take.engine === 'yue2') await yue.renameJob(take.job as Yue2Job, title)
    else if (take.engine === 'stable_audio') await sa.renameJob(take.job as Sa3Job, title)
    else if (take.engine === 'ace_music') await am.renameJob(take.job as AmJob, title)
  }
  /** An ACE Music take back into its form: the text, the frame, the melody (the take's own score when it kept one) and
   *  the advanced settings; what the take did not set goes back to empty. The notes come over the network, so the
   *  insert waits for them; `seq` is the insert's turn (am.insertSeq): one that came meanwhile wins. */
  async function reuseAceMusic(take: Take, seq: number, n?: number | null): Promise<void> {
    const job = take.job as AmJob
    const p = job.params || {}
    // the take's own fields, not the model's choice (params.plan): an empty tempo or key stays empty
    let melody: AmMelody = p.abc === false ? 'new' : 'plan'
    let score = ''
    // the notes come back only when the take was sung to given notes (by_notes); a take whose notes ACE Music wrote
    // itself made up its melody, and so does the repeat: the form's notes stay as they are, set aside
    if (p.by_notes === true && job.abc) {
      score = job.abc.trim()
      if (score) melody = 'notes'
    } else if (p.by_notes === true && job.dbId != null && job.hasAbc) {
      try {
        score = (await tracksApi.trackAbc(job.dbId)).trim()
        if (score) melody = 'notes'
      } catch {
        // the score is gone: the model writes a new one
      }
      // another reuse or insert came while the notes were on their way
      if (am.insertSeq !== seq) return
    }
    // its singer comes back too; a take without one takes the form's singer off
    const voice = singerFromParams(p)
    // and so do its sound, the track it covered (with how its melody was moved) and what its plan had besides the frame
    const cover = voice ? null : coverFromParams(p)
    // a remix: of the same song again
    const of = typeof p.remix_of === 'number' ? p.remix_of : null
    const source = of != null ? takes.value.find((x) => x.dbId === of) : undefined
    const remix = of == null ? null : {
      trackId: of, title: String(p.remix_title || source?.title || job.title), sourceBpm: source ? songBpm({ params: source.params, caption: source.style }) : null,
      // (a track that came without has them since the first remix)
      hasNotes: source ? hasNotes(source) : true, chords: p.score_chords !== false, bpm: typeof p.bpm === 'number' ? p.bpm : null,
    }
    am.requestInsert({
      caption: job.caption, lyrics: job.lyrics, seed: job.seed, ...amFormSettings(job), voice, remix, ...(remix ? { bpm: null } : {}),
      styleRef: styleFromParams(p), cover, keptPlan: keptPlanFromParams(p, job.caption, job.lyrics),
      // the notes only when the take sang them; otherwise ACE Music's own way ('plan' / 'new') sets the form's notes
      // aside, never clears them (an empty score would clear the shared notes, YuE2's too)
      // (with a singer or a cover there was no such choice: the form's notes wait as they are)
      ...(voice || cover || remix ? {} : { melody }), ...(melody === 'notes' && score ? { score, from: notesFromTake(take, n) } : {}),
    }, { undoable: true }) // the form keeps what it overwrote ("Put back") and lights up the changed fields
  }
  /** Puts the take's text, style and settings back into its engine's form. `n`: the take's number as its row shows it
   *  (none from the library), so the form can say whose notes it sings. */
  function reuse(take: Take, n?: number | null): void {
    // another voice changed nothing of the settings: they are those of the take it was made of
    if (take.voiced) {
      const of = takes.value.find((x) => x.dbId === take.voiced?.source)
      if (of) reuse(of)
      return
    }
    // a newer reuse: an ACE Music one still waiting for its notes is dropped
    const seq = ++am.insertSeq
    // another take's settings: the YuE2 form no longer continues the one it did
    yue.cancelContinuing()
    if (take.engine === 'yue2') {
      // undoable: the idea line's "Put back" restores what the reuse overwrote, and the changed fields flash
      const params = yueFormParams(take.job as Yue2Job)
      // the notes only when the take was sung to them (they went with the request); a take whose melody YuE2 made up
      // (with or without writing notes first) leaves the form's notes as they are, set aside: never replaced or cleared
      const given = sentNotes(take)
      if (given) { params.abc = given; params.from = notesFromTake(take, n) } else {
        delete params.abc
        // (an instrumental sings no notes: the choice for songs with vocals stays as it is)
        if (take.params.instrumental !== true) params.aside = true
      }
      yue.requestInsertParams(params, { undoable: true })
    } else if (take.engine === 'ace_step') {
      const job = take.job as AceJob
      const p = job.params || {}
      // a description-mode take gives back its whole description (sample_query), not the title cut from it;
      // `reuse` asks the form to put back the tuning too (the request lists only what differed from the defaults)
      const custom = typeof p.prompt === 'string' && !p.sample_mode
      ace.requestInsertParams({
        ...p, lyrics: job.lyrics || p.lyrics || '', model: job.model || p.model, audio_format: job.audioFormat || p.audio_format,
        query: stripMetaHints(String(p.sample_query || '')) || job.title || p.query || '', reuse: true,
        ...(custom && p.lyrics === '' ? { instrumental: true } : custom && p.lyrics ? { instrumental: false } : {}),
      }, { undoable: true }) // the form keeps what it overwrote ("Put back") and lights up the changed fields
    } else if (take.engine === 'ace_music') {
      void reuseAceMusic(take, seq, n)
    } else {
      const job = take.job as Sa3Job
      const p = job.params
      // the text as typed: the caption when it is this take's alone (a per-variant run joins them all), else the
      // prompt without the service tags the form put in front of it
      const caption = typeof p.caption === 'string' && !Array.isArray(p.prompts) ? p.caption : ''
      const text = caption || job.prompt.replace(/^(TrackType: SFX\. |TrackType: Music, VocalType: Instrumental\. )/, '')
      // every sampler/guidance field the form has a control for; one the take did not set goes back to the default
      const advanced: Record<string, unknown> = {}
      for (const k of ['sampler_type', 'apg_scale', 'cfg_interval_min', 'cfg_interval_max', 'scale_phi', 'cfg_norm_threshold', 'duration_padding']) {
        if (p[k] != null) advanced[k] = p[k]
      }
      sa.requestInsertParams({
        kind: job.kind, model: job.model, prompt: text, negativePrompt: (p.negative_prompt as string) || '',
        duration: typeof p.duration === 'number' ? p.duration : undefined, steps: typeof p.steps === 'number' ? p.steps : undefined,
        cfgScale: typeof p.cfg_scale === 'number' ? p.cfg_scale : undefined, seed: job.seed ?? -1,
        autoTags: typeof p.auto_tags === 'boolean' ? p.auto_tags : undefined, advanced: advanced as Sa3GenerateParams['advanced'],
        trimSilence: p.trim_silence === true, chunkedDecode: typeof p.chunked_decode === 'boolean' ? p.chunked_decode : null,
        // undoable: the form snapshots what the reuse overwrites, and the idea line offers "Put back"
      }, { undoable: true })
    }
  }

  /** How long the last finished take of the same engine took to make, in seconds: the same song's when it has one,
   *  else any. Null when no finished take kept its time (ACE-Step saves none): then nothing is promised. */
  function previousTime(take: Take): number | null {
    const songKey = (x: Take): string => `${x.title.trim().toLowerCase()}|${(x.lyrics || x.style).trim().toLowerCase()}`
    const mine = songKey(take)
    let best: Take | null = null
    let bestSame: Take | null = null
    for (const x of takes.value) {
      if (x.engine !== take.engine || x.status !== 'done' || !x.wallSec || x.wallSec <= 0 || x.key === take.key) continue
      if (!best || x.createdAt > best.createdAt) best = x
      if (songKey(x) === mine && (!bestSame || x.createdAt > bestSame.createdAt)) bestSame = x
    }
    return (bestSame ?? best)?.wallSec ?? null
  }

  /** A YuE2 take whose semantic tokens were kept: its song can be continued. */
  const canContinue = (take: Take): boolean => take.engine === 'yue2' && take.dbId != null && !!(take.job as Yue2Job).canContinue
  /** "Continue the song": the take's settings go into the YuE2 form like a reuse, and the form makes continuations
   *  of it (the backend reads its tokens; they never come to the page). */
  function continueSong(take: Take, n?: number | null): void {
    if (!canContinue(take)) return
    reuse(take, n)
    yue.startContinuing({ trackId: take.dbId as number, title: songName(take.title, take.style, take.lyrics).name || friendlyTitle(take.title), durationSec: take.durationSec })
  }

  /** The notes a YuE2 take went out with (the form's own, sent with the request); '' when YuE2 wrote them itself
   *  (those are the saved .abc) or there were none. */
  const sentNotes = (take: Take): string => (typeof take.params.abc === 'string' ? take.params.abc.trim() : '')
  /** A take that has notes to show: a YuE2 one the .abc the engine wrote for it, or the ones it was given; a saved
   *  ACE Music one that kept its score. */
  const hasNotes = (take: Take): boolean => (take.engine === 'yue2' && ((take.job as Yue2Job).abcPlan != null || !!sentNotes(take)))
    || (take.engine === 'ace_music' && take.dbId != null && !!(take.job as AmJob).hasAbc)
  /** The take's notes as ABC text; '' when none were kept. */
  async function notesOfTake(take: Take): Promise<string> {
    if (take.engine === 'ace_music') return take.dbId != null && (take.job as AmJob).hasAbc ? tracksApi.trackAbc(take.dbId) : ''
    const job = take.job as Yue2Job
    if (job.abcPlan) return job.abcPlan
    if (job.abcPlan != null && take.dbId != null) {
      try {
        const abc = await tracksApi.trackAbc(take.dbId)
        if (abc.trim()) return abc
      } catch { /* no file kept: the notes it was given, if any */ }
    }
    return sentNotes(take)
  }
  /** "Sing to these notes" can take this take's notes: a finished take that kept notes. A YuE2 instrumental (its "words"
   *  are a structure) and a continuation (sung on from its source take: from its notes alone it would come out as
   *  another song) are only looked at. */
  const canSingNotes = (take: Take): boolean => take.status === 'done' && take.audioUrl != null && hasNotes(take)
    && !(take.engine === 'yue2' && (take.params.instrumental === true || take.params.continues != null))
  /** The take's own settings for its own engine's form ("Sing to these notes" with the same engine puts them back). */
  function takeSettings(take: Take): Record<string, any> | null {
    if (take.engine === 'ace_music') return amFormSettings(take.job as AmJob)
    if (take.engine !== 'yue2') return null
    // the words, the style and the notes are the flow's own; the seed stays the form's (a new take, not a copy)
    const { lyrics: _l, style: _s, abc: _a, seed: _seed, randomSeed: _r, instrumental: _i, structure: _st, ...rest } = yueFormParams(take.job as Yue2Job)
    return rest
  }
  /** A take's notes with the words, the style and the settings they were sung with ("Sing to these notes"); null when no
   *  notes came back. `n`: the take's number as its row shows it; `song`: the song's name as its block shows it. */
  async function notesSourceOf(take: Take, n: number | null, song?: string): Promise<NotesSource | null> {
    const abc = (await notesOfTake(take)).trim()
    if (!abc) return null
    return {
      key: take.key, abc, lyrics: take.lyrics, style: take.style,
      title: song || songName(take.title, take.style, take.lyrics).name || friendlyTitle(take.title) || take.title,
      engine: take.engine, from: notesFromTake(take, n), n, settings: takeSettings(take),
    }
  }

  return { takes, songs, loadAll, cancel, remove, rename, reuse, previousTime, canContinue, continueSong, hasNotes, notesOfTake, canSingNotes, takeSettings, notesSourceOf, notesFromTake }
}
