<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { PREP_LOST, useSongChangeStore } from '../../stores/songChange'
import { useAceMusicStore } from '../../stores/aceMusic'
import { useFeaturesStore } from '../../stores/features'
import { useGenQueueStore } from '../../stores/genQueue'
import { deleteTrack, trackAudioUrl } from '../../api/tracks'
import { useAceRemix } from '../../composables/useAceRemix'
import { useClipAudio } from '../../composables/useClipAudio'
import { useDialogA11y } from '../../composables/useDialogA11y'
import { confirmTrackDeletion } from '../../composables/useTrackUsage'
import { formatClock } from '../../composables/formatCreated'
import { changeReason, spanOf } from '../../utils/songChange'
import { describeTakeError } from '../../utils/takeError'
import ChangeCompare from './ChangeCompare.vue'
import ChangeEdit from './ChangeEdit.vue'
import ChangeText from './ChangeText.vue'
import CheckIcon from '../../components/shared/icons/CheckIcon.vue'
import PauseIcon from '../../components/shared/icons/PauseIcon.vue'
import PlayIcon from '../../components/shared/icons/PlayIcon.vue'

/**
 * «Change the song»: one window for a finished song (stores/songChange), opened from a take's menu and from the library.
 * What to change (ChangeEdit); before it, for a track ACE Music did not make, its preparation; then the new take on its
 * way, and the new take next to the original (ChangeCompare). It is mounted once, in App: jobs sent from here are followed
 * with the window closed too.
 */
const { t, locale } = useI18n()
const store = useSongChangeStore()
const am = useAceMusicStore()
const features = useFeaturesStore()
const queue = useGenQueueStore()
const { remix } = useAceRemix()
const { clip, toggle, stop } = useClipAudio()

const el = ref<HTMLElement | null>(null)
function close(): void { stop(); store.close() }
const { onKeydown } = useDialogA11y(el, () => store.open, close)
watch(() => [store.view, store.preparing, store.song?.trackId], () => {
  stop()
  disarm()
  // the pressed button may be gone: the focus stays in the window
  void nextTick(() => { if (store.open && el.value && !el.value.contains(document.activeElement)) el.value.focus() })
})

// ---- the queue: read while a take from here is on its way ----
let holding = false
watch(() => store.waiting.length > 0, (on) => {
  if (on && !holding) { holding = true; queue.acquire() } else if (!on && holding) { holding = false; queue.release() }
}, { immediate: true })
watch(() => queue.jobs, (jobs) => { void store.follow(jobs) })
watch(() => store.madeSeq, () => { void am.loadHistory().catch(() => undefined) })
onBeforeUnmount(() => { if (holding) queue.release() })

const song = computed(() => store.song)
const src = computed(() => (song.value ? trackAudioUrl(song.value.trackId) : ''))
/** Compared, both takes are on screen: the line under the name says which one the new take is from. */
const songName = computed(() => (!song.value ? '' : song.value.n != null && store.view !== 'compare' ? t('aceMusic.change.takeName', { name: song.value.name || t('create.untitled'), n: song.value.n }) : song.value.name || t('create.untitled')))
const length = computed(() => store.source?.duration || song.value?.durationSec || 0)
const origin = computed(() => (!song.value ? '' : ['editor', 'upload'].includes(song.value.origin) ? t(`libraryPage.origins.${song.value.origin}`) : t(`library.origin.${song.value.origin}`)))
const sub = computed(() => [origin.value, length.value ? formatClock(length.value) : '', store.own || store.loading ? '' : t(store.prepared ? 'aceMusic.change.prepared' : 'aceMusic.change.notPrepared')].filter(Boolean).join(' · '))
/** An uploaded file's length is not in the library: read from the audio. */
function onMeta(e: Event): void {
  const sec = (e.target as HTMLAudioElement).duration
  if (Number.isFinite(sec)) store.setDuration(sec)
}

// ---- what this install lacks for the song ----
const lacks = computed(() => (store.view === 'remix' ? changeReason(features.features, 'remix', true) : store.view === 'prepare' || store.view === 'edit' ? changeReason(features.features, 'end', store.own) : null))
/** Models to download: they are listed. */
const canList = computed(() => ['encoder_missing', 'language_model_missing'].includes(lacks.value?.reason ?? ''))
const tooLong = computed(() => store.view === 'prepare' && store.problem === 'trackLong')

