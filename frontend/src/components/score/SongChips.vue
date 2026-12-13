<script setup lang="ts">
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { OTHER_MODES, displayChord, keyForTonic, noteName, parseKey, scalePitchClasses, setBars, setKey, setMeter, setTempo, tonicSpelling } from '../../audio/score'
import type { Mode } from '../../audio/score'
import { useScoreEditor } from './useScoreEditor'
import { fmtTime } from './scoreUi'
import ScorePopover from './ScorePopover.vue'
import ScoreIcon from './ScoreIcon.vue'
import { useNotesEngine } from './checksEngine'

/**
 * The song's settings: key, tempo, and the size (meter and length in bars). Three quiet chips in the tool row, each
 * opening a small card; or, with `rows`, the side panel's labelled rows over the same state and cards, the numbers
 * typed in place.
 */
const props = defineProps<{
  disabled?: boolean
  /** Chips: the icon and the bright value only (a narrow editor). */
  compact?: boolean
  /** The side panel's rows instead of chips. */
  rows?: boolean
}>()
const ed = useScoreEditor()
const { t } = useI18n()
/** The tempo and the usual lengths are said for the engine beside the notes. */
const notesEngine = useNotesEngine()
const ace = computed(() => notesEngine.value === 'ace_music')

const open = ref<'' | 'key' | 'tempo' | 'meter' | 'len'>('')
const anchor = ref<HTMLElement | null>(null)
function toggle(which: 'key' | 'tempo' | 'meter' | 'len', e: MouseEvent): void {
  anchor.value = e.currentTarget as HTMLElement
  open.value = open.value === which ? '' : which
}

const s = computed(() => ed.score.value)
const keyInfo = computed(() => parseKey(s.value.key))
const mode = computed<Mode>(() => keyInfo.value?.mode ?? 'major')
/** Major, minor, or one of the other modes (dorian...): the last shows its name and keeps the tonic as the chip's value. */
const otherMode = computed(() => (OTHER_MODES as string[]).includes(mode.value))
const modeName = computed(() => t(`score.chips.modes.${mode.value}`))
/** The chip's value: "Dm" for major and minor, the bare tonic ("A") for a mode, which the name beside it completes. */
const keyShort = computed(() => (otherMode.value && keyInfo.value ? displayChord(keyInfo.value.tonicName) : displayChord(s.value.key)))
/** The list of modes opens with the "other" button, and stays open while the key is in one. */
const modesOpen = ref(false)
const modesShown = computed(() => modesOpen.value || otherMode.value)
const transposeNotes = ref(true)
const scaleNames = computed(() => scalePitchClasses(s.value.key).map((pc) => noteName(60 + pc, s.value.key, false)))
/** The tonic keeps its pitch when the mode changes; its spelling follows the key signature (B♭ mixolydian, C♯ minor). */
function pickKey(tonicPc: number, to: Mode): void {
  const key = keyForTonic(tonicPc, to)
  if (key === s.value.key) return
  ed.commit(setKey(s.value, key, { transposeNotes: transposeNotes.value }))
}
function pickMode(to: Mode): void {
  modesOpen.value = OTHER_MODES.includes(to)
  pickKey(tonicIndex.value, to)
}
const tonicIndex = computed(() => keyInfo.value?.tonic ?? 0)
/** The twelve tonic buttons, spelled as the chosen mode spells them (A♭ in major, G♯ in minor). */
const tonicButtons = computed(() => Array.from({ length: 12 }, (_, pc) => ({ pc, label: displayChord(tonicSpelling(pc, mode.value)) })))

