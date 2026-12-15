<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, useId } from 'vue'
import { useI18n } from 'vue-i18n'
import type { Take } from '../../composables/useTakes'
import { DOWNLOAD_FORMATS, downloadFormat } from '../../composables/useTrackDownload'
import type { DownloadFormat } from '../../composables/useTrackDownload'
import { SCORE_FORMATS, SCORE_FORMAT_LABEL } from '../../utils/scoreExport'
import type { ScoreFormat } from '../../utils/scoreExport'
import type { SingEngine } from '../../composables/useSingFromNotes'
import { formatClock, formatDayTime } from '../../composables/formatCreated'
import ReuseIcon from '../../components/shared/icons/ReuseIcon.vue'
import ContinueIcon from '../../components/shared/icons/ContinueIcon.vue'
import RepaintIcon from '../../components/shared/icons/RepaintIcon.vue'
import SparklesIcon from '../../components/shared/icons/SparklesIcon.vue'
import ScoreIcon from '../../components/score/ScoreIcon.vue'
import DownloadIcon from '../../components/shared/icons/DownloadIcon.vue'
import SplitStemsIcon from '../../components/shared/icons/SplitStemsIcon.vue'
import KeyboardIcon from '../../components/shared/icons/KeyboardIcon.vue'
import LyricsIcon from '../../components/shared/icons/LyricsIcon.vue'
import TrashIcon from '../../components/shared/icons/TrashIcon.vue'

/**
 * What can be done with one take, in groups under small headings: make more of it, its notes (all in one group: look,
 * sing them, download), take it apart, the file. Its facts at the bottom; deleting last and in red, on a second click
 * of the same item. The song's own actions (rename, compare, delete all) live in the song's header, not here.
 */
export type TakeAction = 'reuse' | 'continue' | 'notes' | 'sing' | 'download' | 'stems' | 'midi' | 'style' | 'delete'
  | 'retake' | 'cover' | 'score'
/** `canRetake`: a saved ACE Music take ("Regenerate from a point"); `canCover`: ACE Music is installed, so a saved take
 *  can be covered with it. `singEngines`: the engines "Sing to these notes" can take its notes to (none: only looked
 *  at); `notesHead`: what the notes group says after its name (bars, who wrote them). */
const props = defineProps<{
  take: Take; hasScore: boolean; canMidi: boolean; canContinue?: boolean; canRetake?: boolean; canCover?: boolean
  singEngines?: SingEngine[]; notesHead?: string
  /** The take's number in its song: the menu's name says whose actions these are ("Take 2 actions", not the song's). */
  n?: number
}>()
const emit = defineEmits<{ act: [what: TakeAction, format?: DownloadFormat | ScoreFormat | SingEngine] }>()
const ENGINE_NAME: Record<SingEngine, string> = { yue2: 'YuE2', ace_music: 'ACE' }
const { t } = useI18n()
const uid = useId()

const el = ref<HTMLElement | null>(null)
/** Opens upwards when there is no room under the row (the player bar sits at the bottom of the window). */
const up = ref(false)
/** No room either way (a row in the middle of a low window): the menu opens downwards and slides up over the row by
 *  this many px, so it never goes under the app's header; lower than the window itself, it scrolls inside. */
