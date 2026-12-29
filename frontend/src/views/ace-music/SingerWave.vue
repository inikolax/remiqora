<script setup lang="ts">
import { computed, onBeforeUnmount, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import MiniWave from '../../components/shared/MiniWave.vue'
import { formatClock } from '../../composables/formatCreated'
import { clampStart } from '../../utils/singer'

/**
 * A song's waveform with the singer's passage lit up. Its left edge is dragged (or moved with the arrow keys) to start
 * somewhere else; the right one is the engine's, at a pause: until it is known (`open`) the passage fades out towards
 * the furthest it may reach. `whole`: the passage has one length (a sound's 20 s), and is dragged by any place of it.
 * Time runs from the left in every language, as in the Editor.
 */
const props = defineProps<{ src: string; duration: number; start: number; end: number; open?: boolean; whole?: boolean; now?: number | null }>()
const emit = defineEmits<{ start: [sec: number] }>()
const { t } = useI18n()

const box = ref<HTMLElement | null>(null)
const edge = ref<HTMLElement | null>(null)
const pct = (sec: number): number => (props.duration > 0 ? Math.max(0, Math.min(100, (sec / props.duration) * 100)) : 0)
const left = computed(() => pct(props.start))
const right = computed(() => pct(props.end))
/** The two times under the waveform would run into each other on a long song: one label then. */
const joined = computed(() => right.value - left.value < 9)

let grab: number | null = null
const dragging = ref(false)
function onDown(e: PointerEvent): void {
  const w = box.value?.getBoundingClientRect().width
  if (!w || !props.duration) return
  e.preventDefault()
  grab = e.clientX - (props.start / props.duration) * w
  dragging.value = true
  const at = e.currentTarget as HTMLElement
  at.setPointerCapture(e.pointerId)
  edge.value?.focus()
}
function onMove(e: PointerEvent): void {
  const w = box.value?.getBoundingClientRect().width
  if (grab == null || !w) return
  const to = clampStart(((e.clientX - grab) / w) * props.duration, props.duration)
  if (to !== props.start) emit('start', to)
}
function onUp(): void { grab = null; dragging.value = false }
onBeforeUnmount(onUp)
function onKey(e: KeyboardEvent): void {
  if (e.altKey || e.ctrlKey || e.metaKey) return
  const step = e.shiftKey ? 0.1 : 1
  const to = e.key === 'ArrowRight' || e.key === 'ArrowUp' ? props.start + step
    : e.key === 'ArrowLeft' || e.key === 'ArrowDown' ? props.start - step
    : e.key === 'PageUp' ? props.start + 10 : e.key === 'PageDown' ? props.start - 10
    : e.key === 'Home' ? 0 : e.key === 'End' ? props.duration : null
  if (to == null) return
  e.preventDefault()
  emit('start', clampStart(to, props.duration))
}
</script>

<template>
  <div class="pb-7 pt-1" dir="ltr">
    <div ref="box" class="relative h-[84px]">
      <MiniWave :src="src" class="!h-[84px]" :label="t('aceMusic.singer.wave')" />
      <template v-if="duration > 0">
        <!-- the passage: the same bars in the accent, cut to it -->
        <div class="pointer-events-none absolute inset-0" :style="{ clipPath: `inset(0 ${100 - right}% 0 ${left}%)` }" aria-hidden="true">
          <MiniWave :src="src" class="!h-[84px]" :progress="1" />
        </div>
        <div
          class="absolute -inset-y-1 rounded" :class="[open ? 'sw-open' : 'bg-accent1/15', whole && 'cursor-grab touch-none active:cursor-grabbing']"
          :style="{ left: `${left}%`, width: `${Math.max(0.4, right - left)}%` }"
          v-on="whole ? { pointerdown: onDown, pointermove: onMove, pointerup: onUp, pointercancel: onUp } : {}"
        >
          <button
            ref="edge"
            type="button" role="slider" class="sw-edge absolute inset-y-0 -left-[3px] w-1.5 cursor-ew-resize touch-none rounded-full bg-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent1"
            :title="t('aceMusic.singer.dragTip')" :aria-label="t('aceMusic.singer.startLabel')" aria-valuemin="0" :aria-valuemax="Math.floor(duration)" :aria-valuenow="Math.round(start)" :aria-valuetext="formatClock(start)"
            @pointerdown.stop="onDown" @pointermove="onMove" @pointerup="onUp" @pointercancel="onUp" @keydown="onKey"
          ></button>
        </div>
        <span v-if="now != null" class="pointer-events-none absolute -inset-y-1 w-px bg-text" :style="{ left: `${pct(now)}%` }" aria-hidden="true"></span>
        <span class="absolute top-[92px] whitespace-nowrap text-xs tabular-nums text-text" :class="joined ? (left > 85 ? '-translate-x-full' : left < 8 ? '' : '-translate-x-1/2') : left < 3 ? '' : '-translate-x-1/2'" :style="{ left: `${left}%` }">
          {{ formatClock(start) }}<template v-if="joined && !open">–{{ formatClock(end) }}</template>
        </span>
        <span v-if="!joined && !open && !dragging" class="absolute top-[92px] whitespace-nowrap text-xs tabular-nums text-text-dim" :class="right > 97 ? '-translate-x-full' : '-translate-x-1/2'" :style="{ left: `${right}%` }">{{ formatClock(end) }}</span>
      </template>
    </div>
  </div>
</template>

<style scoped>
.sw-open { background: linear-gradient(to right, color-mix(in srgb, var(--color-accent1) 22%, transparent), transparent); }
/* a wider place to grab than the 6 px it shows */
.sw-edge::before { content: ''; position: absolute; inset: 0 -11px; }
</style>
