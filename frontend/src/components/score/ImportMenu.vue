<script setup lang="ts">
import { ref } from 'vue'
import { useI18n } from 'vue-i18n'
import ScorePopover from './ScorePopover.vue'
import ScoreIcon from './ScoreIcon.vue'
import { MUSICXML_ACCEPT } from './scoreUi'

/** One "Import and export" button: the ways in (a song from the library, a MIDI or a MusicXML file, the piano, ABC from
 *  the clipboard) and the two ways out (the notes as an ABC or a MIDI file). */
const props = defineProps<{ extracting?: boolean; /** The icon alone (a narrow editor). */ compact?: boolean; /** Nothing to export. */ empty?: boolean }>()
const emit = defineEmits<{ fromSong: []; midiFile: [file: File]; xmlFile: [file: File]; piano: []; pasteAbc: []; exportAbc: []; exportMidi: [] }>()
const { t } = useI18n()
const open = ref(false)
const btn = ref<HTMLElement | null>(null)
const file = ref<HTMLInputElement | null>(null)
const xmlFile = ref<HTMLInputElement | null>(null)
function pick(which: 'fromSong' | 'midi' | 'xml' | 'piano' | 'pasteAbc' | 'exportAbc' | 'exportMidi'): void {
  open.value = false
  if (which === 'midi') file.value?.click()
  else if (which === 'xml') xmlFile.value?.click()
  else if (which === 'exportAbc') emit('exportAbc')
  else if (which === 'exportMidi') emit('exportMidi')
  else if (which === 'fromSong') emit('fromSong')
  else if (which === 'piano') emit('piano')
  else emit('pasteAbc')
}
function onFile(e: Event): void {
  const input = e.target as HTMLInputElement
  const f = input.files?.[0]
  input.value = ''
  if (!f) return
  if (input === xmlFile.value) emit('xmlFile', f)
  else emit('midiFile', f)
}
</script>

<template>
  <div class="contents">
    <button
      ref="btn" type="button" class="se-q" :aria-expanded="open" aria-haspopup="menu" :aria-label="props.compact ? t('score.import.both') : undefined"
      :title="props.compact ? t('score.import.both') : undefined" @click="open = !open"
    ><ScoreIcon name="import" /><span v-if="!props.compact">{{ t('score.import.both') }}</span><ScoreIcon name="down" class="chev" /></button>
    <input ref="file" type="file" accept=".mid,.midi,audio/midi" class="hidden" @change="onFile" />
    <input ref="xmlFile" type="file" :accept="MUSICXML_ACCEPT" class="hidden" @change="onFile" />
    <ScorePopover :open="open" :anchor="btn" :label="t('score.import.both')" :width="290" @close="open = false">
      <div class="se-menu" role="menu">
        <button type="button" role="menuitem" class="it" :disabled="props.extracting" @click="pick('fromSong')"><span class="ic"><ScoreIcon name="song" /></span><span><b>{{ props.extracting ? t('score.import.extracting') : t('score.import.fromSong') }}</b><small>{{ t('score.import.fromSongHint') }}</small></span></button>
        <button type="button" role="menuitem" class="it" @click="pick('midi')"><span class="ic"><ScoreIcon name="midi" /></span><span><b>{{ t('score.import.midi') }}</b><small>{{ t('score.import.midiHint') }}</small></span></button>
        <button type="button" role="menuitem" class="it" @click="pick('xml')"><span class="ic"><ScoreIcon name="staff" /></span><span><b>{{ t('score.xml.item') }}</b><small>{{ t('score.xml.itemHint') }}</small></span></button>
        <button type="button" role="menuitem" class="it" @click="pick('piano')"><span class="ic"><ScoreIcon name="piano" /></span><span><b>{{ t('score.import.piano') }}</b><small>{{ t('score.import.pianoHint') }}</small></span></button>
        <div class="hr"></div>
        <button type="button" role="menuitem" class="it" @click="pick('pasteAbc')"><span class="ic"><ScoreIcon name="paste" /></span><span><b>{{ t('score.import.paste') }}</b><small>{{ t('score.import.pasteHint') }}</small></span></button>
        <div class="hr"></div>
        <div class="px-2.5 pb-0.5 pt-1 text-[12px] text-[#8a8a9c]">{{ t('score.import.exportCap') }}</div>
        <button type="button" role="menuitem" class="it" :disabled="props.empty" @click="pick('exportAbc')"><span class="ic"><ScoreIcon name="abc" /></span><span><b>{{ t('score.import.exportAbc') }}</b><small>{{ t('score.import.exportAbcHint') }}</small></span></button>
        <button type="button" role="menuitem" class="it" :disabled="props.empty" @click="pick('exportMidi')"><span class="ic"><ScoreIcon name="midi" /></span><span><b>{{ t('score.import.exportMidi') }}</b><small>{{ t('score.import.exportMidiHint') }}</small></span></button>
      </div>
    </ScorePopover>
  </div>
</template>
