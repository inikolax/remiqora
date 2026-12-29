<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, ref } from 'vue'
import type { Component } from 'vue'
import { useI18n } from 'vue-i18n'
import { usePlayerStore } from '../../stores/player'
import type { PlayerTrack } from '../../stores/player'
import { useCoversStore } from '../../stores/covers'
import { ENGINE_SHORT, useTakes } from '../../composables/useTakes'
import type { Song, Take } from '../../composables/useTakes'
import type { ModelId } from '../../types'
import { formatDayTime } from '../../composables/formatCreated'
import { useDismiss } from '../../composables/useDismiss'
import { confirmTrackDeletion } from '../../composables/useTrackUsage'
import { songName } from '../../utils/trackTitle'
import CoverThumb from '../../components/shared/CoverThumb.vue'
import MoreIcon from '../../components/shared/icons/MoreIcon.vue'
import TrashIcon from '../../components/shared/icons/TrashIcon.vue'
import LyricsIcon from '../../components/shared/icons/LyricsIcon.vue'
import ChevronIcon from '../../components/shared/icons/ChevronIcon.vue'
import MicIcon from '../../components/shared/icons/MicIcon.vue'
import WaveIcon from '../../components/shared/icons/WaveIcon.vue'
import PulseIcon from '../../components/shared/icons/PulseIcon.vue'
import SparklesIcon from '../../components/shared/icons/SparklesIcon.vue'
import TakeRow from './TakeRow.vue'
import StylePeek from './StylePeek.vue'

/**
 * A song of the session as one card: its name and style once, in the header, and its takes under it as short rows
 * (TakeRow), newest first. The header carries what belongs to the whole song: renaming it (every saved take gets the
 * name, so the takes stay one song), its style and words, Compare when it has two saved takes or more, and deleting
 * all its takes. A long song shows its newest takes and a row that opens the rest.
 */
const props = defineProps<{
  song: Song
  /** The takes on show, in list order, each with its number inside the song. */
  rows: { take: Take; n: number }[]
  /** Takes of the song in the period that are folded away; `expanded`: the rest is open. */
  hidden: number
  expanded: boolean
  /** The day heading the block sits under (its newest take's day). */
  day: string
  tracks: Map<string, PlayerTrack>
  queue: PlayerTrack[]
  /** How many saved takes it has to compare (0 for none). */
  compare: number
  /** The name's heading level: under a day heading (h3) it is one level down. */
  heading?: 'h3' | 'h4'
}>()
const emit = defineEmits<{ reuse: [take: Take]; compare: []; more: [] }>()
const { t } = useI18n()
const player = usePlayerStore()
const covers = useCoversStore()
const { remove, rename } = useTakes()

const ENGINE_ICON: Record<ModelId, Component> = { yue2: MicIcon, ace_step: WaveIcon, stable_audio: PulseIcon, ace_music: SparklesIcon }
const keyOf = (x: Take): string => (x.dbId != null ? `track:${x.dbId}` : x.key)
const isActive = (x: Take): boolean => x.status === 'queued' || x.status === 'running'

/** The song's newest take: the header shows its name and its style. */
const newest = computed(() => props.song.takes[props.song.takes.length - 1])
const named = computed(() => {
  const own = songName(newest.value.title, newest.value.style, newest.value.lyrics)
  // a take with another voice, and what is changed from it, carry that voice in the name: the song keeps its own
  return props.song.takes.some((x) => x.voiced) ? { ...own, name: props.song.name } : own
})
const title = computed(() => named.value.name || t('create.untitled'))
/** The thumb: the cover of the newest saved take that has one (covers on), else a quiet tile with the engine. */
const coverId = computed(() => {
  for (let i = props.song.takes.length - 1; i >= 0; i--) {
    const x = props.song.takes[i]
    if (x.dbId != null && x.status === 'done' && covers.urlFor(x.dbId)) return x.dbId
  }
  return null
})

// ---- the style and the words ----
const peekOpen = ref(false)
const peekBox = ref<HTMLElement | null>(null)
const peekBtn = ref<HTMLElement | null>(null)
let peekReturn: HTMLElement | null = null
useDismiss(peekOpen, () => [peekBox.value, peekBtn.value], () => { peekOpen.value = false }, { returnTo: () => peekReturn })
function togglePeek(): void {
  peekReturn = peekBtn.value
  peekOpen.value = !peekOpen.value
}

