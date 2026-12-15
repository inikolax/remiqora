<script setup lang="ts">
import { computed, nextTick, reactive, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { storeToRefs } from 'pinia'
import { useEnginesStore } from '../../stores/engines'
import { useOrchestratorStore } from '../../stores/orchestrator'
import { useIdeaStore } from '../../stores/idea'
import { useDialogA11y } from '../../composables/useDialogA11y'
import { ENGINE_SHORT } from '../../composables/useTakes'
import { VOCAL_LANGUAGES, guessVocalLanguage, vocalLanguageLabel } from '../../utils/vocalLanguages'
import { gb } from '../../utils/bytes'
import type { ModelId } from '../../types'
import SparklesIcon from '../../components/shared/icons/SparklesIcon.vue'
import { ENGINE_FIELDS, assistantIsReady, fieldsWritten } from './assistantWrite'
import { closeAssistant, dialog, formFields, loadChoices, run, saveChoices, startWrite } from './assistantRun'
import type { AssistChoices } from './assistantRun'
import type { AssistField } from './insertNotes'
import { fieldList, fieldNoun } from './fieldNames'

/**
 * The "Assistant" window of a song form: the idea (the last one, all selected, so typing replaces it and Enter writes
 * it again), what to write into the form (ticked per engine), the lyrics' language and "No vocals" as the old idea
 * row had them, a line when it unloads the engine from the graphics card, and a warning when ticked fields that are
 * not empty will be replaced. "Write into the form" closes it at once; the header button then shows the writing.
 * Centred on a computer, a sheet from the bottom on a phone. Without the assistant's model it says so and leads to
 * Models.
 */
const props = defineProps<{ engine: ModelId; hasExamples?: boolean }>()
const { t, locale } = useI18n()
const engines = useEnginesStore()
const orchestrator = useOrchestratorStore()
const { idea } = storeToRefs(useIdeaStore())

const open = computed(() => dialog.engine === props.engine)
const name = computed(() => ENGINE_SHORT[props.engine])
const allFields = computed<AssistField[]>(() => ENGINE_FIELDS[props.engine] ?? [])
/** ACE-Step and ACE Music make instrumentals from the assistant's style; YuE2 picks that in its own form. */
const hasNoVocals = computed(() => props.engine === 'ace_step' || props.engine === 'ace_music')
/** Stable Audio has no words: no language to sing in, and only its style is written. */
const styleOnly = computed(() => props.engine === 'stable_audio')

const choices = reactive<AssistChoices>(loadChoices(props.engine))
watch(choices, (c) => saveChoices(props.engine, c), { deep: true })
const noVocals = computed(() => hasNoVocals.value && choices.noVocals)
/** "Lyrics" under "No vocals": shown unticked and off (the choice itself is kept for when the vocals come back). */
const fieldOn = (f: AssistField): boolean => !(f === 'lyrics' && noVocals.value) && choices.fields[f]
const fieldOff = (f: AssistField): boolean => f === 'lyrics' && noVocals.value
const ticked = computed(() => allFields.value.filter(fieldOn))

// --- the model ------------------------------------------------------------------------------------------------------
const ready = computed(() => assistantIsReady(engines))
/** Known not ready (the state has loaded and says so): the window says so, with the way to the model. */
const missing = computed(() => engines.assistant != null && !ready.value)
/** The smallest model's size, as the Models page shows it ("1.8 GB"). */
const smallest = computed(() => {
  const b = Math.min(...(engines.assistant?.models.map((m) => m.bytes) ?? []).filter((n) => n > 0))
  return Number.isFinite(b) ? t('models.size', { gb: gb(b, locale.value) }) : ''
})
/** Set to the GPU and an engine on it: writing unloads that engine. "Auto" decides by the free memory at the time,
 *  which is not known here: then nothing is said. */
const gpuLine = computed(() => {
  const a = engines.assistant
  const active = orchestrator.activeModel
  if (!a || a.settings.device !== 'cuda' || !active || active === 'cover') return ''
  const model = a.settings.model.split('/').pop() || a.settings.model
  return t('create.assistant.gpu', { model, engine: ENGINE_SHORT[active] })
})

// --- what will be replaced ------------------------------------------------------------------------------------------
const writes = computed(() => fieldsWritten(props.engine, ticked.value, noVocals.value))
const replaced = computed(() => {
  const held = formFields[props.engine]
  return held ? writes.value.filter((f) => held[f]) : []
})
const warning = computed(() => {
  const r = replaced.value
  if (!r.length) return ''
  const first = r.length === 1
    ? t(`create.assistant.replaceOne.${fieldNoun(props.engine, r[0])}`)
    : t('create.assistant.replaceMany', { list: fieldList(t, props.engine, r) })
  return `${first} ${t('create.assistant.replaceUndo')}`
})

// --- the language, as the idea row had it ----------------------------------------------------------------------------
const hasPhrase = computed(() => !!idea.value.trim())
const detected = computed(() => guessVocalLanguage(idea.value))

const busyElsewhere = computed(() => run.writing && run.engine !== props.engine)
const busyHere = computed(() => run.writing && run.engine === props.engine)
const canWrite = computed(() => hasPhrase.value && ticked.value.length > 0 && !run.writing)
const disabledWhy = computed(() => (!hasPhrase.value ? t('create.assistant.needIdea') : !ticked.value.length ? t('create.assistant.needField') : ''))

// --- the window -----------------------------------------------------------------------------------------------------
const el = ref<HTMLElement | null>(null)
const box = ref<HTMLTextAreaElement | null>(null)
const { onKeydown } = useDialogA11y(el, () => open.value, closeAssistant)
watch(open, async (o) => {
  if (!o) return
  // the state may be stale (a model downloaded meanwhile): read it again
  void engines.load()
  void orchestrator.refresh()
  await nextTick()
  // the last idea, all selected: typing replaces it, Enter writes it again
  box.value?.focus()
  box.value?.select()
})

async function write(): Promise<void> {
  if (!canWrite.value) return
  const text = idea.value.trim()
  const language = choices.language || guessVocalLanguage(text)
  const fields = [...ticked.value]
  const nv = noVocals.value
  closeAssistant()
  // the window is gone: the focus goes to the writing's Stop in the header (after the window gave it back)
  void nextTick(() => document.querySelector<HTMLElement>(`[data-assist-form="${props.engine}"] [data-assist-stop]`)?.focus())
  await startWrite(props.engine, text, { language, noVocals: nv, fields })
}
function onEnter(e: KeyboardEvent): void {
  if (e.shiftKey || e.isComposing) return
  e.preventDefault()
  void write()
}
const placeholder = computed(() => t(`create.assistant.placeholder.${props.engine === 'ace_step' || props.engine === 'stable_audio' ? 'music' : 'song'}`))
const titleId = computed(() => `assist-title-${props.engine}`)
</script>

<template>
  <Teleport to="body">
    <div
      v-if="open" class="as-backdrop fixed inset-0 z-50 flex justify-center bg-black/60 sm:items-center sm:p-4 max-md:items-end"
      @mousedown.self="closeAssistant"
    >
      <form
        ref="el" role="dialog" aria-modal="true" :aria-labelledby="titleId" :aria-describedby="`${titleId}-sub`"
        class="as-dialog relative flex max-h-[calc(100dvh-2rem)] w-full flex-col overflow-y-auto border border-border bg-panel shadow-2xl max-md:max-h-[92dvh] max-md:rounded-t-2xl max-md:border-b-0 md:rounded-xl"
        @keydown="onKeydown" @submit.prevent="write"
      >
        <!-- a phone's sheet: its grip -->
        <span class="mx-auto mt-2 block h-1 w-10 shrink-0 rounded-full bg-border md:hidden" aria-hidden="true"></span>
        <div class="flex items-start gap-3 px-5 pt-4 md:pt-5">
          <div class="min-w-0 flex-1">
            <h2 :id="titleId" class="text-[17px] font-semibold text-text">{{ t('create.assistant.title') }}</h2>
            <p :id="`${titleId}-sub`" class="mt-0.5 text-[13px] text-text-dim">{{ t(noVocals || styleOnly ? 'create.assistant.subtitleStyle' : 'create.assistant.subtitle', { engine: name }) }}</p>
          </div>
          <button
            type="button" class="-me-1.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-text-dim hover:bg-panel-2 hover:text-text focus-visible:outline-2 focus-visible:outline-accent1"
            :title="t('create.assistant.close')" :aria-label="t('create.assistant.close')" @click="closeAssistant"
          ><span aria-hidden="true">✕</span></button>
        </div>

        <!-- no model: what it is for and where it comes from -->
        <template v-if="missing">
          <div class="space-y-4 px-5 pb-5 pt-4">
            <p class="text-[14px] leading-relaxed text-text">{{ t('create.assistant.missingLead', { size: smallest }) }}</p>
            <p class="flex gap-2 rounded-lg bg-panel-2/70 px-3 py-2.5 text-[12.5px] leading-relaxed text-text-dim">
              <svg viewBox="0 0 24 24" class="mt-0.5 h-3.5 w-3.5 shrink-0" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9" /><path d="M12 11v5M12 8h.01" /></svg>
              <span>{{ t(hasExamples ? 'create.assistant.missingHintExamples' : 'create.assistant.missingHint') }}</span>
            </p>
            <div class="as-actions flex justify-end gap-2">
              <button type="button" class="h-9 rounded-lg border border-border px-4 text-[13.5px] text-text-dim hover:bg-panel-2 hover:text-text focus-visible:outline-2 focus-visible:outline-accent1" @click="closeAssistant">{{ t('create.assistant.close') }}</button>
              <router-link
                to="/models" class="inline-flex h-9 items-center justify-center rounded-lg bg-accent1-strong px-4 text-[13.5px] font-semibold text-white hover:bg-accent1-strong/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent1"
                @click="closeAssistant"
              >{{ t('create.assistant.download') }}</router-link>
            </div>
          </div>
        </template>

        <template v-else>
          <div class="space-y-4 px-5 pb-5 pt-4">
            <label class="block">
              <span class="mb-1.5 block text-[13px] font-semibold text-text">{{ t('create.assistant.idea') }}</span>
              <textarea
                ref="box" v-model="idea" rows="2" data-autofocus
                class="block min-h-[4.25rem] w-full resize-none rounded-[10px] border border-border bg-panel-2 px-3 py-2.5 text-[15px] leading-normal text-text [field-sizing:content] max-h-48 placeholder:text-text-dim/70 focus:border-accent1 focus:outline-1 focus:outline-accent1"
                :placeholder="placeholder" @keydown.enter="onEnter"
              ></textarea>
            </label>

            <fieldset>
              <legend class="mb-1.5 text-[13px] font-semibold text-text">{{ t('create.assistant.what') }}</legend>
              <div class="as-boxes flex flex-wrap gap-x-5 gap-y-1">
                <label
                  v-for="f in allFields" :key="f"
                  class="inline-flex min-h-8 items-center gap-2 text-[14px]" :class="fieldOff(f) ? 'cursor-default text-text-dim/60' : 'cursor-pointer text-text'"
                >
                  <input
                    type="checkbox" class="h-4 w-4 rounded border-border accent-accent1" :data-field="f"
                    :checked="fieldOn(f)" :disabled="fieldOff(f)" @change="choices.fields[f] = ($event.target as HTMLInputElement).checked"
                  />
                  {{ t(`create.assistant.field.${f}`) }}
                </label>
              </div>
              <p class="mt-1 text-[12.5px] text-text-dim">{{ t('create.assistant.keepHint') }}</p>
            </fieldset>

            <div v-if="!styleOnly" class="as-lang flex flex-wrap items-center gap-x-5 gap-y-2">
              <label class="inline-flex items-center gap-2.5 text-[13px] text-text-dim">
                {{ t('idea.language') }}
                <select
                  v-model="choices.language" :disabled="noVocals"
                  class="h-8 rounded-lg border border-border bg-panel-2 px-2 text-[13.5px] text-text focus-visible:outline-2 focus-visible:outline-accent1 disabled:opacity-50"
                >
                  <option value="">{{ hasPhrase ? t('idea.languageAuto', { lang: vocalLanguageLabel(detected) }) : t('idea.languageAutoIdea') }}</option>
                  <option v-for="l in VOCAL_LANGUAGES" :key="l.code" :value="l.code">{{ l.label }}</option>
                </select>
              </label>
              <label v-if="hasNoVocals" class="inline-flex min-h-8 cursor-pointer items-center gap-2 text-[14px] text-text">
                <input v-model="choices.noVocals" type="checkbox" class="h-4 w-4 rounded border-border accent-accent1" data-no-vocals />
                {{ t('aceGen.noVocal') }}
              </label>
            </div>

            <p v-if="gpuLine" class="flex gap-2 rounded-lg bg-panel-2/70 px-3 py-2 text-[12.5px] leading-relaxed text-text-dim">
              <svg viewBox="0 0 24 24" class="mt-0.5 h-3.5 w-3.5 shrink-0" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9" /><path d="M12 11v5M12 8h.01" /></svg>
              <span>{{ gpuLine }}</span>
            </p>
            <p v-if="busyElsewhere" class="text-[12.5px] text-text-dim" role="status">{{ t('create.assistant.busy', { engine: run.engine ? ENGINE_SHORT[run.engine] : '' }) }}</p>
            <p v-else-if="warning && !busyHere" class="flex gap-2 text-[13px] leading-relaxed text-text" data-assist-warning>
              <svg viewBox="0 0 24 24" class="mt-0.5 h-3.5 w-3.5 shrink-0 text-status-queued" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z" /><path d="M12 9v4M12 17h.01" /></svg>
              <span>{{ warning }}</span>
            </p>

            <div class="as-actions flex items-center gap-2 pt-1">
              <span class="as-enter me-auto inline-flex items-center gap-1.5 text-[12px] text-text-dim" aria-hidden="true">
                <kbd class="rounded border border-border bg-panel-2 px-1.5 py-px font-sans text-[11px] text-text">Enter</kbd>{{ t('create.assistant.enter') }}
              </span>
              <button type="button" class="h-9 rounded-lg border border-border px-4 text-[13.5px] text-text-dim hover:bg-panel-2 hover:text-text focus-visible:outline-2 focus-visible:outline-accent1" @click="closeAssistant">{{ t('create.assistant.cancel') }}</button>
              <button
                type="submit" data-assist-write
                class="inline-flex h-9 items-center justify-center gap-2 rounded-lg bg-accent1-strong px-4 text-[13.5px] font-semibold text-white hover:bg-accent1-strong/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent1 disabled:cursor-default disabled:opacity-45"
                :disabled="!canWrite" :title="disabledWhy || undefined"
              ><SparklesIcon class="h-3.5 w-3.5" />{{ t(warning ? 'create.assistant.replace' : 'create.assistant.write') }}</button>
            </div>
          </div>
        </template>
      </form>
    </div>
  </Teleport>
</template>

<style scoped>
.as-dialog { max-width: 600px; }
@media (max-width: 1440px) { .as-dialog { max-width: 560px; } }
@media (max-width: 767px) {
  .as-dialog { max-width: none; }
  /* a phone: the boxes one under another, the buttons across the sheet, no Enter hint */
  .as-boxes { flex-direction: column; }
  .as-enter { display: none; }
  .as-actions > * { flex: 2 1 0; white-space: nowrap; }
  .as-actions > [type='submit'], .as-actions > a { flex: 3 1 0; }
  .as-dialog > div:last-child { padding-bottom: max(1.25rem, env(safe-area-inset-bottom)); }
}
</style>
