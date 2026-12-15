<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, reactive, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRouter } from 'vue-router'
import { usePlayerStore } from '../stores/player'
import { useMarksStore } from '../stores/marks'
import type { PlayerTrack } from '../stores/player'
import { ENGINE_SHORT, useTakes } from '../composables/useTakes'
import { confirmTrackDeletion } from '../composables/useTrackUsage'
import { formatClock, formatCreated, formatDayTime } from '../composables/formatCreated'
import { groupSongs, playerKey, toLibTrack } from './library/libraryTracks'
import type { LibSong, LibTrack } from './library/libraryTracks'
import * as projectsApi from '../api/projects'
import * as tracksApi from '../api/tracks'
import type { ProjectSummary } from '../api/projects'
import type { ModelId, TrackOrigin } from '../types'
import MiniWave from '../components/shared/MiniWave.vue'
import CoverThumb from '../components/shared/CoverThumb.vue'
import { useCoversStore } from '../stores/covers'
import PlayIcon from '../components/shared/icons/PlayIcon.vue'
import PauseIcon from '../components/shared/icons/PauseIcon.vue'
import StarIcon from '../components/shared/icons/StarIcon.vue'
import FavoriteStar from '../components/shared/FavoriteStar.vue'
import LibraryRowActions from './library/LibraryRowActions.vue'
import IdeaComposer from './home/IdeaComposer.vue'
import type { HomeKind } from './home/useIdeaComposer'

/**
 * Home: where to start on the left (one phrase, written into a prompt right here, or the picked engine's own form),
 * what is already made on the right. The phrase is "From an idea": the assistant writes the prompt in place, it is
 * edited here and sent to the engine's queue, or opened in the engine's form on Create. The capsule holds the page's
 * one list of engines; "Open the form" in it is the direct way to an engine.
 */
const { t } = useI18n()
const player = usePlayerStore()
const covers = useCoversStore()
const composer = ref<InstanceType<typeof IdeaComposer> | null>(null)

// ---- what is already made: songs (the library's grouping of takes), the newest first ----
/** At most this many song rows, however many would fit: past two dozen the library's search and dates find a song
 *  faster than scrolling the eye down a list. Projects are loaded up to MAX_PROJECTS, a card shows what its height holds. */
const MAX_SONGS = 24
const MAX_PROJECTS = 40
const songs = ref<LibSong[]>([])
const tracksLoaded = ref(false)
/** The backend did not answer: no "first run" panel for someone who has tracks. */
const tracksFailed = ref(false)
const projects = ref<ProjectSummary[]>([])
/** Stars as the list came; the marks store wins once it has read the library (a star set elsewhere since). */
const starred = ref(new Set<number>())
const marks = useMarksStore()
const isFavorite = (id: number): boolean => (marks.loaded ? marks.isFavorite(id) : starred.value.has(id))

const isEngine = (o: TrackOrigin): o is ModelId => o in ENGINE_SHORT
const originLabel = (o: TrackOrigin): string => (isEngine(o) ? ENGINE_SHORT[o] : t(`libraryPage.origins.${o}`))
const nameOf = (song: LibSong): string => song.lead.shortTitle || t('create.untitled')
/** A take's number in its song (1 is the oldest, as the library numbers them). */
const takeNumber = (song: LibSong, take: LibTrack): number => song.takes.indexOf(take) + 1
const titleOf = (song: LibSong, take: LibTrack): string =>
  (song.takes.length > 1 ? t('create.takeTitle', { title: nameOf(song), n: takeNumber(song, take) }) : nameOf(song))
/** Sung to given notes, as the session's take row tells it (a YuE2 take given a score, an ACE Music take by notes). */
function byNotes(take: LibTrack): boolean {
  const p = take.params as { abc?: unknown; continues?: unknown; by_notes?: unknown }
  if (take.origin === 'yue2') return p.continues == null && typeof p.abc === 'string' && !!p.abc.trim()
  return take.origin === 'ace_music' && p.by_notes === true
}

