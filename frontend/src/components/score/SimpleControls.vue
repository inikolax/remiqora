<script setup lang="ts">
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { displayChord, sectionAt } from '../../audio/score'
import type { Section } from '../../audio/score'
import { useScoreEditor } from './useScoreEditor'
import { SECTION_COLORS, fmtTime, sectionLabel } from './scoreUi'
import ScoreIcon from './ScoreIcon.vue'
import ScorePopover from './ScorePopover.vue'

/**
 * The simple view's tool row: one play button for what is chosen in "Play:" (a section or the whole song, over and
 * over), that menu, the time, and "in key". While nothing is picked the section follows the list: the one last
 * touched, else the one at the cursor, else the first chorus.
 */
const props = withDefaults(defineProps<{ compact?: boolean }>(), { compact: false })
const ed = useScoreEditor()
const { ui } = ed
const { t } = useI18n()

const keyName = computed(() => displayChord(ed.score.value.key))
const sections = computed(() => ed.score.value.sections)
/** The section last touched in the simple view, else the one at the cursor, else the first chorus. */
const derived = computed(() => {
  const s = ed.score.value
  const atCursor = sectionAt(s, ed.barAt(ui.cursorTick))
  const sung = atCursor && s.voices.vocal.some((n) => n.start >= ed.barStart(atCursor.startBar) && n.start < ed.barStart(atCursor.startBar + atCursor.bars))
  return s.sections.find((x) => x.id === ui.simpleSection)
    ?? (sung ? atCursor : null)
    ?? s.sections.find((x) => x.type === 'chorus')
    ?? s.sections[0]
    ?? null
})
/** null: the whole song. */
const current = computed<Section | null>(() => (ui.simpleWhole ? null : derived.value))
const name = computed(() => (current.value ? sectionLabel(ed.score.value, current.value, t) : t('score.simple.noSection')).toLocaleLowerCase())
const label = computed(() => t('score.simple.playSection', { name: name.value }))
const barsOf = (s: Section | null): [number, number] => (s ? [s.startBar, s.startBar + s.bars] : [0, ed.score.value.bars])
const bars = computed(() => barsOf(current.value))
function toggle(): void {
  if (ui.playing) ed.stop()
  else ed.playRegion(bars.value[0], bars.value[1])
}

const now = computed(() => fmtTime((ui.playTick ?? ui.cursorTick) * ed.spt.value))
const total = computed(() => fmtTime(ed.total.value * ed.spt.value))

// ---- the "Play:" menu ----
const open = ref(false)
const btn = ref<HTMLElement | null>(null)
function pick(s: Section | null): void {
  if (s) { ui.simpleWhole = false; ui.simpleSection = s.id }
  else ui.simpleWhole = true
  open.value = false
  btn.value?.focus()
  // already playing: go on with the new choice
  if (ui.playing) { const [a, b] = barsOf(s); ed.playRegion(a, b) }
}
</script>

<template>
  <div class="contents">
    <button
      type="button" class="se-play" :disabled="ed.isEmpty.value" :title="ui.playing ? t('score.simple.stop') : label"
      :aria-label="ui.playing ? t('score.simple.stop') : label" @click="toggle"
    ><ScoreIcon :name="ui.playing ? 'pause' : 'play'" fill /></button>
    <button
      ref="btn" type="button" class="se-q" :disabled="ed.isEmpty.value" aria-haspopup="menu" :aria-expanded="open"
      @click="open = !open"
    >{{ label }}<ScoreIcon name="down" class="chev" /></button>
    <span v-if="!props.compact" class="se-time ms-1"><b>{{ now }}</b> / {{ total }}</span>
    <span class="se-vsep mx-1"></span>
    <button
      type="button" role="switch" class="se-q" :class="{ icon: props.compact }" :aria-checked="ui.snapKey" :aria-label="t('score.rollUi.scale', { key: keyName })"
      :title="t('score.rollUi.scaleTip', { key: keyName })" @click="ui.snapKey = !ui.snapKey"
    ><ScoreIcon name="key" /><span v-if="!props.compact">{{ t('score.rollUi.scale', { key: keyName }) }}</span></button>

    <ScorePopover :open="open" :anchor="btn" :label="t('score.simple.scopeMenu')" @close="open = false">
      <div class="se-list max-h-[min(360px,60vh)] overflow-y-auto" role="menu" :aria-label="t('score.simple.scopeMenu')">
        <button type="button" role="menuitemradio" class="it" :aria-checked="!current" @click="pick(null)">
          <ScoreIcon name="song" />{{ t('score.simple.noSection') }}
        </button>
        <template v-if="sections.length">
          <div class="hr" role="separator"></div>
          <button
            v-for="s in sections" :key="s.id" type="button" role="menuitemradio" class="it" :aria-checked="current?.id === s.id"
            @click="pick(s)"
          >
            <span class="grid w-[14px] shrink-0 place-items-center" aria-hidden="true"><span class="block h-2 w-2 rounded-full" :style="{ background: SECTION_COLORS[s.type][1] }"></span></span>
            {{ sectionLabel(ed.score.value, s, t) }}
          </button>
        </template>
      </div>
    </ScorePopover>
  </div>
</template>
