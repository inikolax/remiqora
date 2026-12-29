<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { useSongChangeStore } from '../../stores/songChange'
import { useFeaturesStore } from '../../stores/features'
import { useClipAudio } from '../../composables/useClipAudio'
import { formatClock } from '../../composables/formatCreated'
import { CHANGE_ACTIONS, changeReason, isSung, linesOf, losesNotes, retakeOf, tailWords } from '../../utils/songChange'
import type { ChangeAction } from '../../utils/songChange'
import ChangeLines from './ChangeLines.vue'
import ChangeSeg from './ChangeSeg.vue'
import ChangeText from './ChangeText.vue'
import ChangeWave from './ChangeWave.vue'
import type { WaveMode } from './ChangeWave.vue'
import KnifeIcon from '../../components/shared/icons/KnifeIcon.vue'
import PauseIcon from '../../components/shared/icons/PauseIcon.vue'
import PencilIcon from '../../components/shared/icons/PencilIcon.vue'
import PlayIcon from '../../components/shared/icons/PlayIcon.vue'
import PlusIcon from '../../components/shared/icons/PlusIcon.vue'
import RedoIcon from '../../components/shared/icons/RedoIcon.vue'
import WaveIcon from '../../components/shared/icons/WaveIcon.vue'

/** The «Change the song» window while something is chosen: the action, the part on the waveform and what goes there. The
 *  part and the ticked lines stay when the action is switched. */
const props = defineProps<{ src: string }>()
const emit = defineEmits<{ remix: []; leave: [] }>()
const { t, tm, rt, locale } = useI18n()
const store = useSongChangeStore()
const features = useFeaturesStore()
const { clip, play, stop } = useClipAudio()

const d = computed(() => store.draft)
const dur = computed(() => store.source?.duration ?? 0)
const ICONS = { replace: PencilIcon, insert: PlusIcon, cut: KnifeIcon, end: RedoIcon, variation: WaveIcon }
const why = computed(() => changeReason(features.features, d.value.action, store.own))
/** A new end without new words or a length of its own is as old as ACE Music here. */
const canEdit = computed(() => !changeReason(features.features, 'replace', store.own))
watch(canEdit, (can) => { if (!can) Object.assign(d.value, { endLine: null, total: null }) }, { immediate: true })
function choose(a: ChangeAction): void { halt(); store.error = ''; d.value.action = a }

const mode = computed<WaveMode>(() => ({ replace: 'part', insert: 'point', cut: 'cut', end: 'end', variation: 'all' } as const)[d.value.action])
function setRange(from: number, to: number): void {
  halt()
  Object.assign(d.value, { from, to })
}

// ---- listening ----
/** The two sides of a cut, one after the other: the first one has ended by itself. */
let second: (() => void) | null = null
function halt(): void { second = null; if (clip.key?.startsWith('change-')) stop() }
watch(() => clip.key, (key, was) => {
  const go = second
  second = null
  // (stopped before its end, by the button or another player: the rest does not start)
  if (go && was === 'change-part' && key == null && clip.time >= d.value.from - 0.15) go()
})
const hearing = computed(() => clip.key === 'change-part')
function hear(): void {
  if (hearing.value) { halt(); return }
  const { action, from, to } = d.value
  if (action === 'replace') play('change-part', props.src, from, to)
  else if (action === 'insert') play('change-part', props.src, Math.max(0, from - 3), Math.min(dur.value, from + 3))
  else if (action === 'end') play('change-part', props.src, Math.max(0, from - 6), from)
  else {
    if (from > 0.1) {
      if (to < dur.value - 0.1) second = () => play('change-part', props.src, to, Math.min(dur.value, to + 4))
      play('change-part', props.src, Math.max(0, from - 4), from)
    } else play('change-part', props.src, to, Math.min(dur.value, to + 4))
  }
}
onBeforeUnmount(halt)
const now = computed(() => (clip.key === 'change-part' || clip.key === 'change-song' ? clip.time : null))
const seek = (sec: number): void => { second = null; play('change-song', props.src, sec) }

