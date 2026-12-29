<script setup lang="ts">
// The footer: who made it, the app's promise (generation runs on this computer) and the licenses,
// which the user otherwise never sees - the YuE2-3B weights have their own terms, and the license of a
// generated track is the model's, not Remiqora's.
import { computed, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRoute } from 'vue-router'
import { useSettingsStore } from '../../stores/settings'
import { useFeaturesStore } from '../../stores/features'
import { useOnlineMusicStore } from '../../stores/onlineMusic'
import { useAppUpdateStore } from '../../stores/appUpdate'
import { ONLINE_SERVICE } from '../../utils/onlineMusic'
import GlobeIcon from './icons/GlobeIcon.vue'
import HelpModal from './HelpModal.vue'
import { PAGE_EDGES } from '../../composables/pageEdges'

const { t } = useI18n()
const year = new Date().getFullYear()
const settings = useSettingsStore()
const appUpdate = useAppUpdateStore()
const update = computed(() => appUpdate.state)
const open = ref(false)

// The promise is not true while the online model is the one selected on Create, or while a song is being made online
const route = useRoute()
const features = useFeaturesStore()
const onlineMusic = useOnlineMusicStore()
watch(() => features.features.online_music, (on) => { if (on) void onlineMusic.load() }, { immediate: true })
const online = computed(() => onlineMusic.working || (onlineMusic.ready && route.name === 'create' && route.query.engine === 'online'))

interface LicenseRow {
  name: string
  license: string
  url: string
  note: string
  /** `name` is a message key, not a product name. */
  translated?: boolean
  /** The start of `name` (`siteText`) links to the project's site, where its licence asks for that. */
  site?: string
  siteText?: string
}

const rows: LicenseRow[] = [
  { name: 'Remiqora', license: 'MIT', url: 'https://github.com/inikolax/remiqora/blob/master/LICENSE', note: 'footer.remiqoraNote' },
  // the engines in the rail's order, then the models that help them, then the runtimes
  // the creator permission is in the GitHub MODEL_LICENSE, not in the Hugging Face copy (checked 2026-12-14)
  { name: 'YuE2-3B', license: 'CC BY-NC 4.0 + creator permission', url: 'https://github.com/multimodal-art-projection/YuE/blob/main/MODEL_LICENSE', note: 'footer.yueNote' },
  { name: 'ACE Music V1 Flash', license: 'ACE Music v1 Flash Community License', url: 'https://acemusic.ai', note: 'footer.aceMusicNote', site: 'https://acemusic.ai', siteText: 'ACE Music' },
  { name: 'ACE-Step 1.5', license: 'MIT', url: 'https://github.com/ACE-Music/ACE-Step-1.5', note: 'footer.aceNote' },
  { name: 'Stable Audio 3', license: 'Stability AI Community License', url: 'https://stability.ai/community-license-agreement', note: 'footer.sa3Note' },
  // licences as the model cards on Hugging Face give them (checked 2026-11-19)
  { name: 'SheetSage2', license: 'CC BY-NC 4.0', url: 'https://huggingface.co/audio-cpp/SheetSage2-GGUF', note: 'footer.sheetsageNote' },
  { name: 'MuScriptor', license: 'CC BY-NC 4.0', url: 'https://huggingface.co/audio-cpp/audio.cpp-gguf', note: 'footer.muscriptorNote' },
  { name: 'Z-Image Turbo', license: 'Apache-2.0', url: 'https://huggingface.co/Tongyi-MAI/Z-Image-Turbo', note: 'footer.zimageNote' },
  { name: 'Qwen3.5', license: 'Apache-2.0', url: 'https://huggingface.co/Qwen/Qwen3.5-2B', note: 'footer.qwenNote' },
  { name: 'Supertonic 3', license: 'BigScience Open RAIL-M', url: 'https://huggingface.co/Supertone/supertonic-3/blob/main/LICENSE', note: 'footer.supertonicNote' },
  { name: 'audio.cpp', license: 'Apache-2.0', url: 'https://github.com/0xShug0/audio.cpp', note: 'footer.audiocppNote' },
  { name: 'stable-diffusion.cpp', license: 'MIT', url: 'https://github.com/leejet/stable-diffusion.cpp', note: 'footer.sdcppNote' },
  { name: 'Demucs', license: 'MIT (code)', url: 'https://github.com/adefossez/demucs#license', note: 'footer.demucsNote' },
  { name: 'FFmpeg', license: 'GPL', url: 'https://ffmpeg.org/legal.html', note: 'footer.ffmpegNote' },
  { name: 'footer.fontsName', license: 'SIL OFL 1.1', url: 'https://openfontlicense.org/open-font-license-official-text/', note: 'footer.fontsNote', translated: true },
]
</script>

