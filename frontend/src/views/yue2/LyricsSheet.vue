<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import type { Directive } from 'vue'
import { useI18n } from 'vue-i18n'
import { sectionTypeFromTag } from '../../audio/score'
import type { SectionType } from '../../audio/score'
import { SECTION_COLORS, SECTION_TAGS } from '../../components/score/scoreUi'
import ChevronIcon from '../../components/shared/icons/ChevronIcon.vue'

/**
 * The words of a song as a sheet that takes the height the form has left.
 * "Blocks": every section is a block with its name in the app's language, so the words need no brackets and no
 * English tags; the blocks are the same text, `[Verse]` lines and all, split at the tags and joined back on every
 * edit. "Text": the same text in one field, for those used to typing the tags.
 * An instrumental's structure is the same sheet with blocks that have a name only.
 */
const props = defineProps<{
  modelValue: string
  /** Blocks, or the text as it is: the form's choice (its switch sits by the field's label). */
  view: 'blocks' | 'text'
  /** The id of the field a label points at and a failed check focuses: the text field, or the first block's. */
  inputId: string
  instrumental?: boolean
  /** The text field's placeholder (a whole example with tags). */
  placeholder?: string
  flash?: boolean
  describedby?: string
  /** The line being edited in the Notes workspace's "By words" view: it is lit here. */
  line?: { text: string; nth: number } | null
  /** Tags carry more than the section's name (ACE Music: "[Chorus - Full Band, layered vocals]", "[Final Chorus]"):
   *  a block shows the name as written when it is not a plain section tag, and the " - …" note after it; choosing
   *  another section keeps the note. */
  annotated?: boolean
}>()
const emit = defineEmits<{ 'update:modelValue': [text: string] }>()
const { t } = useI18n()

// ---- the text as blocks ----
type Block = { id: number; /** what stands in the brackets ("Verse", "Verse 2", "Guitar solo"); null: words before any tag */ tag: string | null; text: string }
let nextId = 1
const TAG_LINE = /^\s*\[([^\]\n]+)\]\s*$/
const HAS_TAG_LINE = /^\s*\[[^\]\n]+\]\s*$/m
/** Blank lines around a block's words belong to the joining, not to the block. */
const trimBlank = (s: string): string => s.replace(/^(\s*\n)+/, '').replace(/\s+$/, '')

function parse(text: string): Block[] {
  const out: Block[] = []
  let cur: Block | null = null
  let lines: string[] = []
  const flush = (): void => {
    const body = trimBlank(lines.join('\n'))
    if (cur) out.push({ ...cur, text: body })
    else if (body) out.push({ id: nextId++, tag: null, text: body })
    lines = []
  }
  for (const line of text.replace(/\r\n?/g, '\n').split('\n')) {
    const m = TAG_LINE.exec(line)
    if (!m) { lines.push(line); continue }
    flush()
    cur = { id: nextId++, tag: m[1].trim(), text: '' }
  }
  flush()
  return out
}
/** The text the blocks stand for: a tag line, the words, a blank line between sections (a structure has none). */
function serialize(list: Block[]): string {
  return list
    .map((b) => [b.tag != null ? `[${b.tag}]` : '', trimBlank(b.text)].filter((s) => s !== '').join('\n'))
    .filter((s) => s !== '')
    .join(props.instrumental ? '\n' : '\n\n')
}

const blocks = ref<Block[]>([])
/** What this sheet last sent up: a different value is someone else's change (an idea, a preset, a reuse, an undo). */
let sent = props.modelValue
function load(text: string): void {
  const list = parse(text)
  // a song starts with a block to type into; an empty structure is a choice (the model picks the form)
  if (!list.length && !props.instrumental) list.push({ id: nextId++, tag: null, text: '' })
  blocks.value = list
}
load(props.modelValue)
watch(() => [props.modelValue, props.instrumental] as const, ([text]) => {
  if (text === sent && blocks.value.length) return
  sent = text
  load(text)
})
watch(() => props.view, (v) => { if (v === 'blocks') load(props.modelValue) })
function commit(): void {
  sent = serialize(blocks.value)
  emit('update:modelValue', sent)
}

/** A new song: one block with no name and no words yet. It is shown as the empty sheet itself, a place to type. */
const blank = computed(() => blocks.value.length === 1 && blocks.value[0].tag == null && !blocks.value[0].text)

