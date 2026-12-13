<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { useScoreEditor } from './useScoreEditor'
import { fmtTime } from './scoreUi'
import ScoreIcon from './ScoreIcon.vue'
import { vTip } from './quickTip'

/** To the start, play / pause, loop, the time. */
const ed = useScoreEditor()
const { ui } = ed
const { t } = useI18n()
const now = computed(() => fmtTime((ui.playTick ?? ui.cursorTick) * ed.spt.value))
const total = computed(() => fmtTime(ed.total.value * ed.spt.value))
const playLabel = computed(() => (ui.playing ? t('score.transport.pause') : t('score.transport.play')))
const toggleLoop = (): void => ed.toggleLoop()
</script>

<template>
  <div class="contents">
    <button type="button" class="se-q icon" :disabled="ed.isEmpty.value" v-tip="`${t('score.transport.toStart')} · Home`" :aria-label="t('score.transport.toStart')" @click="ed.toStart()"><ScoreIcon name="tostart" /></button>
    <button type="button" class="se-play" :disabled="ed.isEmpty.value" v-tip="`${playLabel} · ${t('score.keys.space')}`" :aria-label="playLabel" @click="ed.togglePlay()">
      <ScoreIcon :name="ui.playing ? 'pause' : 'play'" fill />
    </button>
    <button type="button" class="se-q icon" :aria-pressed="ui.loopOn" v-tip="`${t('score.transport.loop')} · L`" :aria-label="t('score.transport.loop')" @click="toggleLoop"><ScoreIcon name="loop" /></button>
    <span class="se-time ms-1"><b>{{ now }}</b> / {{ total }}</span>
  </div>
</template>