const shift = ref(0)
const maxH = ref<number | null>(null)
onMounted(async () => {
  await nextTick()
  const r = el.value?.getBoundingClientRect()
  if (r) {
    const floor = window.innerHeight - 88
    const ceil = (parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--header-h')) || 64) + 8
    if (r.bottom > floor) {
      const row = (el.value?.offsetParent as HTMLElement | null)?.getBoundingClientRect()
      const above = (row?.top ?? r.top) - 4 - ceil
      if (r.height <= above) up.value = true
      else {
        shift.value = Math.round(Math.min(r.bottom - floor, Math.max(0, r.top - ceil)))
        if (r.height > floor - ceil) maxH.value = Math.max(160, Math.round(floor - ceil))
      }
    }
  }
  el.value?.querySelector<HTMLElement>('[role=menuitem]')?.focus()
})

const playable = computed(() => props.take.audioUrl != null)
const saved = computed(() => props.take.dbId != null)
/** A saved take goes to the library's trash (30 days there); an unsaved one (failed, stopped) only leaves the list. */
const deleteLabel = computed(() => (armed.value
  ? (saved.value ? t('create.toTrashConfirm') : t('trackCard.confirmDelete'))
  : (saved.value ? t('create.toTrash') : t('trackCard.deleteTrack'))))

const armed = ref(false)
let disarmTimer: ReturnType<typeof setTimeout> | null = null
function onDelete(): void {
  if (armed.value) { emit('act', 'delete'); return }
  armed.value = true
  disarmTimer = setTimeout(() => { armed.value = false }, 4000)
}
onBeforeUnmount(() => { if (disarmTimer) clearTimeout(disarmTimer) })

const made = computed(() => {
  const d = formatDayTime(props.take.createdAt)
  // inside a sentence: "made today", not "made Today"
  return { ...d, day: d.day.charAt(0).toLocaleLowerCase() + d.day.slice(1) }
})
/** Up and down walk the items (round), Home and End jump to the ends, as in any menu. The items are out of the Tab
 *  order (tabindex -1), so Tab leaves the menu and the focus moving out closes it (useDismiss in TakeRow). */
function onKey(e: KeyboardEvent): void {
  if (!['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(e.key)) return
  e.preventDefault()
  const items = [...(el.value?.querySelectorAll<HTMLElement>('[role=menuitem]') ?? [])]
  if (!items.length) return
  const i = items.indexOf(document.activeElement as HTMLElement)
  const to = e.key === 'Home' ? 0 : e.key === 'End' ? items.length - 1
    : (i + (e.key === 'ArrowDown' ? 1 : items.length - 1)) % items.length
  items[to]?.focus()
}
const ITEM = 'flex h-8 w-full items-center gap-2.5 rounded-md px-2 text-start text-[13px] text-text hover:bg-accent1/15 focus:bg-accent1/15 focus:outline-none'
const HEAD = 'px-2 pb-1 pt-2 text-xs text-text-dim/80'
const ICON = 'h-4 w-4 shrink-0 text-text-dim'
</script>

<template>
  <div
    ref="el" role="menu" :aria-label="props.n != null ? t('create.takeMenu', { n: props.n }) : t('create.more')" class="absolute end-0 z-30 w-72 max-w-[calc(100vw-2rem)] rounded-xl border border-border bg-panel-2 p-1 shadow-2xl"
    :class="[up ? 'bottom-full mb-1' : 'top-full mt-1', maxH != null ? 'overflow-y-auto' : '']"
    :style="{ transform: shift ? `translateY(-${shift}px)` : undefined, maxHeight: maxH != null ? `${maxH}px` : undefined }" @keydown="onKey"
  >
    <div role="group" :aria-labelledby="`${uid}-more`">
      <p :id="`${uid}-more`" :class="[HEAD, '!pt-1']">{{ t('create.menu.groups.more') }}</p>
      <button type="button" role="menuitem" tabindex="-1" :class="ITEM" :title="t('create.menu.reuseTip')" @click="emit('act', 'reuse')"><ReuseIcon :class="ICON" />{{ t('create.reuseInForm') }}</button>
      <button v-if="canContinue" type="button" role="menuitem" tabindex="-1" :class="ITEM" @click="emit('act', 'continue')"><ContinueIcon :class="ICON" />{{ t('create.continueSong') }}</button>
      <template v-if="playable && saved">
        <button v-if="canRetake" type="button" role="menuitem" tabindex="-1" :class="ITEM" :title="t('aceMusic.retake.tip')" @click="emit('act', 'retake')"><RepaintIcon :class="ICON" /><span class="truncate">{{ t('aceMusic.retake.menu') }}</span></button>
        <button v-if="canCover" type="button" role="menuitem" tabindex="-1" :class="ITEM" :title="t('aceMusic.cover.tip')" @click="emit('act', 'cover')"><SparklesIcon :class="ICON" /><span class="truncate">{{ t('aceMusic.cover.menu') }}</span></button>
      </template>
    </div>

    <!-- the take's notes, all in one place: look at them, sing them with an engine, download them -->
    <template v-if="hasScore && playable">
      <div class="mx-1 my-1 h-px bg-border" role="separator"></div>
      <div role="group" :aria-labelledby="`${uid}-notes`">
        <p :id="`${uid}-notes`" :class="[HEAD, 'truncate']" :title="notesHead ? `${t('create.menu.groups.notes')} · ${notesHead}` : undefined">
          {{ t('create.menu.groups.notes') }}<template v-if="notesHead"> · {{ notesHead }}</template>
        </p>
        <button type="button" role="menuitem" tabindex="-1" :class="ITEM" :title="t('create.menu.viewNotesTip')" @click="emit('act', 'notes')"><ScoreIcon name="notes" :class="ICON" />{{ t('create.menu.viewNotes') }}</button>
        <!-- "Sing to these notes": the words and the style go to the form, the notes to its card; which engine sings -->
        <div v-if="singEngines?.length" class="flex min-h-8 items-center gap-2.5 px-2 text-[13px] text-text" :title="t('create.menu.singNotesTip')">
          <ScoreIcon name="import" :class="ICON" /><span class="me-auto truncate">{{ t('create.menu.singNotes') }}</span>
          <button
            v-for="e in singEngines" :key="e" type="button" role="menuitem" tabindex="-1"
            class="rounded-md border border-border px-1.5 py-0.5 text-[11.5px] font-medium text-text-dim hover:bg-accent1/15 hover:text-text focus:bg-accent1/15 focus:outline-none"
            :aria-label="t('create.menu.singNotesWith', { engine: e === 'yue2' ? 'YuE2' : 'ACE Music' })" @click="emit('act', 'sing', e)"
          >{{ ENGINE_NAME[e] }}</button>
        </div>
        <!-- the take's notes as a file: as written, or for a DAW / a notation program -->
        <div class="flex h-8 items-center gap-2.5 px-2 text-[13px] text-text">
          <DownloadIcon :class="ICON" /><span class="me-auto">{{ t('create.menu.downloadNotes') }}</span>
          <button
            v-for="f in SCORE_FORMATS" :key="f" type="button" role="menuitem" tabindex="-1"
            class="rounded-md border border-border px-1.5 py-0.5 text-[11.5px] font-medium text-text-dim hover:bg-accent1/15 hover:text-text focus:bg-accent1/15 focus:outline-none"
            :aria-label="t('aceMusic.export.as', { format: SCORE_FORMAT_LABEL[f] })" @click="emit('act', 'score', f)"
          >{{ f === 'musicxml' ? 'XML' : SCORE_FORMAT_LABEL[f] }}</button>
        </div>
      </div>
    </template>

    <div class="mx-1 my-1 h-px bg-border" role="separator"></div>
    <div role="group" :aria-labelledby="`${uid}-parse`">
      <p :id="`${uid}-parse`" :class="HEAD">{{ t('create.menu.groups.parse') }}</p>
      <template v-if="playable && saved">
        <button type="button" role="menuitem" tabindex="-1" :class="ITEM" :title="t('create.menu.stems')" @click="emit('act', 'stems')"><SplitStemsIcon :class="ICON" />{{ t('create.menu.stemsShort') }}</button>
        <button v-if="canMidi" type="button" role="menuitem" tabindex="-1" :class="[ITEM, '!h-auto min-h-8 py-1']" @click="emit('act', 'midi')">
          <KeyboardIcon :class="ICON" />
          <span class="min-w-0"><span class="block truncate">{{ t('create.menu.midi') }}</span><span class="block truncate text-[11.5px] text-text-dim">{{ t('create.menu.midiHint') }}</span></span>
        </button>
      </template>
      <button type="button" role="menuitem" tabindex="-1" :class="ITEM" @click="emit('act', 'style')"><LyricsIcon :class="ICON" />{{ t('create.styleAndLyrics') }}</button>
    </div>

    <div class="mx-1 my-1 h-px bg-border" role="separator"></div>
    <div role="group" :aria-labelledby="`${uid}-file`">
      <p :id="`${uid}-file`" :class="HEAD">{{ t('create.menu.groups.file') }}</p>
      <template v-if="playable">
        <!-- a saved take: download in a format (converted by the server); the remembered one is lit -->
        <div v-if="saved" class="flex h-8 items-center gap-2.5 px-2 text-[13px] text-text">
          <DownloadIcon :class="ICON" /><span class="me-auto">{{ t('create.download') }}</span>
          <button
            v-for="f in DOWNLOAD_FORMATS" :key="f" type="button" role="menuitem" tabindex="-1"
            class="rounded-md border px-1.5 py-0.5 text-[11.5px] font-medium uppercase hover:bg-accent1/15 focus:bg-accent1/15 focus:outline-none"
            :class="f === downloadFormat ? 'border-accent1/60 text-text' : 'border-border text-text-dim'"
            :aria-label="t('create.downloadAs', { format: f.toUpperCase() })" :title="t(`create.formatHint.${f}`)"
            @click="emit('act', 'download', f)"
          >{{ f }}</button>
        </div>
        <button v-else type="button" role="menuitem" tabindex="-1" :class="ITEM" @click="emit('act', 'download')"><DownloadIcon :class="ICON" />{{ t('create.download') }}</button>
      </template>
      <button
        type="button" role="menuitem" tabindex="-1" :class="[ITEM, armed ? 'bg-status-failed/15 text-status-failed' : 'text-status-failed']" @click="onDelete"
      ><TrashIcon class="h-4 w-4 shrink-0" />{{ deleteLabel }}</button>
    </div>

    <template v-if="playable">
      <div class="mx-1 my-1 h-px bg-border" role="separator"></div>
      <p class="px-2 pb-1.5 pt-1 text-[11.5px] leading-relaxed text-text-dim">
        <template v-if="take.seed != null">{{ t('create.menu.seed') }} <span class="tabular-nums text-text">{{ take.seed }}</span><br></template>
        {{ t('create.menu.made', { when: `${made.day}, ${made.time}`, len: formatClock(take.durationSec) }) }}<template v-if="take.wallSec">, {{ t('create.menu.took', { s: Math.round(take.wallSec) }) }}</template>
      </p>
    </template>
  </div>
</template>