<template>
  <!-- The same thin line on every page. From lg it is pinned to the window's bottom and is exactly --footer-h high (see
       App.vue), so nothing in it wraps: a long translation is cut short. Under lg it ends the page and may wrap. -->
  <footer class="shrink-0 border-t border-border bg-bg lg:sticky lg:bottom-0 lg:z-30 lg:h-[var(--footer-h)]">
    <div class="flex w-full flex-wrap items-center gap-x-6 gap-y-1 py-2 text-xs text-text-dim lg:h-full lg:flex-nowrap lg:py-0 lg:whitespace-nowrap" :class="PAGE_EDGES">
      <div class="flex min-w-0 flex-wrap items-center gap-2 lg:shrink-0 lg:flex-nowrap">
        <span class="accent-gradient flex h-5 w-5 shrink-0 items-center justify-center rounded-md">
          <svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="white" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M7 19V5h5.5a3.75 3.75 0 0 1 0 7.5H7M12.5 12.5 17 19" />
          </svg>
        </span>
        <span><span class="font-medium text-text">Remiqora<template v-if="update?.current">&nbsp;{{ update.current }}</template></span> · © {{ year }} {{ t('footer.author') }}</span>
        <a
          v-if="update?.newer && update.url" :href="update.url" target="_blank" rel="noopener" :title="t('appUpdate.how')"
          class="ms-1 rounded-md border border-accent1/50 px-2 py-0.5 text-accent1-text hover:bg-accent1/10"
        >{{ t('appUpdate.out', { version: update.latest }) }}</a>
      </div>

      <div class="min-w-0 sm:me-auto">
        <span v-if="online" class="flex items-center gap-1.5 text-status-queued" :title="t('onlineMusic.footerHint')">
          <GlobeIcon class="h-[13px] w-[13px] shrink-0" />
          <span class="min-w-0 truncate">{{ t('onlineMusic.footer', { service: ONLINE_SERVICE }) }}</span>
        </span>
        <span v-else class="flex items-center gap-1.5" :title="t('footer.localHint')">
          <svg class="shrink-0" viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M12 3l7 3v5c0 4.5-3 8.5-7 10-4-1.5-7-5.5-7-10V6l7-3ZM9 12l2 2 4-4" />
          </svg>
          <span class="min-w-0 truncate">{{ t('footer.local') }}</span>
        </span>
      </div>

      <button type="button" class="min-w-0 truncate py-1.5 hover:text-text" :title="t('footer.artistEdit')" @click="settings.openDialog()">
        {{ t('footer.artist') }}: <span :class="settings.artist ? 'text-text' : 'text-text-dim'">{{ settings.artist || t('footer.artistUnset') }}</span> ✎
      </button>
      <!-- it opens a dialog, it goes nowhere: a button, not a link to "#" -->
      <button type="button" class="shrink-0 py-1.5 text-accent1-text hover:underline" aria-haspopup="dialog" @click="open = true">{{ t('footer.licenses') }}</button>
    </div>

    <HelpModal :open="open" :title="t('footer.licenses')" @close="open = false">
      <p>{{ t('footer.licensesIntro') }}</p>
      <table class="w-full border-collapse text-xs">
        <tbody class="align-top">
          <tr v-for="r in rows" :key="r.name" class="border-b border-border/60">
            <td class="w-1/3 py-2 pe-3 font-medium text-text">
              <!-- ACE Music's licence (section 3) asks for "ACE Music" linked to acemusic.ai -->
              <template v-if="r.site"><a :href="r.site" target="_blank" rel="noopener" class="text-accent1-text hover:underline">{{ r.siteText }}</a>{{ r.name.slice(r.siteText?.length ?? 0) }}</template>
              <template v-else>{{ r.translated ? t(r.name) : r.name }}</template>
            </td>
            <td class="py-2">
              <a :href="r.url" target="_blank" rel="noopener" class="text-accent1-text hover:underline">{{ r.license }}</a>
              <span class="mt-1 block">{{ t(r.note) }}</span>
            </td>
          </tr>
        </tbody>
      </table>
      <p>{{ t('footer.responsibility') }}</p>
    </HelpModal>
  </footer>
</template>
