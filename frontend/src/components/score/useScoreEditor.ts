import { computed, inject, markRaw, provide, reactive, ref, shallowRef, watch } from 'vue'
import type { ComputedRef, InjectionKey, ShallowRef } from 'vue'
import {
  History, abcToScore, addNote, deleteNotes, duplicate, emptyScore, lyricsSections, moveNotes, octave, pasteNotes, rangeOf,
  chordTick, parseChord, scoreTicks, scoreToAbc, secPerTick, setBars, snapDown, ticksPerBar, ticksPerBeat, transpose, validate,
  quantize, stepInScale, T32, barAt, barLength, barStart, meterAt,
} from '../../audio/score'
import type { Check, Note, ParseWarning, Score, VoiceId } from '../../audio/score'
import { countSyllables } from '../../audio/score/lyricsMap'
import { playPianoNotes } from '../../audio/pianoSynth'
import type { PianoPlayback } from '../../audio/pianoSynth'
import type { MidiNote } from '../../audio/miniMidiPlayer'
import { getSharedAudioCtx } from '../../composables/audioPlayback'

/**
 * The note editor's state, shared by every view of one score (one instance, provided by ScoreEditor and injected by
 * every part; the form's score lives in the score workspace store, so the form's card and the workspace share it). The Score itself is immutable and kept in a shallowRef; every committed
 * edit goes into the History and is written back to the form as ABC (the form and the backend only know ABC).
 */

export type Tool = 'select' | 'pencil' | 'eraser' | 'cut'

/** Zoom limits in pixels per tick (a 1/32 note is 3 ticks: from 0.4 to 16 px a 1/32). */
export const PPT_MIN = 0.4 / T32
export const PPT_MAX = 16 / T32
const clampPpt = (ppt: number): number => Math.max(PPT_MIN, Math.min(PPT_MAX, ppt))
export type ViewMode = 'roll' | 'sheet' | 'simple'
export type RangePreset = 'male' | 'female'

/** The view last picked, kept in the browser (ScoreEditor writes it); "By words" at first. */
export const VIEW_KEY = 'remiqora.score.view'
export function savedView(): ViewMode {
  try {
    const v = localStorage.getItem(VIEW_KEY)
    return v === 'roll' || v === 'sheet' || v === 'simple' ? v : 'simple'
  } catch { return 'simple' }
}

/** The pitch range a piano-roll lane shows: C2-C7 at least, wider (3 semitones of margin) to hold every note. */
export function laneRange(notes: readonly { pitch: number }[]): [number, number] {
  let lo = 36
  let hi = 96
  for (const n of notes) {
    if (n.pitch - 3 < lo) lo = n.pitch - 3
    if (n.pitch + 3 > hi) hi = n.pitch + 3
  }
  return [Math.max(0, lo), Math.min(127, hi)]
}

/** The notes of a chord as ChordPicker sounds them: the bass (a slash chord's) and the triad or 7th above C3. */
export function chordVoicing(name: string): number[] {
  const c = parseChord(name)
  if (!c) return []
  const root = 48 + c.root
  const out = c.bassPc != null ? [36 + c.bassPc] : []
  for (const pc of c.pcs) out.push(root + ((pc - c.root + 12) % 12))
  return out
}

export interface HoverInfo { voice: VoiceId; tick: number; pitch: number }

export interface ScoreEditorOptions {
  getAbc: () => string
  setAbc: (abc: string) => void
  lyrics: () => string
  style: () => string
  /** View-only (a take's notes): it plays, shows and selects, but no edit changes the score. */
  readOnly?: boolean
}