// ---- words ----
const lines = computed(() => linesOf(d.value.lyrics))
const hasWords = computed(() => lines.value.some(isSung))
const sungLines = computed(() => lines.value.map((text, i) => ({ text: text.trim(), i })).filter((l) => isSung(l.text)))
const askText = ref(false)
function pickEndLine(e: Event): void {
  const v = (e.target as HTMLSelectElement).value
  const at = v === '' ? null : Number(v)
  Object.assign(d.value, { endLine: at, endWords: at == null ? '' : tailWords(lines.value, at) })
}
function pickAfter(e: Event): void {
  const v = (e.target as HTMLSelectElement).value
  d.value.afterLine = v === '' ? null : Number(v)
}

// ---- lengths ----
const round = (n: number): number => Math.round(n * 10) / 10
const width = computed(() => round(d.value.to - d.value.from))
/** A comma for the languages that write one. */
const num = (n: number): string => round(n).toLocaleString(locale.value)
const lengthWay = computed({ get: () => (d.value.length == null ? 'same' : 'other'), set: (v) => { d.value.length = v === 'same' ? null : Math.max(1, Math.round(width.value)) } })
const totalWay = computed({ get: () => (d.value.total == null ? 'words' : 'own'), set: (v) => { d.value.total = v === 'words' ? null : Math.round(Math.max(dur.value, d.value.from + 1)) } })
const wordsWay = computed({ get: () => (d.value.withWords ? 'write' : 'none'), set: (v) => { d.value.withWords = v === 'write' } })
/** A number field: an emptied one is not a length yet (NaN keeps the problem in sight). */
const asNum = (e: Event): number => { const v = (e.target as HTMLInputElement).value; return v === '' ? NaN : Number(v) }
const shown = (n: number | null): number | string => (n == null || !Number.isFinite(n) ? '' : n)

const strengthWord = computed(() => { const w = tm('aceMusic.change.strength.words') as string[]; return rt(w[Math.min(w.length - 1, Math.floor(d.value.strength * w.length))]) })
const hissWay = computed({
  get: () => (d.value.hissyfilter == null ? 'same' : d.value.hissyfilter === 0 ? 'off' : d.value.hissyfilter < 0.75 ? 'half' : 'full'),
  set: (v) => { d.value.hissyfilter = { same: null, off: 0, half: 0.5, full: 1 }[v] },
})
const hasHiss = computed(() => (features.features as { ace_music_hissyfilter?: boolean }).ace_music_hissyfilter === true)

const problem = computed(() => (dur.value ? store.problem : null))
const problemText = computed(() => (!problem.value ? '' : t(`aceMusic.change.problem.${problem.value === 'opening' && d.value.action === 'insert' ? 'openingInsert' : problem.value}`)))
const noNotes = computed(() => !!store.song?.hasNotes && !!store.source && (!store.own || losesNotes(retakeOf(d.value, store.source))))

const FIELD = 'flex min-h-[46px] flex-wrap items-center justify-between gap-x-4 gap-y-1.5 py-1.5'
const NAME = 'min-w-0 text-[13.5px] text-text'
const SUB = 'block text-[12.5px] text-text-dim'
const HINT = 'text-[12.5px] leading-normal text-text-dim'
const NUM = 'h-8 w-20 rounded-lg border border-border bg-panel-2 px-2 text-[13px] tabular-nums text-text focus:border-accent1 focus:outline-1 focus:outline-accent1'
const SELECT = 'h-8 max-w-full rounded-lg border border-border bg-panel-2 px-2 text-[13px] text-text sm:max-w-[22rem]'
const AREA = 'mb-2 block w-full resize-y rounded-lg border border-border bg-panel-2 px-3 py-2 text-[14px] leading-normal text-text placeholder:text-text-dim/80 focus:border-accent1 focus:outline-1 focus:outline-accent1'
const LINK = 'rounded text-accent1-text underline-offset-2 hover:underline focus-visible:outline-2 focus-visible:outline-accent1'
</script>

