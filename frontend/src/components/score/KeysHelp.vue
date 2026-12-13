<script setup lang="ts">
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import ScoreIcon from './ScoreIcon.vue'
import ScorePopover from './ScorePopover.vue'
import { vTip } from './quickTip'

/** The status row's keyboard button: a card with the editor's keys and mouse gestures, only what the code does
 *  (useScoreEditor.onKey, ScoreLane's Alt / Shift, ScoreGrid's wheel, BarRuler's drag). */
const { t } = useI18n()
const open = ref(false)
const btn = ref<HTMLElement | null>(null)

/** A row: what it does, then the keys, each cap a list of parts shown joined by "+". */
type Row = { label: string; keys: string[][] }
const groups = computed<{ title: string; rows: Row[] }[]>(() => {
  const click = t('score.keys.click')
  const wheel = t('score.keys.wheel')
  const arrows = t('score.keys.arrows')
  return [
    {
      title: t('score.keys.draw'),
      rows: [
        { label: t('score.tools.select'), keys: [['V']] },
        { label: t('score.tools.pencil'), keys: [['B']] },
        { label: t('score.tools.eraser'), keys: [['E']] },
        { label: t('score.tools.cut'), keys: [['C']] },
        { label: t('score.keys.eraseAny'), keys: [['Alt', click]] },
        { label: t('score.keys.offKey'), keys: [['Shift', click]] },
        { label: t('score.keys.lengths'), keys: [['1–6']] },
        { label: t('score.rollUi.keysScale'), keys: [['K']] },
        { label: t('score.rollUi.keysGrid'), keys: [['G']] },
        { label: t('score.toolbar.undo'), keys: [['Ctrl', 'Z']] },
        { label: t('score.toolbar.redo'), keys: [['Ctrl', 'Shift', 'Z']] },
      ],
    },
    {
      title: t('score.selection.label'),
      rows: [
        { label: t('score.keys.addSelect'), keys: [['Shift', click]] },
        { label: t('score.rollUi.keysMoveTime'), keys: [['← →']] },
        { label: t('score.rollUi.keysStep'), keys: [['↑ ↓']] },
        { label: t('score.rollUi.keysSemi'), keys: [['Ctrl', '↑ ↓']] },
        { label: t('score.keys.moveFar'), keys: [['Shift', arrows]] },
        { label: t('score.rollUi.keysQuantize'), keys: [['Q']] },
        { label: t('score.selection.duplicate'), keys: [['Ctrl', 'D']] },
        { label: t('score.selection.delete'), keys: [['Del']] },
        { label: t('score.keys.selectAll'), keys: [['Ctrl', 'A']] },
        { label: t('score.rollUi.copy'), keys: [['Ctrl', 'C']] },
        { label: t('score.rollUi.keysPaste'), keys: [['Ctrl', 'V']] },
        { label: t('score.rollUi.keysMenu'), keys: [[t('score.rollUi.rightClick')]] },
      ],
    },
    {
      title: t('score.keys.listen'),
      rows: [
        { label: `${t('score.transport.play')} / ${t('score.transport.pause')}`, keys: [[t('score.keys.space')]] },
        { label: t('score.transport.toStart'), keys: [['Home']] },
        { label: t('score.transport.loop'), keys: [['L']] },
        { label: t('score.keys.loopDrag'), keys: [[t('score.keys.rulerDrag')]] },
        { label: t('score.keys.zoom'), keys: [['Ctrl', wheel]] },
        { label: t('score.keys.scroll'), keys: [['Shift', wheel]] },
        { label: t('score.toolbar.fullscreen'), keys: [['F']] },
      ],
    },
  ]
})
</script>

<template>
  <button
    ref="btn" type="button" class="se-q icon" v-tip="t('score.rollUi.keys')" :aria-label="t('score.bar.keys')" aria-haspopup="dialog" :aria-expanded="open"
    @click="open = !open"
  ><ScoreIcon name="kbd" /></button>
  <ScorePopover :open="open" :anchor="btn" :label="t('score.keys.title')" :width="620" @close="open = false">
    <div class="max-h-[min(560px,80vh)] overflow-y-auto p-3">
      <p class="se-h mb-1">{{ t('score.keys.title') }}</p>
      <!-- two columns: drawing on the left, the selection and listening on the right -->
      <div class="columns-2 gap-7">
      <section v-for="g in groups" :key="g.title" class="mb-2.5 break-inside-avoid">
        <h3 class="m-0 mb-1 text-[12px] font-normal text-[#8a8a9c]">{{ g.title }}</h3>
        <dl class="m-0">
          <div v-for="r in g.rows" :key="r.label" class="flex min-h-[24px] items-center gap-3 text-[12.5px]">
            <dt class="min-w-0 flex-1 text-text">{{ r.label }}</dt>
            <dd class="m-0 flex shrink-0 items-center gap-1 text-[11px] text-[#8a8a9c]">
              <template v-for="(cap, i) in r.keys" :key="i">
                <span v-if="i" aria-hidden="true">/</span>
                <span class="inline-flex items-center gap-0.5">
                  <template v-for="(part, j) in cap" :key="j">
                    <span v-if="j" aria-hidden="true">+</span><kbd class="se-kbd">{{ part }}</kbd>
                  </template>
                </span>
              </template>
            </dd>
          </div>
        </dl>
      </section>
      </div>
    </div>
  </ScorePopover>
</template>
