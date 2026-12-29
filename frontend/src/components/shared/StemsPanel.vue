<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRouter } from 'vue-router'
import * as stemsApi from '../../api/stems'
import type { StemsStatus } from '../../api/stems'
import * as projectsApi from '../../api/projects'
import { decodeStem, defaultChannelSettings, defaultMasterSettings } from '../../audio/mixerEngine'
import type { TimelineProject, TimelineLane, Clip } from '../../audio/timelineTypes'
import WaveformPlayer from './WaveformPlayer.vue'
import NotInstalled from './NotInstalled.vue'
import SongSplit from './SongSplit.vue'
import { useFeaturesStore } from '../../stores/features'
import { studioBlock } from '../../utils/studio'
import type { ModelId } from '../../types'

/** `bpm`: the track's known tempo (utils/bpmFromText trackBpm), as "Open in the editor" from the library uses it. */
const props = defineProps<{ trackId: number; title: string; lyrics: string; model: ModelId; bpm?: number | null }>()
const { t } = useI18n()
/** Without Demucs a new separation cannot run; stems already made still play, download and open. */
const features = useFeaturesStore()
/** ACE Music separates too, and asks what to get (SongSplit); below it only what the app's own separation made or makes. */
const asks = computed(() => studioBlock(features.features, 'split') !== 'absent' && !(studioBlock(features.features, 'split') && features.has('demucs')))
/** The song's own four parts are there, or on their way. */
const own = computed(() => !['idle', 'cancelled'].includes(status.value))

const router = useRouter()
const openingEditor = ref(false)
/** The Editor did not take the parts of ACE Music's separation, and there is no list below to say it. */
const splitError = ref('')

const STEM_ORDER = ['vocals', 'drums', 'bass', 'other'] as const
const STEM_LABELS = computed<Record<string, string>>(() => ({
  vocals: t('library.stems.vocals'),
  drums: t('library.stems.drums'),
  bass: t('library.stems.bass'),
  other: t('library.stems.other'),
}))

const status = ref<StemsStatus['status']>('idle')
const error = ref<string | null>(null)
const stemUrls = ref<Record<string, string> | null>(null)
const expanded = ref(true)

let pollTimer: ReturnType<typeof setTimeout> | null = null

function applyStatus(s: StemsStatus) {
  status.value = s.status
  error.value = s.error
  stemUrls.value = s.stems
}

function clearPoll() {
  if (pollTimer != null) {
    clearTimeout(pollTimer)
    pollTimer = null
  }
}

function schedulePoll() {
  clearPoll()
  pollTimer = setTimeout(async () => {
    try {
      applyStatus(await stemsApi.getSeparationStatus(props.trackId))
    } catch {
      // transient network error - keep polling on the same schedule
    }
    if (status.value === 'queued' || status.value === 'running') schedulePoll()
  }, 2000)
}

async function start(force = false) {
  try {
    applyStatus(await stemsApi.startSeparation(props.trackId, force))
    expanded.value = true
  } catch (e) {
    status.value = 'failed'
    error.value = e instanceof Error ? e.message : String(e)
    return
  }
  schedulePoll()
}

async function cancel() {
  clearPoll()
  applyStatus(await stemsApi.cancelSeparation(props.trackId))
}

async function removeStems() {
  if (!window.confirm(t('stemsPanel.confirmDelete'))) return
  await stemsApi.deleteStems(props.trackId)
  status.value = 'idle'
  error.value = null
  stemUrls.value = null
}

function download(name: string, url: string) {
  const a = document.createElement('a')
  a.href = url
  a.download = `${name}_${props.trackId}.wav`
  a.click()
}

const ownParts = () => STEM_ORDER.filter((n) => stemUrls.value?.[n]).map((name) => ({ name, label: STEM_LABELS.value[name], url: stemUrls.value![name] }))
async function openInEditor(parts: { name: string; label: string; url: string }[]) {
  if (!parts.length || openingEditor.value) return
  openingEditor.value = true
  splitError.value = ''
  error.value = null
  try {
    // the track's tempo when it is known, as views/library/openInEditor.ts does; 120 otherwise
    const bpm = props.bpm || 120
    const lanes: TimelineLane[] = []
    for (const { label, url } of parts) {
      const buffer = await decodeStem(url)
      const clip: Clip = {
        id: crypto.randomUUID(),
        sourceUrl: url,
        sourceLabel: `${props.title} — ${label}`,
        timelineStart: 0,
        trimStart: 0,
        trimEnd: buffer.duration,
        originalBpm: bpm,
      }
      lanes.push({ id: crypto.randomUUID(), name: label, settings: defaultChannelSettings(), clips: [clip] })
    }
    const project: TimelineProject = {
      version: 1,
      lanes,
      master: defaultMasterSettings(),
      pxPerSecond: 40,
      bpm,
      snapEnabled: false,
    }
    const created = await projectsApi.createProject(props.title, project)
    await router.push(`/editor/${created.id}`)
  } catch (e) {
    error.value = e instanceof Error ? e.message : String(e)
    if (asks.value && !own.value) splitError.value = error.value
  } finally {
    openingEditor.value = false
  }
}

