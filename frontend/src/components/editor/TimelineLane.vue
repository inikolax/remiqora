<script setup lang="ts">
import { ref, computed } from 'vue'
import { useI18n } from 'vue-i18n'
import type { ChannelSettings } from '../../audio/mixerEngine'
import { clipBuffer } from '../../audio/timelineTypes'
import type { Clip, EditorTool, TimelineLane } from '../../audio/timelineTypes'
import TimelineClip from './TimelineClip.vue'
import SplitStemsIcon from '../shared/icons/SplitStemsIcon.vue'
import UploadIcon from '../shared/icons/UploadIcon.vue'
import { TRACK_COLORS } from '../../utils/trackColors'
import SoundMenu from '../sampler/SoundMenu.vue'
import ScorePopover from '../score/ScorePopover.vue'
import { MAX_CLIP_BARS, barSecAt, clipBpm, newLaneSound } from '../../audio/noteClips'
import type { DrumSound, InstrumentSound } from '../../audio/samplerProject'

const props = defineProps<{
  lane: TimelineLane
  selected: boolean
  /** Just added: marked for a moment so the eye finds it. */
  flash?: boolean
  pxPerSecond: number
  buffers: Map<string, AudioBuffer>
  snapCandidates: number[]
  gridStepSec: number
  /** Step the grid lines are drawn at (the snap step thinned out when too dense); the snap step when missing. */
  lineStepSec?: number
  /** Step of the labelled ruler marks: those grid lines are drawn stronger. */
  majorStepSec: number
  snapEnabled: boolean
  tool: EditorTool
  /** Track height in px (the editor's vertical zoom). */
  heightPx: number
  selectedClipId: string | null
  widthPx: number
  level: { peak: number; clipping: boolean; peakL: number; peakR: number }
  /** The lane plays one whole library track, so it can be split into stems. */
  canSplit?: boolean
  /** A split in progress or failed (EditorPage polls Demucs). */
  split?: { status: 'queued' | 'running' | 'failed'; error: string | null } | null
  /** An instrument or drum lane whose sound could not be loaded (its track was deleted): a built-in one plays. */
  soundMissing?: boolean
  /** The lane's sound comes from a library track that is in the trash. */
  soundTrashed?: boolean
  /** "Freeze to audio" under way, or failed (EditorPage renders and uploads). */
  freezing?: { status: 'running' | 'failed'; error: string | null } | null
}>()

/** An instrument or drum lane: note clips, a sound button in the header, no audio files. */
const noteLane = computed(() => props.lane.kind === 'instrument' || props.lane.kind === 'drums')
const laneSound = computed(() => props.lane.sound ?? newLaneSound(props.lane.kind === 'drums' ? 'drums' : 'instrument'))
const lanePitches = computed(() => props.lane.clips.flatMap((c) => (c.notes ?? []).map((n) => n.note)))
/** The cap for a clip's right edge: an audio clip's source; a note clip can be drawn out to the longest clip (past its
 *  content it repeats it: EditorPage turns "Repeat the content" on). */
function capOf(clip: Clip): number | undefined {
  if (clip.type === 'midi') return MAX_CLIP_BARS * barSecAt(clipBpm(clip))
  return clip.sourceUrl ? props.buffers.get(clip.sourceUrl)?.duration : undefined
}
function onSound(v: InstrumentSound | DrumSound): void {
  emit('setSound', v)
}
/** Frozen to audio: the lane plays one audio clip; its notes wait for "Unfreeze". */
const frozen = computed(() => noteLane.value && !!props.lane.frozen)
/** A double-click on the lane's empty space: a new note clip there. */
function onAreaDblClick(e: MouseEvent): void {
  if (!noteLane.value || frozen.value || e.target !== e.currentTarget) return
  const rect = (e.currentTarget as HTMLElement).getBoundingClientRect()
  emit('newNoteClip', Math.max(0, (e.clientX - rect.left) / props.pxPerSecond))
}

const theme = computed(() => TRACK_COLORS.find(c => c.id === props.lane.colorId) || TRACK_COLORS[0])
const drumLane = computed(() => props.lane.kind === 'drums')
/** The track's colour: its strip at the left opens the palette. */
const paletteOpen = ref(false)
const stripEl = ref<HTMLElement | null>(null)
const colorName = (id: string): string => t(`timeline.colors.${id}`)
function pickColor(id: string): void {
  paletteOpen.value = false
  emit('updateColor', id)
}

