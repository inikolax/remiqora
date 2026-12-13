<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { useScoreWorkspace } from '../../stores/scoreWorkspace'

/**
 * One dim line under Create while the next takes are sung to the form's notes (YuE2's and ACE Music's forms, the simple
 * and the detailed one): whose notes and how long, "sung to the notes of take 3 · 24 bars". The form says when it is
 * shown (notes sung, not a continuation or a cover); nothing is shown otherwise.
 */
const { t } = useI18n()
const ws = useScoreWorkspace()
const bars = computed(() => ws.formEditor().score.value.bars)
const fromText = computed(() => {
  const f = ws.from
  if (f.kind === 'take') return f.n != null ? t('notesSung.take', { n: f.n }) : t('notesSung.takeNoNumber')
  if (f.kind === 'track') return t('notesSung.track', { title: f.title })
  if (f.kind === 'yue') return t('notesSung.yue')
  if (f.kind === 'ace') return t('notesSung.ace')
  return t('notesSung.own')
})
const text = computed(() => `${fromText.value} · ${t('score.chips.bars', { n: bars.value }, bars.value)}`)
</script>

<template>
  <p class="truncate text-end text-[11.5px] leading-snug text-text-dim" role="status" :title="text">{{ text }}</p>
</template>
