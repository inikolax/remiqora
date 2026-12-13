<script setup lang="ts">
// A part that is not on this computer (YuE2, stem separation, ACE-Step's base model, Stable Audio): what it gives, how
// much there is to download, and the way to get it. In the desktop app the button opens its install screen with the
// part picked; a source install is pointed at the setup script. `compact` fits inside a panel or a card; the full card
// also points at the Models page and, on Create, at ACE-Step, which is always there, so the page is not a dead end.
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRoute, useRouter } from 'vue-router'
import type { LocationQueryRaw } from 'vue-router'
import { useFeaturesStore, type FeatureId } from '../../stores/features'
import DownloadIcon from './icons/DownloadIcon.vue'

const props = defineProps<{ feature: FeatureId; compact?: boolean }>()
const { t } = useI18n()
const route = useRoute()
const router = useRouter()
const features = useFeaturesStore()

/** On Create, a card for an engine that is missing offers ACE-Step instead (the rail's own way: the address). */
const offersAce = computed(() => !props.compact && route.name === 'create' && (props.feature === 'yue2' || props.feature === 'stableAudio'))
const showModelsLink = computed(() => !props.compact && route.name !== 'models')
/** The desktop app installs the part itself, unless it is ACE Music on a system its installer does not offer it on. */
const canInstall = computed(() => features.canInstall(props.feature))
/** Otherwise the way to get it: the desktop app without ACE Music says so; a source install is pointed at the setup
 *  script, ACE Music's own switches for it. */
const manualKey = computed(() => (props.feature !== 'aceMusic'
  ? 'notInstalled.manual'
  : features.desktop ? 'notInstalled.aceMusic.notOffered' : 'notInstalled.aceMusic.manual'))

function openAce(): void {
  try { localStorage.setItem('remiqora_create_engine', 'ace_step') } catch { /* private window */ }
  const query: LocationQueryRaw = { ...route.query, engine: 'ace_step' }
  delete query.ace
  delete query.view
  void router.replace({ name: 'create', query })
}
</script>

<template>
  <div
    class="rounded-xl border border-dashed border-border bg-panel/50"
    :class="props.compact ? 'flex flex-wrap items-center gap-x-4 gap-y-2 p-3 text-xs' : 'mx-auto max-w-xl p-8 text-center'"
  >
    <div :class="props.compact ? 'min-w-0 flex-1' : ''">
      <p class="font-semibold text-text" :class="props.compact ? 'text-sm' : 'text-lg'">{{ t(`notInstalled.${props.feature}.title`) }}</p>
      <p class="mt-1 leading-relaxed text-text-dim" :class="props.compact ? '' : 'text-sm'">{{ t(`notInstalled.${props.feature}.text`) }}</p>
      <p class="mt-1.5 leading-relaxed text-text-dim" :class="props.compact ? '' : 'text-sm'">{{ t('notInstalled.download', { size: t(`notInstalled.${props.feature}.size`) }) }}</p>
      <p v-if="!canInstall" class="mt-1.5 text-text-dim" :class="props.compact ? '' : 'text-sm'">{{ t(manualKey) }}</p>
    </div>
    <button
      v-if="canInstall"
      type="button"
      class="accent-gradient inline-flex shrink-0 items-center gap-2 rounded-lg font-semibold text-white"
      :class="props.compact ? 'px-3 py-1.5 text-xs' : 'mt-5 px-4 py-2 text-sm'"
      @click="features.install(props.feature)"
    >
      <DownloadIcon class="h-4 w-4" />
      {{ t('notInstalled.install', { size: t(`notInstalled.${props.feature}.size`) }) }}
    </button>

    <!-- the way on: ACE-Step is always installed -->
    <div v-if="offersAce" class="mt-6 flex flex-wrap items-center justify-center gap-x-3 gap-y-2 border-t border-border pt-4">
      <span class="text-sm text-text-dim">{{ t(props.feature === 'yue2' ? 'notInstalled.aceInstead' : 'notInstalled.aceInsteadSound') }}</span>
      <button
        type="button"
        class="inline-flex min-h-9 items-center rounded-lg border border-border px-3 text-sm text-text transition-colors hover:border-accent1/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent1"
        @click="openAce"
      >{{ t('notInstalled.openAce') }}</button>
    </div>
    <p v-if="showModelsLink" class="mt-4 text-sm">
      <router-link
        to="/models"
        class="inline-flex min-h-6 items-center rounded text-accent1-text underline-offset-2 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent1"
      >{{ t('notInstalled.modelsLink') }}</router-link>
    </p>
  </div>
</template>
