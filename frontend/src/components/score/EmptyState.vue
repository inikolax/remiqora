<script setup lang="ts">
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { barsForSection, isMusicXmlFile, keyFrom, lyricsSections, parseKey, scaffoldFromLyrics, chordFromRoman, displayChord } from '../../audio/score'
import { useScoreEditor } from './useScoreEditor'
import { MUSICXML_ACCEPT, SECTION_COLORS, TONICS, fmtTime } from './scoreUi'
import ScoreIcon from './ScoreIcon.vue'
import NotesHelpButton from './help/NotesHelpButton.vue'
import LibraryIcon from '../shared/icons/LibraryIcon.vue'
import { useNotesEngine } from './checksEngine'

/**
 * No score yet: where the melody comes from. Two main ways as large rows (the engine beside writes the notes, YuE2 or
 * ACE Music, offered for the form's own score; the melody of a song, from a file or the library), then four small ones as tiles (a MIDI or MusicXML file, ABC from the clipboard, play it
 * in, draw from scratch: a skeleton from the lyrics' section tags, a placeholder chord a bar). The whole screen takes a
 * dropped MIDI, MusicXML or ABC file.
 */
/** `writeOff`: why the engine cannot write the notes now (the row stays, its button off), '' when it can. */
const props = defineProps<{ extracting?: boolean; compact?: boolean; writable?: boolean; writing?: boolean; writeOff?: string }>()
const emit = defineEmits<{ fromSong: []; fromLibrary: []; midiFile: [file: File]; xmlFile: [file: File]; piano: []; write: []; pasteAbc: []; abcText: [text: string] }>()
const ed = useScoreEditor()
const { t } = useI18n()
/** Who makes the melody up without notes: the engine whose form sits beside the workspace. */
const notesEngine = useNotesEngine()
const ace = computed(() => notesEngine.value === 'ace_music')

const tonic = ref(2)
const minor = ref(true)
const tempo = ref(95)
const meter = ref<'4/4' | '3/4' | '6/8'>('4/4')
const withChords = ref(true)
const key = computed(() => keyFrom(minor.value ? TONICS[tonic.value].minor : TONICS[tonic.value].major, minor.value ? 'minor' : 'major'))
const found = computed(() => lyricsSections(ed.lyrics()))
const preview = computed(() => found.value.map((f) => ({ type: f.type, tag: f.tag, bars: barsForSection(f.type, f.lines) })))
const totalBars = computed(() => preview.value.reduce((a, b) => a + b.bars, 0) || 8)
const meterPair = computed<[number, number]>(() => meter.value.split('/').map(Number) as [number, number])
const seconds = computed(() => totalBars.value * (meterPair.value[0] * 4 / meterPair.value[1]) * 60 / Math.max(1, tempo.value))
const progression = computed(() => (parseKey(key.value)?.minorLike ? ['i', 'VI', 'III', 'VII'] : ['I', 'V', 'vi', 'IV']))
const progressionText = computed(() => progression.value.map((r) => displayChord(chordFromRoman(r, key.value) ?? r)).join('–'))

function create(): void {
  let s = scaffoldFromLyrics(ed.lyrics(), { key: key.value, tempo: tempo.value, meter: meterPair.value })
  if (!withChords.value) s = { ...s, chords: [] }
  ed.replaceScore(s)
  // drawing is done in the piano roll
  ed.ui.view = 'roll'
  ed.ui.tool = 'pencil'
}
/** "Draw" shows its settings (key, tempo, meter) only when it is picked. */
const drawOpen = ref(false)

// ---- files: the MIDI tile's picker, the "pick a file" link and a drop anywhere on the screen ----
const midiInput = ref<HTMLInputElement | null>(null)
const anyInput = ref<HTMLInputElement | null>(null)

