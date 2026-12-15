<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, reactive, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { ENGINE_SHORT, useTakes } from '../../composables/useTakes'
import type { Song, Take } from '../../composables/useTakes'
import type { PlayerTrack } from '../../stores/player'
import { formatDayTime } from '../../composables/formatCreated'
import { songName } from '../../utils/trackTitle'
import LibraryIcon from '../../components/shared/icons/LibraryIcon.vue'
import SongBlock from './SongBlock.vue'
import TakeCompare from '../../components/shared/TakeCompare.vue'
import type { CompareTake } from '../../composables/useTakeCompare'

/**
 * The session as songs: a card a song (SongBlock) with its name and style once, its takes under it as short rows,
 * newest first, what is being made on top. The songs by their newest take, as the library orders them. Today by
 * default; the period widens it to the week or to everything, and then the songs fall under the day of their newest
 * take (an older take of one says its own day on its row). The list comes a page of songs at a time; a song with
 * many takes shows its newest few and a row that opens the rest.
 */
const props = defineProps<{ loaded: boolean }>()
const emit = defineEmits<{ reuse: [take: Take]; count: [n: number] }>()
const { t } = useI18n()
const { songs, takes, loadAll } = useTakes()

type Period = 'today' | 'week' | 'all'
const PERIODS: Period[] = ['today', 'week', 'all']
const PERIOD_KEY = 'remiqora_session_period'
const readPeriod = (): Period => { try { const v = localStorage.getItem(PERIOD_KEY) as Period; return PERIODS.includes(v) ? v : 'today' } catch { return 'today' } }
const period = ref<Period>(readPeriod())
watch(period, (p) => { try { localStorage.setItem(PERIOD_KEY, p) } catch { /* private window */ } })

/** Once, for a newcomer: a finished take is already in the Library (nothing to save by hand), and the star puts it in
 *  Favourites. Shows while a saved take is in the list and until its ✕; the ✕ is remembered. */
const SAVED_HINT_KEY = 'remiqora_hint_saved'
const readSavedHint = (): boolean => { try { return localStorage.getItem(SAVED_HINT_KEY) === '1' } catch { return false } }
const savedHintGone = ref(readSavedHint())
const showSavedHint = computed(() => !savedHintGone.value && takes.value.some((x) => x.status === 'done' && x.dbId != null))
function dismissSavedHint(): void {
  savedHintGone.value = true
  try { localStorage.setItem(SAVED_HINT_KEY, '1') } catch { /* private window: gone for this visit */ }
}

function since(p: Period): number {
  if (p === 'all') return 0
  const start = new Date()
  start.setHours(0, 0, 0, 0)
  return p === 'today' ? start.getTime() : start.getTime() - 6 * 86400000
}
/** A take on show and its number inside its song (counted over all its takes, oldest first, so it never changes
 *  with the period). */
interface Row { take: Take; n: number }
/** A song in the period: its takes there (newest first, what is being made on top) and the day it falls under. */
interface Block { song: Song; rows: Row[]; day: string }
const isActive = (x: Take): boolean => x.status === 'queued' || x.status === 'running'
const byNewest = (a: Row, b: Row): number => Number(isActive(b.take)) - Number(isActive(a.take)) || b.take.createdAt - a.take.createdAt || b.take.key.localeCompare(a.take.key)
const inPeriod = computed<Block[]>(() => {
  const from = since(period.value)
  const out: Block[] = []
  for (const song of songs.value) {
    const rows = song.takes.map((take, i) => ({ take, n: i + 1 })).filter((r) => isActive(r.take) || r.take.createdAt >= from)
    if (!rows.length) continue
    rows.sort(byNewest)
    out.push({ song, rows, day: formatDayTime(rows[0].take.createdAt).day })
  }
  return out.sort((a, b) => byNewest(a.rows[0], b.rows[0]))
})
const takesInPeriod = computed(() => inPeriod.value.reduce((n, b) => n + b.rows.length, 0))
// Create's "Session N" button on a phone, where the list sits below the form
watch(takesInPeriod, (n) => emit('count', n), { immediate: true })
const counts = computed(() => Object.fromEntries(PERIODS.map((p) => [p, takes.value.filter((x) => x.createdAt >= since(p)).length])) as Record<Period, number>)

