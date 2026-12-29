<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { ApiError } from '../../api/http'
import { listTracks } from '../../api/tracks'
import type { StudioKind, TrackSplit } from '../../api/aceMusicStudio'
import { checkExport, recipeUrl, songFileUrl, wordsFileUrl } from '../../api/trackFiles'
import { useStudioJob } from '../../composables/useStudioJob'
import { artistForFile, downloadFormat, downloadFormats, linkDownload, saveFile, setDownloadFormat } from '../../composables/useTrackDownload'
import { useDownloadDialogStore } from '../../stores/downloadDialog'
import type { DownloadTrack, DownloadWhat } from '../../stores/downloadDialog'
import { useFeaturesStore } from '../../stores/features'
import { useSettingsStore } from '../../stores/settings'
import { useStudioStore } from '../../stores/studio'
import JobSteps from './JobSteps.vue'
import StudioTrouble from './StudioTrouble.vue'
import { downloadFileName, safeFileBase } from '../../utils/downloadName'
import { ARCHIVE_MAX, ARCHIVE_PARTS, FORMAT_LABEL, archiveUrl, missingFormats, problemLines, sizeGuess, withParts } from '../../utils/downloads'
import type { DownloadFormat, ExportCheck } from '../../utils/downloads'
import { ERROR, FIELD, FILL, HINT, RADIO, SECOND, WARN } from './windowButtons'
import WindowShell from './WindowShell.vue'

/**
 * Everything a song can be saved as (the song, its voice, its music, its words with times, its settings), and several
 * songs as one archive. A voice not separated yet and words not checked yet are made first, by ACE Music; the file then
 * comes by itself, with the window closed too. The format is the one all Download buttons use.
 */
const { t, locale } = useI18n()
const store = useDownloadDialogStore()
const features = useFeaturesStore()
const settings = useSettingsStore()
const studio = useStudioStore()

const song = computed(() => (store.tracks.length === 1 ? store.tracks[0] : null))
const total = computed(() => store.tracks.length)

// ---- what there is ----
const ownStems = ref<string[]>([])
/** How many of several songs have the voice and the music apart. */
const withStems = ref(0)

const splitWith = (id: number | undefined, part: string): TrackSplit | undefined => (id == null ? undefined : studio.splits[id]?.find((s) => s.stems[part]))
const has = computed<Record<DownloadWhat, boolean>>(() => ({
  song: true,
  vocals: ownStems.value.includes('vocals') || !!splitWith(song.value?.id, 'vocals'),
  instrumental: ['drums', 'bass', 'other'].every((x) => ownStems.value.includes(x)) || !!splitWith(song.value?.id, 'instrumental'),
  words: !!song.value && !!studio.words[song.value.id],
  // an upload and an Editor's track were not made by settings
  recipe: !!song.value && !['upload', 'editor'].includes(song.value.origin),
}))
const ALL: DownloadWhat[] = ['song', 'vocals', 'instrumental', 'words', 'recipe']
const what = ref<DownloadWhat>('song')

// ---- what is made first: the voice apart from the music, or the times of the words ----
/** Takes the voice out and leaves the rest as one part. */
const SPLIT_MODEL = 'mel-roformer'
const split = useStudioJob('split', () => song.value?.id, () => SPLIT_MODEL)
const words = useStudioJob('words', () => song.value?.id)
const kindOf = (w: DownloadWhat): StudioKind | null => (w === 'words' ? 'words' : w === 'vocals' || w === 'instrumental' ? 'split' : null)
const jobOf = (w: DownloadWhat) => (w === 'words' ? words : split)
/** What is there, and what can be made here. */
const rows = computed(() => ALL.filter((w) => has.value[w] || (kindOf(w) && !jobOf(w).block.value)))
/** The tool for the chosen row, when the row has to be made first; its state is read through these. */
const tool = computed(() => (song.value && kindOf(what.value) && !has.value[what.value] ? jobOf(what.value) : null))
const making = computed(() => (tool.value?.going.value ? tool.value.task.value : null))
const failed = computed(() => tool.value?.failed.value ?? null)
const busy = computed(() => tool.value?.busy.value ?? null)
const toModels = computed(() => !!tool.value?.toModels.value)
const needSize = computed(() => (tool.value?.need.value.length && !toModels.value ? tool.value.size.value : ''))
const sub = (w: DownloadWhat): string => (kindOf(w) && !has.value[w] ? t(`downloadDialog.${w}Make`) : w === 'vocals' ? '' : t(`downloadDialog.${w}Sub`))

