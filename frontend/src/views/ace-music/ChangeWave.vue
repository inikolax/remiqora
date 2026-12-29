<script setup lang="ts">
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import MiniWave from '../../components/shared/MiniWave.vue'
import { formatClock } from '../../composables/formatCreated'
import { MIN_PART_S } from '../../utils/songChange'

/**
 * A finished song's waveform with the part that is changed: its two edges are dragged (or moved with the arrow keys),
 * the part itself is dragged whole. `cut`: the part that goes away, in red; `end`: only the start moves, the part runs to
 * the end; `point`: a place, set by a click; `all`: the whole song, nothing to choose; `result`: where the change is, only
 * shown. Time runs from the left in every language, as in the Editor.
 */
export type WaveMode = 'part' | 'cut' | 'end' | 'point' | 'all' | 'result'
const props = defineProps<{ src: string; duration: number; mode: WaveMode; from: number; to: number; now?: number | null; low?: boolean }>()
const emit = defineEmits<{ range: [from: number, to: number]; seek: [sec: number] }>()
const { t } = useI18n()

const box = ref<HTMLElement | null>(null)
const pct = (sec: number): number => (props.duration > 0 ? Math.max(0, Math.min(100, (sec / props.duration) * 100)) : 0)
const end = computed(() => (props.mode === 'end' ? props.duration : props.to))
const left = computed(() => (props.mode === 'all' ? 0 : pct(props.from)))
const right = computed(() => (props.mode === 'all' ? 100 : props.mode === 'point' ? left.value : pct(end.value)))
const chosen = computed(() => ['part', 'cut', 'end', 'point'].includes(props.mode))
const height = computed(() => (props.low ? '!h-[72px]' : '!h-[84px]'))
/** The two times under the waveform would run into each other: one label then. */
const joined = computed(() => props.mode !== 'point' && right.value - left.value < 9)
const labelAt = computed(() => (joined.value ? (left.value + right.value) / 2 : left.value))
/** Tenths only when there are any: 0:52, 0:52.4. */
function clock(sec: number): string {
  const tenth = Math.floor(sec * 10 + 1e-6) % 10
  return formatClock(Math.floor(sec + 1e-6)) + (tenth ? `.${tenth}` : '')
}

const tenth = (sec: number): number => Math.round(sec * 10) / 10
function setFrom(sec: number): void {
  if (props.mode === 'point' || props.mode === 'end') {
    const from = tenth(Math.max(0, Math.min(props.duration, sec)))
    // the passage of the other actions goes along, as wide as it was
    emit('range', from, Math.min(props.duration, Math.max(props.to, from + MIN_PART_S)))
    return
  }
  emit('range', Math.max(0, Math.min(tenth(sec), props.to - MIN_PART_S)), props.to)
}
function setTo(sec: number): void {
  // the very end is the song's own, not the tenth before it
  const to = sec >= props.duration - 0.05 ? props.duration : tenth(sec)
  emit('range', props.from, Math.min(props.duration, Math.max(to, props.from + MIN_PART_S)))
}

type Grab = 'from' | 'to' | { at: number; width: number }
let grab: Grab | null = null
const dragging = ref(false)
function secAt(e: PointerEvent): number {
  const r = box.value!.getBoundingClientRect()
  return Math.max(0, Math.min(1, (e.clientX - r.left) / (r.width || 1))) * props.duration
}
function onDown(e: PointerEvent): void {
  if (!props.duration || e.button > 0) return
  const sec = secAt(e)
  if (!chosen.value) { emit('seek', sec); return }
  const edge = (e.target as HTMLElement).dataset.edge
  if (props.mode === 'point' || props.mode === 'end') grab = 'from'
  else if (edge === 'from' || edge === 'to') grab = edge
  else if (sec > props.from && sec < props.to) grab = { at: sec - props.from, width: props.to - props.from }
  else grab = Math.abs(sec - props.from) < Math.abs(sec - props.to) ? 'from' : 'to'
  dragging.value = true
  box.value!.setPointerCapture(e.pointerId)
  // the edge takes the focus, so the arrow keys go on from where the pointer left it
  if (typeof grab === 'string') box.value!.querySelector<HTMLElement>(`[data-edge=${grab}]`)?.focus({ preventScroll: true })
  if (!edge) onMove(e)
}
function onMove(e: PointerEvent): void {
  if (grab == null) return
  const sec = secAt(e)
  if (grab === 'from') setFrom(sec)
  else if (grab === 'to') setTo(sec)
  else {
    const from = tenth(Math.max(0, Math.min(props.duration - grab.width, sec - grab.at)))
    if (from !== props.from) emit('range', from, Math.min(props.duration, from + grab.width))
  }
}
function onUp(): void { grab = null; dragging.value = false }