// ---- a block's name and colour ----
const VOCAL_TYPES: SectionType[] = ['intro', 'verse', 'pre-chorus', 'chorus', 'bridge', 'interlude', 'outro']
// the tags the instrumental adapter knows
const STRUCTURE_TYPES: SectionType[] = ['intro', 'verse', 'pre-chorus', 'chorus', 'bridge', 'outro']
const types = computed(() => (props.instrumental ? STRUCTURE_TYPES : VOCAL_TYPES))
const typeOf = (b: Block): SectionType | null => (b.tag ? sectionTypeFromTag(b.tag) : null)
const tagFor = (ty: SectionType): string => (props.instrumental ? SECTION_TAGS[ty].toLowerCase() : SECTION_TAGS[ty])
const colorOf = (b: Block): string => { const ty = typeOf(b); return ty ? SECTION_COLORS[ty][1] : 'var(--color-text-dim)' }
/** A tag as its name and its note: "Chorus - Full Band" is "Chorus" and "Full Band" (only for an `annotated` sheet). */
function splitTag(tag: string): { head: string; note: string } {
  const m = props.annotated ? /^(.*?)\s+[-–—]\s+(.+)$/.exec(tag) : null
  return m ? { head: m[1].trim(), note: m[2].trim() } : { head: tag, note: '' }
}
/** The notes after the blocks' names ("Full Band, layered vocals"), or ''. */
const notes = computed(() => blocks.value.map((b) => (b.tag != null ? splitTag(b.tag).note : '')))
/** "Verse 2" (numbered only when the type comes more than once), the user's own tag, or "No section". */
const labels = computed(() => {
  /** An annotated sheet keeps a name that is more than the plain tag ("Final Chorus", "Instrumental Break"): it is
   *  shown as written and is not counted in the numbering of the plain ones. */
  const ownName = (b: Block, ty: SectionType): string | null => {
    if (!props.annotated || b.tag == null) return null
    const head = splitTag(b.tag).head
    return head.replace(/\s*\d+$/, '').toLowerCase() !== SECTION_TAGS[ty].toLowerCase() ? head : null
  }
  const total = new Map<SectionType, number>()
  for (const b of blocks.value) { const ty = typeOf(b); if (ty && ownName(b, ty) == null) total.set(ty, (total.get(ty) ?? 0) + 1) }
  const seen = new Map<SectionType, number>()
  return blocks.value.map((b) => {
    const ty = typeOf(b)
    if (!ty) return b.tag != null ? splitTag(b.tag).head : t('yueGen.sheet.noSection')
    const own = ownName(b, ty)
    if (own != null) return own
    const n = (seen.get(ty) ?? 0) + 1
    seen.set(ty, n)
    const name = t(`score.sectionTypes.${ty}`)
    return (total.get(ty) ?? 0) > 1 ? `${name} ${n}` : name
  })
})
function setType(b: Block, e: Event): void {
  const ty = (e.target as HTMLSelectElement).value as SectionType | ''
  if (!ty) return
  const note = b.tag != null ? splitTag(b.tag).note : ''
  b.tag = tagFor(ty) + (note ? ` - ${note}` : '')
  commit()
}

// ---- editing ----
const listEl = ref<HTMLElement | null>(null)
const textEl = ref<HTMLTextAreaElement | null>(null)
const areaOf = (id: number): HTMLTextAreaElement | null => listEl.value?.querySelector<HTMLTextAreaElement>(`[data-block="${id}"] textarea`) ?? null
function focusBlock(id: number, caret?: number): void {
  void nextTick(() => {
    const el = areaOf(id)
    if (el) { el.focus(); const at = caret ?? el.value.length; el.setSelectionRange(at, at) }
    else listEl.value?.querySelector<HTMLElement>(`[data-block="${id}"] select`)?.focus()
    listEl.value?.querySelector<HTMLElement>(`[data-block="${id}"]`)?.scrollIntoView({ block: 'nearest' })
  })
}
function onInput(b: Block, e: Event): void {
  b.text = (e.target as HTMLTextAreaElement).value
  commit()
  // a tag typed or pasted into the words starts a section: a whole song pasted into one block falls into its blocks
  if (HAS_TAG_LINE.test(b.text)) splitSoon(b.id)
}
/**
 * The split waits for the input in progress to land: input that arrives faster than the page redraws (text typed by a
 * tool, an IME, a slow machine) still goes into the field of the block it was typed in. Splitting at once replaced
 * that block while its field stayed on the page, and every later keystroke split the stale field again: the words
 * before the tag were copied into a new block per keystroke. Until the split the text already reads right: the tag
 * line inside the block's words is the same text once joined.
 */