// the same keys as the library and the session, so the player bar and their buttons agree on what plays
const toPlayer = (song: LibSong, take: LibTrack): PlayerTrack => ({
  key: playerKey(take.id), title: titleOf(song, take),
  sub: `${originLabel(take.origin)}, ${formatCreated(take.createdAt).label}`,
  src: take.audioUrl, durationSec: take.durationSec, dbId: take.id, filename: take.filename,
})
/** The take of the song that is in the player, if one is. */
const currentOf = (song: LibSong): LibTrack | null => song.takes.find((x) => player.isCurrent(playerKey(x.id))) ?? null
/** The song's starred take, the newest of them when there are several. */
const favoriteOf = (song: LibSong): LibTrack | null => [...song.takes].reverse().find((x) => isFavorite(x.id)) ?? null
/** What the row shows and its cover plays: the take in the player, else the starred take, else the newest one. */
const shownOf = (song: LibSong): LibTrack => currentOf(song) ?? favoriteOf(song) ?? song.lead
/** When the song was last added to, short: "today, 12:11", "yesterday", "12 Dec" (the year only for an older one). */
function dayOf(song: LibSong): string {
  const { day, time } = formatDayTime(song.latest)
  const now = Date.now()
  const lower = (w: string): string => w.charAt(0).toLocaleLowerCase() + w.slice(1)
  if (day === formatDayTime(now).day) return `${lower(day)}, ${time}`
  if (day === formatDayTime(now - 86400000).day) return lower(day)
  return day
}
const isPlaying = (take: LibTrack): boolean => player.playing && player.isCurrent(playerKey(take.id))
/** Next and previous go through the rows on screen, each song by the take it shows (the one just picked for its own). */
function play(song: LibSong, take: LibTrack): void {
  const queue = shownSongs.value.map((s) => (s.key === song.key ? toPlayer(s, take) : toPlayer(s, shownOf(s))))
  player.toggle(toPlayer(song, take), queue)
}

// ---- a row's buttons, the same as the library's: repeat, download, open in the editor, the trash (with an undo) ----
const { takes, reuse, loadAll } = useTakes()
const router = useRouter()
const actionError = ref('')
/** Repeat needs the engine's own record of the take; Home reads those only when asked. */
async function onReuse(track: LibTrack): Promise<void> {
  actionError.value = ''
  const find = () => takes.value.find((x) => x.dbId === track.id)
  if (!find()) await loadAll()
  const take = find()
  if (!take) { actionError.value = t('home.reuseFailed'); return }
  reuse(take)
  void router.push({ name: 'create', query: { engine: take.engine } })
}
const undo = ref<{ id: number; text: string } | null>(null)
let undoTimer: ReturnType<typeof setTimeout> | null = null
function dropUndo(): void {
  if (undoTimer) clearTimeout(undoTimer)
  undoTimer = null
  undo.value = null
}
onBeforeUnmount(dropUndo)
async function onRemove(track: LibTrack): Promise<void> {
  if (!(await confirmTrackDeletion([track.id], t))) return
  try {
    await tracksApi.deleteTrack(track.id)
  } catch (err) {
    actionError.value = t('libraryPage.deleteFailed', { error: err instanceof Error ? err.message : String(err) })
    return
  }
  actionError.value = ''
  marks.forget(track.id)
  marks.trashCount += 1
  if (player.isCurrent(playerKey(track.id))) player.close()
  dropUndo()
  undo.value = { id: track.id, text: t('libraryPage.trash.moved', { n: 1 }, 1) }
  undoTimer = setTimeout(dropUndo, 8000)
  await loadSongs()
}
async function onUndo(): Promise<void> {
  const id = undo.value?.id
  dropUndo()
  if (id != null && (await marks.bulk([id], 'restore'))) await loadSongs()
}

// ---- take chips: 1 2 3 at the row's end, more behind +N, unfolded in place ----
const CHIPS = 3
const unfolded = reactive(new Set<string>())
const chipsOf = (song: LibSong): LibTrack[] => (unfolded.has(song.key) ? song.takes : song.takes.slice(0, CHIPS))
function toggleChips(song: LibSong): void {
  if (unfolded.has(song.key)) unfolded.delete(song.key)
  else unfolded.add(song.key)
}
function chipLabel(song: LibSong, take: LibTrack): string {
  const parts = [t('create.takeN', { n: takeNumber(song, take) })]
  if (isFavorite(take.id)) parts.push(t('home.takeFavorite'))
  if (isPlaying(take)) parts.push(t('home.takePlaying'))
  return parts.join(', ')
}

