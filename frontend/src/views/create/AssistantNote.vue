<script setup lang="ts">
import { computed, toRaw, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { useYue2Store } from '../../stores/yue2'
import { useAceStepStore } from '../../stores/aceStep'
import { useAceMusicStore } from '../../stores/aceMusic'
import { useStableAudioStore } from '../../stores/stableAudio'
import { useIdeaStore } from '../../stores/idea'
import type { ModelId } from '../../types'
import CheckIcon from '../../components/shared/icons/CheckIcon.vue'
import { errors, openAssistant, run } from './assistantRun'
import { insertNoteFor } from './insertNotes'
import { fieldList } from './fieldNames'

/**
 * The slim line under a song form's header, one for every result there: the assistant filled in some fields, a
 * preset (an example, a reuse, a help example) changed the form, or the assistant failed. "Put back" undoes the last
 * insert, whatever made it; × puts the offer away. While the assistant writes into this form, a thin progress line
 * runs along the header's bottom edge instead.
 */
const props = defineProps<{ engine: ModelId }>()
const { t } = useI18n()
const yue2 = useYue2Store()
const ace = useAceStepStore()
const am = useAceMusicStore()
const sa = useStableAudioStore()
const ideaStore = useIdeaStore()

const store = computed(() => (props.engine === 'yue2' ? yue2 : props.engine === 'ace_step' ? ace : props.engine === 'stable_audio' ? sa : am))
const undoSnap = computed(() => toRaw(store.value.insertUndo) as object | null)
const writingHere = computed(() => run.writing && run.engine === props.engine)
const note = computed(() => insertNoteFor(props.engine, undoSnap.value))
const error = computed(() => errors[props.engine] ?? null)

// an error stays until the next insert into this form (or ×)
watch(undoSnap, (s) => { if (s) delete errors[props.engine] })

const kind = computed<'error' | 'filled' | 'changed' | null>(() => {
  if (writingHere.value) return null
  if (error.value) return 'error'
  if (!undoSnap.value) return null
  return note.value?.kind === 'assistant' ? 'filled' : 'changed'
})
const text = computed(() => {
  const n = note.value
  if (kind.value === 'error') return t('create.assistant.failed', { error: error.value?.message ?? '' })
  if (kind.value === 'filled' && n?.kind === 'assistant') return t('create.assistant.filled', { list: fieldList(t, props.engine, n.fields) })
  if (n?.kind === 'preset') return t('create.assistant.preset', { name: n.name })
  if (n?.kind === 'file') return t('recipe.filled', { name: n.name })
  return t('create.idea.formChanged').replace(/\.$/, '')
})

function undo(): void {
  if (props.engine === 'yue2') {
    if (yue2.insertUndo) yue2.requestInsertParams(yue2.insertUndo, { flash: true })
    yue2.clearInsertUndo()
  } else if (props.engine === 'ace_step') {
    if (ace.insertUndo) ace.requestInsertParams(ace.insertUndo, { flash: true })
    ace.clearInsertUndo()
  } else if (props.engine === 'stable_audio') {
    if (sa.insertUndo) sa.requestInsertParams(sa.insertUndo, { flash: true })
    sa.clearInsertUndo()
  } else {
    if (am.insertUndo) am.requestInsert(am.insertUndo, { flash: true })
    am.clearInsertUndo()
  }
}
function dismiss(): void {
  if (kind.value === 'error') delete errors[props.engine]
  else store.value.clearInsertUndo()
}
function openAgain(): void {
  const e = error.value
  if (e) ideaStore.idea = e.idea
  openAssistant(props.engine)
}
const streaming = computed(() => run.progress?.stage === 'writing' || run.progress?.stage === 'retrying')
</script>

<template>
  <div class="relative shrink-0">
    <!-- the assistant writes into this form: a thin line along the header's bottom edge -->
    <div
      v-if="writingHere" class="absolute inset-x-0 -top-px z-[1] h-0.5 overflow-hidden"
      role="progressbar" :aria-label="t('create.assistant.progress')" aria-valuemin="0" aria-valuemax="100"
      :aria-valuenow="streaming ? run.progress?.percent : undefined"
    >
      <div v-if="streaming" class="h-full bg-accent1 transition-[width] duration-500" :style="{ width: `${Math.max(3, run.progress?.percent ?? 0)}%` }"></div>
      <div v-else class="an-indet h-full w-1/4 bg-accent1/70"></div>
    </div>
    <!-- the words are the live region; the buttons stay out of it, so they are not read out on every change -->
    <div
      v-if="kind" class="an-line flex min-h-9 items-center gap-x-3 gap-y-0.5 border-b border-border py-1.5 ps-4 pe-2 text-[13px]"
      :class="kind === 'error' ? 'bg-status-failed/10' : kind === 'filled' ? 'bg-accent1/[0.06]' : 'bg-panel-2/40'"
    >
      <span role="status" class="inline-flex min-w-0 items-center gap-2" :class="kind === 'error' ? 'text-status-failed' : 'text-text'">
        <svg v-if="kind === 'error'" viewBox="0 0 24 24" class="h-3.5 w-3.5 shrink-0" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z" /><path d="M12 9v4M12 17h.01" /></svg>
        <CheckIcon v-else-if="kind === 'filled'" class="h-3.5 w-3.5 shrink-0 text-status-done" />
        <svg v-else viewBox="0 0 24 24" class="h-3.5 w-3.5 shrink-0 text-text-dim" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9" /><path d="M12 11v5M12 8h.01" /></svg>
        <span class="min-w-0">{{ text }}</span>
      </span>
      <button
        v-if="kind === 'error'" type="button"
        class="inline-flex min-h-6 shrink-0 items-center rounded font-semibold text-accent1-text underline-offset-2 hover:underline focus-visible:outline-2 focus-visible:outline-accent1"
        @click="openAgain"
      >{{ t('create.assistant.openAgain') }}</button>
      <button
        v-else type="button"
        class="inline-flex min-h-6 shrink-0 items-center rounded font-semibold text-accent1-text underline-offset-2 hover:underline focus-visible:outline-2 focus-visible:outline-accent1"
        @click="undo"
      >{{ t('create.idea.undo') }}</button>
      <button
        type="button"
        class="ms-auto flex h-7 w-7 shrink-0 items-center justify-center rounded text-text-dim hover:bg-panel-2 hover:text-text focus-visible:outline-2 focus-visible:outline-accent1"
        :title="t('create.assistant.dismiss')" :aria-label="t('create.assistant.dismiss')" @click="dismiss"
      ><span aria-hidden="true">✕</span></button>
    </div>
  </div>
</template>

<style scoped>
.an-indet { animation: an-indet 1.4s ease-in-out infinite; }
@keyframes an-indet {
  from { transform: translateX(-100%); }
  to { transform: translateX(400%); }
}
@media (prefers-reduced-motion: reduce) {
  .an-indet { animation: none; width: 100%; opacity: 0.5; }
}
@container form (max-width: 27rem) {
  .an-line { flex-wrap: wrap; }
}
</style>
