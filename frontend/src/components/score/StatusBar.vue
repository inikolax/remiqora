<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { noteName } from '../../audio/score'
import { useScoreEditor } from './useScoreEditor'
import ScoreIcon from './ScoreIcon.vue'
import KeysHelp from './KeysHelp.vue'
import { durLabel } from './scoreUi'
import { vTip } from './quickTip'

/**
 * The status row under the view, "what about the result": the `start` slot (the check for YuE2 or the ABC text), in
 * the piano roll where the mouse is (bar, beat, note) or what is selected, then follow, metronome, zoom and the keys.
 */
const props = withDefaults(defineProps<{
  /** The piano roll: the position readout and the zoom buttons. */
  roll?: boolean
  compact?: boolean
  /** An empty score: only the start slot. */
  empty?: boolean
  /** A short "how to" before the switches (the simple view's), its long form as the tooltip; hidden when compact. */
  hint?: string
  hintTitle?: string
}>(), { roll: false, compact: false, empty: false, hint: '', hintTitle: '' })
const ed = useScoreEditor()
const { ui } = ed
const { t } = useI18n()

const pos = computed(() => {
  const sel = ed.selectedNotes.value
  if (sel.length > 1) {
    const ps = sel.map((n) => n.note.pitch)
    return t('score.status.selected', { n: sel.length, range: `${noteName(Math.min(...ps), ed.score.value.key)}–${noteName(Math.max(...ps), ed.score.value.key)}` })
  }
  const h = ui.hover
  const tick = h?.tick ?? ui.cursorTick
  const b = ed.barAt(tick)
  const bar = b + 1
  const beat = Math.floor((tick - ed.barStart(b)) / ed.beatTicks(b)) + 1
  return t('score.status.pos', { bar, beat }) + (h ? ` · ${noteName(h.pitch, ed.score.value.key)}` : '')
})
/** While the mouse is over the notes: how the chosen tool works (score.status.*); nothing on a view-only copy. */
const toolHint = computed(() => {
  if (!ui.hover || ui.dragging || ed.readOnly) return ''
  if (ui.tool === 'pencil') return ui.dur ? t('score.status.pencil', { len: durLabel(ui.dur) }) : t('score.status.pencilRest', { len: durLabel(ui.restDur) })
  return t(`score.status.${ui.tool}`)
})
</script>

<template>
  <div class="flex h-8 min-w-0 items-center gap-2">
    <div class="flex min-w-0 flex-1 items-center"><slot name="start" /></div>
    <template v-if="!props.empty">
      <span v-if="props.hint && !props.compact" class="min-w-0 max-w-[45%] truncate text-[12px] text-text-dim" :title="props.hintTitle || undefined">{{ props.hint }}</span>
      <!-- the tool's hint: its place is kept while empty, so the row does not jump when the mouse comes over the notes -->
      <span v-if="props.roll && !props.compact" class="min-w-0 flex-[0_1_42%] truncate text-[12px] text-text-dim" :title="toolHint || undefined" aria-live="off">{{ toolHint }}</span>
      <!-- where the mouse is: a fixed width so its changing length never pushes the buttons around -->
      <span v-if="props.roll && !props.compact" class="w-[25ch] shrink-0 truncate font-mono text-[11.5px] tabular-nums text-text-dim" :title="pos" aria-live="off">{{ pos }}</span>
      <div class="flex shrink-0 items-center gap-0.5">
        <button type="button" role="switch" class="se-q icon" :aria-checked="ui.follow" :aria-label="t('score.transport.follow')" v-tip="t('score.rollUi.follow')" @click="ui.follow = !ui.follow"><ScoreIcon name="follow" /></button>
        <button type="button" role="switch" class="se-q icon" :aria-checked="ui.metronome" :aria-label="t('score.transport.metronome')" v-tip="t('score.rollUi.metronome')" @click="ui.metronome = !ui.metronome"><ScoreIcon name="metro" /></button>
        <template v-if="props.roll">
          <span class="se-vsep mx-1.5"></span>
          <button type="button" class="se-q icon" v-tip="t('score.rollUi.zoomOut')" :aria-label="t('score.status.zoomOut')" @click="ed.setZoom(ui.ppt / 1.3)"><ScoreIcon name="zoomout" /></button>
          <button type="button" class="se-q icon" v-tip="t('score.rollUi.zoomIn')" :aria-label="t('score.status.zoomIn')" @click="ed.setZoom(ui.ppt * 1.3)"><ScoreIcon name="zoomin" /></button>
          <button type="button" class="se-q icon" v-tip="t('score.rollUi.fit')" :aria-label="t('score.full.wholeSong')" @click="ed.zoomFit()"><ScoreIcon name="fit" /></button>
        </template>
        <span class="se-vsep mx-1.5"></span>
        <KeysHelp />
      </div>
    </template>
  </div>
</template>