function tempo(v: number): void {
  const n = Math.round(Math.max(30, Math.min(260, v || 0)))
  if (n !== s.value.tempo) ed.commit(setTempo(s.value, n), 'tempo')
}
const METERS: [number, number][] = [[4, 4], [3, 4], [2, 4], [6, 8], [12, 8]]
const isMeter = (m: [number, number]): boolean => m[0] === s.value.meter[0] && m[1] === s.value.meter[1]
/** The rows' meter menu closes on a pick; the size card stays open (its bars are right under the meters). */
function meter(m: [number, number], close = true): void {
  if (close) { open.value = ''; anchor.value?.focus() }
  // with meter changes inside the song a pick sets the whole song, the same meter too (the changes go)
  if (!isMeter(m) || s.value.meters?.length) ed.commit(setMeter(s.value, m))
}
function bars(n: number): void {
  const next = Math.max(1, Math.min(400, Math.round(n || 0)))
  if (next !== s.value.bars) ed.commit(setBars(s.value, next), 'bars')
}
const barsText = computed(() => t('score.chips.bars', { n: s.value.bars }, s.value.bars))
/** The song's meter; "4/4 …" when it changes inside the song (the bar ruler shows where). */
const meterText = computed(() => `${s.value.meter[0]}/${s.value.meter[1]}${s.value.meters?.length ? ' …' : ''}`)
/** "7/8 from bar 5, 4/4 from bar 6": the changes, for the size card (the first few). */
const meterChanges = computed(() => {
  const ch = (s.value.meters ?? []).filter((c) => c.bar < s.value.bars)
  if (!ch.length) return ''
  const list = ch.slice(0, 4).map((c) => t('score.chips.meterFrom', { meter: c.meter.join('/'), n: c.bar + 1 })).join(', ')
  return ch.length > 4 ? `${list}, …` : list
})
const lenTime = computed(() => fmtTime(ed.total.value * ed.spt.value))
const eightBars = computed(() => Math.round(8 * ed.tpb.value * ed.spt.value))
</script>

