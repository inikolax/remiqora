<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRecipeStore } from '../../stores/recipe'

/**
 * A song's settings file dropped on the form column opens the window that reads it. It watches its parent element and
 * takes only a file that can be one: the forms have drop places of their own for songs and MIDI.
 */
const { t } = useI18n()
const store = useRecipeStore()
const mark = ref<HTMLElement | null>(null)
const over = ref(false)
let host: HTMLElement | null = null

/** A browser names only the type while a file is dragged: .json comes as application/json, or as nothing. */
function mayBe(e: DragEvent): boolean {
  const items = [...(e.dataTransfer?.items ?? [])].filter((x) => x.kind === 'file')
  return items.length === 1 && ['', 'application/json'].includes(items[0].type)
}
function onOver(e: DragEvent): void {
  over.value = !e.defaultPrevented && mayBe(e)
  if (over.value) e.preventDefault()
}
function onLeave(e: DragEvent): void {
  if (!host?.contains(e.relatedTarget as Node | null)) over.value = false
}
function onDrop(e: DragEvent): void {
  over.value = false
  const file = e.dataTransfer?.files[0]
  if (e.defaultPrevented || !file || !mayBe(e)) return
  e.preventDefault()
  void store.openFile(file)
}
onMounted(() => {
  host = mark.value?.parentElement ?? null
  host?.addEventListener('dragover', onOver)
  host?.addEventListener('dragleave', onLeave)
  host?.addEventListener('drop', onDrop)
})
onBeforeUnmount(() => {
  host?.removeEventListener('dragover', onOver)
  host?.removeEventListener('dragleave', onLeave)
  host?.removeEventListener('drop', onDrop)
})
</script>

<template>
  <!-- out of the column's flow; the pointer passes through it to the form -->
  <div ref="mark" class="pointer-events-none absolute inset-0 z-30 !m-0">
    <div v-if="over" class="flex h-full flex-col items-center justify-center gap-1 rounded-xl border-2 border-dashed border-accent1 bg-bg/90 p-4 text-center">
      <p class="text-base font-semibold text-text">{{ t('recipe.dropTitle') }}</p>
      <p class="text-[13px] text-text-dim">{{ t('recipe.dropSub') }}</p>
    </div>
  </div>
</template>