export function createScoreEditor(opts: ScoreEditorOptions) {
  const score: ShallowRef<Score> = shallowRef(emptyScore())
  const history = markRaw(new History(score.value, 200))
  const historyVersion = ref(0)
  const warnings = shallowRef<ParseWarning[]>([])
  const selection = shallowRef<Set<string>>(new Set())

  const ui = reactive({
    tool: (opts.readOnly ? 'select' : 'pencil') as Tool,
    /** Length of a new note in ticks (an eighth is 12); 0 = the pencil draws a rest. */
    dur: 4 * T32,
    /** Rest length when dur is 0. */
    restDur: 4 * T32,
    /** The grid step in ticks that every snap uses; follows `snapGrid` (set it there, not here). */
    grid: 4 * T32,
    /** The grid button: a step in ticks, 'off' (the finest straight step, 1/32) or 'dur' (the new note's length). */
    snapGrid: (4 * T32) as number | 'off' | 'dur',
    snapKey: true,
    /** The piano writes each note as long as its key was held (at the song's tempo, on the grid). */
    pianoHold: false,
    activeVoice: 'vocal' as VoiceId,
    insCollapsed: false,
    mute: { vocal: false, ins: false } as Record<VoiceId, boolean>,
    solo: { vocal: false, ins: false } as Record<VoiceId, boolean>,
    rangePreset: 'male' as RangePreset,
    rangeTouched: false,
    /** The view last picked ("By words" at first: lyric lines with dots over the syllables). */
    view: savedView(),
    /** Pixels per tick (3 px a 1/32 note). */
    ppt: 3 / T32,
    scrollX: 0,
    /** Top of each lane, in pixels of its content. */
    scrollY: { vocal: -1, ins: -1 } as Record<VoiceId, number>,
    cursorTick: 0,
    playTick: null as number | null,
    playing: false,
    loopOn: false,
    loop: null as [number, number] | null,
    follow: true,
    metronome: false,
    hover: null as HoverInfo | null,
    fullscreen: false,
    pianoOpen: false,
    /** The piano writes what is played at the cursor (off: it only sounds). */
    recording: true,
    abcTyping: false,
    /** Notes being dragged: the mini toolbar hides meanwhile. */
    dragging: false,
    /** Width of the note area (set by the grid), for zoom-to-fit and follow. */
    areaW: 600,
    /** The simple view's current section (its id): "Play the section" plays it. */
    simpleSection: null as string | null,
    /** The simple view's "Play:" menu was set to the whole song: touching a line no longer moves it to its section
     *  until a section is picked there again. */
    simpleWhole: false,
    /** Bars the piano roll must show when it next appears ("Open in the piano roll" from the By words view). */
    pendingBars: null as [number, number] | null,
    /** The simple view's line last touched or playing: its text and which line of that text it is (the n-th, from
     *  0), so the form can light the same line in the lyrics. */
    simpleLine: null as { key: string; text: string; nth: number } | null,
    /** "Show the check", asked from the notes help: the workspace opens its side panel on the check once and clears it. */
    showChecks: false,
  })

  // the grid step follows the grid button; G toggles it off and back
  watch(() => [ui.snapGrid, ui.dur, ui.restDur] as const, ([g]) => {
    ui.grid = g === 'off' ? T32 : g === 'dur' ? (ui.dur || ui.restDur || 4 * T32) : g
  }, { immediate: true, flush: 'sync' })
  let snapGridBefore: number | 'dur' = 4 * T32
  function toggleGridSnap(): void {
    if (ui.snapGrid === 'off') ui.snapGrid = snapGridBefore
    else { snapGridBefore = ui.snapGrid; ui.snapGrid = 'off' }
  }

  // ---- the score and its history ----
  const canUndo = computed(() => (historyVersion.value, history.canUndo))
  const canRedo = computed(() => (historyVersion.value, history.canRedo))
  let lastWritten: string | null = null

  function writeAbc(): void {
    const s = score.value
    const empty = s.bars === 0 && !s.voices.vocal.length && !s.voices.ins.length
    const text = empty ? '' : scoreToAbc(s)
    lastWritten = text
    opts.setAbc(text)
  }

  const readOnly = !!opts.readOnly
  /** Shows a score without making it a step (a drag in progress). */
  function preview(next: Score): void {
    if (readOnly) return
    score.value = next
  }

  /** Makes the score shown a step of its own (the end of a drag) and writes it. An edit made while text typed in
   *  the ABC pane still waits to be read was built on the old score: the text is read and that edit dropped, so
   *  what was typed is not overwritten (the edit entry points read the text first; this is the safety net). */
  function commit(next: Score = score.value, coalesceKey?: string): void {
    if (readOnly) return
    if (flushTyping()) return
    score.value = next
    if (next === history.present) return
    // nudges, tempo and bar-count steps merge only while the same thing is being repeated (the key names the target)
    // and without a pause; drags have a key of their own and no time limit
    history.push(next, coalesceKey, coalesceKey && /^(nudge|tempo|bars)/.test(coalesceKey) ? 1200 : undefined)
    historyVersion.value++
    pruneSelection()
    writeAbc()
  }

  function pruneSelection(): void {
    if (!selection.value.size) return
    const ids = new Set([...score.value.voices.vocal, ...score.value.voices.ins].map((n) => n.id))
    const kept = [...selection.value].filter((id) => ids.has(id))
    if (kept.length !== selection.value.size) selection.value = new Set(kept)
  }

  /** True while an undo or a redo writes its score: what the text comes back to is a step of the history. */
  let replaying = false
  const isReplaying = (): boolean => replaying
  function replay(s: Score | undefined | null): void {
    if (!s) return
    score.value = s
    historyVersion.value++
    pruneSelection()
    replaying = true
    try { writeAbc() } finally { replaying = false }
  }
  function undo(): void {
    flushTyping()
    replay(history.undo())
  }
  function redo(): void {
    flushTyping()
    replay(history.redo())
  }

  /** Reads the form's ABC. `initial`: no undo step and the history starts over (the panel opening, a new song).
   *  `fromTyping`: text typed in the ABC pane, the view (zoom, scroll, cursor) stays where it is. */
  function loadAbc(text: string, how: { initial?: boolean; fromTyping?: boolean } = {}): void {
    let next: Score
    if (!text.trim()) {
      next = emptyScore()
      warnings.value = []
    } else {
      const r = abcToScore(text)
      next = r.score
      warnings.value = r.warnings
    }
    score.value = next
    selection.value = new Set()
    if (how.initial) history.reset(next)
    else history.push(next)
    historyVersion.value++
    lastWritten = text
    if (!how.fromTyping) loadVersion.value++
  }
  /** Counts loads from outside (a new song, an import): the grid recentres on them. */
  const loadVersion = ref(0)

  let parseTimer: ReturnType<typeof setTimeout> | null = null
  /** The next text from outside is a new song (a reuse, an idea, "From a song"): undo does not cross into it. */
  let newSongNext = false
  function expectNewSong(): void {
    newSongNext = true
  }
  watch(opts.getAbc, (v) => {
    const newSong = newSongNext
    newSongNext = false
    if (v === lastWritten) return
    if (parseTimer) clearTimeout(parseTimer)
    parseTimer = null
    if (ui.abcTyping && !newSong) parseTimer = setTimeout(() => { parseTimer = null; loadAbc(opts.getAbc(), { fromTyping: true }) }, 300)
    else loadAbc(v, { initial: newSong })
  })
  /** Reads text typed in the ABC pane that still waits for its pause; true when there was some. */
  function flushTyping(): boolean {
    if (!parseTimer) return false
    clearTimeout(parseTimer)
    parseTimer = null
    if (opts.getAbc() === lastWritten) return false
    loadAbc(opts.getAbc(), { fromTyping: true })
    return true
  }
  // leaving the text pane reads what was typed right away (sync: the click that left it may edit the score next)
  watch(() => ui.abcTyping, (typing) => {
    if (!typing) flushTyping()
  }, { flush: 'sync' })
  loadAbc(opts.getAbc(), { initial: true })

  /** Replaces the whole score (an import, a scaffold) as one undoable step. */
  function replaceScore(next: Score): void {
    if (readOnly) return
    flushTyping()
    stop()
    selection.value = new Set()
    warnings.value = []
    commit(next)
    loadVersion.value++
  }

  const isEmpty = computed(() => {
    const s = score.value
    return s.bars === 0 && !s.voices.vocal.length && !s.voices.ins.length
  })

  // ---- derived ----
  /** Ticks in a bar and in a beat of the song's first meter (the zoom's yardstick); bars that change meter inside
   *  the song have their own: use barStart / barAt / barLen for positions. */
  const tpb = computed(() => ticksPerBar(score.value.meter))
  const tpBeat = computed(() => ticksPerBeat(score.value.meter))
  /** Bar arithmetic on the current score (meter changes included). */
  const barStartOf = (bar: number): number => barStart(score.value, bar)
  const barAtTick = (tick: number): number => barAt(score.value, tick)
  const barLen = (bar: number): number => barLength(score.value, bar)
  const meterOf = (bar: number): [number, number] => meterAt(score.value, bar)
  const beatTicksOf = (bar: number): number => ticksPerBeat(meterAt(score.value, bar))
  const total = computed(() => scoreTicks(score.value))
  const spt = computed(() => secPerTick(score.value))
  const vocalRange = computed<[number, number]>(() => rangeOf(ui.rangePreset))
  const lyricsTags = computed(() => lyricsSections(opts.lyrics()).map((s) => s.tag || s.type))
  const lyricsSyllables = computed(() => countSyllables(opts.lyrics()))
  const checks: ComputedRef<Check[]> = computed(() => validate(score.value, {
    vocalRange: ui.rangePreset,
    ...(opts.lyrics().trim() ? { lyricsSections: lyricsTags.value, lyricsSyllables: lyricsSyllables.value } : {}),
    abc: opts.getAbc(),
  }))

  // the singer named in the style picks the range, until the user picks one
  watch(opts.style, (s) => {
    if (ui.rangeTouched) return
    const text = (s || '').toLowerCase()
    ui.rangePreset = /female|женск|woman|girl|девуш/.test(text) ? 'female' : 'male'
  }, { immediate: true })

  const selectedNotes = computed(() => {
    const sel = selection.value
    const out: { voice: VoiceId; note: Note }[] = []
    if (!sel.size) return out
    for (const v of ['vocal', 'ins'] as const) for (const n of score.value.voices[v]) if (sel.has(n.id)) out.push({ voice: v, note: n })
    return out
  })

  function select(ids: Iterable<string>, add = false): void {
    const next = add ? new Set(selection.value) : new Set<string>()
    for (const id of ids) next.add(id)
    selection.value = next
  }
  function toggleSelect(id: string): void {
    const next = new Set(selection.value)
    if (next.has(id)) next.delete(id)
    else next.add(id)
    selection.value = next
  }
  function clearSelection(): void {
    if (selection.value.size) selection.value = new Set()
  }
  function selectAll(): void {
    select(score.value.voices[ui.activeVoice].map((n) => n.id))
  }

  // ---- edits of the selection ----
  const selIds = (): string[] => [...selection.value]
  function editSel(fn: (s: Score, ids: string[]) => Score, key?: string): void {
    flushTyping()
    const ids = selIds()
    if (!ids.length) return
    commit(fn(score.value, ids), key && `${key}:${ids.slice().sort().join(',')}`)
  }
  const nudgePitch = (d: number): void => editSel((s, ids) => transpose(s, ids, d), 'nudge')
  const nudgeOctave = (d: 1 | -1): void => editSel((s, ids) => octave(s, ids, d), 'nudge')
  const nudgeTime = (d: number): void => editSel((s, ids) => moveNotes(s, ids, d, 0), 'nudge')
  /** The move of a by-bar nudge: the earliest selected note goes to the same place in the bar before / after (to that
   *  bar's last grid line when it is shorter), so a bar of another meter does not knock the notes off their beats. */
  function barStep(back: boolean): number {
    const sel = selectedNotes.value
    if (!sel.length) return 0
    const anchor = Math.min(...sel.map((x) => x.note.start))
    const bar = barAtTick(anchor)
    const to = back ? bar - 1 : bar + 1
    if (to < 0) return -anchor
    const off = anchor - barStartOf(bar)
    const len = barLen(to)
    const g = Math.max(1, ui.grid)
    return barStartOf(to) + (off < len ? off : Math.floor((len - 1) / g) * g) - anchor
  }
  /** Up or down one step: of the key's scale while "in key" is on, else a semitone. */
  const nudgeStep = (d: 1 | -1): void => {
    if (ui.snapKey) editSel((s, ids) => stepInScale(s, ids, d, s.key), 'nudge')
    else nudgePitch(d)
  }
  /** Starts and ends of the selected notes on the grid, one undo step. */
  const quantizeSelection = (): void => editSel((s, ids) => quantize(s, ids, ui.grid))
  /** The selected notes fill the view (with a little room on both sides). */
  function zoomToSelection(): void {
    const ns = selectedNotes.value.map((n) => n.note)
    if (!ns.length) return
    const a = Math.min(...ns.map((n) => n.start))
    const b = Math.max(...ns.map((n) => n.start + n.dur))
    const span = Math.max(tpBeat.value, b - a)
    ui.ppt = clampPpt((ui.areaW - 16) / (span * 1.2))
    ui.scrollX = Math.max(0, (a - span * 0.1) * ui.ppt - 8)
  }
  function deleteSelection(): void {
    flushTyping()
    const ids = selIds()
    if (!ids.length) return
    commit(deleteNotes(score.value, ids))
    selection.value = new Set()
  }
  function duplicateSelection(): void {
    flushTyping()
    const ids = selIds()
    if (!ids.length) return
    const r = duplicate(score.value, ids, ui.grid)
    commit(r.score)
    select(r.ids)
  }
  let clipboard: { voice: VoiceId; pitch: number; start: number; dur: number }[] = []
  function copySelection(): void {
    const notes = selectedNotes.value
    if (!notes.length) return
    const t0 = notes.reduce((m, n) => Math.min(m, n.note.start), Infinity)
    clipboard = notes.map(({ voice, note }) => ({ voice, pitch: note.pitch, start: note.start - t0, dur: note.dur }))
  }
  const hasClipboard = (): boolean => clipboard.length > 0
  /** Pastes at the cursor, or at `at`; notes copied from one lane go into `voice` when it is given. */
  function paste(at = ui.cursorTick, voice?: VoiceId): void {
    if (!clipboard.length) return
    const span = clipboard.reduce((m, n) => Math.max(m, n.start + n.dur), 0)
    const oneLane = clipboard.every((n) => n.voice === clipboard[0].voice)
    const into = (v: VoiceId): VoiceId => (voice && oneLane ? voice : v)
    const r = pasteNotes(ensureRoom(at + span), clipboard.map((n) => ({ ...n, voice: into(n.voice), start: n.start + at })))
    commit(r.score)
    select(r.ids)
  }

  // ---- the piano: a played note goes in at the cursor and the cursor moves on ----
  function ensureRoom(end: number): Score {
    flushTyping()
    let s = score.value
    if (isEmpty.value) s = { ...emptyScore({ key: 'C', tempo: 100 }), bars: 8 }
    const need = end > 0 ? barAt(s, end - 1) + 1 : 0
    if (need > s.bars) s = setBars(s, Math.ceil(need / 4) * 4)
    return s
  }
  /** A played note at `at` (the cursor), into the lane the pencil writes into; the cursor moves past it. `key` merges
   *  writes of one chord into one undo step (its top note replaces the lower one). */
  function typeNote(pitch: number, o: { dur?: number; at?: number; voice?: VoiceId; key?: string } = {}): string[] {
    if (readOnly) return []
    const dur = o.dur || ui.dur || 4 * T32
    const at = o.at ?? ui.cursorTick
    const r = addNote(ensureRoom(at + dur), o.voice ?? ui.activeVoice, pitch, at, dur)
    commit(r.score, o.key)
    select(r.ids)
    ui.cursorTick = at + dur
    scrollToTick(ui.cursorTick)
    return r.ids
  }
  function typeRest(): void {
    const dur = ui.dur || ui.restDur
    const s = ensureRoom(ui.cursorTick + dur)
    if (s !== score.value) commit(s)
    ui.cursorTick += dur
    scrollToTick(ui.cursorTick)
  }

  // ---- view ----
  function setZoom(ppt: number, anchorX?: number): void {
    const next = clampPpt(ppt)
    const ax = anchorX ?? ui.areaW / 2
    const tick = (ui.scrollX + ax) / ui.ppt
    ui.ppt = next
    ui.scrollX = Math.max(0, tick * next - ax)
  }
  function zoomFit(): void {
    const ticks = Math.max(tpb.value * 2, total.value)
    ui.ppt = clampPpt((ui.areaW - 8) / ticks)
    ui.scrollX = 0
  }
  function showBars(from: number, to: number): void {
    const ticks = Math.max(1, barStartOf(Math.max(from + 1, to)) - barStartOf(from))
    ui.ppt = clampPpt((ui.areaW - 16) / ticks)
    ui.scrollX = Math.max(0, barStartOf(from) * ui.ppt - 8)
  }
  function scrollToTick(tick: number): void {
    const x = tick * ui.ppt
    if (x < ui.scrollX || x > ui.scrollX + ui.areaW - 24) ui.scrollX = Math.max(0, x - ui.areaW * 0.25)
  }

  // ---- playback ----
  let playback: PianoPlayback | null = null
  let raf = 0
  let nextBeat = 0
  /** The first beat at or after `tick`, in the beats of its own bar (a 7/8 bar clicks eighths). */
  function beatFrom(tick: number): number {
    const bar = barAtTick(tick)
    const b0 = barStartOf(bar)
    const step = beatTicksOf(bar)
    const t = b0 + Math.ceil((tick - b0 - 1e-6) / step) * step
    return Math.min(t, barStartOf(bar + 1))
  }
  let playFrom = 0
  /** Earlier laps of a loop still sounding their last notes while the next one is already scheduled. */
  let lapsLeft: ReturnType<typeof playPianoNotes>[] = []
  const audibleVoices = (): VoiceId[] => {
    const solo = (['vocal', 'ins'] as const).filter((v) => ui.solo[v])
    if (solo.length) return solo
    return (['vocal', 'ins'] as const).filter((v) => !ui.mute[v])
  }
  function midiNotes(fromTick: number, toTick: number): MidiNote[] {
    const k = spt.value
    const out: MidiNote[] = []
    for (const v of audibleVoices()) {
      for (const n of score.value.voices[v]) {
        if (n.start >= toTick || n.start + n.dur <= fromTick) continue
        const end = Math.min(n.start + n.dur, toTick)
        out.push({ note: n.pitch, startSec: n.start * k, durationSec: (end - n.start) * k, velocity: v === 'vocal' ? 100 : 78, channel: v === 'vocal' ? 0 : 1 })
      }
    }
    // the chords row: a soft pad with the Instrument (it follows that lane's mute / solo), each chord until the next
    // one, at most a bar, struck again at every chord symbol
    if (audibleVoices().includes('ins')) {
      const cs = score.value.chords
      for (let i = 0; i < cs.length; i++) {
        const start = chordTick(cs[i], score.value)
        const next = i + 1 < cs.length ? chordTick(cs[i + 1], score.value) : Infinity
        const endT = Math.min(next, start + barLen(cs[i].bar), scoreTicks(score.value))
        if (start >= toTick || endT <= fromTick || endT <= start) continue
        const e = Math.min(endT, toTick)
        for (const note of chordVoicing(cs[i].name)) {
          out.push({ note, startSec: start * k, durationSec: (e - start) * k, velocity: 48, channel: 2 })
        }
      }
    }
    return out.sort((a, b) => a.startSec - b.startSec)
  }
  /** The metronome's clicks of one playback go through this, so a stop silences the ones already scheduled. */
  let clickBus: GainNode | null = null
  function click(when: number, accent: boolean): void {
    const ctx = getSharedAudioCtx()
    if (!clickBus) { clickBus = ctx.createGain(); clickBus.connect(ctx.destination) }
    const o = ctx.createOscillator()
    const g = ctx.createGain()
    o.frequency.value = accent ? 1500 : 1000
    g.gain.setValueAtTime(0.0001, when)
    g.gain.exponentialRampToValueAtTime(accent ? 0.35 : 0.2, when + 0.002)
    g.gain.exponentialRampToValueAtTime(0.0001, when + 0.04)
    o.connect(g).connect(clickBus)
    o.start(when)
    o.stop(when + 0.05)
  }
  const loopRange = (): [number, number] | null => {
    if (!ui.loopOn || !ui.loop) return null
    const a = barStartOf(ui.loop[0])
    const b = Math.min(total.value, barStartOf(ui.loop[1]))
    return b > a ? [a, b] : null
  }
  /** The loop button / L: with no loop set (or one past the end after the song got shorter) it starts at the bar
   *  under the cursor, the last bar included; the loop is never empty. */
  function toggleLoop(): void {
    const bars = score.value.bars
    if (!ui.loop || ui.loop[0] >= bars || ui.loop[1] <= ui.loop[0]) {
      const bar = Math.max(0, Math.min(bars - 1, barAtTick(ui.cursorTick)))
      ui.loop = [bar, Math.max(bar + 1, Math.min(bars, bar + 4))]
    }
    ui.loopOn = !ui.loopOn
  }
  function halt(): void {
    playback?.stop()
    playback = null
    for (const p of lapsLeft) p.stop()
    lapsLeft = []
    if (clickBus) {
      const bus = clickBus
      clickBus = null
      bus.gain.setValueAtTime(0, getSharedAudioCtx().currentTime)
      bus.disconnect()
    }
    cancelAnimationFrame(raf)
    ui.playing = false
  }
  function play(): void {
    if (isEmpty.value || total.value <= 0) return
    halt()
    const lr = loopRange()
    let from = ui.cursorTick
    if (lr && (from < lr[0] || from >= lr[1])) from = lr[0]
    if (!lr && from >= total.value - 1) from = 0
    const to = lr ? lr[1] : total.value
    playFrom = from
    ui.playing = true
    ui.playTick = from
    // the end is the song's (or the loop's), not the last note's: the frame loop below stops or loops there
    playback = playPianoNotes(midiNotes(from, to), from * spt.value)
    nextBeat = beatFrom(from)
    const tick = (): void => {
      if (!playback) return
      const ctx = getSharedAudioCtx()
      const t = (ctx.currentTime - playback.startedAt) / spt.value
      ui.playTick = Math.max(playFrom, t)
      if (ui.metronome) {
        while ((nextBeat * spt.value + playback.startedAt) < ctx.currentTime + 0.15 && nextBeat < to) {
          const when = nextBeat * spt.value + playback.startedAt
          if (when >= ctx.currentTime - 0.01) click(Math.max(when, ctx.currentTime), barStartOf(barAtTick(nextBeat)) === nextBeat)
          nextBeat = beatFrom(nextBeat + 1)
        }
      } else {
        nextBeat = beatFrom(Math.max(0, t))
      }
      const lr2 = loopRange()
      if (lr2 && t >= lr2[1] - 0.12 / spt.value) {
        // next lap goes on the audio clock right where this one ends: no gap at the seam
        const seam = playback.startedAt + lr2[1] * spt.value
        lapsLeft = [playback]
        playback = playPianoNotes(midiNotes(lr2[0], lr2[1]), lr2[0] * spt.value, undefined, seam)
        playFrom = lr2[0]
        nextBeat = lr2[0]
        ui.cursorTick = lr2[0]
        raf = requestAnimationFrame(tick)
        return
      }
      if (!lr2 && t >= total.value) { stop(true); return }
      if (ui.follow) {
        const x = ui.playTick * ui.ppt
        if (x > ui.scrollX + ui.areaW - 30 || x < ui.scrollX) ui.scrollX = Math.max(0, x - 40)
      }
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
  }
  /** Stops; `toStart` leaves the cursor where it was (the end of the song), a pause keeps the place. */
  function stop(ended = false): void {
    restoreLoop()
    const at = ui.playTick
    halt()
    ui.playTick = null
    if (!ended && at != null) ui.cursorTick = Math.max(0, Math.round(at))
  }
  function togglePlay(): void {
    if (ui.playing) stop()
    else play()
  }
  function toStart(): void {
    const was = ui.playing
    halt()
    ui.playTick = null
    const lr = loopRange()
    ui.cursorTick = lr ? lr[0] : 0
    ui.scrollX = Math.max(0, ui.cursorTick * ui.ppt - 8)
    if (was) play()
  }
  let loopBefore: { loop: [number, number] | null; on: boolean } | null = null
  function restoreLoop(): void {
    if (!loopBefore) return
    ui.loop = loopBefore.loop
    ui.loopOn = loopBefore.on
    loopBefore = null
  }
  // leaving the words view ends its listen (otherwise it would go on looping its section behind the piano roll)
  watch(() => ui.view, () => { if (loopBefore) stop() })
  /** Plays bars [fromBar, toBar) over and over from `startTick` (a line or a section of the simple view). */
  function playRegion(fromBar: number, toBar: number, startTick = barStartOf(fromBar)): void {
    halt()
    // a listen in the words view borrows the loop: what the piano roll had comes back when it ends
    if (!loopBefore) loopBefore = { loop: ui.loop, on: ui.loopOn }
    ui.loop = [fromBar, Math.max(fromBar + 1, toBar)]
    ui.loopOn = true
    ui.cursorTick = Math.max(0, Math.round(startTick))
    play()
  }
  function seek(tick: number): void {
    ui.cursorTick = Math.max(0, Math.min(total.value, Math.round(tick)))
    if (ui.playing) play()
  }

  // ---- keyboard ----
  const DUR_KEYS: Record<string, number> = { '1': 2 * T32, '2': 4 * T32, '3': 8 * T32, '4': 16 * T32, '5': 32 * T32, '6': 0 }
  function onKey(e: KeyboardEvent): boolean {
    const el = e.target as HTMLElement | null
    const typing = !!el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.tagName === 'SELECT' || el.isContentEditable)
    if (typing) return false
    // Space and the arrows belong to a focused control (a button, a radio group, tabs, a menu, a slider)
    const control = !!el && (el.tagName === 'BUTTON' || el.tagName === 'A' || el.tagName === 'SELECT'
      || !!el.closest?.('[role=radio],[role=tab],[role=menuitem],[role=menuitemradio],[role=menuitemcheckbox],[role=slider],[role=option],[role=switch],[role=checkbox]'))
    if (control && (e.key === ' ' || e.key.startsWith('Arrow'))) return false
    const mod = e.ctrlKey || e.metaKey
    const k = e.key
    // letter shortcuts follow the key's Latin letter when the layout has one, else the physical key (Russian layout: KeyZ)
    const lower = k.length === 1 && /[a-z]/i.test(k) ? k.toLowerCase()
      : /^Key[A-Z]$/.test(e.code) ? e.code.slice(3).toLowerCase()
      : k.length === 1 ? k.toLowerCase() : k
    // auto-repeat only makes sense for nudges and deletes; a held toggle must fire once per press
    if (e.repeat && !k.startsWith('Arrow') && k !== 'Delete' && k !== 'Backspace') {
      const once = mod ? ['z', 'y', 'd', 'a', 'c', 'v'].includes(lower)
        : k === ' ' || k === 'Home' || k in DUR_KEYS || ['v', 'b', 'e', 'c', 'k', 'l', 'f', 'g', 'q'].includes(lower)
      if (once) { e.preventDefault(); e.stopPropagation(); return true }
    }
    let handled = true
    if (mod && lower === 'z' && !e.shiftKey) undo()
    else if (mod && ((lower === 'z' && e.shiftKey) || lower === 'y')) redo()
    else if (mod && lower === 'd') duplicateSelection()
    else if (mod && lower === 'a') selectAll()
    else if (mod && lower === 'c') { copySelection(); handled = selection.value.size > 0 }
    // with the mouse over the notes, the paste goes under it (on the grid, into that lane), else to the cursor
    else if (mod && lower === 'v') { if (ui.hover) paste(snapDown(ui.hover.tick, ui.grid, score.value), ui.hover.voice); else paste(); handled = clipboard.length > 0 }
    else if (mod && (k === 'ArrowUp' || k === 'ArrowDown')) {
      if (!selection.value.size) handled = false
      else nudgePitch(k === 'ArrowUp' ? 1 : -1)
    }
    else if (mod) handled = false
    else if (k === ' ') togglePlay()
    else if (k === 'Delete' || k === 'Backspace') { handled = selection.value.size > 0; deleteSelection() }
    else if (lower === 'v') ui.tool = 'select'
    else if (lower === 'b') ui.tool = 'pencil'
    else if (lower === 'e') ui.tool = 'eraser'
    else if (lower === 'c') ui.tool = 'cut'
    else if (lower === 'k') ui.snapKey = !ui.snapKey
    else if (lower === 'g') toggleGridSnap()
    else if (lower === 'q') { handled = selection.value.size > 0; quantizeSelection() }
    else if (lower === 'l') { if (ui.view === 'roll') toggleLoop(); else handled = false }
    else if (lower === 'f') ui.fullscreen = !ui.fullscreen
    else if (k === 'Home') toStart()
    else if (k in DUR_KEYS) ui.dur = DUR_KEYS[k]
    else if (k === 'ArrowUp' || k === 'ArrowDown') {
      if (!selection.value.size) handled = false
      else if (e.shiftKey || e.altKey) nudgeOctave(k === 'ArrowUp' ? 1 : -1)
      else nudgeStep(k === 'ArrowUp' ? 1 : -1)
    } else if (k === 'ArrowLeft' || k === 'ArrowRight') {
      const back = k === 'ArrowLeft'
      const byBar = e.shiftKey || e.altKey
      if (selection.value.size) nudgeTime(byBar ? barStep(back) : back ? -ui.grid : ui.grid)
      else {
        // by a bar: to the bar line before / after the cursor (bars of other meters included); by a step: to the grid
        // line before / after it, counted from its bar line and never past the next one
        const bar = barAtTick(ui.cursorTick)
        const at = byBar
          ? (back ? barStartOf(barStartOf(bar) < ui.cursorTick ? bar : bar - 1) : barStartOf(bar + 1))
          : back ? snapDown(ui.cursorTick - 1, ui.grid, score.value)
            : Math.min(snapDown(ui.cursorTick, ui.grid, score.value) + ui.grid, barStartOf(bar + 1))
        ui.cursorTick = Math.max(0, Math.min(total.value, at))
        scrollToTick(ui.cursorTick)
      }
    } else if (k === 'Escape' && selection.value.size) clearSelection()
    else handled = false
    if (handled) { e.preventDefault(); e.stopPropagation() }
    return handled
  }

  function dispose(): void {
    halt()
    if (parseTimer) clearTimeout(parseTimer)
  }

  return {
    score, history, historyVersion, warnings, selection, ui, canUndo, canRedo, isEmpty, loadVersion,
    tpb, tpBeat, total, spt, vocalRange, checks, selectedNotes, lyricsTags,
    barStart: barStartOf, barAt: barAtTick, barLen, meterAt: meterOf, beatTicks: beatTicksOf,
    preview, commit, undo, redo, isReplaying, loadAbc, replaceScore, writeAbc, flushTyping, expectNewSong,
    select, toggleSelect, clearSelection, selectAll,
    nudgePitch, nudgeOctave, nudgeTime, deleteSelection, duplicateSelection, copySelection, paste,
    nudgeStep, quantizeSelection, zoomToSelection, hasClipboard, toggleGridSnap,
    setZoom, zoomFit, showBars, scrollToTick, typeNote, typeRest,
    play, stop, togglePlay, toggleLoop, toStart, seek, playRegion,
    onKey, dispose, readOnly,
    lyrics: opts.lyrics,
    /** The ABC this editor reads and writes (the form's, or a take's copy). */
    abc: computed(() => opts.getAbc()),
    setAbc: opts.setAbc,
  }
}

export type ScoreEditorCtx = ReturnType<typeof createScoreEditor>
const KEY: InjectionKey<ScoreEditorCtx> = Symbol('scoreEditor')

export function provideScoreEditor(ctx: ScoreEditorCtx): void {
  provide(KEY, ctx)
}
export function useScoreEditor(): ScoreEditorCtx {
  const ctx = inject(KEY)
  if (!ctx) throw new Error('useScoreEditor outside ScoreEditor')
  return ctx
}