<template>
  <!-- the side panel's rows -->
  <template v-if="props.rows">
    <div class="se-row">
      <span class="l">{{ t('score.chips.key') }}</span>
      <button type="button" class="se-q" :disabled="props.disabled" :aria-expanded="open === 'key'" aria-haspopup="dialog" :title="t('score.chips.keyTitle')" @click="toggle('key', $event)">
        <b>{{ props.disabled ? '—' : keyShort }}</b><span v-if="!props.disabled" class="dim">{{ modeName }}</span><ScoreIcon name="down" class="chev" />
      </button>
    </div>
    <div class="se-row">
      <span class="l">{{ t('score.chips.tempo') }}</span>
      <span class="se-step">
        <button type="button" :disabled="props.disabled" :aria-label="t('score.chips.slower')" @click="tempo(s.tempo - 1)"><ScoreIcon name="minus" /></button>
        <input type="number" min="30" max="260" :disabled="props.disabled" :value="s.tempo" :aria-label="t('score.chips.tempoTitle')" @change="tempo(Number(($event.target as HTMLInputElement).value))" />
        <button type="button" :disabled="props.disabled" :aria-label="t('score.chips.faster')" @click="tempo(s.tempo + 1)"><ScoreIcon name="plus" /></button>
      </span>
    </div>
    <div class="se-row">
      <span class="l">{{ t('score.chips.meter') }}</span>
      <button type="button" class="se-q" :disabled="props.disabled" :aria-expanded="open === 'meter'" aria-haspopup="menu" :aria-label="`${t('score.chips.meter')}: ${meterText}`" @click="toggle('meter', $event)">
        <b>{{ meterText }}</b><ScoreIcon name="down" class="chev" />
      </button>
    </div>
    <div class="se-row">
      <span class="l">{{ t('score.chips.length') }}</span>
      <span class="se-step">
        <button type="button" :disabled="props.disabled" :aria-label="t('score.chips.fewer')" @click="bars(s.bars - 1)"><ScoreIcon name="minus" /></button>
        <input type="number" min="1" max="400" :disabled="props.disabled" :value="s.bars" :aria-label="t('score.chips.lenCard')" @change="bars(Number(($event.target as HTMLInputElement).value))" />
        <button type="button" :disabled="props.disabled" :aria-label="t('score.chips.more')" @click="bars(s.bars + 1)"><ScoreIcon name="plus" /></button>
      </span>
    </div>
    <p v-if="s.bars" class="m-0 text-[12px] text-text-dim" :title="t('score.chips.lenTitle', { bars: 8, sec: eightBars })">{{ barsText }} ≈ {{ lenTime }}</p>

    <ScorePopover :open="open === 'meter'" :anchor="anchor" :label="t('score.chips.meter')" @close="open = ''">
      <div class="se-list !min-w-[120px]" role="menu" :aria-label="t('score.chips.meter')">
        <button v-for="m in METERS" :key="m.join('/')" type="button" role="menuitemradio" class="it" :aria-checked="isMeter(m)" @click="meter(m)">{{ m[0] }}/{{ m[1] }}</button>
        <p class="m-0 max-w-[220px] px-2.5 pb-1.5 pt-1 text-[11px] leading-snug text-[#6e6e80]">{{ meterChanges ? t('score.chips.meterChanges', { list: meterChanges }) : t('score.chips.meterFromHint') }}</p>
      </div>
    </ScorePopover>
  </template>

  <!-- the tool row's chips -->
  <template v-else>
    <button
      type="button" class="se-q" :disabled="props.disabled" :aria-expanded="open === 'key'" aria-haspopup="dialog" :title="t('score.chips.keyTitle')"
      :aria-label="props.compact && !props.disabled ? `${t('score.chips.key')}: ${keyShort} ${modeName}` : undefined" @click="toggle('key', $event)"
    >
      <ScoreIcon name="key" /><b>{{ props.disabled ? '—' : props.compact ? displayChord(s.key) : keyShort }}</b><span v-if="!props.disabled && !props.compact" class="dim">{{ modeName }}</span><ScoreIcon v-if="!props.compact" name="down" class="chev" />
    </button>
    <button
      type="button" class="se-q" :disabled="props.disabled" :aria-expanded="open === 'tempo'" aria-haspopup="dialog" :title="t('score.chips.tempoTitle')"
      :aria-label="props.compact && !props.disabled ? `${t('score.chips.tempo')}: ${s.tempo}` : undefined" @click="toggle('tempo', $event)"
    >
      <ScoreIcon name="tempo" /><b>{{ props.disabled ? '—' : s.tempo }}</b><ScoreIcon v-if="!props.compact" name="down" class="chev" />
    </button>
    <button
      type="button" class="se-q" :disabled="props.disabled" :aria-expanded="open === 'len'" aria-haspopup="dialog" :title="t('score.bar.size')"
      :aria-label="`${t('score.bar.size')}: ${barsText}, ${meterText}`" @click="toggle('len', $event)"
    >
      <ScoreIcon name="ruler" /><b>{{ props.compact ? s.bars : barsText }}</b><span v-if="!props.compact" class="dim">{{ meterText }}</span><ScoreIcon v-if="!props.compact" name="down" class="chev" />
    </button>

    <ScorePopover :open="open === 'tempo'" :anchor="anchor" :label="t('score.chips.tempo')" :width="240" @close="open = ''">
      <div class="p-3">
        <p class="se-h">{{ t('score.chips.tempoTitle') }}</p>
        <div class="my-2.5 flex items-center gap-2">
          <button type="button" class="se-btn icon" :aria-label="t('score.chips.slower')" @click="tempo(s.tempo - 1)"><ScoreIcon name="minus" /></button>
          <input type="number" min="30" max="260" class="se-input w-20 text-center text-base font-semibold tabular-nums" :value="s.tempo" :aria-label="t('score.chips.tempo')" @change="tempo(Number(($event.target as HTMLInputElement).value))" />
          <button type="button" class="se-btn icon" :aria-label="t('score.chips.faster')" @click="tempo(s.tempo + 1)"><ScoreIcon name="plus" /></button>
          <span class="text-xs text-text-dim">BPM</span>
        </div>
        <p class="se-d">{{ ace ? t('score.chips.tempoHintAce') : t('score.chips.tempoHint') }}</p>
      </div>
    </ScorePopover>

    <!-- the size: the meter on top, then the length in bars -->
    <ScorePopover :open="open === 'len'" :anchor="anchor" :label="t('score.bar.size')" :width="300" @close="open = ''">
      <div class="p-3">
        <p class="se-h">{{ t('score.chips.meter') }}</p>
        <div class="se-tray mt-2" :class="meterChanges ? 'mb-1.5' : 'mb-3.5'" role="radiogroup" :aria-label="t('score.chips.meter')">
          <button v-for="m in METERS" :key="m.join('/')" type="button" role="radio" :aria-checked="isMeter(m)" :class="{ on: isMeter(m) }" @click="meter(m, false)">{{ m[0] }}/{{ m[1] }}</button>
        </div>
        <p v-if="meterChanges" class="se-d mb-3.5">{{ t('score.chips.meterChanges', { list: meterChanges }) }}</p>
        <p class="se-h">{{ t('score.chips.lenCard') }}</p>
        <p class="se-d">{{ t('score.chips.lenHint', { sec: eightBars, bpm: s.tempo }) }}</p>
        <div class="my-3 flex items-center gap-2">
          <button type="button" class="se-btn icon" :aria-label="t('score.chips.fewer')" @click="bars(s.bars - 1)"><ScoreIcon name="minus" /></button>
          <input type="number" min="1" max="400" class="se-input w-20 text-center text-lg font-semibold tabular-nums" :value="s.bars" :aria-label="t('score.chips.length')" @change="bars(Number(($event.target as HTMLInputElement).value))" />
          <button type="button" class="se-btn icon" :aria-label="t('score.chips.more')" @click="bars(s.bars + 1)"><ScoreIcon name="plus" /></button>
          <span class="text-[12.5px] text-text-dim">{{ t('score.chips.barsWord', s.bars) }} ≈ {{ lenTime }}</span>
        </div>
        <p class="se-d mb-1.5">{{ ace ? t('score.chips.usualAce') : t('score.chips.usual') }}</p>
        <div class="grid grid-cols-[1fr_auto] gap-x-2.5 gap-y-0.5 text-[12px]">
          <span class="text-text-dim">{{ t('score.chips.usualIntro') }}</span><span>{{ ace ? t('score.chips.usualIntroBarsAce') : t('score.chips.usualIntroBars') }}</span>
          <span class="text-text-dim">{{ t('score.chips.usualVerse') }}</span><span>{{ t('score.chips.usualVerseBars') }}</span>
          <span class="text-text-dim">{{ t('score.chips.usualLine') }}</span><span>{{ t('score.chips.usualLineBars') }}</span>
        </div>
      </div>
    </ScorePopover>
  </template>

  <!-- the key card: the same for the chip and the row -->
  <ScorePopover :open="open === 'key'" :anchor="anchor" :label="t('score.chips.key')" :width="300" @close="open = ''">
    <div class="p-3">
      <p class="se-h">{{ t('score.chips.key') }}</p>
      <p class="se-d">{{ t('score.chips.keyHint') }}</p>
      <div class="my-2 grid grid-cols-6 gap-1">
        <button
          v-for="b in tonicButtons" :key="b.pc" type="button"
          class="h-7 rounded-md border text-[12px]" :class="tonicIndex === b.pc ? 'border-accent1/60 bg-accent1/20 font-semibold text-white' : 'border-border text-text-dim hover:text-text'"
          :aria-pressed="tonicIndex === b.pc" @click="pickKey(b.pc, mode)"
        >{{ b.label }}</button>
      </div>
      <div class="se-seg w-full" role="radiogroup" :aria-label="t('score.chips.mode')">
        <button type="button" role="radio" class="flex-1 justify-center" :class="{ on: mode === 'major' }" :aria-checked="mode === 'major'" @click="pickMode('major')">{{ t('score.chips.major') }}</button>
        <button type="button" role="radio" class="flex-1 justify-center" :class="{ on: mode === 'minor' }" :aria-checked="mode === 'minor'" @click="pickMode('minor')">{{ t('score.chips.minor') }}</button>
        <button type="button" role="radio" class="flex-1 justify-center" :class="{ on: otherMode }" :aria-checked="otherMode" :aria-expanded="modesShown" :title="t('score.chips.otherTitle')" @click="modesOpen = !modesOpen || otherMode">
          {{ otherMode ? modeName : t('score.chips.other') }}<ScoreIcon name="down" class="ms-1 !h-[11px] !w-[11px] opacity-65" />
        </button>
      </div>
      <div v-if="modesShown" class="mt-1.5 flex flex-col gap-0.5" role="radiogroup" :aria-label="t('score.chips.otherTitle')">
        <button
          v-for="m in OTHER_MODES" :key="m" type="button" role="radio" :aria-checked="mode === m"
          class="rounded-md border px-2 py-1 text-start" :class="mode === m ? 'border-accent1/60 bg-accent1/20 text-white' : 'border-transparent text-text-dim hover:text-text'"
          @click="pickMode(m)"
        ><span class="block text-[12.5px] font-medium">{{ t(`score.chips.modes.${m}`) }}</span><span class="block text-[11.5px] opacity-80">{{ t(`score.chips.modeHints.${m}`) }}</span></button>
      </div>
      <p class="se-d mt-2.5">{{ t('score.chips.scaleNotes') }}</p>
      <div class="my-2 flex gap-[3px]">
        <span v-for="(n, i) in scaleNames" :key="n + i" class="grid h-[26px] flex-1 place-items-center rounded-[5px] text-[11.5px]" :class="i === 0 ? 'accent-gradient font-semibold text-white' : 'bg-accent1/10 text-accent'">{{ n }}</span>
      </div>
      <button type="button" role="switch" class="se-toggle whitespace-normal text-start" :aria-checked="transposeNotes" @click="transposeNotes = !transposeNotes"><span class="sw"></span>{{ t('score.chips.transpose') }}</button>
    </div>
  </ScorePopover>
</template>