// ---- the preparation ----
const prep = computed(() => (store.prep?.trackId === song.value?.trackId ? store.prep : null))
type Step = { key: string; state: 'done' | 'now' | 'wait'; text: string; hint?: string }
const stateAt = (i: number, at: number): Step['state'] => (i < at ? 'done' : i === at ? 'now' : 'wait')
const prepAt = computed(() => ({ starting: 0, loading: 0, uploading: 1, encoding: 2 } as Record<string, number>)[prep.value?.status ?? ''] ?? 0)
const prepSteps = computed<Step[]>(() => ['engine', 'read', 'listen'].map((key, i) => {
  const state = stateAt(i, prepAt.value)
  return { key, state, text: t(`aceMusic.change.prep.${key}${state === 'done' ? 'Done' : ''}`), hint: key === 'listen' ? t('aceMusic.change.prep.listenHint') : undefined }
}))
const prepError = computed(() => {
  const e = prep.value?.status === 'error' ? prep.value.error : ''
  if (!e || e === PREP_LOST) return e && t('aceMusic.change.prep.lost')
  if (/a take is being generated/i.test(e)) return t('aceMusic.change.prep.busyTake')
  if (/is being prepared|is being written/i.test(e)) return t('aceMusic.change.prep.busyOther')
  return e
})

// ---- the change on its way ----
const d = computed(() => store.draft)
const seconds = computed(() => (d.value.action === 'insert' ? d.value.insertLength : d.value.to - d.value.from))
const mainLabel = computed(() => {
  const a = d.value.action
  if (store.sending) return t('aceMusic.change.sending')
  if (a === 'insert' || a === 'cut') {
    const n = Number.isFinite(seconds.value) ? Math.round(seconds.value * 10) / 10 : 0
    return Number.isInteger(n) ? t(`aceMusic.change.go.${a}`, { n }, n) : t(`aceMusic.change.go.${a}Part`, { n: n.toLocaleString(locale.value) })
  }
  return t(`aceMusic.change.go.${a}`, { time: formatClock(d.value.from) })
})
const editable = computed(() => !store.loading && !changeReason(features.features, d.value.action, store.own))
const doing = computed(() => t(`aceMusic.change.making.doing.${d.value.action}`, { from: formatClock(d.value.from), to: formatClock(d.value.to) }))
const job = computed(() => store.job)
const makingSteps = computed<Step[]>(() => {
  const all = d.value.action === 'variation'
  const keys = ['start', ...(store.prepared ? [] : ['listen']), ...(d.value.action === 'cut' ? [] : ['write']), 'join']
  const stage = job.value?.stage ?? ''
  const queued = job.value?.status === 'queued'
  const now = ['uploading track', 'encoding track'].includes(stage) ? 'listen'
    : ['planning', 'writing plan', 'writing abc', 'writing music', 'queued', 'paused'].includes(stage) ? 'write'
    : stage === 'rendering' ? (all ? 'write' : 'join') : stage === 'saving' ? 'join' : 'start'
  const at = Math.max(0, keys.indexOf(keys.includes(now) ? now : 'join'))
  const pct = job.value?.progress
  return keys.map((key, i) => {
    const state = stateAt(i, at)
    const text = key === 'start' ? t(queued ? 'aceMusic.change.making.queued' : state === 'done' ? 'aceMusic.change.making.startDone' : 'aceMusic.change.making.start')
      : key === 'listen' ? t(state === 'done' ? 'aceMusic.change.prep.readDone' : 'aceMusic.change.prep.listen')
      : key === 'write' ? t(all ? 'aceMusic.change.making.writeAll' : 'aceMusic.change.making.write')
      : t(all ? 'aceMusic.change.making.save' : 'aceMusic.change.making.join')
    return {
      key, state, text: state === 'now' && key !== 'start' && key !== 'listen' && pct != null && pct > 0 && pct < 1 ? `${text} · ${Math.round(pct * 100)}%` : text,
      hint: key === 'listen' ? t('aceMusic.change.prep.listenHint') : key === 'write' && !all ? t('aceMusic.change.making.writeHint') : undefined,
    }
  })
})
/** A failed or stopped job: back at what was chosen, with what happened. */
const failed = computed(() => (store.view === 'edit' && job.value && ['failed', 'cancelled'].includes(job.value.status) ? job.value : null))
const failure = computed(() => {
  if (!failed.value) return null
  if (failed.value.status === 'cancelled') return { text: t('aceMusic.change.making.stopped'), raw: '' }
  const known = describeTakeError(failed.value.error, 'ACE Music')
  return known.known ? { text: `${t(known.title, known.params)}. ${t(known.advice, known.params)}`, raw: '' } : { text: t('aceMusic.change.making.failed'), raw: known.raw }
})