async function reread() {
  try {
    applyStatus(await stemsApi.getSeparationStatus(props.trackId))
    if (status.value === 'queued' || status.value === 'running') schedulePoll()
  } catch {
    status.value = 'idle'
  }
}
onMounted(reread)
onBeforeUnmount(clearPoll)
</script>

<template>
  <div class="space-y-2">
    <SongSplit v-if="asks" :track-id="trackId" :earlier="status === 'done' && !!stemUrls" :opening="openingEditor" @editor="openInEditor" @own="start(status === 'done')" @replaced="reread" />
    <p v-if="splitError" class="rounded-lg bg-status-failed/10 p-2 text-xs text-status-failed" role="alert">{{ splitError }}</p>
    <div v-if="!asks || own" class="rounded-lg border border-border bg-panel-2">
      <button
        type="button"
        class="flex w-full items-start justify-between gap-3 px-3 py-2.5 text-start"
        :aria-expanded="expanded"
        @click="expanded = !expanded"
      >
        <span class="min-w-0">
          <span class="block text-sm font-semibold text-text">{{ t(asks ? 'split.before' : 'stemsPanel.title') }}</span>
          <span class="mt-0.5 block text-xs text-text-dim">{{ t('stemsPanel.hint') }}</span>
        </span>
        <span class="mt-1 shrink-0 text-text-dim" :class="!expanded && 'rtl:-scale-x-100'" aria-hidden="true">{{ expanded ? '▾' : '▸' }}</span>
      </button>

      <div v-if="expanded" class="space-y-2 border-t border-border/60 p-3">
        <NotInstalled v-if="!features.has('demucs') && (status === 'idle' || status === 'failed' || status === 'cancelled')" feature="demucs" compact />
        <button
          v-else-if="status === 'idle' || status === 'failed' || status === 'cancelled'"
          type="button"
          class="accent-gradient rounded-lg px-2.5 py-1 text-xs font-medium text-white"
          @click="start(false)"
        >
          {{ t('stemsPanel.split') }}
        </button>

        <div v-else-if="status === 'queued' || status === 'running'" class="space-y-1">
          <div class="h-2 w-full overflow-hidden rounded-full bg-panel">
            <div class="h-full w-3/5 accent-gradient animate-pulse"></div>
          </div>
          <div class="flex items-center gap-2 text-xs text-text-dim">
            <span>{{ status === 'queued' ? t('stemsPanel.queued') : t('stemsPanel.running') }}</span>
            <button type="button" class="text-text-dim hover:text-status-failed" @click="cancel">{{ t('stemsPanel.cancel') }}</button>
          </div>
        </div>

        <div v-if="status === 'failed' && error" class="rounded-lg bg-status-failed/10 p-2 text-xs text-status-failed">{{ error }}</div>
        <div v-if="status === 'cancelled'" class="rounded-lg bg-panel p-2 text-xs text-text-dim">{{ t('stemsPanel.cancelled') }}</div>

        <div v-if="status === 'done' && stemUrls" class="space-y-1.5">
          <div v-for="name in STEM_ORDER.filter((n) => stemUrls?.[n])" :key="name" class="space-y-1 rounded-lg border border-border/60 bg-panel p-2">
            <p class="text-xs text-text-dim">{{ STEM_LABELS[name] }}</p>
            <WaveformPlayer compact :src="stemUrls[name]" />
            <button type="button" class="text-xs text-accent1 hover:underline" @click="download(name, stemUrls![name])">{{ t('stemsPanel.download') }}</button>
          </div>
          <div class="flex gap-2">
            <button v-if="features.has('demucs')" type="button" class="accent-gradient rounded-lg px-2.5 py-1 text-xs font-medium text-white" @click="start(true)">{{ t('stemsPanel.recreate') }}</button>
            <button type="button" class="rounded-lg border border-border px-2.5 py-1 text-xs font-medium text-text" :disabled="openingEditor" @click="openInEditor(ownParts())">
              {{ openingEditor ? '...' : t('mixer.openInEditor') }}
            </button>
            <button type="button" class="rounded-lg border border-status-failed/40 px-2.5 py-1 text-xs font-medium text-status-failed" @click="removeStems">{{ t('stemsPanel.delete') }}</button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
