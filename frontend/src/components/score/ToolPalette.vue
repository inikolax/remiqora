<script setup lang="ts">
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { displayChord } from '../../audio/score'
import { useScoreEditor } from './useScoreEditor'
import type { Tool } from './useScoreEditor'
import { DURATIONS, GRIDS, TRIPLET_DURATIONS, TRIPLET_GRIDS, durLabel } from './scoreUi'
import ScoreIcon from './ScoreIcon.vue'
import ScorePopover from './ScorePopover.vue'
import { vTip } from './quickTip'

/** The piano roll's tools: the four tools in one tray (the chosen one with its name), the length of a new note (and
 *  the rest), the grid snap with its menu (the magnet, as in a DAW) and "Scale Dm" (the pencil keeps to the key). */
const ed = useScoreEditor()
const { ui } = ed
const { t } = useI18n()

const TOOLS: { id: Tool; icon: string; key: string }[] = [
  { id: 'select', icon: 'cursor', key: 'V' },
  { id: 'pencil', icon: 'pencil', key: 'B' },
  { id: 'eraser', icon: 'eraser', key: 'E' },
  { id: 'cut', icon: 'scissors', key: 'C' },
]
const tip = (id: Tool, key: string): string => `${t(`score.tools.${id}`)} · ${key} — ${t(`score.tools.${id}Tip`)}`
const keyName = computed(() => displayChord(ed.score.value.key))

// ---- the length button and its menu ----
const lenOpen = ref(false)
const lenBtn = ref<HTMLElement | null>(null)
const lenLabel = computed(() => (ui.dur ? durLabel(ui.dur) : t('score.tools.rest')))
function pickDur(ticks: number): void {
  ui.dur = ticks
  lenOpen.value = false
  lenBtn.value?.focus()
}

// ---- the grid snap button and its menu ----
const gridOpen = ref(false)
const gridBtn = ref<HTMLElement | null>(null)
const gridLabel = computed(() => (ui.snapGrid === 'off' ? t('score.rollUi.gridOffShort') : durLabel(ui.grid)))
const gridName = computed(() => (ui.snapGrid === 'off' ? t('score.rollUi.gridOff')
  : ui.snapGrid === 'dur' ? `${t('score.rollUi.gridDur')} (${durLabel(ui.grid)})` : durLabel(ui.grid)))
function pickGrid(g: number | 'off' | 'dur'): void {
  ui.snapGrid = g
  gridOpen.value = false
  gridBtn.value?.focus()
}
</script>