// ---- how many rows fit: from lg each card reaches down to the footer and shows as many whole rows as fit ----
const SONG_ROW = 48
const PROJECT_ROW = 44
/** Under lg the page is one column that scrolls: a short list each, as before. */
const FEW_SONGS = 5
const FEW_PROJECTS = 3
const lg = ref(false)
const songsCell = ref<HTMLElement | null>(null)
const projectsCell = ref<HTMLElement | null>(null)
const songsFit = ref(FEW_SONGS)
const projectsFit = ref(FEW_PROJECTS)
/** Whole rows in a cell: its height less the card's head, bottom padding and border. */
function rowsIn(cell: HTMLElement | null, row: number): number | null {
  if (!cell) return null
  const head = cell.querySelector<HTMLElement>('[data-card-head]')?.offsetHeight ?? 48
  return Math.max(1, Math.floor((cell.clientHeight - head - 8 - 2) / row))
}
function measure(): void {
  if (!lg.value) { songsFit.value = FEW_SONGS; projectsFit.value = FEW_PROJECTS; return }
  songsFit.value = Math.min(MAX_SONGS, rowsIn(songsCell.value, SONG_ROW) ?? songsFit.value)
  projectsFit.value = rowsIn(projectsCell.value, PROJECT_ROW) ?? projectsFit.value
}
const shownSongs = computed(() => songs.value.slice(0, songsFit.value))
const shownProjects = computed(() => projects.value.slice(0, projectsFit.value))
/** A card stretches to the window's bottom only while its rows reach it; when the data ends first, the card ends with it. */
// (and the song list ends at MAX_SONGS rows even when the window has room for more)
const songsFill = computed(() => lg.value && songsFit.value < MAX_SONGS && songs.value.length >= songsFit.value)
const projectsFill = computed(() => lg.value && projects.value.length >= projectsFit.value)

const lgQuery = window.matchMedia('(min-width: 1024px)')
const onLg = (): void => { lg.value = lgQuery.matches; void nextTick(measure) }
// the cells are measured, not the cards: a card shrinks to its rows, the cell keeps the room they may fill
const cells = new ResizeObserver(() => measure())
watch([songsCell, projectsCell], ([a, b], [oa, ob]) => {
  for (const el of [oa, ob]) if (el) cells.unobserve(el)
  for (const el of [a, b]) if (el) cells.observe(el)
})
onBeforeUnmount(() => { cells.disconnect(); lgQuery.removeEventListener('change', onLg) })

/** First run: an example goes into the phrase, with its kind, and the field takes the focus. */
const EXAMPLES: { kind: HomeKind; key: string }[] = [
  { kind: 'song', key: 'idea.placeholderSong' },
  { kind: 'instrumental', key: 'idea.placeholderInstrumental' },
]
function useExample(ex: { kind: HomeKind; key: string }): void {
  composer.value?.fill(ex.kind, t(ex.key))
}

async function loadSongs(): Promise<void> {
  try {
    const list = await tracksApi.listTracks()
    // the player shows a playing track's cover from the marks
    marks.noteCovers(list)
    starred.value = new Set(list.filter((x) => x.favorite).map((x) => x.id))
    songs.value = groupSongs(list.map(toLibTrack)).sort((a, b) => b.latest - a.latest).slice(0, MAX_SONGS)
  } catch {
    tracksFailed.value = true
  } finally {
    tracksLoaded.value = true
  }
}

onMounted(async () => {
  onLg()
  lgQuery.addEventListener('change', onLg)
  await loadSongs()
  try {
    const list = await projectsApi.listProjects()
    projects.value = list.sort((a, b) => new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime()).slice(0, MAX_PROJECTS)
  } catch {
    // nothing to show
  }
})

const FOCUS = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent1'
</script>

