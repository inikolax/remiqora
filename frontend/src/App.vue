<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, watch, watchEffect } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRoute } from 'vue-router'
import { useOrchestratorStore } from './stores/orchestrator'
import { useSystemStore } from './stores/system'
import { useFeaturesStore } from './stores/features'
import AppFooter from './components/shared/AppFooter.vue'
import AppHeader from './components/shared/AppHeader.vue'
import ArtistDialog from './components/shared/ArtistDialog.vue'
import SongChangeDialog from './views/ace-music/SongChangeDialog.vue'
import DownloadDialog from './components/shared/DownloadDialog.vue'
import RecipeDialog from './components/shared/RecipeDialog.vue'
import VoiceDialog from './views/ace-music/VoiceDialog.vue'
import PlayerBar from './components/shared/PlayerBar.vue'
import { usePlayerStore } from './stores/player'
import { useSettingsStore } from './stores/settings'
import { useCoversStore } from './stores/covers'
import { useAppUpdateStore } from './stores/appUpdate'
import { PAGE_EDGES } from './composables/pageEdges'

const orchestrator = useOrchestratorStore()
const system = useSystemStore()
const features = useFeaturesStore()
const settings = useSettingsStore()
const covers = useCoversStore()
const appUpdate = useAppUpdateStore()
const { t } = useI18n()
const route = useRoute()
// The editor is a workspace (route meta): the full window width and, from lg up, exactly one screen high, so the
// timeline and the AI panel scroll inside it and the mixer stays in view.
const workspace = computed(() => route.meta.workspace === true)
// Every other page has the same shell: the window's width with the shared side padding (PAGE_EDGES). Its main is a
// flex column, so a page can stretch down to the footer and fill that height (Home's lists do).
// The editor has its own transport: the player stops and steps aside there.
const player = usePlayerStore()
watch(workspace, (on) => { if (on) player.pause() })

watchEffect(() => {
  document.title = `Remiqora — ${t('header.tagline')}`
})

onMounted(() => {
  orchestrator.startPolling()
  system.startPolling()
  void features.refresh()
  void settings.load()
  void covers.load()
  appUpdate.start()
})
onBeforeUnmount(() => {
  orchestrator.stopPolling()
  system.stopPolling()
  appUpdate.stop()
})
</script>

<template>
  <!-- --footer-h: from lg the footer is one 40 px line (and its border) pinned to the window's bottom, the player right
       above it; what is sized to the window (Create's columns, the library's details) leaves that line free. Under lg the
       footer is the page's last block and takes nothing from the window. -->
  <div class="flex min-h-[100svh] flex-1 flex-col [--footer-h:0px] lg:[--footer-h:41px]" :class="workspace && 'lg:h-[100svh] lg:min-h-0 lg:flex-none'">
    <AppHeader />
    <main
      class="flex w-full flex-1 flex-col"
      :class="workspace ? 'min-h-0' : ['py-6', PAGE_EDGES]"
    >
      <router-view v-slot="{ Component }">
        <Transition name="fade" mode="out-in">
          <component :is="Component" />
        </Transition>
      </router-view>
    </main>
    <PlayerBar v-if="!workspace" />
    <AppFooter />
  </div>
  <ArtistDialog />
  <SongChangeDialog />
  <VoiceDialog />
  <DownloadDialog />
  <RecipeDialog />
</template>