// ---- the comparison ----
const compare = ref<InstanceType<typeof ChangeCompare> | null>(null)
const madeSub = computed(() => {
  const span = spanOf(store.versions[0]?.params, store.original?.durationSec)
  if (!span) return ''
  const what = t(`aceMusic.change.mark.${span.kind}`)
  const where = span.kind === 'variation' || span.kind === 'bars' ? '' : `${formatClock(span.from)}${span.kind === 'end' ? '' : `–${formatClock(span.kind === 'insert' ? span.newTo : span.oldTo)}`}`
  const all = where ? t('aceMusic.change.markOf', { what, where }) : what
  return store.source && song.value?.n != null ? t('aceMusic.change.compare.madeOf', { n: song.value.n, what: all }) : all
})
const title = computed(() => {
  if (store.view === 'remix') return t('aceMusic.remix.menu')
  if (store.view !== 'compare') return t('aceMusic.change.title')
  return t(!store.source ? 'aceMusic.change.compare.titlePlain' : store.versions.length > 1 ? 'aceMusic.change.compare.titleMany' : 'aceMusic.change.compare.title')
})
const armed = ref(false)
let timer: ReturnType<typeof setTimeout> | null = null
function disarm(): void { armed.value = false; if (timer) clearTimeout(timer); timer = null }
onBeforeUnmount(disarm)
/** The take shown goes to the trash, on the second click. With several the others stay to be compared. */
async function removeNew(): Promise<void> {
  if (!armed.value) { armed.value = true; timer = setTimeout(disarm, 4000); return }
  disarm()
  const v = store.versions[compare.value?.active ?? 0] ?? store.versions[0]
  if (!v || !(await confirmTrackDeletion([v.id], t))) return
  compare.value?.pause()
  const row = am.jobs.find((j) => j.dbId === v.id)
  if (row) await am.deleteJob(row)
  else await deleteTrack(v.id).catch((e: unknown) => { store.error = e instanceof Error ? e.message : String(e) })
  store.versions = store.versions.filter((x) => x.id !== v.id)
  store.madeSeq++
  if (!store.versions.length) { if (store.source) await store.again(); else close() }
}

async function toRemix(): Promise<void> {
  const s = song.value
  if (!s) return
  stop()
  // the words as they are here (typed for a track that came without)
  await remix({ ...s, lyrics: store.draft.lyrics || s.lyrics })
}

const QUIET = 'inline-flex h-9 items-center justify-center gap-1.5 rounded-lg px-3 text-[13.5px] text-text-dim hover:bg-panel-2 hover:text-text focus-visible:outline-2 focus-visible:outline-accent1 disabled:opacity-45'
const SECOND = 'inline-flex h-9 items-center justify-center rounded-lg border border-border px-3 text-[13.5px] text-text hover:bg-panel-2 focus-visible:outline-2 focus-visible:outline-accent1'
const FILL = 'inline-flex h-9 items-center justify-center rounded-lg bg-accent1-strong px-4 text-[13.5px] font-semibold text-white hover:bg-accent1-strong/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent1 disabled:opacity-45'
const FOOT = 'flex shrink-0 flex-wrap items-center gap-2 border-t border-border px-5 py-3'
const HINT = 'text-[12.5px] leading-normal text-text-dim'
</script>

