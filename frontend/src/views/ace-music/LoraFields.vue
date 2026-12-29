<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import type { AmLora, LoraKind } from '../../api/aceMusicLoras'
import { useAceMusicLorasStore } from '../../stores/aceMusicLoras'
import { useFeaturesStore } from '../../stores/features'
import { LORA_SCALE_MAX, loraName, samePath } from '../../utils/aceMusicRefs'
import { FIELD, HINT, SECOND } from '../../components/shared/windowButtons'
import LoraAddDialog from './LoraAddDialog.vue'
import LoraFilesDialog from './LoraFilesDialog.vue'

/**
 * The LoRA section of the ACE Music form: one LoRA for the sound, one for the melody and the words, each picked from a
 * list of the files there are, with its strength. Files are added and deleted in windows of their own.
 */
const dit = defineModel<string>('dit', { required: true })
const ditScale = defineModel<number | null>('ditScale', { required: true })
const lm = defineModel<string>('lm', { required: true })
const lmScale = defineModel<number | null>('lmScale', { required: true })
const { t, locale } = useI18n()
const store = useAceMusicLorasStore()
const installed = useFeaturesStore()
const features = computed(() => installed.features)

// (an older backend does not know the second one: it is not offered)
const parts = computed(() => [
  { kind: 'dit' as LoraKind, id: 'am-lora-dit', label: t('loraFiles.sound'), sub: t('loraFiles.soundSub'), path: dit.value, scale: ditScale.value, on: features.value.ace_music_dit_lora, why: features.value.ace_music_dit_lora_reason },
  { kind: 'lm' as LoraKind, id: 'am-lora-lm', label: t('loraFiles.words'), sub: t('loraFiles.wordsSub'), path: lm.value, scale: lmScale.value, on: features.value.ace_music_lm_lora, why: features.value.ace_music_lm_lora_reason },
].filter((x) => x.on !== undefined))
const usable = computed(() => parts.value.some((x) => x.on))
/** Nothing to choose from yet: only the way to add a file. */
const bare = computed(() => store.loaded && !store.loras.length && !dit.value && !lm.value)

const labelOf = (l: AmLora): string => (store.kindOf(l) ? l.name : `${l.name}, ${t('loraFiles.unknownKind')}`)
/** The path as the list spells it, for the select. */
const chosen = (path: string): string => store.byPath(path)?.path ?? path
const listed = (kind: LoraKind, path: string): boolean => store.listFor(kind).some((l) => samePath(l.path, path))
function choose(kind: LoraKind, path: string): void {
  const last = store.byPath(path)?.last_scale
  const scale = last != null && last !== 1 ? last : null
  if (kind === 'dit') { dit.value = path; ditScale.value = scale } else { lm.value = path; lmScale.value = scale }
}
function setScale(kind: LoraKind, v: number): void {
  const scale = v === 1 ? null : v
  if (kind === 'dit') ditScale.value = scale
  else lmScale.value = scale
}
const num = (v: number): string => new Intl.NumberFormat(locale.value, { minimumFractionDigits: 2 }).format(v)

const adding = ref(false)
const files = ref(false)
function onAdded(l: AmLora, kind: LoraKind): void {
  if (parts.value.find((x) => x.kind === kind)?.on) choose(kind, l.path)
}
/** A deleted file is not kept in the form. */
function onRemoved(path: string): void {
  if (samePath(dit.value, path)) choose('dit', '')
  if (samePath(lm.value, path)) choose('lm', '')
}
onMounted(() => { if (usable.value) void store.load() })
watch(usable, (on) => { if (on && !store.loaded) void store.load() })
</script>

<template>
  <div class="space-y-3">
    <p :class="HINT">{{ t('loraFiles.lead') }}</p>
    <template v-for="p in parts" :key="p.kind">
      <p v-if="!p.on" :class="HINT">
        {{ p.label }}: {{ t(`aceMusic.lack.${p.why ?? 'not_installed'}`) }}.
        <router-link to="/models#ace-music" class="text-accent1-text underline-offset-2 hover:underline">{{ t('aceMusic.singer.openModels') }}</router-link>
      </p>
      <div v-else-if="!bare">
        <label :for="p.id" class="mb-1.5 flex flex-wrap items-baseline gap-x-2 text-[13.5px] text-text/85">{{ p.label }}<span class="text-xs text-text-dim">{{ p.sub }}</span></label>
        <select :id="p.id" :value="chosen(p.path)" :class="FIELD" @change="choose(p.kind, ($event.target as HTMLSelectElement).value)">
          <option value="">{{ t('loraFiles.none') }}</option>
          <option v-for="l in store.listFor(p.kind)" :key="l.path" :value="l.path">{{ labelOf(l) }}</option>
          <option v-if="p.path && !listed(p.kind, p.path)" :value="chosen(p.path)">{{ store.byPath(p.path) ? loraName(p.path) : t('loraFiles.gone', { name: loraName(p.path) }) }}</option>
        </select>
        <div v-if="p.path" class="mt-2 flex items-center gap-3">
          <label :for="`${p.id}-scale`" class="text-[13px] text-text/85">{{ t('loraFiles.strength') }}</label>
          <!-- (0 would be no LoRA at all: the engine takes only more) -->
          <input
            :id="`${p.id}-scale`" type="range" min="0.05" :max="LORA_SCALE_MAX" step="0.05" :value="p.scale ?? 1" class="min-w-0 flex-1 accent-accent1"
            :aria-valuetext="num(p.scale ?? 1)" @input="setScale(p.kind, Number(($event.target as HTMLInputElement).value))"
          />
          <span class="w-10 text-end text-[13px] tabular-nums text-text">{{ num(p.scale ?? 1) }}</span>
        </div>
      </div>
    </template>
    <template v-if="usable">
      <p v-if="store.failed" class="text-[12.5px] text-status-failed" role="alert">{{ t('loraFiles.listFailed') }}</p>
      <div class="flex flex-wrap gap-2">
        <button type="button" :class="SECOND" @click="adding = true">{{ t('loraFiles.add') }}</button>
        <button v-if="store.loras.length" type="button" :class="SECOND" @click="files = true">{{ t('loraFiles.mine') }}</button>
      </div>
      <p v-if="dit || lm" :class="HINT">{{ t('aceMusic.lora.hint') }}</p>
    </template>
    <LoraAddDialog v-if="adding" @added="onAdded" @close="adding = false" />
    <LoraFilesDialog v-if="files" @removed="onRemoved" @close="files = false" />
  </div>
</template>
