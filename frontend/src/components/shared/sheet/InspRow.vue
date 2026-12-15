<script setup lang="ts">
import { useI18n } from 'vue-i18n'

/**
 * One row of the inspector (40 px): the plain name at the start, the control at the end. The engine's own name is
 * the name's tooltip only. A changed value has a dot before the name and "was N" after it; "was N" is the row's
 * reset (a click puts the default back). `note`: the value in other units, dim after the name. The `under` slot: a
 * quiet line under the row (a hint or a warning).
 */
defineProps<{ label: string; title?: string; for?: string; changed?: boolean; was?: string; note?: string; disabled?: boolean }>()
const emit = defineEmits<{ reset: [] }>()
const { t } = useI18n()
/** A switch's row: its name flips it too, as a label would (a switch is a button, which a <label for> does not
 *  reach in every browser); the switch keeps its own name for screen readers, so the name is not one for them. */
function flip(e: MouseEvent): void {
  const sw = (e.currentTarget as HTMLElement).closest('.insp-row')?.querySelector<HTMLButtonElement>('[role="switch"]')
  if (sw && !sw.disabled) sw.click()
}
</script>

<template>
  <div class="insp-row">
    <div class="flex min-h-10 items-center justify-between gap-3">
      <span class="relative flex min-w-0 items-center gap-2 text-[13.5px]" :class="disabled ? 'text-text-dim' : 'text-text/85'">
        <span v-if="changed" class="absolute -start-3.5 h-1.5 w-1.5 rounded-full bg-accent2" aria-hidden="true"></span>
        <label v-if="$props.for" :for="$props.for" class="truncate" :title="title ?? label">{{ label }}</label>
        <span v-else class="insp-name truncate" :title="title ?? label" @click="flip">{{ label }}</span>
        <span v-if="note" class="shrink-0 text-xs tabular-nums text-text-dim">{{ note }}</span>
        <span v-if="changed" class="sr-only">{{ t('params.changed') }}</span>
        <button
          v-if="changed && was != null" type="button"
          class="shrink-0 rounded text-xs text-text-dim/80 hover:text-text focus-visible:outline-2 focus-visible:outline-accent1"
          :title="t('params.reset')" :aria-label="t('params.resetOne', { name: label })" @click="emit('reset')"
        >{{ t('sheet.was', { v: was }) }}</button>
      </span>
      <slot />
    </div>
    <slot name="under" />
  </div>
</template>