<template>
  <div class="contents">
    <div class="se-tray" role="toolbar" :aria-label="t('score.tools.label')">
      <button
        v-for="tl in TOOLS" :key="tl.id" v-tip="tip(tl.id, tl.key)" type="button" :aria-pressed="ui.tool === tl.id"
        :aria-label="`${t(`score.tools.${tl.id}`)} (${tl.key})`" @click="ui.tool = tl.id"
      ><ScoreIcon :name="tl.icon" /><span v-if="ui.tool === tl.id" aria-hidden="true">{{ t(`score.tools.${tl.id}`) }}</span></button>
    </div>
    <button
      ref="lenBtn" v-tip="t('score.tools.durTip')" type="button" class="se-q" :aria-label="`${t('score.bar.length')}: ${lenLabel}`"
      aria-haspopup="menu" :aria-expanded="lenOpen" @click="lenOpen = !lenOpen"
    ><ScoreIcon :name="ui.dur === 0 ? 'rest' : 'note'" /><b>{{ lenLabel }}</b><ScoreIcon name="down" class="chev" /></button>
    <!-- the grid snap: the magnet, the step it snaps to, its menu -->
    <button
      ref="gridBtn" v-tip="t('score.rollUi.gridTip', { grid: gridName })" type="button" class="se-q" :class="{ on: ui.snapGrid !== 'off' }"
      :aria-label="`${t('score.rollUi.grid')}: ${gridName}`" aria-haspopup="menu" :aria-expanded="gridOpen" @click="gridOpen = !gridOpen"
    ><ScoreIcon name="magnet" /><b>{{ gridLabel }}</b><ScoreIcon name="down" class="chev" /></button>
    <!-- "Scale Dm": the pencil keeps to the key's notes, the arrows move by its steps -->
    <button
      v-tip="t('score.rollUi.scaleTip', { key: keyName })" type="button" role="switch" class="se-q" :aria-checked="ui.snapKey"
      :aria-label="t('score.rollUi.scale', { key: keyName })" @click="ui.snapKey = !ui.snapKey"
    ><ScoreIcon name="key" /><span aria-hidden="true">{{ t('score.rollUi.scale', { key: keyName }) }}</span></button>

    <ScorePopover :open="lenOpen" :anchor="lenBtn" :label="t('score.bar.length')" @close="lenOpen = false">
      <div class="se-list" role="menu" :aria-label="t('score.tools.durLabel')">
        <button
          v-for="d in DURATIONS" :key="d.ticks" type="button" role="menuitemradio" class="it" :aria-checked="ui.dur === d.ticks"
          @click="pickDur(d.ticks)"
        ><ScoreIcon name="note" />{{ d.label }}<span class="se-kbd k">{{ d.key }}</span></button>
        <button
          v-for="d in TRIPLET_DURATIONS" :key="d.ticks" type="button" role="menuitemradio" class="it" :aria-checked="ui.dur === d.ticks"
          :title="t('score.tools.tripletTip')" @click="pickDur(d.ticks)"
        ><ScoreIcon name="note" />{{ durLabel(d.ticks) }}<span class="k text-[12px] text-[#8a8a9c]">{{ t('score.tools.triplet') }}</span></button>
        <button type="button" role="menuitemradio" class="it" :aria-checked="ui.dur === 0" :title="t('score.tools.restTip')" @click="pickDur(0)">
          <ScoreIcon name="rest" />{{ t('score.tools.rest') }}<span class="se-kbd k">6</span>
        </button>
      </div>
    </ScorePopover>
    <ScorePopover :open="gridOpen" :anchor="gridBtn" :label="t('score.rollUi.grid')" @close="gridOpen = false">
      <div class="se-list" role="menu" :aria-label="t('score.rollUi.grid')">
        <p class="cap m-0">{{ t('score.rollUi.gridMenu') }}</p>
        <button type="button" role="menuitemradio" class="it" :aria-checked="ui.snapGrid === 'off'" @click="pickGrid('off')">
          <ScoreIcon name="close" />{{ t('score.rollUi.gridOff') }}<span class="k text-[12px] text-[#8a8a9c]">{{ t('score.rollUi.gridOffSub') }}</span>
        </button>
        <button type="button" role="menuitemradio" class="it" :aria-checked="ui.snapGrid === 'dur'" @click="pickGrid('dur')">
          <ScoreIcon name="note" />{{ t('score.rollUi.gridDur') }}<span class="k text-[12px] text-[#8a8a9c]">{{ durLabel(ui.dur || ui.restDur) }}</span>
        </button>
        <div class="hr" role="separator"></div>
        <div class="px-1.5 pb-1">
          <div class="se-tray" role="radiogroup" :aria-label="t('score.tools.gridTip')">
            <button
              v-for="g in GRIDS" :key="g.ticks" type="button" role="radio" :aria-checked="ui.snapGrid === g.ticks"
              :class="{ on: ui.snapGrid === g.ticks }" @click="pickGrid(g.ticks)"
            >{{ g.label }}</button>
          </div>
        </div>
        <div class="flex items-center gap-2 px-1.5 pb-1">
          <span class="ps-1 text-[11.5px] text-[#8a8a9c]">{{ t('score.tools.triplets') }}</span>
          <div class="se-tray" role="radiogroup" :aria-label="t('score.tools.triplets')">
            <button
              v-for="g in TRIPLET_GRIDS" :key="g.ticks" type="button" role="radio" :aria-checked="ui.snapGrid === g.ticks"
              :class="{ on: ui.snapGrid === g.ticks }" @click="pickGrid(g.ticks)"
            >{{ durLabel(g.ticks) }}</button>
          </div>
        </div>
        <p class="m-0 max-w-[230px] px-2.5 pb-1.5 pt-0.5 text-[11px] leading-snug text-[#6e6e80]">{{ t('score.rollUi.tripletsHint') }}</p>
      </div>
    </ScorePopover>
  </div>
</template>
