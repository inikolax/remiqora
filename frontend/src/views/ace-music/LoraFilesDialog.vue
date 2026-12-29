<script setup lang="ts">
import { nextTick, onMounted, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import type { AmLora } from '../../api/aceMusicLoras'
import { ApiError } from '../../api/http'
import { useAceMusicLorasStore } from '../../stores/aceMusicLoras'
import WindowShell from '../../components/shared/WindowShell.vue'
import { DANGER, ERROR, HINT, SECOND } from '../../components/shared/windowButtons'

/** «LoRA files»: what there is; the ones of Remiqora's own folder can be deleted, after a question. */
const emit = defineEmits<{ removed: [path: string]; close: [] }>()
const { t, locale } = useI18n()
const store = useAceMusicLorasStore()
onMounted(() => { void store.load() })

const asking = ref<string | null>(null)
const removing = ref(false)
const error = ref('')
const keep = ref<HTMLButtonElement[]>([])
async function ask(l: AmLora): Promise<void> {
  error.value = ''
  asking.value = l.path
  await nextTick()
  keep.value[0]?.focus()
}
async function remove(l: AmLora): Promise<void> {
  if (removing.value) return
  removing.value = true
  error.value = ''
  try {
    await store.remove(l.path)
    emit('removed', l.path)
  } catch (e) {
    error.value = t(e instanceof ApiError && e.status === 409 ? 'loraFiles.busy' : 'loraFiles.removeFailed')
  } finally {
    removing.value = false
    asking.value = null
  }
}
function about(l: AmLora): string {
  const kind = store.kindOf(l)
  const n = (v: number, digits: number): string => new Intl.NumberFormat(locale.value, { maximumFractionDigits: digits }).format(v)
  const size = l.size >= 1e9 ? t('loraFiles.gb', { n: n(l.size / 1e9, 1) }) : t('loraFiles.mb', { n: n(Math.max(1, l.size / 1e6), 0) })
  return [t(kind === 'dit' ? 'loraFiles.sound' : kind === 'lm' ? 'loraFiles.words' : 'loraFiles.unknownKind'), size, ...(l.source === 'used' ? [t('loraFiles.elsewhere')] : [])].join(' · ')
}
</script>

<template>
  <WindowShell :title="t('loraFiles.filesTitle')" :view="[asking, store.loras.length]" @close="emit('close')">
    <p v-if="error || store.failed" :class="ERROR" role="alert">{{ error || t('loraFiles.listFailed') }}</p>
    <p v-if="store.loaded && !store.loras.length" :class="HINT">{{ t('loraFiles.empty') }}</p>
    <ul class="divide-y divide-border/60">
      <li v-for="l in store.loras" :key="l.path" class="py-2.5">
        <div class="flex items-center gap-3">
          <div class="min-w-0 flex-1">
            <p class="truncate text-[13.5px] text-text" :title="l.path">{{ l.name }}</p>
            <p :class="HINT">{{ about(l) }}</p>
          </div>
          <button v-if="l.source === 'folder' && asking !== l.path" type="button" :class="SECOND" :aria-label="t('loraFiles.removeOne', { name: l.name })" @click="ask(l)">{{ t('loraFiles.remove') }}</button>
        </div>
        <div v-if="asking === l.path" class="mt-2 space-y-2 rounded-lg bg-panel-2 p-3" role="alert">
          <p class="text-[13px] text-text">{{ t('loraFiles.ask', { name: l.name }) }}</p>
          <div class="flex flex-wrap gap-2">
            <button ref="keep" type="button" :class="SECOND" @click="asking = null">{{ t('loraFiles.keep') }}</button>
            <button type="button" :class="DANGER" :disabled="removing" @click="remove(l)">{{ t('loraFiles.removeYes') }}</button>
          </div>
        </div>
      </li>
    </ul>
    <p v-if="store.folder" class="break-all" :class="HINT">{{ t('loraFiles.folder') }} <span class="select-all text-text">{{ store.folder }}</span></p>
    <template #foot><button type="button" :class="SECOND" data-autofocus @click="emit('close')">{{ t('loraFiles.close') }}</button></template>
  </WindowShell>
</template>