let splitTimer: ReturnType<typeof setTimeout> | null = null
function splitSoon(id: number): void {
  if (splitTimer) clearTimeout(splitTimer)
  splitTimer = setTimeout(() => { splitTimer = null; split(id) }, 0)
}
function split(id: number): void {
  // the text view took over meanwhile: its field is the text now
  if (props.view !== 'blocks') return
  const i = blocks.value.findIndex((x) => x.id === id)
  const b = blocks.value[i]
  if (!b || !HAS_TAG_LINE.test(b.text)) return
  const head = b.tag != null ? `[${b.tag}]\n` : ''
  const whole = head + b.text
  const made = parse(whole)
  if (!made.length) return
  // where the caret was, in the block it is in now: the block of the last tag line at or above it
  const el = areaOf(id)
  const caret = head.length + (el && document.activeElement === el ? el.selectionStart : b.text.length)
  const lines = whole.replace(/\r\n?/g, '\n').split('\n')
  let at = 0
  let caretLine = 0
  let caretCol = 0
  for (let n = 0; n < lines.length; n++) {
    if (caret <= at + lines[n].length) { caretLine = n; caretCol = caret - at; break }
    at += lines[n].length + 1
    caretLine = n
    caretCol = lines[n].length
  }
  let tagLine = -1
  let tags = 0
  for (let n = 0; n <= caretLine; n++) if (TAG_LINE.test(lines[n])) { tagLine = n; tags++ }
  const k = Math.min(made.length - 1, Math.max(0, tags - 1 + (made[0].tag == null ? 1 : 0)))
  // the caret's offset in its block's words: the leading blank lines are not part of them (trimBlank)
  let offset = 0
  if (tagLine !== caretLine) {
    let from = tagLine + 1
    while (from < caretLine && !lines[from].trim()) from++
    for (let n = from; n < caretLine; n++) offset += lines[n].length + 1
    offset += caretCol
  }
  // the caret after the last words, past a line break typed there: the break stays (parse trims it), so the next
  // keystrokes start the new line they were typed on
  const tail = /\n\s*$/.exec(whole)?.[0] ?? ''
  if (k === made.length - 1 && made[k].text && tail && caret >= whole.length - tail.length) {
    made[k].text += tail
    offset = made[k].text.length
  }
  blocks.value.splice(i, 1, ...made)
  commit()
  focusBlock(made[k].id, Math.min(offset, made[k].text.length))
}
function move(i: number, by: -1 | 1): void {
  const j = i + by
  if (j < 0 || j >= blocks.value.length) return
  const list = blocks.value
  ;[list[i], list[j]] = [list[j], list[i]]
  commit()
}
/** Deleting a block with words takes two clicks on the same ✕ (as a preset's): the first arms it for a few seconds. */
const armed = ref<number | null>(null)
let disarmTimer: ReturnType<typeof setTimeout> | null = null
function disarm(): void {
  if (disarmTimer) clearTimeout(disarmTimer)
  disarmTimer = null
  armed.value = null
}
function remove(b: Block): void {
  if (b.text.trim() && armed.value !== b.id) {
    disarm()
    armed.value = b.id
    disarmTimer = setTimeout(() => { armed.value = null }, 4000)
    return
  }
  disarm()
  const i = blocks.value.indexOf(b)
  blocks.value.splice(i, 1)
  if (!blocks.value.length && !props.instrumental) blocks.value.push({ id: nextId++, tag: null, text: '' })
  commit()
  const next = blocks.value[Math.min(i, blocks.value.length - 1)]
  if (next) focusBlock(next.id)
}

