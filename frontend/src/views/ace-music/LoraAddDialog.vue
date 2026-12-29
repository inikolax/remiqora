<script setup lang="ts">
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import type { AmLora, LoraKind } from '../../api/aceMusicLoras'
import { ApiError } from '../../api/http'
import { useAceMusicLorasStore } from '../../stores/aceMusicLoras'
import { readLoraFile } from '../../utils/loraFile'
import WindowShell from '../../components/shared/WindowShell.vue'
import { ERROR, FILL, HINT, RADIO, SECOND } from '../../components/shared/windowButtons'

/**
 * «Add a LoRA»: a file is looked at before it is copied (whether it fits, what it is for), then copied into Remiqora's
 * folder. The copying goes on with the window closed. `for`: the part of ACE Music it is needed for, when that is known.
 */
const props = defineProps<{ for?: LoraKind }>()
const emit = defineEmits<{ added: [lora: AmLora, kind: LoraKind]; close: [] }>()
const { t, locale } = useI18n()
const store = useAceMusicLorasStore()

const file = ref<File | null>(null)
const config = ref<File | null>(null)
/** What the file itself says. */
const known = ref<LoraKind | null>(null)
const kind = ref<LoraKind>(props.for ?? 'dit')
const bad = ref(false)
const configBad = ref(false)
const error = ref('')
const said = ref('')
const pick = ref<HTMLInputElement | null>(null)
const pickConfig = ref<HTMLInputElement | null>(null)

const gb = computed(() => new Intl.NumberFormat(locale.value, { maximumFractionDigits: 1 }).format(store.maxBytes / 1024 ** 3))
const size = (bytes: number): string => (bytes >= 1e9
  ? t('loraFiles.gb', { n: new Intl.NumberFormat(locale.value, { maximumFractionDigits: 1 }).format(bytes / 1e9) })
  : t('loraFiles.mb', { n: Math.max(1, Math.round(bytes / 1e6)) }))
const view = computed(() => (store.adding ? 'copying' : bad.value ? 'bad' : file.value ? 'file' : 'choose'))

async function onFile(e: Event): Promise<void> {
  const input = e.target as HTMLInputElement
  const f = input.files?.[0]
  input.value = ''
  if (!f) return
  error.value = said.value = ''
  config.value = null
  configBad.value = false
  const read = await readLoraFile(f, store.maxBytes)
  bad.value = !read.fits
  file.value = read.fits ? f : null
  known.value = read.fits ? read.kind : null
}
function onConfig(e: Event): void {
  const input = e.target as HTMLInputElement
  const f = input.files?.[0]
  input.value = ''
  if (!f) return
  configBad.value = !/\.json$/i.test(f.name) || f.size > 1024 * 1024
  config.value = configBad.value ? null : f
}
async function add(): Promise<void> {
  if (!file.value) return
  error.value = said.value = ''
  const what = known.value ?? kind.value
  try {
    const lora = await store.add(file.value, config.value, what)
    if (!lora) return
    emit('added', lora, lora.kind ?? what)
    emit('close')
  } catch (e) {
    if (e instanceof ApiError && (e.status === 400 || e.status === 413) && !config.value) { bad.value = true; file.value = null; return }
    error.value = t('loraFiles.addFailed')
    said.value = e instanceof ApiError && e.status ? e.message : ''
  }
}
</script>

<template>
  <WindowShell :title="t('loraFiles.addTitle')" :view="view" @close="emit('close')">
    <div v-if="error" :class="ERROR" role="alert">
      <p>{{ error }}</p>
      <details v-if="said" class="mt-1 text-text-dim"><summary class="cursor-pointer">{{ t('loraFiles.said') }}</summary><p class="mt-1 break-words">{{ said }}</p></details>
    </div>
    <div v-if="view === 'copying'" class="space-y-2">
      <p class="flex items-baseline justify-between gap-3 text-[13.5px] text-text"><span>{{ t('loraFiles.copying') }}</span><span class="tabular-nums text-text-dim">{{ Math.round((store.adding?.share ?? 0) * 100) }}%</span></p>
      <div class="h-1.5 overflow-hidden rounded-full bg-panel-2" role="progressbar" :aria-label="t('loraFiles.copying')" aria-valuemin="0" aria-valuemax="100" :aria-valuenow="Math.round((store.adding?.share ?? 0) * 100)">
        <div class="h-full bg-accent1" :style="{ width: `${(store.adding?.share ?? 0) * 100}%` }"></div>
      </div>
      <p class="break-all" :class="HINT">{{ store.adding?.name }}</p>
    </div>
    <p v-else-if="view === 'bad'" :class="ERROR" role="alert">{{ t('loraFiles.bad', { gb }) }}</p>
    <template v-else-if="file">
      <p class="flex items-baseline justify-between gap-3 text-[13.5px] text-text"><span class="min-w-0 break-all">{{ file.name }}</span><span class="shrink-0 text-text-dim">{{ size(file.size) }}</span></p>
      <fieldset v-if="!known">
        <legend class="mb-1.5 text-[13px] font-medium text-text">{{ t('loraFiles.whatFor') }} <span class="font-normal text-text-dim">{{ t('loraFiles.whatForSub') }}</span></legend>
        <label v-for="k in (['dit', 'lm'] as const)" :key="k" class="flex cursor-pointer items-start gap-3 rounded-lg px-2.5 py-2 hover:bg-panel-2" :class="kind === k && 'bg-accent1/10'">
          <input v-model="kind" type="radio" name="lora-kind" :value="k" :class="RADIO" />
          <span><span class="block text-[13.5px] text-text">{{ t(k === 'dit' ? 'loraFiles.sound' : 'loraFiles.words') }}</span><span class="block" :class="HINT">{{ t(k === 'dit' ? 'loraFiles.soundLong' : 'loraFiles.wordsLong') }}</span></span>
        </label>
      </fieldset>
      <p v-else class="text-[13.5px] text-text">{{ t(known === 'dit' ? 'loraFiles.sound' : 'loraFiles.words') }}</p>
      <div class="space-y-1">
        <button type="button" :class="SECOND" @click="pickConfig?.click()">{{ config ? config.name : t('loraFiles.config') }}</button>
        <p v-if="configBad" class="text-[12.5px] text-status-failed" role="alert">{{ t('loraFiles.configBad') }}</p>
        <p v-else :class="HINT">{{ t('loraFiles.configSub') }}</p>
      </div>
    </template>
    <template v-else>
      <p :class="HINT">{{ t('loraFiles.lead') }}</p>
      <p :class="HINT">{{ t('loraFiles.chooseHint', { gb }) }}</p>
    </template>
    <input ref="pick" type="file" accept=".safetensors" class="hidden" tabindex="-1" aria-hidden="true" @change="onFile" />
    <input ref="pickConfig" type="file" accept=".json,application/json" class="hidden" tabindex="-1" aria-hidden="true" @change="onConfig" />
    <template #foot>
      <button v-if="view === 'copying'" type="button" :class="SECOND" @click="store.stopAdding()">{{ t('loraFiles.stop') }}</button>
      <template v-else>
        <button type="button" :class="SECOND" @click="emit('close')">{{ t(bad ? 'loraFiles.close' : 'loraFiles.cancel') }}</button>
        <button v-if="view === 'file'" type="button" :class="FILL" data-autofocus @click="add">{{ t('loraFiles.addButton') }}</button>
        <button v-else type="button" :class="FILL" data-autofocus @click="pick?.click()">{{ t(bad ? 'loraFiles.other' : 'loraFiles.choose') }}</button>
      </template>
    </template>
  </WindowShell>
</template>
