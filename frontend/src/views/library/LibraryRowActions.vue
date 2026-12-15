<script setup lang="ts">
import { ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRouter } from 'vue-router'
import { downloadFormat, downloadSavedTrack } from '../../composables/useTrackDownload'
import DownloadIcon from '../../components/shared/icons/DownloadIcon.vue'
import ReuseIcon from '../../components/shared/icons/ReuseIcon.vue'
import SlidersIcon from '../../components/shared/icons/SlidersIcon.vue'
import TrashIcon from '../../components/shared/icons/TrashIcon.vue'
import { projectFromTrack } from './openInEditor'
import type { LibTrack } from './libraryTracks'

/**
 * The details panel's main actions at the end of a row, for a list wide enough to hold them: repeat with these
 * settings, download (in the remembered format; the panel has the others), open in the editor, move to the trash.
 * `name` is what the file and the project are called. A song of several takes has no Delete on its
 * own row (it would take only the newest one): its takes' rows have it. A missing button keeps its room, so the icons
 * stay in columns.
 */
const props = defineProps<{ track: LibTrack; name: string; canReuse: boolean; canRemove: boolean }>()
const emit = defineEmits<{ reuse: []; remove: []; error: [text: string] }>()
const { t } = useI18n()
const router = useRouter()

const opening = ref(false)
async function openInEditor(): Promise<void> {
  if (opening.value) return
  opening.value = true
  emit('error', '')
  try {
    await router.push(`/editor/${await projectFromTrack(props.track, props.name)}`)
  } catch (e) {
    emit('error', t('libraryPage.openEditorFailed', { error: e instanceof Error ? e.message : String(e) }))
  } finally {
    opening.value = false
  }
}

const BTN = 'flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-text-dim transition-colors focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent1'
const PLAIN = `${BTN} hover:bg-bg/60 hover:text-text`
</script>

<template>
  <!-- a click on a button is not a click on the row -->
  <div class="flex shrink-0 items-center" @click.stop>
    <button type="button" :class="[PLAIN, canReuse ? '' : 'invisible']" :title="t('libraryPage.reuseHint')" :aria-label="t('create.reuse')" @click="emit('reuse')"><ReuseIcon class="h-4 w-4" /></button>
    <button
      type="button" :class="PLAIN" :title="t('create.downloadAs', { format: downloadFormat.toUpperCase() })" :aria-label="t('create.downloadAs', { format: downloadFormat.toUpperCase() })"
      @click="downloadSavedTrack(track.id, name)"
    ><DownloadIcon class="h-4 w-4" /></button>
    <button type="button" :class="[PLAIN, opening ? 'animate-pulse motion-reduce:animate-none' : '']" :disabled="opening" :title="t('libraryPage.openEditorHint')" :aria-label="t('libraryPage.openEditor')" @click="openInEditor"><SlidersIcon class="h-4 w-4" /></button>
    <button
      type="button" :class="[BTN, 'hover:bg-status-failed/10 hover:text-status-failed focus-visible:text-status-failed', canRemove ? '' : 'invisible']" :title="t('libraryPage.trash.moveHint')" :aria-label="t('libraryPage.delete')"
      @click="emit('remove')"
    ><TrashIcon class="h-4 w-4" /></button>
  </div>
</template>