// ---- the choices ----
const wordsFor = ref<'lrc' | 'srt'>('lrc')
const album = ref(false)
const albumName = ref('')
const stems = ref(false)
const picksFormat = computed(() => !song.value || !['words', 'recipe'].includes(what.value))
const lacking = computed(() => missingFormats(features.features.export_formats).map((f) => FORMAT_LABEL[f]).join(', '))
const num = (v: number): string => new Intl.NumberFormat(locale.value, { maximumFractionDigits: 1 }).format(v)
function about(f: DownloadFormat): string {
  const text = t(`downloadDialog.about.${f}`)
  const all = store.tracks.map((x) => x.durationSec)
  const size = all.every((x) => !!x) ? sizeGuess(f, all.reduce<number>((s, x) => s + (x ?? 0), 0)) : null
  return size ? t(size.rough ? 'downloadDialog.sizeRough' : 'downloadDialog.size', { about: text, mb: num(size.mb) }) : text
}

// ---- the work ----
type Stage = 'choose' | 'working' | 'started'
const stage = ref<Stage>('choose')
const error = ref('')
/** What the backend says of the archive before it is made; null when it cannot say. */
const checked = ref<ExportCheck | null>(null)
const inFile = computed(() => checked.value?.ok.length ?? total.value)
const problems = computed(() => problemLines(checked.value?.problems ?? []))
let stopper: AbortController | null = null

watch(() => store.turn, async (turn) => {
  stopper?.abort()
  stage.value = 'choose'
  error.value = ''
  checked.value = null
  album.value = false
  albumName.value = ''
  stems.value = false
  ownStems.value = []
  withStems.value = 0
  what.value = 'song'
  const ids = store.tracks.map((x) => x.id)
  // mounted with the page, before anybody opens it
  if (!ids.length) return
  void features.refresh()
  const one = song.value
  // what cannot be read is not offered; the song itself always is
  const [all, parts] = await Promise.all([
    one ? listTracks().catch(() => []) : [],
    !one && ids.length <= ARCHIVE_MAX ? checkExport(ids, downloadFormat.value, ARCHIVE_PARTS).catch(() => null) : null,
    one ? studio.loadSplits(one.id) : undefined,
    one ? studio.loadWords(one.id) : undefined,
    one ? studio.loadInfo() : undefined,
  ])
  if (turn !== store.turn) return
  withStems.value = parts ? withParts(parts).length : 0
  ownStems.value = Object.keys(all.find((x) => x.id === one?.id)?.stems ?? {})
  if (rows.value.includes(store.what)) what.value = store.what
}, { immediate: true })

function say(e: unknown): string {
  if (e instanceof ApiError) {
    if (e.status === 404 || e.status === 410) return t('downloadDialog.gone')
    if (e.status === 409 && what.value === 'words') return t('downloadDialog.noTimes')
    if (e.status === 503) return t('downloadDialog.cantConvert', { format: FORMAT_LABEL[downloadFormat.value] })
    return t('downloadDialog.failed')
  }
  return t(e instanceof TypeError ? 'downloadDialog.noServer' : 'downloadDialog.failed')
}

/** A file as it was asked for: it is saved so even when the window is at something else by then. */
interface Order { track: DownloadTrack; kind: DownloadWhat; format: DownloadFormat; words: 'lrc' | 'srt' }
const orderNow = (track: DownloadTrack): Order => ({ track, kind: what.value, format: downloadFormat.value, words: wordsFor.value })

async function saveOne({ track: x, kind, format, words: ext }: Order, signal: AbortSignal): Promise<void> {
  if (kind === 'recipe') return saveFile(recipeUrl(x.id), downloadFileName(x.title, 'remiqora.json'), signal)
  if (kind === 'words') return saveFile(wordsFileUrl(x.id, ext), downloadFileName(x.title, ext), signal)
  const artist = await artistForFile()
  if (signal.aborted) return
  if (kind === 'song') return saveFile(songFileUrl(x.id, format), downloadFileName(x.title, format, artist), signal)
  const name = `${x.title} (${t(`downloadDialog.${kind}`)})`
  return saveFile(songFileUrl(x.id, format, kind), downloadFileName(name, format, artist), signal)
}

async function go(): Promise<void> {
  if (stage.value === 'working' || (!song.value && total.value > ARCHIVE_MAX)) return
  const turn = store.turn
  const mine = new AbortController()
  stopper = mine
  error.value = ''
  stage.value = 'working'
  try {
    if (song.value) {
      await saveOne(orderNow(song.value), mine.signal)
      if (mine.signal.aborted || turn !== store.turn) return
      store.close()
      stage.value = 'choose'
      return
    }
    await artistForFile()
    const ids = store.tracks.map((x) => x.id)
    const format = downloadFormat.value
    const parts = stems.value ? ARCHIVE_PARTS : []
    const said = await checkExport(ids, format, parts)
    if (mine.signal.aborted || turn !== store.turn) return
    checked.value = said
    const going = said?.ok ?? ids
    // the browser takes the archive itself: it can be larger than the page's memory
    if (going.length) linkDownload(archiveUrl(going, format, { stems: parts, album: album.value ? albumName.value : '' }))
    stage.value = 'started'
  } catch (e) {
    if (mine.signal.aborted || turn !== store.turn) return
    error.value = say(e)
    stage.value = 'choose'
  }
}
function stop(): void {
  stopper?.abort()
  stage.value = 'choose'
}

