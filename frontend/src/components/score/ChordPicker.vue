<script setup lang="ts">
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { commonExtraChords, diatonicTriads, displayChord, parseKey, pcName, setChord, chordRoman } from '../../audio/score'
import { pianoKey } from '../../audio/pianoSynth'
import { chordVoicing, useScoreEditor } from './useScoreEditor'
import { musicianView } from './scoreUi'
import ScoreIcon from './ScoreIcon.vue'
import { useNotesEngine } from './checksEngine'

/**
 * A bar's chord: the key's triads first (YuE2 keeps simple triads best), the usual borrowed ones, then 7ths and
 * slash chords under "more". Listen plays it; "two in a bar" adds a second chord at the half bar.
 */
const props = defineProps<{ bar: number; beat: number }>()
const emit = defineEmits<{ close: [] }>()
const ed = useScoreEditor()
const { t } = useI18n()
/** "YuE2 keeps these best" is YuE2's: beside ACE Music the hint only names the triads. */
const notesEngine = useNotesEngine()

const key = computed(() => ed.score.value.key)
const minor = computed(() => parseKey(key.value)?.minorLike ?? false)
const current = computed(() => ed.score.value.chords.find((c) => c.bar === props.bar && Math.abs(c.beat - props.beat) < 1e-6)?.name ?? '')
const triads = computed(() => diatonicTriads(key.value).filter((x) => x.quality !== 'dim'))
const extras = computed(() => {
  const out = commonExtraChords(key.value).map((x) => ({ name: x.name, roman: x.roman }))
  // the tonic over its third (Dm/F): a smooth bass line
  const tonic = diatonicTriads(key.value)[0]
  out.push({ name: `${tonic.name}/${pcName(tonic.pcs[1], key.value)}`, roman: '' })
  return out
})
const more = computed(() => {
  const out: string[] = []
  for (const x of diatonicTriads(key.value)) {
    if (x.quality === 'min') out.push(`${x.name}7`)
    else if (x.quality === 'maj') out.push(x.degree === 5 ? `${x.name}7` : `${x.name.replace(/m$/, '')}maj7`)
  }
  const v = commonExtraChords(key.value)[0]
  if (minor.value && v) out.push(`${v.name}7`)
  for (const x of diatonicTriads(key.value)) if (x.quality === 'maj' && x.degree !== 1) out.push(`${x.name}/${pcName(x.pcs[1], key.value)}`)
  return [...new Set(out)]
})
const moreOpen = ref(false)
const halfBeat = computed(() => ed.meterAt(props.bar)[0] / 2)
const twoInBar = computed(() => ed.score.value.chords.filter((c) => c.bar === props.bar).length > 1)

function listen(name = current.value): void {
  for (const n of chordVoicing(name)) pianoKey(n, 85)
}
function pick(name: string): void {
  ed.commit(setChord(ed.score.value, props.bar, props.beat, name))
  listen(name)
  emit('close')
}
function remove(): void {
  ed.commit(setChord(ed.score.value, props.bar, props.beat, null))
  emit('close')
}
function toggleTwo(): void {
  const s = ed.score.value
  if (twoInBar.value) {
    const second = s.chords.find((c) => c.bar === props.bar && c.beat > 0)
    if (second) ed.commit(setChord(s, props.bar, second.beat, null))
  } else {
    ed.commit(setChord(s, props.bar, halfBeat.value, current.value || triads.value[0]?.name || 'C'))
  }
  emit('close')
}
</script>

<template>
  <div class="p-3">
    <p class="se-h">{{ t('score.chords.title', { n: bar + 1 }) }}<template v-if="beat > 0"> · {{ t('score.chords.beat', { n: beat + 1 }) }}</template></p>
    <p class="se-d mb-2.5">{{ t(notesEngine === 'ace_music' ? 'score.chords.hintAce' : 'score.chords.hint', { key: displayChord(key) }) }}</p>
    <!-- the key's triads as tiles: the choice most songs need -->
    <div class="grid grid-cols-3 gap-1.5">
      <button
        v-for="c in triads" :key="c.name" type="button" class="sc-tile h-10"
        :class="{ on: current === c.name }" :aria-pressed="current === c.name" @click="pick(c.name)"
      ><b class="text-[13px] font-semibold">{{ displayChord(c.name) }}</b><small v-if="musicianView" class="font-mono text-[10px] text-[#8a8a9c]">{{ c.roman }}</small></button>
    </div>
    <p class="mb-1.5 mt-3 text-[12px] text-[#8a8a9c]">{{ minor ? t('score.chords.oftenMinor') : t('score.chords.oftenMajor') }}</p>
    <div class="grid grid-cols-3 gap-1.5">
      <button v-for="c in extras" :key="c.name" type="button" class="sc-tile h-8" :class="{ on: current === c.name }" :aria-pressed="current === c.name" @click="pick(c.name)">
        <span class="text-[12.5px]">{{ displayChord(c.name) }}<small v-if="c.roman && musicianView" class="ms-1 text-[10px] text-[#8a8a9c]">{{ c.roman }}</small></span>
      </button>
    </div>
    <button type="button" class="mb-1.5 mt-3 flex items-center gap-1 text-[12px] text-[#8a8a9c] hover:text-text" :aria-expanded="moreOpen" @click="moreOpen = !moreOpen">
      {{ t('score.chords.more') }}<ScoreIcon :name="moreOpen ? 'up' : 'down'" class="h-3 w-3" />
    </button>
    <div v-if="moreOpen" class="grid grid-cols-3 gap-1.5">
      <button v-for="c in more" :key="c" type="button" class="sc-tile h-8" :class="{ on: current === c }" :aria-pressed="current === c" :title="musicianView ? chordRoman(c, key) : undefined" @click="pick(c)"><span class="text-[12.5px]">{{ displayChord(c) }}</span></button>
    </div>
    <!-- what else can be done with this bar's chord: rows with icons, not a second set of bordered buttons -->
    <div class="se-list -mx-1.5 -mb-1.5 mt-2.5 border-t border-[#33333f] !px-0 pt-1.5">
      <button type="button" class="it" :disabled="!current" @click="listen()"><ScoreIcon name="play" />{{ t('score.chords.listen') }}</button>
      <button type="button" class="it" :disabled="beat > 0" @click="toggleTwo"><ScoreIcon name="section" />{{ twoInBar ? t('score.chords.oneInBar') : t('score.chords.twoInBar') }}</button>
      <button type="button" class="it" :disabled="!current" @click="remove"><ScoreIcon name="trash" />{{ t('score.chords.remove') }}</button>
    </div>
  </div>
</template>

<style scoped>
.sc-tile{display:flex;flex-direction:column;align-items:center;justify-content:center;line-height:1.15;border-radius:8px;border:1px solid var(--color-border);background:var(--color-panel-2);color:var(--color-text)}
.sc-tile:hover{border-color:#3d3d4d}
.sc-tile.on{border-color:rgba(236,72,153,.7);background:rgba(236,72,153,.15);color:#f9a8d4}
.se-list .it:disabled{opacity:.4;cursor:default}
.se-list .it:disabled:hover{background:transparent}
</style>