<template>
  <!-- Under lg one column in reading order (where to start, the songs, the projects). From lg the page fills the window
       down to the footer: where to start and the projects on the left, the songs on the right; from 3200 px three
       columns, the projects a full-height card of their own. The cards show as many whole rows as their height holds
       (see measure). The page uses the width App gives a full page, so its edges line up with the header's. -->
  <div
    class="grid grid-cols-1 gap-6 py-2 lg:flex-1 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:grid-rows-[auto_minmax(0,1fr)] lg:gap-x-10 lg:gap-y-0
      xl:grid-cols-[clamp(760px,46vw,1040px)_minmax(0,1fr)] min-[150rem]:gap-x-12
      min-[200rem]:grid-cols-[1040px_920px_minmax(0,1680px)] min-[200rem]:grid-rows-[minmax(0,1fr)]"
  >
    <section class="min-w-0 lg:col-start-1 lg:row-start-1" aria-labelledby="home-title">
      <h1 id="home-title" class="text-2xl font-semibold tracking-tight text-text sm:text-3xl">{{ t('home.title') }}</h1>
      <p class="mt-1 text-sm text-text-dim">{{ t('home.lead') }}</p>

      <IdeaComposer ref="composer" class="mt-5" />

    </section>

    <!-- the songs: one column of rows, one row per song with its takes as chips -->
    <div
      v-if="!tracksFailed" ref="songsCell"
      class="flex min-w-0 flex-col lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:min-h-[19rem] min-[200rem]:col-start-3 min-[200rem]:row-span-1"
    >
      <section class="flex min-h-0 flex-col rounded-xl border border-border bg-panel" :class="songsFill && 'flex-1'" aria-labelledby="home-recent">
        <div data-card-head class="flex min-h-12 shrink-0 items-center justify-between gap-3 px-4 pt-2">
          <h2 id="home-recent" class="text-base font-semibold text-text">
            {{ tracksLoaded && !songs.length ? t('home.firstTitle') : t('home.recentSongs') }}
          </h2>
          <!-- in the card's head, so the rows under it keep their places -->
          <p v-if="undo || actionError" class="flex min-w-0 flex-1 items-center justify-end gap-2 text-xs" role="status">
            <span class="min-w-0 truncate" :class="undo ? 'text-text-dim' : 'text-status-failed'" :title="undo ? undefined : actionError">{{ undo ? undo.text : actionError }}</span>
            <button v-if="undo" type="button" class="min-h-6 shrink-0 rounded font-medium text-accent1-text hover:underline" :class="FOCUS" @click="onUndo">{{ t('libraryPage.trash.undo') }}</button>
          </p>
          <router-link
            v-if="songs.length" to="/library"
            class="inline-flex min-h-6 items-center rounded text-sm text-accent1-text underline-offset-2 hover:underline" :class="FOCUS"
          >{{ t('home.allTracks') }}</router-link>
        </div>

        <!-- loading: three still rows, no animation -->
        <template v-if="!tracksLoaded">
          <p class="sr-only" role="status">{{ t('home.loading') }}</p>
          <ul class="px-2 pb-2" aria-hidden="true">
            <li v-for="n in 3" :key="n" class="flex h-12 items-center gap-3 px-2">
              <span class="h-10 w-10 shrink-0 rounded-md bg-panel-2"></span>
              <span class="h-3 w-1/3 rounded bg-panel-2"></span>
              <span class="h-3 flex-1 rounded bg-panel-2"></span>
            </li>
          </ul>
        </template>

        <ul v-else-if="songs.length" class="@container/songs min-h-0 px-2 pb-2">
          <!-- cover | title, engine, takes and day | take chips | wave | length: the chips sit by the name they belong to -->
          <li v-for="song in shownSongs" :key="song.key" class="group/row flex h-12 min-w-0 items-center gap-3 rounded-lg px-2 hover:bg-panel-2/60">
            <!-- covers on: the song's cover is the play button; the icon shows over it while the row is hovered or the
                 button focused, so it reads as one (as in the library) -->
            <button
              v-if="covers.enabled" type="button" class="group/play relative h-10 w-10 shrink-0 overflow-hidden rounded-md" :class="FOCUS"
              :aria-label="`${isPlaying(shownOf(song)) ? t('create.pause') : t('create.play')}: ${titleOf(song, shownOf(song))}`"
              :title="isPlaying(shownOf(song)) ? t('create.pause') : t('create.play')"
              @click="play(song, shownOf(song))"
            >
              <CoverThumb :track-id="shownOf(song).id" :title="nameOf(song)" placeholder class="h-full w-full" />
              <span
                class="absolute inset-0 flex items-center justify-center bg-black/40 text-white transition-opacity motion-reduce:transition-none"
                :class="isPlaying(shownOf(song)) ? 'opacity-100' : 'opacity-0 group-hover/row:opacity-100 group-focus-visible/play:opacity-100 pointer-coarse:opacity-100 pointer-coarse:bg-black/25'" aria-hidden="true"
              >
                <PauseIcon v-if="isPlaying(shownOf(song))" class="h-4 w-4" />
                <PlayIcon v-else class="h-4 w-4" />
              </span>
            </button>
            <button
              v-else type="button" class="flex h-8 w-8 shrink-0 items-center justify-center rounded-full transition-colors"
              :class="[FOCUS, isPlaying(shownOf(song)) ? 'accent-gradient text-white' : 'border border-border text-text hover:border-accent1/60']"
              :aria-label="`${isPlaying(shownOf(song)) ? t('create.pause') : t('create.play')}: ${titleOf(song, shownOf(song))}`"
              :title="isPlaying(shownOf(song)) ? t('create.pause') : t('create.play')"
              @click="play(song, shownOf(song))"
            >
              <PauseIcon v-if="isPlaying(shownOf(song))" class="h-3.5 w-3.5" />
              <PlayIcon v-else class="h-3.5 w-3.5" />
            </button>
            <span class="flex min-w-0 flex-1 flex-col justify-center sm:flex-[0_1_300px]">
              <bdi class="truncate text-sm leading-[18px] font-medium text-text" :title="nameOf(song)">{{ nameOf(song) }}</bdi>
              <span class="flex min-w-0 items-center gap-1.5 text-xs leading-4 whitespace-nowrap text-text-dim">
                <span class="truncate" :title="formatCreated(song.latest).full">{{ originLabel(song.lead.origin) }}<template v-if="song.takes.length > 1"> · {{ t('home.takes', song.takes.length) }}</template> · {{ dayOf(song) }}</span>
                <span
                  v-if="song.takes.some(byNotes)" class="inline-flex h-[15px] shrink-0 items-center rounded border border-status-done/45 px-1 text-[10.5px] text-status-done"
                  :title="t('home.byNotesTip')"
                >{{ t('home.byNotes') }}</span>
              </span>
            </span>
            <!-- the takes: a chip plays its take; one take, no chips. From 2xl a slot of one width on every row (empty for
                 one take), so the waves start on one line; unfolded it grows and that row's wave gives way. -->
            <span
              v-if="song.takes.length > 1" role="group" class="flex shrink-0 items-center gap-[3px]"
              :class="unfolded.has(song.key) ? '2xl:min-w-28' : '2xl:w-28'" :aria-label="t('home.takesGroup')"
            >
              <button
                v-for="take in chipsOf(song)" :key="take.id" type="button"
                class="inline-flex h-[22px] min-w-[22px] items-center justify-center gap-0.5 rounded-md px-1.5 text-xs tabular-nums transition-colors"
                :class="[FOCUS, isPlaying(take) ? 'bg-accent1-strong font-semibold text-white' : 'bg-panel-2 text-text-dim hover:text-text']"
                :aria-label="chipLabel(song, take)" :title="chipLabel(song, take)"
                @click="play(song, take)"
              >
                <StarIcon v-if="isFavorite(take.id)" class="h-2.5 w-2.5 fill-current" :class="isPlaying(take) ? 'text-white' : 'text-status-queued'" />{{ takeNumber(song, take) }}
              </button>
              <button
                v-if="song.takes.length > CHIPS" type="button"
                class="inline-flex h-[22px] min-w-[22px] items-center justify-center rounded-md px-1 text-xs tabular-nums text-text-dim hover:text-text"
                :class="FOCUS" :aria-expanded="unfolded.has(song.key)"
                :aria-label="unfolded.has(song.key) ? t('home.fewerTakes') : t('home.moreTakes', song.takes.length - CHIPS)"
                :title="unfolded.has(song.key) ? t('home.fewerTakes') : t('home.moreTakes', song.takes.length - CHIPS)"
                @click="toggleChips(song)"
              >{{ unfolded.has(song.key) ? '−' : `+${song.takes.length - CHIPS}` }}</button>
            </span>
            <span v-else class="hidden w-28 shrink-0 2xl:block" aria-hidden="true"></span>
            <!-- a picture of the take the row shows; seeking stays with the player bar -->
            <div class="hidden h-7 min-w-12 flex-1 sm:block" aria-hidden="true">
              <MiniWave :src="shownOf(song).audioUrl" :progress="player.isCurrent(playerKey(shownOf(song).id)) ? player.progress : null" />
            </div>
            <span class="w-9 shrink-0 text-end text-xs tabular-nums text-text-dim">{{ shownOf(song).durationSec ? formatClock(shownOf(song).durationSec) : '' }}</span>
            <!-- they act on the take the row shows; only in a card wide enough to keep the wave too -->
            <div class="-ms-1.5 hidden shrink-0 items-center @3xl/songs:flex">
              <FavoriteStar :track-id="shownOf(song).id" />
              <LibraryRowActions
                :track="shownOf(song)" :name="titleOf(song, shownOf(song))" :can-reuse="isEngine(shownOf(song).origin)" :can-remove="song.takes.length === 1"
                @reuse="onReuse(shownOf(song))" @remove="onRemove(shownOf(song))" @error="(text) => actionError = text"
              />
            </div>
          </li>
        </ul>

        <!-- first run -->
        <div v-else class="px-4 pb-4">
          <p class="text-sm text-text-dim">{{ t('home.firstText') }}</p>
          <div class="mt-3 flex flex-col gap-2">
            <button
              v-for="ex in EXAMPLES" :key="ex.key" type="button"
              class="min-h-10 rounded-lg border border-border px-3 py-2 text-start text-sm text-text transition-colors hover:border-accent1/60"
              :class="FOCUS" @click="useExample(ex)"
            >
              {{ t(ex.key) }}
            </button>
          </div>
        </div>
      </section>
    </div>

    <!-- the projects: under the engines (lg), a column of their own (3200 px) -->
    <div
      v-if="projects.length" ref="projectsCell"
      class="flex min-w-0 flex-col lg:col-start-1 lg:row-start-2 lg:mt-6 lg:min-h-[15rem] min-[200rem]:col-start-2 min-[200rem]:row-start-1 min-[200rem]:mt-0"
    >
      <section class="flex min-h-0 flex-col rounded-xl border border-border bg-panel" :class="projectsFill && 'flex-1'" aria-labelledby="home-projects">
        <div data-card-head class="flex min-h-12 shrink-0 items-center justify-between gap-3 px-4 pt-2">
          <h2 id="home-projects" class="text-base font-semibold text-text">{{ t('home.recentProjects') }}</h2>
          <router-link to="/editor" class="inline-flex min-h-6 items-center rounded text-sm text-accent1-text underline-offset-2 hover:underline" :class="FOCUS">{{ t('home.allProjects') }}</router-link>
        </div>
        <ul class="min-h-0 px-2 pb-2">
          <li v-for="proj in shownProjects" :key="proj.id">
            <router-link
              :to="`/editor/${proj.id}`"
              class="flex h-11 min-w-0 items-center justify-between gap-3 rounded-lg px-2 transition-colors hover:bg-panel-2/60" :class="FOCUS"
            >
              <span class="min-w-0 truncate text-sm font-medium text-text" dir="auto" :title="proj.name">{{ proj.name }}</span>
              <span class="shrink-0 text-xs text-text-dim" :title="formatCreated(new Date(proj.updated_at).getTime()).full">{{ formatCreated(new Date(proj.updated_at).getTime()).label }}</span>
            </router-link>
          </li>
        </ul>
      </section>
    </div>
  </div>
</template>
