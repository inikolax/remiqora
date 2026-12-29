<script setup lang="ts">
import { computed, onMounted, ref, useId, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { trackAudioUrl } from '../../api/tracks'
import type { LyricsLine } from '../../api/aceMusicStudio'
import { formatClock } from '../../composables/formatCreated'
import { useClipAudio } from '../../composables/useClipAudio'
import { useStudioJob } from '../../composables/useStudioJob'
import { useDownloadDialogStore } from '../../stores/downloadDialog'
import { useSongChangeStore } from '../../stores/songChange'
import type { ChangeSong } from '../../stores/songChange'
import { useStudioStore } from '../../stores/studio'
import { MAX_TRACK_S, heardIn, isBad, languageCode, linePlace, linesWith, wordCounts, wordsLanguage, wordsVerdict } from '../../utils/studio'
import { tagText } from '../../utils/songChange'
import ChangeSeg from '../../views/ace-music/ChangeSeg.vue'
import JobSteps from './JobSteps.vue'
import StudioTrouble from './StudioTrouble.vue'
import PauseIcon from './icons/PauseIcon.vue'
import PlayIcon from './icons/PlayIcon.vue'

/**
 * The words of a finished take, line by line: which are hard to hear, when each is sung, and a way to sing one again
 * («Change the song», with the place and the lines marked). Under a take's row, on the library's text tab and after a
 * change of the voice. The check may mishear, so nothing here says that a line is sung wrong.
 * `auto`: checked right away when it was not yet; `again`: checked once more even if it was.
 */
const props = defineProps<{ song: ChangeSong; auto?: boolean; again?: boolean }>()
const emit = defineEmits<{ close: []; leave: [] }>()
const { t, locale } = useI18n()
const store = useStudioStore()
const change = useSongChangeStore()
const downloads = useDownloadDialogStore()
const { clip, toggle, stop: silence } = useClipAudio()
const uid = useId()

const SMALL = 'qwen3-asr-small'
const smaller = ref(false)
const { task, going, failed, stopped, block, need, toModels, size, sizeText, busy, run, stop } = useStudioJob('words', () => props.song.trackId, () => (smaller.value ? SMALL : null))
const small = computed(() => (smaller.value || !need.value.some((m) => m.kind === 'asr') ? undefined : store.info?.models.find((m) => m.id === SMALL && !m.installed)))

const words = computed(() => store.words[props.song.trackId] ?? null)
const languages = computed(() => store.info?.languages ?? {})
/** Chosen by hand here; else what the take was made with, or what its lyrics are written in. */
const chosen = ref<string | null>(null)
const expected = computed(() => chosen.value ?? (task.value?.request as { language?: string } | null)?.language ?? wordsLanguage(props.song.params, props.song.lyrics, languages.value))
const verdict = computed(() => (words.value ? wordsVerdict(words.value, expected.value, languages.value) : null))
const count = computed(() => (words.value ? wordCounts(words.value) : { bad: 0, total: 0 }))
const tooLong = computed(() => (props.song.durationSec ?? 0) > MAX_TRACK_S)

const loading = ref(true)
onMounted(async () => {
  await Promise.all([store.loadInfo(), store.loadWords(props.song.trackId).catch(() => undefined)])
  loading.value = false
  if (going.value || block.value || tooLong.value || busy.value || need.value.length) return
  if (props.again || (props.auto && !words.value)) check(!!props.again)
})
function check(force = false): void {
  silence()
  const language = expected.value
  void run({ track_id: props.song.trackId, ...(language ? { language } : {}), ...(force ? { force: true } : {}) })
}
/** No result yet, or a new one was asked for and its model is not here. */
const asking = computed(() => !words.value || (props.again && need.value.length > 0))

// ---- the language ----
const names = computed(() => { try { return new Intl.DisplayNames([locale.value], { type: 'language' }) } catch { return null } })
const nameOf = (code: string): string => names.value?.of(code) ?? languages.value[code] ?? code
const heardName = computed(() => {
  const said = words.value?.language
  if (!said) return ''
  const code = languageCode(said, languages.value)
  return code ? nameOf(code) : said
})
const langOpen = ref(false)
const langs = computed(() => Object.keys(languages.value).map((code) => ({ code, name: nameOf(code) })).sort((a, b) => a.name.localeCompare(b.name, locale.value)))
const pickedLang = ref('')
watch([verdict, expected, langOpen], () => { pickedLang.value = expected.value ?? languageCode(words.value?.language, languages.value) ?? '' }, { immediate: true })
function checkIn(): void {
  if (!pickedLang.value) return
  chosen.value = pickedLang.value
  langOpen.value = false
  check(true)
}

// ---- the lines ----
const view = ref<'bad' | 'all'>('bad')
const lines = computed(() => words.value?.lyrics?.lines ?? [])
const shown = computed(() => lines.value.filter((l) => (view.value === 'all' || verdict.value === 'clear' ? l.state !== 'tag' || !!l.text.trim() : isBad(l))))
const src = computed(() => trackAudioUrl(props.song.trackId))
const keyOf = (n: number | string): string => `words-${props.song.trackId}-${n}`
const timeOf = (l: LyricsLine): string => (l.start == null ? '' : `${l.state === 'partial' || l.state === 'matched' ? '' : '~'}${formatClock(Math.floor(l.start))}`)
function noteOf(l: LyricsLine): string {
  if (l.state === 'estimated') return t('words.estimated')
  if (l.state === 'missing') return t('words.missing')
  if (l.state !== 'partial') return ''
  const heard = words.value ? heardIn(words.value, l) : ''
  return heard ? t('words.heardAs', { heard }) : t('words.partial')
}
function hear(key: number | string, start: number | null, end: number | null): void {
  if (start != null) toggle(keyOf(key), src.value, Math.max(0, start - 0.15), end)
}
/** The line, with its neighbours when they are hard to hear too, marked in «Change the song». */
function singAgain(l: LyricsLine): void {
  silence()
  const part = linesWith(lines.value, l.line)
  const place = linePlace(lines.value, part, props.song.durationSec)
  const loose = lines.value.some((x) => x.line >= part[0] && x.line <= part[1] && (x.state === 'partial' || x.state === 'estimated' || x.state === 'missing'))
  const song = props.song
  emit('close')
  emit('leave')
  void change.openFor(song, { action: 'replace', lines: part, from: place?.from, to: place?.to, marked: !place ? 'lines' : place.shifted ? 'shifted' : loose ? 'loose' : 'place' })
}

const copied = ref(false)
async function copyHeard(): Promise<void> {
  try {
    await navigator.clipboard.writeText((words.value?.heard ?? []).map((l) => l.text).join('\n'))
    copied.value = true
    setTimeout(() => { copied.value = false }, 1800)
  } catch { /* no clipboard here (an insecure page) */ }
}
function saveTimed(): void {
  const s = props.song
  downloads.open([{ id: s.trackId, title: s.n != null ? t('create.takeTitle', { title: s.name, n: s.n }) : s.name, origin: s.origin, durationSec: s.durationSec }], { what: 'words' })
}

const HINT = 'text-[12.5px] leading-normal text-text-dim'
const LINK = 'rounded text-[12.5px] text-accent1-text underline-offset-2 hover:underline focus-visible:outline-2 focus-visible:outline-accent1'
const QUIET = 'inline-flex h-8 items-center justify-center gap-1.5 rounded-lg px-3 text-[13px] text-text-dim hover:bg-panel hover:text-text focus-visible:outline-2 focus-visible:outline-accent1'
const SECOND = 'inline-flex h-8 shrink-0 items-center justify-center rounded-lg border border-border px-3 text-[13px] text-text hover:bg-panel focus-visible:outline-2 focus-visible:outline-accent1 disabled:opacity-45'
const FILL = 'inline-flex h-8 items-center justify-center rounded-lg bg-accent1-strong px-3.5 text-[13px] font-semibold text-white hover:bg-accent1-strong/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent1 disabled:opacity-45'
const WARN = 'rounded-lg bg-status-queued/10 px-3 py-2 text-[13px] leading-normal text-text'
</script>

<template>
  <section class="rounded-lg border border-border bg-panel-2 px-3.5 py-3" :aria-label="t('words.title')">
    <p v-if="loading && !going" class="text-[13px] text-text-dim">{{ t('common.loading') }}</p>

    <!-- ===== on its way ===== -->
    <template v-else-if="going && task">
      <JobSteps :task="task" />
      <div class="mt-2 flex flex-wrap items-center gap-2">
        <span class="min-w-0 flex-1" :class="HINT">{{ task.status === 'downloading' ? t('studio.keeps') : t('words.usually') }}</span>
        <button type="button" :class="QUIET" @click="stop">{{ t('aceMusic.change.stop') }}</button>
      </div>
    </template>

    <template v-else-if="block || tooLong">
      <p class="text-[13px] leading-normal text-text">{{ block ? t(block === 'engine_too_old' ? 'words.tooOld' : `studio.block.${block}`) : t('studio.trouble.tooLong') }}
        <router-link v-if="block" to="/models#ace-music" :class="LINK" @click="emit('leave')">{{ t('aceMusic.singer.openModels') }}</router-link></p>
    </template>

    <template v-else>
      <StudioTrouble v-if="failed" class="mb-2.5" :task="failed" :text="t('words.failed')" />
      <p v-else-if="stopped" class="mb-2.5 text-[13px] text-text" role="status">{{ t('studio.stopped') }}</p>
      <p v-if="busy" class="mb-2.5" :class="WARN" role="status">{{ t(busy === 'busyTake' ? 'words.busyTake' : 'studio.trouble.busyOther') }}</p>

      <!-- ===== not checked yet ===== -->
      <template v-if="asking">
        <template v-if="need.length">
          <p class="text-[13px] font-semibold text-text">{{ t('words.needModel') }}</p>
          <ul>
            <li v-for="m in need" :key="m.id" class="flex justify-between gap-4 border-b border-border py-2 text-[13px] text-text"><span>{{ t(`studio.model.${m.kind}`) }}</span><small class="shrink-0 text-text-dim">{{ sizeText(m.bytes) }}</small></li>
          </ul>
          <div class="mt-2.5 flex flex-wrap items-center gap-2">
            <button v-if="small" type="button" :class="LINK" @click="smaller = true">{{ t('words.smaller', { size: sizeText(small.bytes) }) }}</button>
            <button v-else-if="smaller" type="button" :class="LINK" @click="smaller = false">{{ t('words.better') }}</button>
            <span class="flex-1"></span>
            <button type="button" :class="QUIET" @click="emit('close')">{{ t('words.notNow') }}</button>
            <router-link v-if="toModels" to="/models#ace-music" :class="FILL" @click="emit('leave')">{{ t('aceMusic.singer.openModels') }}</router-link>
            <button v-else type="button" :class="FILL" :disabled="!!busy" @click="check(again)">{{ t('words.goDownload', { size }) }}</button>
          </div>
        </template>
        <div v-else class="flex flex-wrap items-center gap-2">
          <span class="min-w-0 flex-1" :class="HINT">{{ t('words.what') }}</span>
          <button type="button" :class="SECOND" :disabled="!!busy" @click="check(false)">{{ t(failed ? 'studio.again' : 'words.check') }}</button>
        </div>
      </template>

      <!-- ===== what was heard ===== -->
      <template v-else-if="words">
        <p v-if="verdict === 'silent'" class="text-[13px] text-text">{{ t('words.silent') }}</p>
        <template v-else-if="verdict === 'language'">
          <p class="mb-2.5" :class="WARN">{{ t('words.wrongLanguage', { heard: heardName }) }}</p>
        </template>
        <template v-else-if="verdict === 'other'">
          <p class="mb-2.5" :class="WARN">{{ t(words.lyrics ? 'words.other' : 'words.noLyrics') }}</p>
          <p class="mb-1 text-[13px] font-semibold text-text">{{ t('words.whatHeard') }}</p>
          <ul class="mb-2 max-h-72 overflow-y-auto">
            <li v-for="(h, i) in words.heard" :key="i" class="flex items-center gap-2.5 py-1 text-[13.5px]">
              <button type="button" class="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-border text-text hover:border-accent1 focus-visible:outline-2 focus-visible:outline-accent1" :title="t(clip.key === keyOf(`h${i}`) ? 'aceMusic.singer.stopClip' : 'aceMusic.singer.play')" :aria-label="`${t(clip.key === keyOf(`h${i}`) ? 'aceMusic.singer.stopClip' : 'aceMusic.singer.play')}: ${h.text}`" @click="hear(`h${i}`, h.start, h.end)"><PauseIcon v-if="clip.key === keyOf(`h${i}`)" class="h-3.5 w-3.5" /><PlayIcon v-else class="ms-0.5 h-3.5 w-3.5" /></button>
              <span class="w-10 shrink-0 text-[12.5px] tabular-nums text-text-dim">{{ formatClock(Math.floor(h.start)) }}</span>
              <span class="min-w-0 text-text" dir="auto">{{ h.text }}</span>
            </li>
          </ul>
          <button type="button" :class="SECOND" @click="copyHeard">{{ t(copied ? 'create.peek.copied' : 'words.copyHeard') }}</button>
        </template>
        <template v-else>
          <div class="mb-2 flex flex-wrap items-center gap-2">
            <b class="text-[13.5px] font-semibold text-text">{{ verdict === 'bad' ? t('words.bad', { n: count.bad }, count.bad) : t('words.allClear', { n: count.total }, count.total) }}</b>
            <span class="flex-1"></span>
            <ChangeSeg v-if="verdict === 'bad'" v-model="view" :label="t('words.which')" :items="[{ value: 'bad', label: t('words.onlyBad') }, { value: 'all', label: t('words.allLines') }]" />
          </div>
          <ul class="max-h-[min(24rem,50vh)] overflow-y-auto">
            <li v-for="l in shown" :key="l.line" :class="l.state === 'tag' ? 'pb-0.5 pt-2.5 text-xs font-medium text-text-dim' : 'flex items-center gap-2.5 py-1 text-[13.5px]'">
              <template v-if="l.state === 'tag'">{{ tagText(l.text) }}</template>
              <template v-else>
                <button
                  type="button" class="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-border text-text hover:border-accent1 focus-visible:outline-2 focus-visible:outline-accent1 disabled:opacity-40" :disabled="l.start == null"
                  :title="t(clip.key === keyOf(l.line) ? 'aceMusic.singer.stopClip' : 'aceMusic.singer.play')" :aria-label="`${t(clip.key === keyOf(l.line) ? 'aceMusic.singer.stopClip' : 'aceMusic.singer.play')}: ${l.text}`" @click="hear(l.line, l.start, l.end)"
                ><PauseIcon v-if="clip.key === keyOf(l.line)" class="h-3.5 w-3.5" /><PlayIcon v-else class="ms-0.5 h-3.5 w-3.5" /></button>
                <span class="w-10 shrink-0 text-[12.5px] tabular-nums text-text-dim">{{ timeOf(l) }}</span>
                <span class="min-w-0 flex-1 text-text"><span dir="auto">{{ l.text }}</span><small v-if="noteOf(l)" class="block text-[12.5px] text-status-queued">{{ noteOf(l) }}</small></span>
                <button v-if="isBad(l)" type="button" :class="SECOND" class="!h-7 !px-2.5 !text-[12.5px]" :aria-label="`${t('words.singAgain')}: ${l.text}`" @click="singAgain(l)">{{ t('words.singAgain') }}</button>
              </template>
            </li>
          </ul>
          <p v-if="verdict === 'bad'" class="mt-2" :class="HINT">{{ t('words.mayMishear') }}</p>
        </template>

        <!-- the language heard, and another one -->
        <div v-if="langOpen || verdict === 'language'" class="mt-2 flex flex-wrap items-center gap-2 text-[13px] text-text">
          <label :for="`${uid}-lang`">{{ t('words.language') }}</label>
          <select :id="`${uid}-lang`" v-model="pickedLang" class="h-8 min-w-0 rounded-lg border border-border bg-panel px-2 text-[13px] text-text focus-visible:outline-2 focus-visible:outline-accent1">
            <option v-for="x in langs" :key="x.code" :value="x.code">{{ x.name }}</option>
          </select>
          <button type="button" :class="FILL" :disabled="!pickedLang || !!busy || need.length > 0" @click="checkIn">{{ t('words.checkAgain') }}</button>
        </div>
        <p v-if="verdict !== 'language'" class="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1" :class="HINT">
          <span v-if="heardName">{{ t('words.heardLanguage', { language: heardName }) }}</span>
          <button v-if="langs.length && !langOpen" type="button" :class="LINK" @click="langOpen = true">{{ t('words.anotherLanguage') }}</button>
          <button v-if="verdict !== 'silent'" type="button" :class="LINK" @click="saveTimed">{{ t('words.saveTimed') }}</button>
        </p>
      </template>
    </template>
  </section>
</template>
