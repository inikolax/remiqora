<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import type { Directive } from 'vue'
import { useI18n } from 'vue-i18n'
import { barStart, sectionTypeFromTag } from '../../audio/score'
import type { Score, SectionType } from '../../audio/score'
import { syllabifyLine } from '../../audio/score/lyricsMap'
import type { LineMap, LyricsMap, SectionMap } from '../../audio/score/lyricsMap'
import { lyricsDrifted } from '../../utils/notesDrift'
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
  /** Seconds a sung line takes (the estimate behind "about 5:25"): a block's header shows its time range. Unset: none. */
  secondsPerLine?: number | null
  /** The song is sung by the form's notes: the score and its lyrics map (the Notes "By words" view's own mapping),
   *  drawn as a thin read-only strip beside each line; `engine` names who writes the melody of a section without notes. */
  melody?: { score: Score; map: LyricsMap; base: string; engine: string } | null
}>()
const emit = defineEmits<{
  'update:modelValue': [text: string]
  /** Open the Notes workspace at these bars (a strip's line, or a section to draw the melody of). */
  notes: [focus: { from: number; to: number; line?: string } | null]
  /** Whether the words are wide enough for the strips: the form shows "With melody | Text only" only then. */
  stripsFit: [fit: boolean]
}>()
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
watch(() => [props.modelValue, props.instrumental] as const, ([text, inst], [, was]) => {
  // a song's empty block is not an instrumental's empty structure: the switch loads the sheet again
  if (text === sent && blocks.value.length && inst === was) return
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
/** "Verse 2" for each block of a list (the text view's sections are counted the same way). */
function labelsOf(list: Block[]): string[] {
  /** An annotated sheet keeps a name that is more than the plain tag ("Final Chorus", "Instrumental Break"): it is
   *  shown as written and is not counted in the numbering of the plain ones. */
  const ownName = (b: Block, ty: SectionType): string | null => {
    if (!props.annotated || b.tag == null) return null
    const head = splitTag(b.tag).head
    return head.replace(/\s*\d+$/, '').toLowerCase() !== SECTION_TAGS[ty].toLowerCase() ? head : null
  }
  const total = new Map<SectionType, number>()
  for (const b of list) { const ty = typeOf(b); if (ty && ownName(b, ty) == null) total.set(ty, (total.get(ty) ?? 0) + 1) }
  const seen = new Map<SectionType, number>()
  return list.map((b) => {
    const ty = typeOf(b)
    if (!ty) return b.tag != null ? splitTag(b.tag).head : t('yueGen.sheet.noSection')
    const own = ownName(b, ty)
    if (own != null) return own
    const n = (seen.get(ty) ?? 0) + 1
    seen.set(ty, n)
    const name = t(`score.sectionTypes.${ty}`)
    return (total.get(ty) ?? 0) > 1 ? `${name} ${n}` : name
  })
}
const labels = computed(() => labelsOf(blocks.value))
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
  // the words' scroll (the lines' own box on lg, else the form's body) brings the line into view
  const list = scroller.value
  if (scrollTo && list && !listEl.value?.contains(document.activeElement)) {
    const y = el.getBoundingClientRect().top - list.getBoundingClientRect().top + list.scrollTop + m.top
    if (y < list.scrollTop || y + m.height > list.scrollTop + list.clientHeight) list.scrollTop = Math.max(0, y - list.clientHeight / 3)
  }
}
watch(lit, () => void nextTick(() => placeBand(true)))
watch(() => [props.modelValue, props.view], () => void nextTick(() => placeBand()))

/** More words below the edge of what scrolls (the lines' own box on lg, else the list): the edge fades, so a cut
 *  line reads as "scroll on", not as the end. */
const moreBelow = ref(false)
function checkFade(): void {
  const box = innerScroll.value ? scrollEl.value : listEl.value
  moreBelow.value = !!box && box.scrollHeight - box.scrollTop - box.clientHeight > 2
}
watch(() => [props.modelValue, props.view], () => void nextTick(checkFade))

let ro: ResizeObserver | null = null
const root = ref<HTMLElement | null>(null)
// ---- the section list beside the words ----
/** Sung lines of a block's words (blank lines are not lines). */
const lineCount = (text: string): number => text.split('\n').filter((l) => l.trim()).length
/** The sections as the list shows them: in "Blocks" the blocks themselves, in "Text" the [Section] tags of the text. */
const toc = computed(() => {
  const list = props.view === 'text' ? parse(props.modelValue) : blocks.value
  const names = props.view === 'text' ? labelsOf(list) : labels.value
  return list.filter((b) => b.tag != null).map((b) => ({ id: b.id, label: names[list.indexOf(b)], color: colorOf(b), lines: lineCount(b.text), tag: b.tag as string }))
})
/** The sheet's width decides what goes beside the words: the list from 620 px and three sections, the melody strips
 *  from 600 px; when both do not fit, the strips win (they are about the words themselves; the list is a shortcut).
 *  Both from 690 px: the words keep a ~420 px column between them, a sung line's length, and a 1920 px window's
 *  "Simple" sheet (~724 px) has the list beside the strips. */
const sheetWidth = ref(0)
const LIST_W = 130
const showToc = computed(() => toc.value.length >= 3 && sheetWidth.value >= (showStrips.value ? 560 + LIST_W : 620))
/** What scrolls the words. On lg the lines' own box between the sheet's header row (in the form) and its "+ Verse"
 *  row (engineForm.css gives it the scroll, so both rows stay put); else the form's body, as the page lays it out.
 *  The list sticks to its top and follows its scroll. Checked again on every resize (the layout crosses lg). */
const scrollEl = ref<HTMLElement | null>(null)
const scroller = ref<HTMLElement | null>(null)
const innerScroll = computed(() => !!scrollEl.value && scroller.value === scrollEl.value)
function findScroller(): void {
  const inner = scrollEl.value
  const s = inner && getComputedStyle(inner).overflowY !== 'visible' ? inner : root.value?.closest<HTMLElement>('.ef-body') ?? null
  if (s !== scroller.value) scroller.value = s
}
const tocMax = ref(0)
const current = ref<number | null>(null)
/** The block at the top of the visible words: the list lights it. */
/** Until then the list keeps the section it was asked for: the scroll it made (which may stop short of putting that
 *  section at the top, at the end of the form) does not light another one. */
let pinnedUntil = 0
function trackCurrent(): void {
  const sc = scroller.value
  if (!sc || !showToc.value || performance.now() < pinnedUntil) return
  const top = sc.getBoundingClientRect().top + 48
  let cur: number | null = toc.value[0]?.id ?? null
  if (props.view === 'blocks') {
    listEl.value?.querySelectorAll<HTMLElement>('[data-block]').forEach((el) => {
      if (el.getBoundingClientRect().top <= top) cur = Number(el.dataset.block)
    })
  } else if (textEl.value) {
    const el = textEl.value
    const box = el.getBoundingClientRect().top
    const lines = el.value.split('\n')
    let k = 0
    lines.forEach((l, i) => {
      if (!TAG_LINE.test(l)) return
      if (box + measureLine(el, i).top <= top) cur = toc.value[k]?.id ?? cur
      k++
    })
  }
  current.value = cur
}
let raf = 0
function onScroll(): void {
  if (raf) return
  raf = requestAnimationFrame(() => { raf = 0; trackCurrent() })
}
watch(scroller, (el, old) => {
  old?.removeEventListener('scroll', onScroll)
  old?.removeEventListener('scroll', checkFade)
  if (old) ro?.unobserve(old)
  el?.addEventListener('scroll', onScroll, { passive: true })
  el?.addEventListener('scroll', checkFade, { passive: true })
  if (el) ro?.observe(el)
  void nextTick(checkFade)
})
/** A section in the list: its block at the top of the words, its field focused (the caret after its words). */
function goTo(k: number): void {
  const item = toc.value[k]
  const sc = scroller.value
  if (!item) return
  if (props.view === 'blocks') {
    const li = listEl.value?.querySelector<HTMLElement>(`[data-block="${item.id}"]`)
    if (!li) return
    if (sc) sc.scrollTop += li.getBoundingClientRect().top - sc.getBoundingClientRect().top - 12
    const el = areaOf(item.id)
    if (el) { el.focus({ preventScroll: true }); el.setSelectionRange(el.value.length, el.value.length) }
    else li.querySelector<HTMLElement>('select')?.focus({ preventScroll: true })
  } else if (textEl.value) {
    const el = textEl.value
    const lines = el.value.split('\n')
    let seen = -1
    let at = 0
    for (let i = 0; i < lines.length; i++) {
      if (TAG_LINE.test(lines[i]) && ++seen === k) {
        if (sc) sc.scrollTop += el.getBoundingClientRect().top + measureLine(el, i).top - sc.getBoundingClientRect().top - 12
        const caret = at + lines[i].length + 1
        el.focus({ preventScroll: true })
        el.setSelectionRange(Math.min(caret, el.value.length), Math.min(caret, el.value.length))
        break
      }
      at += lines[i].length + 1
    }
  }
  current.value = item.id
  pinnedUntil = performance.now() + 400
}
/** Dragging a section in the list moves its block (the blocks' own order, as the up and down buttons do). */
const dragFrom = ref<number | null>(null)
const dragOver = ref<number | null>(null)
function dropAt(k: number): void {
  const from = dragFrom.value
  dragFrom.value = null
  dragOver.value = null
  if (from == null || from === k || props.view !== 'blocks') return
  const a = blocks.value.findIndex((b) => b.id === toc.value[from]?.id)
  const z = blocks.value.findIndex((b) => b.id === toc.value[k]?.id)
  if (a < 0 || z < 0) return
  const [moved] = blocks.value.splice(a, 1)
  blocks.value.splice(z, 0, moved)
  commit()
}

// ---- a block's time range, from the per-line estimate ----
const clock = (sec: number): string => `${Math.floor(sec / 60)}:${String(Math.round(sec % 60)).padStart(2, '0')}`
const ranges = computed(() => {
  const spl = props.secondsPerLine
  if (!spl) return null
  let at = 0
  return blocks.value.map((b) => {
    const n = lineCount(b.text)
    const r = n ? `${clock(at * spl)}–${clock((at + n) * spl)}` : ''
    at += n
    return r
  })
})

// ---- the melody beside the words (sung by the form's notes) ----
/** A line's words as compared with the notes' words: letters and digits only, lowercased, single spaces. */
const normLine = (s: string): string => s.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim()
/** Each block's share of the lyrics map: the score section that took it and, for each of its sung lines, that line's
 *  notes. The map is laid with the words the notes were written for (useSheetMelody), so a line has a strip ONLY when
 *  its words are one of those lines (compared as `normLine`, each map line used once: the block's own section first,
 *  then another section of its type, so a moved or removed verse does not shift the others), and its notes hold at
 *  least half its syllables (two bars of notes under six lines are no melody of those lines). Anything else gets no
 *  strip rather than a wrong one, and a block with none says who writes its melody. */
const melodyOf = computed(() => {
  const m = props.melody
  if (!m) return null
  const out = new Map<number, { section: SectionMap | null; lines: (LineMap | null)[] }>()
  const whole = m.map.sections.length === 1 && m.map.sections[0].section == null ? m.map.sections[0] : null
  const seen = new Map<SectionType, number>()
  const used = new Set<LineMap>()
  const fits = (lm: LineMap, txt: string): boolean =>
    !used.has(lm) && lm.lineIndex >= 0 && lm.notes.length > 0 && normLine(lm.text) === normLine(txt)
    && lm.notes.length * 2 >= syllabifyLine(txt).length
  for (const b of blocks.value) {
    const texts = b.text.split('\n').map((l) => l.trim()).filter(Boolean)
    const ty = b.tag == null ? 'verse' : sectionTypeFromTag(b.tag)
    if (!ty) continue
    let sec: SectionMap | null
    let others: SectionMap[] = []
    if (whole) sec = whole
    else {
      const k = seen.get(ty) ?? 0
      seen.set(ty, k + 1)
      const same = m.map.sections.filter((x) => x.type === ty)
      sec = same[k] ?? null
      others = same.filter((x) => x !== sec)
    }
    const lines = texts.map((txt) => {
      for (const s of [sec, ...others]) {
        const lm = s?.lines.find((x) => fits(x, txt))
        if (lm) { used.add(lm); return lm }
      }
      return null
    })
    out.set(b.id, { section: sec, lines })
  }
  return out
})
/** Sung lines the notes were not written for (typed or changed after them), while the change is small: a big one has
 *  the form's own "the text changed after the notes" note (lyricsDrifted), this says it for a line or two. */
const changedLines = computed(() => {
  const m = props.melody
  if (!m || !melodyOf.value || lyricsDrifted(m.base, props.modelValue)) return 0
  const known = new Set(m.base.split('\n').map(normLine).filter(Boolean))
  if (!known.size) return 0
  return blocks.value.reduce((n, b) => n + b.text.split('\n').filter((l) => {
    const w = normLine(l)
    return w && !/^\[.*\]$/.test(l.trim()) && !known.has(w)
  }).length, 0)
})
const stripsFit = computed(() => sheetWidth.value >= 600)
watch(stripsFit, (fit) => emit('stripsFit', fit), { immediate: true })
const showStrips = computed(() => !!melodyOf.value && props.view === 'blocks' && !blank.value && stripsFit.value)
/** Where each strip sits: the top of its line in the block's field (a wrapped line is taller). */
const stripPos = ref(new Map<number, { top: number; height: number; line: LineMap | null }[]>())
function placeStrips(): void {
  const map = new Map<number, { top: number; height: number; line: LineMap | null }[]>()
  if (showStrips.value && melodyOf.value) {
    for (const b of blocks.value) {
      const el = areaOf(b.id)
      const mel = melodyOf.value.get(b.id)
      if (!el || !mel || !el.offsetParent) continue
      const raw = el.value.split('\n')
      const rows: { top: number; height: number; line: LineMap | null }[] = []
      let k = 0
      raw.forEach((l, i) => {
        if (!l.trim()) return
        const m = measureLine(el, i)
        rows.push({ ...m, line: mel.lines[k++] ?? null })
      })
      map.set(b.id, rows)
    }
  }
  stripPos.value = map
}
watch(() => [props.modelValue, props.melody, showStrips.value], () => void nextTick(placeStrips))
/** A strip: the line's notes as short bars, low to high within the line, over the line's own time span. */
function stripBars(lm: LineMap): { x: number; w: number; y: number }[] {
  const span = Math.max(1, lm.end - lm.start)
  const lo = Math.min(...lm.notes.map((n) => n.pitch))
  const hi = Math.max(...lm.notes.map((n) => n.pitch))
  const range = Math.max(4, hi - lo)
  return lm.notes.map((n) => ({
    x: ((n.start - lm.start) / span) * 116 + 2,
    w: Math.max(2, (n.dur / span) * 116 - 1),
    y: 14 - ((n.pitch - lo) / range) * 11,
  }))
}
/** The bar a tick falls in. */
function barAt(score: Score, tick: number): number {
  let b = 0
  while (b < score.bars && barStart(score, b + 1) <= tick) b++
  return b
}
function openLine(lm: LineMap): void {
  const sc = props.melody?.score
  if (!sc) return
  const from = barAt(sc, lm.start)
  emit('notes', { from, to: Math.max(from + 1, barAt(sc, Math.max(lm.start, lm.end - 1)) + 1), line: lm.text })
}
function openSection(sec: SectionMap | null): void {
  emit('notes', sec ? { from: sec.startBar, to: sec.startBar + Math.max(1, sec.bars) } : null)
}

onMounted(() => {
  ro = new ResizeObserver(() => {
    findScroller(); fitAll(); placeBand(); checkFade()
    sheetWidth.value = root.value?.clientWidth ?? 0
    tocMax.value = (scroller.value?.clientHeight ?? 0) - 24
    placeStrips(); trackCurrent()
  })
  if (root.value) ro.observe(root.value)
  if (listEl.value) ro.observe(listEl.value)
  findScroller()
  void nextTick(checkFade)
})
// the list comes and goes with the view: watch the one that is there
watch(listEl, (el, old) => { if (old) ro?.unobserve(old); if (el) ro?.observe(el) })
onBeforeUnmount(() => { scroller.value?.removeEventListener('scroll', onScroll); scroller.value?.removeEventListener('scroll', checkFade); if (raf) cancelAnimationFrame(raf); ro?.disconnect(); mirror?.remove(); mirror = null; disarm(); if (splitTimer) clearTimeout(splitTimer) })
</script>

<template>
  <!-- ef-sheet: how low it may get in a window-high form; ef-sheet-fit: in the two-column form the blocks are as tall as
       their words up to the column (engineForm.css). The text view rings the whole field while it is being typed in -->
  <div
    ref="root" class="ef-sheet flex min-h-40 flex-col overflow-hidden rounded-[10px] border border-border bg-panel-2 lg:min-h-0 lg:flex-1"
    :class="[{ 'idea-flash': flash, 'ef-sheet-fit': view !== 'text' }, view === 'text' && 'focus-within:border-accent1 focus-within:outline-1 focus-within:outline-accent1']"
  >
    <!-- a line or two typed or changed after the notes: said, as the strips are gone from them (the same amber as the
         Melody section's "the notes may be of another text") -->
    <p v-if="changedLines" class="flex shrink-0 items-start gap-1.5 border-b border-border/60 px-3 py-1.5 text-xs text-[#facc15]" role="status">
      <svg viewBox="0 0 24 24" class="mt-0.5 h-3.5 w-3.5 shrink-0" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4 21 20H3z" /><path d="M12 10v4M12 17v.01" /></svg>
      <span>{{ t('sheet.changedLines', { n: changedLines }) }}</span>
    </p>
    <!-- the lines (and beside them the sections and the melody strips, scrolling with them): on lg the sheet's one
         scroll, between the header row above the sheet and the "+ Verse" row under it (engineForm.css) -->
    <div ref="scrollEl" class="ef-sheet-scroll flex min-h-0 flex-1" :class="{ 'sheet-more': moreBelow && innerScroll }">
    <!-- the sections, beside the words: a click brings one to the top of the words, a drag moves it ("Blocks"). It
         sticks to the top of the scroll and has a scroll of its own only when it is taller than that -->
    <nav
      v-if="showToc" class="sheet-toc sticky top-0 w-[130px] shrink-0 self-start overflow-y-auto border-e border-border/60 px-1.5 py-3"
      :style="tocMax > 0 ? { maxHeight: `${tocMax}px` } : undefined" :aria-label="t('sheet.sections')"
    >
      <p class="px-2 pb-1.5 text-[12.5px] text-text-dim/80" aria-hidden="true">{{ t('sheet.sections') }}</p>
      <ol class="space-y-0.5">
        <li
          v-for="(it, k) in toc" :key="it.id" :draggable="view === 'blocks'" class="rounded-md" :class="dragOver === k && dragFrom !== k && 'outline-2 outline-accent1/60'"
          @dragstart="dragFrom = k" @dragover.prevent="dragOver = k" @drop.prevent="dropAt(k)" @dragend="dragFrom = null; dragOver = null"
        >
          <button
            type="button" class="flex h-[30px] w-full items-center gap-2 rounded-md px-2 text-start text-[13px] transition-colors focus-visible:outline-2 focus-visible:outline-accent1"
            :class="current === it.id ? 'bg-text/[0.07] font-semibold text-text' : 'text-text-dim hover:bg-text/[0.04] hover:text-text'"
            :aria-current="current === it.id ? 'location' : undefined" :title="`[${it.tag}]`" @click="goTo(k)"
          >
            <i class="h-3.5 w-[3px] shrink-0 rounded-sm" :style="{ background: it.color }" aria-hidden="true"></i>
            <span class="min-w-0 truncate">{{ it.label }}</span>
            <em class="ms-auto text-xs font-normal not-italic tabular-nums text-text-dim/70" :aria-label="t('yueGen.lines', { n: it.lines })">{{ it.lines }}</em>
          </button>
        </li>
      </ol>
    </nav>
    <div class="flex min-w-0 flex-1 flex-col">
    <!-- the text as it is: one field, the tags typed by hand -->
    <div v-if="view === 'text'" class="relative lg:min-h-0 lg:flex-1">
      <textarea
        :id="inputId" ref="textEl" :value="modelValue" rows="9" :aria-describedby="describedby" :placeholder="placeholder"
        class="ef-sheet-text block min-h-48 w-full resize-y bg-transparent px-3.5 py-3 text-[15px] leading-[1.6] text-text outline-none lg:h-full lg:min-h-0 lg:resize-none"
        @input="sent = ($event.target as HTMLTextAreaElement).value; emit('update:modelValue', sent)" @scroll="placeBand()"
      ></textarea>
      <div v-if="band && band.id == null" class="pointer-events-none absolute inset-x-px rounded-sm border-s-2 border-accent1 bg-accent1/15" :style="{ top: `${band.top}px`, height: `${band.height}px` }" aria-hidden="true"></div>
    </div>

    <!-- the sections as blocks; a soft fade at the bottom edge while more words wait below it -->
    <ul
      v-else ref="listEl" class="ef-sheet-list max-h-[70dvh] space-y-2.5 overflow-y-auto p-2.5 lg:max-h-none lg:min-h-0 lg:flex-1" :class="{ 'sheet-more': moreBelow && !innerScroll }"
      @scroll="checkFade"
    >
      <li
        v-for="(b, i) in blocks" :key="b.id" :data-block="b.id"
        :class="blank ? 'h-full rounded-lg px-1.5 py-1' : 'ef-sheet-block rounded-lg border-s-[3px] bg-text/[0.045] pb-2.5 pe-2.5 ps-3.5 pt-2'" :style="blank ? undefined : { borderColor: colorOf(b) }"
        class="has-[textarea:focus]:outline-2 has-[textarea:focus]:outline-accent1"
      >
        <!-- a new song's one empty block is just the place to type: it gets a name with "+ Verse" or a pasted tag -->
        <div v-if="!blank" class="ef-sheet-name mb-1.5 flex min-h-7 items-center gap-1.5">
          <!-- the name is the choice of the section: a select lies over it -->
          <div class="relative inline-flex min-h-7 items-center gap-1 rounded text-[13.5px] font-semibold focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-accent1" :style="{ color: colorOf(b) }">
            <span>{{ labels[i] }}</span><ChevronIcon class="h-3.5 w-3.5 opacity-70" />
            <select class="absolute inset-0 cursor-pointer bg-panel text-text opacity-0" :value="typeOf(b) ?? ''" :aria-label="`${t('yueGen.sheet.section')}: ${labels[i]}`" @change="setType(b, $event)">
              <option v-if="!typeOf(b)" value="">{{ b.tag ?? t('yueGen.sheet.noSection') }}</option>
              <option v-for="ty in types" :key="ty" :value="ty">{{ t(`score.sectionTypes.${ty}`) }}</option>
            </select>
          </div>
          <span v-if="notes[i]" class="min-w-0 truncate text-[12.5px] text-text-dim" :title="notes[i]">· {{ notes[i] }}</span>
          <!-- about when it is sung, from the same per-line estimate as "about 5:25" -->
          <span v-if="ranges && ranges[i]" class="shrink-0 text-[12.5px] tabular-nums text-text-dim/80" :title="t('sheet.rangeHint')">{{ ranges[i] }}</span>
          <div class="ms-auto flex items-center gap-1 text-text-dim/70">
            <button v-if="blocks.length > 1" type="button" class="sheet-act" :disabled="i === 0" :title="t('yueGen.sheet.moveUp')" :aria-label="`${t('yueGen.sheet.moveUp')}: ${labels[i]}`" @click="move(i, -1)">
              <svg viewBox="0 0 24 24" class="h-4 w-4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 15l6-6 6 6" /></svg>
            </button>
            <button v-if="blocks.length > 1" type="button" class="sheet-act" :disabled="i === blocks.length - 1" :title="t('yueGen.sheet.moveDown')" :aria-label="`${t('yueGen.sheet.moveDown')}: ${labels[i]}`" @click="move(i, 1)">
              <svg viewBox="0 0 24 24" class="h-4 w-4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6" /></svg>
            </button>
            <button
              v-if="b.tag != null || blocks.length > 1" type="button" class="sheet-act" :class="armed === b.id && 'w-auto bg-status-failed/15 px-1.5 text-xs font-medium text-status-failed'"
              :title="t('yueGen.sheet.remove')" :aria-label="`${armed === b.id ? t('yueGen.sheet.removeAsk') : t('yueGen.sheet.remove')}: ${labels[i]}`" @click="remove(b)" @blur="armed === b.id && disarm()"
            >
              <template v-if="armed === b.id">{{ t('yueGen.sheet.removeAsk') }}</template>
              <svg v-else viewBox="0 0 24 24" class="h-4 w-4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" /></svg>
            </button>
          </div>
        </div>
        <!-- a structure's block is its name; words in one (typed in the text view) still show -->
        <div v-if="!instrumental || b.text" class="relative" :class="[blank && 'h-full', showStrips && 'grid grid-cols-[minmax(0,1fr)_120px] gap-x-4']">
          <div class="relative min-w-0" :class="blank && 'h-full'">
          <textarea
            :id="i === 0 ? inputId : undefined" v-fit :value="b.text" rows="1" :aria-label="labels[i]" :aria-describedby="i === 0 ? describedby : undefined"
            :placeholder="blank ? t('yueGen.sheet.empty') : undefined" :data-fill="blank ? '' : undefined"
            class="ef-sheet-ta block w-full resize-none overflow-hidden bg-transparent text-[15px] leading-[1.6] text-text outline-none placeholder:text-text-dim/60"
            :class="blank ? 'h-full min-h-[4.2rem]' : ''"
            @input="onInput(b, $event)"
          ></textarea>
          <div v-if="band && band.id === b.id" class="pointer-events-none absolute -inset-x-1 rounded-sm border-s-2 border-accent1 bg-accent1/15" :style="{ top: `${band.top}px`, height: `${band.height}px` }" aria-hidden="true"></div>
          </div>
          <!-- the melody of each line, read-only: a click opens the Notes at its bars. A section the notes do not
               cover says who writes its melody, and the way to draw one -->
          <div v-if="showStrips" class="relative min-h-[3.25rem]">
            <template v-if="melodyOf?.get(b.id)?.lines.some((l) => l)">
              <template v-for="(row, r) in stripPos.get(b.id) ?? []" :key="r">
                <button
                  v-if="row.line" type="button" class="sheet-strip absolute inset-x-0 h-[18px] rounded bg-[#15151c] focus-visible:outline-2 focus-visible:outline-accent1"
                  :style="{ top: `${row.top + Math.min(row.height, 24.5) / 2 - 9}px` }"
                  :aria-label="t('sheet.lineNotes', { line: row.line.text })" :title="t('sheet.lineNotes', { line: row.line.text })" @click="openLine(row.line)"
                >
                  <svg viewBox="0 0 120 18" class="h-full w-full" preserveAspectRatio="none" aria-hidden="true">
                    <rect v-for="(n, q) in stripBars(row.line)" :key="q" :x="n.x" :y="n.y" :width="n.w" height="2.5" rx="1" class="fill-status-done" opacity="0.85" />
                  </svg>
                </button>
              </template>
            </template>
            <div v-else class="flex h-full flex-col items-center justify-center gap-1 rounded-lg border border-dashed border-status-done/35 p-2 text-center text-xs leading-snug text-text-dim">
              <span>{{ t('sheet.byEngineMelody', { engine: melody?.engine }) }}</span>
              <button type="button" class="rounded text-[12px] text-status-done hover:underline focus-visible:outline-2 focus-visible:outline-accent1" @click="openSection(melodyOf?.get(b.id)?.section ?? null)">{{ t('sheet.drawInNotes') }}</button>
            </div>
          </div>
        </div>
      </li>
      <li v-if="!blocks.length" class="px-1.5 py-2 text-[13px] text-text-dim">{{ t('yueGen.sheet.emptyStructure') }}</li>
    </ul>
    </div>
    </div>

    <!-- a new section at the end, under the name its block will have -->
    <div class="ef-sheet-chips flex shrink-0 flex-wrap items-center gap-2 border-t border-border p-2.5">
      <button
        v-for="ty in ADD_TYPES" :key="ty" type="button" :title="`[${tagFor(ty)}]`"
        class="h-[1.875rem] rounded-full border border-border px-3 text-[13px] opacity-80 transition-[opacity,border-color] hover:border-current hover:opacity-100 focus-visible:opacity-100"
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
  height: 1.75rem;
  min-width: 1.75rem;
  border-radius: 0.375rem;
  transition: color 0.15s, background-color 0.15s;
}
.sheet-act:hover {
  color: var(--color-text);
  background: color-mix(in srgb, var(--color-text) 10%, transparent);
}
/* "Up" on the first block, "Down" on the last: there is nowhere to move, so no arrow is shown (a dim one read as a
   chevron that does not respond); the place is kept so the other buttons do not shift */
.sheet-act:disabled {
  pointer-events: none;
  visibility: hidden;
}
.sheet-act:focus-visible {
  outline: 2px solid var(--color-accent1);
}
/* more words below the list's edge: the last lines fade out (a mask, so the panel's colour shows through) */
.sheet-more {
  -webkit-mask-image: linear-gradient(to bottom, #000 calc(100% - 3rem), transparent);
  mask-image: linear-gradient(to bottom, #000 calc(100% - 3rem), transparent);
}
</style>