// ---- made first, then saved by itself ----
const waiting = ref<Order | null>(null)
function make(): void {
  const track = song.value
  const job = tool.value
  if (!track || !job || busy.value) return
  error.value = ''
  waiting.value = orderNow(track)
  void job.run(what.value === 'words' ? { track_id: track.id } : { track_id: track.id, model: SPLIT_MODEL })
}
function stopMaking(): void {
  waiting.value = null
  void tool.value?.stop()
}
/** How the work the file waits for stands: still going, over with what was wanted, or over without it. */
const awaited = computed<'going' | 'there' | 'not' | null>(() => {
  const w = waiting.value
  const kind = w && kindOf(w.kind)
  if (!w || !kind) return null
  if (kind === 'words' ? studio.words[w.track.id] : splitWith(w.track.id, w.kind)) return 'there'
  // (done, and what it made is still being read)
  return studio.going(kind, w.track.id) || studio.taskOf(kind, w.track.id)?.status === 'ready' ? 'going' : 'not'
})
watch(awaited, async (now) => {
  const order = waiting.value
  if (!order || now === 'going' || now === null) return
  waiting.value = null
  if (now === 'not') return
  const here = (): boolean => store.isOpen && song.value?.id === order.track.id
  if (here()) stage.value = 'working'
  try {
    await saveOne(order, new AbortController().signal)
    if (here()) store.close()
  } catch (e) {
    if (here()) error.value = say(e)
  } finally {
    stage.value = 'choose'
  }
})
watch(album, (on) => { if (on && !albumName.value) albumName.value = safeFileBase(store.tracks[0]?.title ?? '', '') })

const mainLabel = computed(() => {
  if (!song.value) return t('downloadDialog.getZip')
  if (tool.value) return failed.value ? t('downloadDialog.again') : t(what.value === 'words' ? 'downloadDialog.wordsFirst' : 'downloadDialog.splitFirst')
  if (what.value === 'words') return t('downloadDialog.getWords')
  if (what.value === 'recipe') return t('downloadDialog.getRecipe')
  return t('downloadDialog.download', { format: FORMAT_LABEL[downloadFormat.value] })
})

</script>

