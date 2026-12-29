<script setup lang="ts">
import { computed, nextTick, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRouter } from 'vue-router'
import type { AmLora } from '../../api/aceMusicLoras'
import { ENGINE_SHORT } from '../../composables/useTakes'
import { MODEL_FEATURE } from '../../composables/useModelSwitch'
import { useAceMusicLorasStore } from '../../stores/aceMusicLoras'
import { useFeaturesStore } from '../../stores/features'
import { useRecipeStore } from '../../stores/recipe'
import { LORA_KIND, isLoraRef, isSongRef, recipeStyle, songFits, sungLines } from '../../utils/recipe'
import type { LoraRefKind, RecipeRef } from '../../utils/recipe'
import { formatClock } from '../../composables/formatCreated'
import LibraryPicker from '../editor/LibraryPicker.vue'
import LoraAddDialog from '../../views/ace-music/LoraAddDialog.vue'
import { ERROR, FIELD, FILL, HINT, SECOND, WARN } from './windowButtons'
import WindowShell from './WindowShell.vue'

/**
 * «Settings from a file»: what the file says of the song, what it names that did not travel with it (each can be stood in
 * for by a song or a LoRA of this computer), and the form filled with it. All of the file is shown as plain text.
 */
const { t } = useI18n()
const router = useRouter()
const store = useRecipeStore()
const features = useFeaturesStore()
const loras = useAceMusicLorasStore()

const recipe = computed(() => store.recipe)
const engineName = computed(() => (recipe.value ? ENGINE_SHORT[recipe.value.engine] : ''))
const feature = computed(() => (recipe.value ? MODEL_FEATURE[recipe.value.engine] : null))
const missing = computed(() => !!feature.value && !features.has(feature.value))
const rows = computed(() => {
  const r = recipe.value
  if (!r) return []
  const lines = sungLines(r.lyrics)
  return [
    { label: t('recipe.song'), value: r.title || t('recipe.untitled') },
    { label: t('recipe.engine'), value: missing.value ? t('recipe.notInstalled', { engine: engineName.value }) : engineName.value },
    { label: t('recipe.style'), value: recipeStyle(r) || t('recipe.none') },
    { label: t('recipe.text'), value: lines ? t('recipe.lines', { n: lines }, lines) : t('recipe.none') },
    ...(r.notes?.given ? [{ label: t('recipe.withNotes'), value: t('recipe.notesGiven') }] : []),
    { label: t('recipe.lengthSeed'), value: [r.duration ? formatClock(r.duration) : '', r.seed != null ? t('recipe.seed', { seed: r.seed }) : ''].filter(Boolean).join(', ') || t('recipe.none') },
  ]
})
/** What of the file can be stood in for here; the rest is only told. */
const refs = computed(() => (recipe.value?.references ?? []).map((ref, i) => ({ ref, i })).filter(({ ref }) => isSongRef(ref.kind) || isLoraRef(ref.kind)))
const told = computed(() => (recipe.value?.references ?? []).filter((x) => x.kind === 'retake' || x.kind === 'audio'))
const skipped = computed(() => refs.value.some(({ i }) => !store.picks[i]))
const singing = computed(() => refs.value.some(({ ref }) => ref.kind === 'singer' || isLoraRef(ref.kind)))
const pickOf = (i: number): string => { const p = store.picks[i]; return p?.song ? p.song.title || t('recipe.untitled') : p?.lora?.name ?? '' }
const subOf = (ref: RecipeRef): string => (ref.title ? t(isLoraRef(ref.kind) ? 'recipe.loraWas' : 'recipe.from', { title: ref.title }) : '')