<template>
  <Teleport to="body">
    <div v-if="store.open && song" class="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-3 sm:p-4" @mousedown.self="close">
      <audio v-if="song.durationSec == null" :key="src" :src="src" preload="metadata" class="hidden" @loadedmetadata="onMeta"></audio>
      <div
        ref="el" role="dialog" aria-modal="true" aria-labelledby="song-change-title" tabindex="-1"
        class="flex max-h-[calc(100dvh-2rem)] w-full max-w-[860px] flex-col overflow-hidden rounded-xl border border-border bg-panel shadow-2xl outline-none" @keydown="onKeydown"
      >
        <div class="flex min-h-14 shrink-0 items-center gap-4 border-b border-border pe-3.5 ps-5">
          <h2 id="song-change-title" class="text-base font-semibold text-text">{{ title }}</h2>
          <button type="button" class="ms-auto flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-text-dim hover:bg-panel-2 hover:text-text focus-visible:outline-2 focus-visible:outline-accent1" :title="t('common.close')" :aria-label="t('common.close')" @click="close"><span aria-hidden="true">✕</span></button>
        </div>

        <div class="min-h-0 flex-1 overflow-y-auto px-5 py-4">
          <!-- the song -->
          <div class="mb-3.5 flex items-center gap-2.5">
            <button
              v-if="store.view !== 'compare'" type="button" class="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-border text-text hover:border-accent1 focus-visible:outline-2 focus-visible:outline-accent1"
              :title="t(clip.key === 'change-song' ? 'aceMusic.change.stop' : 'aceMusic.change.play')" :aria-label="t(clip.key === 'change-song' ? 'aceMusic.change.stop' : 'aceMusic.change.play')" @click="toggle('change-song', src)"
            ><PauseIcon v-if="clip.key === 'change-song'" class="h-4 w-4" /><PlayIcon v-else class="ms-0.5 h-4 w-4" /></button>
            <span class="min-w-0 flex-1 text-[14px]"><b class="block truncate font-semibold text-text" dir="auto">{{ songName }}</b><small class="block text-[12.5px] tabular-nums text-text-dim">{{ store.view === 'making' ? doing : store.view === 'compare' ? madeSub : sub }}</small></span>
          </div>
          <p v-if="store.error && !failed" class="mb-3 rounded-lg bg-status-failed/10 p-2 text-xs text-status-failed" role="alert">{{ store.error }}</p>

          <!-- ===== not possible with this song here ===== -->
          <template v-if="lacks">
            <template v-if="canList">
              <p class="mb-2 text-[15px] font-semibold text-text">{{ t('aceMusic.change.need.title') }}</p>
              <ul>
                <li v-for="n in ['listen', 'language']" :key="n" class="flex justify-between gap-4 border-b border-border py-2 text-[14px] text-text"><span>{{ t(`aceMusic.change.need.${n}`) }}</span><small class="shrink-0 text-[13px] text-text-dim">{{ t(`aceMusic.change.need.${n}Size`) }}</small></li>
              </ul>
              <p class="mt-2.5" :class="HINT">{{ t('aceMusic.change.need.hint') }}</p>
            </template>
            <p v-else class="text-[14px] leading-relaxed text-text">{{ t(`aceMusic.change.why.${lacks.reason}`) }}</p>
          </template>

          <!-- ===== a track to be listened to first ===== -->
          <template v-else-if="store.view === 'prepare'">
            <template v-if="store.preparing">
              <ol class="text-[13.5px]" aria-live="polite">
                <li v-for="s in prepSteps" :key="s.key" class="flex gap-2.5 py-1" :class="s.state === 'now' ? 'text-text' : 'text-text-dim'" :aria-current="s.state === 'now' ? 'step' : undefined">
                  <span class="flex h-[21px] w-4 shrink-0 items-center justify-center" aria-hidden="true"><CheckIcon v-if="s.state === 'done'" class="h-3.5 w-3.5 text-status-done" /><span v-else-if="s.state === 'now'" class="h-[13px] w-[13px] animate-spin rounded-full border-2 border-accent1/30 border-t-accent1 motion-reduce:animate-none"></span><span v-else class="h-1.5 w-1.5 rounded-full bg-text-dim/40"></span></span>
                  <span>{{ s.text }}<small v-if="s.state === 'now' && s.hint" class="block text-[12.5px] text-text-dim">{{ s.hint }}</small></span>
                </li>
              </ol>
              <p class="mt-3" :class="HINT">{{ t('aceMusic.change.prep.canClose') }}</p>
            </template>
            <template v-else>
              <p v-if="prepError" class="mb-3 rounded-lg bg-status-failed/10 p-2 text-[13px] text-status-failed" role="alert">{{ prepError }}</p>
              <p v-if="tooLong" class="mb-3.5 rounded-lg bg-status-queued/10 px-3 py-2 text-[13px] text-text" role="status">{{ t('aceMusic.change.problem.trackLong') }}</p>
              <template v-else>
                <p class="mb-1.5 text-[15px] font-semibold text-text">{{ t('aceMusic.change.prep.title') }}</p>
                <p class="mb-3.5" :class="HINT">{{ t('aceMusic.change.prep.text') }}</p>
                <ChangeText />
              </template>
            </template>
          </template>

          <!-- ===== the new take on its way ===== -->
          <template v-else-if="store.view === 'making'">
            <ol class="text-[13.5px]" aria-live="polite">
              <li v-for="s in makingSteps" :key="s.key" class="flex gap-2.5 py-1" :class="s.state === 'now' ? 'text-text' : 'text-text-dim'" :aria-current="s.state === 'now' ? 'step' : undefined">
                <span class="flex h-[21px] w-4 shrink-0 items-center justify-center" aria-hidden="true"><CheckIcon v-if="s.state === 'done'" class="h-3.5 w-3.5 text-status-done" /><span v-else-if="s.state === 'now'" class="h-[13px] w-[13px] animate-spin rounded-full border-2 border-accent1/30 border-t-accent1 motion-reduce:animate-none"></span><span v-else class="h-1.5 w-1.5 rounded-full bg-text-dim/40"></span></span>
                <span class="tabular-nums">{{ s.text }}<small v-if="s.state === 'now' && s.hint" class="block text-[12.5px] text-text-dim">{{ s.hint }}</small></span>
              </li>
            </ol>
            <p v-if="job && job.takes > 1" class="mt-2 text-[13px] text-text">{{ t('aceMusic.change.making.ready', { n: job.tracks.length, total: job.takes }) }}</p>
            <p class="mt-3" :class="HINT">{{ t('aceMusic.change.making.canClose') }}</p>
          </template>

          <!-- ===== the new take and the original ===== -->
          <template v-else-if="store.view === 'compare'">
            <p v-if="store.loading" class="py-4 text-[13px] text-text-dim">{{ t('common.loading') }}</p>
            <ChangeCompare v-else ref="compare" />
          </template>

          <!-- ===== what to change ===== -->
          <template v-else-if="store.view === 'edit'">
            <div v-if="failure" class="mb-3 rounded-lg bg-status-failed/10 px-3 py-2 text-[13px] text-text" role="alert">{{ failure.text }}<p v-if="failure.raw" class="mt-1 whitespace-pre-wrap break-words text-xs text-text-dim">{{ failure.raw }}</p></div>
            <p v-if="store.loading" class="py-4 text-[13px] text-text-dim">{{ t('common.loading') }}</p>
            <ChangeEdit v-else :src="src" @remix="toRemix" @leave="close" />
          </template>
        </div>

        <!-- ===== the buttons ===== -->
        <div v-if="lacks" :class="FOOT">
          <span class="flex-1"></span>
          <button type="button" :class="QUIET" @click="close">{{ t('common.close') }}</button>
          <router-link to="/models#ace-music" :class="FILL" @click="close">{{ t('aceMusic.change.openModels') }}</router-link>
        </div>
        <div v-else-if="store.view === 'prepare'" :class="FOOT">
          <template v-if="store.preparing">
            <span class="flex-1"></span>
            <!-- once the engine listens it cannot be stopped: no button that would do nothing -->
            <button v-if="prep?.status !== 'encoding'" type="button" :class="QUIET" @click="store.cancelPrepare()">{{ t('aceMusic.change.stop') }}</button>
            <button type="button" :class="FILL" @click="store.view = 'edit'">{{ t('aceMusic.change.prep.choose') }}</button>
          </template>
          <template v-else>
            <span class="min-w-0 grow basis-full sm:basis-0" :class="HINT">{{ tooLong ? '' : t('aceMusic.change.prep.skipHint') }}</span>
            <button type="button" :class="QUIET" @click="close">{{ t('aceMusic.change.cancel') }}</button>
            <template v-if="!tooLong">
              <button type="button" :class="SECOND" @click="store.view = 'edit'">{{ t('aceMusic.change.prep.skip') }}</button>
              <button type="button" :class="FILL" @click="store.prepare()">{{ t('aceMusic.change.prep.go') }}</button>
            </template>
          </template>
        </div>
        <div v-else-if="store.view === 'making'" :class="FOOT">
          <button type="button" :class="QUIET" class="-ms-3" @click="store.stopMaking()">{{ t('aceMusic.change.stop') }}</button>
          <span class="flex-1"></span>
          <button type="button" :class="SECOND" @click="close">{{ t('aceMusic.change.making.wait') }}</button>
        </div>
        <div v-else-if="store.view === 'compare'" :class="FOOT">
          <button v-if="!store.loading" type="button" :class="[QUIET, armed ? '!text-status-failed' : '']" class="-ms-3" @click="removeNew" @blur="disarm">{{ t(armed ? 'aceMusic.change.compare.removeAsk' : 'aceMusic.change.compare.remove') }}</button>
          <span class="flex-1"></span>
          <button v-if="store.source || store.original" type="button" :class="SECOND" @click="store.again()">{{ t('aceMusic.change.compare.again') }}</button>
          <button type="button" :class="FILL" @click="close">{{ t('aceMusic.change.compare.done') }}</button>
        </div>
        <div v-else :class="FOOT">
          <span class="min-w-0 grow basis-full sm:basis-0" :class="HINT">{{ t('aceMusic.change.newTake') }}</span>
          <button type="button" :class="QUIET" @click="close">{{ t('aceMusic.change.cancel') }}</button>
          <button type="button" :class="FILL" :disabled="!editable || store.sending || !!store.problem || !length" @click="stop(); store.submit()">{{ mainLabel }}</button>
        </div>
      </div>
    </div>
  </Teleport>
</template>