/** "+ Verse": a new section at the end. In the text it is the tag on a line of its own. */
function addSection(ty: SectionType): void {
  const tag = tagFor(ty)
  if (props.view === 'text') {
    const text = props.modelValue.replace(/\s+$/, '')
    sent = `${text}${text ? (props.instrumental ? '\n' : '\n\n') : ''}[${tag}]\n`
    emit('update:modelValue', sent)
    void nextTick(() => {
      const el = textEl.value
      if (!el) return
      el.focus()
      el.setSelectionRange(el.value.length, el.value.length)
      el.scrollTop = el.scrollHeight
    })
    return
  }
  // words typed before any section get the name instead of an empty block after them
  const only = blocks.value.length === 1 && blocks.value[0].tag == null ? blocks.value[0] : null
  const b = only ?? { id: nextId++, tag, text: '' }
  if (only) only.tag = tag
  else blocks.value.push(b)
  commit()
  focusBlock(b.id)
}
const ADD_TYPES = computed<SectionType[]>(() => (props.instrumental ? STRUCTURE_TYPES : ['verse', 'chorus', 'bridge', 'outro']))

// ---- a block's field is as tall as its words ----
function fit(el: HTMLTextAreaElement): void {
  // a hidden form (another engine's tab is shown) has no sizes: the resize below fits it once it shows
  if (!el.offsetParent) return
  // the empty sheet's field fills the sheet (its class): no height of its own
  if (el.dataset.fill != null) { el.style.height = ''; return }
  el.style.height = 'auto'
  el.style.height = `${el.scrollHeight}px`
}
const vFit: Directive<HTMLTextAreaElement> = { mounted: fit, updated: fit }
function fitAll(): void {
  listEl.value?.querySelectorAll('textarea').forEach((el) => fit(el))
}

// ---- the line being edited in the workspace's "By words" view, lit here ----
// A textarea cannot colour a line, so a band is laid over it: a hidden copy of the field with the same width and
// font says where the line starts and how tall it is once wrapped.
const norm = (x: string): string => x.replace(/\s+/g, ' ').trim().toLocaleLowerCase()
/** Where the wanted line is: the block (null: the text field) and the line's index in its field. */
const lit = computed<{ id: number | null; index: number } | null>(() => {
  const want = props.line
  if (!want) return null
  const text = norm(want.text)
  let seen = 0
  let first: { id: number | null; index: number } | null = null
  const fields: { id: number | null; lines: string[] }[] = props.view === 'text'
    ? [{ id: null, lines: props.modelValue.split('\n') }]
    : blocks.value.map((b) => ({ id: b.id, lines: b.text.split('\n') }))
  for (const f of fields) {
    for (let i = 0; i < f.lines.length; i++) {
      if (norm(f.lines[i]) !== text) continue
      first ??= { id: f.id, index: i }
      if (seen++ === want.nth) return { id: f.id, index: i }
    }
  }
  return first
})
const band = ref<{ id: number | null; top: number; height: number } | null>(null)
let mirror: HTMLDivElement | null = null
function measureLine(el: HTMLTextAreaElement, index: number): { top: number; height: number } {
  if (!mirror) {
    mirror = document.createElement('div')
    mirror.setAttribute('aria-hidden', 'true')
    document.body.appendChild(mirror)
  }
  const cs = getComputedStyle(el)
  Object.assign(mirror.style, {
    position: 'absolute', visibility: 'hidden', top: '0', left: '-9999px', overflow: 'hidden',
    whiteSpace: 'pre-wrap', overflowWrap: 'break-word', boxSizing: cs.boxSizing,
    width: `${el.clientWidth}px`, padding: cs.padding, border: '0', font: cs.font, lineHeight: cs.lineHeight, letterSpacing: cs.letterSpacing, tabSize: cs.tabSize,
  })
  const lines = el.value.split('\n')
  mirror.textContent = ''
  mirror.append(document.createTextNode(lines.slice(0, index).join('\n') + (index ? '\n' : '')))
  const span = document.createElement('span')
  span.textContent = lines[index] || '​'
  mirror.append(span)
  return { top: span.offsetTop, height: span.offsetHeight }
}
function placeBand(scrollTo = false): void {
  const at = lit.value
  const el = at ? (at.id == null ? textEl.value : areaOf(at.id)) : null
  if (!at || !el || !el.offsetParent) { band.value = null; return }
  const m = measureLine(el, at.index)
  if (at.id == null) {
    // the text field scrolls itself: to the line, unless it is being typed in
    if (scrollTo && document.activeElement !== el && (m.top < el.scrollTop || m.top + m.height > el.scrollTop + el.clientHeight)) {
      el.scrollTop = Math.max(0, m.top - el.clientHeight / 3)
    }
    const top = m.top - el.scrollTop
    band.value = top + m.height <= 0 || top >= el.clientHeight ? null : { id: null, top: Math.max(0, top), height: Math.min(m.height, el.clientHeight - Math.max(0, top)) }
    return
  }
  band.value = { id: at.id, top: m.top, height: m.height }
  const list = listEl.value
  if (scrollTo && list && !list.contains(document.activeElement)) {
    const y = el.getBoundingClientRect().top - list.getBoundingClientRect().top + list.scrollTop + m.top
    if (y < list.scrollTop || y + m.height > list.scrollTop + list.clientHeight) list.scrollTop = Math.max(0, y - list.clientHeight / 3)
  }
}
watch(lit, () => void nextTick(() => placeBand(true)))
watch(() => [props.modelValue, props.view], () => void nextTick(() => placeBand()))