// ---- choosing ----
const songFor = ref<number | null>(null)
const addFor = ref<{ i: number; kind: LoraRefKind } | null>(null)
function onSong(p: { sourceUrl: string }): void {
  const id = Number(/\/tracks\/(\d+)/.exec(p.sourceUrl)?.[1])
  if (songFor.value != null && id) void store.pickSong(songFor.value, id)
  songFor.value = null
}
const lorasFor = (kind: LoraRefKind): AmLora[] => loras.listFor(LORA_KIND[kind])
function onLora(i: number, path: string): void {
  const l = loras.byPath(path)
  if (l) store.pickLora(i, l)
  else store.dropPick(i)
}
const continuable = computed(() => store.songs.filter((x) => songFits('continue', x)))
function onContinue(i: number, id: string): void {
  if (id) void store.pickSong(i, Number(id))
  else store.dropPick(i)
}

const input = ref<HTMLInputElement | null>(null)
function onFile(e: Event): void {
  const el = e.target as HTMLInputElement
  const file = el.files?.[0]
  el.value = ''
  if (file) void store.openFile(file)
}
function fill(): void {
  const engine = store.fill()
  if (!engine) return
  try { localStorage.setItem('remiqora_create_engine', engine) } catch { /* private window */ }
  // the focus goes to the form that was filled, as after "Repeat with these settings"
  void router.push({ name: 'create', query: { engine } }).then(() => nextTick()).then(() => { document.getElementById(`create-panel-${engine}`)?.focus({ preventScroll: true }) })
}
function install(): void {
  const id = feature.value
  store.close()
  if (id && features.canInstall(id)) void features.install(id)
  else void router.push({ name: 'models' })
}
const view = computed(() => (store.reading ? 'reading' : store.problem ?? 'recipe'))
const problemText = computed(() => {
  switch (store.problem) {
    case 'newer': return t('recipe.newer')
    case 'engine': return t('recipe.engineUnknown')
    case 'damaged': return t('recipe.damaged')
    case 'failed': return t('recipe.failed')
    default: return t('recipe.notRecipe')
  }
})
</script>

