<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, useId } from 'vue'
import { useI18n } from 'vue-i18n'
import type { Take } from '../../composables/useTakes'
import { FORMAT_LABEL, downloadFormat } from '../../composables/useTrackDownload'
import type { DownloadFormat } from '../../composables/useTrackDownload'
import { SCORE_FORMATS, SCORE_FORMAT_LABEL } from '../../utils/scoreExport'
import type { ScoreFormat } from '../../utils/scoreExport'
import type { SingEngine } from '../../composables/useSingFromNotes'
import { formatClock, formatDayTime } from '../../composables/formatCreated'
import ReuseIcon from '../../components/shared/icons/ReuseIcon.vue'
import ContinueIcon from '../../components/shared/icons/ContinueIcon.vue'
import PencilIcon from '../../components/shared/icons/PencilIcon.vue'
import RedoIcon from '../../components/shared/icons/RedoIcon.vue'
import WaveIcon from '../../components/shared/icons/WaveIcon.vue'
import SparklesIcon from '../../components/shared/icons/SparklesIcon.vue'
import ScoreIcon from '../../components/score/ScoreIcon.vue'
import ChevronIcon from '../../components/shared/icons/ChevronIcon.vue'
import MicIcon from '../../components/shared/icons/MicIcon.vue'
import DownloadIcon from '../../components/shared/icons/DownloadIcon.vue'
import SplitStemsIcon from '../../components/shared/icons/SplitStemsIcon.vue'
import KeyboardIcon from '../../components/shared/icons/KeyboardIcon.vue'
import LyricsIcon from '../../components/shared/icons/LyricsIcon.vue'
import TrashIcon from '../../components/shared/icons/TrashIcon.vue'

/**
 * What can be done with one take. The three things done with a finished song come first (change it, change its voice, check
 * its words), then making more of it, then the file; taking it apart and its notes are folded. Its facts at the bottom;
 * deleting last and in red, on a second click of the same item. The song's own actions (rename, compare, delete all) live
 * in the song's header, not here.
 */
export type TakeAction = 'reuse' | 'continue' | 'notes' | 'sing' | 'download' | 'stems' | 'midi' | 'style' | 'delete'
  | 'change' | 'remix' | 'compare' | 'cover' | 'score' | 'voice' | 'words' | 'wordsAgain' | 'other'
/** `canCover`: ACE Music is installed, so a saved take can be covered or remixed with it ("Change the song" is always
 *  there and says itself what it lacks); `changed`: the take was changed from another one, to be compared with it. `canVoice`, `canWords`: the backend knows these tools (what an
 *  install lacks they say themselves); `checked`: its words were checked before. `singEngines`: the engines "Sing to these notes" can take its notes to (none: only looked
 *  at); `notesHead`: what the notes group says after its name (bars, who wrote them). */