// ---- renaming the song: every saved take that can be renamed gets the name ----
/** Only saved takes of an engine that keeps names (ACE-Step has no rename on the server). */
const renamable = computed(() => props.song.takes.filter((x) => x.dbId != null && x.engine !== 'ace_step'))
const canRename = computed(() => renamable.value.length > 0)
/** The takes being renamed, held from the start: the song's take objects may be replaced while the name is typed. */
const editing = ref<Take[] | null>(null)
const draft = ref('')
let draftStart = ''
const nameInput = ref<HTMLInputElement | null>(null)
/** A song with a name of its own is edited as stored; one still called by its prompt starts from what the header
 *  shows (the first sung line or the first tags), so the user edits what they see, not a long prompt. */
function startRename(): void {
  if (!canRename.value || editing.value) return
  const lead = renamable.value[renamable.value.length - 1]
  const own = songName(lead.title, lead.style, lead.lyrics)
  draft.value = draftStart = own.prompt ? own.name : lead.title
  editing.value = [...renamable.value]
  void nextTick(() => { nameInput.value?.focus(); nameInput.value?.select() })
}
async function commitRename(): Promise<void> {
  const list = editing.value
  // Enter ends the edit and the blur that follows must not save it twice; nor may a blur after Escape
  if (!list) return
  editing.value = null
  const name = draft.value.trim()
  if (!name || name === draftStart) return
  // one after another: the takes' titles change one by one and the song comes together again under the new name
  for (const x of list) {
    if (x.title === name) continue
    try { await rename(x, name) } catch { /* the store keeps the old name; the rest still get the new one */ }
  }
}
function cancelRename(): void {
  editing.value = null
}
/** F2 in the header renames, as on the name itself; not while typing in a field. */
function onF2(e: KeyboardEvent): void {
  if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return
  e.preventDefault()
  startRename()
}

