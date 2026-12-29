<script setup lang="ts">
// The version that runs here, whether a newer one is out, and the daily check for it (stores/appUpdate).
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { useAppUpdateStore } from '../../stores/appUpdate'

const { t } = useI18n()
const store = useAppUpdateStore()
const state = computed(() => store.state)
const status = computed(() => {
  const s = state.value
  if (!s || store.checking) return ''
  if (store.failed || s.failed) return t('appUpdate.failed')
  return s.latest && s.current && !s.newer ? t('appUpdate.latest') : ''
})
</script>

<template>
  <div v-if="state" class="grid gap-2 py-4 sm:grid-cols-[14rem_minmax(0,1fr)] sm:gap-6">
    <div>
      <p class="text-sm font-medium text-text">{{ t('appUpdate.title') }}</p>
      <p v-if="state.current" class="mt-0.5 text-xs leading-relaxed text-text-dim">{{ t('appUpdate.current', { version: state.current }) }}</p>
    </div>
    <div class="min-w-0">
      <p v-if="state.newer && state.url" class="mb-3 text-sm text-text">
        {{ t('appUpdate.out', { version: state.latest }) }}
        <a :href="state.url" target="_blank" rel="noopener" class="ms-1 text-accent1-text hover:underline">{{ t('appUpdate.open') }}</a>
        <span class="mt-0.5 block text-xs leading-relaxed text-text-dim">{{ t('appUpdate.how') }}</span>
      </p>
      <div class="flex flex-wrap items-center gap-x-4 gap-y-2">
        <div class="flex items-center gap-2.5">
          <button
            type="button" role="switch" :aria-checked="state.enabled" aria-labelledby="general-update-auto" aria-describedby="general-update-hint"
            class="inline-flex h-7 shrink-0 items-center rounded-full px-0.5 focus-visible:outline-2 focus-visible:outline-accent1"
            @click="store.setEnabled(!state.enabled)"
          ><span class="relative block h-6 w-11 rounded-full transition-colors" :class="state.enabled ? 'bg-accent1' : 'bg-slider-track/60'"><span class="absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-[inset-inline-start] motion-reduce:transition-none" :class="state.enabled ? 'start-[22px]' : 'start-0.5'"></span></span></button>
          <span id="general-update-auto" class="text-sm text-text">{{ t('appUpdate.auto') }}</span>
        </div>
        <button
          type="button" class="rounded-lg border border-border px-3 py-1.5 text-xs text-text hover:bg-panel-2 disabled:opacity-40"
          :disabled="store.checking" @click="store.check()"
        >{{ store.checking ? t('appUpdate.checking') : t('appUpdate.check') }}</button>
        <span role="status" class="text-xs text-text-dim">{{ status }}</span>
      </div>
      <p id="general-update-hint" class="mt-1.5 max-w-2xl text-xs leading-relaxed text-text-dim">{{ t('appUpdate.hint') }}</p>
    </div>
  </div>
</template>