// A long list comes a page of songs at a time. The first page fills the window's height (a 4K screen showed 8 songs
// over a lot of empty black): about 124 px a song card, under the header and the session's own head.
const PAGE = 8
const SONG_PX = 124
const firstPage = (): number => Math.max(PAGE, Math.floor((window.innerHeight - 64 - 80) / SONG_PX))
const shown = ref(firstPage())
watch(period, () => { shown.value = firstPage() })
// a taller window shows more; a lower one never hides songs already in sight
function onResize(): void { shown.value = Math.max(shown.value, firstPage()) }
onMounted(() => window.addEventListener('resize', onResize))
onBeforeUnmount(() => window.removeEventListener('resize', onResize))
/** A song shows its newest takes; the rest open on its "More takes" row (what is being made is always on show). */
const TAKES_SHOWN = 4
const expanded = reactive(new Set<string>())
function toggleMore(key: string): void {
  if (expanded.has(key)) expanded.delete(key)
  else expanded.add(key)
}
const visible = computed(() => inPeriod.value.slice(0, shown.value).map((b) => {
  const newest = b.rows.filter((r, i) => i < TAKES_SHOWN || isActive(r.take))
  // one take is not worth a row that hides it
  const rows = expanded.has(b.song.key) || b.rows.length - newest.length < 2 ? b.rows : newest
  return { ...b, shownRows: rows, hidden: b.rows.length - rows.length }
}))

/** The songs on show under their day; "Today" alone needs no heading, the period already says it. */
const groups = computed(() => {
  const out: { day: string; blocks: typeof visible.value }[] = []
  for (const block of visible.value) {
    const last = out[out.length - 1]
    if (last && last.day === block.day) last.blocks.push(block)
    else out.push({ day: block.day, blocks: [block] })
  }
  return out
})
/** Over a week or everything the songs fall under day headings, "Today" included, so the first page says which day it is. */
const showDays = computed(() => period.value !== 'today')

const keyOf = (take: Take): string => (take.dbId != null ? `track:${take.dbId}` : take.key)

/** What the player gets for a take, and the queue: the takes on show, in the list's order. */
const playerTracks = computed(() => {
  const map = new Map<string, PlayerTrack>()
  for (const block of visible.value) {
    for (const { take, n } of block.shownRows) {
      if (!take.audioUrl) continue
      const name = songName(take.title, take.style, take.lyrics).name || t('create.untitled')
      const when = formatDayTime(take.createdAt)
      map.set(take.key, {
        key: keyOf(take), title: t('create.takeTitle', { title: name, n }),
        sub: `${ENGINE_SHORT[take.engine]} · ${when.day}, ${when.time}`,
        src: take.audioUrl, durationSec: take.durationSec, dbId: take.dbId, filename: take.filename,
      })
    }
  }
  return map
})
const queue = computed(() => [...playerTracks.value.values()])

// ---- compare takes: a song's saved takes on an A/B switch, the 4 newest ----
const comparable = (x: Take): boolean => x.status === 'done' && x.audioUrl != null && x.dbId != null
/** song key -> its saved takes (oldest first, numbered as the rows), for songs with two and more. */
const compareSets = computed(() => {
  const map = new Map<string, { takes: CompareTake[]; name: string }>()
  for (const song of songs.value) {
    const saved = song.takes.map((x, i) => ({ x, n: i + 1 })).filter(({ x }) => comparable(x))
    if (saved.length < 2) continue
    map.set(song.key, {
      takes: saved.map(({ x, n }): CompareTake => ({ id: x.dbId!, src: x.audioUrl!, n, seed: x.seed, durationSec: x.durationSec, createdAt: x.createdAt })),
      name: song.name || t('create.untitled'),
    })
  }
  return map
})
const comparing = ref<{ title: string; takes: CompareTake[]; total: number } | null>(null)
function openCompare(songKey: string): void {
  const set = compareSets.value.get(songKey)
  if (set) comparing.value = { title: set.name, takes: set.takes.slice(-4), total: set.takes.length }
}
</script>

