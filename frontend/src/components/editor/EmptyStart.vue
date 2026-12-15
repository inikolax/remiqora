<script setup lang="ts">
import { onBeforeUnmount, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import ScoreIcon from '../score/ScoreIcon.vue'
import LibraryIcon from '../shared/icons/LibraryIcon.vue'
import PianoKeysIcon from '../shared/icons/PianoKeysIcon.vue'
import UploadIcon from '../shared/icons/UploadIcon.vue'

/**
 * An empty project: the three ways to start, each with what it is for, and two quieter ones under them. It stands in
 * the middle of the timeline's visible part; a file can be dropped anywhere on it.
 */
const props = defineProps<{
  /** The timeline's scrolling box: this block keeps to the middle of its visible width. */
  scroller: HTMLElement | null
  /** A dropped or chosen file is being read. */
  busy: boolean
  /** The notes on Create are not empty. */
  hasNotes: boolean
}>()
const emit = defineEmits<{ library: []; instrument: []; drums: []; notes: []; file: [file: File] }>()
const { t } = useI18n()

const fileInput = ref<HTMLInputElement | null>(null)
function onFile(e: Event): void {
  const input = e.target as HTMLInputElement
  const file = input.files?.[0]
  input.value = ''
  if (file) emit('file', file)
}

const width = ref(0)
let ro: ResizeObserver | null = null
// the box is an ancestor: its ref is filled after this block has mounted
watch(() => props.scroller, (el) => {
  ro?.disconnect()
  ro = null
  if (!el) return
  const measure = (): void => { width.value = el.clientWidth }
  measure()
  ro = new ResizeObserver(measure)
  ro.observe(el)
}, { immediate: true })
onBeforeUnmount(() => ro?.disconnect())
</script>

<template>
  <section class="es" :style="width ? { width: `${width}px` } : undefined" :aria-label="t('editor.start.title')" :aria-busy="busy">
    <h2>{{ t('editor.start.title') }}</h2>
    <div class="ways" :class="{ narrow: width > 0 && width < 720 }">
      <button type="button" style="--c: #a855f7" :disabled="busy" @click="emit('library')">
        <LibraryIcon /><span><b>{{ t('editor.start.library') }}</b><small>{{ t('editor.start.libraryHint') }}</small></span>
      </button>
      <button type="button" style="--c: #06b6d4" :disabled="busy" @click="emit('instrument')">
        <PianoKeysIcon /><span><b>{{ t('sampler.track.instrument') }}</b><small>{{ t('editor.start.instrumentHint') }}</small></span>
      </button>
      <button type="button" style="--c: #eab308" :disabled="busy" @click="emit('drums')">
        <ScoreIcon name="grid" /><span><b>{{ t('sampler.track.drums') }}</b><small>{{ t('editor.start.drumsHint') }}</small></span>
      </button>
    </div>
    <div class="also">
      <button type="button" :disabled="busy" @click="fileInput?.click()"><UploadIcon />{{ busy ? t('editor.start.adding') : t('editor.start.file') }}</button>
      <button v-if="hasNotes" type="button" :disabled="busy" :title="t('editor.start.notesHint')" @click="emit('notes')"><ScoreIcon name="notes" />{{ t('editor.start.notes') }}</button>
    </div>
    <p>{{ t('editor.start.drop') }}</p>
    <input ref="fileInput" type="file" accept="audio/*,.mid,.midi,audio/midi" class="hidden" tabindex="-1" :aria-label="t('editor.start.file')" @change="onFile" />
  </section>
</template>

<style scoped>
.es{position:sticky;left:0;width:100%;flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:24px 16px 40px;color:var(--color-text)}
.es h2{margin:0 0 16px;font-size:17px;line-height:24px;font-weight:600}
.es svg{width:18px;height:18px;flex:none}
.es button{cursor:pointer}
.es button:disabled{cursor:default;opacity:.5}
.es button:focus-visible{outline:2px solid var(--color-accent1);outline-offset:2px}
.ways{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px;width:100%;max-width:860px}
.ways.narrow{grid-template-columns:minmax(0,1fr);gap:8px}
.ways button{display:flex;gap:12px;padding:14px 16px;border-radius:10px;border:1px solid var(--color-slider-track);background:var(--color-panel);text-align:start;transition:border-color .15s,background-color .15s}
.ways button:hover:not(:disabled){border-color:var(--c);background:color-mix(in srgb,var(--c) 9%,var(--color-panel))}
.ways svg{margin-top:1px;color:var(--c)}
.ways b{display:block;font-size:14px;line-height:20px;font-weight:600}
.ways small{display:block;margin-top:3px;font-size:12.5px;line-height:17px;color:var(--color-text-dim)}
.also{display:flex;flex-wrap:wrap;justify-content:center;gap:4px 8px;margin-top:14px}
.also button{display:flex;align-items:center;gap:8px;padding:7px 12px;border-radius:8px;font-size:13px;line-height:18px;font-weight:500}
.also button:hover:not(:disabled){background:color-mix(in srgb,var(--color-text) 7%,transparent)}
.also svg{width:16px;height:16px;color:var(--color-text-dim)}
.es p{margin:6px 0 0;font-size:12.5px;line-height:17px;color:var(--color-text-dim);text-align:center}
@media (prefers-reduced-motion:reduce){.ways button{transition:none}}
</style>
