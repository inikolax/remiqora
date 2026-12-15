<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import type { ImportMode, ImportStage } from '../../composables/useFileImport'
import type { StemName, TranscribeState } from '../../composables/useAudioNotes'
import CheckIcon from '../shared/icons/CheckIcon.vue'

/** A file on its way onto the tracks: its steps, what is being done now, and Stop (after a failure: try again). */
const props = defineProps<{
  name: string
  mode: ImportMode
  stage: ImportStage
  stem: StemName | null
  notesState: TranscribeState
  done: StemName[]
  error: string | null
}>()
const emit = defineEmits<{ stop: []; retry: [] }>()
const { t } = useI18n()

const ORDER: ImportStage[] = ['add', 'stems', 'notes']
const steps = computed(() =>
  ORDER.slice(0, props.mode === 'notes' ? 3 : props.mode === 'stems' ? 2 : 1).map((id) => {
    const at = ORDER.indexOf(props.stage)
    const i = ORDER.indexOf(id)
    const state = i < at ? 'done' : i > at ? 'wait' : props.error ? 'failed' : 'now'
    return { id, state, label: t(`editor.import.step.${id}`) + (id === 'notes' && i === at ? ` ${t('editor.import.count', { n: props.done.length, total: 4 })}` : '') }
  }),
)
const detail = computed(() => {
  if (props.error) return props.error
  if (props.stage === 'add') return t('editor.import.now.add')
  if (props.stage === 'stems') return t('editor.import.now.stems')
  if (props.notesState === 'starting') return t('editor.import.now.starting')
  if (props.notesState === 'queued') return t('editor.import.now.queued')
  return t('editor.import.now.notes', { stem: props.stem ? t(`library.stems.${props.stem}`) : '' })
})
</script>

<template>
  <section class="fp" :aria-label="t('editor.import.progress', { name })">
    <div class="tx">
      <div class="top">
        <b :title="name">{{ name }}</b>
        <ol>
          <li v-for="s in steps" :key="s.id" :class="s.state" :aria-current="s.state === 'now' ? 'step' : undefined"><i aria-hidden="true"><CheckIcon v-if="s.state === 'done'" /></i>{{ s.label }}</li>
        </ol>
      </div>
      <p :class="{ bad: error }" role="status">{{ detail }}</p>
    </div>
    <div class="bt">
      <button v-if="error" type="button" class="main" @click="emit('retry')">{{ t('editor.import.retry') }}</button>
      <button type="button" @click="emit('stop')">{{ t(error ? 'common.close' : 'editor.import.stop') }}</button>
    </div>
  </section>
</template>

<style scoped>
.fp{display:flex;flex-wrap:wrap;align-items:center;gap:8px 16px;flex:none;padding:10px 14px;border-radius:10px;border:1px solid var(--color-border);background:var(--color-panel-2);color:var(--color-text)}
.tx{flex:1 1 280px;min-width:0}
.top{display:flex;flex-wrap:wrap;align-items:center;gap:4px 20px;font-size:13px;line-height:18px}
.top b{max-width:min(280px,100%);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-weight:600}
ol{display:flex;flex-wrap:wrap;gap:4px 18px;margin:0;padding:0;list-style:none}
li{display:flex;align-items:center;gap:7px}
li i{box-sizing:border-box;width:14px;height:14px;flex:none;border-radius:50%;border:2px solid var(--color-slider-track)}
li.wait{color:var(--color-text-dim)}
li.done i{border:0;color:var(--color-status-done)}
li.done svg{display:block;width:14px;height:14px}
li.now i{border-color:var(--color-accent1);border-inline-end-color:transparent;animation:turn 1s linear infinite}
li.failed i{border-color:var(--color-status-failed)}
p{margin:4px 0 0;font-size:12.5px;line-height:17px;color:var(--color-text-dim);overflow-wrap:anywhere}
p.bad{color:var(--color-status-failed)}
.bt{display:flex;gap:8px}
.bt button{padding:6px 12px;border-radius:8px;border:1px solid var(--color-slider-track);font-size:13px;line-height:18px;font-weight:500;cursor:pointer}
.bt button:hover{background:var(--color-panel)}
.bt .main{border-color:var(--color-accent1);color:var(--color-accent1-text)}
.bt button:focus-visible{outline:2px solid var(--color-accent1);outline-offset:2px}
@keyframes turn{to{transform:rotate(1turn)}}
@media (prefers-reduced-motion:reduce){li.now i{animation:none}}
</style>