// ---- the song's menu ----
const menuOpen = ref(false)
const menuBox = ref<HTMLElement | null>(null)
const menuBtn = ref<HTMLElement | null>(null)
const menuEl = ref<HTMLElement | null>(null)
const menuUp = ref(false)
useDismiss(menuOpen, () => [menuBox.value], () => { menuOpen.value = false }, { returnTo: () => menuBtn.value })
async function toggleMenu(): Promise<void> {
  menuOpen.value = !menuOpen.value
  delArmed.value = false
  if (!menuOpen.value) return
  menuUp.value = false
  await nextTick()
  const r = menuEl.value?.getBoundingClientRect()
  if (r && r.bottom > window.innerHeight - 88) menuUp.value = true
  menuEl.value?.querySelector<HTMLElement>('[role=menuitem]')?.focus()
}
function onMenuKey(e: KeyboardEvent): void {
  if (!['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(e.key)) return
  e.preventDefault()
  const items = [...(menuEl.value?.querySelectorAll<HTMLElement>('[role=menuitem]') ?? [])]
  if (!items.length) return
  const i = items.indexOf(document.activeElement as HTMLElement)
  const to = e.key === 'Home' ? 0 : e.key === 'End' ? items.length - 1
    : (i + (e.key === 'ArrowDown' ? 1 : items.length - 1)) % items.length
  items[to]?.focus()
}
function menuRename(): void {
  menuOpen.value = false
  startRename()
}
function menuStyle(): void {
  menuOpen.value = false
  peekReturn = menuBtn.value
  peekOpen.value = true
  void nextTick(() => peekBox.value?.querySelector<HTMLElement>('[role=dialog]')?.focus())
}

/** Deleting all the takes: a second click on the same item. The ones still being made are left alone (Stop is
 *  theirs); saved ones go to the trash after one check of the editor projects that use them. */
const delArmed = ref(false)
let disarmTimer: ReturnType<typeof setTimeout> | null = null
const deletable = computed(() => props.song.takes.filter((x) => !isActive(x)))
async function deleteAll(): Promise<void> {
  if (!delArmed.value) {
    delArmed.value = true
    if (disarmTimer) clearTimeout(disarmTimer)
    disarmTimer = setTimeout(() => { delArmed.value = false }, 4000)
    return
  }
  delArmed.value = false
  menuOpen.value = false
  const list = [...deletable.value]
  const ids = list.flatMap((x) => (x.dbId != null ? [x.dbId] : []))
  if (!(await confirmTrackDeletion(ids, t))) return
  if (list.some((x) => player.isCurrent(keyOf(x)))) player.close()
  // an ACE-Step batch goes whole with its first take: one removal per job
  const seen = new Set<string>()
  for (const x of list) {
    const job = `${x.engine}:${x.job.id}`
    if (seen.has(job)) continue
    seen.add(job)
    try { await remove(x) } catch { /* the store already shows what is left */ }
  }
}
onBeforeUnmount(() => { if (disarmTimer) clearTimeout(disarmTimer) })

const ITEM = 'flex h-8 w-full items-center gap-2.5 rounded-md px-2 text-start text-[13px] text-text hover:bg-accent1/15 focus:bg-accent1/15 focus:outline-none'
const QUIET = 'flex h-8 shrink-0 items-center justify-center rounded-lg text-text-dim hover:bg-panel-2 hover:text-text focus-visible:outline-2 focus-visible:outline-accent1'
</script>

<template>
  <article class="song-block rounded-xl bg-panel px-4 pb-2 pt-3.5" :aria-label="title">
    <header class="relative flex min-h-10 items-center gap-3" @keydown.f2="onF2">
      <CoverThumb v-if="coverId != null" :track-id="coverId" :title="title" class="h-10 w-10 shrink-0 rounded-lg" />
      <span v-else class="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-panel-2 text-text-dim" :title="ENGINE_SHORT[song.engine]">
        <component :is="ENGINE_ICON[song.engine]" class="h-[18px] w-[18px]" aria-hidden="true" />
        <span class="sr-only">{{ ENGINE_SHORT[song.engine] }}</span>
      </span>

      <div class="relative min-w-0 flex-1">
        <!-- the input keeps the name's line height and its text where the name was, so the header does not move -->
        <input
          v-if="editing" ref="nameInput" v-model="draft" type="text" dir="auto"
          class="-ms-[5px] block h-5 w-full min-w-0 rounded border border-accent1/60 bg-panel-2 px-1 py-0 text-[15px] font-semibold leading-5 text-text outline-none"
          :placeholder="t('create.untitled')" :aria-label="t('create.menu.rename')"
          @keydown.enter.prevent="commitRename" @keydown.escape.stop.prevent="cancelRename" @blur="commitRename"
        />
        <div v-else class="flex min-w-0 items-center gap-1">
          <!-- plain text: the pencil and the menu are the keyboard's way to rename -->
          <component :is="heading ?? 'h3'" class="min-w-0 truncate text-[15px] font-semibold leading-5 text-text" :title="title" @dblclick="startRename"><bdi>{{ title }}</bdi></component>
          <button
            v-if="canRename" type="button" class="pen flex h-6 w-6 shrink-0 items-center justify-center rounded text-text-dim hover:bg-panel-2 hover:text-text focus-visible:outline-2 focus-visible:outline-accent1"
            :title="t('create.menu.rename')" :aria-label="t('create.menu.rename')" @click="startRename"
          ><svg viewBox="0 0 24 24" class="h-3.5 w-3.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 20h4L19 9l-4-4L4 16z" /></svg></button>
        </div>
        <!-- the newest take's style; a click shows all of it and the words -->
        <button
          v-if="named.sub || newest.lyrics" ref="peekBtn" type="button"
          class="-my-0.5 block max-w-full truncate py-0.5 text-start text-xs leading-4 underline-offset-[3px] hover:text-text focus-visible:outline-2 focus-visible:outline-accent1"
          :class="peekOpen ? 'text-accent underline decoration-accent/40' : 'text-text-dim'"
          :aria-expanded="peekOpen" :title="t('create.styleAndLyrics')" @click="togglePeek"
        >{{ named.sub || t('create.peek.lyrics') }}</button>
        <div v-if="peekOpen" ref="peekBox" class="absolute start-0 top-full z-30 mt-1">
          <StylePeek :style-text="newest.style" :lyrics="newest.lyrics" />
        </div>
      </div>

      <!-- Compare: only with two saved takes or more; an icon alone in a narrow column -->
      <button
        v-if="compare > 1" type="button" :class="[QUIET, 'gap-1.5 px-2 text-xs']"
        :title="t('takeCompare.openTitle')" :aria-label="t('takeCompare.openTitle')" @click="emit('compare')"
      >
        <svg viewBox="0 0 24 24" class="h-4 w-4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 4v16M17 4v16M3 8h8M13 16h8" /></svg>
        <span class="hidden @md:inline">{{ t('takeCompare.open') }}</span>
      </button>

      <div ref="menuBox" class="relative shrink-0">
        <button
          ref="menuBtn" type="button" :class="[QUIET, 'w-8', menuOpen ? 'bg-panel-2 text-text' : '']"
          :aria-expanded="menuOpen" aria-haspopup="menu" :title="t('create.song.menu')" :aria-label="t('create.song.menu')" @click="toggleMenu"
        ><MoreIcon class="h-4 w-4" /></button>
        <div
          v-if="menuOpen" ref="menuEl" role="menu" :aria-label="t('create.song.menu')"
          class="absolute end-0 z-30 w-60 rounded-xl border border-border bg-panel-2 p-1 shadow-2xl" :class="menuUp ? 'bottom-full mb-1' : 'top-full mt-1'"
          @keydown="onMenuKey"
        >
          <button v-if="canRename" type="button" role="menuitem" tabindex="-1" :class="ITEM" @click="menuRename">
            <svg viewBox="0 0 24 24" class="h-4 w-4 shrink-0 text-text-dim" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 20h4L19 9l-4-4L4 16z" /></svg>{{ t('create.menu.rename') }}
          </button>
          <button type="button" role="menuitem" tabindex="-1" :class="ITEM" @click="menuStyle"><LyricsIcon class="h-4 w-4 shrink-0 text-text-dim" />{{ t('create.styleAndLyrics') }}</button>
          <template v-if="deletable.length">
            <div class="mx-1 my-1 h-px bg-border" role="separator"></div>
            <button
              type="button" role="menuitem" tabindex="-1" :class="[ITEM, delArmed ? 'bg-status-failed/15 text-status-failed' : 'text-status-failed']"
              @click="deleteAll"
            ><TrashIcon class="h-4 w-4 shrink-0" />{{ delArmed ? t('create.song.deleteAllConfirm') : t('create.song.deleteAll') }}</button>
          </template>
        </div>
      </div>
    </header>

    <div class="mt-2.5">
      <TakeRow
        v-for="row in rows" :key="row.take.key" :take="row.take" :n="row.n" :song-title="named.name" :several="song.takes.length > 1" :tracks="tracks" :queue="queue"
        :other-day="formatDayTime(row.take.createdAt).day !== day" @reuse="emit('reuse', $event)"
      />
      <button
        v-if="hidden > 0 || expanded" type="button"
        class="flex h-9 w-full items-center gap-1.5 border-t border-border/70 px-1.5 text-start text-xs text-text-dim hover:text-text focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent1"
        :aria-expanded="expanded" @click="emit('more')"
      >
        <ChevronIcon class="h-3 w-3 transition-transform motion-reduce:transition-none" :class="expanded ? 'rotate-180' : ''" aria-hidden="true" />
        {{ expanded ? t('create.fewerTakes') : t('create.moreTakes', { n: hidden }) }}
      </button>
    </div>
  </article>
</template>

<style scoped>
/* with a mouse, the rename pencil waits for the pointer (or the keyboard) */
@media (hover: hover) {
  .pen { opacity: 0; transition: opacity 0.12s; }
  .song-block header:hover .pen, .song-block header:focus-within .pen { opacity: 1; }
}
/* no hover on a touch screen: the pencil is always there, but quiet */
@media (hover: none) {
  .pen { opacity: 0.5; }
}
@media (prefers-reduced-motion: reduce) {
  .pen { transition: none; }
}
</style>