<template>
  <WindowShell v-if="store.open" :title="t('recipe.title')" :view="view" @close="store.close()">
    <p v-if="store.reading" class="flex items-center gap-3 py-4 text-[13.5px] text-text" role="status">
      <span class="h-4 w-4 shrink-0 animate-spin rounded-full border-2 border-accent1 border-t-transparent motion-reduce:animate-none" aria-hidden="true"></span>{{ t('recipe.reading') }}
    </p>
    <div v-else-if="store.problem" :class="ERROR" role="alert">
      <p>{{ problemText }}</p>
      <p v-if="store.problem === 'notRecipe'" class="mt-1">{{ t('recipe.notRecipeSub') }}</p>
      <details v-if="store.problem === 'damaged' && store.said" class="mt-1 text-text-dim"><summary class="cursor-pointer">{{ t('recipe.said') }}</summary><p class="mt-1 break-words">{{ store.said }}</p></details>
    </div>
    <template v-else-if="recipe">
      <dl class="grid grid-cols-[minmax(0,8rem)_minmax(0,1fr)] gap-x-4 gap-y-1.5 text-[13.5px]">
        <template v-for="r in rows" :key="r.label"><dt class="text-text-dim">{{ r.label }}</dt><dd class="line-clamp-3 break-words text-text" :title="r.value">{{ r.value }}</dd></template>
      </dl>
      <p v-if="missing" :class="WARN">{{ t('recipe.needEngine', { engine: engineName }) }}</p>
      <p v-else :class="HINT">{{ t('recipe.lead') }}</p>

      <section v-if="refs.length" class="space-y-3 border-t border-border pt-4">
        <h3 class="text-[13.5px] font-semibold text-text">{{ t('recipe.refs') }} <span class="font-normal text-text-dim">{{ t('recipe.refsSub') }}</span></h3>
        <div v-for="{ ref: r, i } in refs" :key="i" class="space-y-1.5">
          <p class="text-[13.5px] text-text">{{ t(`recipe.kinds.${r.kind}`) }} <span class="break-words text-text-dim">{{ subOf(r) }}</span></p>
          <!-- a LoRA: one of the list, or a new file -->
          <div v-if="isLoraRef(r.kind)" class="flex flex-wrap items-center gap-2">
            <select v-if="lorasFor(r.kind).length" :value="store.picks[i]?.lora?.path ?? ''" :class="[FIELD, '!w-auto min-w-0 flex-1']" :aria-label="t(`recipe.kinds.${r.kind}`)" @change="onLora(i, ($event.target as HTMLSelectElement).value)">
              <option value="">{{ t('loraFiles.none') }}</option>
              <option v-for="l in lorasFor(r.kind)" :key="l.path" :value="l.path">{{ l.name }}</option>
            </select>
            <button type="button" :class="SECOND" @click="addFor = { i, kind: r.kind }">{{ t('recipe.addFile') }}</button>
          </div>
          <!-- a song to go on with: only the ones that can be -->
          <template v-else-if="r.kind === 'continue'">
            <select v-if="continuable.length" :value="store.picks[i]?.song?.id ?? ''" :class="FIELD" :aria-label="t('recipe.kinds.continue')" @change="onContinue(i, ($event.target as HTMLSelectElement).value)">
              <option value="">{{ t('recipe.pickSong') }}</option>
              <option v-for="x in continuable" :key="x.id" :value="x.id">{{ x.title || t('recipe.untitled') }}</option>
            </select>
            <p v-else :class="HINT">{{ t('recipe.noContinue') }}</p>
          </template>
          <div v-else class="flex flex-wrap items-center gap-2">
            <p v-if="store.picks[i]" class="min-w-0 flex-1 break-words text-[13px] text-text">{{ t('recipe.chosen', { title: pickOf(i) }) }}</p>
            <button type="button" :class="SECOND" @click="songFor = i">{{ t(store.picks[i] ? 'recipe.change' : 'recipe.pickSong') }}</button>
            <button v-if="store.picks[i]" type="button" :class="SECOND" @click="store.dropPick(i)">{{ t('recipe.drop') }}</button>
          </div>
          <p v-if="r.kind === 'singer' && store.picks[i] && !store.picks[i]?.voice" :class="HINT">{{ t('recipe.prepare') }}</p>
        </div>
        <p v-if="skipped" :class="HINT">{{ t(singing ? 'recipe.skip' : 'recipe.skipOther') }}</p>
      </section>
      <p v-for="(r, i) in told" :key="`told-${i}`" class="break-words" :class="HINT">{{ t(`recipe.${r.kind}`, { title: r.title || t('recipe.untitled') }) }}</p>
      <p v-if="recipe.ignored.length" class="break-words" :class="WARN">{{ t('recipe.ignored', { list: recipe.ignored.join(', ') }) }}</p>
    </template>
    <input ref="input" type="file" accept=".json,application/json" class="hidden" tabindex="-1" aria-hidden="true" @change="onFile" />

    <template #foot>
      <template v-if="recipe && !store.reading">
        <button type="button" :class="SECOND" @click="store.close()">{{ t('recipe.cancel') }}</button>
        <button type="button" :class="missing ? SECOND : FILL" @click="fill">{{ t('recipe.fill') }}</button>
        <button v-if="missing && feature" type="button" :class="FILL" @click="install">{{ t('recipe.install', { engine: engineName, size: t(`notInstalled.${feature}.size`) }) }}</button>
      </template>
      <template v-else>
        <button type="button" :class="SECOND" @click="store.close()">{{ t('recipe.close') }}</button>
        <button v-if="store.problem && store.problem !== 'newer'" type="button" :class="FILL" @click="input?.click()">{{ t('recipe.other') }}</button>
      </template>
    </template>
    <template #over>
      <LibraryPicker v-if="songFor != null" mode="pick" @pick="onSong" @close="songFor = null" />
      <LoraAddDialog v-if="addFor" :for="LORA_KIND[addFor.kind]" @added="(l) => { if (addFor) store.pickLora(addFor.i, l) }" @close="addFor = null" />
    </template>
  </WindowShell>
</template>
