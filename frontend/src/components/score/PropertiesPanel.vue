<script setup lang="ts">
import { computed, nextTick, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { noteName, sectionAt, sectionTypeFromTag, setDuration } from '../../audio/score'
import { useScoreEditor } from './useScoreEditor'
import { DURATIONS, SECTION_COLORS, TRIPLET_DURATIONS, durLabel, lyricsBlocks, sectionLabel } from './scoreUi'
import ScoreIcon from './ScoreIcon.vue'
import ScorePopover from './ScorePopover.vue'
import SongChips from './SongChips.vue'
import ChecksPanel from './ChecksPanel.vue'
import AbcTextPane from './AbcTextPane.vue'
import { useChecksTitle, useEngineChecks, useNotesEngine } from './checksEngine'

type PanelTab = 'props' | 'checks' | 'abc'

/**
 * The working side panel, three tabs: "Properties" (the selection's pitch and length, where we are in the song, the
 * song's settings), "Check" (the check for the engine beside the notes) and "ABC" (the notes as text). Beside the notes
 * on a wide editor; `overlay`: over the notes' end side on a narrower one, with its own close button and Escape.
 * `tabs`: the tabs there are (a view-only score has no "Properties", an empty one only "ABC"); `tab` is the one shown.
 */
const props = withDefaults(defineProps<{ tab: PanelTab; tabs: PanelTab[]; overlay?: boolean }>(), { overlay: false })
const emit = defineEmits<{ 'update:tab': [tab: PanelTab]; close: []; shown: [tick: number] }>()
const ed = useScoreEditor()
const { ui } = ed
const { t } = useI18n()
const checksTitle = useChecksTitle()
const engine = useNotesEngine()
const checks = useEngineChecks(ed, engine)
const warnCount = computed(() => checks.value.filter((c) => c.level === 'warn').length)
const key = computed(() => ed.score.value.key)
const uid = Math.random().toString(36).slice(2, 8)

const sel = computed(() => ed.selectedNotes.value)
const count = computed(() => sel.value.length)
const pitchLabel = computed(() => {
  const ps = sel.value.map((n) => n.note.pitch)
  if (!ps.length) return ''
  const lo = Math.min(...ps)
  const hi = Math.max(...ps)
  return lo === hi ? noteName(lo, key.value) : `${noteName(lo, key.value)}–${noteName(hi, key.value)}`
})
const durs = computed(() => [...new Set(sel.value.map((n) => n.note.dur))])
const durOpen = ref(false)
const durBtn = ref<HTMLElement | null>(null)
function setDur(ticks: number): void {
  ed.commit(setDuration(ed.score.value, ed.selection.value, ticks))
  durOpen.value = false
}
/** The bar we describe: the selection's first, else where the cursor is. */
const focusBar = computed(() => {
  const ns = sel.value
  const tick = ns.length ? Math.min(...ns.map((n) => n.note.start)) : ui.playTick ?? ui.cursorTick
  return ed.barAt(tick)
})
const section = computed(() => sectionAt(ed.score.value, focusBar.value))
const lyricLine = computed(() => {
  const s = section.value
  if (!s) return ''
  const sameType = ed.score.value.sections.filter((x) => x.type === s.type)
  const blocks = lyricsBlocks(ed.lyrics(), sectionTypeFromTag).filter((b) => b.type === s.type)
  const block = blocks[sameType.indexOf(s)]
  if (!block?.lines.length) return ''
  const i = Math.min(block.lines.length - 1, Math.floor(((focusBar.value - s.startBar) * block.lines.length) / s.bars))
  return block.lines[i]
})

// ---- the tabs: arrows move between them (the WAI tabs pattern) ----
const tabBtns = ref<HTMLButtonElement[]>([])
const tabLabel = (id: PanelTab): string => (id === 'props' ? t('score.layout.tabProps') : id === 'checks' ? t('score.layout.tabChecks') : t('score.layout.tabAbc'))
function onTabKey(e: KeyboardEvent): void {
  const i = props.tabs.indexOf(props.tab)
  const n = props.tabs.length
  const j = e.key === 'ArrowRight' ? (i + 1) % n : e.key === 'ArrowLeft' ? (i - 1 + n) % n : e.key === 'Home' ? 0 : e.key === 'End' ? n - 1 : -1
  if (j < 0) return
  e.preventDefault()
  e.stopPropagation()
  emit('update:tab', props.tabs[j])
  void nextTick(() => tabBtns.value[j]?.focus())
}
function onEsc(e: KeyboardEvent): void {
  if (!props.overlay || e.defaultPrevented) return
  e.preventDefault()
  e.stopPropagation()
  emit('close')
}

const abcPane = ref<InstanceType<typeof AbcTextPane> | null>(null)
defineExpose({ focusAbc: () => abcPane.value?.focus() })
</script>

<template>
  <aside
    class="flex min-h-0 flex-col bg-panel text-[12.5px]"
    :class="overlay ? 'rounded-[10px] border border-border shadow-[-14px_0_40px_rgba(0,0,0,.55)]' : 'border-s border-border'"
    :aria-label="t('score.props.label')" @keydown.esc="onEsc"
  >
    <div class="flex shrink-0 items-center gap-1.5 px-3 pb-2.5 pt-3">
      <div class="se-tray min-w-0 flex-1" role="tablist" :aria-label="t('score.layout.panel')" @keydown="onTabKey">
        <button
          v-for="id in tabs" :id="`se-tab-${uid}-${id}`" :key="id" ref="tabBtns" type="button" role="tab" class="min-w-0 flex-auto"
          :class="{ on: tab === id }" :aria-selected="tab === id" :aria-controls="`se-tabp-${uid}`" :tabindex="tab === id ? 0 : -1"
          @click="emit('update:tab', id)"
        >
          <span class="truncate">{{ tabLabel(id) }}</span>
          <span v-if="id === 'checks' && warnCount" class="se-count warn !h-4 !px-1.5 !text-[11px]" :aria-label="t('score.checks.warnCount', { n: warnCount }, warnCount)">{{ warnCount }}</span>
          <ScoreIcon v-else-if="id === 'abc' && ed.warnings.value.length" name="warn" class="!h-3 !w-3 text-[#facc15]" role="img" aria-hidden="false" :aria-label="t('score.abc.warnings', { n: ed.warnings.value.length }, ed.warnings.value.length)" />
        </button>
      </div>
      <button v-if="overlay" type="button" class="se-q icon" :title="`${t('score.common.close')} · Esc`" :aria-label="t('score.common.close')" @click="emit('close')"><ScoreIcon name="close" /></button>
    </div>

    <div :id="`se-tabp-${uid}`" role="tabpanel" :aria-labelledby="`se-tab-${uid}-${tab}`" class="flex min-h-0 flex-1 flex-col">
      <!-- Properties -->
      <div v-if="tab === 'props'" class="flex min-h-0 flex-1 flex-col gap-[18px] overflow-y-auto pb-3.5 pe-3 ps-3.5 pt-1">
        <section>
          <h5 class="se-pan-h">{{ count ? `${t('score.props.selected')}: ${t('score.selection.notes', { n: count }, count)}` : t('score.props.selected') }}</h5>
          <template v-if="count">
            <div class="se-row">
              <span class="l">{{ t('score.props.pitch') }}</span>
              <span class="se-step">
                <button type="button" :title="`${t('score.selection.down')} · ↓`" :aria-label="t('score.selection.down')" @click="ed.nudgePitch(-1)"><ScoreIcon name="minus" /></button>
                <b>{{ pitchLabel }}</b>
                <button type="button" :title="`${t('score.selection.up')} · ↑`" :aria-label="t('score.selection.up')" @click="ed.nudgePitch(1)"><ScoreIcon name="plus" /></button>
              </span>
            </div>
            <div class="se-row">
              <span class="l">{{ t('score.selection.octave') }}</span>
              <span class="se-step">
                <button type="button" :title="`${t('score.selection.octDown')} · Shift ↓`" :aria-label="t('score.selection.octDown')" @click="ed.nudgeOctave(-1)"><ScoreIcon name="down" /></button>
                <button type="button" :title="`${t('score.selection.octUp')} · Shift ↑`" :aria-label="t('score.selection.octUp')" @click="ed.nudgeOctave(1)"><ScoreIcon name="up" /></button>
              </span>
            </div>
            <div class="se-row">
              <span class="l">{{ t('score.selection.duration') }}</span>
              <button ref="durBtn" type="button" class="se-q" aria-haspopup="menu" :aria-expanded="durOpen" @click="durOpen = true"><b>{{ durs.length === 1 ? durLabel(durs[0]) : '…' }}</b><ScoreIcon name="down" class="chev" /></button>
            </div>
            <div class="se-row justify-between">
              <button type="button" class="se-q" :title="`${t('score.selection.duplicate')} · Ctrl D`" @click="ed.duplicateSelection()"><ScoreIcon name="copy" />{{ t('score.selection.duplicate') }}</button>
              <button type="button" class="se-q" style="color:#fca5a5" :title="`${t('score.selection.delete')} · Del`" @click="ed.deleteSelection()"><ScoreIcon name="trash" />{{ t('score.selection.delete') }}</button>
            </div>
            <ScorePopover :open="durOpen" :anchor="durBtn" :label="t('score.selection.duration')" @close="durOpen = false">
              <div class="se-list" role="menu">
                <button v-for="d in DURATIONS" :key="d.ticks" type="button" class="it" role="menuitemradio" :aria-checked="durs.length === 1 && durs[0] === d.ticks" @click="setDur(d.ticks)">{{ d.label }}</button>
                <button v-for="d in TRIPLET_DURATIONS" :key="d.ticks" type="button" class="it" role="menuitemradio" :aria-checked="durs.length === 1 && durs[0] === d.ticks" :title="t('score.tools.tripletTip')" @click="setDur(d.ticks)">{{ durLabel(d.ticks) }}</button>
              </div>
            </ScorePopover>
          </template>
          <p v-else class="m-0 text-text-dim">{{ t('score.props.nothingHint') }}</p>
          <div v-if="section" class="mt-2.5">
            <div class="flex flex-wrap items-center gap-2">
              <span class="se-ssec" :style="{ background: SECTION_COLORS[section.type][0], color: SECTION_COLORS[section.type][1] }">{{ sectionLabel(ed.score.value, section, t) }}</span>
              <span class="text-text-dim">{{ t('score.props.bars', { from: section.startBar + 1, to: section.startBar + section.bars }) }}</span>
            </div>
            <div v-if="lyricLine" class="mt-1.5 text-[12px] leading-snug text-text-dim">«{{ lyricLine }}»</div>
            <div v-else class="mt-1.5 text-[11.5px] text-text-dim">{{ t('score.props.noLyric') }}</div>
          </div>
        </section>
        <section>
          <h5 class="se-pan-h">{{ t('score.props.song') }}</h5>
          <SongChips rows />
        </section>
      </div>

      <!-- Check -->
      <div v-else-if="tab === 'checks'" class="flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto pb-3.5 pe-3 ps-3.5 pt-1">
        <h5 class="se-pan-h"><ScoreIcon name="shield" />{{ checksTitle }}</h5>
        <ChecksPanel flat @shown="emit('shown', $event)" />
      </div>

      <!-- ABC: as tall as the panel -->
      <div v-else class="flex min-h-0 flex-1 flex-col px-2.5 pb-2.5">
        <AbcTextPane ref="abcPane" fill :model-value="ed.abc.value" class="min-h-0 flex-1" @update:model-value="ed.setAbc($event)" />
      </div>
    </div>
  </aside>
</template>
