<script setup lang="ts">
// A clip's menu in the Editor: right-click on a clip, its "⋯" button, or Shift+F10 on the focused clip. It draws a
// list of entries it is given (EditorPage builds them for the clip), so other kinds of clips and later features add
// entries without touching this file. Arrow keys move between entries, Escape or a click outside closes it.
import { nextTick, ref, watch } from 'vue'
import ScorePopover from '../score/ScorePopover.vue'
import '../score/score.css'

/** One entry of the menu. */
export type ClipMenuEntry =
  /** A command; `checked` makes it an on/off one. */
  | { kind: 'action'; id: string; label: string; hint?: string; keys?: string; disabled?: boolean; danger?: boolean; checked?: boolean }
  | { kind: 'separator' }
  /** A heading that unfolds its own entries under it (one level). */
  | { kind: 'group'; id: string; label: string; hint?: string; disabled?: boolean; entries: ClipMenuEntry[] }
  /** A choice of one of a few values, side by side. */
  | { kind: 'choice'; id: string; label: string; value: string; options: { value: string; label: string }[] }
  /** A tick box. */
  | { kind: 'check'; id: string; label: string; value: boolean }
  /** A quiet line of text (a reason something is not offered). */
  | { kind: 'note'; text: string }

const props = defineProps<{
  open: boolean
  /** The "⋯" button or the clip it opened from, or the pointer for a right-click. */
  anchor: HTMLElement | null
  at?: { x: number; y: number } | null
  label: string
  entries: ClipMenuEntry[]
}>()
const emit = defineEmits<{
  close: []
  pick: [id: string]
  change: [id: string, value: string | boolean]
}>()

const root = ref<HTMLElement | null>(null)
const pop = ref<InstanceType<typeof ScorePopover> | null>(null)
/** The groups unfolded now. */
const unfolded = ref<Set<string>>(new Set())
watch(() => props.open, (o) => { if (!o) unfolded.value = new Set() })

function toggleGroup(id: string): void {
  const next = new Set(unfolded.value)
  if (next.has(id)) next.delete(id)
  else next.add(id)
  unfolded.value = next
  // the card grows: keep it on screen
  void nextTick(() => pop.value?.place())
}

/** Up and down through the entries that take the focus; Home and End to the ends. */
function onKey(e: KeyboardEvent): void {
  if (!['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(e.key)) return
  const items = [...(root.value?.querySelectorAll<HTMLElement>('[data-mi]:not([disabled])') ?? [])]
  if (!items.length) return
  e.preventDefault()
  const i = items.indexOf(document.activeElement as HTMLElement)
  const n = items.length
  const j = e.key === 'Home' ? 0 : e.key === 'End' ? n - 1 : e.key === 'ArrowDown' ? (i + 1) % n : (i - 1 + n) % n
  items[j].focus()
}
</script>

<template>
  <ScorePopover ref="pop" :open="open" :anchor="anchor" :at="at" :label="label" :width="300" @close="emit('close')">
    <div ref="root" class="se-menu cm" role="menu" :aria-label="label" @keydown="onKey">
      <template v-for="(e, i) in entries" :key="e.kind === 'separator' ? `sep${i}` : e.kind === 'note' ? `note${i}` : e.id">
        <div v-if="e.kind === 'separator'" class="hr" role="separator"></div>
        <p v-else-if="e.kind === 'note'" class="cm-note">{{ e.text }}</p>
        <button
          v-else-if="e.kind === 'action'" type="button" data-mi class="it"
          :role="e.checked !== undefined ? 'menuitemcheckbox' : 'menuitem'" :aria-checked="e.checked !== undefined ? e.checked : undefined"
          :disabled="e.disabled" :class="{ danger: e.danger }" @click="emit('pick', e.id)"
        >
          <span class="cm-tick" aria-hidden="true">{{ e.checked ? '✓' : '' }}</span>
          <span class="min-w-0 flex-1"><b>{{ e.label }}</b><small v-if="e.hint">{{ e.hint }}</small></span>
          <kbd v-if="e.keys" class="cm-keys">{{ e.keys }}</kbd>
        </button>
        <template v-else-if="e.kind === 'group'">
          <button
            type="button" data-mi class="it" role="menuitem" aria-haspopup="true" :aria-expanded="unfolded.has(e.id)" :disabled="e.disabled"
            @click="toggleGroup(e.id)" @keydown.right.prevent="!unfolded.has(e.id) && toggleGroup(e.id)" @keydown.left.prevent="unfolded.has(e.id) && toggleGroup(e.id)"
          >
            <span class="cm-tick" aria-hidden="true">{{ unfolded.has(e.id) ? '▾' : '▸' }}</span>
            <span class="min-w-0 flex-1"><b>{{ e.label }}</b><small v-if="e.hint">{{ e.hint }}</small></span>
          </button>
          <div v-if="unfolded.has(e.id)" class="cm-sub" role="group" :aria-label="e.label">
            <template v-for="(s, k) in e.entries" :key="s.kind === 'separator' ? `s${k}` : s.kind === 'note' ? `n${k}` : s.id">
              <div v-if="s.kind === 'separator'" class="hr" role="separator"></div>
              <p v-else-if="s.kind === 'note'" class="cm-note">{{ s.text }}</p>
              <button
                v-else-if="s.kind === 'action'" type="button" data-mi class="it" role="menuitem" :disabled="s.disabled"
                @click="emit('pick', s.id)"
              >
                <span class="cm-tick" aria-hidden="true"></span>
                <span class="min-w-0 flex-1"><b>{{ s.label }}</b><small v-if="s.hint">{{ s.hint }}</small></span>
              </button>
              <div v-else-if="s.kind === 'choice'" class="cm-choice" role="radiogroup" :aria-label="s.label">
                <button
                  v-for="o in s.options" :key="o.value" type="button" data-mi role="radio" :aria-checked="s.value === o.value"
                  :class="{ on: s.value === o.value }" @click="emit('change', s.id, o.value)"
                >{{ o.label }}</button>
              </div>
              <label v-else-if="s.kind === 'check'" class="cm-check">
                <input type="checkbox" data-mi :checked="s.value" class="accent-accent1" @change="emit('change', s.id, ($event.target as HTMLInputElement).checked)" />
                {{ s.label }}
              </label>
            </template>
          </div>
        </template>
      </template>
    </div>
  </ScorePopover>
</template>

<style scoped>
.cm .it{align-items:center;gap:8px;padding:7px 9px}
.cm .it b{font-weight:500}
.cm .it.danger b{color:#fca5a5}
.cm-tick{width:12px;flex:none;text-align:center;font-size:11px;color:var(--color-accent1)}
.cm-keys{flex:none;font:inherit;font-size:11px;color:var(--color-text-dim)}
.cm-sub{display:flex;flex-direction:column;gap:4px;margin:0 0 4px 20px;padding-left:6px;border-left:1px solid #33333f}
.cm-choice{display:flex;gap:2px;padding:2px 9px}
.cm-choice button{flex:1;height:26px;border-radius:7px;border:1px solid var(--color-border);font-size:11.5px;color:var(--color-text-dim)}
.cm-choice button.on{border-color:var(--color-accent1);color:var(--color-text);background:rgba(255,255,255,.05)}
.cm-choice button:focus-visible{outline:1px solid var(--color-accent1)}
.cm-check{display:flex;align-items:center;gap:8px;padding:4px 9px;font-size:12px;color:var(--color-text)}
.cm-note{margin:0;padding:4px 9px;font-size:11px;line-height:1.4;color:var(--color-text-dim)}
</style>
