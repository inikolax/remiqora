<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { useDialogA11y } from '../../composables/useDialogA11y'
import type { ImportMode } from '../../composables/useFileImport'
import { useFeaturesStore } from '../../stores/features'
import ScoreIcon from '../score/ScoreIcon.vue'
import SplitStemsIcon from '../shared/icons/SplitStemsIcon.vue'
import WaveIcon from '../shared/icons/WaveIcon.vue'

/** "What to do with this file": each choice starts at once; closing adds nothing. */
const props = defineProps<{ file: File }>()
const emit = defineEmits<{ pick: [mode: ImportMode]; close: [] }>()
const { t } = useI18n()
const features = useFeaturesStore()

const dialogEl = ref<HTMLElement | null>(null)
const { onKeydown } = useDialogA11y(dialogEl, () => true, () => emit('close'))

const canSplit = computed(() => features.has('demucs'))
const canNotes = computed(() => canSplit.value && features.has('yue2'))
/** The fullest choice this install can do. */
const best = computed<ImportMode>(() => (canNotes.value ? 'notes' : canSplit.value ? 'stems' : 'asIs'))

// the length, when the browser can tell it from the file itself
const length = ref('')
let url = ''
let probe: HTMLAudioElement | null = null
onMounted(() => {
  url = URL.createObjectURL(props.file)
  probe = new Audio()
  probe.preload = 'metadata'
  probe.onloadedmetadata = () => {
    const s = Math.round(probe?.duration ?? NaN)
    if (Number.isFinite(s)) length.value = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`
  }
  probe.src = url
})
onBeforeUnmount(() => {
  if (probe) probe.onloadedmetadata = null
  URL.revokeObjectURL(url)
})
</script>

<template>
  <Teleport to="body">
    <div class="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4" @mousedown.self="emit('close')">
      <div ref="dialogEl" class="fi" role="dialog" aria-modal="true" aria-labelledby="file-import-title" @keydown="onKeydown">
        <header>
          <div>
            <h2 id="file-import-title">{{ t('editor.import.title') }}</h2>
            <p><span class="nm" :title="file.name">{{ file.name }}</span><span v-if="length" class="len">{{ length }}</span></p>
          </div>
          <button type="button" class="x" :aria-label="t('common.close')" :title="t('common.close')" @click="emit('close')">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
          </button>
        </header>
        <button type="button" class="o" :class="{ best: best === 'notes' }" :data-autofocus="best === 'notes' || undefined" :disabled="!canNotes" @click="emit('pick', 'notes')">
          <ScoreIcon name="notes" />
          <span>
            <b>{{ t('editor.import.notes') }}</b><small>{{ t('editor.import.notesHint') }}</small>
            <small>{{ t(canNotes ? 'editor.import.notesEngine' : canSplit ? 'editor.import.noYue' : 'editor.import.noDemucs') }}</small>
          </span>
        </button>
        <button type="button" class="o" :class="{ best: best === 'stems' }" :data-autofocus="best === 'stems' || undefined" :disabled="!canSplit" @click="emit('pick', 'stems')">
          <SplitStemsIcon />
          <span><b>{{ t('editor.import.stems') }}</b><small>{{ t(canSplit ? 'editor.import.stemsHint' : 'editor.import.noDemucs') }}</small></span>
        </button>
        <button type="button" class="o" :class="{ best: best === 'asIs' }" :data-autofocus="best === 'asIs' || undefined" @click="emit('pick', 'asIs')">
          <WaveIcon />
          <span><b>{{ t('editor.import.asIs') }}</b><small>{{ t(canSplit ? 'editor.import.asIsHint' : 'editor.import.asIsOnly') }}</small></span>
        </button>
      </div>
    </div>
  </Teleport>
</template>

<style scoped>
.fi{width:100%;max-width:560px;max-height:calc(100dvh - 32px);overflow:auto;padding:18px 20px 12px;border-radius:12px;border:1px solid var(--color-border);background:var(--color-panel-2);color:var(--color-text);box-shadow:0 24px 60px rgb(0 0 0/.5)}
.fi:focus{outline:none}
header{display:flex;align-items:flex-start;gap:12px;margin-bottom:14px}
header>div{flex:1;min-width:0}
h2{margin:0;font-size:17px;line-height:24px;font-weight:600}
header p{display:flex;gap:8px;margin:2px 0 0;font-size:13px;line-height:18px;color:var(--color-text-dim)}
.nm{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.len{flex:none;font-variant-numeric:tabular-nums}
.x{flex:none;padding:5px;border-radius:8px;color:var(--color-text-dim);cursor:pointer}
.x:hover{color:var(--color-text);background:var(--color-panel)}
.fi svg{width:18px;height:18px;flex:none}
.o{display:flex;gap:12px;width:100%;margin-bottom:8px;padding:12px 14px;border-radius:10px;border:1px solid var(--color-slider-track);background:var(--color-panel);text-align:start;cursor:pointer;transition:border-color .15s,background-color .15s}
.o svg{margin-top:1px;color:var(--color-accent1-text)}
.o b{display:block;font-size:14px;line-height:20px;font-weight:600}
.o small{display:block;margin-top:2px;font-size:12.5px;line-height:17px;color:var(--color-text-dim)}
.o.best{border-color:var(--color-accent1);background:color-mix(in srgb,var(--color-accent1) 14%,var(--color-panel))}
.o:hover:not(:disabled){border-color:var(--color-accent1);background:color-mix(in srgb,var(--color-accent1) 9%,var(--color-panel))}
.o.best:hover:not(:disabled){background:color-mix(in srgb,var(--color-accent1) 21%,var(--color-panel))}
.o:disabled{cursor:default}
.o:disabled b,.o:disabled svg{opacity:.5}
.o:focus-visible,.x:focus-visible{outline:2px solid var(--color-accent1);outline-offset:2px}
@media (prefers-reduced-motion:reduce){.o{transition:none}}
</style>