<template>
  <div>
    <div class="mb-4 flex flex-wrap gap-1 border-b border-border pb-3" role="group" :aria-label="t('aceMusic.change.title')">
      <button
        v-for="a in CHANGE_ACTIONS" :key="a" type="button" :aria-pressed="d.action === a" :data-autofocus="d.action === a ? '' : undefined"
        class="inline-flex h-8 items-center gap-[7px] rounded-lg px-[11px] text-[13px] focus-visible:outline-2 focus-visible:outline-accent1"
        :class="d.action === a ? 'bg-accent1/20 font-medium text-text' : 'text-text-dim hover:bg-panel-2 hover:text-text'" @click="choose(a)"
      ><component :is="ICONS[a]" class="h-[15px] w-[15px] shrink-0" />{{ t(`aceMusic.change.act.${a}`) }}</button>
    </div>

    <!-- this install cannot do it: why, in one line -->
    <p v-if="why" class="py-2 text-[14px] leading-relaxed text-text">
      {{ t(`aceMusic.change.why.${why.reason}`) }}
      <router-link to="/models#ace-music" :class="LINK" @click="emit('leave')">{{ t('aceMusic.change.openModels') }}</router-link>
    </p>

    <template v-else>
      <p v-if="problem" class="mb-3.5 rounded-lg bg-status-queued/10 px-3 py-2 text-[13px] leading-normal text-text" role="status">{{ problemText }}</p>
      <p v-if="store.marked && d.action === 'replace' && !problem" class="mb-3.5 text-[13px] leading-normal text-text-dim" role="status">{{ t(`aceMusic.change.marked.${store.marked}`) }}</p>
      <ChangeWave :src="src" :duration="dur" :mode="mode" :from="d.from" :to="d.to" :now="now" @range="setRange" @seek="seek" />

      <div v-if="d.action !== 'variation'" class="mb-2 flex flex-wrap items-center gap-x-3 gap-y-1.5">
        <button type="button" class="inline-flex h-8 shrink-0 items-center gap-2 rounded-lg border border-border px-3 text-[13px] text-text hover:bg-panel-2 focus-visible:outline-2 focus-visible:outline-accent1" @click="hear">
          <PauseIcon v-if="hearing" class="h-3 w-3" /><PlayIcon v-else class="h-3 w-3" />{{ hearing ? t('aceMusic.change.stop') : t(`aceMusic.change.hear.${d.action}`) }}
        </button>
        <span :class="HINT">{{ d.action === 'cut' ? t('aceMusic.change.hint.cut', { n: num(width), now: formatClock(dur - (d.to - d.from)), was: formatClock(dur) })
          : t(`aceMusic.change.hint.${d.action}`, { time: formatClock(d.from) }) }}</span>
      </div>

      <!-- ===== replace a part ===== -->
      <template v-if="d.action === 'replace'">
        <ChangeLines v-if="hasWords" :draft="d" />
        <div :class="FIELD">
          <span :class="NAME">{{ t('aceMusic.change.length.part') }}</span>
          <span class="flex flex-wrap items-center gap-2">
            <label v-if="d.length != null" class="text-[13px] text-text-dim"><input type="number" min="0.5" step="0.5" :value="shown(d.length)" :class="NUM" :aria-label="`${t('aceMusic.change.length.part')}. ${t('aceMusic.change.length.seconds')}`" @input="d.length = asNum($event)" /> {{ t('aceMusic.change.length.unit') }}</label>
            <ChangeSeg v-model="lengthWay" :label="t('aceMusic.change.length.part')" :items="[{ value: 'same', label: t('aceMusic.change.length.same', { n: num(width) }) }, { value: 'other', label: t('aceMusic.change.length.other') }]" />
          </span>
        </div>
      </template>

      <!-- ===== insert music ===== -->
      <template v-else-if="d.action === 'insert'">
        <div :class="FIELD">
          <span :class="NAME">{{ t('aceMusic.change.length.add') }}</span>
          <label class="text-[13px] text-text-dim"><input type="number" min="0.5" step="1" :value="shown(d.insertLength)" :class="NUM" :aria-label="`${t('aceMusic.change.length.add')}. ${t('aceMusic.change.length.seconds')}`" @input="d.insertLength = asNum($event)" /> {{ t('aceMusic.change.length.unit') }}</label>
        </div>
        <div v-if="hasWords" :class="FIELD">
          <label for="change-after" :class="NAME">{{ t('aceMusic.change.insert.after') }}<small :class="SUB">{{ t('aceMusic.change.insert.afterSub') }}</small></label>
          <select id="change-after" :class="SELECT" :value="d.afterLine ?? ''" @change="pickAfter">
            <option value="">{{ t('aceMusic.change.insert.choose') }}</option>
            <option :value="-1">{{ t('aceMusic.change.insert.start') }}</option>
            <option v-for="l in sungLines" :key="l.i" :value="l.i">{{ l.text }}</option>
          </select>
        </div>
        <div :class="FIELD">
          <span :class="NAME">{{ t('aceMusic.change.insert.words') }}<small :class="SUB">{{ t('aceMusic.change.insert.wordsSub') }}</small></span>
          <ChangeSeg v-model="wordsWay" :label="t('aceMusic.change.insert.words')" :items="[{ value: 'none', label: t('aceMusic.change.insert.none') }, { value: 'write', label: t('aceMusic.change.insert.write') }]" />
        </div>
        <textarea v-if="d.withWords" v-model="d.words" rows="3" dir="auto" :class="AREA" :placeholder="t('aceMusic.change.insert.placeholder')" :aria-label="t('aceMusic.change.insert.write')"></textarea>
      </template>

      <!-- ===== cut a part out ===== -->
      <template v-else-if="d.action === 'cut'">
        <p :class="HINT">{{ t('aceMusic.change.hint.join') }}</p>
        <label v-if="hasWords" class="my-2 flex cursor-pointer items-start gap-2.5 text-[13.5px] text-text"><input v-model="d.dropLines" type="checkbox" class="mt-[3px] h-[15px] w-[15px] shrink-0 accent-accent1" />{{ t('aceMusic.change.dropLines') }}</label>
        <ChangeLines v-if="hasWords && d.dropLines" :draft="d" drop />
      </template>

      <!-- ===== rewrite the end ===== -->
      <template v-else-if="d.action === 'end'">
        <template v-if="canEdit">
          <div v-if="hasWords" :class="FIELD">
            <label for="change-end" :class="NAME">{{ t('aceMusic.change.end.from') }}<small :class="SUB">{{ t('aceMusic.change.end.fromSub') }}</small></label>
            <select id="change-end" :class="SELECT" :value="d.endLine ?? ''" @change="pickEndLine">
              <option value="">{{ t('aceMusic.change.end.same') }}</option>
              <option v-for="l in sungLines" :key="l.i" :value="l.i">{{ l.text }}</option>
            </select>
          </div>
          <template v-if="d.endLine != null">
            <label for="change-end-words" class="mb-1.5 block text-[13px] font-semibold text-text">{{ t('aceMusic.change.end.words') }}</label>
            <textarea id="change-end-words" v-model="d.endWords" rows="6" dir="auto" :class="AREA"></textarea>
          </template>
          <div :class="FIELD">
            <span :class="NAME">{{ t('aceMusic.change.length.song') }}</span>
            <span class="flex flex-wrap items-center gap-2">
              <label v-if="d.total != null" class="text-[13px] text-text-dim"><input type="number" min="1" max="600" step="1" :value="shown(d.total)" :class="NUM" :aria-label="`${t('aceMusic.change.length.song')}. ${t('aceMusic.change.length.seconds')}`" @input="d.total = asNum($event)" /> {{ t('aceMusic.change.length.unit') }}</label>
              <ChangeSeg v-model="totalWay" :label="t('aceMusic.change.length.song')" :items="[{ value: 'words', label: t('aceMusic.change.length.byWords') }, { value: 'own', label: t('aceMusic.change.length.own') }]" />
            </span>
          </div>
        </template>
      </template>

      <!-- ===== another version ===== -->
      <template v-else>
        <p :class="HINT" class="-mt-3.5 mb-3.5">{{ t(store.own ? 'aceMusic.change.hint.variation' : 'aceMusic.change.hint.variationOther') }}</p>
        <label for="change-strength" class="block text-[13px] font-semibold text-text">{{ t('aceMusic.change.strength.label') }}</label>
        <input
          id="change-strength" type="range" min="1" max="100" step="1" class="my-2.5 block w-full cursor-pointer accent-accent1" :value="Math.round(d.strength * 100)" :aria-valuetext="strengthWord"
          @input="d.strength = Number(($event.target as HTMLInputElement).value) / 100"
        />
        <p class="mb-2 flex justify-between gap-3 text-[12.5px] text-text-dim"><span>{{ t('aceMusic.change.strength.low') }}</span><output for="change-strength" class="text-center text-text">{{ strengthWord }}</output><span class="text-end">{{ t('aceMusic.change.strength.high') }}</span></p>
        <p :class="HINT" class="mb-1.5">{{ t('aceMusic.change.toRemix') }} <button type="button" :class="LINK" @click="emit('remix')">{{ t('aceMusic.change.toRemixGo') }}</button></p>
      </template>

      <p v-if="!hasWords && !askText && d.action !== 'cut' && d.action !== 'variation' && canEdit" :class="HINT" class="py-1">{{ t('aceMusic.change.noLyrics') }} <button type="button" :class="LINK" @click="askText = true">{{ t('aceMusic.change.addLyrics') }}</button></p>
      <ChangeText v-if="askText && store.own" lyrics-only class="py-1" />

      <div v-if="d.action !== 'cut'" :class="FIELD">
        <span :class="NAME">{{ t('aceMusic.change.count') }}<small :class="SUB">{{ t('aceMusic.change.countSub') }}</small></span>
        <ChangeSeg v-model="d.takes" :label="t('aceMusic.change.count')" :items="[1, 2, 3].map((n) => ({ value: n, label: String(n) }))" />
      </div>

      <!-- a track that is not ACE Music's own: what it is and what is sung in it -->
      <details v-if="!store.own" class="text-[13px]" :open="askText || store.undescribed || undefined">
        <summary class="cursor-pointer py-1.5 text-text-dim hover:text-text">{{ t('aceMusic.change.textFold') }}</summary>
        <ChangeText class="pb-1" />
      </details>
      <details v-if="d.action !== 'cut'" class="text-[13px]">
        <summary class="cursor-pointer py-1.5 text-text-dim hover:text-text">{{ t('aceMusic.change.more') }}</summary>
        <ChangeText v-if="store.own && canEdit" caption-only class="pt-1" />
        <div v-if="d.action === 'variation' && hasHiss" :class="FIELD">
          <span :class="NAME">{{ t('aceMusic.change.hiss') }}</span>
          <ChangeSeg v-model="hissWay" :label="t('aceMusic.change.hiss')" :items="[{ value: 'same', label: t('aceMusic.change.hissSame') }, { value: 'off', label: t('aceMusic.change.hissOff') }, { value: 'half', label: t('aceMusic.change.hissHalf') }, { value: 'full', label: t('aceMusic.change.hissFull') }]" />
        </div>
        <div :class="FIELD">
          <label for="change-seed" :class="NAME">{{ t('aceMusic.change.seed') }}<small :class="SUB">{{ t('aceMusic.change.seedSub') }}</small></label>
          <input id="change-seed" type="number" min="0" max="2147483000" step="1" :value="shown(d.seed)" :class="NUM" class="!w-32" @input="d.seed = Number.isFinite(asNum($event)) ? Math.max(0, Math.floor(asNum($event))) : null" />
        </div>
      </details>
      <p v-if="noNotes" :class="HINT" class="pt-1">{{ t('aceMusic.change.notesLost') }}</p>
    </template>
  </div>
</template>