<template>
  <!-- from lg the page sets its height (the window's, under the header): the head stays, the songs scroll inside,
       so the page itself does not scroll beside the sticky sheet -->
  <section class="@container flex min-w-0 flex-col gap-3" :aria-label="t('create.session')">
    <div class="flex shrink-0 flex-wrap items-center gap-x-3 gap-y-2">
      <h2 class="text-lg font-semibold text-text">{{ t('create.session') }}</h2>
      <!-- one Tab stop, arrows choose (v-roving); each hint is the radio's description, not only a hover title -->
      <div v-roving class="ms-auto inline-flex overflow-hidden rounded-lg border border-border text-xs" role="radiogroup" :aria-label="t('create.period')">
        <button
          v-for="p in PERIODS" :key="p" type="button" role="radio" :aria-checked="period === p" :title="t(`create.periodHint.${p}`)"
          :aria-describedby="`session-period-hint-${p}`"
          class="px-2.5 py-1.5 transition-colors focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent1" :class="period === p ? 'bg-accent1/20 font-medium text-text' : 'text-text-dim hover:bg-panel-2 hover:text-text'"
          @click="period = p"
        >{{ t(`create.periods.${p}`) }}<span class="ms-1.5 tabular-nums text-text-dim">{{ counts[p] }}</span></button>
      </div>
      <!-- outside the radios, so the hints describe them without becoming part of their names -->
      <span v-for="p in PERIODS" :id="`session-period-hint-${p}`" :key="`hint-${p}`" class="sr-only">{{ t(`create.periodHint.${p}`) }}</span>
      <router-link to="/library" :title="t('create.wholeLibrary')" :aria-label="t('create.wholeLibrary')" class="inline-flex items-center gap-1.5 rounded-lg border border-border px-2.5 py-1.5 text-xs text-text-dim hover:bg-panel hover:text-text">
        <LibraryIcon class="h-3.5 w-3.5" /><span class="hidden @lg:inline">{{ t('create.wholeLibrary') }}</span>
      </router-link>
    </div>

    <!-- one dim line, not an alert: the Library icon, the words, a small ✕. Always one line: in a narrow session it ends
         in an ellipsis, the whole of it in the tooltip (and read whole: the clipping is only visual) -->
    <div v-if="showSavedHint" class="flex shrink-0 items-center gap-2 px-1 text-xs leading-relaxed text-text-dim" role="note">
      <LibraryIcon class="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      <p class="min-w-0 flex-1 truncate" :title="t('create.savedHint.text')">{{ t('create.savedHint.text') }}</p>
      <button
        type="button" class="-my-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded text-text-dim hover:bg-panel-2 hover:text-text focus-visible:outline-2 focus-visible:outline-accent1"
        :title="t('create.savedHint.close')" :aria-label="t('create.savedHint.close')" @click="dismissSavedHint"
      ><svg viewBox="0 0 24 24" class="h-3 w-3" fill="none" stroke="currentColor" stroke-width="2.25" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg></button>
    </div>

    <div class="session-scroll min-h-0 flex-1 space-y-3 lg:-me-2 lg:overflow-y-auto lg:pe-2">
    <p v-if="!props.loaded && !songs.length" class="rounded-xl border border-border bg-panel p-6 text-sm text-text-dim">{{ t('create.loading') }}</p>

    <!-- nothing in this period: say what to do, and offer the wider one when it has takes -->
    <!-- nothing at all yet: the whole column is the place the songs will come to (min-height: the form's column) -->
    <div
      v-else-if="!inPeriod.length" class="flex flex-col items-center justify-center rounded-xl border border-dashed border-border p-8 text-center"
      :class="period === 'all' && 'lg:h-full'"
    >
      <svg v-if="period === 'all'" viewBox="0 0 24 24" class="mb-2 h-5 w-5 text-text-dim/60" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M3 12h2M7 8v8M11 5v14M15 9v6M19 11v2" /></svg>
      <p class="text-[15px] font-semibold text-text">{{ t(period === 'all' ? 'create.emptyAll' : 'create.emptyPeriod') }}</p>
      <p class="mt-1 max-w-[22.5rem] text-[13.5px] leading-normal text-text-dim">{{ t('create.emptyHint') }}</p>
      <button v-if="period !== 'all' && counts.all > 0" type="button" class="mt-4 rounded-lg border border-border px-3 py-1.5 text-xs text-text hover:bg-panel-2" @click="period = 'all'">
        {{ t('create.showAll', { n: counts.all }) }}
      </button>
    </div>

    <template v-else>
      <div v-for="(group, gi) in groups" :key="`${gi}-${group.day}`" class="space-y-2">
        <h3 v-if="showDays" class="px-1 pt-1 text-xs font-semibold text-text-dim">{{ group.day }}</h3>
        <SongBlock
          v-for="block in group.blocks" :key="block.song.key" :song="block.song" :rows="block.shownRows" :hidden="block.hidden"
          :expanded="expanded.has(block.song.key)" :day="block.day" :tracks="playerTracks" :queue="queue"
          :compare="compareSets.get(block.song.key)?.takes.length ?? 0" :heading="showDays ? 'h4' : 'h3'"
          @reuse="emit('reuse', $event)" @compare="openCompare(block.song.key)" @more="toggleMore(block.song.key)"
        />
      </div>
      <!-- counts songs: a page is songs too -->
      <button v-if="inPeriod.length > shown" type="button" class="w-full rounded-xl py-2.5 text-sm text-text-dim hover:bg-panel hover:text-text focus-visible:outline-2 focus-visible:outline-accent1" @click="shown += PAGE">
        {{ t('create.showMore', { n: inPeriod.length - shown }) }}
      </button>
    </template>
    </div>
    <TakeCompare
      v-if="comparing" :title="comparing.title" :takes="comparing.takes" :total="comparing.total"
      @close="comparing = null" @trashed="loadAll()" @restored="loadAll()"
    />
  </section>
</template>
