<script setup lang="ts">
import { computed, onBeforeUnmount, reactive, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import * as voiceApi from '../../api/aceMusicVoice'
import type { PlanRequest } from '../../api/aceMusicVoice'
import { useFeaturesStore } from '../../stores/features'
import { useDialogA11y } from '../../composables/useDialogA11y'
import { formatClock } from '../../composables/formatCreated'
import { keyName, planErrorKey, planFromApi, planProblem, readKey, readLength, tonicOptions, writeKey } from '../../utils/aceMusicPlan'
import type { AmPlan, KeyMode } from '../../utils/aceMusicPlan'
import InspNumber from '../../components/shared/sheet/InspNumber.vue'
import InspSelect from '../../components/shared/sheet/InspSelect.vue'

/**
 * «Plan first»: ACE Music writes only the plan of the song (its description, tempo, key, metre, language and length, no
 * sound), the user reads and changes it, and the song is made from it with the plan's own seed. `request`: the song as
 * the form has it; the window is open while there is one. `kept`: the user's own style, when the form keeps it as
 * written ("Keep my style as written"): the plan's description is then that text.
 */
const props = defineProps<{ request: PlanRequest | null; kept?: string | null; sending?: boolean; error?: string }>()
const emit = defineEmits<{ close: []; create: [plan: AmPlan, seed: number | null] }>()
const { t, te, locale } = useI18n()
const features = useFeaturesStore()

const el = ref<HTMLElement | null>(null)
const open = computed(() => props.request != null)
const { onKeydown } = useDialogA11y(el, () => open.value, close)

const off = computed(() => (features.features.ace_music_plan === false ? features.features.ace_music_plan_reason ?? 'not_installed' : null))
const phase = ref<'making' | 'ready' | 'error'>('making')
const status = ref<voiceApi.PlanPrep['status']>('starting')
const failure = ref('')
const seed = ref<number | null>(null)
const plan = reactive<AmPlan>(planFromApi(null))
/** The plan as ACE Music wrote it: a changed field says what it was. */
const was = ref<AmPlan>(planFromApi(null))
const lengthText = ref('')

/** Bumped by every start, stop and close: an older run's answers are dropped. */
let run = 0
let running: string | null = null
const MAX_FAILS = 10
const POLL_MS = 1000
const sleep = (ms: number): Promise<void> => new Promise((r) => setTimeout(r, ms))
function said(raw: string): string {
  const key = planErrorKey(raw)
  return key ? t(`aceMusic.plan.errors.${key}`) : raw || t('aceMusic.plan.errors.lost')
}
function stopRun(): void {
  run++
  const id = running
  running = null
  if (id) void voiceApi.cancelPlan(id).catch(() => undefined)
}
async function make(again = false): Promise<void> {
  const req = props.request
  if (!req || off.value) return
  stopRun()
  const me = run
  phase.value = 'making'
  status.value = 'starting'
  failure.value = ''
  try {
    // another plan is one with another seed: the backend draws it
    let prep = await voiceApi.startPlan(again ? { ...req, seed: undefined } : req)
    if (me !== run) { void voiceApi.cancelPlan(prep.id).catch(() => undefined); return }
    running = prep.id
    let fails = 0
    while (!['ready', 'error', 'cancelled'].includes(prep.status)) {
      status.value = prep.status
      await sleep(POLL_MS)
      if (me !== run) return
      try {
        prep = await voiceApi.planPrep(prep.id)
        fails = 0
      } catch (e) {
        if (++fails >= MAX_FAILS) throw e
      }
      if (me !== run) return
    }
    running = null
    if (prep.status !== 'ready' || !prep.plan) throw new Error(prep.error ?? '')
    take(planFromApi(prep.plan), prep.seed)
  } catch (e) {
    if (me !== run) return
    running = null
    failure.value = said(e instanceof Error ? e.message : String(e))
    phase.value = 'error'
  }
}
function take(p: AmPlan, s: number): void {
  const key = readKey(p.keyscale)
  if (key) p.keyscale = writeKey(key.tonic, key.mode)
  if (props.kept?.trim()) p.planCaption = props.kept.trim()
  if (p.bpm != null) p.bpm = Math.round(p.bpm)
  if (p.duration != null) p.duration = Math.round(p.duration)
  was.value = { ...p }
  Object.assign(plan, p)
  lengthText.value = p.duration != null ? formatClock(p.duration) : ''
  seed.value = s
  phase.value = 'ready'
}
function close(): void {
  if (props.sending) return
  stopRun()
  emit('close')
}
watch(() => props.request, (r) => { if (r) void make(); else stopRun() }, { immediate: true })
onBeforeUnmount(stopRun)

// ---- the fields ----
const auto = computed(() => t('aceMusic.autoModel'))
const key = computed(() => readKey(plan.keyscale))
const tonics = computed(() => [{ value: '', label: auto.value }, ...tonicOptions(t)])
const modes = computed(() => (['major', 'minor'] as const).map((m) => ({ value: m, label: t(`aceMusic.keyNames.${m}`) })))
function setTonic(v: string): void { plan.keyscale = v === '' ? '' : writeKey(Number(v), key.value?.mode ?? 'major') }
function setMode(v: string): void { if (key.value) plan.keyscale = writeKey(key.value.tonic, v as KeyMode) }
const metreText = (m: number | null): string => (m == null ? auto.value : m === 6 ? '6/8' : `${m}/4`)
const metres = computed(() => [...new Set([2, 3, 4, 6, ...(was.value.timesignature ? [was.value.timesignature] : [])])].map((m) => ({ value: String(m), label: metreText(m) })))
const LANGUAGES = ['en', 'ru', 'kk', 'uk', 'es', 'pt', 'fr', 'de', 'it', 'pl', 'nl', 'tr', 'ar', 'hi', 'id', 'vi', 'th', 'ja', 'ko', 'zh', 'yue']
const languageName = (code: string): string => {
  if (!code) return auto.value
  try {
    const name = new Intl.DisplayNames([locale.value], { type: 'language' }).of(code) ?? code
    return name.charAt(0).toLocaleUpperCase(locale.value) + name.slice(1)
  } catch { return code }
}
const languages = computed(() => ['', ...new Set([...(was.value.language ? [was.value.language] : []), ...LANGUAGES])].map((c) => ({ value: c, label: languageName(c) })))
watch(lengthText, (v) => { plan.duration = v.trim() ? readLength(v) ?? NaN : null })

type Field = 'bpm' | 'keyscale' | 'timesignature' | 'language' | 'duration'
const changed = (f: Field): boolean => plan[f] !== was.value[f]
const wasText = (f: Field): string => {
  const w = was.value
  const v = f === 'keyscale' ? keyName(w.keyscale, t) : f === 'timesignature' ? metreText(w.timesignature) : f === 'language' ? languageName(w.language)
    : f === 'duration' ? (w.duration != null ? formatClock(w.duration) : '') : w.bpm != null ? String(w.bpm) : ''
  return t('sheet.was', { v: v || auto.value })
}
function putBack(f: Field): void {
  if (f === 'duration') lengthText.value = was.value.duration != null ? formatClock(was.value.duration) : ''
  else Object.assign(plan, { [f]: was.value[f] })
}
const problem = computed(() => (phase.value !== 'ready' ? null : Number.isNaN(plan.duration) ? 'length' as const : planProblem(plan)))
const working = computed(() => t(te(`aceMusic.plan.stage.${status.value}`) ? `aceMusic.plan.stage.${status.value}` : 'aceMusic.plan.stage.planning'))
function create(): void {
  if (phase.value !== 'ready' || problem.value || props.sending) return
  emit('create', { ...plan }, seed.value)
}
const ROW = 'flex min-h-10 flex-wrap items-center gap-x-2.5 gap-y-1'
const NAME = 'w-28 shrink-0 text-[13.5px] text-text/85'
const HINT = 'text-[12.5px] text-text-dim'
const QUIET = 'inline-flex h-9 items-center rounded-lg px-3 text-[13.5px] text-text-dim hover:bg-panel-2 hover:text-text focus-visible:outline-2 focus-visible:outline-accent1 disabled:opacity-45'
const FILL = 'accent-gradient inline-flex h-9 items-center rounded-lg px-4 text-[13.5px] font-semibold text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent1 disabled:opacity-50'
</script>

<template>
  <Teleport to="body">
    <div v-if="open" class="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4" @mousedown.self="close">
      <div ref="el" role="dialog" aria-modal="true" aria-labelledby="am-plan-title" class="flex max-h-[90vh] w-full max-w-[680px] flex-col overflow-hidden rounded-xl border border-border bg-panel shadow-2xl" data-plan-dialog @keydown="onKeydown">
        <header class="flex shrink-0 items-center gap-3 border-b border-border px-5 py-3">
          <h2 id="am-plan-title" class="flex-1 text-[15px] font-semibold text-text">{{ t('aceMusic.plan.title') }}</h2>
          <button type="button" class="flex h-8 w-8 items-center justify-center rounded-md text-text-dim hover:bg-panel-2 hover:text-text focus-visible:outline-2 focus-visible:outline-accent1" :title="t('common.close')" :aria-label="t('common.close')" @click="close"><span aria-hidden="true">✕</span></button>
        </header>
        <div class="min-h-0 flex-1 overflow-y-auto px-5 py-4">
          <!-- not possible here: why, and where to get it -->
          <p v-if="off" class="text-[13.5px] leading-relaxed text-text">{{ t(`aceMusic.plan.why.${off}`) }} <router-link to="/models#ace-music" class="text-accent1-text underline-offset-2 hover:underline" @click="close">{{ t('aceMusic.singer.openModels') }}</router-link></p>
          <div v-else-if="phase === 'making'" class="flex items-start gap-3 py-2" role="status">
            <span class="mt-0.5 h-4 w-4 shrink-0 animate-spin rounded-full border-2 border-accent1 border-t-transparent motion-reduce:animate-none" aria-hidden="true"></span>
            <span><b class="block text-[14px] font-medium text-text">{{ working }}</b><small class="block text-[12.5px] text-text-dim">{{ t(status === 'planning' ? 'aceMusic.plan.seconds' : 'aceMusic.plan.engineFirst') }}</small></span>
          </div>
          <p v-else-if="phase === 'error'" class="rounded-lg bg-status-failed/10 p-2.5 text-[13px] text-status-failed" role="alert">{{ failure }}</p>
          <template v-else>
            <label for="am-plan-caption" class="flex items-baseline justify-between gap-3 text-[13.5px] font-medium text-text">{{ t('aceMusic.plan.caption') }}<span class="text-[12.5px] font-normal text-text-dim">{{ t(kept ? 'aceMusic.plan.captionKept' : 'aceMusic.plan.captionSub') }}</span></label>
            <textarea id="am-plan-caption" v-model="plan.planCaption" data-autofocus rows="4" aria-describedby="am-plan-caption-hint" class="mt-1.5 w-full resize-y rounded-[10px] border border-border bg-panel-2 px-3.5 py-2.5 text-[14px] leading-[1.6] text-text focus:border-accent1 focus:outline-1 focus:outline-accent1"></textarea>
            <p id="am-plan-caption-hint" class="mb-3 mt-1 text-[12.5px] text-text-dim">{{ t('aceMusic.plan.captionHint') }}</p>
            <div :class="ROW">
              <label for="am-plan-bpm" :class="NAME">{{ t('aceMusic.bpm') }}</label>
              <InspNumber id="am-plan-bpm" :value="plan.bpm" :step="1" :def="was.bpm ?? 100" :auto="auto" :min="30" :max="300" :label="t('aceMusic.bpm')" :changed="changed('bpm')" @update="(v) => { plan.bpm = v }" />
              <template v-if="changed('bpm')"><span :class="HINT">{{ wasText('bpm') }}</span><button type="button" class="rounded text-[12.5px] text-accent1-text hover:underline focus-visible:outline-2 focus-visible:outline-accent1" @click="putBack('bpm')">{{ t('aceMusic.plan.putBack') }}</button></template>
            </div>
            <div :class="ROW">
              <label for="am-plan-key" :class="NAME">{{ t('aceMusic.key') }}</label>
              <InspSelect id="am-plan-key" :value="key ? String(key.tonic) : ''" :options="tonics" :label="t('aceMusic.key')" :changed="changed('keyscale')" @update="setTonic" />
              <InspSelect v-if="key" :value="key.mode" :options="modes" :label="t('aceMusic.plan.mode')" :changed="changed('keyscale')" @update="setMode" />
              <template v-if="changed('keyscale')"><span :class="HINT">{{ wasText('keyscale') }}</span><button type="button" class="rounded text-[12.5px] text-accent1-text hover:underline focus-visible:outline-2 focus-visible:outline-accent1" @click="putBack('keyscale')">{{ t('aceMusic.plan.putBack') }}</button></template>
            </div>
            <div :class="ROW">
              <label for="am-plan-metre" :class="NAME">{{ t('aceMusic.metre') }}</label>
              <InspSelect id="am-plan-metre" :value="plan.timesignature == null ? '' : String(plan.timesignature)" :options="[{ value: '', label: auto }, ...metres]" :label="t('aceMusic.metre')" :changed="changed('timesignature')" @update="(v) => { plan.timesignature = v ? Number(v) : null }" />
              <template v-if="changed('timesignature')"><span :class="HINT">{{ wasText('timesignature') }}</span><button type="button" class="rounded text-[12.5px] text-accent1-text hover:underline focus-visible:outline-2 focus-visible:outline-accent1" @click="putBack('timesignature')">{{ t('aceMusic.plan.putBack') }}</button></template>
            </div>
            <div :class="ROW">
              <label for="am-plan-language" :class="NAME">{{ t('aceMusic.plan.language') }}</label>
              <InspSelect id="am-plan-language" :value="plan.language" :options="languages" :label="t('aceMusic.plan.language')" :changed="changed('language')" @update="(v) => { plan.language = v }" />
              <template v-if="changed('language')"><span :class="HINT">{{ wasText('language') }}</span><button type="button" class="rounded text-[12.5px] text-accent1-text hover:underline focus-visible:outline-2 focus-visible:outline-accent1" @click="putBack('language')">{{ t('aceMusic.plan.putBack') }}</button></template>
            </div>
            <div :class="ROW">
              <label for="am-plan-length" :class="NAME">{{ t('sheet.length') }}</label>
              <input id="am-plan-length" v-model="lengthText" type="text" :placeholder="auto" class="h-8 w-40 rounded-lg border bg-panel-2 px-2.5 text-end text-[13.5px] tabular-nums text-text placeholder:text-text-dim/70 focus:border-accent1 focus:outline-1 focus:outline-accent1" :class="problem === 'length' ? 'border-status-failed' : changed('duration') ? 'border-accent2/60' : 'border-border'" />
              <template v-if="changed('duration')"><span :class="HINT">{{ wasText('duration') }}</span><button type="button" class="rounded text-[12.5px] text-accent1-text hover:underline focus-visible:outline-2 focus-visible:outline-accent1" @click="putBack('duration')">{{ t('aceMusic.plan.putBack') }}</button></template>
              <span v-else :class="HINT">{{ t(request?.duration == null ? 'aceMusic.plan.lengthByModel' : 'aceMusic.plan.lengthByForm') }}</span>
            </div>
            <p v-if="problem || error" class="mt-3 rounded-lg bg-status-failed/10 p-2 text-[12.5px] text-status-failed" role="alert">{{ problem ? t(`aceMusic.plan.problem.${problem}`) : error }}</p>
          </template>
        </div>
        <footer class="flex shrink-0 flex-wrap items-center gap-2 border-t border-border px-5 py-3">
          <button v-if="!off && phase === 'ready'" type="button" :class="QUIET" class="-ms-3" :disabled="sending" :title="t('aceMusic.plan.anotherTip')" @click="make(true)">{{ t('aceMusic.plan.another') }}</button>
          <span class="flex-1"></span>
          <button type="button" :class="QUIET" :disabled="sending" @click="close">{{ t(!off && phase === 'making' ? 'aceMusic.plan.stop' : 'common.close') }}</button>
          <button v-if="!off && phase === 'error'" type="button" :class="FILL" @click="make()">{{ t('aceMusic.plan.retry') }}</button>
          <button v-if="!off && phase === 'ready'" type="button" :class="FILL" :disabled="!!problem || sending" @click="create">{{ t('aceMusic.plan.create') }}</button>
        </footer>
      </div>
    </div>
  </Teleport>
</template>
