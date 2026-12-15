<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { noteLabel } from '../../audio/score/theory'
import { soundRange } from '../../audio/soundRange'

/** A sound's range on piano keys: what it plays cleanly on this track, and what is stretched from its nearest note. */
const props = defineProps<{
  /** The notes the sound was recorded at; null for a built-in one. */
  roots: number[] | null
  pitches: number[]
}>()
const { t } = useI18n()

const range = computed(() => soundRange(props.roots, props.pitches))
/** White keys side by side, black ones over the gap between two of them. */
const drawn = computed(() => {
  let x = 0
  const white: { x: number; midi: number; state: string }[] = []
  const black: { x: number; midi: number; state: string }[] = []
  for (const k of range.value?.keys ?? []) {
    if (k.black) black.push({ x: x * 12 - 3.5, midi: k.midi, state: k.state })
    else white.push({ x: x++ * 12 + 0.5, midi: k.midi, state: k.state })
  }
  return { white, black, width: x * 12 }
})
const text = (runs: [number, number][]): string => runs.map(([a, b]) => (a === b ? noteLabel(a) : `${noteLabel(a)}–${noteLabel(b)}`)).join(', ')
const legend = computed(() => {
  const r = range.value
  if (!r) return []
  return [
    { id: 'clean', text: t(props.roots ? 'sampler.sound.clean' : 'sampler.sound.trackNotes', { range: text(r.clean) }), show: r.clean.length > 0 },
    { id: 'stretched', text: t('sampler.sound.stretched', { range: text(r.stretched) }), show: r.stretched.length > 0 },
  ].filter((x) => x.show)
})
</script>

<template>
  <div v-if="range" dir="ltr">
    <svg :viewBox="`0 0 ${drawn.width} 30`" aria-hidden="true">
      <rect v-for="k in drawn.white" :key="k.midi" :class="k.state" :x="k.x" y="0" width="11" height="30" rx="1.5" />
      <rect v-for="k in drawn.black" :key="k.midi" class="b" :class="k.state" :x="k.x" y="0" width="7" height="18" rx="1" />
    </svg>
    <ul dir="auto">
      <li v-for="l in legend" :key="l.id"><i :class="l.id" aria-hidden="true"></i>{{ l.text }}</li>
    </ul>
  </div>
</template>

<style scoped>
svg{display:block;width:100%;height:auto;max-height:40px}
rect{fill:#454554}
rect.clean{fill:var(--color-accent1)}
rect.stretched{fill:#a07a14}
rect.b{fill:#14141a}
rect.b.clean{fill:#4c1d78}
rect.b.stretched{fill:#4a3808}
ul{display:flex;flex-wrap:wrap;gap:2px 14px;margin:6px 0 0;padding:0;list-style:none;font-size:12.5px;line-height:17px;color:var(--color-text-dim)}
li{display:flex;align-items:baseline;gap:6px}
i{width:9px;height:9px;flex:none;border-radius:2px}
i.clean{background:var(--color-accent1)}
i.stretched{background:#a07a14}
</style>