/** A MIDI file by its name, its type or its "MThd" header; anything else is read as ABC text. */
async function isMidi(f: File): Promise<boolean> {
  if (/\.midi?$/i.test(f.name) || /midi/i.test(f.type)) return true
  try { return (await f.slice(0, 4).text()) === 'MThd' } catch { return false }
}
async function route(f: File | undefined): Promise<void> {
  if (!f) return
  if (await isMidi(f)) emit('midiFile', f)
  else if (await isMusicXmlFile(f)) emit('xmlFile', f)
  else emit('abcText', await f.text())
}
function takeInput(e: Event): File | undefined {
  const input = e.target as HTMLInputElement
  const f = input.files?.[0]
  input.value = ''
  return f
}
/** The file tile: MIDI or MusicXML, told apart by what the file is. */
async function onNotesFile(e: Event): Promise<void> {
  const f = takeInput(e)
  if (!f) return
  if (await isMusicXmlFile(f)) emit('xmlFile', f)
  else emit('midiFile', f)
}
function onAnyFile(e: Event): void {
  void route(takeInput(e))
}

// a counter, not a flag: dragleave fires on every child the pointer crosses
const dragDepth = ref(0)
const dragOver = computed(() => dragDepth.value > 0)
function hasFiles(e: DragEvent): boolean {
  return !!e.dataTransfer && Array.from(e.dataTransfer.types).includes('Files')
}
function onDragEnter(e: DragEvent): void {
  if (!hasFiles(e)) return
  e.preventDefault()
  dragDepth.value++
}
function onDragOver(e: DragEvent): void {
  if (!hasFiles(e)) return
  e.preventDefault()
  if (e.dataTransfer) e.dataTransfer.dropEffect = 'copy'
}
function onDragLeave(e: DragEvent): void {
  if (!hasFiles(e)) return
  dragDepth.value = Math.max(0, dragDepth.value - 1)
}
function onDrop(e: DragEvent): void {
  dragDepth.value = 0
  if (!hasFiles(e)) return
  e.preventDefault()
  void route(e.dataTransfer?.files?.[0])
}
</script>