<template>
  <!-- the question for the artist's name is a window of its own: this one makes room for it -->
  <WindowShell
    v-if="store.isOpen" :aside="settings.dialogOpen" :view="`${stage} ${!!making}`"
    :title="song ? t('downloadDialog.title', { title: song.title }) : t('downloadDialog.many', { n: total }, total)" @close="store.close()"
  >
    <p v-if="error" :class="ERROR" role="alert">{{ error }}</p>

    <div v-if="stage === 'working'" class="flex items-center gap-3 py-4" role="status">
      <span class="h-4 w-4 shrink-0 animate-spin rounded-full border-2 border-accent1 border-t-transparent motion-reduce:animate-none" aria-hidden="true"></span>
      <span>
        <span class="block text-[13.5px] text-text">{{ t(song ? 'downloadDialog.saving' : 'downloadDialog.collecting') }}</span>
        <span class="block" :class="HINT">{{ t(song ? 'downloadDialog.byItself' : 'downloadDialog.collectingSub') }}</span>
      </span>
    </div>

    <div v-else-if="making" class="space-y-3">
      <JobSteps :task="making" />
      <p v-if="waiting" :class="HINT">{{ t('downloadDialog.byItself') }}</p>
    </div>

    <div v-else-if="stage === 'started'" class="space-y-3" role="status">
      <p v-if="inFile < total" class="text-[13.5px] text-text">{{ inFile ? t('downloadDialog.partly', { n: inFile, total }, inFile) : t('downloadDialog.none') }}</p>
      <ul v-if="problems.length" class="space-y-1" :class="WARN">
        <li v-for="(p, i) in problems" :key="i" class="break-words">{{ p.title || t('create.untitled') }}: {{ t(`downloadDialog.reasons.${p.key}`) }}</li>
      </ul>
      <p v-if="inFile" class="text-[13.5px] text-text">{{ t('downloadDialog.started') }}</p>
      <p v-if="!checked" :class="HINT">{{ t('downloadDialog.unsure') }}</p>
    </div>

    <template v-else>
      <p v-if="busy" :class="WARN" role="status">{{ t(`studio.trouble.${busy}`) }}</p>
      <StudioTrouble v-else-if="failed" :task="failed" :text="t('downloadDialog.failed')" />
      <!-- one song: what of it -->
      <fieldset v-if="song">
        <legend class="sr-only">{{ t('downloadDialog.whatLabel') }}</legend>
        <label
          v-for="(w, i) in rows" :key="w" class="flex cursor-pointer items-start gap-3 rounded-lg px-2.5 py-2 hover:bg-panel-2"
          :class="what === w && 'bg-accent1/10'"
        >
          <input v-model="what" type="radio" name="download-what" :value="w" :class="RADIO" :data-autofocus="i === 0 ? '' : undefined" />
          <span class="min-w-0">
            <span class="block text-[13.5px] text-text">{{ t(`downloadDialog.${w}`) }}</span>
            <span v-if="sub(w)" class="block" :class="HINT">{{ sub(w) }}</span>
          </span>
        </label>
      </fieldset>
      <template v-else>
        <p v-if="total > ARCHIVE_MAX" :class="WARN" role="alert">{{ t('downloadDialog.tooMany', { n: ARCHIVE_MAX, count: total }) }}</p>
        <p v-else class="text-[13.5px] text-text">{{ t('downloadDialog.manyLead', { n: total }, total) }}</p>
      </template>

      <label v-if="picksFormat" class="block space-y-1.5">
        <span class="block text-[13px] font-medium text-text">{{ t('downloadDialog.format') }}</span>
        <select :value="downloadFormat" :class="FIELD" :data-autofocus="song ? undefined : ''" @change="setDownloadFormat(($event.target as HTMLSelectElement).value as DownloadFormat)">
          <option v-for="f in downloadFormats" :key="f" :value="f">{{ FORMAT_LABEL[f] }}</option>
        </select>
        <span class="block" :class="HINT">{{ about(downloadFormat) }}</span>
        <span v-if="lacking" class="block" :class="HINT">{{ t('downloadDialog.missing', { list: lacking }) }}</span>
      </label>

      <fieldset v-if="song && what === 'words'">
        <legend class="mb-1.5 text-[13px] font-medium text-text">{{ t('downloadDialog.wordsFor') }}</legend>
        <div class="flex flex-wrap gap-x-5 gap-y-1.5 text-[13.5px] text-text">
          <label v-for="f in (['lrc', 'srt'] as const)" :key="f" class="flex cursor-pointer items-start gap-2"><input v-model="wordsFor" type="radio" name="download-words" :value="f" :class="RADIO" />{{ t(`downloadDialog.${f}`) }}</label>
        </div>
      </fieldset>
      <p v-if="needSize" :class="HINT">{{ t('downloadDialog.modelFirst', { size: needSize }) }}</p>
      <p v-if="song && what === 'recipe'" :class="HINT">{{ t('downloadDialog.recipeNote') }}</p>

      <div v-if="!song" class="space-y-3">
        <label class="flex cursor-pointer items-start gap-3">
          <input v-model="album" type="checkbox" :class="RADIO" />
          <span><span class="block text-[13.5px] text-text">{{ t('downloadDialog.album') }}</span><span class="block" :class="HINT">{{ t('downloadDialog.albumSub') }}</span></span>
        </label>
        <label v-if="album" class="block space-y-1.5 ps-7">
          <span class="block text-[13px] font-medium text-text">{{ t('downloadDialog.albumName') }}</span>
          <input v-model="albumName" type="text" maxlength="120" :class="FIELD" />
        </label>
        <label v-if="withStems" class="flex cursor-pointer items-start gap-3">
          <input v-model="stems" type="checkbox" :class="RADIO" />
          <span><span class="block text-[13.5px] text-text">{{ t('downloadDialog.stems') }}</span><span class="block" :class="HINT">{{ t('downloadDialog.stemsSub', { n: withStems, total }) }}</span></span>
        </label>
      </div>
    </template>
    <template #foot>
      <button v-if="stage === 'started'" type="button" :class="FILL" @click="store.close()">{{ t('downloadDialog.done') }}</button>
      <button v-else-if="stage === 'working'" type="button" :class="SECOND" @click="stop">{{ t('downloadDialog.stop') }}</button>
      <button v-else-if="making" type="button" :class="SECOND" @click="stopMaking">{{ t('downloadDialog.stop') }}</button>
      <template v-else>
        <button type="button" :class="SECOND" @click="store.close()">{{ t('downloadDialog.cancel') }}</button>
        <router-link v-if="toModels" to="/models#ace-music" :class="FILL" @click="store.close()">{{ t('aceMusic.singer.openModels') }}</router-link>
        <button v-else type="button" :class="FILL" :disabled="!!busy || (!song && total > ARCHIVE_MAX) || (album && !albumName.trim())" @click="tool ? make() : go()">{{ mainLabel }}</button>
      </template>
    </template>
  </WindowShell>
</template>