function onKey(e: KeyboardEvent, which: 'from' | 'to'): void {
  if (e.altKey || e.ctrlKey || e.metaKey) return
  const at = which === 'from' ? props.from : props.to
  const step = e.shiftKey ? 0.1 : 1
  const to = e.key === 'ArrowRight' || e.key === 'ArrowUp' ? at + step
    : e.key === 'ArrowLeft' || e.key === 'ArrowDown' ? at - step
    : e.key === 'PageUp' ? at + 10 : e.key === 'PageDown' ? at - 10
    : e.key === 'Home' ? 0 : e.key === 'End' ? props.duration : null
  if (to == null) return
  e.preventDefault()
  if (which === 'from') setFrom(to)
  else setTo(to)
}
const edges = computed<('from' | 'to')[]>(() => (props.mode === 'part' || props.mode === 'cut' ? ['from', 'to'] : ['from']))
const edgeName = (which: 'from' | 'to'): string => t(props.mode === 'point' ? 'aceMusic.change.wave.place' : `aceMusic.change.wave.${which}`)
const edgeTip = (which: 'from' | 'to'): string => t(props.mode === 'point' ? 'aceMusic.change.wave.dragPlace' : which === 'from' ? 'aceMusic.change.wave.dragFrom' : 'aceMusic.change.wave.dragTo')
const LABEL = 'pointer-events-none absolute top-full mt-2 whitespace-nowrap text-xs tabular-nums text-text'
const shift = (at: number): string => (at < 3 ? '' : at > 97 ? '-translate-x-full' : '-translate-x-1/2')
</script>

<template>
  <div class="pb-7 pt-1" dir="ltr">
    <div
      ref="box" class="relative touch-none select-none" :class="[low ? 'h-[72px]' : 'h-[84px]', mode === 'point' ? 'cursor-pointer' : '']"
      @pointerdown="onDown" @pointermove="onMove" @pointerup="onUp" @pointercancel="onUp"
    >
      <MiniWave :src="src" :class="height" class="pointer-events-none" :label="t('aceMusic.change.wave.label')" />
      <template v-if="duration > 0">
        <!-- the part: the same bars lit, cut to it -->
        <div v-if="mode !== 'point'" class="pointer-events-none absolute inset-0" :style="{ clipPath: `inset(0 ${100 - right}% 0 ${left}%)` }" aria-hidden="true">
          <MiniWave :src="src" :class="[height, mode === 'cut' ? 'opacity-45 grayscale' : '']" :progress="1" />
        </div>
        <div
          v-if="mode !== 'all' && mode !== 'point'" class="absolute -inset-y-1 rounded"
          :class="mode === 'cut' ? 'cursor-grab bg-status-failed/20' : mode === 'result' ? 'pointer-events-none border-x-2 border-accent1-text bg-accent1/10' : mode === 'end' ? 'pointer-events-none bg-accent1/20' : 'cursor-grab bg-accent1/20'"
          :style="{ left: `${left}%`, width: `${Math.max(0.3, right - left)}%` }"
        ></div>
        <template v-if="chosen">
          <button
            v-for="e in edges" :key="e" type="button" role="slider" :data-edge="e"
            class="cw-edge absolute -inset-y-1 w-1.5 -translate-x-1/2 cursor-ew-resize touch-none rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent1"
            :class="[mode === 'cut' ? 'bg-status-failed' : 'bg-accent1-text', mode === 'point' ? 'cw-point !w-0.5' : '']" :style="{ left: `${e === 'from' ? left : right}%` }"
            :title="edgeTip(e)" :aria-label="edgeName(e)" aria-valuemin="0" :aria-valuemax="Math.floor(duration)" :aria-valuenow="Math.round(e === 'from' ? from : to)" :aria-valuetext="clock(e === 'from' ? from : to)"
            @keydown="onKey($event, e)"
          ></button>
        </template>
        <span v-if="now != null" class="pointer-events-none absolute -inset-y-1 w-px bg-text" :style="{ left: `${pct(now)}%` }" aria-hidden="true"></span>
        <template v-if="mode !== 'all'">
          <span :class="[LABEL, shift(labelAt)]" :style="{ left: `${labelAt}%` }">{{ clock(from) }}<template v-if="joined">–{{ clock(end) }}</template></span>
          <span v-if="!joined && mode !== 'point'" :class="[LABEL, shift(right)]" :style="{ left: `${right}%` }">{{ clock(end) }}</span>
        </template>
      </template>
    </div>
  </div>
</template>

<style scoped>
/* a wider place to grab than what it shows */
.cw-edge::before { content: ''; position: absolute; inset: 0 -10px; }
.cw-point::after { content: ''; position: absolute; left: 50%; top: -5px; width: 10px; height: 10px; border-radius: 50%; background: inherit; transform: translateX(-50%); }
</style>
