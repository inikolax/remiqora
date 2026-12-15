<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { ECHO_TIMES, WAVES } from '../../audio/samplerProject'
import type { EchoTime, Shaping, Wave } from '../../audio/samplerProject'
import { cutoffHz } from '../../audio/samplerEngine'
import ScoreIcon from '../score/ScoreIcon.vue'

/**
 * How a track's sound is shaped, by v-model on the shaping alone: attack and release, the tone (a low-pass with a
 * little resonance), echo in step with the tempo, the room, octave and fine tune (cents, so quarter tones too),
 * glide; for samples "Hold long notes", for the built-in synths the waveform and the second oscillator's detune.
 * Sliders send `update:modelValue` as they move and `commit` when let go (one undo step).
 */
const props = defineProps<{
  modelValue: Shaping
  /** A built-in synth: the oscillator controls show. */
  synth?: boolean
  /** A sample: "Hold long notes" shows; `canHold` false: no note can be held, 'some': only some of them. */
  sample?: boolean
  canHold?: boolean | 'some'
  /** A drum kit: no glide, no hold, no attack, no note tail (a hit plays out whole). */
  drums?: boolean
  /** A sample cut into pieces (a slicer): each piece plays as cut, so no attack, note tail, hold or glide. */
  slicer?: boolean
  /** In the Editor: the lane's own channel strip does the echo and the room, so those two stay hidden. */
  inStrip?: boolean
}>()
const emit = defineEmits<{ 'update:modelValue': [v: Shaping]; commit: []; reset: [] }>()
const { t } = useI18n()

const v = computed(() => props.modelValue)
function set<K extends keyof Shaping>(k: K, val: Shaping[K], commit = false): void {
  emit('update:modelValue', { ...props.modelValue, [k]: val })
  if (commit) emit('commit')
}
const num = (e: Event): number => Number((e.target as HTMLInputElement).value)

// times on a square-law slider: fine control near zero, where it matters
const attackPos = computed(() => Math.sqrt(v.value.attack / 2))
const releasePos = computed(() => Math.sqrt((v.value.release - 0.02) / 3.98))
const sec = (s: number): string => (s < 1 ? t('sampler.shape.ms', { n: Math.round(s * 1000) }) : t('sampler.shape.sec', { n: s.toFixed(2) }))
const pct = (x: number): string => `${Math.round(x * 100)}%`
const hz = computed(() => {
  if (v.value.cutoff >= 0.999) return t('sampler.shape.open')
  const f = cutoffHz(v.value.cutoff)
  return f >= 1000 ? t('sampler.shape.khz', { n: (f / 1000).toFixed(1) }) : t('sampler.shape.hz', { n: Math.round(f) })
})
/** Only what acts on this sound: a drum hit and a slicer's piece play as cut. */
const shapesNotes = computed(() => !props.drums && !props.slicer)
const cents = computed(() => (v.value.fine ? `${v.value.fine > 0 ? '+' : '−'}${Math.abs(Math.round(v.value.fine))}` : '0'))
</script>