const emit = defineEmits<{
  'update:settings': [settings: ChannelSettings]
  rename: [name: string]
  moveClip: [payload: { clipId: string; timelineStart: number }]
  trimClip: [payload: { clipId: string; trimStart: number; trimEnd: number; timelineStart: number }]
  fadeClip: [payload: { clipId: string; fadeInDuration?: number; fadeOutDuration?: number }]
  toggleWarp: [payload: { clipId: string; enabled: boolean }]
  toggleMute: [payload: { clipId: string; enabled: boolean }]
  toggleSolo: [payload: { clipId: string; enabled: boolean }]
  updateColor: [colorId: string]
  dragEnd: []
  selectClip: [clipId: string]
  removeClip: [clipId: string]
  cutClip: [payload: { clipId: string; time: number }]
  eraseClip: [payload: { clipId: string; from: number; to: number }]
  removeLane: []
  dropAudio: [payload: { file: File; timelineStart: number }]
  selectLane: []
  splitStems: []
  cancelSplit: []
  /** A new note clip at this time (null: at the playhead). */
  newNoteClip: [time: number | null]
  /** A note clip's piano roll. */
  openRoll: [clipId: string]
  setSound: [sound: InstrumentSound | DrumSound]
  /** A clip's menu (right-click or its "⋯" button). */
  clipMenu: [payload: { clipId: string; where: { x: number; y: number } | HTMLElement }]
  /** "Freeze to audio", "Unfreeze", and dismissing a failed freeze. */
  freeze: []
  unfreeze: []
  dismissFreeze: []
  /** "Write a part" on this track (the button it opens from). */
  writePart: [anchor: HTMLElement]
}>()

const { t } = useI18n()

const isDragOver = ref(false)

function onDrop(e: DragEvent) {
  isDragOver.value = false
  const file = e.dataTransfer?.files?.[0]
  if (!file) return
  const rect = (e.currentTarget as HTMLElement).getBoundingClientRect()
  const x = Math.max(0, e.clientX - rect.left)
  const timelineStart = Math.max(0, x / props.pxPerSecond)
  emit('dropAudio', { file, timelineStart })
}

import { useEditorStore } from '../../stores/editor'

const store = useEditorStore()

// Keyboard focus anywhere in the header selects the track, which is what
// brings up its channel strip. Mouse clicks on M/S/x keep not selecting it.
function onHeaderFocus(e: FocusEvent): void {
  const el = e.target as HTMLElement
  const isTextInput = el.tagName === 'INPUT' && (el as HTMLInputElement).type === 'text'
  if (isTextInput || el.matches(':focus-visible')) emit('selectLane')
}

function bufferFor(clip: Clip): { buffer: AudioBuffer; sf: number } | null {
  return clipBuffer(clip, store.project.bpm, props.buffers)
}
</script>