const props = defineProps<{
  take: Take; hasScore: boolean; canMidi: boolean; canContinue?: boolean; canCover?: boolean; changed?: boolean
  canVoice?: boolean; canWords?: boolean; checked?: boolean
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
/** `up` once chosen stays: a group unfolded in an open menu must not throw it to the other side. */
async function place(): Promise<void> {
  shift.value = 0
  maxH.value = null
  await nextTick()
  const r = el.value?.getBoundingClientRect()
  if (!r) return
  const floor = window.innerHeight - 88
  const ceil = (parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--header-h')) || 64) + 8
  if (up.value) {
    if (r.top < ceil) maxH.value = Math.max(160, Math.round(r.bottom - ceil))
    return
  }
  if (r.bottom <= floor) return
  shift.value = Math.round(Math.min(r.bottom - floor, Math.max(0, r.top - ceil)))
  if (r.height > floor - ceil) maxH.value = Math.max(160, Math.round(floor - ceil))
}
onMounted(async () => {
  await nextTick()
  const r = el.value?.getBoundingClientRect()
  if (r) {
    const floor = window.innerHeight - 88
    const ceil = (parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--header-h')) || 64) + 8
    const row = (el.value?.offsetParent as HTMLElement | null)?.getBoundingClientRect()
    if (r.bottom > floor && r.height <= (row?.top ?? r.top) - 4 - ceil) up.value = true
  }
  await place()
  el.value?.querySelector<HTMLElement>('[role=menuitem]')?.focus()
})
/** Taking the take apart and its notes: folded, they are not needed every time. */
const partsOpen = ref(false)
async function toggleParts(): Promise<void> {
  partsOpen.value = !partsOpen.value
  await nextTick()
  await place()
  el.value?.querySelector<HTMLElement>('[data-fold]')?.scrollIntoView({ block: 'nearest' })
}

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
    <!-- a finished song: a part of it changed, another voice, its words checked -->
    <template v-if="playable && saved">
      <button type="button" role="menuitem" tabindex="-1" :class="[ITEM, '!h-auto min-h-8 py-1']" :title="t('aceMusic.change.tip')" @click="emit('act', 'change')">
        <PencilIcon :class="ICON" />
        <span class="min-w-0"><span class="block truncate">{{ t('aceMusic.change.menu') }}</span><span class="block truncate text-[11.5px] text-text-dim">{{ t('aceMusic.change.menuSub') }}</span></span>
      </button>
      <button v-if="canVoice" type="button" role="menuitem" tabindex="-1" :class="[ITEM, '!h-auto min-h-8 py-1']" @click="emit('act', 'voice')">
        <MicIcon :class="ICON" />
        <span class="min-w-0"><span class="block truncate">{{ t('aceMusic.voice.title') }}</span><span class="block truncate text-[11.5px] text-text-dim">{{ t('aceMusic.voice.menuSub') }}</span></span>
      </button>
      <button v-if="canWords" type="button" role="menuitem" tabindex="-1" :class="[ITEM, '!h-auto min-h-8 py-1']" @click="emit('act', checked ? 'wordsAgain' : 'words')">
        <LyricsIcon :class="ICON" />
        <span class="min-w-0"><span class="block truncate">{{ t(checked ? 'words.checkMore' : 'words.check') }}</span><span class="block truncate text-[11.5px] text-text-dim">{{ t('words.menuSub') }}</span></span>
      </button>
      <button v-if="changed" type="button" role="menuitem" tabindex="-1" :class="ITEM" @click="emit('act', 'compare')"><WaveIcon :class="ICON" /><span class="truncate">{{ t('aceMusic.change.compare.menu') }}</span></button>
      <div class="mx-1 my-1 h-px bg-border" role="separator"></div>
    </template>
    <button type="button" role="menuitem" tabindex="-1" :class="ITEM" :title="t('create.menu.reuseTip')" @click="emit('act', 'reuse')"><ReuseIcon :class="ICON" />{{ t('create.reuseInForm') }}</button>
    <button v-if="canContinue" type="button" role="menuitem" tabindex="-1" :class="ITEM" @click="emit('act', 'continue')"><ContinueIcon :class="ICON" />{{ t('create.continueSong') }}</button>
    <template v-if="playable && saved && canCover">
      <button type="button" role="menuitem" tabindex="-1" :class="ITEM" :title="t('aceMusic.remix.tip')" @click="emit('act', 'remix')"><RedoIcon :class="ICON" /><span class="truncate">{{ t('aceMusic.remix.menu') }}</span></button>
      <button type="button" role="menuitem" tabindex="-1" :class="ITEM" :title="t('aceMusic.cover.tip')" @click="emit('act', 'cover')"><SparklesIcon :class="ICON" /><span class="truncate">{{ t('aceMusic.cover.menu') }}</span></button>
    </template>

    <template v-if="playable">
      <div class="mx-1 my-1 h-px bg-border" role="separator"></div>
      <!-- a saved take: in the remembered format, or anything else it can be saved as (the download window) -->
      <div v-if="saved" class="flex gap-1">
        <button type="button" role="menuitem" tabindex="-1" :class="[ITEM, 'min-w-0 flex-1']" @click="emit('act', 'download')"><DownloadIcon :class="ICON" /><span class="truncate">{{ t('create.downloadAs', { format: FORMAT_LABEL[downloadFormat] }) }}</span></button>
        <button type="button" role="menuitem" tabindex="-1" :class="[ITEM, '!w-auto shrink-0 text-text-dim']" :title="t('downloadDialog.otherSub')" @click="emit('act', 'other')">{{ t('downloadDialog.other') }}</button>
      </div>
      <button v-else type="button" role="menuitem" tabindex="-1" :class="ITEM" @click="emit('act', 'download')"><DownloadIcon :class="ICON" />{{ t('create.download') }}</button>
      <button type="button" role="menuitem" tabindex="-1" data-fold :class="ITEM" :aria-expanded="partsOpen" :aria-controls="`${uid}-parts`" @click="toggleParts"><SplitStemsIcon :class="ICON" /><span class="me-auto truncate">{{ t('create.menu.parts') }}</span><ChevronIcon class="h-3.5 w-3.5 shrink-0 text-text-dim transition-transform motion-reduce:transition-none" :class="partsOpen ? 'rotate-180' : ''" /></button>
      <div v-if="partsOpen" :id="`${uid}-parts`" role="group" :aria-label="t('create.menu.parts')" class="ps-3">
        <template v-if="saved">
          <button type="button" role="menuitem" tabindex="-1" :class="ITEM" @click="emit('act', 'stems')"><SplitStemsIcon :class="ICON" /><span class="truncate">{{ t('create.menu.split') }}</span></button>
          <button v-if="canMidi" type="button" role="menuitem" tabindex="-1" :class="ITEM" :title="t('create.menu.midiHint')" @click="emit('act', 'midi')"><KeyboardIcon :class="ICON" /><span class="truncate">{{ t('create.menu.midi') }}</span></button>
        </template>
        <!-- its notes: look at them, sing them with an engine, download them -->
        <template v-if="hasScore">
          <p :class="[HEAD, 'truncate']" :title="notesHead ? `${t('create.menu.groups.notes')} · ${notesHead}` : undefined">{{ t('create.menu.groups.notes') }}<template v-if="notesHead"> · {{ notesHead }}</template></p>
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
        </template>
        <button type="button" role="menuitem" tabindex="-1" :class="ITEM" @click="emit('act', 'style')"><LyricsIcon :class="ICON" />{{ t('create.styleAndLyrics') }}</button>
      </div>
    </template>
    <button v-else type="button" role="menuitem" tabindex="-1" :class="ITEM" @click="emit('act', 'style')"><LyricsIcon :class="ICON" />{{ t('create.styleAndLyrics') }}</button>

    <div class="mx-1 my-1 h-px bg-border" role="separator"></div>
    <button
      type="button" role="menuitem" tabindex="-1" :class="[ITEM, armed ? 'bg-status-failed/15 text-status-failed' : 'text-status-failed']" @click="onDelete"
    ><TrashIcon class="h-4 w-4 shrink-0" />{{ deleteLabel }}</button>

    <template v-if="playable">
      <div class="mx-1 my-1 h-px bg-border" role="separator"></div>
      <p class="px-2 pb-1.5 pt-1 text-[11.5px] leading-relaxed text-text-dim">
        <template v-if="take.seed != null">{{ t('create.menu.seed') }} <span class="tabular-nums text-text">{{ take.seed }}</span><br></template>
        {{ t('create.menu.made', { when: `${made.day}, ${made.time}`, len: formatClock(take.durationSec) }) }}<template v-if="take.wallSec">, {{ t('create.menu.took', { s: Math.round(take.wallSec) }) }}</template>
      </p>
    </template>
  </div>
</template>