<template>
  <div
    class="se-empty mx-auto w-full max-w-[820px] rounded-xl px-2 py-4 sm:px-6 sm:py-6" :class="{ over: dragOver }"
    @dragenter="onDragEnter" @dragover="onDragOver" @dragleave="onDragLeave" @drop="onDrop"
  >
    <h2 class="m-0 text-[18px] font-semibold leading-snug">{{ t('score.empty.pickTitle') }}</h2>
    <p class="mt-1.5 mb-0 max-w-[78ch] text-[13px] leading-relaxed text-text-dim">{{ ace ? t('score.empty.leadAce') : t('score.empty.lead') }}</p>
    <p class="mt-1 mb-0 text-[12.5px] text-text-dim">{{ t('notesHelp.firstTime') }} <NotesHelpButton variant="link" :editor="ed" start="what" /></p>

    <!-- the two main ways -->
    <div class="mt-5 space-y-2">
      <div v-if="props.writable" class="se-way">
        <span class="ic text-accent"><ScoreIcon name="wand" class="h-5 w-5" /></span>
        <div class="tx">
          <h3>{{ ace ? t('score.empty.writeTitleAce') : t('score.empty.writeTitle') }}</h3><p>{{ ace ? t('score.empty.writeLeadAce') : t('score.empty.writeLead') }}</p>
          <p v-if="props.writeOff">{{ props.writeOff }}</p>
        </div>
        <button type="button" class="se-btn grad h-9 px-4 text-[13px]" :disabled="props.writing || !!props.writeOff" @click="emit('write')">{{ props.writing ? t('score.empty.writing') : t('score.empty.writeGo') }}</button>
      </div>
      <div class="se-way">
        <span class="ic text-accent"><ScoreIcon name="song" class="h-5 w-5" /></span>
        <div class="tx"><h3>{{ t('score.empty.songTitle') }}</h3><p>{{ t('score.empty.songLead') }}</p></div>
        <!-- a file from the disk, or a track of the library (a stem such as the vocals works well too) -->
        <div class="flex flex-wrap items-center gap-1.5">
          <button type="button" class="se-btn h-9 px-3.5 text-[12.5px]" :disabled="props.extracting" @click="emit('fromSong')">{{ props.extracting ? t('score.import.extracting') : t('score.empty.pickSong') }}</button>
          <button v-if="!props.extracting" type="button" class="se-btn plain h-9 px-3 text-[12.5px]" @click="emit('fromLibrary')"><LibraryIcon />{{ t('score.empty.fromLibrary') }}</button>
        </div>
      </div>
    </div>

    <!-- the other four -->
    <div class="mt-3 grid gap-2" :class="props.compact ? 'grid-cols-2' : 'grid-cols-2 sm:grid-cols-4'">
      <button type="button" class="se-tile" @click="midiInput?.click()">
        <ScoreIcon name="midi" class="h-4 w-4" />
        <b>{{ t('score.xml.tile') }}</b><span>{{ t('score.empty.midiCap') }}</span>
      </button>
      <button type="button" class="se-tile" @click="emit('pasteAbc')">
        <ScoreIcon name="abc" class="h-4 w-4" />
        <b>{{ t('score.empty.abcTile') }}</b><span>{{ t('score.empty.abcCap') }}</span>
      </button>
      <button type="button" class="se-tile" @click="emit('piano')">
        <ScoreIcon name="piano" class="h-4 w-4" />
        <b>{{ t('score.empty.playTile') }}</b><span>{{ t('score.empty.playCap') }}</span>
      </button>
      <button type="button" class="se-tile" :class="{ on: drawOpen }" :aria-expanded="drawOpen" aria-controls="se-empty-draw" @click="drawOpen = !drawOpen">
        <ScoreIcon name="pencil" class="h-4 w-4" />
        <b>{{ t('score.empty.drawTile') }}</b><span>{{ t('score.empty.drawCap') }}</span>
      </button>
    </div>
    <input ref="midiInput" type="file" :accept="`.mid,.midi,audio/midi,${MUSICXML_ACCEPT}`" class="hidden" @change="onNotesFile" />

    <!-- draw from scratch: a skeleton from the lyrics -->
    <div v-show="drawOpen" id="se-empty-draw" class="mt-2 flex flex-col gap-3 rounded-xl bg-panel-2 p-4">
      <p class="m-0 text-[12.5px] text-text-dim">{{ t('score.empty.drawLead') }}</p>
      <div class="flex flex-wrap items-center gap-1.5">
        <label class="se-chip"><span class="l">{{ t('score.chips.key') }}</span>
          <select v-model.number="tonic" class="bg-transparent font-semibold text-text outline-none" :aria-label="t('score.chips.key')">
            <option v-for="(k, i) in TONICS" :key="k.label" :value="i" class="bg-panel">{{ k.label }}</option>
          </select>
          <select v-model="minor" class="bg-transparent text-[11.5px] text-[#8a8a9c] outline-none" :aria-label="t('score.chips.mode')">
            <option :value="true" class="bg-panel">{{ t('score.chips.minor') }}</option>
            <option :value="false" class="bg-panel">{{ t('score.chips.major') }}</option>
          </select>
        </label>
        <label class="se-chip"><span class="l">{{ t('score.chips.tempo') }}</span><input v-model.number="tempo" type="number" min="30" max="260" class="w-12 bg-transparent font-semibold text-text outline-none" :aria-label="t('score.chips.tempo')" /></label>
        <label class="se-chip"><span class="l">{{ t('score.chips.meter') }}</span>
          <select v-model="meter" class="bg-transparent font-semibold text-text outline-none" :aria-label="t('score.chips.meter')">
            <option v-for="m in ['4/4', '3/4', '6/8']" :key="m" :value="m" class="bg-panel">{{ m }}</option>
          </select>
        </label>
      </div>
      <div class="flex flex-col gap-1.5">
        <p class="m-0 text-[12px] text-text-dim">{{ found.length ? t('score.empty.fromLyrics', { tags: found.slice(0, 4).map((f) => `[${f.tag || f.type}]`).join(' ') + (found.length > 4 ? ' …' : '') }) : t('score.empty.noTags') }}</p>
        <div v-if="preview.length" class="flex h-[22px] gap-[3px]" aria-hidden="true">
          <span
            v-for="(p, i) in preview" :key="i" class="flex items-center justify-center overflow-hidden whitespace-nowrap rounded text-[10px] font-semibold"
            :style="{ flex: p.bars, background: SECTION_COLORS[p.type][0], color: SECTION_COLORS[p.type][1] }" :title="`${p.tag || p.type}: ${p.bars}`"
          >{{ p.bars }}</span>
        </div>
      </div>
      <div class="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <div class="flex flex-wrap items-center gap-x-4 gap-y-2">
          <span class="text-[12px] text-text-dim">{{ t('score.empty.summary', { sections: preview.length || 1, bars: totalBars, time: fmtTime(seconds) }) }}</span>
          <button type="button" role="switch" class="se-toggle" :aria-checked="withChords" @click="withChords = !withChords"><span class="sw"></span>{{ t('score.empty.chords', { prog: progressionText }) }}</button>
        </div>
        <button type="button" class="se-btn on se-make h-8 px-3.5 text-[12.5px] font-semibold" @click="create"><ScoreIcon name="check" />{{ t('score.empty.create') }}</button>
      </div>
    </div>

    <!-- drop hint -->
    <p class="mt-3 mb-0 text-[12.5px]" :class="dragOver ? 'font-semibold text-accent' : 'text-text-dim'" aria-live="polite">
      <template v-if="dragOver">{{ t('score.empty.dropRelease') }}</template>
      <template v-else>{{ t('score.xml.dropLine') }} <button type="button" class="text-accent1-text underline underline-offset-2 hover:text-text focus-visible:outline-2 focus-visible:outline-accent1" @click="anyInput?.click()">{{ t('score.empty.dropPick') }}</button></template>
    </p>
    <input ref="anyInput" type="file" :accept="`.mid,.midi,audio/midi,.abc,.txt,text/plain,${MUSICXML_ACCEPT}`" class="hidden" @change="onAnyFile" />
  </div>