<template>
  <div class="sp flex flex-col gap-0.5">
    <div class="mb-1 flex items-center gap-2">
      <p class="se-lab m-0 flex-1">{{ t('sampler.shape.title') }}</p>
      <button type="button" class="se-q h-6 px-1.5 text-[12px]" @click="emit('reset')">{{ t('sampler.shape.reset') }}</button>
    </div>

    <template v-if="synth">
      <div class="se-row">
        <span class="l">{{ t('sampler.shape.wave') }}</span>
        <div class="se-tray" role="radiogroup" :aria-label="t('sampler.shape.wave')">
          <button v-for="w in WAVES" :key="w" type="button" role="radio" :aria-checked="v.wave === w" :class="{ on: v.wave === w }" :title="t(`sampler.shape.waves.${w}`)" :aria-label="t(`sampler.shape.waves.${w}`)" @click="set('wave', w as Wave, true)">{{ t(`sampler.shape.wavesShort.${w}`) }}</button>
        </div>
      </div>
      <label class="se-row">
        <span class="l">{{ t('sampler.shape.detune') }}</span>
        <input type="range" min="0" max="50" step="1" :value="v.detune" class="sp-r" :aria-label="t('sampler.shape.detune')" @input="set('detune', num($event))" @change="emit('commit')" />
        <span class="sp-v" :title="t('sampler.shape.centsTip')">{{ t('sampler.shape.cents', { n: Math.round(v.detune) }) }}</span>
      </label>
    </template>

    <label v-if="shapesNotes" class="se-row">
      <span class="l">{{ t('sampler.shape.attack') }}</span>
      <input type="range" min="0" max="1" step="0.005" :value="attackPos" class="sp-r" :aria-label="t('sampler.shape.attack')" @input="set('attack', 2 * num($event) ** 2)" @change="emit('commit')" />
      <span class="sp-v">{{ sec(v.attack) }}</span>
    </label>
    <label v-if="shapesNotes" class="se-row">
      <span class="l" :title="t('sampler.shape.releaseTip')">{{ t('sampler.shape.release') }}</span>
      <input type="range" min="0" max="1" step="0.005" :value="releasePos" class="sp-r" :aria-label="t('sampler.shape.release')" @input="set('release', 0.02 + 3.98 * num($event) ** 2)" @change="emit('commit')" />
      <span class="sp-v">{{ sec(v.release) }}</span>
    </label>
    <div v-if="sample && !slicer" class="se-row">
      <button
        type="button" role="switch" class="se-toggle flex-1" :aria-checked="v.hold" :disabled="canHold === false"
        @click="set('hold', !v.hold, true)"
      ><span class="sw"></span>{{ t('sampler.shape.hold') }}</button>
    </div>
    <p v-if="sample && !slicer" class="sp-hint">{{ canHold === false ? t('sampler.shape.holdNone') : canHold === 'some' ? t('sampler.shape.holdSome') : t('sampler.shape.holdHint') }}</p>

    <label class="se-row">
      <span class="l">{{ t('sampler.shape.tone') }}</span>
      <input type="range" min="0" max="1" step="0.005" :value="v.cutoff" class="sp-r" :aria-label="t('sampler.shape.tone')" @input="set('cutoff', num($event))" @change="emit('commit')" />
      <span class="sp-v">{{ hz }}</span>
    </label>
    <label class="se-row">
      <span class="l">{{ t('sampler.shape.resonance') }}</span>
      <input type="range" min="0" max="1" step="0.01" :value="v.resonance" class="sp-r" :aria-label="t('sampler.shape.resonance')" @input="set('resonance', num($event))" @change="emit('commit')" />
      <span class="sp-v">{{ pct(v.resonance) }}</span>
    </label>
    <template v-if="!inStrip">
    <label class="se-row">
      <span class="l">{{ t('sampler.shape.echo') }}</span>
      <input type="range" min="0" max="1" step="0.01" :value="v.echo" class="sp-r" :aria-label="t('sampler.shape.echo')" @input="set('echo', num($event))" @change="emit('commit')" />
      <span class="sp-v">{{ pct(v.echo) }}</span>
    </label>
    <div class="se-row">
      <span class="l">{{ t('sampler.shape.echoTime') }}</span>
      <div class="se-tray" role="radiogroup" :aria-label="t('sampler.shape.echoTime')">
        <button v-for="e in ECHO_TIMES" :key="e" type="button" role="radio" :aria-checked="v.echoTime === e" :class="{ on: v.echoTime === e }" @click="set('echoTime', e as EchoTime, true)">{{ t(`sampler.shape.echoTimes.${e === '3/16' ? 'dotted' : e === '1/8' ? 'eighth' : 'quarter'}`) }}</button>
      </div>
    </div>
    <label class="se-row">
      <span class="l">{{ t('sampler.shape.space') }}</span>
      <input type="range" min="0" max="1" step="0.01" :value="v.space" class="sp-r" :aria-label="t('sampler.shape.space')" @input="set('space', num($event))" @change="emit('commit')" />
      <span class="sp-v">{{ pct(v.space) }}</span>
    </label>
    </template>

    <div class="se-row">
      <span class="l">{{ t('sampler.shape.octave') }}</span>
      <span class="se-step" role="group" :aria-label="t('sampler.shape.octave')">
        <button type="button" :disabled="v.octave <= -2" :aria-label="t('sampler.shape.octaveDown')" @click="set('octave', v.octave - 1, true)"><ScoreIcon name="minus" /></button>
        <b>{{ v.octave > 0 ? `+${v.octave}` : v.octave }}</b>
        <button type="button" :disabled="v.octave >= 2" :aria-label="t('sampler.shape.octaveUp')" @click="set('octave', v.octave + 1, true)"><ScoreIcon name="plus" /></button>
      </span>
    </div>
    <label class="se-row">
      <span class="l">{{ t('sampler.shape.fine') }}</span>
      <input type="range" min="-100" max="100" step="1" :value="v.fine" class="sp-r" :aria-label="t('sampler.shape.fine')" @input="set('fine', num($event))" @change="emit('commit')" @dblclick="set('fine', 0, true)" />
      <span class="sp-v" :title="t('sampler.shape.centsTip')">{{ t('sampler.shape.cents', { n: cents }) }}</span>
    </label>
    <label v-if="shapesNotes" class="se-row">
      <span class="l">{{ t('sampler.shape.glide') }}</span>
      <input type="range" min="0" max="0.5" step="0.005" :value="v.glide" class="sp-r" :aria-label="t('sampler.shape.glide')" @input="set('glide', num($event))" @change="emit('commit')" />
      <span class="sp-v">{{ v.glide > 0 ? sec(v.glide) : t('sampler.shape.off') }}</span>
    </label>
  </div>
</template>

<style scoped>
.sp-r{width:96px;flex:none;accent-color:var(--color-accent1)}
.sp-v{width:52px;flex:none;text-align:end;font-size:11.5px;color:var(--color-text-dim);font-variant-numeric:tabular-nums}
.sp-hint{margin:0 0 4px;font-size:11px;line-height:1.4;color:#6e6e80}
.se-tray>button{min-width:24px;padding:0 6px;font-size:11.5px}
</style>