let ro: ResizeObserver | null = null
const root = ref<HTMLElement | null>(null)
onMounted(() => {
  ro = new ResizeObserver(() => { fitAll(); placeBand() })
  if (root.value) ro.observe(root.value)
})
onBeforeUnmount(() => { ro?.disconnect(); mirror?.remove(); mirror = null; disarm(); if (splitTimer) clearTimeout(splitTimer) })
</script>

<template>
  <div ref="root" class="flex min-h-40 flex-col overflow-hidden rounded-lg border border-border bg-panel-2 lg:min-h-0 lg:flex-1" :class="{ 'idea-flash': flash }">
    <!-- the text as it is: one field, the tags typed by hand -->
    <div v-if="view === 'text'" class="relative lg:min-h-0 lg:flex-1">
      <textarea
        :id="inputId" ref="textEl" :value="modelValue" rows="9" :aria-describedby="describedby" :placeholder="placeholder"
        class="block min-h-48 w-full resize-y bg-transparent p-2.5 text-sm leading-relaxed text-text outline-none lg:h-full lg:min-h-0 lg:resize-none"
        @input="sent = ($event.target as HTMLTextAreaElement).value; emit('update:modelValue', sent)" @scroll="placeBand()"
      ></textarea>
      <div v-if="band && band.id == null" class="pointer-events-none absolute inset-x-px rounded-sm border-s-2 border-accent1 bg-accent1/15" :style="{ top: `${band.top}px`, height: `${band.height}px` }" aria-hidden="true"></div>
    </div>

    <!-- the sections as blocks -->
    <ul v-else ref="listEl" class="max-h-[70dvh] space-y-1.5 overflow-y-auto p-2 lg:max-h-none lg:min-h-0 lg:flex-1">
      <li
        v-for="(b, i) in blocks" :key="b.id" :data-block="b.id"
        :class="blank ? 'h-full px-1 py-0.5' : 'rounded-lg border-s-[3px] bg-text/[0.045] py-1.5 pe-2 ps-2.5'" :style="blank ? undefined : { borderColor: colorOf(b) }"
      >
        <!-- a new song's one empty block is just the place to type: it gets a name with "+ Verse" or a pasted tag -->
        <div v-if="!blank" class="flex min-h-6 items-center gap-1">
          <!-- the name is the choice of the section: a select lies over it -->
          <div class="relative inline-flex min-h-6 items-center gap-1 rounded text-xs font-semibold focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-accent1" :style="{ color: colorOf(b) }">
            <span>{{ labels[i] }}</span><ChevronIcon class="h-3 w-3 opacity-70" />
            <select class="absolute inset-0 cursor-pointer bg-panel text-text opacity-0" :value="typeOf(b) ?? ''" :aria-label="`${t('yueGen.sheet.section')}: ${labels[i]}`" @change="setType(b, $event)">
              <option v-if="!typeOf(b)" value="">{{ b.tag ?? t('yueGen.sheet.noSection') }}</option>
              <option v-for="ty in types" :key="ty" :value="ty">{{ t(`score.sectionTypes.${ty}`) }}</option>
            </select>
          </div>
          <span v-if="notes[i]" class="min-w-0 truncate text-xs text-text-dim" :title="notes[i]">· {{ notes[i] }}</span>
          <div class="ms-auto flex items-center text-text-dim/70">
            <button v-if="blocks.length > 1" type="button" class="sheet-act" :disabled="i === 0" :title="t('yueGen.sheet.moveUp')" :aria-label="`${t('yueGen.sheet.moveUp')}: ${labels[i]}`" @click="move(i, -1)">
              <svg viewBox="0 0 24 24" class="h-3.5 w-3.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 15l6-6 6 6" /></svg>
            </button>
            <button v-if="blocks.length > 1" type="button" class="sheet-act" :disabled="i === blocks.length - 1" :title="t('yueGen.sheet.moveDown')" :aria-label="`${t('yueGen.sheet.moveDown')}: ${labels[i]}`" @click="move(i, 1)">
              <svg viewBox="0 0 24 24" class="h-3.5 w-3.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6" /></svg>
            </button>
            <button
              v-if="b.tag != null || blocks.length > 1" type="button" class="sheet-act" :class="armed === b.id && 'w-auto bg-status-failed/15 px-1.5 text-xs font-medium text-status-failed'"
              :title="t('yueGen.sheet.remove')" :aria-label="`${armed === b.id ? t('yueGen.sheet.removeAsk') : t('yueGen.sheet.remove')}: ${labels[i]}`" @click="remove(b)" @blur="armed === b.id && disarm()"
            >
              <template v-if="armed === b.id">{{ t('yueGen.sheet.removeAsk') }}</template>
              <svg v-else viewBox="0 0 24 24" class="h-3.5 w-3.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" /></svg>
            </button>
          </div>
        </div>
        <!-- a structure's block is its name; words in one (typed in the text view) still show -->
        <div v-if="!instrumental || b.text" class="relative" :class="blank && 'h-full'">
          <textarea
            :id="i === 0 ? inputId : undefined" v-fit :value="b.text" rows="1" :aria-label="labels[i]" :aria-describedby="i === 0 ? describedby : undefined"
            :placeholder="blank ? t('yueGen.sheet.empty') : undefined" :data-fill="blank ? '' : undefined"
            class="block w-full resize-none overflow-hidden bg-transparent text-sm leading-[1.55] text-text outline-none placeholder:text-text-dim/60"
            :class="blank ? 'h-full min-h-[4.2rem]' : ''"
            @input="onInput(b, $event)"
          ></textarea>
          <div v-if="band && band.id === b.id" class="pointer-events-none absolute -inset-x-1 rounded-sm border-s-2 border-accent1 bg-accent1/15" :style="{ top: `${band.top}px`, height: `${band.height}px` }" aria-hidden="true"></div>
        </div>
      </li>
      <li v-if="!blocks.length" class="px-1 py-1.5 text-xs text-text-dim">{{ t('yueGen.sheet.emptyStructure') }}</li>
    </ul>

    <!-- a new section at the end, under the name its block will have -->
    <div class="flex shrink-0 flex-wrap items-center gap-1.5 border-t border-border px-2 py-1.5">
      <button
        v-for="ty in ADD_TYPES" :key="ty" type="button" :title="`[${tagFor(ty)}]`"
        class="min-h-6 rounded-full border border-border px-2.5 py-0.5 text-xs opacity-80 transition-[opacity,border-color] hover:border-current hover:opacity-100 focus-visible:opacity-100"
        :style="{ color: SECTION_COLORS[ty][1] }" @click="addSection(ty)"
      >+ {{ t(`score.sectionTypes.${ty}`) }}</button>
    </div>
  </div>
</template>

<style scoped>
/* a block's small actions: up, down, delete */
.sheet-act {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  height: 1.5rem;
  min-width: 1.5rem;
  border-radius: 0.25rem;
  transition: color 0.15s, background-color 0.15s;
}
.sheet-act:hover {
  color: var(--color-text);
  background: color-mix(in srgb, var(--color-text) 10%, transparent);
}
.sheet-act:disabled {
  pointer-events: none;
  opacity: 0.3;
}
.sheet-act:focus-visible {
  outline: 2px solid var(--color-accent1);
}
</style>