<template>
  <div
    :data-lane-id="lane.id"
    class="lane-row flex shrink-0 border-b border-border/40 group hover:bg-white/[0.02] transition-colors" :class="flash && 'lane-flash'"
    :style="{ minHeight: heightPx + 'px' }"
  >
    <!-- one Tab stop for the header's controls; Left / Right move between them (v-toolbar) -->
    <div
      v-toolbar
      class="w-56 min-w-0 shrink-0 flex flex-col justify-center gap-1 overflow-hidden border-r py-1 pe-1.5 ps-3 transition-colors cursor-pointer track-header sticky left-0 z-10 bg-panel-2"
      :class="selected ? '' : 'border-border/40'"
      role="group"
      :aria-label="lane.name"
      @click="emit('selectLane')"
      @focusin="onHeaderFocus"
    >
      <!-- the track's colour, a strip at the left: a click opens the palette -->
      <button
        ref="stripEl" type="button" class="lane-strip absolute left-0 top-0 bottom-0 w-2"
        :class="selected ? 'opacity-100' : 'opacity-60 hover:opacity-100'"
        :style="{ backgroundColor: theme.baseHex, boxShadow: selected ? `0 0 8px ${theme.baseHex}` : undefined }"
        :title="t('timeline.trackColor', { color: colorName(theme.id) })" :aria-label="t('timeline.trackColor', { color: colorName(theme.id) })"
        aria-haspopup="dialog" :aria-expanded="paletteOpen"
        @click.stop="paletteOpen = !paletteOpen"
      ></button>
      <ScorePopover :open="paletteOpen" :anchor="stripEl" :label="t('timeline.trackColorTitle')" :width="196" @close="paletteOpen = false">
        <div class="grid grid-cols-5 gap-1 p-2" role="radiogroup" :aria-label="t('timeline.trackColorTitle')">
          <button
            v-for="c in TRACK_COLORS" :key="c.id" type="button" role="radio" :aria-checked="lane.colorId === c.id"
            class="flex h-8 w-8 items-center justify-center rounded-md hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-accent1"
            :title="colorName(c.id)" :aria-label="colorName(c.id)" @click="pickColor(c.id)"
          ><span class="h-4 w-4 rounded-full" :class="lane.colorId === c.id || (!lane.colorId && c.id === theme.id) ? 'ring-2 ring-white' : ''" :style="{ backgroundColor: c.baseHex }"></span></button>
        </div>
      </ScorePopover>
      <!-- the lane's level while it plays: a thin bar along the bottom of the header (red when it clips) -->
      <div class="pointer-events-none absolute inset-x-0 bottom-0 h-[2px]" aria-hidden="true">
        <div
          class="h-full transition-[width] duration-75"
          :class="level.clipping ? 'bg-status-failed' : ''"
          :style="{ width: Math.min(100, Math.pow(level.peak, 0.5) * 100) + '%', backgroundColor: level.clipping ? undefined : theme.baseHex }"
        ></div>
      </div>
      
      <!-- Row 1: Name, Mute, Solo -->
      <div class="flex items-center gap-1">
        <!-- the header is narrow: the whole name is in the tooltip -->
        <input
          :value="lane.name"
          :title="lane.name"
          :placeholder="t('timeline.trackNamePlaceholder')"
          class="flex-1 min-w-0 rounded border border-transparent bg-panel/50 px-1 py-0.5 text-xs font-medium text-text focus:border-accent1/50 focus:bg-panel focus:outline-none focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-accent1 focus-visible:outline-offset-1 transition-colors"
          @input="emit('rename', ($event.target as HTMLInputElement).value)"
          @change="emit('dragEnd')"
        />
        <button
          type="button"
          class="lh-btn text-[11px] font-medium"
          :class="lane.settings.muted ? 'lh-on-mute' : ''"
          :aria-pressed="!!lane.settings.muted"
          :aria-label="t('timeline.muteTrack')"
          :title="t('timeline.muteTrack')"
          @click.stop="emit('update:settings', { ...lane.settings, muted: !lane.settings.muted }); emit('dragEnd')"
        >
          M
        </button>
        <button
          type="button"
          class="lh-btn text-[11px] font-medium"
          :class="lane.settings.solo ? 'lh-on-solo' : ''"
          :aria-pressed="!!lane.settings.solo"
          :aria-label="t('timeline.soloTrack')"
          :title="t('timeline.soloTrack')"
          @click.stop="emit('update:settings', { ...lane.settings, solo: !lane.settings.solo }); emit('dragEnd')"
        >
          S
        </button>
        <button
          v-if="noteLane && !frozen && !freezing"
          type="button"
          class="lh-btn text-[12px] leading-none"
          :disabled="!lane.clips.length"
          :aria-label="t('sampler.editor.freeze.action')"
          :title="`${t('sampler.editor.freeze.action')}. ${t('sampler.editor.freeze.tip')}`"
          @click.stop="emit('freeze')"
        >❄</button>
        <button
          v-if="noteLane && !frozen"
          type="button"
          class="lh-btn text-[12px] leading-none"
          :aria-label="t('sampler.editor.writePart.open')"
          :title="t('sampler.editor.writePart.openTip')"
          @click.stop="emit('writePart', $event.currentTarget as HTMLElement)"
        >✎</button>
        <button
          v-if="!noteLane && canSplit && (!split || split.status === 'failed')"
          type="button"
          class="lh-btn"
          :aria-label="t('timeline.splitStems')"
          :title="t('timeline.splitStems')"
          @click.stop="emit('splitStems')"
        >
          <SplitStemsIcon class="h-3.5 w-3.5" />
        </button>
      </div>

      <!-- an instrument or drum lane: its sound -->
      <div v-if="frozen" class="flex min-w-0 items-center gap-1.5 px-0.5" @click.stop>
        <span class="shrink-0 rounded border border-sky-300/30 px-1 text-[11px] leading-[18px] text-sky-200/80" :title="t('sampler.editor.freeze.tip')">❄ {{ t('sampler.editor.freeze.badge') }}</span>
        <button type="button" class="min-w-0 truncate text-[11px] text-text-dim underline-offset-2 hover:text-text hover:underline" :title="t('sampler.editor.freeze.unfreezeTip')" @click="emit('unfreeze')">{{ t('sampler.editor.freeze.unfreeze') }}</button>
      </div>
      <div v-else-if="noteLane" class="flex min-w-0 items-center gap-1 px-0.5" @click.stop>
        <SoundMenu
          :model-value="laneSound" :kind="lane.kind === 'drums' ? 'drums' : 'instrument'" :target="`editor:${lane.id}`" :pitches="lanePitches"
          :clips="lane.clips" compact @update:model-value="onSound"
        />
        <span v-if="soundMissing" class="truncate text-[11px] text-status-failed" :title="t('sampler.editor.soundMissingHint')">{{ t('sampler.editor.soundMissing') }}</span>
        <span v-else-if="soundTrashed" class="truncate text-[11px] text-status-queued" :title="t('editor.soundInTrashHint')">{{ t('editor.soundInTrash') }}</span>
      </div>

      <!-- while the lane is being frozen to audio (or when it failed: nothing changed then) -->
      <div v-if="freezing" class="flex items-center gap-1.5 px-0.5 text-[11px]" :class="freezing.status === 'failed' ? 'text-status-failed' : 'text-text-dim'" role="status">
        <span v-if="freezing.status !== 'failed'" class="inline-block h-3 w-3 shrink-0 animate-spin rounded-full border-2 border-accent1 border-t-transparent" aria-hidden="true"></span>
        <span class="min-w-0 flex-1 truncate" :title="freezing.error ?? undefined">{{ freezing.status === 'failed' ? (freezing.error || t('sampler.editor.freeze.failedShort')) : t('sampler.editor.freeze.running') }}</span>
        <button
          v-if="freezing.status === 'failed'" type="button" class="shrink-0 hover:text-text"
          :aria-label="t('timeline.splitDismiss')" :title="t('timeline.splitDismiss')" @click.stop="emit('dismissFreeze')"
        >✕</button>
      </div>

      <!-- Row 3 while splitting into stems (or when it failed) -->
      <div v-if="split" class="flex items-center gap-1.5 px-0.5 text-[11px]" :class="split.status === 'failed' ? 'text-status-failed' : 'text-text-dim'" role="status">
        <span v-if="split.status !== 'failed'" class="inline-block h-3 w-3 shrink-0 animate-spin rounded-full border-2 border-accent1 border-t-transparent" aria-hidden="true"></span>
        <span class="min-w-0 flex-1 truncate" :title="split.error ?? undefined">
          {{ split.status === 'failed' ? t('timeline.splitFailed') : split.status === 'queued' ? t('timeline.splitQueued') : t('timeline.splitRunning') }}
        </span>
        <button
          type="button"
          class="shrink-0 hover:text-text"
          :aria-label="split.status === 'failed' ? t('timeline.splitDismiss') : t('timeline.splitCancel')"
          :title="split.status === 'failed' ? t('timeline.splitDismiss') : t('timeline.splitCancel')"
          @click.stop="emit('cancelSplit')"
        >✕</button>
      </div>

      <!-- Row 2: Vol, Range, Delete -->
      <div class="flex items-center gap-1.5 px-0.5">
        <span class="text-[11px] text-text-dim font-bold tracking-wider" aria-hidden="true">{{ t('timeline.volume') }}</span>
        <input
          type="range"
          min="0" max="1.5" step="0.01"
          :value="lane.settings.volume"
          :aria-label="t('timeline.trackVolume', { name: lane.name })"
          @input="emit('update:settings', { ...lane.settings, volume: Number(($event.target as HTMLInputElement).value) })"
          @change="emit('dragEnd')"
          class="flex-1 min-w-0 h-1 bg-panel-2 rounded-full appearance-none accent-accent1"
          @click.stop
        />
        <!-- shown on the track under the pointer, in focus or selected; neutral until hovered -->
        <button
          type="button"
          class="lh-btn lh-del text-[11px]"
          :class="selected ? 'opacity-100' : 'opacity-0 group-hover:opacity-100 focus-visible:opacity-100'"
          :aria-label="t('timeline.removeTrack')"
          :title="t('timeline.removeTrack')"
          @click.stop="emit('removeLane')"
        >
          ✕
        </button>
      </div>
    </div>

    <div
      class="relative isolate flex-1 overflow-hidden transition-colors ml-3"
      :class="isDragOver ? 'bg-accent1/10 ring-2 ring-inset ring-accent1' : ''"
      :style="{ minWidth: widthPx + 'px' }"
      @dragover.prevent="isDragOver = true"
      @dragleave="isDragOver = false"
      @drop.prevent.stop="onDrop"
      @dblclick="onAreaDblClick"
    >
      <!-- Grid background -->
      <div 
        class="pointer-events-none absolute inset-0 w-full"
        :style="{
          backgroundSize: `${majorStepSec * pxPerSecond}px 100%, ${(lineStepSec ?? gridStepSec) * pxPerSecond}px 100%`,
          backgroundImage: 'linear-gradient(to right, rgba(255,255,255,0.16) 1px, transparent 1px), linear-gradient(to right, rgba(255,255,255,0.06) 1px, transparent 1px)'
        }"
      ></div>

      <!-- Drop hint overlay -->
      <div v-if="isDragOver" class="pointer-events-none absolute inset-0 z-10 flex items-center justify-center">
        <span class="flex items-center gap-2 rounded-lg bg-accent1/80 px-4 py-2 text-sm font-medium text-white shadow-lg">
          <UploadIcon class="h-4 w-4 shrink-0" />
          {{ t('timeline.dropHint') }}
        </span>
      </div>
      <!-- an empty instrument or drum lane: a first clip at the playhead -->
      <button
        v-if="noteLane && !frozen && !lane.clips.length"
        type="button"
        class="absolute left-2 top-1/2 z-[1] -translate-y-1/2 rounded-md border border-dashed border-border/70 bg-panel/60 px-2 py-1 text-[11px] text-text-dim hover:border-accent1/60 hover:text-text"
        :title="drumLane ? t('sampler.editor.addBeatTip') : t('sampler.editor.addNotesTip')"
        @click.stop="emit('newNoteClip', null)"
      >+ {{ drumLane ? t('sampler.editor.addBeat') : t('sampler.editor.addNotes') }}</button>
      <TimelineClip
        v-for="clip in lane.clips"
        :key="clip.id"
        :clip="clip"
        :px-per-second="pxPerSecond"
        :buffer="bufferFor(clip)?.buffer ?? null"
        :buffer-stretch="bufferFor(clip)?.sf ?? 1"
        :source-duration="capOf(clip)"
        :note-clip="clip.type === 'midi'"
        :snap-candidates="snapCandidates"
        :grid-step-sec="gridStepSec"
        :snap-enabled="snapEnabled"
        :selected="selectedClipId === clip.id"
        :tool="tool"
        :height-px="heightPx"
        :lane-name="lane.name"
        :theme="theme"
        @move="(timelineStart) => emit('moveClip', { clipId: clip.id, timelineStart })"
        @trim="(payload) => emit('trimClip', { clipId: clip.id, ...payload })"
        @fade="(payload) => emit('fadeClip', { clipId: clip.id, ...payload })"
        @toggle-warp="(enabled) => emit('toggleWarp', { clipId: clip.id, enabled })"
        @toggle-mute="(enabled) => emit('toggleMute', { clipId: clip.id, enabled })"
        @toggle-solo="(enabled) => emit('toggleSolo', { clipId: clip.id, enabled })"
        @drag-end="emit('dragEnd')"
        @select="emit('selectClip', clip.id)"
        @remove="emit('removeClip', clip.id)"
        @cut="(time) => emit('cutClip', { clipId: clip.id, time })"
        @erase="(range) => emit('eraseClip', { clipId: clip.id, ...range })"
        @open="clip.type === 'midi' && emit('openRoll', clip.id)"
        @menu="(where) => emit('clipMenu', { clipId: clip.id, where })"
      />
    </div>
  </div>
</template>

<style scoped>
/* header buttons: a 24 px target around a small glyph */
.lh-btn{display:flex;align-items:center;justify-content:center;width:24px;height:24px;flex:none;border-radius:5px;background:var(--color-panel);color:var(--color-text-dim);transition:color .15s,background-color .15s}
.lh-btn:hover:not(:disabled){color:#fff}
.lh-btn:disabled{color:#77778a;cursor:default}
.lh-btn:focus-visible{outline:2px solid var(--color-accent1);outline-offset:1px}
/* muted: white on a deep red (6.6:1); solo: white on the accent */
.lh-on-mute{background:#b91c1c;color:#fff}
.lh-on-solo{background:#7e22ce;color:#fff}
.lh-del{background:transparent}
.lh-del:hover{color:#fca5a5 !important}
.lane-strip{border:0;padding:0;cursor:pointer}
.lane-strip:focus-visible{outline:2px solid #fff;outline-offset:-2px}
.lane-flash{animation:lane-flash 1.4s ease-out}
@keyframes lane-flash{0%,30%{background-color:rgba(168,85,247,.10)}100%{background-color:transparent}}
@media (prefers-reduced-motion: reduce){.lane-flash{animation:none;background-color:rgba(168,85,247,.06)}}
</style>
