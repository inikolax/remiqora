<script setup lang="ts">
// Where models and programs are downloaded from: the official addresses, or copies of them (mirrors) that other people
// run. Taken by the next download; the desktop installer reads the same choice.
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import type { DownloadSourceId } from '../../api/engines'
import { useEnginesStore } from '../../stores/engines'

const { t } = useI18n()
const store = useEnginesStore()
const source = computed(() => store.state?.download_source)
const saving = ref(false)
const failed = ref(false)
async function pick(e: Event) {
  const el = e.target as HTMLSelectElement
  saving.value = true
  failed.value = false
  try {
    await store.saveDownloadSource(el.value as DownloadSourceId)
  } catch {
    failed.value = true
    el.value = source.value?.source ?? 'auto'
  } finally {
    saving.value = false
  }
}
</script>

<template>
  <div v-if="source" class="grid gap-2 py-4 sm:grid-cols-[14rem_minmax(0,1fr)] sm:gap-6">
    <label for="general-source" class="text-sm font-medium text-text">{{ t('models.source.title') }}</label>
    <div class="min-w-0">
      <select
        id="general-source" :value="source.source" :disabled="saving" aria-describedby="general-source-hint"
        class="w-full max-w-md rounded-lg border border-border bg-panel-2 px-2.5 py-1.5 text-sm text-text disabled:opacity-50" @change="pick"
      >
        <option v-for="s in source.choices" :key="s" :value="s">{{ t(`models.source.${s}`) }}</option>
      </select>
      <p id="general-source-hint" class="mt-1.5 max-w-2xl text-xs leading-relaxed text-text-dim">{{ t('models.source.hint') }}</p>
      <p v-if="failed" class="mt-1.5 text-xs text-status-failed" role="alert">{{ t('models.source.failed') }}</p>
    </div>
  </div>
</template>
