<script setup lang="ts">
// Songs made online with the user's own ACE Music API key. The warning over the form stays for as long as the page is
// open, the button says the songs are paid for, and nothing that may cost money happens without a press: a song is
// ordered once, a lost order is asked about again only by the user.
import { computed, onMounted, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import type { OnlineJob } from '../../api/onlineMusic'
import { trackAudioUrl } from '../../api/tracks'
import { formatCreated } from '../../composables/formatCreated'
import { useFormDraft } from '../../composables/useFormDraft'
import { useOnlineMusicStore } from '../../stores/onlineMusic'
import { usePlayerStore } from '../../stores/player'
import { ONLINE_SERVICE, billedKey, canStopOnline, forgetAsks, isOnlineActive, onlineOrder, onlineProblem, onlineTrouble, resumeAsks } from '../../utils/onlineMusic'
import type { OnlineForm, OnlineProblem } from '../../utils/onlineMusic'
import PlayIcon from '../../components/shared/icons/PlayIcon.vue'
import PauseIcon from '../../components/shared/icons/PauseIcon.vue'

const { t } = useI18n()
const store = useOnlineMusicStore()
const player = usePlayerStore()
const service = { service: ONLINE_SERVICE }
const info = computed(() => store.info)
onMounted(() => store.load())

// ---- the form; the texts survive a reload, the number of songs does not: more than one is always a fresh choice ----
const model = ref('')
const style = ref('')
const lyrics = ref('')
const instrumental = ref(false)
const auto = ref(true)
const duration = ref(180)
const title = ref('')
const count = ref(1)
useFormDraft('online_music', { model, style, lyrics, instrumental, auto, duration, title })
const chosenModel = computed({
  get: () => (info.value?.models.some((m) => m.id === model.value) ? model.value : info.value?.models[0]?.id ?? ''),
  set: (v: string) => { model.value = v },
})
const form = computed<OnlineForm>(() => ({ model: chosenModel.value, style: style.value, lyrics: lyrics.value, instrumental: instrumental.value, auto: auto.value, duration: Number(duration.value), title: title.value, count: count.value }))
const problem = ref<OnlineProblem | null>(null)
const FIELD_OF: Record<OnlineProblem, string> = { style: 'online-style', styleLong: 'online-style', lyrics: 'online-lyrics', length: 'online-duration' }
async function send(): Promise<void> {
  if (!info.value || store.sending) return
  problem.value = onlineProblem(form.value, info.value)
  if (problem.value) { document.getElementById(FIELD_OF[problem.value])?.focus(); return }
  if (await store.order(onlineOrder(form.value, info.value))) count.value = 1
}

// ---- the ordered songs ----
const SHOWN = 20
const jobs = computed(() => store.jobs.slice(0, SHOWN))
/** The question open under a song: about asking again, or about taking it off the list. */
const asking = ref<{ id: string; what: 'resume' | 'forget' } | null>(null)
const asks = (job: OnlineJob, what: 'resume' | 'forget'): boolean => asking.value?.id === job.id && asking.value.what === what
/** One press, one request: a second one waits until the first is answered. */
const acting = ref('')
async function act(job: OnlineJob, what: 'stop' | 'resume' | 'forget'): Promise<void> {
  if (acting.value) return
  acting.value = job.id
  asking.value = null
  try { await store[what](job.id) } finally { acting.value = '' }
}
const press = (job: OnlineJob, what: 'resume' | 'forget'): void => {
  if (what === 'resume' ? resumeAsks(job) : forgetAsks(job)) asking.value = { id: job.id, what }
  else void act(job, what)
}
const modelName = (id: string): string => info.value?.models.find((m) => m.id === id)?.label ?? id
const isPlaying = (job: OnlineJob): boolean => player.playing && player.isCurrent(`track:${job.track_id}`)
function play(job: OnlineJob): void {
  if (job.track_id == null) return
  player.toggle({ key: `track:${job.track_id}`, title: job.title, sub: modelName(job.model), src: trackAudioUrl(job.track_id), durationSec: null, dbId: job.track_id, filename: null })
}

const FIELD = 'w-full min-w-0 rounded-lg border border-border bg-panel-2 px-2.5 py-2 text-sm text-text focus:border-accent1 focus:outline-none'
const LABEL = 'mb-1.5 block text-[13px] font-medium text-text'
const QUIET = 'inline-flex min-h-8 items-center rounded-lg border border-border px-2.5 text-xs text-text-dim hover:border-text-dim hover:text-text disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-accent1'
const SECOND = 'inline-flex min-h-8 items-center rounded-lg border border-accent1/40 px-2.5 text-xs font-medium text-accent1-text hover:bg-accent1/10 disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-accent1'
</script>

<template>
  <div class="space-y-4">
    <section class="rounded-xl border border-border bg-panel" aria-labelledby="online-title">
      <header class="border-b border-border px-4 py-3 sm:px-5"><h1 id="online-title" class="text-base font-semibold text-text">{{ t('onlineMusic.title', service) }}</h1></header>

      <p v-if="!info && store.loadError" class="flex flex-wrap items-center gap-3 p-4 text-sm text-text-dim sm:p-5">{{ t('onlineMusic.unavailable') }}
        <button type="button" :class="QUIET" @click="store.load()">{{ t('onlineMusic.retry') }}</button>
      </p>
      <div v-else-if="info && !store.ready" class="space-y-2 p-4 text-sm sm:p-5">
        <p class="font-medium text-text">{{ t('onlineMusic.offTitle') }}</p>
        <p class="text-text-dim">{{ t('onlineMusic.offText', service) }}</p>
        <router-link :to="{ name: 'models', hash: '#online' }" class="inline-block text-accent1-text hover:underline">{{ t('onlineMusic.toModels') }}</router-link>
      </div>

      <form v-else-if="info" class="space-y-4 p-4 sm:p-5" @submit.prevent="send">
        <!-- no way to close it: it is true of every song sent from here -->
        <p class="rounded-lg bg-status-queued/10 px-3 py-2.5 text-sm leading-relaxed text-text">{{ t('onlineMusic.leaves', service) }}</p>

        <div>
          <label for="online-model" :class="LABEL">{{ t('onlineMusic.model') }}</label>
          <select id="online-model" v-model="chosenModel" :class="FIELD" class="max-w-xs"><option v-for="m in info.models" :key="m.id" :value="m.id">{{ m.label }}</option></select>
        </div>
        <div>
          <label for="online-style" :class="LABEL">{{ t('onlineMusic.style') }}</label>
          <textarea id="online-style" v-model="style" rows="3" :class="FIELD" class="resize-y leading-relaxed" :placeholder="t('onlineMusic.stylePlaceholder')"></textarea>
        </div>
        <div>
          <div class="flex flex-wrap items-baseline justify-between gap-x-3">
            <label for="online-lyrics" :class="LABEL">{{ t('onlineMusic.lyrics') }}</label>
            <label class="mb-1.5 inline-flex items-center gap-2 text-[13px] text-text"><input v-model="instrumental" type="checkbox" class="h-4 w-4 accent-accent1" />{{ t('onlineMusic.instrumental') }}</label>
          </div>
          <textarea v-if="!instrumental" id="online-lyrics" v-model="lyrics" rows="10" :class="FIELD" class="resize-y leading-relaxed" :placeholder="t('onlineMusic.lyricsPlaceholder')"></textarea>
        </div>
        <div>
          <label for="online-song-title" :class="LABEL">{{ t('onlineMusic.songTitle') }}</label>
          <input id="online-song-title" v-model="title" type="text" maxlength="300" :class="FIELD" :placeholder="t('onlineMusic.titlePlaceholder')" />
        </div>
        <fieldset>
          <legend :class="LABEL">{{ t('onlineMusic.length') }}</legend>
          <div class="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-text">
            <label class="inline-flex min-h-9 items-center gap-2"><input v-model="auto" type="radio" name="online-length" :value="true" class="accent-accent1" />{{ t('onlineMusic.lengthAuto') }}</label>
            <label class="inline-flex min-h-9 items-center gap-2"><input v-model="auto" type="radio" name="online-length" :value="false" class="accent-accent1" />{{ t('onlineMusic.lengthOwn') }}</label>
            <span v-if="!auto" class="inline-flex items-center gap-2">
              <input id="online-duration" v-model.number="duration" type="number" :min="info.duration.min" :max="info.duration.max" step="1" :aria-label="t('onlineMusic.lengthOwn')" class="w-24 rounded-lg border border-border bg-panel-2 px-2.5 py-1.5 text-sm tabular-nums text-text focus:border-accent1 focus:outline-none" />
              <span class="text-xs text-text-dim">{{ t('onlineMusic.lengthRange', info.duration) }}</span>
            </span>
          </div>
        </fieldset>

        <div class="space-y-3 border-t border-border pt-4">
          <div class="flex flex-wrap items-center gap-3">
            <span class="text-[13px] font-medium text-text">{{ t('onlineMusic.count') }}</span>
            <div v-roving class="inline-flex overflow-hidden rounded-lg border border-border" role="radiogroup" :aria-label="t('onlineMusic.count')">
              <button v-for="n in info.max_count" :key="n" type="button" role="radio" :aria-checked="count === n" class="h-9 w-10 text-sm tabular-nums" :class="count === n ? 'bg-accent1/20 font-medium text-text' : 'text-text-dim hover:bg-panel-2'" @click="count = n">{{ n }}</button>
            </div>
          </div>
          <p class="text-[13px] leading-relaxed text-text-dim">{{ t('onlineMusic.bill', { n: count }, count) }} {{ t('onlineMusic.noPrice') }}
            <a :href="info.prices_url" target="_blank" rel="noopener" class="text-accent1-text hover:underline">{{ t('onlineMusic.prices') }}</a>
          </p>
          <button type="submit" class="accent-gradient w-full rounded-[10px] px-5 py-2.5 text-sm font-semibold text-white disabled:opacity-50 sm:w-auto" :disabled="store.sending">
            {{ t(store.sending ? 'onlineMusic.sending' : 'onlineMusic.go') }}<span v-if="!store.sending && count > 1" class="ms-1.5 font-normal">× {{ count }}</span>
          </button>
          <p v-if="problem" class="text-[13px] text-status-failed" role="alert">{{ t(`onlineMusic.problem.${problem}`, { ...info.duration, ...(problem === 'styleLong' ? { max: info.max_style } : {}) }) }}</p>
          <p v-if="store.unsure" class="text-[13px] leading-relaxed text-status-queued" role="alert">{{ t('onlineMusic.unsure') }}</p>
        </div>
      </form>
    </section>

    <section v-if="info && (store.ready || jobs.length)" class="rounded-xl border border-border bg-panel" aria-labelledby="online-list">
      <h2 id="online-list" class="px-4 pt-3 text-sm font-semibold text-text sm:px-5">{{ t('onlineMusic.list') }}</h2>
      <div v-if="store.error" class="px-4 pt-2 text-[13px] sm:px-5" role="alert">
        <p class="text-status-failed">{{ t(`onlineMusic.trouble.${onlineTrouble(store.error, store.errorCode)}`) }}</p>
        <details v-if="onlineTrouble(store.error, store.errorCode) === 'other'" class="mt-1 text-xs text-text-dim"><summary class="cursor-pointer">{{ t('onlineMusic.said') }}</summary><p class="mt-1 break-words">{{ store.error }}</p></details>
      </div>
      <p v-if="!jobs.length" class="px-4 pt-1 pb-4 text-[13px] text-text-dim sm:px-5">{{ t('onlineMusic.empty') }}</p>
      <ul v-else class="divide-y divide-border/60 px-4 pb-2 sm:px-5">
        <li v-for="job in jobs" :key="job.id" class="py-3">
          <div class="flex min-w-0 items-start gap-3">
            <button v-if="job.status === 'done' && job.track_id != null" type="button" class="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-border text-text hover:border-text-dim focus-visible:outline-2 focus-visible:outline-accent1" :aria-label="isPlaying(job) ? t('onlineMusic.pause') : t('onlineMusic.play', { title: job.title })" @click="play(job)"><component :is="isPlaying(job) ? PauseIcon : PlayIcon" class="h-3.5 w-3.5" /></button>
            <span v-else class="flex h-9 w-9 shrink-0 items-center justify-center" aria-hidden="true"><span class="h-3.5 w-3.5 rounded-full" :class="isOnlineActive(job.status) ? 'animate-spin border-2 border-accent1/30 border-t-accent1 motion-reduce:animate-none' : 'border border-text-dim/60'"></span></span>
            <div class="min-w-0 flex-1">
              <p class="truncate text-sm font-medium text-text" :title="job.title">{{ job.title }}</p>
              <p class="text-[13px]" :class="job.status === 'failed' ? 'text-status-failed' : job.status === 'unconfirmed' ? 'text-status-queued' : 'text-text'" role="status">{{ t(`onlineMusic.status.${job.status}`, service) }}</p>
              <p class="text-xs text-text-dim">{{ modelName(job.model) }} · {{ formatCreated(job.created * 1000).label }} · {{ t(`onlineMusic.billed.${billedKey(job.billed)}`) }}</p>
              <template v-if="job.error">
                <p class="mt-1 text-[13px] text-text-dim">{{ t(`onlineMusic.trouble.${onlineTrouble(job.error, job.code)}`) }}</p>
                <details v-if="onlineTrouble(job.error, job.code) === 'other'" class="mt-0.5 text-xs text-text-dim"><summary class="cursor-pointer">{{ t('onlineMusic.said') }}</summary><p class="mt-1 break-words">{{ job.error }}</p></details>
              </template>
              <p v-if="job.status === 'unconfirmed' && !job.can_resume" class="mt-1 text-[13px] text-text-dim">{{ t('onlineMusic.tooLate') }}</p>

              <!-- a step that may cost money, or give up a paid song, says so first -->
              <div v-if="asks(job, 'resume') || asks(job, 'forget')" class="mt-2 rounded-lg bg-status-queued/10 px-3 py-2.5 text-[13px] leading-relaxed text-text" role="group">
                <p>{{ t(asks(job, 'resume') ? 'onlineMusic.askText' : job.billed ? 'onlineMusic.forgetPaid' : 'onlineMusic.forgetUnknown') }}</p>
                <div class="mt-2 flex flex-wrap gap-2">
                  <button type="button" :class="SECOND" @click="act(job, asking!.what)">{{ t(asks(job, 'resume') ? 'onlineMusic.askYes' : 'onlineMusic.forgetYes') }}</button>
                  <button type="button" :class="QUIET" @click="asking = null">{{ t('onlineMusic.no') }}</button>
                </div>
              </div>
              <div v-else class="mt-2 flex flex-wrap items-center gap-2 empty:hidden">
                <template v-if="canStopOnline(job.status)">
                  <button type="button" :class="QUIET" :disabled="!!acting" @click="act(job, 'stop')">{{ t('onlineMusic.stop') }}</button>
                  <span class="text-xs text-text-dim">{{ t('onlineMusic.stopHint') }}</span>
                </template>
                <button v-if="job.can_resume && store.ready" type="button" :class="SECOND" :disabled="!!acting" @click="press(job, 'resume')">{{ t(resumeAsks(job) ? 'onlineMusic.ask' : 'onlineMusic.fetch') }}</button>
                <button v-if="!isOnlineActive(job.status)" type="button" :class="QUIET" :disabled="!!acting" @click="press(job, 'forget')">{{ t('onlineMusic.forget') }}</button>
              </div>
            </div>
          </div>
        </li>
      </ul>
    </section>
  </div>
</template>