</template>

<style scoped>
.se-empty{outline:2px dashed transparent;outline-offset:-2px;transition:outline-color .12s,background-color .12s}
.se-empty.over{outline-color:var(--color-accent1);background:rgba(168,85,247,.06)}
.se-way{display:flex;flex-wrap:wrap;align-items:center;gap:14px;border-radius:12px;padding:16px;background:var(--color-panel-2)}
.se-way .ic{display:grid;place-items:center;flex:none;width:40px;height:40px;border-radius:10px;background:rgba(168,85,247,.14)}
.se-way .tx{flex:1 1 240px;min-width:0}
.se-way h3{margin:0;font-size:14.5px;font-weight:600}
.se-way p{margin:2px 0 0;font-size:12.5px;line-height:1.45;color:var(--color-text-dim)}
/* the row is panel-2 already: a quiet button needs a lighter hover to show */
.se-way .se-btn.plain:hover:not(:disabled){background:#282836}
.se-tile{display:flex;flex-direction:column;align-items:flex-start;gap:2px;min-width:0;padding:14px;border-radius:10px;background:var(--color-panel-2);text-align:left;color:var(--color-text);transition:background-color .12s}
.se-tile svg{margin-bottom:8px;color:var(--color-text-dim)}
.se-tile b{font-size:13px;font-weight:600}
.se-tile span{font-size:12px;line-height:1.4;color:var(--color-text-dim)}
.se-tile:hover{background:#282836}
.se-tile:focus-visible{outline:2px solid var(--color-accent1);outline-offset:2px}
.se-tile.on{background:rgba(168,85,247,.16)}
.se-tile.on svg{color:var(--color-accent)}
.se-btn.se-make:hover:not(:disabled){background:rgba(168,85,247,.28)}
@media (prefers-reduced-motion: reduce){.se-empty,.se-tile{transition:none}}
</style>
